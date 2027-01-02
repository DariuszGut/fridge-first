import { getRandomBytes, randomUUID } from 'expo-crypto';
import { forServer, merge, sameShared } from '@/domain/merge';
import { readShared } from '@/domain/storage-format';
import type { Household, Shared } from '@/domain/types';
import * as server from '@/services/home-server';
import { ServerError } from '@/services/home-server';
import { changeHome, getData, setHomeState } from './store';

/** Raised when the shared data changes in a way that older versions of the app would damage. */
const FORMAT = 1;
const TRIES = 6;
/** Without letters and digits that look alike. */
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 8;
const DAY = 24 * 60 * 60 * 1000;

/** `seen` holds the stamp of each phone's last change, so a phone can tell whether its change arrived. */
type Contents = Shared & { seen: Record<string, string> };

const pack = (shared: Shared, seen: Record<string, string>) => JSON.stringify({ v: FORMAT, ...forServer(shared), seen });

function unpack(data: string): Contents {
  const root = JSON.parse(data) as { v?: number; seen?: Record<string, string> };
  if ((root.v ?? 1) > FORMAT) throw new ServerError('failed', 'newer format');
  return { ...readShared(root), seen: root.seen ?? {} };
}

const shared = (): Shared => ({ items: getData().items, log: getData().log });

/** What was typed, without spaces and in capitals. */
export const cleanCode = (typed: string) => typed.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH);
export const showCode = (code: string) => `${code.slice(0, 4)} ${code.slice(4)}`.trim();

export async function startHousehold(name: string): Promise<void> {
  const access = await server.signIn();
  const id = randomUUID();
  const data = forServer(shared());
  const version = await server.createHome(access, id, name, pack(data, {}));
  changeHome({ id, ...access, members: { [access.uid]: name }, base: data, version, pending: null });
  setHomeState('fresh');
}

export async function joinHousehold(typed: string, name: string): Promise<'joined' | 'wrongCode'> {
  const code = cleanCode(typed);
  if (code.length !== CODE_LENGTH) return 'wrongCode';
  const access = await server.signIn();
  try {
    const id = await server.readInvite(access, code);
    if (!id) return 'wrongCode';
    await server.joinHome(access, id, name, code);
    // Nothing agreed on yet, so the products of both sides end up in the shared fridge.
    changeHome({ id, ...access, members: { [access.uid]: name }, base: { items: [], log: [] }, version: null, pending: null });
  } catch (e) {
    if (e instanceof ServerError && e.trouble === 'gone') return 'wrongCode';
    throw e;
  }
  await syncHousehold();
  return 'joined';
}

export async function invite(): Promise<string> {
  const home = getData().home;
  if (!home) throw new ServerError('gone');
  const code = Array.from(getRandomBytes(CODE_LENGTH), (b) => LETTERS[b % LETTERS.length]).join('');
  await server.createInvite(home, code, home.id, new Date(Date.now() + DAY));
  return code;
}

/** Everybody keeps a copy of the products. The last one to leave deletes the fridge from the server. */
export async function leaveHousehold(): Promise<void> {
  const home = getData().home;
  if (!home) return;
  await syncHousehold();
  try {
    const now = await server.peek(home, home.id);
    if (Object.keys(now.members).length <= 1) await server.deleteHome(home, home.id, now.version);
    else await server.leaveHome(home, home.id);
  } catch (e) {
    if (!(e instanceof ServerError && e.trouble === 'gone')) throw e;
  }
  changeHome(null);
}

let running: Promise<void> | null = null;
let again = false;

/** Brings this phone and the server together. Calls made meanwhile are answered by one more round. */
export function syncHousehold(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    do {
      again = false;
      await round();
    } while (again);
  })().finally(() => {
    running = null;
  });
  return running;
}

async function round(): Promise<void> {
  const start = getData().home;
  if (!start) return;
  try {
    for (let n = 0; n < TRIES; n++) {
      if (await exchange(start.id)) break;
    }
    setHomeState('fresh');
  } catch (e) {
    const trouble = e instanceof ServerError ? e.trouble : 'failed';
    if (trouble === 'gone' && getData().home?.id === start.id) changeHome(null);
    setHomeState(trouble === 'gone' ? 'gone' : trouble === 'offline' ? 'offline' : 'failed');
  }
}

/** One step: take what is new, then send what is ours. True when both sides are the same. */
async function exchange(id: string): Promise<boolean> {
  const current = (): Household | null => {
    const home = getData().home;
    return home?.id === id ? home : null;
  };
  let home = current();
  if (!home) return true;

  const look = await server.peek(home, id);
  if (!(home.uid in look.members)) throw new ServerError('gone');
  let seen: Record<string, string> | null = null;
  if (look.version !== home.version || home.pending || !sameShared(forServer(shared()), home.base)) {
    const remote = await server.fetchHome(home, id);
    const contents = unpack(remote.data);
    seen = contents.seen;
    home = current();
    if (!home) return true;
    const arrived = home.pending && seen[home.uid] === home.pending.stamp;
    const base = arrived && home.pending ? home.pending.data : home.base;
    const theirs = { items: contents.items, log: contents.log };
    // From here to `changeHome` nothing waits, so no change made on this phone can slip in between.
    const merged = merge(base, shared(), theirs);
    changeHome({ ...home, members: remote.members, base: theirs, version: remote.version, pending: null }, sameShared(merged, shared()) ? undefined : merged);
  } else if (JSON.stringify(look.members) !== JSON.stringify(home.members)) {
    changeHome({ ...home, members: look.members });
  }

  home = current();
  const ours = forServer(shared());
  if (!home?.version || !seen || sameShared(ours, home.base)) return true;
  const stamp = randomUUID();
  const { version, uid } = home;
  changeHome({ ...home, pending: { stamp, data: ours } });
  let saved: string;
  try {
    saved = await server.saveHome(home, id, version, pack(ours, { ...seen, [uid]: stamp }));
  } catch (e) {
    if (e instanceof ServerError && e.trouble === 'busy') return false;
    throw e;
  }
  home = current();
  if (home) changeHome({ ...home, base: ours, version: saved, pending: null });
  return sameShared(forServer(shared()), ours);
}
