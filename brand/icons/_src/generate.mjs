// Coconut Stock · icon concepts, round 1
// Draws every concept as an SVG from code so colours and shapes stay consistent.
// Usage: npm install && node generate.mjs   (writes ../concepts/svg/*.svg + manifest.json)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../concepts/svg');
fs.mkdirSync(OUT, { recursive: true });

// ── Palette (Variation B tokens + a few supporting tones for illustration) ──
export const C = {
  brown: '#4B2618', pink: '#FF3193', lime: '#DDF985', pale: '#EEFCC2', green: '#002217',
  palm: '#248B42', leaf: '#6DBE45', cream: '#FFF8F0', card: '#FFFDF9', blush: '#FFDDE2',
  bg: '#F4E4D8', sky: '#A6F1FF', yellow: '#FFF56B',
  // supporting illustration tones (proposed)
  trunk: '#A8693F', trunkDk: '#7A4429', husk: '#FAF3E8', huskMid: '#F0E2CE', huskDk: '#E2CCAE',
  huskBase: '#CBB892', opening: '#D9BE95', sand: '#EBD3BC', burnHusk: '#EBD6B6', burnMid: '#C08A5A',
  burnDark: '#6B3A22', disabled: '#EADCCF', disabledInk: '#B9A596',
};

const f = (n) => +(+n).toFixed(1);
const rad = (d) => (d * Math.PI) / 180;

// ── Fonts → outlined text ──
const FD = path.join(HERE, 'node_modules/@fontsource');
const font = (p) => opentype.loadSync(path.join(FD, p));
const F = {
  brico: font('bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff'),
  brico7: font('bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff'),
  dm: font('dm-sans/files/dm-sans-latin-700-normal.woff'),
  dm5: font('dm-sans/files/dm-sans-latin-500-normal.woff'),
  script: font('pinyon-script/files/pinyon-script-latin-400-normal.woff'),
};
function layout(str, fnt, size, ls = 0) {
  const glyphs = fnt.stringToGlyphs(str);
  const s = size / fnt.unitsPerEm;
  let x = 0;
  const pos = [];
  glyphs.forEach((g, i) => {
    pos.push(x);
    x += g.advanceWidth * s + ls;
    if (i < glyphs.length - 1) x += fnt.getKerningValue(g, glyphs[i + 1]) * s;
  });
  return { glyphs, pos, width: x - ls, s };
}
function textW(str, { font: fnt = F.brico, size = 16, ls = 0, sx = 1 }) {
  return layout(str, fnt, size, ls).width * sx;
}
function T(str, { font: fnt = F.brico, size = 16, x = 0, y = 0, ls = 0, anchor = 'start', sx = 1, fill = C.brown, maxW = 0, opacity }) {
  let L = layout(str, fnt, size, ls);
  if (maxW && L.width * sx > maxW) { size = (size * maxW) / (L.width * sx); L = layout(str, fnt, size, ls * (maxW / (L.width * sx))); }
  const w = L.width * sx;
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  let d = '';
  L.glyphs.forEach((g, i) => { d += g.getPath(L.pos[i], 0, size).toPathData(1); });
  const op = opacity != null ? ` opacity="${opacity}"` : '';
  return `<path transform="translate(${f(x0)} ${f(y)})${sx !== 1 ? ` scale(${sx} 1)` : ''}" d="${d}" fill="${fill}"${op}/>`;
}
function textShape(str, { font: fnt = F.brico, size = 16, x = 0, y = 0, ls = 0, sx = 1 }, tone = 'accent', c = C.brown, o = {}) {
  const L = layout(str, fnt, size, ls), w = L.width * sx;
  let d = '';
  L.glyphs.forEach((g, i) => { d += g.getPath(L.pos[i], 0, size).toPathData(1); });
  return P(d, tone, c, { tf: `translate(${f(x - w / 2)} ${f(y)}) scale(${sx} 1)`, noOutline: true, lfill: c, noStrokeB: true, ...o });
}
function arcText(str, { font: fnt = F.dm, size = 9, cx, cy, r, center = -90, ls = 1, fill = C.brown }) {
  const L = layout(str, fnt, size, ls);
  const total = L.width / r;
  const start = rad(center) - total / 2;
  let out = '';
  L.glyphs.forEach((g, i) => {
    const adv = g.advanceWidth * L.s;
    const ang = start + (L.pos[i] + adv / 2) / r;
    const px = cx + r * Math.cos(ang), py = cy + r * Math.sin(ang);
    const d = g.getPath(-adv / 2, 0, size).toPathData(1);
    if (d) out += `<path transform="translate(${f(px)} ${f(py)}) rotate(${f((ang * 180) / Math.PI + 90)})" d="${d}" fill="${fill}"/>`;
  });
  return out;
}

