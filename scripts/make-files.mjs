/**
 * Makes two files from the finished site:
 *   public/neuralvarsity-4-week-plan.pdf   the syllabus on paper, with every day open (its sizes are in scripts/plan.css)
 *   public/images/share.png                the picture for link previews on WhatsApp and social media
 *
 * Run it after a change to the plan or to the top of the website:  npm run build && npm run files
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
if (!existsSync('dist/index.html')) {
  console.log('Run "npm run build" first.');
  process.exit(1);
}
const site = pathToFileURL(resolve('dist/index.html')).href;
const browser = await chromium.launch();

// The plan as a PDF
const paper = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await paper.goto(site);
await paper.addStyleTag({ path: 'scripts/plan.css' });
await paper.evaluate(() => {
  document.title = 'AI Agents & Automation: the 4-week plan';
  const plan = document.querySelector('#syllabus');
  plan.insertAdjacentHTML('afterbegin', '<div class="paper-top"><img src="./images/crest-160.webp" alt=""><p><span class="nv" translate="no">NeuralVarsity</span><span>AI Agents &amp; Automation</span></p></div>');
  plan.querySelectorAll('.fold').forEach((fold) => fold.classList.add('on')); // everything is open
  plan.querySelectorAll('.body').forEach((body) => body.removeAttribute('hidden'));
  plan.querySelector('h2').textContent = 'The 4-week plan';
  plan.querySelector('.lead').textContent = 'There are 24 learning days, six in each week. Every day you watch a short lesson first. Then you build something in the live class.';
  plan.querySelectorAll('.words').forEach((words) => words.parentElement.prepend(words)); // the new words come before the days
  plan.querySelectorAll('.logos img').forEach((logo) => { // on paper every logo has its name beside it
    const tool = document.createElement('span');
    logo.replaceWith(tool);
    tool.append(logo, logo.alt);
    logo.alt = '';
  });
  document.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
});
await paper.waitForTimeout(600);
await paper.pdf({
  path: 'public/neuralvarsity-4-week-plan.pdf',
  preferCSSPageSize: true,
  tagged: true,
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate: '<div style="width:100%;margin:0 15mm;font:8pt Arial;color:#44516a;display:flex;justify-content:space-between"><span>AI Agents &amp; Automation, NeuralVarsity</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>',
});

// The picture for link previews: the top of the website, 1200 by 630
const share = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await share.goto(site);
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
