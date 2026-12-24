# Coconut Stock 2026 recap

Remotion project for the 24.00 s vertical recap (1080 × 1920, 30 fps, 720 frames).

## Set up

1. `npm install`
2. `node scripts/fetch-assets.mjs "<Drive folder link>" path/to/reference.mp4`
3. Put the licensed Dream Coast file at `public/fonts/DreamCoast.otf` (`.ttf` and `.woff2` also work).

Needs Node 18+ and FFmpeg. Photos, footage, the soundtrack and Dream Coast are git-ignored because this repo is public.

## Use

- Preview and edit: `npm run studio`
- Final: `npm run render` → `out/Coconut_Stock_2026_Recap.mp4`. Stops if Dream Coast is missing.
- Review copy (Montserrat ExtraBold stands in for Dream Coast): `npm run render:wip`
- Refresh the timing list: `npm run timing`

If the bundled browser cannot download, set `CHROME_PATH` to a Chrome headless shell.

## Edit

- `src/shots.json`: every montage shot. `at` = start frame, `in` = source frame for video, `cx`/`cy` = crop centre (0–1), `z` = start and end zoom.
- `src/Opening.tsx`: word cues, sizes and colours.
- `TIMING.md`: readable asset and timing list.
