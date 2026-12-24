# Coconut Stock 2026 recap

Remotion project for the vertical recap (1080 × 1920, 30 fps, 17.23 s).

## Set up

1. `npm install`
2. `node scripts/fetch-assets.mjs "<Drive folder link>" path/to/reference.mp4`
3. Build the opening stickers with `python scripts/make-stickers.py isnet-general-use.onnx` (model from the danielgatis/rembg releases).
4. Put the licensed Dream Coast file at `public/fonts/DreamCoast.otf` (`.ttf` and `.woff2` also work).

Needs Node 18+ and FFmpeg. Photos, stickers, the soundtrack and Dream Coast are git-ignored because this repo is public.

## Use

- Preview and edit: `npm run studio`
- Final: `npm run render` → `out/Coconut_Stock_2026_Recap_With_Stickers.mp4` and `out/Coconut_Stock_2026_Recap_No_Stickers.mp4` (add `-- --only=stickers` or `-- --only=plain` for one). Stops if Dream Coast is missing.
- Review copy (Montserrat ExtraBold stands in for Dream Coast): `npm run render:wip`
- Refresh the timing list: `npm run timing`

If the bundled browser cannot download, set `CHROME_PATH` to a Chrome headless shell.

## Edit

- `src/shots.json`: every montage shot. `at` = start frame, `cx`/`cy` = which part stays in the 9:16 frame (0–1). Photos never move or zoom, and each is used once.
- `src/Stickers.tsx`: opening stickers, their beats, positions and moves.
- `src/Opening.tsx`: word cues, sizes and colours.
- `TIMING.md`: readable asset and timing list.
