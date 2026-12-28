// Downloads the recap photos from link-shared Google Drive folders (read-only).
// Usage: node scripts/fetch-assets.mjs "<folder link>" ["<folder link>" ...] [path/to/reference.mp4]
import {execFileSync} from 'node:child_process';
import {mkdirSync, writeFileSync, existsSync, readFileSync} from 'node:fs';
const args = process.argv.slice(2);
const ids = args.map((a) => a.match(/folders\/([\w-]+)/)?.[1]).filter(Boolean);
const ref = args.find((a) => !a.includes('/folders/'));
if (!ids.length) { console.error('Pass the Drive folder link.'); process.exit(1); }
mkdirSync('public/media', {recursive: true}); mkdirSync('public/audio', {recursive: true});
const wanted = new Set([...JSON.parse(readFileSync('src/shots.json')), ...JSON.parse(readFileSync('src/collage.json')).flat(2)].map((s) => s?.src).filter((n) => n && n !== 'collage'));
const found = new Map();
for (const id of ids) {
  const html = await (await fetch(`https://drive.google.com/embeddedfolderview?id=${id}`)).text();
  for (const m of html.matchAll(/id="entry-([\w-]+)"[\s\S]*?flip-entry-title">(.*?)<\/div>/g)) found.set(m[2], m[1]);
}
for (const name of wanted) {
  if (existsSync(`public/media/${name}`)) continue;
  if (!found.has(name)) { console.error(`Not in the folder: ${name}`); process.exitCode = 1; continue; }
  const r = await fetch(`https://drive.usercontent.google.com/download?id=${found.get(name)}&export=download&confirm=t`);
  if (!r.ok || (r.headers.get('content-type') ?? '').includes('text/html')) { console.error(`Download failed: ${name}`); process.exitCode = 1; continue; }
  writeFileSync(`public/media/${name}`, Buffer.from(await r.arrayBuffer())); console.log(name);
}
if (ref) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', ref, '-vn', '-c:a', 'copy', 'public/audio/reference.m4a']);
