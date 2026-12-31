# PAPER CRANE: Owen's comic-book portfolio

An animated portfolio that looks like a living comic. Built with Vite, TypeScript, plain CSS and GSAP.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer.

| Command | What it does |
|---|---|
| `npm install` | Installs everything (first time only) |
| `npm run dev` | Opens a live preview while you edit |
| `npm run build` | Makes the finished site in `dist/` |
| `npm run preview` | Shows the finished site |

## Change the words

All text and links are in **`src/content.ts`**. Edit it, save, and both the comic and Quick View change.

- **Background song:** `backgroundSong` in `src/content.ts` loops part of a YouTube video (`from` and `to` in seconds). YouTube's rules need its player to stay visible, so it sits in a strip beside the page. If YouTube is not available, or you set it to `null`, `public/audio/theme.mp3` plays.
- **Favourite song:** paste a Spotify or YouTube link into `favouriteSong`. A "Play my favourite song" button then appears on About.
- **Colours and timings:** `src/theme.ts`.

## Swap a photo

Replace the file in `public/photos/` and keep the same name, or change its path once in `photos` in `src/content.ts`.
The menu and hoodie photos are transparent stickers. Keep the new ones the same size (1000 × 1628 and 1000 × 1448) with the head in the same place, because the speech bubble and the crane are placed around it.

## Add the video

1. Save it as `public/samples/polite-requests.mp4`.
2. Run `npm run build` again.

The fifth Work panel appears by itself. Any sample file that is missing is hidden in the same way.

If you replace a PDF, also replace its picture in `public/samples/previews/`.

## Change the drawn art

Each scene in `public/art/` is split into layers so it can move. Every file is 1440 × 900; keep that size.

| Scene | Layers, back to front |
|---|---|
| Sunset city | `sky`, `clouds-far`, `clouds-near`, `city-back`, `city-front`, `city-lights-a`, `city-lights-b` |
| Classroom | `classroom-view`, `classroom-room`, `classroom-curtain` |
| Corridor | `corridor-base`, `corridor-light` |
| Lantern street | `market-back`, `market-stalls`, `market-lanterns` |

The crane is drawn in `src/lib/crane.ts`, the wires in `src/lib/art.ts`, the icons in `src/lib/icons.ts`.

## Put it online

The sharing picture needs the site's full address, so set `SITE_URL` when you build.

**Vercel:** import this repository. Vercel finds Vite by itself. In Settings → Environment Variables add `SITE_URL` = your address (for example `https://owen.vercel.app/`), then deploy.

**GitHub Pages:** in the repository's Settings → Pages, set Source to **GitHub Actions**. Then open Actions → **Deploy to GitHub Pages** → Run workflow.

## Where things are

```
src/content.ts      all words and links
src/theme.ts        colours, timings, music level
src/quick.ts        Quick View (#quick)
src/entry.ts        loading, music choice, opening
src/transition.ts   every move between pages
src/stage.ts        keyboard, mouse, page changes
src/screens/        one file per page
src/audio.ts        music and paper sounds
```
