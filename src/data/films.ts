/**
 * Films shown on the site. Paste a YouTube or Instagram Reel link:
 *
 *   { title: 'Asha and Rohan', kind: 'Wedding film', url: 'https://youtu.be/XXXXXXXXXXX' },
 *
 * The Films section stays hidden until there is at least one.
 */
export const films: { title: string; kind: string; url: string }[] = [];

/** Finds the player address, cover picture and shape for a pasted link. */
export function player(url: string) {
  const youtube = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);
  if (youtube) {
    return {
      src: `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0`,
      cover: `https://i.ytimg.com/vi/${youtube[1]}/hqdefault.jpg`,
      tall: url.includes('/shorts/'),
    };
  }
  const reel = url.match(/instagram\.com\/(?:[\w.]+\/)?(?:reel|p)\/([\w-]+)/);
  if (reel) return { src: `https://www.instagram.com/reel/${reel[1]}/embed/`, cover: null, tall: true };
  throw new Error(`This film link is not a YouTube or Instagram link: ${url}`);
}
