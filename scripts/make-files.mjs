/**
 * Makes two files from the finished site:
 *   public/neuralvarsity-4-week-plan.pdf   the syllabus on paper, with every day open (its sizes are in scripts/plan.css)
 *   public/images/share.png                the picture for link previews on WhatsApp and social media
 *
 * The plan is for paper, so it always has the colours of the original theme. The picture has the colours of the active theme.
 * Run it after a change to the plan, to the top of the website or to the active theme:  npm run build && npm run files
 */
import { createRequire } from 'node:module';
import { copyFileSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'astro';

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

// The website for the plan: the same one with the colours of the original theme, in a folder that is deleted at the end
process.env.NV_THEME = 'original';
const paperSite = resolve('node_modules/.plan');
await build({ outDir: paperSite, logLevel: 'error' });

const page = (folder) => pathToFileURL(resolve(folder, 'index.html')).href;
const browser = await chromium.launch();

// The plan as a PDF
const paper = await browser.newPage({ viewport: { width: 1200, height: 900 }, reducedMotion: 'reduce' });
await paper.goto(page(paperSite));
await paper.emulateMedia({ media: 'screen' }); // not the rules for a visitor who prints the page (src/styles/print.css)
await paper.addStyleTag({ path: 'scripts/plan.css' });
await paper.evaluate(() => {
  document.title = 'AI Agents & Automation: the 4-week plan';
  const plan = document.querySelector('#syllabus');
  plan.insertAdjacentHTML('afterbegin', '<div class="paper-top"><img src="./images/crest-336.webp" alt=""><p><span class="nv" translate="no">NeuralVarsity</span><span>AI Agents &amp; Automation</span></p></div>');
  plan.querySelectorAll('.fold').forEach((fold) => fold.classList.add('on')); // everything is open
  plan.querySelectorAll('.body').forEach((body) => body.removeAttribute('hidden'));
  plan.querySelector('h2').textContent = 'The 4-week plan';
  plan.querySelector('.lead').textContent = 'There are 24 learning days, six in each week. Every day you watch a short lesson first. Then you build something in the live class.';
  plan.querySelector('.paper-top').append(plan.querySelector('h2'), plan.querySelector('.lead'));
  plan.querySelectorAll('.mini b').forEach((n) => { n.textContent = `Project ${n.textContent} is ready`; });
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
await share.goto(page('dist'));
await share.addStyleTag({ content: `
  body > :not(main), main > :not(.hero), .hero :is(.do, .tabs) { display: none !important; }
  body, main, .hero { height: 630px !important; min-height: 0 !important; overflow: hidden; }
  .hero .band { padding: 32px 52px 0 !important; }
  .hero .prog { font-size: 23px !important; }
  .hero .prog :is(b, b + span) { display: block; }
  .hero .prog b { margin-bottom: 3px; font-size: 29px !important; }
  .hero h1 { margin-top: 14px !important; font-size: 60px !important; }
  .hero .stage { flex: 1 1 0px !important; min-height: 0 !important; margin-top: 20px; } /* the example takes what is left, so it is complete */
  .share { position: absolute; right: 48px; top: 36px; display: flex; align-items: center; gap: 16px; font-size: 31px; }
  .share img { height: 86px; width: auto; }
` });
await share.evaluate(() => document.querySelector('.hero').insertAdjacentHTML('beforeend', '<div class="share"><img src="./images/crest-336.webp" alt=""><span class="nv">NeuralVarsity</span></div>'));
await share.waitForTimeout(600);
writeFileSync('public/images/share.png', await share.screenshot());

await browser.close();
rmSync(paperSite, { recursive: true });

// Put both files into the finished site too, so that there is no need to build twice.
for (const file of ['neuralvarsity-4-week-plan.pdf', 'images/share.png']) copyFileSync(`public/${file}`, `dist/${file}`);
console.log('Made public/neuralvarsity-4-week-plan.pdf and public/images/share.png');
