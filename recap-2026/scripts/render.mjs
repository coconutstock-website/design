// Renders the picture with Remotion, then adds the reference soundtrack with a 0.08 s end fade.
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, rmSync} from 'node:fs';
const END = Number(readFileSync('src/Montage.tsx', 'utf8').match(/END = (\d+)/)[1]);
const secs = END / 30;
const wip = process.argv.includes('--wip');
if (!wip && !['otf', 'ttf', 'woff2'].some((e) => existsSync(`public/fonts/DreamCoast.${e}`))) {
  console.error('Stopped: add public/fonts/DreamCoast.otf (or .ttf / .woff2). The final never renders with a fallback font.');
  process.exit(1);
}
const id = wip ? 'RecapWIP' : 'Recap';
const base = wip ? 'out/Coconut_Stock_2026_REVIEW_v5' : 'out/Coconut_Stock_2026_Recap';
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7); // --only=stickers | --only=plain
const run = (c, a) => execFileSync(c, a, {stdio: 'inherit'});
const browser = process.env.CHROME_PATH ? [`--browser-executable=${process.env.CHROME_PATH}`] : [];
for (const kind of ['stickers', 'plain']) {
  if (only && only !== kind) continue;
  const picture = `out/picture-${kind}.mp4`;
  const out = `${base}_${kind === 'stickers' ? 'With_Stickers' : 'No_Stickers'}.mp4`;
  run('npx', ['remotion', 'render', 'src/index.ts', id, picture, `--props=${JSON.stringify({wip, stickers: kind === 'stickers'})}`, '--muted', '--codec=h264', '--crf=15', '--x264-preset=slow', '--pixel-format=yuv420p', '--color-space=bt709', '--image-format=jpeg', '--jpeg-quality=97', `--concurrency=${process.env.CONCURRENCY ?? 4}`, '--log=warn', ...browser]);
  run('ffmpeg', ['-v', 'error', '-y', '-i', picture, '-i', 'public/audio/reference.m4a', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', `atrim=0:${secs},afade=t=out:st=${secs - 0.12}:d=0.12`, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', String(secs), '-movflags', '+faststart', out]);
  rmSync(picture);
  console.log(out);
}
