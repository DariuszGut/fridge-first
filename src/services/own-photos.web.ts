/** In the browser preview the picker already returns a data address that can be saved as it is. */
export const ownPhotoUri = (name: string): string => name;
export const keepOwnPhoto = async (uri: string): Promise<string> => uri;
export function removeUnusedPhotos(_used: Set<string>): void {}
