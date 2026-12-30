import { readFile, readdir, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import { theme } from './scripts/theme.mjs';
import { activeTheme } from './src/theme.config.ts';

/** scripts/make-files.mjs sets NV_THEME for a moment, because the plan on paper always has the original colours. */
const colours = theme(process.env.NV_THEME ?? activeTheme);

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

/**
 * Sizes are written in px, as they look on a normal screen. The build turns them into rem. On a very large screen
 * <html> has larger letters (src/styles/global.css), so the whole page grows with it. Thin lines (up to 4px) stay thin.
 */
const growingSize = {
  postcssPlugin: 'growing-size',
  Declaration(rule) {
    if (!/\dpx\b/.test(rule.value) || rule.value.includes('url(')) return;
    const value = rule.value.replace(/(-?\d*\.?\d+)px\b/g, (all, n) => (Math.abs(n) > 4 ? `${Number((n / 16).toFixed(5))}rem` : all));
    if (value !== rule.value) rule.value = value;
  },
};

/**
 * Astro marks every element of a component with a long name, such as data-astro-cid-7ycogkfb, thousands of times in one page.
 * After the build they get short names (data-c0, data-c1 …), so the page stays light. Nothing else changes.
 */
const shortMarks = {
  name: 'short-marks',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      for (const name of (await readdir(dir)).filter((n) => n.endsWith('.html'))) {
        const marks = new Map();
        const page = await readFile(new URL(name, dir), 'utf8');
        await writeFile(new URL(name, dir), page.replace(/data-astro-cid-(\w{8})/g, (_, id) => {
          if (!marks.has(id)) marks.set(id, marks.size);
          return `data-c${marks.get(id)}`;
        }));
      }
    },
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
  integrations: [shortMarks],
  vite: {
    build: { assetsInlineLimit: 300_000 },
    resolve: { alias: { '@theme.css': colours.file } },
    plugins: [colours.markup],
    css: { postcss: { plugins: [colours.styles, pictureUnit, growingSize] } },
  },
});
