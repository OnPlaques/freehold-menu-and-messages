export const MENU_PHOTOS = "menu-photos";
/** Uploaded photos get a new name each time, so browsers can keep them. */
export const menuPhotoUrl = (path: string) => `/api/public/menu-photo/${path}`;
