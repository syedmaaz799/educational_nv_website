/**
 * Makes two files from the finished site:
 *   public/neuralvarsity-4-week-plan.pdf   the syllabus page on paper
 *   public/images/share.png                the picture for link previews on WhatsApp and social media
 *
 * Run it after a change to the plan or to the top of the home page:  npm run build && npm run files
 */
import { createRequire } from 'node:module';
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.log('This script needs Playwright: npm install --no-save playwright && npx playwright install chromium');
  process.exit(1);
}
if (!existsSync('dist/syllabus.html')) {
  console.log('Run "npm run build" first.');
  process.exit(1);
}
const page = (name) => pathToFileURL(resolve('dist', name)).href;
const browser = await chromium.launch();

// The plan as a PDF
const paper = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await paper.goto(page('syllabus.html'));
await paper.evaluate(() => { document.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; }); document.title = 'AI Agents & Automation: the 4-week plan'; });
await paper.waitForTimeout(600);
await paper.pdf({
  path: 'public/neuralvarsity-4-week-plan.pdf',
  preferCSSPageSize: true,
  tagged: true,
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate: '<div style="width:100%;margin:0 15mm;font:8pt Arial;color:#44516a;display:flex;justify-content:space-between"><span>AI Agents &amp; Automation, NeuralVarsity</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>',
});

// The picture for link previews: the opening of the home page, 1200 by 630
const share = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await share.goto(page('index.html'));
await share.addStyleTag({ content: `
  body > :not(main), main > :not(.hero), .do, .hero .lead { display: none !important; }
  body, main { height: 630px; overflow: hidden; }
  .hero { grid-template-columns: 56px 500px minmax(0, 1fr) !important; height: 630px; min-height: 0 !important; }
  .hero .say-it { padding: 0 24px 0 0 !important; }
  .hero h1 { font-size: 53px !important; }
  .hero .prog { font-size: 21px; margin-bottom: 16px; }
  .hero .prog b { display: block !important; } .hero .prog .w1 { display: none !important; } .hero .prog .n1 { display: inline !important; }
  .hero .stage { grid-column: 3 !important; padding: 0 !important; display: grid; align-items: center; }
  .share { position: absolute; left: 56px; top: 44px; display: flex; align-items: center; gap: 14px; font-size: 27px; }
  .share img { height: 62px; width: auto; }
` });
await share.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div class="share" style="display:flex!important"><img src="./images/crest-336.webp" alt=""><span class="nv">NeuralVarsity</span></div>'));
await share.waitForTimeout(600);
writeFileSync('public/images/share.png', await share.screenshot());

await browser.close();

// Put both files into the finished site too, so that there is no need to build twice.
for (const file of ['neuralvarsity-4-week-plan.pdf', 'images/share.png']) copyFileSync(`public/${file}`, `dist/${file}`);
console.log('Made public/neuralvarsity-4-week-plan.pdf and public/images/share.png');
