# Krish Yadav

Portfolio site for Krish (Krishnakant) Yadav, travel creator from Jaipur and founder of
[The Wandering Nomads](https://thewanderingnomads.in).

The design borrows from Indian roads: yellow highway milestones, green direction boards, blue service boards
and asphalt. It is a static [Astro](https://astro.build) site with no tracking and no cookies.

## Run it

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # writes dist/
npm run check      # type check
npm test           # browser tests, after a build (first time: npx playwright install chromium)
```

## Change the content

| What | Where |
| --- | --- |
| Bio, numbers, trips, quotes, contact details, links | `src/data/krish.ts` |
| Places on the distance board | `src/data/places.ts` (distance and direction are worked out for you) |
| Photos | `src/assets/photos`, used in `src/components` |
| Portrait offered in the media kit | `public/press/krish-yadav.jpg` |
| Colours and type | the top of `src/styles/global.css` |

After adding a Hindi place name, rebuild the small Hindi font with `python scripts/make-fonts.py`.
After changing the look, redraw the icons and share image with `npm run assets`.

## Put it live

1. In Vercel, choose **Add New > Project** and import this repository. The settings are detected.
2. Add a domain under **Settings > Domains**, then redeploy so links and share images use it.

On any other host, set `SITE_URL` to the full address when building, and upload `dist/`.

## Credits

Type is [Anek](https://github.com/EkType/Anek) by Ek Type, under the SIL Open Font License.
Facts, quotes and photos come from the public pages of thewanderingnomads.in.
