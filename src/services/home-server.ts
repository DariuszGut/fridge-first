import { readMembers } from '@/domain/storage-format';

/**
 * The few calls a shared fridge needs, made straight to Firestore's web address. Firebase's own library
 * would add a lot of code for the same thing.
 */

type Server = { project: string; key: string; auth: string; renew: string; store: string };

/** Public by design: these only say which project to call. The rules in `server/` decide who may do what. */
const PROJECT: string = process.env.EXPO_PUBLIC_HOME_PROJECT ?? '';
const KEY: string = process.env.EXPO_PUBLIC_HOME_KEY ?? '';
/** Set only when testing against the emulator on this computer, for example "localhost". */
const EMULATOR: string = process.env.EXPO_PUBLIC_HOME_EMULATOR ?? '';

const server: Server | null =
  PROJECT && KEY
    ? {
        project: PROJECT,
        key: KEY,
        auth: EMULATOR ? `http://${EMULATOR}:9099/identitytoolkit.googleapis.com` : 'https://identitytoolkit.googleapis.com',
        renew: EMULATOR ? `http://${EMULATOR}:9099/securetoken.googleapis.com` : 'https://securetoken.googleapis.com',
        store: EMULATOR ? `http://${EMULATOR}:8080` : 'https://firestore.googleapis.com',
      }
    : null;

/** Without a server the app works as before, on one phone, and does not offer sharing. */
export const canShare = server !== null;

/** `gone`: not a member any more, or no such thing. `busy`: somebody else was first, read again. */
export type Trouble = 'offline' | 'gone' | 'busy' | 'failed';
export class ServerError extends Error {
  constructor(readonly trouble: Trouble, detail = '') {
    super(`${trouble} ${detail}`);
  }
}

const TIMEOUT = 15_000;

async function call(url: string, init: RequestInit): Promise<Record<string, unknown>> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT);
  let status: number;
  let body: Record<string, unknown>;
  try {
    const answer = await fetch(url, { ...init, signal: stop.signal });
    status = answer.status;
    body = (await answer.json().catch(() => ({}))) as Record<string, unknown>;
  } catch {
    throw new ServerError('offline');
  } finally {
    clearTimeout(timer);
  }
  if (status < 300) return body;
  const error = (body.error ?? {}) as { status?: string; message?: string };
  if (error.status === 'FAILED_PRECONDITION' || error.status === 'ABORTED' || error.status === 'ALREADY_EXISTS') throw new ServerError('busy');
  if (status === 403 || status === 404) throw new ServerError('gone', error.message);
  throw new ServerError(status >= 500 || status === 429 ? 'offline' : 'failed', error.message);
}

function theServer(): Server {
  if (!server) throw new ServerError('failed', 'no server');
  return server;
}

export type Access = { uid: string; token: string };
let pass: { uid: string; value: string; until: number } | null = null;

function keep(uid: string, value: unknown, seconds: unknown): void {
  pass = { uid, value: String(value), until: Date.now() + (Number(seconds) - 300) * 1000 };
}

/** A new anonymous identity for this phone. */
export async function signIn(): Promise<Access> {
  const s = theServer();
  const r = await call(`${s.auth}/v1/accounts:signUp?key=${s.key}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
  keep(String(r.localId), r.idToken, r.expiresIn);
  return { uid: String(r.localId), token: String(r.refreshToken) };
}

async function passFor({ uid, token }: Access): Promise<string> {
  if (pass?.uid === uid && pass.until > Date.now()) return pass.value;
  const s = theServer();
  const r = await call(`${s.renew}/v1/token?key=${s.key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(token)}`,
  });
  keep(uid, r.id_token, r.expires_in);
  return String(r.id_token);
}

const root = (s: Server) => `projects/${s.project}/databases/(default)/documents`;

async function read(access: Access, path: string): Promise<Record<string, unknown>> {
  const s = theServer();
  return call(`${s.store}/v1/${root(s)}/${path}`, { headers: { Authorization: `Bearer ${await passFor(access)}` } });
}

async function write(access: Access, change: Record<string, unknown>): Promise<string> {
  const s = theServer();
  const r = await call(`${s.store}/v1/${root(s)}:commit`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await passFor(access)}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: [change] }),
  });
  return String((r.writeResults as { updateTime?: string }[] | undefined)?.[0]?.updateTime ?? r.commitTime);
}

const nameOf = (path: string) => `${root(theServer())}/${path}`;
const person = (uid: string, name: string) => ({ mapValue: { fields: { [uid]: { stringValue: name } } } });

export type Remote = { version: string; members: Record<string, string>; data: string };

function toRemote(doc: Record<string, unknown>): Remote {
  const f = (doc.fields ?? {}) as { members?: { mapValue?: { fields?: Record<string, { stringValue?: string }> } }; data?: { stringValue?: string } };
  const members = Object.fromEntries(Object.entries(f.members?.mapValue?.fields ?? {}).map(([uid, v]) => [uid, v.stringValue]));
  return { version: String(doc.updateTime), members: readMembers(members), data: f.data?.stringValue ?? '' };
}

/** Without the contents, to see cheaply whether anything changed. */
export const peek = async (access: Access, home: string) => toRemote(await read(access, `households/${home}?mask.fieldPaths=members`));
export const fetchHome = async (access: Access, home: string) => toRemote(await read(access, `households/${home}`));

export const createHome = (access: Access, home: string, name: string, data: string) =>
  write(access, { update: { name: nameOf(`households/${home}`), fields: { members: person(access.uid, name), data: { stringValue: data } } }, currentDocument: { exists: false } });

/** Fails with `busy` when the server has something newer than `version`. */
export const saveHome = (access: Access, home: string, version: string, data: string) =>
  write(access, { update: { name: nameOf(`households/${home}`), fields: { data: { stringValue: data } } }, updateMask: { fieldPaths: ['data'] }, currentDocument: { updateTime: version } });

const path = (uid: string) => `members.\`${uid}\``;

export const joinHome = (access: Access, home: string, name: string, code: string) =>
  write(access, {
    update: { name: nameOf(`households/${home}`), fields: { members: person(access.uid, name), proof: { stringValue: code } } },
    updateMask: { fieldPaths: [path(access.uid), 'proof'] },
    currentDocument: { exists: true },
  });

export const leaveHome = (access: Access, home: string) =>
  write(access, { update: { name: nameOf(`households/${home}`), fields: {} }, updateMask: { fieldPaths: [path(access.uid)] }, currentDocument: { exists: true } });

export const deleteHome = (access: Access, home: string, version: string) => write(access, { delete: nameOf(`households/${home}`), currentDocument: { updateTime: version } });

export const createInvite = (access: Access, code: string, home: string, expires: Date) =>
  write(access, { update: { name: nameOf(`invites/${code}`), fields: { home: { stringValue: home }, expires: { timestampValue: expires.toISOString() } } }, currentDocument: { exists: false } });

/** The fridge an invitation leads to; null when its day has passed. */
export async function readInvite(access: Access, code: string): Promise<string | null> {
  const f = (await read(access, `invites/${code}`)).fields as { home?: { stringValue?: string }; expires?: { timestampValue?: string } } | undefined;
  return f?.home?.stringValue && Date.parse(f.expires?.timestampValue ?? '') > Date.now() ? f.home.stringValue : null;
}
