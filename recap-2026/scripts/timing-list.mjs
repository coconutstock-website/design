// Writes TIMING.md from src/shots.json and src/collage.json.
import {readFileSync, writeFileSync} from 'node:fs';
const END = Number(readFileSync('src/Montage.tsx', 'utf8').match(/END = (\d+)/)[1]);
const s = JSON.parse(readFileSync('src/shots.json')); const c = JSON.parse(readFileSync('src/collage.json')); const t = (f) => (f / 30).toFixed(2);
const rows = s.map((x, i) => { const e = s[i + 1]?.at ?? END; return `| ${i + 1} | ${x.at}–${e - 1} | ${t(x.at)}–${t(e)} | ${x.src} | ${x.in === undefined ? '' : `${x.in.toFixed(2)}–${(x.in + (e - x.at) / 30).toFixed(2)} s`} | ${x.note} | ${x.label ?? ''} |`; });
const tiles = c.map((r, i) => `Row ${i + 1}: ` + r.map((x) => (Array.isArray(x) ? x.map((y) => y.src + (y.in === undefined ? '' : ` (video from ${y.in} s)`)).join(' → ') : `text tile "${x}"`)).join(' · '));
writeFileSync('TIMING.md', `# Asset and timing list\n\n30 fps, ${END} frames, ${t(END)} s.\n\n## Opening (reference onsets, in frames)\n\nAnd 12 · With 16 · that 24 · the 35 · 2026 rolls 45–72 · season… 79 · Comes 116 · to 127 · an 131 · End 135 · Good 164 · Night! 171 · hard cut 225\n\n## Edit\n\n| # | Frames | Seconds | Source | Clip time | Shot | Name tag |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n\n## Collage tiles, left to right (→ = flips on the beat)\n\n${tiles.join('\n\n')}\n`);