// ── Geometry helpers ──
const circle = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`;
function ell(cx, cy, rx, ry, rot = 0) {
  const a = rad(rot), dx = rx * Math.cos(a), dy = rx * Math.sin(a);
  return `M${f(cx - dx)} ${f(cy - dy)}A${rx} ${ry} ${rot} 1 0 ${f(cx + dx)} ${f(cy + dy)}A${rx} ${ry} ${rot} 1 0 ${f(cx - dx)} ${f(cy - dy)}Z`;
}
const rrect = (x, y, w, h, r) => `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${r} ${r} 0 0 1 ${f(x + w)} ${f(y + r)}V${f(y + h - r)}A${r} ${r} 0 0 1 ${f(x + w - r)} ${f(y + h)}H${f(x + r)}A${r} ${r} 0 0 1 ${f(x)} ${f(y + h - r)}V${f(y + r)}A${r} ${r} 0 0 1 ${f(x + r)} ${f(y)}Z`;
const poly = (pts) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z';
const bez = (a, b, c, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; };
const bezD = (a, b, c, t) => [2 * (1 - t) * (b[0] - a[0]) + 2 * t * (c[0] - b[0]), 2 * (1 - t) * (b[1] - a[1]) + 2 * t * (c[1] - b[1])];

// Scalloped circle (flower button, rating badge, calyx). Lobes bulge outward.
function scallop(cx, cy, R, n, rot = 0, bulge = 1.12) {
  const pts = [...Array(n)].map((_, i) => { const a = rad(rot) + (2 * Math.PI * i) / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  const rl = R * Math.sin(Math.PI / n) * bulge;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i <= n; i++) { const p = pts[i % n]; d += `A${f(rl)} ${f(rl)} 0 0 1 ${f(p[0])} ${f(p[1])}`; }
  return d + 'Z';
}
// Rectangle with semicircle bites (stamp perforation, outward=false) or bumps (wavy tag, outward=true)
function perfRect(x, y, w, h, r, gap, outward = false) {
  const sweep = outward ? 1 : 0;
  const edge = (len) => { const n = Math.max(1, Math.floor((len - gap) / (2 * r + gap))); const step = len / n; return [...Array(n)].map((_, i) => step * (i + 0.5)); };
  let d = `M${f(x)} ${f(y)}`;
  for (const c of edge(w)) d += `L${f(x + c - r)} ${f(y)}A${r} ${r} 0 0 ${sweep} ${f(x + c + r)} ${f(y)}`;
  d += `L${f(x + w)} ${f(y)}`;
  for (const c of edge(h)) d += `L${f(x + w)} ${f(y + c - r)}A${r} ${r} 0 0 ${sweep} ${f(x + w)} ${f(y + c + r)}`;
  d += `L${f(x + w)} ${f(y + h)}`;
  for (const c of edge(w)) d += `L${f(x + w - c + r)} ${f(y + h)}A${r} ${r} 0 0 ${sweep} ${f(x + w - c - r)} ${f(y + h)}`;
  d += `L${f(x)} ${f(y + h)}`;
  for (const c of edge(h)) d += `L${f(x)} ${f(y + h - c + r)}A${r} ${r} 0 0 ${sweep} ${f(x)} ${f(y + h - c - r)}`;
  return d + 'Z';
}
// Horizontal band of a circle between y0 and y1 (for the striped sunset sun)
function circleBand(cx, cy, r, y0, y1) {
  const xs = (y) => Math.sqrt(Math.max(0, r * r - (y - cy) ** 2));
  const a = xs(y0), b = xs(y1);
  if (y0 <= cy - r + 0.01) return `M${f(cx + b)} ${f(y1)}A${r} ${r} 0 0 0 ${f(cx - b)} ${f(y1)}Z`;
  return `M${f(cx - a)} ${f(y0)}L${f(cx + a)} ${f(y0)}A${r} ${r} 0 0 1 ${f(cx + b)} ${f(y1)}L${f(cx - b)} ${f(y1)}A${r} ${r} 0 0 1 ${f(cx - a)} ${f(y0)}Z`;
}
function sparkle(cx, cy, r) {
  const k = r * 0.18;
  return `M${f(cx)} ${f(cy - r)}C${f(cx + k)} ${f(cy - k)} ${f(cx + k)} ${f(cy - k)} ${f(cx + r)} ${f(cy)}C${f(cx + k)} ${f(cy + k)} ${f(cx + k)} ${f(cy + k)} ${f(cx)} ${f(cy + r)}C${f(cx - k)} ${f(cy + k)} ${f(cx - k)} ${f(cy + k)} ${f(cx - r)} ${f(cy)}C${f(cx - k)} ${f(cy - k)} ${f(cx - k)} ${f(cy - k)} ${f(cx)} ${f(cy - r)}Z`;
}

// ── Shape model: each shape has a tone so it can be drawn in three styles ──
// S = Sticker (flat brand colours, cream die-cut edge, soft shadow)
// B = Heat-burn (brown on coconut husk, engraved outlines)
// L = Line (brown outline, cream fill)
// F = Flat (sticker colours without the die-cut edge, used inside pins/stamps)
const P = (d, tone, c, o = {}) => ({ d, tone, c, ...o });
const Ln = (d, c, w, o = {}) => ({ d, kind: 'line', c, w, ...o });
const BURN = { light: C.burnHusk, mid: C.burnMid, dark: C.burnDark, accent: C.brown };

function inner(shapes, style, { mono } = {}) {
  let out = '';
  if (style === 'S') {
    const ol = shapes.filter((s) => !s.noOutline && (!s.only || s.only.includes('S'))).map((s) => s.kind === 'line'
      ? `<path${s.tf ? ` transform="${s.tf}"` : ''} d="${s.d}" fill="none" stroke="${C.cream}" stroke-width="${f(s.w + 12 / (s.tfs || 1))}" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path${s.tf ? ` transform="${s.tf}"` : ''} d="${s.d}" fill="${C.cream}" stroke="${C.cream}" stroke-width="${f(12 / (s.tfs || 1))}" stroke-linejoin="round"/>`).join('');
    out += `<g opacity="0.14" transform="translate(0 5)">${ol.replaceAll(C.cream, C.brown)}</g><g>${ol}</g>`;
  }
  const st = style === 'F' || style === 'M' ? 'S' : style;
  for (const s of shapes) {
    if (s.only && !s.only.includes(st)) continue;
    if (mono && s.detail) continue;
    const op = (s.opacity != null && st === 'S' ? ` opacity="${s.opacity}"` : '') + (s.tf ? ` transform="${s.tf}"` : '');
    if (s.kind === 'line') {
      const col = mono || (st === 'S' ? s.c : st === 'B' ? s.bc || C.brown : s.lc || C.brown);
      const w = st === 'L' ? s.lw || Math.min(Math.max(s.w * 0.6, 4), 6) : s.w;
      out += `<path d="${s.d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}${op}/>`;
    } else if (st === 'S') {
      out += `<path d="${s.d}" fill="${mono || s.c}"${s.stroke ? ` stroke="${s.stroke}" stroke-width="${s.sw || 3}" stroke-linejoin="round"` : ''}${op}/>`;
    } else if (st === 'B') {
      out += `<path d="${s.d}" fill="${s.bfill || BURN[s.tone] || C.burnHusk}"${s.noStrokeB ? '' : ` stroke="${C.brown}" stroke-width="3.5" stroke-linejoin="round"`}${op}/>`;
    } else {
      out += `<path d="${s.d}" fill="${s.lfill || C.card}"${s.lfill && s.noStrokeB ? '' : ` stroke="${C.brown}" stroke-width="${s.lsw || 6}" stroke-linejoin="round"`}${op}/>`;
    }
  }
  return out;
}
const svg = (w, h, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;

// ── Palm tree ──
const FRONDS = [
  // angle, length, droop, lift, width, tone
  [-160, 92, 0.3, 0.22, 15, 'dark'], [-20, 92, 0.3, 0.22, 15, 'dark'], [-98, 70, 0.04, 0.1, 13, 'dark'],
  [-58, 80, 0.12, 0.2, 14, 'dark'], [-128, 80, 0.12, 0.2, 14, 'dark'],
  [172, 78, 0.55, 0.16, 14, 'light'], [8, 80, 0.55, 0.16, 14, 'light'], [-142, 64, 0.3, 0.14, 12, 'light'], [-38, 66, 0.3, 0.14, 12, 'light'],
];
function frond(Cn, ang, len, droop, lift, w, n = 7) {
  const dir = [Math.cos(rad(ang)), Math.sin(rad(ang))];
  const Tp = [Cn[0] + dir[0] * len, Cn[1] + dir[1] * len + droop * len];
  const Pp = [Cn[0] + dir[0] * len * 0.55, Cn[1] + dir[1] * len * 0.55 - lift * len];
  const sgn = dir[0] >= 0 ? 1 : -1; // pick the normal that points "up" for this side
  const up = [], lo = [], N = n * 2;
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = bez(Cn, Pp, Tp, t), d = bezD(Cn, Pp, Tp, t);
    const L = Math.hypot(d[0], d[1]) || 1;
    const nx = (sgn * d[1]) / L, ny = (-sgn * d[0]) / L;
    const env = Math.pow(Math.sin(Math.PI * Math.min(t, 0.999)), 0.7) * (t < 0.12 ? t / 0.12 : 1);
    up.push([p[0] + nx * w * 0.32 * env, p[1] + ny * w * 0.32 * env]);
    if (i % 2 === 1) { const t2 = Math.min(1, t + 0.06), p2 = bez(Cn, Pp, Tp, t2); lo.push([p2[0] - nx * w * env, p2[1] - ny * w * env]); }
    else lo.push([p[0] - nx * w * 0.3 * env, p[1] - ny * w * 0.3 * env]);
  }
  return { d: poly(up.concat(lo.reverse())), spine: `M${f(Cn[0])} ${f(Cn[1])}Q${f(Pp[0])} ${f(Pp[1])} ${f(Tp[0])} ${f(Tp[1])}` };
}
function palm({ base = [112, 228], top = [128, 96], wB = 26, wT = 13, bulge = -16, s = 1, flip = false, color, nuts = true, cols = {} } = {}) {
  const sh = [];
  const L0 = [base[0] - wB / 2, base[1]], L2 = [top[0] - wT / 2, top[1]];
  const R0 = [base[0] + wB / 2, base[1]], R2 = [top[0] + wT / 2, top[1]];
  const L1 = [(L0[0] + L2[0]) / 2 + bulge, (L0[1] + L2[1]) / 2], R1 = [(R0[0] + R2[0]) / 2 + bulge, (R0[1] + R2[1]) / 2];
  sh.push(P(`M${f(L0[0])} ${f(L0[1])}Q${f(L1[0])} ${f(L1[1])} ${f(L2[0])} ${f(L2[1])}L${f(R2[0])} ${f(R2[1])}Q${f(R1[0])} ${f(R1[1])} ${f(R0[0])} ${f(R0[1])}Z`, 'mid', color || cols.trunk || C.trunk));
  for (let t = 0.1; t < 0.9; t += 0.11) {
    const a = bez(L0, L1, L2, t), b = bez(R0, R1, R2, t);
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3];
    sh.push(Ln(`M${f(a[0] + (b[0] - a[0]) * 0.18)} ${f(a[1])}Q${f(m[0])} ${f(m[1])} ${f(b[0] - (b[0] - a[0]) * 0.18)} ${f(b[1])}`, cols.trunkDk || C.trunkDk, 3, { detail: true, only: ['S', 'B'] }));
  }
  const Cn = [top[0], top[1] - 2];
  const fr = FRONDS.map(([a, l, dr, li, w, tone]) => ({ ...frond(Cn, flip ? 180 - a : a, l * s, dr, li, 1.2 * w * Math.max(s, 0.8)), tone }));
  for (const tone of ['dark', 'light']) {
    if (tone === 'light' && nuts) {
      [[-8, 10], [7, 12], [0, 18]].forEach(([dx, dy]) => sh.push(P(circle(Cn[0] + dx * s, Cn[1] + dy * s, 8 * Math.max(s, 0.7)), 'dark', color || cols.nut || C.trunkDk, cols.nutStroke ? { stroke: cols.nutStroke, sw: 2 } : {})));
    }
    for (const q of fr.filter((x) => x.tone === tone)) {
      sh.push(P(q.d, tone, color || (tone === 'dark' ? cols.dark || C.palm : cols.light || C.leaf)));
      sh.push(Ln(q.spine, tone === 'dark' ? cols.spineDark || C.leaf : cols.spineLight || C.lime, 2.5, { detail: true, only: ['S'] }));
    }
  }
  return sh;
}

// ── Fan palm leaf (P4) ──
function leaflet(Cn, ang, len, w) {
  const dir = [Math.cos(rad(ang)), Math.sin(rad(ang))], n = [-dir[1], dir[0]];
  const Tp = [Cn[0] + dir[0] * len, Cn[1] + dir[1] * len], M = [Cn[0] + dir[0] * len * 0.55, Cn[1] + dir[1] * len * 0.55];
  return { d: `M${f(Cn[0])} ${f(Cn[1])}Q${f(M[0] + n[0] * w * 2)} ${f(M[1] + n[1] * w * 2)} ${f(Tp[0])} ${f(Tp[1])}Q${f(M[0] - n[0] * w * 2)} ${f(M[1] - n[1] * w * 2)} ${f(Cn[0])} ${f(Cn[1])}Z`, rib: `M${f(Cn[0] + dir[0] * 14)} ${f(Cn[1] + dir[1] * 14)}L${f(Cn[0] + dir[0] * len * 0.82)} ${f(Cn[1] + dir[1] * len * 0.82)}` };
}
function fanLeaf({ cx = 120, cy = 126, s = 1, color } = {}) {
  const sh = [Ln(`M${f(cx - 4 * s)} ${f(cy + 98 * s)}Q${f(cx + 6 * s)} ${f(cy + 50 * s)} ${f(cx)} ${f(cy)}`, color || C.palm, 10 * s)];
  const n = 13;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), ang = -176 + 172 * k, len = (100 - 22 * Math.abs(k - 0.5) * 2) * s;
    const q = leaflet([cx, cy], ang, len, 10 * s);
    sh.push(P(q.d, i % 2 ? 'light' : 'dark', color || (i % 2 ? C.leaf : C.palm)));
    sh.push(Ln(q.rib, i % 2 ? C.lime : C.leaf, 2.2 * s, { detail: true, only: ['S'] }));
  }
  sh.push(P(circle(cx, cy + 2 * s, 12 * s), 'dark', color || C.palm));
  return sh;
}

