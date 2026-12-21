"""Generate TIMELINE_MANIFEST_15s.md from src/timeline/edl_simple.json."""
import json
d = json.load(open('src/timeline/edl_simple.json'))
L = ["# Timeline manifest: 15 s simple cut (Hydrate with coconuts at Club Space)", "",
     f"Generated from `src/timeline/edl_simple.json`. 1080x1920, 30 fps, {d['durationSec']} s ({int(d['durationSec'] * 30)} frames). Hard cuts only; no transitions, effects, text, stickers or photos.", "",
     f"Concept: {d['concept']}", "", f"Music: `assets/{d['music']['file']}`. {d['music']['note']}", "",
     "| Timeline (s) | Source | Source range (s) | Content |", "|---|---|---|---|"]
for s in d['shots']:
    src = s['src'] if 'src' in s else f"raw-footage/{s['clip']}.mp4"
    L.append(f"| {s['start']:05.2f}-{s['end']:05.2f} | `assets/{src}` | {s['srcIn']:.2f}-{s['srcIn'] + s['end'] - s['start']:.2f} | {s['desc']} |")
L += ["", "## Ambient event audio", "", "| Timeline (s) | Source | Source range (s) | Level |", "|---|---|---|---|"]
for a in d['ambientAudio']:
    L.append(f"| {a['start']:05.2f}-{a['end']:05.2f} | `assets/raw-footage/{a['clip']}.mp4` | {a['srcIn']:.2f}-{a['srcIn'] + a['end'] - a['start']:.2f} | {a['volume']:.2f} |")
L += ["", "Only the opening Club Space building shot (0.0-1.5 s) comes from the reference reel supplied by the client (`assets/references/ref03_runners.mp4`, picture only; its audio is not used). Confirm reuse permission with the reel's owner before publishing."]
open('TIMELINE_MANIFEST_15s.md', 'w').write('\n'.join(L) + '\n')
print('ok')
