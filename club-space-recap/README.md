# Coconut Stock: Club Space recap ("RACE TO SPACE")

A 24-second vertical (1080x1920, 30 fps, H.264 + AAC stereo) event recap built in Remotion from the real event footage.

## Deliverables

### Current: 15 s simple cut (Run, Hydrate, Club Space)

| File | What it is |
|---|---|
| `renders/Coconut_Stock_Run_Hydrate_15s.mp4` | 1080x1920, 30 fps, 15.0 s, H.264 CRF 16, AAC 320 kbps. Hard cuts on the beat only: no transitions, effects, text, stickers or photos |
| `renders/Coconut_Stock_Run_Hydrate_15s_PREVIEW_540p.mp4` | Lightweight review copy |
| `TIMELINE_MANIFEST_15s.md` | Shot list with exact source ranges |

Story: the Club Space building, into the venue (portal sign, UV corridor, neon sign, terrace crowd), the coconut station and handovers, a guest sipping, smiles, the RACE TO SPACE coconuts, the CO2 drop, coconuts raised over the crowd, closing toast of two engraved coconuts. Composition `CoconutStockRunHydrate15` (`src/simple/SimpleCut.tsx`, timeline `src/timeline/edl_simple.json`). Render with `npm run render:15`.

Only the opening Club Space building shot (0-1.5 s) comes from the reference reel the client supplied (picture only); everything else is event footage. Confirm reuse permission with that reel's owner before publishing.

### Earlier: 24 s styled recap

| File | What it is |
|---|---|
| `renders/Coconut_Stock_Club_Space_Recap.mp4` | Final master: 1080x1920, 30 fps, 24.0 s, H.264 High CRF 16, yuv420p BT.709, AAC 320 kbps 48 kHz stereo |
| `renders/Coconut_Stock_Club_Space_Recap_PREVIEW_540p.mp4` | Lightweight review copy (540x960, ~4 MB) |
| `TIMELINE_MANIFEST.md` | Every source clip/photo with its timeline position and exact source range |
| `src/` | The editable project (see below) |

## Structure

```
assets/raw-footage/   35 event clips (read-only copies; not in git, see scripts/fetch_footage.sh)
assets/photos/        16 event photos (read-only copies; not in git)
assets/references/    the two reference reels (not in git)
assets/fonts/         Quicksand (team file), Montserrat, Josefin Sans (+ OFL licence)
assets/branding/      Coconut Stock logo files (from the brand kit, unmodified)
assets/music/         temporary original soundtrack (120 BPM)
src/timeline/edl.json master timeline: every shot, trim, crop position, collage tile, audio bed
src/scenes/           S1 Intro ... S7 Outro, one file per section
src/components/       media (clips/photos/panels), doodles (SVG), typography
src/brand.ts          exact palette + font slots
scripts/              make_music.py, make_manifest.py, stills.mjs (QC frames), fetch_footage.sh
```

Change a shot: edit `src/timeline/edl.json`, then `npm run render` and `npm run manifest`.
Preview interactively: `npm run studio`.

## Edit at a glance

- **0-6 s:** opening rebuilt from frame measurements of reference 02: three rows of flush 520 px tiles slide left together at a constant 245 px/s for the first 6 s, rows slightly out of phase, new tiles entering from the right throughout. Mostly event photos, video tiles start playing as they slide in, and one tile is a quick-cut coconut montage (new shot every 8 frames). A large "RACE TO / SPACE." (headline slot, 172 px) and "WITH COCONUT STOCK" (Quicksand) hold over the grid until 3.5 s; at 5.3 s the corridor tile expands to full screen.
- **6-15 s:** corridor and "Portal to Club Space" sign, the coconut experience, the people (pink brush-stroke reveal, lime block wipe).
- **15-19 s:** moving editorial collage (vertical columns), crowd tile expands.
- **Typography cards (7):** solid brand-colour tiles with heavy lettering and an accent full stop. In the opening grid: SIP. SNAP. REPEAT. (pink), HELLO, MIAMI. (lime). In the collage: RACE TO SPACE. (lime), A BRANDED MOMENT. (sky), BRAND IN A NUT. (cream), GOOD ENERGY. (pink, cuts in on 16.0 s), FRESH BY NATURE. (dark green, cuts in on 17.5 s). Component: `src/components/cards.tsx`.
- **19-21.5 s:** peak (fastest cuts, soft flash on the drop, starburst around the raised coconut).
- **21.5-24 s:** clean ending on the hero shot (engraved coconut raised over the Club Space crowd), no text or logo graphic (per client), short fade.
- **Stickers:** the official Club Space logo (supplied file `assets/branding/clubspace-logo_supplied.png`, only the outer margin trimmed to its circle) as a die-cut sticker at 1.0 s, plus 6 original die-cut stickers (white cut-out border, black Montserrat Black lettering, cartoon icon) on beats: LET'S GO!, FRESH COCONUT WATER, SIP SIP HOORAY!, GOOD VIBES, CHEERS!, HANDS UP!. No health claims are used. Edit them in `stickers` in the EDL.

## Assets used

**Footage and photos (all original event material).** 28 of the 35 clips and 13 of the 16 photos appear. See `TIMELINE_MANIFEST.md` for the exact ranges.
Not used (heavy blur or very dark): IMG_6086, 6094, 6096, 6100, 6152 (the RACE TO SPACE hand shot is motion-blurred), 6171, 6173; photos IMG_6035, 6106, 6220.

**Logo.** `assets/branding/logo-circle_crop-of-wordmark.png` is a straight crop of the circle from the brand-kit `logo-wordmark.png` (527 px). It is not redrawn, recoloured or resized beyond display scaling, and the mirrored N is intact. The ending carries no logo graphic or text (client request); the engraved logo on the coconuts carries the brand. No footage is flipped anywhere in the edit.

**Fonts** (all loaded from local files, no CDN):
| Brand role | Used in this render | Status |
|---|---|---|
| Dream Coast (headlines) | Montserrat ExtraBold 800 | **Placeholder.** Dream Coast file not supplied |
| Californian Beach (script accent) | Quicksand SemiBold 600 | **Placeholder.** Californian Beach file not supplied |
| Quicksand (support lines) | Quicksand, team file `quicksand.woff2` | Final |
| Montserrat (labels) | Montserrat variable (Google Fonts repo, OFL) | Final |

To switch to the real faces, copy `DreamCoast.otf` / `CalifornianBeach.otf` into `assets/fonts/`, update the `file` and `weight` of `DISPLAY` and `SCRIPT` in `src/brand.ts`, and re-render. Headline sizes may need a small tweak once the real faces are in.

**Music.** `assets/music/cs_original_temp_120bpm.wav` is an original tech-house bed synthesised by `scripts/make_music.py`, with no samples or third-party audio. It is a temporary track. Every section boundary lands on its beat grid (120 BPM, 0.5 s), with the break at 18.5 s, the drop at 19.0 s, the logo hit at 21.5 s and the final accent at 23.5 s. To use a licensed track instead, replace the file and change `music.file` in the EDL. Section times assume a beat every 0.5 s.

**Event audio.** Crowd and ambience from IMG_6237, 6095, 6084, 6236 (the CO2 blast on the drop) and 6238, mixed at 10-30 % under the music.
