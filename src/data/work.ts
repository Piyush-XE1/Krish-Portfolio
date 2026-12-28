import type { ImageMetadata } from 'astro';

/** Folders in src/work, in the order they are shown. */
const albums = [
  { id: 'weddings', label: 'Weddings', one: 'Wedding' },
  { id: 'pre-weddings', label: 'Pre-weddings', one: 'Pre-wedding' },
  { id: 'events', label: 'Events', one: 'Event' },
  { id: 'portraits', label: 'Portraits', one: 'Portrait' },
  { id: 'brands', label: 'Brands', one: 'Brand' },
];

const files = import.meta.glob<{ default: ImageMetadata }>('../work/*/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  eager: true,
});

/** "pushkar-camel-fair.jpg" becomes "Pushkar camel fair". Camera names like IMG_2031 are left out. */
function caption(file: string) {
  const name = file.replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').trim();
  if (/^(img|dsc|pxl|mvimg|whatsapp|screenshot)/i.test(name) || !/[a-z]{3}/i.test(name)) return '';
  return name.replace(/^\d+\s+/, '').replace(/^./, (c) => c.toUpperCase());
}

export const photos = Object.entries(files)
  .map(([path, file]) => {
    const [folder, name] = path.split('/').slice(-2);
    const order = albums.findIndex((a) => a.id === folder);
    if (order < 0) throw new Error(`src/work/${folder} is not a known album. Add it to src/data/work.ts.`);
    const text = caption(name);
    return { album: folder, order, name, image: file.default, caption: text, alt: text || `${albums[order].one} photo by Krish Yadav` };
  })
  .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'en', { numeric: true }));

/** Only the albums that have photos in them. */
export const shown = albums.filter((a) => photos.some((p) => p.album === a.id));
