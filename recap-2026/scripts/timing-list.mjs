// Writes TIMING.md from src/shots.json.
import {readFileSync, writeFileSync} from 'node:fs';
const END = Number(readFileSync('src/Montage.tsx', 'utf8').match(/END = (\d+)/)[1]);
const s = JSON.parse(readFileSync('src/shots.json')); const t = (f) => (f / 30).toFixed(2);
const st = [...readFileSync('src/Stickers.tsx', 'utf8').matchAll(/name: '(\w+)'.*?at: (\d+), to: (\d+)/g)].map((m) => `${m[1]} ${m[2]}–${m[3] - 1}`).join(' · ');
const rows = s.map((x, i) => { const e = s[i + 1]?.at ?? END; return `| ${i + 1} | ${x.at}–${e - 1} | ${t(x.at)}–${t(e)} | ${e - x.at} | ${x.src} | ${x.note} |`; });
writeFileSync('TIMING.md', `# Asset and timing list\n\n30 fps, ${END} frames, ${t(END)} s.\n\n## Opening (reference onsets, in frames)\n\nAnd 12 · With 16 · that 24 · the 35 · 2026 rolls 45–72 · season… 79 · Comes 116 · to 127 · an 131 · End 135 · Good 164 · Night! 171 · hard cut 225\n\n## Stickers (frame they land)\n\n${st}\n\n## Montage\n\n| # | Frames | Seconds | Length | Photo | Shot |\n|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
