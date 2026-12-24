// Writes TIMING.md from src/shots.json.
import {readFileSync, writeFileSync} from 'node:fs';
const s = JSON.parse(readFileSync('src/shots.json')); const t = (f) => (f / 30).toFixed(2);
const rows = s.map((x, i) => { const e = s[i + 1]?.at ?? 720; return `| ${i + 1} | ${x.at}–${e - 1} | ${t(x.at)}–${t(e)} | ${e - x.at} | ${x.src} | ${x.in === undefined ? 'still' : `${t(x.in)}–${t(x.in + e - x.at)} s`} | ${x.note} |`; });
writeFileSync('TIMING.md', `# Asset and timing list\n\n30 fps, 720 frames, 24.00 s.\n\n## Opening (reference onsets, in frames)\n\nAnd 12 · With 16 · that 24 · the 35 · 2026 rolls 45–69 · season… 79 · Comes 116 · to 127 · an 131 · End 135 · Good 164 · Night! 171 · hard cut 225\n\n## Montage\n\n| # | Frames | Seconds | Length | Source | Source time | Shot |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
