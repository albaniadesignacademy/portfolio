# Frenki – Video editor & motion designer

Portfolio website for Frenki: short-form and long-form edits for gaming, cinematic videos, vlogs and VOD clips, plus stream animations, intros and outros.

Contact: [xfrenki@proton.me](mailto:xfrenki@proton.me)

## Run locally

Requires Node.js.

```sh
npm install
npm run dev     # http://localhost:3000
npm run build   # production build in dist/
```

## Adding videos

Video lists live in `src/components/ShortFormGallery.tsx` (9:16) and `src/components/LongFormGallery.tsx` (16:9). Paste a YouTube link into an empty slot's `youtubeId` and its length into `duration` (e.g. `2:27`), and it appears on the site; slots without a link stay hidden.

## Disclaimer

None of the content shown on this website belongs to me. I edit these clips to showcase my post-production and editing skills. All credit goes to the original creators of the clips.
