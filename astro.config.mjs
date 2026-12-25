import { defineConfig } from 'astro/config';

// The site is plain files: no server is needed.
// "relative" paths and inlined styles/scripts mean it works from any folder or web host,
// and also when someone opens index.html directly from their computer.
export default defineConfig({
  output: 'static',
  build: { format: 'file', inlineStylesheets: 'always' },
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 300_000 } },
});
