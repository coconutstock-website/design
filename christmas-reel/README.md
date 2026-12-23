# Coconut Stock Christmas reel

1080 x 1920, 30 fps, 17 s. Editable canvas composition, rendered with Playwright + FFmpeg.

This repository is public, so team photos, footage and renders (`media/`, `out/`) are deliberately git-ignored. They are in the project zip.

## Files
- `reel.js`: the edit. Scenes `s1` to `s7`, photo choices, clip in/out points, captions, transitions. `CUT` near the end sets which parts play and the running time.
- `stickers.js`: 12 original die-cut stickers as vector paths.
- `tools/make_audio.py`: original 120 BPM track, sound effects. No audio from the clips. Every half second is a beat.
- `tools/render.js`: renders the MP4 and thumbnail. Pass times for stills, e.g. `node tools/render.js 7.3 16`.

## Run
Needs Node with Playwright, Python with numpy + scipy, and FFmpeg.

    tools/prep.sh
    python3 tools/make_audio.py
    node tools/render.js

To preview: `npx http-server .` and open `index.html` (play button and scrubber).

## Artwork and type
- `media/artwork.png` is the supplied Dream Team card. It is used unaltered in scene 1, as the end card (last 1.75 s) and as the thumbnail.
- All text is Dream Coast, set tight, solid and straight like "Dream" on the card. Lines were typeset in Canva ("Christmas Reel captions (working file)", exported to `media/text/`); `tools/tighten.py` closes the letter spacing into `media/text-tight/`, which the reel uses.
