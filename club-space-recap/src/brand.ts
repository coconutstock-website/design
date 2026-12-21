import { continueRender, delayRender, staticFile } from 'remotion';

// ---------------------------------------------------------------- colours
// Exact hex values from the Coconut Stock palette.
export const C = {
  black: '#101010',
  lime: '#DDF985',
  pink: '#FF3193',
  darkGreen: '#002217',
  paleYellow: '#FFFEA5',
  softPink: '#FFDDE2',
  lightLime: '#E7FDA3',
  sky: '#A6F1FF',
  cream: '#F4E4D8',
  brightYellow: '#FFF56B',
  hotPink: '#FC08A8',
  blue: '#3BABE1',
  green: '#248B42',
  white: '#FFFFFF',
} as const;

// ---------------------------------------------------------------- fonts
// Every face is loaded from a local file in assets/fonts. Nothing comes from a CDN.
//
// DISPLAY = "Dream Coast" slot. SCRIPT = "Californian Beach" slot.
// The Dream Coast and Californian Beach files were not supplied, so these two slots
// temporarily use approved brand fonts (Montserrat 800 / Quicksand 600), per the
// brand guide fallback rule. To switch to the real faces, drop the files into
// assets/fonts and change `file`/`weight` below, then re-render.
type Face = { family: string; file: string; weight: string; isFallback?: boolean };

export const DISPLAY: Face = {
  family: 'CS Display',
  file: 'fonts/Montserrat-VariableFont_wght.ttf', // -> 'fonts/DreamCoast.otf'
  weight: '800', // -> '400'
  isFallback: true,
};
export const SCRIPT: Face = {
  family: 'CS Script',
  file: 'fonts/Quicksand-VariableFont_wght.ttf', // -> 'fonts/CalifornianBeach.otf'
  weight: '600', // -> '400'
  isFallback: true,
};
const BODY: Face = { family: 'Quicksand', file: 'fonts/quicksand.woff2', weight: '300 700' };
const LABEL: Face = { family: 'Montserrat', file: 'fonts/Montserrat-VariableFont_wght.ttf', weight: '100 900' };
const EDITORIAL: Face = { family: 'Josefin Sans', file: 'fonts/JosefinSans-VariableFont_wght.ttf', weight: '100 700' };

export const F = {
  display: `'${DISPLAY.family}'`,
  script: `'${SCRIPT.family}'`,
  body: `'${BODY.family}'`,
  label: `'${LABEL.family}'`,
  editorial: `'${EDITORIAL.family}'`,
};

let loaded = false;
export const loadBrandFonts = () => {
  if (loaded) return;
  loaded = true;
  const handle = delayRender('Loading brand fonts');
  const faces = [DISPLAY, SCRIPT, BODY, LABEL, EDITORIAL].map(
    (f) => new FontFace(f.family, `url(${staticFile(f.file)})`, { weight: f.weight }),
  );
  Promise.all(faces.map((ff) => ff.load()))
    .then((ok) => {
      ok.forEach((ff) => document.fonts.add(ff));
      return document.fonts.ready;
    })
    .then(() => continueRender(handle))
    .catch((e) => {
      // Fail the render loudly instead of silently falling back to a system font.
      throw new Error('Brand font failed to load: ' + e);
    });
};
