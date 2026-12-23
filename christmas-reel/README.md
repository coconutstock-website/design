# Coconut Stock Christmas reel

1080 x 1920, 30 fps, 25 s. Editable canvas composition, rendered with Playwright + FFmpeg.

This repository is public, so team photos, footage and renders (`media/`, `out/`) are deliberately git-ignored. They are in the project zip.

## Files
- `reel.js`: the edit. Scenes `s1` to `s7`, photo choices, clip in/out points, captions, transitions.
- `stickers.js`: 12 original die-cut stickers as vector paths.
- `tools/make_audio.py`: original 120 BPM track, sound effects, party-clip sound. Every half second is a beat.
- `tools/render.js`: renders the MP4 and thumbnail. Pass times for stills, e.g. `node tools/render.js 7.3 16`.

## Run
Needs Node with Playwright, Python with numpy + scipy, and FFmpeg.

    tools/prep.sh
    python3 tools/make_audio.py media/clips/party.mp4
    node tools/render.js

To preview: `npx http-server .` and open `index.html` (play button and scrubber).

## Swapping in the missing assets
- Pink Dream Team artwork: save it as `media/artwork.png` (9:16). Scene 1 and the thumbnail then use it untouched.
- Captions are images set in Dream Coast in Canva ("Christmas Reel captions (working file)"), in `media/text/`.