// ── Coconuts (traced from Coconut Stock's own product photos) ──
// Closed Catmull-Rom spline through points → smooth cubic path
function spline(pts) {
  const n = pts.length, P2 = (i) => pts[(i + n) % n];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = P2(i - 1), p1 = P2(i), p2 = P2(i + 1), p3 = P2(i + 2);
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
const GREEN_OUTLINE = [[122, 20], [175, 44], [204, 96], [188, 160], [134, 204], [88, 200], [50, 166], [36, 100], [68, 43]];
const G = { dark: '#4F9A2C', mid: '#6FB236', light: '#97CB45', shine: '#C9E46E', speck: '#8A6A3A' };
function greenCoco({ face = false } = {}) {
  const inner = GREEN_OUTLINE.map(([x, y]) => [x + (x - 120) * -0.1 + 6, y + (y - 112) * -0.1 - 7]);
  const sh = [
    P(spline(GREEN_OUTLINE), 'dark', G.dark),
    P(spline(inner), 'light', G.light, { noOutline: true }),
    P(ell(146, 54, 22, 9, -24), 'light', G.shine, { only: ['S'], noOutline: true }),
    Ln('M50 104Q56 66 88 44', C.lime, 7, { bc: C.burnHusk, noOutline: true }),
  ];
  if (!face) {
    const dimple = [104, 152];
    for (const [x, y, cx, cy] of [[62, 118, 80, 128], [76, 86, 86, 116], [110, 70, 104, 110], [146, 84, 124, 116], [176, 118, 140, 130], [160, 168, 134, 156], [70, 172, 86, 160]]) {
      sh.push(Ln(`M${dimple[0]} ${dimple[1]}Q${cx} ${cy} ${x} ${y}`, G.dark, 2.4, { only: ['S', 'B'], detail: true, noOutline: true, opacity: 0.7 }));
    }
    sh.push(P(circle(dimple[0], dimple[1], 4), 'accent', C.brown, { lfill: C.brown, noOutline: true }));
    for (const [x, y, r] of [[96, 64, 3], [158, 100, 2.5], [132, 92, 2], [84, 136, 2.2], [168, 136, 2.6], [118, 178, 2]]) sh.push(P(ell(x, y, r * 1.6, r, 30), 'accent', G.speck, { only: ['S'], noOutline: true }));
  } else {
    sh.push(P(ell(98, 108, 8, 10, -8), 'accent', C.brown, { lfill: C.brown, noOutline: true }));
    sh.push(P(ell(142, 104, 8, 10, -8), 'accent', C.brown, { lfill: C.brown, noOutline: true }));
    sh.push(P(circle(100.5, 104, 2.6), 'light', '#fff', { only: ['S'], noOutline: true }));
    sh.push(P(circle(144.5, 100, 2.6), 'light', '#fff', { only: ['S'], noOutline: true }));
    sh.push(Ln('M106 134Q121 146 136 130', C.brown, 5, { noOutline: true }));
    sh.push(P(ell(82, 132, 11, 7, -8), 'mid', C.pink, { only: ['S'], opacity: 0.55, noOutline: true }));
    sh.push(P(ell(160, 126, 11, 7, -8), 'mid', C.pink, { only: ['S'], opacity: 0.55, noOutline: true }));
  }
  return sh;
}
// Trimmed Thai young coconut: pointed cone top, near-straight sides, grey chamfered base.
const T_COL = { body: '#F6EDDF', shade: '#EADCC6', f1: '#FCF7EE', f2: '#F2E6D2', f3: '#E5D3B8', base: '#CEC5B3', fibre: '#E2D3BC', edge: '#D6C3A6', flesh: '#FFFDF7', bamboo: '#D6AE74', bambooDk: '#A97E48', bambooLt: '#EBD2A2' };
function trimmedCoco({ open = false, stamp = false, col = {}, ink } = {}) {
  const TC = { ...T_COL, ...col };
  const apex = [120, 20], sL = [34, 68], sR = [206, 68], f1 = [80, 76], mid = [120, 79], f2 = [160, 76];
  const edge = ink ? { stroke: ink, sw: 3.5 } : { stroke: TC.edge, sw: 2 };
  const body = 'M34 68L80 76L120 79L160 76L206 68C211 100 211 150 204 184L186 216Q184 220 179 220H61Q56 220 54 216L36 184C29 150 29 100 34 68Z';
  const sh = [
    P(body, 'light', TC.body, edge),
    P('M180 74L206 68C211 100 211 150 204 184L190 186C196 150 194 104 180 74Z', 'mid', TC.shade, { noOutline: true, noStrokeB: true, bfill: C.burnHusk, only: ['S', 'B'] }),
    P('M36 184Q120 194 204 184L186 216Q184 220 179 220H61Q56 220 54 216Z', 'mid', TC.base, { noOutline: true }),
  ];
  const at = (a, b, y) => [a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]), y];
  if (!open) {
    sh.push(P(poly([apex, sL, f1]), 'light', TC.f1, edge));
    sh.push(P(poly([apex, f1, mid, f2]), 'mid', TC.f2, edge));
    sh.push(P(poly([apex, f2, sR]), 'dark', TC.f3, edge));
  } else {
    const y = 40, a = at(apex, sL, y), b = at(apex, f1, y), c = at(apex, f2, y), d = at(apex, sR, y);
    sh.push(P(poly([a, sL, f1, b]), 'light', TC.f1, edge));
    sh.push(P(poly([b, f1, mid, f2, c]), 'mid', TC.f2, edge));
    sh.push(P(poly([c, f2, sR, d]), 'dark', TC.f3, edge));
    sh.push(P(ell(120, 41, 36, 7), 'light', TC.flesh, edge));
    sh.push(P(ell(121, 42, 24, 4), 'mid', TC.f3, { noOutline: true }));
  }
  [[58, 104, 132], [72, 120, 150], [178, 100, 124], [104, 128, 152], [150, 132, 156]].forEach(([x, a, b]) => sh.push(Ln(`M${x} ${a}L${x} ${b}`, TC.fibre, 2.5, { only: ['S'], detail: true, noOutline: true })));
  if (stamp) {
    // Double ring like the Coconut Stock burn mark, with a small coconut + dotted straw inside
    sh.push(Ln(circle(120, 130, 38), C.brown, 3.2, { noOutline: true }));
    sh.push(Ln(circle(120, 130, 33), C.brown, 1.6, { noOutline: true }));
    sh.push(Ln('M116 112h.1M118 106h.1M120 100h.1', C.brown, 3.2, { noOutline: true }));
    sh.push(textShape('COCONUT', { font: F.brico, size: 15, x: 120, y: 132, sx: 0.78, ls: 0.3 }));
    sh.push(textShape('STOCK', { font: F.brico, size: 19, x: 120, y: 151, sx: 0.8, ls: 0.4 }));
  }
  return sh;
}
function cocoDrink({ straw = 'bamboo', garnish = null, splash = false } = {}) {
  const k = 0.78, tf = `translate(${f(120 - 120 * k)} ${f(226 - 220 * k)}) scale(${k})`;
  const g = (arr) => arr.map((x) => ({ ...x, tf, tfs: k }));
  const sh = g(trimmedCoco({ open: true }));
  if (garnish === 'hibiscus') {
    sh.push(P('M40 118Q30 92 52 78Q62 100 40 118Z', 'mid', C.leaf, { stroke: C.palm, sw: 1.5 }));
  }
  if (straw === 'pink' || straw === 'double') {
    sh.push(Ln('M114 88L72 6', C.pink, 10));
    sh.push(Ln('M114 88L72 6', C.card, 10, { only: ['S'], detail: true, noOutline: true, dash: '7 9' }));
  } else {
    // long bamboo straw rising up-left out of the opening (as in the product photo)
    sh.push(Ln('M114 88L72 6', T_COL.bamboo, 10, { lc: C.brown }));
    sh.push(Ln('M110 82L72 6', T_COL.bambooLt, 2.5, { only: ['S'], detail: true, noOutline: true }));
    sh.push(Ln('M87 32l4.5-2.2M98 54l4.5-2.2', T_COL.bambooDk, 2, { only: ['S'], detail: true, noOutline: true }));
  }
  if (straw === 'double') sh.push(Ln('M124 86L148 6', C.lime, 10, { stroke: C.palm }));
  // the trimmed cone-tip lid, tilted and resting on the right
  sh.push(...g([
    P('M120 39L182 51L180 56L119 44Z', 'light', T_COL.flesh, { stroke: T_COL.edge, sw: 2 }),
    P('M162 14L120 39L150 45Z', 'light', T_COL.f1, { stroke: T_COL.edge, sw: 2 }),
    P('M162 14L150 45L182 51Z', 'dark', T_COL.f3, { stroke: T_COL.edge, sw: 2 }),
  ]));
  if (garnish === 'hibiscus') {
    sh.push(P(scallop(58, 112, 17, 5, -90, 1.7), 'mid', C.pink, { stroke: '#E81C80', sw: 1.5 }));
    sh.push(P(circle(58, 112, 6), 'light', C.yellow, { noOutline: true }));
    sh.push(Ln('M58 112L72 98', C.yellow, 2.5, { noOutline: true }));
    sh.push(P(circle(73, 97, 2.6), 'light', C.yellow, { noOutline: true }));
  }
  if (garnish === 'umbrella') {
    sh.push(Ln('M136 86L182 36', C.brown, 3.5));
    const canopy = 'M-32 0A32 32 0 0 1 32 0Q27 6 21.3 0Q16 6 10.7 0Q5.3 6 0 0Q-5.3 6 -10.7 0Q-16 6 -21.3 0Q-27 6 -32 0Z';
    sh.push(P(canopy, 'mid', C.pink, { tf: 'translate(186 32) rotate(38)' }));
    sh.push(Ln('M0 -32L0 0M-22 -22L-10.7 0M22 -22L10.7 0', C.lime, 2.5, { tf: 'translate(186 32) rotate(38)', noOutline: true }));
    sh.push(P('M52 104Q60 76 92 74Q84 100 52 104Z', 'mid', C.lime, { stroke: C.palm, sw: 2 }));
    sh.push(Ln('M52 104Q70 88 92 74', C.palm, 2, { noOutline: true }));
  }
  if (splash) {
    for (const x of sh) { x.tf = `rotate(-10 120 140)${x.tf ? ' ' + x.tf : ''}`; }
    const drop = (x, y, r) => `M${x} ${f(y - 1.7 * r)}C${f(x + r)} ${f(y - 0.4 * r)} ${f(x + r)} ${f(y + r)} ${x} ${f(y + r)}C${f(x - r)} ${f(y + r)} ${f(x - r)} ${f(y - 0.4 * r)} ${x} ${f(y - 1.7 * r)}Z`;
    for (const [x, y, r] of [[200, 70, 9], [214, 120, 6], [30, 66, 7], [22, 140, 9], [196, 178, 5]]) {
      sh.push(P(drop(x, y, r), 'light', C.sky, { stroke: '#6FD6EA', sw: 1.5 }));
      sh.push(P(circle(x - r * 0.35, y, r * 0.25), 'light', '#fff', { noOutline: true }));
    }
    sh.push(P(sparkle(170, 16, 12), 'accent', C.pink));
    sh.push(P(sparkle(40, 196, 8), 'accent', C.lime));
  }
  return sh;
}
function logoCoco() {
  const sh = trimmedCoco({ stamp: true });
  sh.push(P(sparkle(214, 34, 14), 'accent', C.pink));
  sh.push(P(sparkle(22, 104, 8), 'accent', C.lime));
  return sh;
}
// ── Sunset badge (P3) ──
function sunsetBadge() {
  const sh = [P(circle(120, 120, 100), 'light', C.lime)];
  const cx = 120, cy = 132, r = 58;
  const bands = [[cy - r, cy + 2], [cy + 7, cy + 16], [cy + 22, cy + 29], [cy + 35, cy + 40], [cy + 46, cy + 49]];
  bands.forEach(([a, b]) => sh.push(P(circleBand(cx, cy, r, a, b), 'mid', C.pink, { noOutline: true })));
  sh.push(...palm({ base: [100, 190], top: [136, 84], wB: 16, wT: 9, bulge: -10, s: 0.72, color: C.green, nuts: false }).filter((x) => !x.detail).map((x) => ({ ...x, tone: 'accent', noOutline: true })));
  sh.push(P('M48.6 190Q120 166 191.4 190A100 100 0 0 1 48.6 190Z', 'accent', C.green, { noOutline: true }));
  sh.push(Ln('M150 205Q160 201 170 205M70 205Q80 201 90 205', C.lime, 3, { detail: true, noOutline: true, bc: C.burnHusk, only: ['S', 'B'] }));
  return sh;
}
function palmPair() {
  const sh = [];
  sh.push(...palm({ base: [86, 206], top: [62, 92], wB: 22, wT: 11, bulge: 12, s: 0.82, flip: true }));
  sh.push(...palm({ base: [152, 206], top: [176, 122], wB: 18, wT: 10, bulge: -10, s: 0.62 }));
  sh.push(P('M26 214Q120 176 214 214Q120 222 26 214Z', 'light', C.sand));
  sh.push(Ln('M40 228Q52 222 64 228Q76 234 88 228M150 228Q162 222 174 228Q186 234 198 228', C.sky, 4, { lc: C.brown }));
  return sh;
}

