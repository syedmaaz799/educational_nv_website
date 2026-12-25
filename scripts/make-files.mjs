/**
 * Makes two files from the finished site:
 *   public/neuralvarsity-24-day-plan.pdf   the plan that visitors can download
 *   public/images/share.png                the picture shown when someone shares the link
 * Run it after you change the plan in src/data/program.ts:  npm run files
 * It needs Playwright, a tool that controls a browser. See README.md.
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { copyFileSync, existsSync } from 'node:fs';

const root = fileURLToPath(new URL('..', import.meta.url));
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.error('This needs Playwright. Run:\n  npm install --no-save playwright\n  npx playwright install chromium');
  process.exit(1);
}
if (!existsSync(root + 'dist/plan.html')) {
  console.error('Build the site first:  npm run build');
  process.exit(1);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(root + 'dist/plan.html').href);
await page.evaluate(() => document.fonts.ready);

await page.pdf({
  path: root + 'public/neuralvarsity-24-day-plan.pdf',
  preferCSSPageSize: true,
  printBackground: true,
  tagged: true,
  outline: true,
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate:
    '<div style="width:100%;margin:0 14mm;font:8px Arial;color:#0f1f3a;display:flex;justify-content:space-between"><span>NeuralVarsity, AI Agents &amp; Automation</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>',
});

// The link preview: the crest, the name, one sentence and the NV map.
await page.evaluate(() => {
  const map = document.querySelector('.nv-map').outerHTML;
  document.body.innerHTML = `
    <div style="position:fixed;inset:0;background:#fff;display:grid;grid-template-columns:500px 1fr;gap:44px;align-items:center;padding:0 52px 0 60px">
      <div>
        <p style="display:flex;align-items:center;gap:16px"><img src="./images/crest-160.webp" width="92" height="90" alt=""><span class="nv" style="font-size:34px">NeuralVarsity</span></p>
        <h1 style="font-size:52px;line-height:1.08;margin-top:34px">AI Agents &amp; Automation</h1>
        <p style="font-size:29px;line-height:1.35;margin-top:22px">A 4-week online program for complete beginners, with 24 learning days and 8 projects</p>
      </div>
      <div>${map}</div>
    </div>`;
});
await page.waitForFunction(() => [...document.images].every((i) => i.complete));
await page.screenshot({ path: root + 'public/images/share.png' });
await browser.close();

// Put the new files into the built site too, so there is no need to build twice.
copyFileSync(root + 'public/neuralvarsity-24-day-plan.pdf', root + 'dist/neuralvarsity-24-day-plan.pdf');
copyFileSync(root + 'public/images/share.png', root + 'dist/images/share.png');
console.log('Made the PDF and the link preview.');
