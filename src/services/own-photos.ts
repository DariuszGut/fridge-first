import { Directory, File, Paths } from 'expo-file-system';
import { randomUUID } from 'expo-crypto';

/**
 * Photos taken by the person live in the app's own documents folder. Only the file name is saved with the
 * product, because iOS moves that folder when the app is updated.
 */
const folder = () => new Directory(Paths.document, 'product-photos');

export function ownPhotoUri(name: string): string {
  return new File(folder(), name).uri;
}

export async function keepOwnPhoto(uri: string): Promise<string> {
  const dir = folder();
  if (!dir.exists) dir.create({ intermediates: true });
  const name = `${randomUUID()}.jpg`;
  await new File(uri).copy(new File(dir, name));
  return name;
}

/** Deletes photos that no product uses any more. */
export function removeUnusedPhotos(used: Set<string>): void {
  try {
    const dir = folder();
    if (!dir.exists) return;
    for (const entry of dir.list()) {
      if (entry instanceof File && !used.has(entry.name)) entry.delete();
    }
  } catch {
    // A leftover file only takes up space; try again at the next start.
  }
}