// ── Postcards ──
const MARKETS = [
  { code: 'miami', city: 'MIAMI', mark: 'MIAMI · FLORIDA', bg: C.blush, stamp: C.pink, ink: C.brown },
  { code: 'orlando', city: 'ORLANDO', mark: 'ORLANDO · FLORIDA', bg: C.lime, stamp: C.palm, ink: C.brown },
  { code: 'houston', city: 'HOUSTON', mark: 'HOUSTON · TEXAS', bg: C.sky, stamp: C.pink, ink: C.brown },
  { code: 'tampa', city: 'TAMPA', mark: 'TAMPA · FLORIDA', bg: C.yellow, stamp: C.palm, ink: C.brown },
  { code: 'bahamas', city: 'BAHAMAS', mark: 'NASSAU · BAHAMAS', bg: C.pink, stamp: C.lime, ink: C.cream },
];
const mini = (shapes, style, x, y, s, opts) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${inner(shapes, style, opts)}</g>`;
function stamp(x, y, w, h, inkBg, art) {
  return `<g><path d="${perfRect(x + 2, y + 3, w, h, 4, 3)}" fill="${C.brown}" opacity="0.15"/><path d="${perfRect(x, y, w, h, 4, 3)}" fill="${C.card}"/>`
    + `<rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="3" fill="${inkBg}"/>${art}</g>`;
}
function postmark(cx, cy, text, ink, year = '2015') {
  let o = `<g opacity="0.85"><path d="${circle(cx, cy, 34)}" stroke="${ink}" stroke-width="2.5"/><path d="${circle(cx, cy, 24)}" stroke="${ink}" stroke-width="1.5"/>`;
  o += arcText(text, { cx, cy, r: 26.5, size: 6.8, ls: 0.7, fill: ink, center: -90 });
  o += T(year, { font: F.brico, size: 14, x: cx, y: cy + 5, anchor: 'middle', fill: ink });
  o += `<path d="M${cx - 3} ${cy + 13}h6" stroke="${ink}" stroke-width="1.5"/></g>`;
  return o;
}
const wavy = (x0, x1, y, ink, a = 3) => { let d = `M${x0} ${y}`; for (let x = x0; x < x1; x += 16) d += `q4 ${-a} 8 0t8 0`; return `<path d="${d}" stroke="${ink}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`; };

function marketPostcard(m) {
  let b = `<path d="${rrect(10, 14, 344, 224, 16)}" fill="${C.brown}" opacity="0.14"/><path d="${rrect(6, 6, 344, 224, 16)}" fill="${m.bg}"/>`;
  b += `<path d="${rrect(16, 16, 324, 204, 9)}" stroke="${m.ink}" stroke-opacity="0.25" stroke-width="1.5"/>`;
  b += mini(palm(), 'F', 24, 26, 0.36);
  b += T('COCONUT STOCK', { font: F.dm, size: 10, x: 112, y: 44, ls: 2, fill: m.ink });
  b += wavy(112, 208, 98, m.ink) + wavy(112, 208, 108, m.ink) + wavy(112, 208, 118, m.ink);
  b += stamp(262, 24, 66, 80, m.stamp, mini(trimmedCoco(), 'F', 271, 38, 0.2));
  b += postmark(246, 108, m.mark, m.ink);
  b += T('GREETINGS FROM', { font: F.dm, size: 12, x: 28, y: 150, ls: 2.4, fill: m.ink });
  b += T(m.city, { font: F.brico, size: 72, x: 25, y: 210, sx: 0.8, fill: m.ink, maxW: 300 });
  return svg(360, 244, b);
}
function photoCards() {
  const defs = `<linearGradient id="pcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky}"/><stop offset="0.55" stop-color="${C.cream}"/><stop offset="1" stop-color="${C.sand}"/></linearGradient>`;
  const card = (cx, cy, rot, label) => {
    const x = cx - 70, y = cy - 86;
    return `<g transform="rotate(${rot} ${cx} ${cy})"><rect x="${x + 3}" y="${y + 8}" width="140" height="172" rx="12" fill="${C.brown}" opacity="0.16"/>`
      + `<rect x="${x}" y="${y}" width="140" height="172" rx="12" fill="${C.card}"/><rect x="${x + 9}" y="${y + 9}" width="122" height="128" rx="6" fill="url(#pcg)"/>`
      + mini(trimmedCoco(), 'F', x + 34, y + 38, 0.3)
      + T(label, { font: F.dm, size: 9, x: cx, y: y + 158, anchor: 'middle', ls: 1.6, fill: C.brown }) + `</g>`;
  };
  return svg(360, 270, card(108, 138, -9, 'WEDDINGS') + card(252, 140, 7, 'FESTIVALS') + card(180, 126, 0, 'HOTELS'), defs);
}
function postcardBack() {
  let b = `<path d="${rrect(10, 14, 344, 224, 16)}" fill="${C.brown}" opacity="0.14"/><path d="${rrect(6, 6, 344, 224, 16)}" fill="${C.card}" stroke="${C.bg}" stroke-width="2"/>`;
  b += T('POST CARD', { font: F.dm, size: 10, x: 28, y: 38, ls: 3, fill: C.brown, opacity: 0.6 });
  b += `<path d="M192 40V206" stroke="${C.bg}" stroke-width="2"/>`;
  b += T('The coconuts were', { font: F.script, size: 24, x: 26, y: 92, fill: C.brown, maxW: 156 });
  b += T('the hit of the night!', { font: F.script, size: 24, x: 26, y: 122, fill: C.brown, maxW: 156 });
  b += T('Sofia, Miami (sample text)', { font: F.dm5, size: 11, x: 28, y: 158, fill: C.brown, opacity: 0.75 });
  for (let i = 0; i < 5; i++) b += `<path d="${sparkle(34 + i * 18, 186, 7)}" fill="${C.pink}"/>`;
  b += stamp(272, 22, 58, 70, C.pink, mini(palm(), 'F', 280, 32, 0.18));
  b += postmark(258, 96, 'COCONUT STOCK', C.brown);
  b += wavy(204, 226, 90, C.brown) + wavy(204, 226, 100, C.brown);
  [158, 180, 202].forEach((y) => { b += `<path d="M208 ${y}H334" stroke="${C.sand}" stroke-width="2"/>`; });
  return svg(360, 244, b);
}
function ticket() {
  const d = `M20 20H244A12 12 0 0 0 268 20H340V140H268A12 12 0 0 0 244 140H20Z`;
  let b = `<path d="${d}" transform="translate(3 6)" fill="${C.brown}" opacity="0.14"/><path d="${d}" fill="${C.lime}"/>`;
  b += `<path d="M256 34V126" stroke="${C.green}" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round"/>`;
  b += T('ADMIT ONE · SERVED FRESH', { font: F.dm, size: 10, x: 38, y: 50, ls: 1.8, fill: C.green });
  b += T('FRESH COCONUT', { font: F.brico, size: 36, x: 36, y: 96, sx: 0.8, fill: C.green, maxW: 196 });
  b += T('Your logo, heat-branded on every one', { font: F.dm5, size: 11, x: 38, y: 120, fill: C.green });
  b += mini(trimmedCoco(), 'F', 270, 42, 0.3);
  return svg(360, 160, b);
}
function luggageTag() {
  const d = 'M56 74L96 36H144L184 74V206Q184 220 170 220H70Q56 220 56 206Z';
  let g = `<path d="${d}" transform="translate(3 6)" fill="${C.brown}" opacity="0.14"/><path d="${d}" fill="${C.pink}"/>`;
  g += `<path d="${circle(120, 64, 10)}" fill="${C.card}"/><path d="${circle(120, 64, 14)}" stroke="${C.cream}" stroke-width="3"/>`;
  g += T('SHIPPED', { font: F.brico, size: 30, x: 120, y: 128, anchor: 'middle', sx: 0.8, fill: C.cream, maxW: 104 });
  g += T('NATIONWIDE', { font: F.brico, size: 30, x: 120, y: 156, anchor: 'middle', sx: 0.8, fill: C.cream, maxW: 104 });
  g += T('THAILAND TO YOUR DOOR', { font: F.dm, size: 8, x: 120, y: 190, anchor: 'middle', ls: 1.1, fill: C.cream, maxW: 104 });
  const b = `<path d="M120 54Q100 16 132 4" stroke="${C.brown}" stroke-width="3" stroke-linecap="round"/><g transform="rotate(-10 120 130)">${g}</g>`;
  return svg(240, 240, b);
}

