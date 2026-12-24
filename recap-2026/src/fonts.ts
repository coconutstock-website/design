import {staticFile, getStaticFiles} from 'remotion';

export const QUICKSAND = 'CS Quicksand Medium';
export const MONTSERRAT = 'CS Montserrat ExtraBold';
export const DREAM = 'CS Dream Coast';

const load = async (family: string, file: string, weight: string) => {
  const face = new FontFace(family, `url("${staticFile(file)}")`, {weight});
  await face.load();
  document.fonts.add(face);
};

/** Resolves once every face is usable. Returns whether Dream Coast is available. */
export const loadFonts = async (wip: boolean): Promise<boolean> => {
  await Promise.all([
    load(QUICKSAND, 'fonts/Quicksand-Medium.ttf', '500'),
    load(MONTSERRAT, 'fonts/Montserrat-ExtraBold.woff2', '800'),
  ]);
  const dream = getStaticFiles().find((f) => /^fonts\/DreamCoast\.(otf|ttf|woff2)$/i.test(f.name));
  if (dream) await load(DREAM, dream.name, '400');
  else if (!wip) {
    throw new Error('Dream Coast is missing. Add public/fonts/DreamCoast.otf (or .ttf / .woff2). No fallback is allowed.');
  }
  await document.fonts.ready;
  return Boolean(dream);
};
