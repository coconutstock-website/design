// Renders the picture with Remotion, then adds the reference soundtrack with a 0.08 s end fade.
import {execFileSync} from 'node:child_process';
import {existsSync, rmSync} from 'node:fs';
const wip = process.argv.includes('--wip');
if (!wip && !['otf', 'ttf', 'woff2'].some((e) => existsSync(`public/fonts/DreamCoast.${e}`))) {
  console.error('Stopped: add public/fonts/DreamCoast.otf (or .ttf / .woff2). The final never renders with a fallback font.');
  process.exit(1);
}
const [id, out] = wip ? ['RecapWIP', 'out/Coconut_Stock_2026_WIP_no-Dream-Coast.mp4'] : ['Recap', 'out/Coconut_Stock_2026_Recap.mp4'];
const run = (c, a) => execFileSync(c, a, {stdio: 'inherit'});
const browser = process.env.CHROME_PATH ? [`--browser-executable=${process.env.CHROME_PATH}`] : [];
run('npx', ['remotion', 'render', 'src/index.ts', id, 'out/picture.mp4', '--muted', '--codec=h264', '--crf=15', '--x264-preset=slow', '--pixel-format=yuv420p', '--color-space=bt709', '--image-format=jpeg', '--jpeg-quality=97', '--concurrency=4', '--log=warn', ...browser]);
run('ffmpeg', ['-v', 'error', '-y', '-i', 'out/picture.mp4', '-i', 'public/audio/reference.m4a', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'atrim=0:24,afade=t=out:st=23.92:d=0.08', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', '24', '-movflags', '+faststart', out]);
rmSync('out/picture.mp4');
console.log(out);