// ── Map pins ──
const PIN = 'M40 96C40 96 8 62 8 38A32 32 0 0 1 72 38C72 62 40 96 40 96Z';
function pinArt(kind) {
  if (kind === 'coconut') return `<path d="${PIN}" fill="${C.pink}"/><path d="${circle(40, 38, 23)}" fill="${C.card}"/>` + mini(youngCoco(), 'F', 20, 16, 0.17);
  if (kind === 'palm') return `<path d="${PIN}" fill="${C.green}"/>` + mini(palm(), 'M', 15, 11, 0.21, { mono: C.lime });
  return `<path d="${ell(40, 94, 16, 4.5)}" fill="${C.brown}" opacity="0.18"/><path d="M27 66H53L40 92Z" fill="${C.pink}" stroke="${C.pink}" stroke-width="5" stroke-linejoin="round"/>` + mini(trimmedCoco(), 'S', 0, -4, 0.333);
}
function pin(kind, active) {
  if (!active) return svg(80, 100, pinArt(kind));
  const rings = `<path d="${ell(50, 112, 34, 10)}" fill="${C.pink}" opacity="0.14"/><path d="${ell(50, 112, 20, 6)}" fill="${C.pink}" opacity="0.3"/>`;
  return svg(100, 124, rings + `<g transform="translate(4 2) scale(1.15)">${pinArt(kind)}</g>`);
}

// ── UI icons (24px grid, 2px stroke, round caps) ──
const UI = {
  'arrow-right': ['M5 12h14', 'M13 6l6 6-6 6'],
  'arrow-up-right': ['M7 17L17 7', 'M8 7h9v9'],
  'arrow-down-right': ['M7 7l10 10', 'M17 8v9H8'],
  'chevron-left': ['M15 5l-7 7 7 7'],
  'chevron-right': ['M9 5l7 7-7 7'],
  'chevron-down': ['M5 9l7 7 7-7'],
  menu: ['M4 9h16', 'M4 15h16'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  star: ['M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z'],
  sparkle: ['M12 3C12.8 8 16 11.2 21 12C16 12.8 12.8 16 12 21C11.2 16 8 12.8 3 12C8 11.2 11.2 8 12 3Z'],
  'map-pin': ['M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z', circle(12, 9.5, 2.5)],
  phone: ['M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z'],
  mail: [rrect(3, 5, 18, 14, 2.5), 'M4 7.5l8 6 8-6'],
  instagram: [rrect(3.5, 3.5, 17, 17, 5), circle(12, 12, 4), 'M17.2 6.8h.1'],
  calendar: [rrect(3.5, 5, 17, 15, 2.5), 'M3.5 10h17', 'M8 3v4', 'M16 3v4'],
  hotel: ['M4.5 21V5.5A1.5 1.5 0 0 1 6 4h8a1.5 1.5 0 0 1 1.5 1.5V21', 'M15.5 10H18a1.5 1.5 0 0 1 1.5 1.5V21', 'M2.5 21h19', 'M8 8h1M11 8h1M8 12h1M11 12h1', 'M9 21v-4h2v4'],
  truck: [rrect(2.5, 6, 11, 9.5, 1), 'M13.5 9h4.2l2.8 3.6v2.9h-7', circle(6.5, 17.8, 1.9), circle(17, 17.8, 1.9)],
  upload: ['M12 15V4', 'M7.5 8.5L12 4l4.5 4.5', 'M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15'],
  play: ['M8 5.5v13l11-6.5z'],
  coconut: ['M6.6 10.4L11.2 4h1.6l4.6 6.4', 'M6.6 10.4c-.6 2.9-.5 5.8.3 8.2.3.8 1 1.4 1.9 1.4h6.4c.9 0 1.6-.6 1.9-1.4.8-2.4.9-5.3.3-8.2', 'M6.6 10.4c1.7.8 3.5 1.1 5.4 1.1s3.7-.3 5.4-1.1', 'M12 4v7.5'],
  palm: ['M13 21c0-4-.6-7.6-1.8-10.8', 'M11.2 10.2C9.5 7.6 6.5 7 3.5 8.5', 'M11.2 10.2C11 7 12.8 4.6 16 4', 'M11.2 10.2c2.6-1.6 6-1 8.3 1.3', 'M11.2 10.2c-2.6.6-4.4 2.6-5 5.2', 'M11.2 10.2c2.4.8 4 2.8 4.4 5.4'],
  leaf: ['M12 21v-8', 'M12 13L5 6', 'M12 13l7-7', 'M12 13V3', 'M12 13l-8.5-2', 'M12 13l8.5-2'],
};
const uiGlyph = (name, color = C.brown, sw = 2) => `<g stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="none">${UI[name].map((d) => `<path d="${d}"/>`).join('')}</g>`;
const uiAt = (name, x, y, size, color, sw = 2) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(size / 24)})">${uiGlyph(name, color, sw)}</g>`;

// ── Buttons ──
const STATES = ['default', 'hover', 'pressed', 'disabled'];
function flowerBtn(state) {
  const fill = { default: C.pink, hover: '#E81C80', pressed: '#C9136B', disabled: C.disabled }[state];
  const ink = state === 'disabled' ? C.disabledInk : C.card;
  const rot = state === 'hover' ? 22.5 : 0, sc = state === 'pressed' ? 0.92 : 1, nudge = state === 'hover' ? 1.5 : 0;
  const b = `<g transform="translate(32 32) scale(${sc}) translate(-32 -32)"><path d="${scallop(32, 32, 25, 8, rot - 90, 1.2)}" fill="${fill}"/>${uiAt('arrow-up-right', 20 + nudge, 20 - nudge, 24, ink, 2.4)}</g>`;
  return svg(64, 64, b);
}
function circleBtn(state) {
  const m = { default: [C.card, C.brown, C.brown], hover: [C.brown, C.brown, C.cream], pressed: ['#2E160D', '#2E160D', C.cream], disabled: [C.card, '#D9C8B8', '#C9B6A5'] }[state];
  const sc = state === 'pressed' ? 0.94 : 1;
  return svg(56, 56, `<g transform="translate(28 28) scale(${sc}) translate(-28 -28)"><path d="${circle(28, 28, 26)}" fill="${m[0]}" stroke="${m[1]}" stroke-width="2"/>${uiAt('menu', 16, 16, 24, m[2], 2)}</g>`);
}
function pillBtn(label, variant, state) {
  const size = 15, sx = 0.9, ls = 0.6;
  const tw = textW(label, { size, ls, sx }), w = Math.ceil(26 + tw + 10 + 18 + 26), h = 52;
  let bg, ink, stroke = 'none';
  if (variant === 'solid') ({ bg, ink } = { default: { bg: C.green, ink: C.lime }, hover: { bg: C.lime, ink: C.green }, pressed: { bg: '#00140D', ink: C.lime }, disabled: { bg: C.disabled, ink: C.disabledInk } }[state]);
  else ({ bg, ink, stroke } = { default: { bg: C.card, ink: C.brown, stroke: C.brown }, hover: { bg: C.brown, ink: C.cream, stroke: C.brown }, pressed: { bg: '#2E160D', ink: C.cream, stroke: '#2E160D' }, disabled: { bg: C.card, ink: C.disabledInk, stroke: '#D9C8B8' } }[state]);
  const dy = state === 'pressed' ? 1.5 : 0, nudge = state === 'hover' ? 4 : 0;
  let b = `<g transform="translate(0 ${dy})"><path d="${rrect(1, 1, w - 2, h - 2, (h - 2) / 2)}" fill="${bg}"${stroke !== 'none' ? ` stroke="${stroke}" stroke-width="2"` : ''}/>`;
  b += T(label, { size, x: 26, y: 31.5, ls, sx, fill: ink });
  b += uiAt('arrow-right', 26 + tw + 8 + nudge, 17, 18, ink, 2.4) + '</g>';
  return svg(w, h + 2, b);
}
// ── Tags ──
function tag(kind) {
  if (kind === 'wavy') {
    const label = 'HOW IT WORKS', tw = textW(label, { font: F.brico7, size: 12, ls: 0.6, sx: 0.92 }), w = Math.ceil(tw + 36);
    return svg(w + 8, 40, `<path d="${perfRect(4, 6, w, 28, 3, 1.4, true)}" fill="${C.lime}"/>` + T(label, { font: F.brico7, size: 12, x: 4 + w / 2, y: 24.5, anchor: 'middle', ls: 0.6, sx: 0.92, fill: C.green }));
  }
  if (kind === 'stamp') {
    const w = 150, h = 74;
    let g = `<path d="${perfRect(8, 8, w, h, 4.5, 3.5)}" fill="${C.blush}"/>`;
    g += T('BRAND IN', { font: F.brico, size: 24, x: 8 + w / 2, y: 42, anchor: 'middle', sx: 0.85, fill: C.brown });
    g += T('A NUT.', { font: F.brico, size: 24, x: 8 + w / 2, y: 66, anchor: 'middle', sx: 0.85, fill: C.brown });
    return svg(166, 100, `<g transform="rotate(-8 83 46) translate(0 4)">${g}</g>`);
  }
  if (kind === 'pill') {
    const label = 'CHOOSE YOUR PATH', tw = textW(label, { font: F.brico7, size: 12, ls: 0.6, sx: 0.92 }), w = Math.ceil(tw + 36);
    return svg(w, 30, `<path d="${rrect(0, 0, w, 30, 15)}" fill="${C.green}"/>` + T(label, { font: F.brico7, size: 12, x: w / 2, y: 19.5, anchor: 'middle', ls: 0.6, sx: 0.92, fill: C.lime }));
  }
  let b = `<path d="${scallop(60, 60, 50, 12, -90, 1.3)}" fill="${C.lime}"/>`;
  for (let i = 0; i < 5; i++) b += `<path d="${sparkle(36 + i * 12, 34, 4.5)}" fill="${C.pink}"/>`;
  b += T('4.9', { font: F.brico, size: 38, x: 60, y: 76, anchor: 'middle', sx: 0.85, fill: C.green });
  b += T('GOOGLE RATING', { font: F.dm, size: 7.5, x: 60, y: 90, anchor: 'middle', ls: 1, fill: C.green });
  return svg(120, 120, b);
}


