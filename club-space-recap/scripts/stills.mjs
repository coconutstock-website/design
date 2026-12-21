// Render selected frames for QC: node scripts/stills.mjs <outDir> <frame> <frame> ...
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'fs';
import path from 'path';

const [outDir, ...frames] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const opts = fs.existsSync(browserExecutable) ? { browserExecutable } : {};
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('assets') });
const composition = await selectComposition({ serveUrl, id: 'CoconutStockClubSpaceRecap', ...opts });
for (const fr of frames) {
  await renderStill({ serveUrl, composition, frame: Number(fr), output: path.join(outDir, `f${String(fr).padStart(3, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 85, ...opts });
  process.stdout.write(fr + ' ');
}
console.log('done');
