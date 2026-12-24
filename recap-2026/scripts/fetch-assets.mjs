// Downloads the recap photos and footage from a link-shared Google Drive folder (read-only).
// Usage: node scripts/fetch-assets.mjs "<Drive folder link>" [path/to/reference.mp4]
import {execFileSync} from 'node:child_process';
import {mkdirSync, writeFileSync, existsSync, readFileSync} from 'node:fs';
const [link, ref] = process.argv.slice(2);
const id = link?.match(/folders\/([\w-]+)/)?.[1];
if (!id) { console.error('Pass the Drive folder link.'); process.exit(1); }
mkdirSync('public/media', {recursive: true}); mkdirSync('public/audio', {recursive: true});
const wanted = new Set(JSON.parse(readFileSync('src/shots.json')).map((s) => s.src));
const html = await (await fetch(`https://drive.google.com/embeddedfolderview?id=${id}`)).text();
const found = new Map([...html.matchAll(/id="entry-([\w-]+)"[\s\S]*?flip-entry-title">(.*?)<\/div>/g)].map((m) => [m[2], m[1]]));
for (const name of wanted) {
  if (existsSync(`public/media/${name}`)) continue;
  if (!found.has(name)) { console.error(`Not in the folder: ${name}`); process.exitCode = 1; continue; }
  const r = await fetch(`https://drive.usercontent.google.com/download?id=${found.get(name)}&export=download&confirm=t`);
  if (!r.ok || (r.headers.get('content-type') ?? '').includes('text/html')) { console.error(`Download failed: ${name}`); process.exitCode = 1; continue; }
  writeFileSync(`public/media/${name}`, Buffer.from(await r.arrayBuffer())); console.log(name);
}
if (ref) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', ref, '-vn', '-c:a', 'copy', 'public/audio/reference.m4a']);