// ── Round 1b: sticker variations ──
const stickerUnder = (d) => `<g opacity="0.14" transform="translate(0 5)"><path d="${d}" fill="${C.brown}" stroke="${C.brown}" stroke-width="12" stroke-linejoin="round"/></g><path d="${d}" fill="${C.cream}" stroke="${C.cream}" stroke-width="12" stroke-linejoin="round"/>`;
const palmSil = (color, o) => inner(palm({ nuts: false, ...o }), 'M', { mono: color });
function sunStripes(cx, cy, r, color, gap = 1) {
  const bands = [[cy - r, cy + 2], [cy + 7, cy + 16], [cy + 22, cy + 29], [cy + 35, cy + 40], [cy + 46, cy + 49]];
  return bands.filter(([a]) => a < cy + r).map(([a, b]) => `<path d="${circleBand(cx, cy, r, a, Math.min(b, cy + r - 0.5))}" fill="${color}"/>`).join('');
}
const wavesD = (x0, x1, y, a = 3) => { let d = `M${x0} ${y}`; for (let x = x0; x < x1; x += 20) d += `q5 ${-a} 10 0t10 0`; return d; };
function ringText(str, { cx, cy, r, size = 10, fnt = F.dm, fill = C.brown }) {
  const L = layout(str, fnt, size, 0);
  const ls = (2 * Math.PI * r - L.width) / L.glyphs.length;
  return arcText(str, { font: fnt, size, cx, cy, r, ls, fill, center: -90 });
}
function retroVariant(v) {
  const C0 = circle(120, 120, 100);
  if (v === 1) { // Night swim
    const b = `<defs><clipPath id="c1"><path d="${C0}"/></clipPath></defs>` + stickerUnder(C0) + `<g clip-path="url(#c1)"><path d="${C0}" fill="${C.green}"/>`
      + [[52, 64, 6], [180, 56, 5], [76, 40, 4], [164, 92, 3.5]].map(([x, y, r]) => `<path d="${sparkle(x, y, r)}" fill="${C.cream}"/>`).join('')
      + sunStripes(120, 134, 56, C.pink) + `<rect x="0" y="176" width="240" height="64" fill="#1D7A8C"/>`
      + `<path d="${wavesD(30, 210, 190)}" stroke="${C.sky}" stroke-width="3" stroke-linecap="round"/><path d="${wavesD(50, 190, 204)}" stroke="${C.sky}" stroke-width="3" stroke-linecap="round"/>`
      + palmSil(C.lime, { base: [70, 214], top: [104, 86], wB: 14, wT: 8, bulge: -8, s: 0.66 }) + `</g>`;
    return svg(240, 240, b);
  }
  if (v === 2) { // Pink sky
    const b = `<defs><clipPath id="c2"><path d="${C0}"/></clipPath></defs>` + stickerUnder(C0) + `<g clip-path="url(#c2)"><path d="${C0}" fill="${C.pink}"/>`
      + sunStripes(120, 128, 60, C.yellow) + `<path d="M0 186Q120 160 240 186V240H0Z" fill="${C.lime}"/>`
      + palmSil(C.green, { base: [150, 196], top: [118, 78], wB: 16, wT: 9, bulge: 12, s: 0.74, flip: true })
      + palmSil(C.green, { base: [72, 198], top: [62, 134], wB: 10, wT: 6, bulge: 6, s: 0.42, flip: true }) + `</g>`;
    return svg(240, 240, b);
  }
  if (v === 3) { // Text ring seal
    const I = circle(120, 120, 70);
    let b = stickerUnder(C0) + `<path d="${C0}" fill="${C.card}"/><path d="${circle(120, 120, 96)}" stroke="${C.brown}" stroke-width="2"/><path d="${circle(120, 120, 74)}" stroke="${C.brown}" stroke-width="2"/>`;
    b += ringText('COCONUT STOCK · SERVED FRESH · EST. 2015 · ', { cx: 120, cy: 120, r: 80, size: 10.5 });
    b += `<defs><clipPath id="c3"><path d="${I}"/></clipPath></defs><g clip-path="url(#c3)"><path d="${I}" fill="${C.lime}"/>` + sunStripes(120, 128, 42, C.pink)
      + `<path d="M40 168Q120 150 200 168V200H40Z" fill="${C.green}"/>` + palmSil(C.green, { base: [104, 170], top: [132, 92], wB: 12, wT: 7, bulge: -8, s: 0.52 }) + `</g>`;
    return svg(240, 240, b);
  }
  if (v === 4) { // Scallop sticker
    const S = scallop(120, 120, 94, 14, -90, 1.28);
    const b = `<defs><clipPath id="c4"><path d="${S}"/></clipPath></defs>` + stickerUnder(S) + `<g clip-path="url(#c4)"><path d="${S}" fill="${C.yellow}"/>`
      + sunStripes(120, 126, 54, C.pink) + `<rect x="0" y="170" width="240" height="70" fill="${C.sky}"/>`
      + `<path d="${wavesD(26, 214, 186)}" stroke="${C.card}" stroke-width="3" stroke-linecap="round"/><path d="${wavesD(46, 194, 202)}" stroke="${C.card}" stroke-width="3" stroke-linecap="round"/>`
      + palmSil(C.palm, { base: [164, 182], top: [140, 86], wB: 14, wT: 8, bulge: 10, s: 0.62, flip: true }) + `</g>`;
    return svg(240, 240, b);
  }
  // 5: Arch window
  const A = 'M32 212V112A88 88 0 0 1 208 112V212Q208 222 198 222H42Q32 222 32 212Z';
  const b = `<defs><clipPath id="c5"><path d="${A}"/></clipPath></defs>` + stickerUnder(A) + `<g clip-path="url(#c5)"><path d="${A}" fill="${C.blush}"/>`
    + `<rect x="0" y="60" width="240" height="22" fill="#FFC2D3"/><rect x="0" y="92" width="240" height="18" fill="#FF9EBE"/><rect x="0" y="118" width="240" height="14" fill="#FF77A9"/>`
    + `<path d="M64 160A56 56 0 0 1 176 160Z" fill="${C.yellow}"/><rect x="0" y="160" width="240" height="70" fill="${C.green}"/>`
    + `<path d="M58 176h40M120 176h52M80 192h40M140 192h34M100 208h40" stroke="${C.yellow}" stroke-width="3" stroke-linecap="round"/>`
    + palmSil('#3A1D12', { base: [46, 226], top: [92, 70], wB: 16, wT: 9, bulge: -14, s: 0.8 }) + `</g><path d="${A}" stroke="${C.brown}" stroke-width="3"/>`;
  return svg(240, 240, b);
}
function trimmedVariant(v) {
  if (v === 1) return svg(240, 240, inner(trimmedCoco({ ink: C.brown }), 'S'));
  if (v === 2) {
    const sh = trimmedCoco({ col: { base: C.pink, shade: '#EFDCC2', fibre: '#E6D2B6' } });
    sh.push(Ln('M38 74L118 24', C.lime, 5, { noOutline: true }));
    sh.push(P(sparkle(214, 40, 13), 'accent', C.lime));
    return svg(240, 240, inner(sh, 'S'));
  }
  if (v === 3) { // retro offset print
    const body = 'M34 68L80 76L120 79L160 76L206 68C211 100 211 150 204 184L186 216Q184 220 179 220H61Q56 220 54 216L36 184C29 150 29 100 34 68Z';
    const k = 0.92, t = `translate(${f(120 - 120 * k - 4)} ${f(120 - 120 * k - 4)}) scale(${k})`;
    const sil = [P(body, 'mid', C.pink, { tf: `translate(8 7) ${t}`, tfs: k }), P(poly([[120, 20], [34, 68], [206, 68]]), 'mid', C.pink, { tf: `translate(8 7) ${t}`, tfs: k })];
    const coco = trimmedCoco({ ink: C.brown }).filter((x) => !x.detail).map((x) => ({ ...x, tf: t, tfs: k }));
    return svg(240, 240, inner([...sil, ...coco], 'S'));
  }
  if (v === 4) { // tossed
    const k = 0.84, t = `rotate(-14 120 112) translate(${f(120 - 120 * k)} ${f(104 - 120 * k)}) scale(${k})`;
    const sh = [P(ell(120, 222, 56, 7), 'accent', C.brown, { noOutline: true, opacity: 0.16 })];
    sh.push(...trimmedCoco().map((x) => ({ ...x, tf: t, tfs: k })));
    sh.push(Ln('M200 150q10-8 14-20M206 176q12-6 18-16M22 84q4-12 14-20', C.brown, 3.5, { noOutline: true, opacity: 0.55 }));
    sh.push(P(sparkle(196, 34, 13), 'accent', C.pink), P(sparkle(30, 128, 9), 'accent', C.lime));
    return svg(240, 240, inner(sh, 'S'));
  }
  // 5: on a badge disc
  const k = 0.7, t = `translate(${f(120 - 120 * k)} ${f(124 - 120 * k)}) scale(${k})`;
  const sh = [P(circle(120, 120, 104), 'mid', C.lime), Ln(circle(120, 120, 92), C.green, 2, { noOutline: true, dash: '4 6' })];
  sh.push(...trimmedCoco().map((x) => ({ ...x, tf: t, tfs: k, noOutline: true })));
  sh.push(P(sparkle(188, 62, 12), 'accent', C.pink, { noOutline: true }));
  return svg(240, 240, inner(sh, 'S'));
}
const strawVariant = (v) => svg(240, 240, inner(cocoDrink([{ straw: 'pink' }, { garnish: 'hibiscus' }, { straw: 'double' }, { garnish: 'umbrella' }, { splash: true }][v - 1]), 'S'));


