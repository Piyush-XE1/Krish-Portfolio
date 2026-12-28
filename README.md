# Krish Yadav

Portfolio and booking site for Krish Yadav, photographer and videographer in Jaipur. It is a static
[Astro](https://astro.build) site with no tracking and no cookies.

The page is the neutral grey photographers judge colour against. The booking form is a colour chart: each of its
24 patches is a kind of shoot.

## Add photos

Put them in the matching folder. No code to change:

| Folder | Shown under |
| --- | --- |
| `src/work/weddings` | Weddings |
| `src/work/pre-weddings` | Pre-weddings |
| `src/work/events` | Events |
| `src/work/portraits` | Portraits |
| `src/work/brands` | Brands |

On GitHub, open the folder and choose **Add file > Upload files**. The site rebuilds itself once the change is saved.

- Use JPG, PNG or WebP. iPhone HEIC photos need exporting as JPG first.
- 2000 px or more on the long side looks best. Smaller versions are made for you, with location data removed.
- The file name becomes the caption: `asha-and-rohan-haldi.jpg` shows as "Asha and rohan haldi". Camera names such as
  `IMG_2031.jpg` show no caption.
- Photos are sorted by name, so start names with `01-`, `02-` to choose the order. The number is not shown.
- An album appears once it has a photo, and buttons to switch between albums appear once there are two.

## Add films

Paste a YouTube or Instagram Reel link into `src/data/films.ts`. The Films section appears with the first one.

## Change anything else

| What | Where |
| --- | --- |
| Phone number, Instagram, city | `src/data/krish.ts` |
| Kinds of shoot in the booking form | `src/data/shoots.ts` |
| Headline | `src/components/Hero.astro` |
| Photo of Krish | `src/assets/krish-camera.jpg` |

After changing the photo of Krish, redraw the share image with `npm run assets`.

## Run it

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # writes dist/
npm run check      # type check
npm test           # browser tests, after a build (first time: npx playwright install chromium)
```

Vercel detects the settings. On any other host, set `SITE_URL` to the full address when building, and upload `dist/`.

## Credits

Type is [Familjen Grotesk](https://github.com/Familjen/Familjen-Grotesk), under the SIL Open Font License.
