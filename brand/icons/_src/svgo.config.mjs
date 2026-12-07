export default {
  multipass: true,
  plugins: [
    { name: 'preset-default', params: { overrides: {
      convertPathData: { floatPrecision: 1 },
      cleanupNumericValues: { floatPrecision: 2 },
      convertTransform: { floatPrecision: 2 },
    } } },
    // unique ids per file so several SVGs can be inlined on one page
    { name: 'prefixIds', params: { delim: '-' } },
  ],
};