// ── C6: Variation B's flat young-coconut icon, redrawn + 5 sticker variations ──
// pointed calyx crown (star with softened points)
function crown(cx, cy, R, r, n) {
  const pts = [...Array(2 * n)].map((_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n, rr = i % 2 ? r : R; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; });
  return poly(pts);
}
const YB = { dark: '#65903E', light: '#78A640', shine: '#A8CB56', calyx: '#648F3D' };
const dropD = (x, y, r) => `M${x} ${f(y - 1.7 * r)}C${f(x + r)} ${f(y - 0.4 * r)} ${f(x + r)} ${f(y + r)} ${x} ${f(y + r)}C${f(x - r)} ${f(y + r)} ${f(x - r)} ${f(y - 0.4 * r)} ${x} ${f(y - 1.7 * r)}Z`;
// Traced 1:1 from assets/gen/icon-young-coconut.png (see trace-young-coconut.py) so it stays identical to B's icon.
const YT = JSON.parse(fs.readFileSync(path.join(HERE, 'young-coconut-trace.json'), 'utf8'));
function youngCoco() {
  const k = 0.764, tf = `translate(28.3 10) scale(${k})`;
  return [
    P(YT.dark, 'dark', YB.dark, { tf, tfs: k }),
    P(YT.light, 'light', YB.light, { tf, tfs: k, noOutline: true }),
    P(YT.shine, 'light', YB.shine, { tf, tfs: k, noOutline: true }),
  ];
}
// Same coconut every time — only its position changes (flat, exactly as on Variation B)
function youngVariant(v) {
  const base = inner(youngCoco(), 'F');
  const at = (rot, k, dx = 0, dy = 0) => `translate(${120 + dx} ${120 + dy}) rotate(${rot}) scale(${k}) translate(-120 -120)`;
  const shadow = (cx, cy, rx, op) => `<path d="${ell(cx, cy, rx, rx * 0.14)}" fill="${C.brown}" opacity="${op}"/>`;
  if (v === 0) return svg(240, 240, base);
  if (v === 1) return svg(240, 240, `<g transform="translate(240 0) scale(-1 1)">${base}</g>`);
  if (v === 2) return svg(240, 240, `<g transform="${at(-32, 0.88)}">${base}</g>`);
  if (v === 3) return svg(240, 240, `<g transform="${at(26, 0.88)}">${base}</g>`);
  if (v === 4) return svg(240, 240, shadow(122, 206, 78, 0.12) + `<g transform="${at(-84, 0.84, 6, 6)}">${base}</g>`);
  return svg(240, 240, shadow(120, 222, 44, 0.1) + `<g transform="${at(14, 0.74, 0, -14)}">${base}</g>`);
}
// ── P1 leaning palm: 5 sticker variations + flipped ──
function palmVariant(v) {
  if (v === 1) return svg(240, 240, inner(palm({ cols: { dark: '#7FB83A', light: C.lime, spineDark: C.lime, spineLight: C.yellow, trunk: '#C8925C', trunkDk: '#9A6436', nut: '#9A6436' } }), 'S'));
  if (v === 2) return svg(240, 240, inner(palm({ cols: { nut: '#78A640', nutStroke: '#5E8C34' } }), 'S'));
  if (v === 3) {
    const sh = palm({ base: [112, 204], top: [126, 82], s: 0.9 });
    sh.unshift(P('M24 214Q120 176 216 214Q120 224 24 214Z', 'light', C.sand));
    sh.push(Ln('M36 228q8-5 16 0t16 0M168 228q8-5 16 0t16 0', C.sky, 4, { noOutline: true }));
    return svg(240, 240, inner(sh, 'S'));
  }
  if (v === 4) return svg(240, 240, inner(palm({ base: [92, 224], top: [150, 72], wB: 22, wT: 11, bulge: -46, s: 0.82 }), 'S'));
  if (v === 5) return svg(240, 240, inner(palm({ cols: { dark: C.pink, light: C.blush, spineDark: C.blush, spineLight: C.card, nut: '#78A640' } }), 'S'));
  // 6: the original, flipped horizontally
  return svg(240, 240, `<g transform="translate(240 0) scale(-1 1)">${inner(palm(), 'S')}</g>`);
}

// ── More labels (LB) and badges (BD) ──
function labelVariant(v) {
  const B7 = { font: F.brico7, size: 12, ls: 0.6, sx: 0.92 };
  if (v === 1) { // ticket
    const label = 'HOW IT WORKS', w = Math.ceil(textW(label, B7) + 56), h = 34, y0 = 3, m = y0 + h / 2, r = 7;
    const d = `M4 ${y0}H${w + 4}V${m - r}A${r} ${r} 0 0 0 ${w + 4} ${m + r}V${y0 + h}H4V${m + r}A${r} ${r} 0 0 0 4 ${m - r}Z`;
    return svg(w + 8, 40, `<path d="${d}" fill="${C.lime}"/><path d="M18 ${y0 + 6}V${y0 + h - 6}M${w - 10} ${y0 + 6}V${y0 + h - 6}" stroke="${C.green}" stroke-width="1.5" stroke-dasharray="3 3"/>` + T(label, { ...B7, x: 4 + w / 2, y: m + 4.5, anchor: 'middle', fill: C.green }));
  }
  if (v === 2) { // ribbon banner
    const label = 'FRESH DAILY', tw = textW(label, { ...B7, size: 14 }), w = Math.ceil(tw + 48), x0 = 26, x1 = x0 + w;
    let b = `<path d="M4 18H${x0 + 10}V52H4L14 35Z" fill="#E81C80"/><path d="M${x1 + 22} 18H${x1 - 10}V52H${x1 + 22}L${x1 + 12} 35Z" fill="#E81C80"/>`;
    b += `<path d="M${x0} 44L${x0 + 10} 52V44Z" fill="#9E0E52"/><path d="M${x1} 44L${x1 - 10} 52V44Z" fill="#9E0E52"/>`;
    b += `<rect x="${x0}" y="8" width="${w}" height="36" fill="${C.pink}"/>` + T(label, { ...B7, size: 14, x: x0 + w / 2, y: 31, anchor: 'middle', fill: C.card });
    return svg(x1 + 26, 58, b);
  }
  if (v === 3) { // washi tape
    const label = 'EST. 2015', w = 140, zz = (x, dir) => { let d = ''; for (let i = 0; i <= 6; i++) d += `L${x + (i % 2 ? 5 * dir : 0)} ${8 + i * 6}`; return d; };
    const d = `M14 8H${14 + w}${zz(14 + w, 1).slice(0)}H14${zz(14, -1).split('L').reverse().filter(Boolean).map((p) => 'L' + p).join('')}Z`;
    return svg(w + 28, 60, `<g transform="rotate(-4 84 30)"><path d="${d}" fill="${C.yellow}" opacity="0.92"/><path d="M14 14H${14 + w}M14 46H${14 + w}" stroke="#E8DC4A" stroke-width="1.5" opacity="0.7"/>` + T(label, { font: F.brico, size: 18, x: 14 + w / 2, y: 37, anchor: 'middle', sx: 0.85, fill: C.brown }) + `</g>`);
  }
  if (v === 4) { // price tag
    const label = 'CHOOSE YOUR PATH', w = Math.ceil(textW(label, B7) + 60), h = 40;
    return svg(w + 6, h + 4, `<path d="M28 2H${w - 6}Q${w + 2} 2 ${w + 2} 10V${h - 6}Q${w + 2} ${h + 2} ${w - 6} ${h + 2}H28L4 ${2 + h / 2}Z" fill="${C.green}"/><path d="${circle(24, 2 + h / 2, 4)}" fill="${C.cream}"/>` + T(label, { ...B7, x: 40, y: 2 + h / 2 + 4.5, fill: C.lime }));
  }
  const label = 'HAND-TRIMMED', w = Math.ceil(textW(label, B7) + 40);
  return svg(w + 6, 50, `<path d="M20 3H${w - 15}A17 17 0 0 1 ${w - 15} 37H34L18 47L22 36.4A17 17 0 0 1 20 3Z" fill="${C.card}" stroke="${C.brown}" stroke-width="2" stroke-linejoin="round"/>` + T(label, { ...B7, x: (w + 2) / 2, y: 24.5, anchor: 'middle', fill: C.brown }));
}
function badgeVariant(v) {
  if (v === 1) { // rotating ring text around the green coconut
    let b = `<path d="${circle(70, 70, 64)}" fill="${C.card}" stroke="${C.brown}" stroke-width="2"/><path d="${circle(70, 70, 44)}" fill="${C.blush}"/>`;
    b += ringText('SERVED FRESH · HAND-TRIMMED · HEAT-BRANDED · ', { cx: 70, cy: 70, r: 50, size: 8.2 });
    return svg(140, 140, b + mini(youngCoco(), 'F', 34, 32, 0.3));
  }
  if (v === 2) { // starburst
    const pts = [...Array(32)].map((_, i) => { const a = (Math.PI * i) / 16 - Math.PI / 2, r = i % 2 ? 54 : 64; return [70 + r * Math.cos(a), 70 + r * Math.sin(a)]; });
    return svg(140, 140, `<path d="${poly(pts)}" fill="${C.pink}" stroke="${C.pink}" stroke-width="3" stroke-linejoin="round"/>` + T('100%', { font: F.brico, size: 34, x: 70, y: 76, anchor: 'middle', sx: 0.85, fill: C.card }) + T('NATURAL', { font: F.dm, size: 9, x: 70, y: 92, anchor: 'middle', ls: 1.6, fill: C.card }));
  }
  if (v === 3) { // postage seal
    return svg(140, 140, `<path d="${scallop(70, 70, 60, 30, -90, 1.25)}" fill="${C.yellow}"/><path d="${circle(70, 70, 50)}" stroke="${C.brown}" stroke-width="1.5" stroke-dasharray="3 4"/>` + T('EST.', { font: F.dm, size: 10, x: 70, y: 50, anchor: 'middle', ls: 2, fill: C.brown }) + T('2015', { font: F.brico, size: 34, x: 70, y: 84, anchor: 'middle', sx: 0.85, fill: C.brown }) + T('MIAMI', { font: F.dm, size: 10, x: 70, y: 100, anchor: 'middle', ls: 2.4, fill: C.brown }));
  }
  if (v === 4) { // shield crest
    const d = 'M70 8L124 22V64Q124 108 70 132Q16 108 16 64V22Z';
    return svg(140, 140, `<path d="${d}" fill="${C.green}" stroke="${C.lime}" stroke-width="4" stroke-linejoin="round"/>` + mini(palm(), 'M', 44, 22, 0.22, { mono: C.lime }) + T('5 MARKETS', { font: F.brico, size: 16, x: 70, y: 96, anchor: 'middle', sx: 0.85, fill: C.lime }) + T('FL · TX · BAHAMAS', { font: F.dm, size: 7, x: 70, y: 110, anchor: 'middle', ls: 0.8, fill: C.lime, maxW: 60 }));
  }
  // rosette
  let b = `<path d="M44 84L30 136L48 126L58 140L66 92Z" fill="${C.pink}"/><path d="M96 84L110 136L92 126L82 140L74 92Z" fill="#E81C80"/>`;
  b += `<path d="${scallop(70, 58, 52, 16, -90, 1.3)}" fill="${C.lime}"/><path d="${circle(70, 58, 38)}" fill="${C.card}"/>`;
  b += T('TOP RATED', { font: F.dm, size: 7.5, x: 70, y: 42, anchor: 'middle', ls: 1.4, fill: C.green }) + T('4.9', { font: F.brico, size: 32, x: 70, y: 72, anchor: 'middle', sx: 0.85, fill: C.green }) + T('GOOGLE', { font: F.dm, size: 7.5, x: 70, y: 84, anchor: 'middle', ls: 1.6, fill: C.green });
  return svg(140, 144, b);
}

