import { defineConfig } from 'astro/config';

/**
 * A unit for the example pictures. In a picture, "14u" means 14 units of that picture,
 * so the whole picture grows and shrinks with its box, like a photo. See src/styles/pictures.css.
 */
const pictureUnit = {
  postcssPlugin: 'picture-unit',
  Declaration(rule) {
    if (/\du\b/.test(rule.value)) rule.value = rule.value.replace(/(-?\d*\.?\d+)u\b/g, 'calc($1 * var(--u))');
  },
};

// The site is plain files: no server is needed.
// "relative" paths and inlined styles and scripts mean it works from any folder or web host,
// and also when someone opens index.html directly from their computer.
export default defineConfig({
  output: 'static',
  build: { format: 'file', inlineStylesheets: 'always' },
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 300_000 }, css: { postcss: { plugins: [pictureUnit] } } },
});
