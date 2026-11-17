/** Ruta pública respetando `base` (GitHub Pages sirve bajo /<repo>/). */
export const asset = (path: string) =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
