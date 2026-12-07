// Renders every concept SVG to PNG @2x (transparent) and writes a browsable contact sheet.
// Usage: node render-png.mjs   (needs Playwright + Chromium available)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../concepts');
const SVG = path.join(ROOT, 'svg'), PNG = path.join(ROOT, 'png');
fs.mkdirSync(PNG, { recursive: true });
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
const scale = Number(process.env.SCALE || 2);

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: scale });
for (const m of manifest) {
  const src = fs.readFileSync(path.join(SVG, m.file), 'utf8');
  const [, w, h] = src.match(/width="([\d.]+)" height="([\d.]+)"/);
  // UI icons are 24px; render them at 96px so the PNG is usable.
  const k = m.group === 'ui' ? 4 : 1;
  await page.setViewportSize({ width: Math.ceil(w * k), height: Math.ceil(h * k) });
  await page.setContent(`<html><body style="margin:0;background:transparent"><div id="__wrap" style="width:${w * k}px;height:${h * k}px">${src.replace('<svg ', `<svg style="width:${w * k}px;height:${h * k}px;display:block" `)}</div></body></html>`);
  await page.locator("#__wrap").screenshot({ path: path.join(PNG, m.file.replace('.svg', `@${scale}x.png`)), omitBackground: true });
}

// Contact sheet
const STYLE = { S: 'Sticker', B: 'Heat-burn', L: 'Line' };
const bgFor = (m) => (m.style === 'B' ? '#EFDCC0' : m.group === 'pins' ? '#F4E4D8' : '#FFF8F0');
const groups = [['palms', 'Palm trees'], ['coconuts', 'Coconuts'], ['postcards', 'Postcards'], ['pins', 'Map pins'], ['buttons', 'Buttons · default / hover / pressed / disabled'], ['tags', 'Labels & badges'], ['ui', 'Website icons · 24px grid']];
let html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Icon Concepts</title>
<style>:root{--bg:#F4E4D8;--ink:#4B2618;--card:#FFFDF9}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 "DM Sans",system-ui,sans-serif;padding:32px 16px}
h1{font:800 40px/1 "Bricolage Grotesque",system-ui;margin:0 0 6px;text-transform:uppercase}h2{font:800 22px/1.1 "Bricolage Grotesque",system-ui;text-transform:uppercase;margin:40px 0 12px}
.grid{display:flex;flex-wrap:wrap;gap:12px}.t{background:var(--card);border-radius:14px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:8px}
.t .art{border-radius:10px;padding:10px;display:flex;align-items:center;justify-content:center}.t img{display:block;max-width:100%}.c{font:700 12px/1.2 "DM Sans",system-ui;letter-spacing:.04em;text-align:center}
.ui img{width:48px;height:48px}</style></head><body><h1>Icon concepts · round 1</h1><p>Pick by code, for example <b>P1-S</b> or <b>C2-B</b>. S = Sticker, B = Heat-burn, L = Line.</p>`;
for (const [g, title] of groups) {
  html += `<h2>${title}</h2><div class="grid${g === 'ui' ? ' ui' : ''}">`;
  for (const m of manifest.filter((x) => x.group === g)) {
    const w = g === 'ui' ? 48 : g === 'postcards' ? 300 : g === 'palms' || g === 'coconuts' ? 150 : undefined;
    html += `<div class="t"><div class="art" style="background:${bgFor(m)}"><img src="svg/${m.file}" alt="${m.title}"${w ? ` width="${w}"` : ''}></div><div class="c">${m.code}${m.state ? ' · ' + m.state : ''}<br>${m.style ? STYLE[m.style] + ' · ' : ''}${m.title}</div></div>`;
  }
  html += '</div>';
}
fs.writeFileSync(path.join(ROOT, 'index.html'), html + '</body></html>\n');

// Screenshot of the sheet for review
const p2 = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await p2.goto('file://' + path.join(ROOT, 'index.html'));
await p2.screenshot({ path: process.env.SHEET || path.join(HERE, 'sheet.png'), fullPage: true });
await browser.close();
console.log(`rendered ${manifest.length} PNGs @${scale}x`);