// ── Build everything ──
const ILLUS = [
  { code: 'P1', name: 'leaning-palm', title: 'Leaning palm', shapes: palm() },
  { code: 'P2', name: 'palm-pair', title: 'Palm pair on an island', shapes: palmPair() },
  { code: 'P3', name: 'sunset-badge', title: 'Palm + retro sun badge', shapes: sunsetBadge() },
  { code: 'P4', name: 'fan-leaf', title: 'Single fan-palm leaf', shapes: fanLeaf() },
  { code: 'C2', name: 'trimmed-coconut', title: 'Trimmed white coconut', shapes: trimmedCoco() },
  { code: 'C3', name: 'coconut-drink', title: 'Coconut with straw', shapes: cocoDrink() },
  { code: 'C4', name: 'logo-coconut', title: 'Coconut with logo stamp', shapes: logoCoco() },
  { code: 'C5', name: 'coconut-mascot', title: 'Coconut mascot', shapes: greenCoco({ face: true }) },
];
const manifest = [];
const write = (file, content, meta) => { fs.writeFileSync(path.join(OUT, file), content); manifest.push({ file, ...meta }); };

const STICKER_ONLY = ['P1', 'P3', 'C2', 'C3'];
for (const it of ILLUS) for (const st of STICKER_ONLY.includes(it.code) ? ['S'] : ['S', 'B', 'L']) {
  write(`${it.code}-${st}-${it.name}.svg`, svg(240, 240, inner(it.shapes, st)), { group: it.code[0] === 'P' ? 'palms' : 'coconuts', code: `${it.code}-${st}`, concept: it.code, style: st, title: it.title });
}
for (const m of MARKETS) write(`PC1-${m.code}-market-postcard.svg`, marketPostcard(m), { group: 'postcards', code: 'PC1', title: `Market postcard · ${m.city}` });
write('PC2-photo-cards.svg', photoCards(), { group: 'postcards', code: 'PC2', title: 'Tilted photo cards' });
write('PC3-postcard-back.svg', postcardBack(), { group: 'postcards', code: 'PC3', title: 'Postcard back (reviews / notes)' });
write('PC4a-ticket.svg', ticket(), { group: 'postcards', code: 'PC4a', title: 'Ticket stub' });
write('PC4b-luggage-tag.svg', luggageTag(), { group: 'postcards', code: 'PC4b', title: 'Luggage tag' });
for (const [code, kind, title] of [['MP1', 'coconut', 'Pink pin, green coconut'], ['MP2', 'palm', 'Deep-green pin, lime palm'], ['MP3', 'trimmed', 'Coconut on a pink pointer']]) {
  write(`${code}-default-${kind}-pin.svg`, pin(kind, false), { group: 'pins', code, state: 'default', title });
  write(`${code}-active-${kind}-pin.svg`, pin(kind, true), { group: 'pins', code, state: 'active', title });
}
for (const s of STATES) {
  write(`BT1-${s}-flower.svg`, flowerBtn(s), { group: 'buttons', code: 'BT1', state: s, title: 'Flower arrow button' });
  write(`BT2-${s}-circle.svg`, circleBtn(s), { group: 'buttons', code: 'BT2', state: s, title: 'Circle icon button' });
  write(`BT3-${s}-pill-solid.svg`, pillBtn('PLAN AN EVENT', 'solid', s), { group: 'buttons', code: 'BT3', state: s, title: 'Solid pill button' });
  write(`BT4-${s}-pill-outline.svg`, pillBtn('SUPPLY MY VENUE', 'outline', s), { group: 'buttons', code: 'BT4', state: s, title: 'Outline pill button' });
}
for (const [code, kind, title] of [['TG1', 'wavy', 'Wavy-edge label'], ['TG2', 'stamp', 'Stamp-edge sticker'], ['TG3', 'pill', 'Plain pill label'], ['TG4', 'scallop', 'Scalloped rating badge']]) write(`${code}-${kind}.svg`, tag(kind), { group: 'tags', code, title });

const VARIANTS = {
  P3: ['night-swim', 'pink-sky', 'text-ring-seal', 'scallop', 'arch-window'],
  C2: ['outlined', 'pink-base', 'retro-offset', 'tossed', 'badge-disc'],
  C3: ['pink-straw', 'hibiscus', 'double-straw', 'umbrella', 'splash'],
};
const VFN = { P3: retroVariant, C2: trimmedVariant, C3: strawVariant };
for (const [code, names] of Object.entries(VARIANTS)) names.forEach((n, i) => write(`${code}-S${i + 1}-${n}.svg`, VFN[code](i + 1), { group: code[0] === 'P' ? 'palms' : 'coconuts', code: `${code}-S${i + 1}`, concept: code, style: 'S', title: n.replace(/-/g, ' ') }));
['golden-hour', 'green-coconuts', 'island', 'tall-curve', 'pink-fronds', 'flipped'].forEach((n, i) => write(`P1-S${i + 1}-${n}.svg`, palmVariant(i + 1), { group: 'palms', code: `P1-S${i + 1}`, concept: 'P1', style: 'S', title: n.replace(/-/g, ' ') }));
['original', 'flipped', 'tilt-left', 'tilt-right', 'lying-down', 'floating'].forEach((n, i) => write(`C1-S${i}-${n}.svg`, youngVariant(i), { group: 'coconuts', code: `C1-S${i}`, concept: 'C1', style: 'S', title: n.replace(/-/g, ' ') }));
['ticket', 'ribbon', 'washi-tape', 'price-tag', 'speech-bubble'].forEach((n, i) => write(`LB${i + 1}-${n}.svg`, labelVariant(i + 1), { group: 'tags', code: `LB${i + 1}`, title: n.replace(/-/g, ' ') }));
['ring-text', 'starburst', 'postage-seal', 'shield', 'rosette'].forEach((n, i) => write(`BD${i + 1}-${n}.svg`, badgeVariant(i + 1), { group: 'tags', code: `BD${i + 1}`, title: n.replace(/-/g, ' ') }));
for (const name of Object.keys(UI)) write(`U-${name}.svg`, svg(24, 24, uiGlyph(name)), { group: 'ui', code: `U-${name}`, title: name });

fs.writeFileSync(path.join(OUT, '..', 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log(`wrote ${manifest.length} SVGs`);
