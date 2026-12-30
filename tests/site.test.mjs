/**
 * Opens the finished site in a real browser and uses it like a visitor.
 * Run it with:  npm run build && npm test
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { checkThemes, coloursOf } from '../scripts/theme.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (!existsSync(dist + 'index.html')) { console.error('Build the site first:  npm run build'); process.exit(1); }
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); }
catch { console.error('This needs Playwright. Run:\n  npm install --no-save playwright\n  npx playwright install chromium'); process.exit(1); }

const problems = [];
let checks = 0;
const ok = (where, what, good, more = '') => { checks++; if (!good) problems.push(`${where}: ${what}${more ? ` (${more})` : ''}`); };
const url = (name) => pathToFileURL(dist).href + name;
const pages = ['index.html', '404.html']; // the website is one page; 404.html is the message for a wrong address
// With a web address in src/settings.ts, 404.html takes its files from that address. Here they come from the folder instead.
const online = readFileSync(dist + '404.html', 'utf8').match(/<base href="([^"]+)"/)?.[1];
const browser = await chromium.launch();

async function open(name, width, height, more = {}) {
  const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: width < 1000, isMobile: width < 1000, ...more })).newPage();
  page.setDefaultTimeout(9000);
  page.on('pageerror', (e) => problems.push(`${name} ${width}: script error, ${e.message}`));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(`${name} ${width}: the browser says ${m.text()}`); });
  if (online) await page.route(`${online}**`, (r) => r.fulfill({ path: dist + new URL(r.request().url()).pathname.slice(1) }));
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url()) && !(online && r.url().startsWith(online))) problems.push(`${name}: asks another server, ${r.url()}`); });
  await page.goto(url(name));
  return page;
}
const close = (page) => page.context().close();
/** Clicks like a hand: at the place on the screen where the thing is (its first line), without moving the page first. */
async function press(page, what) {
  const [x, y] = await page.locator(what).first().evaluate(async (e) => { // on a busy computer, a part that opens may still be pushing the button down
    const at = () => { const r = e.getClientRects()[0]; return [r.left + Math.min(r.width / 2, 60), r.top + r.height / 2]; };
    for (let was = at(), i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 25)); const now = at(); if (now.join() === was.join()) break; was = now; }
    return at();
  });
  await page.mouse.click(x, y);
}
/** Where the page stopped: how far the title is under the bar, and how much of the screen is free under the end of what belongs to it. */
const stopped = (page, title, end) => page.evaluate((all) => { const [a, b] = all.map((q) => document.querySelector(q).getBoundingClientRect()); return [Math.round(a.top - document.querySelector('.top').getBoundingClientRect().bottom), Math.round(innerHeight - b.bottom)]; }, [title, end]);
const together = ([title, free]) => title >= 4 && title <= 60 && free >= 0;
/** Scrolls until something is at a part of the screen: 0 is the top, 1 is the bottom. */
const bring = (page, what, part = 0.45) => page.locator(what).first().evaluate((e, p) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * p, behavior: 'instant' }), part);

/** Runs in the page: how far each tool's logo is from home. It is at home when its picture, as it is painted, lies exactly on its button, straight and in its own size, and when its words can be read.
 *  The button never moves inside the page, so a scroll is not taken for a movement. */
const logos = (what = '#tools') => [...document.querySelectorAll(`${what} [data-tip]`)].map((b) => {
  const tile = b.querySelector('.tile');
  const [r, place, own] = [tile.getBoundingClientRect(), b.getBoundingClientRect(), getComputedStyle(tile)];
  const [w, h] = [parseFloat(own.width), parseFloat(own.height)];
  const zoom = new DOMMatrix(own.transform).a; // the work and the mouse make a logo a little larger. That is no part of its way home
  const words = [b.querySelector('.name'), b.closest('.job').querySelector('h3')];
  return {
    name: words[0].textContent,
    job: [...document.querySelectorAll('#tools .job')].indexOf(b.closest('.job')),
    away: Math.hypot(r.left + r.width / 2 - place.left - place.width / 2, r.top + r.height / 2 - place.top - h / 2),
    bent: Math.abs(r.width / zoom - w) + Math.abs(r.height / zoom - h), // a turned picture needs more room too
    words: Math.min(...words.map((e) => Number(getComputedStyle(e).opacity))),
    seen: place.bottom > 0 && place.top < innerHeight,
  };
});
const notHome = async (page, what) => { const all = await page.evaluate(logos, what); return all.length ? all.filter((l) => l.away > 0.3 || l.bent > 0.6 || l.words < 0.99).map((l) => `${l.name} ${l.away.toFixed(1)}px away`) : ['no logos at all']; };
/** Waits until the logos are at home, and says which ones never came. */
async function atHome(page, what, ms = 4000) {
  let left = await notHome(page, what);
  for (const end = Date.now() + ms; left.length && Date.now() < end;) { await page.waitForTimeout(60); left = await notHome(page, what); }
  return left;
}

/** 1. The files: links, private words, facts, weight. */
function files() {
  const found = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html')).sort();
  ok('files', 'the website is one page', found.join() === '404.html,index.html', found.join(', '));
  const html = Object.fromEntries(pages.map((p) => [p, readFileSync(dist + p, 'utf8')]));
  const all = Object.values(html).join('\n');
  for (const [name, source] of Object.entries(html)) {
    const places = [...source.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1].replaceAll('&amp;', '&'));
    for (const place of new Set(places)) {
      if (/^(https?:|mailto:|tel:|data:)/.test(place)) continue;
      const [file, id] = place.replace(/^\.\//, '').split('#');
      ok(name, `the link ${place} works`, (!file || existsSync(dist + file)) && (!id || (html[file || name] ?? '').includes(`id="${id}"`)));
      ok(name, `${place} also works in a folder`, !place.startsWith('/'));
    }
    ok(name, 'has one title and one description', /<title>[^<]{15,70}<\/title>/.test(source) && /name="description" content="[^"]{50,170}"/.test(source));
    ok(name, 'has one h1', source.match(/<h1[\s>]/g)?.length === 1);
    ok(name, 'the bundled script is inside the page', !/<script[^>]+src=/.test(source));
    const heavy = gzipSync(source).length; // web hosts send it compressed
    ok(name, 'is light', heavy < 100_000, `${Math.round(heavy / 1000)} KB`);
  }
  const words = all.replace(/<(style|script)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
  // Things that must never be on the site: internal notes, trainers, unknown details, empty marketing words.
  for (const never of [/brightbrew/i, /to be announced/i, /\bTBA\b/, /trainer/i, /instructor/i, /\bretain\b/i, /\bnode count/i, /\d+ ?(min|minutes|hours|hrs)\b/i, /unlock/i, /supercharge/i, /transform your/i, /fast-paced/i, /cutting-edge/i, /seamless/i, /revolutioni/i, /game.chang/i, /undefined|\bnull\b|NaN|\[object/, /lorem/i, /[→·✓🚀]/u, /@neuralvarsity/i]) {
    ok('words', `${never} is not on the site`, !never.test(words), words.match(never)?.[0]);
  }
  const count = (re, source) => new Set([...source.matchAll(re)].map((m) => m[1])).size;
  const site = html['index.html'];
  ok('facts', '24 days', count(/id="day-(\d+)"/g, site) === 24);
  ok('facts', '4 weeks', count(/id="week-(\d+)"/g, site) === 4);
  ok('facts', '8 projects', count(/id="project-(\d+)"/g, site) === 8);
  const toDays = [...site.matchAll(/<p class="when"[^>]*><b[^>]*>Project (\d)<\/b><span[^>]*>([\s\S]*?)<\/span><\/p>/g)].map((m) => m[2].replace(/<[^>]+>/g, '').match(/\d+/g).map(Number));
  const fromDays = site.split(/id="day-(?=\d+")/).slice(1).map((part) => [parseInt(part), part.split(/id="(?:week|day)-\d+"/)[0].match(/href="#project-(\d+)"/)?.[1]]).filter(([, project]) => project);
  ok('links', 'days and projects name each other', toDays.length === 8 && fromDays.length > 8 && fromDays.every(([day, project]) => toDays[project - 1].includes(day)) && toDays.every((list, i) => list.every((day) => fromDays.some(([d, project]) => d === day && +project === i + 1))), JSON.stringify([toDays, fromDays]));
  ok('name', 'NeuralVarsity is always in its own letters', !/NeuralVarsity/.test(all.replace(/<head>[\s\S]*?<\/head>/g, '').replace(/<span class="nv"[^>]*>NeuralVarsity<\/span>|(?:alt|aria-label)="[^"]*"|<p class="nv[^"]*"[^>]*>NeuralVarsity<\/p>|<!--[\s\S]*?-->|<(style|script)[\s\S]*?<\/\1>/g, '')));
  ok('files', 'the PDF is there', statSync(dist + 'neuralvarsity-4-week-plan.pdf').size > 50_000);
  ok('files', 'every logo is used', readdirSync(dist + 'logos').every((f) => all.includes(`logos/${f}`)), readdirSync(dist + 'logos').filter((f) => !all.includes(`logos/${f}`)).join(' '));
}

/** The colours: one setting decides, every theme is complete, and no part of the page has colours of its own. */
function themes() {
  const src = fileURLToPath(new URL('../src/', import.meta.url));
  const setting = readFileSync(src + 'theme.config.ts', 'utf8');
  const active = setting.match(/^export const activeTheme: ThemeName = '([\w-]+)';/m)?.[1];
  const names = [...setting.match(/type ThemeName = (.*);/)[1].matchAll(/'([\w-]+)'/g)].map((m) => m[1]);
  ok('themes', 'every theme has its file', names.includes(active) && names.every((name) => existsSync(`${src}themes/${name}.css`)), names.join(', '));
  checkThemes(); // stops here when a theme does not have every role
  const colours = coloursOf(active);
  const colour = (value) => value.replace(/var\((--[\w-]+)\)/g, (_, key) => colour(colours.get(key)));
  const [site, wrong] = pages.map((name) => readFileSync(dist + name, 'utf8'));
  ok('themes', 'the finished pages have the active theme', [site, wrong].every((source) => source.includes(`<meta name="theme-color" content="${colour('var(--c-browser)')}"`)), active);
  const has = new Set([...site.matchAll(/(--[\w-]+)["'`]?\s*[:,]/g)].map((m) => m[1])); // in a style, or from a script
  const lost = [...new Set([...site.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]))].filter((key) => !has.has(key));
  ok('themes', 'every variable has a value', !lost.length, lost.join(', '));
  const styles = readdirSync(src, { recursive: true }).filter((f) => /\.(astro|css)$/.test(f) && !/themes|print\.css/.test(f)).map((f) => [f, readFileSync(src + f, 'utf8')]);
  const own = styles.flatMap(([f, text]) => (f.endsWith('.css') ? text : [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n')).split('\n')
    .filter((line) => /#[\da-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(/i.test(line.replace(/mask-image:[^;]*;/g, ''))).map((line) => `${f}: ${line.trim().slice(0, 90)}`));
  ok('themes', 'only the files of the themes have colours', !own.length, own.join(' | '));
}

/** 2. Things that must be true at every size. */
async function layout(name, width, height) {
  const page = await open(name, width, height, { reducedMotion: 'reduce' });
  const at = `${name} ${width}`;
  await page.evaluate(() => { document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); return document.fonts.ready; });
  if (name === 'index.html') {
    const low = await page.evaluate(() => Math.round(document.querySelector('.hero .btn').getBoundingClientRect().bottom - innerHeight));
    ok(at, 'the main button is on the first screen', low <= 0, `${low}px too low`);
  }
  for (const state of ['closed', 'open']) {
    if (state === 'open') await page.evaluate(() => document.querySelectorAll('.fold:not(.on) button').forEach((b) => b.click()));
    await page.waitForTimeout(120);
    const seen = await page.evaluate(() => {
      const wide = document.documentElement.clientWidth;
      const shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().width > 1;
      const outside = [];
      const cut = [];
      const split = new Set();
      for (const e of document.querySelectorAll('body *')) {
        if (!shown(e) || e.closest('.vh, .skip, dialog, .scene, .street')) continue; // two pictures are wider than a phone: a view moves through them
        const r = e.getBoundingClientRect();
        if (!e.closest('svg') && r.width && (r.right > wide + 1 || r.left < -1)) outside.push(e.className || e.tagName);
      }
      const walk = document.createTreeWalker(document.querySelector('body'), NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let t = walk.nextNode(); t; t = walk.nextNode()) {
        const e = t.parentElement;
        if (!t.data.trim() || !shown(e) || e.closest('.vh, .skip, dialog, script, style, .street, .sent')) continue; // .sent is a label on the edge of a window
        range.selectNodeContents(t);
        // Text that runs out of the closest box that hides what is outside
        const boxes = '.win, .paper, .phone, td, .pic, .fold, .card, .wrap';
        let box = e.closest(boxes);
        while (box && !box.getClientRects().length) box = box.parentElement.closest(boxes); // some parts are only for grouping and have no size
        if (box && !e.closest('.body[hidden], .fold:not(.on) > .body')) {
          const b = box.getBoundingClientRect();
          for (const r of range.getClientRects()) if (r.width > 1 && (r.right > b.right + 1.5 || r.left < b.left - 1.5)) { cut.push(t.data.trim().slice(0, 40)); break; }
          if (e.closest('.pic')) for (const r of range.getClientRects()) if (r.width > 1 && r.bottom > b.bottom + 2) { cut.push(`below: ${t.data.trim().slice(0, 40)}`); break; }
        }
        if (!e.closest('.pic')) for (const found of t.data.matchAll(/[\p{L}\d]+(?:-[\p{L}\d]+)*/gu)) {
          range.setStart(t, found.index); range.setEnd(t, found.index + found[0].length);
          if (new Set([...range.getClientRects()].filter((c) => c.width > 1).map((c) => Math.round(c.top))).size > 1) split.add(found[0]);
        }
      }
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
      const small = [...document.querySelectorAll('a, button')].filter((e) => shown(e) && !e.closest('.skip, p, dd, [aria-hidden]')).filter((e) => e.getBoundingClientRect().height < 40).map((e) => e.textContent.trim());
      return {
        used: (() => { const w = document.querySelector('.wrap'); const s = getComputedStyle(w); return (w.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)) / wide; })(),
        sideways: document.documentElement.scrollWidth - wide, outside: outside.slice(0, 3), cut: cut.slice(0, 4), split: [...split], small,
        twice: ids.filter((id, i) => ids.indexOf(id) !== i),
        broken: [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src.split('/').pop()),
        // In the pictures: everything with letters. In the houses of "How to join": every word.
        faint: [...document.querySelectorAll('.pic *, .set *, .chatw *, .street :is(p, small, em, header, strong)')].filter((e) => shown(e) && [...e.childNodes].some((n) => n.nodeType === 3 && /[a-z]{2}/i.test(n.data)) && parseFloat(getComputedStyle(e).fontSize) < 9.9).map((e) => `${e.textContent.trim().slice(0, 24)} ${parseFloat(getComputedStyle(e).fontSize).toFixed(1)}px`),
        tiny: [...document.querySelectorAll('body *')].filter((e) => shown(e) && !e.closest('.pic, .stage, .street, .vh, .skip, .tell, [data-tools] .name') && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15.9).map((e) => e.textContent.trim().slice(0, 30)),
      };
    });
    ok(at, `${state}: the page uses the width of the screen`, seen.used > 0.86, seen.used.toFixed(2));
    ok(at, `${state}: no sideways scrolling`, seen.sideways <= 0, seen.sideways);
    ok(at, `${state}: nothing outside the screen`, !seen.outside.length, seen.outside.join(', '));
    ok(at, `${state}: no text is cut`, !seen.cut.length, seen.cut.join(' | '));
    ok(at, `${state}: no word is split over two lines`, !seen.split.length, seen.split.join(', '));
    ok(at, `${state}: links and buttons are easy to tap`, !seen.small.length, seen.small.join(', '));
    ok(at, `${state}: every id is used once`, !seen.twice.length, seen.twice.join(', '));
    ok(at, `${state}: every image loads`, !seen.broken.length, seen.broken.join(', '));
    ok(at, `${state}: no tiny text outside the pictures`, !seen.tiny.length, seen.tiny.join(', '));
    ok(at, `${state}: the text in the pictures can be read`, !seen.faint.length, `${seen.faint.length}: ${seen.faint.slice(0, 4).join(', ')}`);
  }
  // Text that something painted lies on. The browser only answers for what is on the screen, so the page moves on step by step.
  const covered = await page.evaluate(async () => {
    const free = new Set();
    const found = new Map();
    const range = document.createRange();
    const texts = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = walk.nextNode(); t; t = walk.nextNode()) if (t.data.trim() && !t.parentElement.closest('script, style, .vh, .skip, dialog, .pic, .stage, .street, .top') && t.parentElement.checkVisibility({ visibilityProperty: true, opacityProperty: true })) texts.push(t);
    const bar = document.querySelector('.top').offsetHeight;
    const painted = (e) => { const s = getComputedStyle(e); return (/^rgb\(/.test(s.backgroundColor) || parseFloat(s.backgroundColor.match(/[\d.]+\)$/)?.[0]) > 0.3 || s.backgroundImage !== 'none' || e.tagName === 'IMG') && s.opacity > 0.3; };
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.6) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => requestAnimationFrame(r));
      for (const t of texts) {
        const e = t.parentElement;
        const box = e.getBoundingClientRect();
        if (box.bottom < bar || box.top > innerHeight) continue;
        range.selectNodeContents(t);
        [...range.getClientRects()].forEach((q, i) => {
          if (q.width < 6 || q.top < bar + 2 || q.bottom > innerHeight - 2) return;
          const key = `${t.data.trim().slice(0, 40)} (line ${i + 1})`;
          for (const x of [q.left + 3, q.left + q.width / 2, q.right - 3]) {
            const stack = document.elementsFromPoint(x, q.top + q.height / 2);
            const on = stack.slice(0, stack.findIndex((o) => o === e || e.contains(o))).find((o) => !o.contains(e) && painted(o));
            if (on) { found.set(key, on.className?.baseVal ?? on.className); return; }
          }
          free.add(key);
        });
      }
    }
    return [...found].filter(([key]) => !free.has(key)).map(([key, by]) => `"${key}" under .${by}`);
  });
  ok(at, 'nothing lies on a text', !covered.length, covered.slice(0, 4).join(', '));
  await close(page);
}

/** 3. Titles that open. After a tap the title stays where it is, and its text is on the screen. */
async function folds(width, height, list) {
  const page = await open('index.html', width, height);
  for (const id of list) {
    const at = `${id} ${width}`;
    const title = `${id} > :is(h3, h4) > button`;
    const b = page.locator(title).first();
    await bring(page, title);
    await page.waitForTimeout(60);
    const before = await b.evaluate((e) => e.getBoundingClientRect().top);
    await press(page, title);
    await page.waitForTimeout(150);
    ok(at, 'says that it is open', (await b.getAttribute('aria-expanded')) === 'true');
    await page.waitForTimeout(950);
    const now = await b.evaluate((e) => {
      const body = document.getElementById(e.getAttribute('aria-controls').split(' ')[0]).getBoundingClientRect();
      return { top: e.getBoundingClientRect().top, bar: document.querySelector('.top').offsetHeight, bodyTop: body.top, body: body.height };
    });
    ok(at, 'its title is still on the screen', now.top >= now.bar - 2 && now.top < height * 0.6, `${Math.round(before)} to ${Math.round(now.top)}`);
    ok(at, 'its text is on the screen', now.body > 20 && now.bodyTop < height - 20);
  }
  const last = page.locator(`${list.at(-1)} > :is(h3, h4) > button`).first();
  await last.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(450);
  ok(`${list.at(-1)} ${width}`, 'the keyboard closes it again', (await last.getAttribute('aria-expanded')) === 'false' && await last.evaluate((e) => document.getElementById(e.getAttribute('aria-controls').split(' ')[0]).getBoundingClientRect().height < 1));
  await close(page);
}

/** 4. The page is alive: it moves by itself, it rests when nobody sees it, and fast clicks do not break it. */
const parts = ['.hero', '#who', '#project-1', '#project-4', '#project-7', '#journey', '#how', '#tools', '#syllabus', '#questions']; // the street in #join waits for the visitor: street()
const running = (page) => page.evaluate(() => [...document.querySelectorAll('.film.run')].map((f) => { const r = f.getBoundingClientRect(); return { name: f.closest('section, article').id || f.closest('section').className, near: r.bottom > 0 && r.top < innerHeight }; }));
/** How many things change in a part of the page while nobody touches it. */
const changes = (page, what, ms) => page.evaluate(([what, ms]) => new Promise((done) => {
  let n = 0;
  const eye = new MutationObserver((list) => { n += list.length; });
  eye.observe(document.querySelector(what), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'data-now'] });
  setTimeout(() => { eye.disconnect(); done(n); }, ms);
}), [what, ms]);

async function alive(width, height, list) {
  const page = await open('index.html', width, height);
  for (const what of list) {
    const at = `${what} ${width}`;
    const middle = what === '#journey' ? '#journey .board' : what === '#how' ? '#how .screen' : what === '#tools' ? '#tools .board' : what === '#syllabus' ? '.calendar' : what === '#questions' ? '#questions .half' : `${what} .film`;
    await page.locator(middle).first().evaluate((e) => { const r = e.getBoundingClientRect(); scrollTo({ top: r.top + scrollY - Math.max(90, (innerHeight - r.height) / 2), behavior: 'instant' }); });
    await page.waitForTimeout(500);
    const n = await changes(page, what, 4200);
    ok(at, 'moves by itself', n > 3, `${n} changes`);
    const run = await running(page);
    ok(at, 'only what is on the screen moves', run.every((f) => f.near), JSON.stringify(run.filter((f) => !f.near)));
  }
  // The button in the bar stops everything, and starts it again
  await press(page, '[data-hold]');
  await page.waitForTimeout(700);
  ok(`pause ${width}`, 'the Pause button stops everything', await changes(page, 'main', 900) === 0 && !(await running(page)).length, JSON.stringify(await running(page)));
  await press(page, '[data-hold]');
  ok(`pause ${width}`, 'and starts it again', await changes(page, 'main', 3600) > 0);
  await close(page);
}

async function hero(width, height) {
  const page = await open('index.html', width, height);
  const at = `hero ${width}`;
  const state = () => page.evaluate(() => ({
    on: [...document.querySelectorAll('.tabs button')].findIndex((b) => b.getAttribute('aria-pressed') === 'true'),
    run: [...document.querySelectorAll('.hero .scene')].findIndex((s) => s.classList.contains('run')),
    boxes: [...document.querySelectorAll('.hero .scene')].filter((s) => getComputedStyle(s).visibility === 'visible').map((s) => s.getBoundingClientRect()).map((r) => [r.left, r.right, r.top, r.bottom]),
  }));
  const lie = (boxes) => boxes.some((a, i) => boxes.some((b, k) => k > i && a[0] < b[1] - 2 && a[1] > b[0] + 2 && a[2] < b[3] - 2 && a[3] > b[2] + 2)); // one on the other
  ok(at, 'its button is on the first screen', await page.evaluate(() => document.querySelector('.hero .btn').getBoundingClientRect().bottom < innerHeight));
  // Very fast clicks: two examples never lie on each other, and the last click counts
  const tabs = await page.locator('.tabs button').evaluateAll((all) => all.map((b) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
  let clean = true;
  for (const i of [2, 1, 3, 0, 2, 3, 1, 0, 3, 2]) {
    await page.mouse.click(...tabs[i]);
    await page.waitForTimeout(70);
    if (lie((await state()).boxes)) clean = false;
  }
  ok(at, 'examples never lie on each other when somebody clicks fast', clean);
  await page.waitForTimeout(1500);
  const end = await state();
  ok(at, 'the last click counts', end.on === 2 && end.run === 2 && end.boxes.length === 1 && Math.abs(end.boxes[0][0]) < 2, JSON.stringify(end));
  // A finger can pull the examples to the side, and it can still scroll the page over them
  if (width < 1000) {
    const cdp = await page.context().newCDPSession(page);
    const y = await page.evaluate(() => { const r = document.querySelector('.hero .stage').getBoundingClientRect(); return r.top + r.height / 2; });
    const swipe = async (dx, dy) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y }] });
      for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 300 + (dx * i) / 8, y: y + (dy * i) / 8 }] }); await page.waitForTimeout(16); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(1500);
    };
    await swipe(-210, 6);
    ok(at, 'a finger pulls the next example in', (await state()).on === 3 && (await state()).boxes.length === 1, JSON.stringify(await state()));
    await swipe(4, -260);
    ok(at, 'a finger scrolls the page over the examples', await page.evaluate(() => scrollY) > 150, await page.evaluate(() => scrollY));
  }
  await close(page);
}

/** The first screen shows all four examples, goes from one to the next, shows all four, and starts again. The clock runs faster here. */
async function loop(width, height) {
  const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
  await page.clock.install();
  await page.goto(url('index.html'));
  const seen = [];
  for (let i = 0; i < 32; i++) {
    const { on, boxes } = await page.evaluate(() => ({
      on: [...document.querySelectorAll('.tabs button')].findIndex((b) => b.getAttribute('aria-pressed') === 'true'),
      boxes: [...document.querySelectorAll('.hero .scene')].filter((s) => getComputedStyle(s).visibility === 'visible').length,
    }));
    const say = on < 0 && boxes === 4 ? 'all' : String(on);
    if (seen.at(-1) !== say) seen.push(say);
    await page.clock.runFor(i ? 2400 : 900);
  }
  ok(`hero ${width}`, 'the examples follow each other without end', seen.slice(0, 7).join() === 'all,0,1,2,3,all,0', seen.join());
  await close(page);
}

async function projects(width, height) {
  const page = await open('index.html', width, height);
  const at = `projects ${width}`;
  await bring(page, '#project-4 .show', 0.25);
  await page.waitForTimeout(900);
  const on = (n) => page.evaluate((n) => ({ says: document.querySelector(`#project-${n} .power`).getAttribute('aria-checked'), runs: !!document.querySelector(`#project-${n} .film.run`) }), n);
  ok(at, 'project 4 switches on by itself', JSON.stringify(await on(4)) === '{"says":"true","runs":true}', JSON.stringify(await on(4)));
  await bring(page, '#project-4 .power', 0.2);
  await press(page, '#project-4 .power');
  await page.waitForTimeout(200);
  ok(at, 'its switch stops it', JSON.stringify(await on(4)) === '{"says":"false","runs":false}', JSON.stringify(await on(4)));
  // The details: open, go to the next one very fast, close
  const link = '#project-2 .open';
  await bring(page, link);
  await press(page, link);
  await page.waitForTimeout(500);
  const box = () => page.evaluate(() => ({ open: document.querySelector('.panel').open, title: document.querySelector('#panel-title').textContent, count: document.querySelector('.count').textContent, inside: document.querySelectorAll('.into > .more').length, text: document.querySelector('.into').textContent.length, swapping: document.querySelector('.panel').classList.contains('swapping') }));
  ok(at, 'the details open', (await box()).open && (await box()).count === 'Project 2 of 8', JSON.stringify(await box()));
  for (let i = 0; i < 5; i++) { await press(page, '[data-turn="1"]'); await page.waitForTimeout(40); }
  await page.waitForTimeout(450);
  const now = await box();
  ok(at, 'five fast clicks end at project 7, and only its text is there', now.count === 'Project 7 of 8' && now.inside === 1 && !now.swapping && now.text > 200, JSON.stringify(now));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(450);
  ok(at, 'Escape closes the details, and the visitor is back at the link', !(await box()).open && await page.evaluate(() => document.activeElement.matches('#project-2 .open')));
  await close(page);
}

async function journey(width, height) {
  const page = await open('index.html', width, height);
  const at = `journey ${width}`;
  // Straight to week 4, back to week 1, to week 3: the text and the picture always belong together
  for (const week of [4, 1, 3, 2]) {
    await page.evaluate((week) => {
      const way = document.querySelector('.way');
      const li = way.querySelectorAll('.weeks li')[week - 1];
      const top = way.getBoundingClientRect().top + scrollY;
      const y = innerWidth >= 1080 ? top + (way.offsetHeight - innerHeight) * ((week - 0.45) / 4) : li.getBoundingClientRect().top + scrollY - innerHeight * 0.45;
      scrollTo({ top: y, behavior: 'instant' });
    }, week);
    await page.waitForTimeout(700);
    const seen = await page.evaluate(() => ({ board: document.querySelector('#journey .board').dataset.week, texts: [...document.querySelectorAll('.weeks li')].map((li, i) => ({ n: i + 1, r: li.firstElementChild.getBoundingClientRect(), on: li.checkVisibility({ visibilityProperty: true, opacityProperty: true }) })).filter((x) => x.on && x.r.top < innerHeight * 0.9 && x.r.bottom > innerHeight * 0.2).map((x) => x.n) }));
    ok(at, `week ${week} shows its own picture`, seen.board === String(week), JSON.stringify(seen));
    ok(at, `week ${week} shows its own text`, width >= 1080 ? seen.texts.join() === String(week) : seen.texts.includes(week), JSON.stringify(seen));
  }
  await close(page);
}

/** Parts that stay on the screen while others move over them: every line of their texts can be read somewhere on the way, also on a phone on its side. */
async function pinned(width, height) {
  const page = await open('index.html', width, height);
  const short = await page.evaluate(async () => {
    await document.fonts.ready;
    const bad = [];
    for (const [root, texts] of [['#journey .way', '.weeks .num, .weeks h3, .weeks .ab'], ['#how [data-day]', '.say h3, .say p, .say a']]) {
      const way = document.querySelector(root);
      const from = way.getBoundingClientRect().top + scrollY;
      const range = document.createRange();
      const lines = [...way.querySelectorAll(texts)].filter((e) => !e.closest('.pic') && e.getClientRects().length).flatMap((e) => {
        range.selectNodeContents(e);
        const box = e.getBoundingClientRect();
        const rows = new Map(); // the middle of each line, and where its words start
        for (const q of range.getClientRects()) if (q.width > 4) { const y = Math.round(q.top - box.top + q.height / 2); rows.set(y, Math.min(rows.get(y) ?? Infinity, q.left - box.left + Math.min(20, q.width / 2))); }
        return [...rows].map(([y, x], i) => ({ e, x, y, say: `${e.textContent.trim().slice(0, 30)} (line ${i + 1})`, seen: 0 }));
      });
      const step = 24;
      for (let y = from - innerHeight; y < from + way.offsetHeight; y += step) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 30));
        for (const line of lines) {
          const q = line.e.getBoundingClientRect();
          const at = q.top + line.y > 4 && q.top + line.y < innerHeight - 4 && document.elementFromPoint(q.left + line.x, q.top + line.y);
          if (at && (line.e.contains(at) || at.contains(line.e)) && getComputedStyle(line.e.closest('li') ?? line.e).visibility === 'visible') line.seen += step;
        }
      }
      bad.push(...lines.filter((l) => l.seen < 100).map((l) => `${l.say} ${l.seen}px`));
    }
    return bad;
  });
  ok(`pinned ${width}x${height}`, 'every line can be read while the page moves', !short.length, short.slice(0, 5).join(' | '));
  await close(page);
}

/** The styles choose the wide or the narrow form of an example. The wires and the times must belong to the same form, also exactly at the border. */
async function forms() {
  for (const [width, height] of [[390, 844], [541, 900], [700, 900], [1079, 1300], [1440, 900]]) {
    const page = await open('index.html', width, height);
    const seen = await page.evaluate(async () => {
      const film = document.querySelector('#project-4 .film');
      film.scrollIntoView({ block: 'center', behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 700));
      const narrow = getComputedStyle(film.querySelector('.n')).display !== 'none';
      const way = film.querySelector('.wire .w0').getAttribute('d').match(/-?[\d.]+/g).map(Number); // from the form to the AI: straight down on a phone
      return { narrow, down: way.length === 4 && Math.abs(way[0] - way[2]) < 2, wide: film.clientWidth };
    });
    ok(`forms ${width}`, 'the wires belong to the form that is on the screen', seen.narrow === seen.down, JSON.stringify(seen));
    await close(page);
  }
}

/** While a text is written, every letter stands where it stands in the finished text. No word jumps to another line. */
async function typing(width, height) {
  const page = await open('index.html', width, height);
  const seen = await page.evaluate(async () => {
    await document.fonts.ready;
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.4) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)); } // now every example is ready
    document.head.insertAdjacentHTML('beforeend', '<style>.pic > div, .street { content-visibility: visible !important; }</style>');
    const range = document.createRange();
    const jumps = [];
    let texts = 0;
    for (const el of document.querySelectorAll('[data-type]')) {
      const [a, b] = [el.querySelector('.typed-a'), el.querySelector('.typed-b')];
      if (!a || !el.getClientRects().length) continue;
      texts++;
      const full = a.textContent + b.textContent;
      const place = (i) => { range.setStart(a.firstChild, i); range.setEnd(a.firstChild, i + 1); return [...range.getClientRects()].at(-1); };
      a.textContent = full;
      b.textContent = '';
      el.classList.remove('typing');
      const still = [...full].map((_, i) => place(i));
      el.classList.add('typing');
      for (let n = 1; n <= full.length; n++) {
        a.textContent = full.slice(0, n);
        b.textContent = full.slice(n);
        const now = place(n - 1);
        const then = still[n - 1];
        if (full[n - 1].trim() && now && then && (Math.abs(now.top - then.top) > 3 || Math.abs(now.left - then.left) > 5)) { jumps.push(`"…${full.slice(Math.max(0, n - 16), n)}"`); break; }
      }
    }
    return { texts, jumps };
  });
  ok(`typing ${width}`, 'no word jumps while a text is written', seen.texts > 30 && !seen.jumps.length, `${seen.texts} texts, jumps at ${seen.jumps.slice(0, 5).join(', ')}`);
  await close(page);
}

/** In a finished example, no window and no paper lies on a text. */
async function examples(width, height) {
  const page = await open('index.html', width, height, { reducedMotion: 'reduce' });
  await page.addStyleTag({ content: '*, *::before, *::after { pointer-events: auto !important; } .top { display: none !important; }' });
  const covered = await page.evaluate(async () => {
    const free = new Set();
    const found = new Map();
    const range = document.createRange();
    const alpha = (c) => (/^rgb\(/.test(c) ? 1 : parseFloat(c.match(/[\d.]+\)$/)?.[0] ?? 0));
    const painted = (e) => { const s = getComputedStyle(e); return (alpha(s.backgroundColor) > 0.5 || e.tagName === 'IMG') && s.opacity > 0.5 && s.visibility === 'visible'; };
    for (const root of document.querySelectorAll('.pic, .stage, .street, .chatw')) {
      const box = root.getBoundingClientRect();
      for (let y = box.top + scrollY - 40, end = y + box.height + 40; y < end; y += innerHeight * 0.5) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => requestAnimationFrame(r));
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let t = walk.nextNode(); t; t = walk.nextNode()) {
          const e = t.parentElement;
          if (!t.data.trim() || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
          range.selectNodeContents(t);
          [...range.getClientRects()].forEach((q, i) => {
            if (q.width < 6 || q.top < 2 || q.bottom > innerHeight - 2 || q.left < 0 || q.right > innerWidth) return;
            const key = `${root.closest('[id]')?.id}: "${t.data.trim().slice(0, 30)}" (line ${i + 1})`;
            for (const part of [0.04, 0.3, 0.55, 0.8, 0.96]) {
              const stack = document.elementsFromPoint(q.left + q.width * part, q.top + q.height / 2);
              const me = stack.findIndex((o) => o === e || e.contains(o));
              if (me < 0) return; // cut off by its own window
              if (stack.slice(0, me).some((o) => !o.contains(e) && painted(o))) { found.set(key, true); return; }
            }
            free.add(key);
          });
        }
      }
    }
    return { lines: free.size, on: [...found.keys()].filter((key) => !free.has(key)) };
  });
  ok(`examples ${width}`, 'no window lies on a text', covered.lines > 150 && !covered.on.length, `${covered.lines} lines free, covered: ${covered.on.slice(0, 5).join(', ')}`);
  await close(page);
}

/** A visitor can stop anywhere: what follows the scroll then goes to its end by itself, and nothing stays half open or half sorted. */
async function stops(width, height) {
  const page = await open('index.html', width, height);
  const at = `stops ${width}`;
  const wide = width >= 1080;
  const door = () => page.evaluate(() => {
    const [screen, room, say] = ['.screen', '.class', '.lesson .say'].map((what) => document.querySelector(`#how ${what}`));
    return { open: Number(screen.style.getPropertyValue('--open') || 0), lesson: screen.style.transform === '' && say.style.opacity === '1', room: (room.style.clipPath.match(/[\d.]+/g) ?? [100]).every((n) => Number(n) < 0.5) };
  });
  for (const [way, part] of [['down', 0.36], ['down', 0.52], ['up', 0.52]]) {
    if (!wide && way === 'up') continue;
    await page.evaluate(({ way, part, wide }) => {
      const e = document.querySelector(wide ? '[data-day]' : '#how .screen');
      const r = e.getBoundingClientRect();
      const y = wide ? r.top + scrollY + (e.offsetHeight - innerHeight) * part : r.top + scrollY + r.height / 2 - innerHeight * (part + 0.06);
      scrollTo({ top: y + (way === 'down' ? -300 : 300), behavior: 'instant' });
      requestAnimationFrame(() => requestAnimationFrame(() => scrollTo({ top: y, behavior: 'instant' })));
    }, { way, part, wide });
    await page.waitForTimeout(2600);
    const now = await door();
    // On a wide screen the visitor stands either in the class or in front of the lesson, never between them. On a phone the door is open or shut.
    ok(at, `the lesson or the class is whole when somebody stops on the way ${way}`, wide ? (way === 'down' ? now.room : now.lesson) : now.open < 0.01 || now.open === 1, JSON.stringify(now));
  }
  for (const group of wide ? ['.board'] : ['.job:nth-of-type(1)', '.job:nth-of-type(4)', '.job:nth-of-type(7)']) {
    await bring(page, `#tools ${group}`, 0.98);
    await page.waitForTimeout(100);
    await page.locator(`#tools ${group}`).evaluate((e) => { const r = e.getBoundingClientRect(); scrollTo({ top: r.top + scrollY - innerHeight * 0.99 + (innerHeight * 0.33 + r.height * 0.5) * 0.45, behavior: 'instant' }); });
    await page.waitForTimeout(2600);
    const half = await atHome(page, `#tools ${group}`, 2000);
    ok(at, `the tools are sorted when somebody stops at ${group}`, !half.length, half.join(', '));
  }
  const over = await page.evaluate(() => { // the areas for a finger, also while the logos still lie in their pile
    const list = [...document.querySelectorAll('#tools [data-tip]')].map((b) => b.getBoundingClientRect());
    return list.flatMap((a, i) => list.slice(i + 1).filter((b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5)).length;
  });
  ok(at, 'no tool button lies on another one', over === 0, over);
  await close(page);
}

/** Writes down where the logos are on every frame of the browser, until the way is read. */
const watch = (page) => page.evaluate(() => {
  window.way = [];
  const look = () => {
    if (!window.way) return;
    way.push({ t: document.timeline.currentTime, logos: logos().map(({ job, away, seen }) => ({ job, away, seen })), tip: document.querySelector('[data-tip-box]').classList.contains('on'), work: document.querySelector('#tools .film').classList.contains('run') });
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
});
const readWay = (page) => page.evaluate(() => { const { way } = window; window.way = null; return way; });
/** Reads such a record. Every logo goes home in one calm movement: it never jumps, stops in the air, turns back or gets a second push. `lines` are the groups that fly one after another. */
function judge(way, lines) {
  const bad = [];
  const flights = way[0].logos.flatMap((first, i) => {
    const full = first.away;
    if (full < 1) { if (way.some((f) => f.logos[i].seen && f.logos[i].away > 0.3)) bad.push(`logo ${i + 1} left its place`); return []; }
    let [from, to, top, low, hang] = [0, 0, 0, 0, 0];
    const say = new Set();
    for (let k = 1; k < way.length; k++) {
      const [was, now, dt] = [way[k - 1].logos[i], way[k].logos[i], way[k].t - way[k - 1].t];
      if (now.away > full * 0.99) from = way[k].t;
      if (!to && now.away < 0.3) to = way[k].t;
      if (dt <= 0 || !was.seen || !now.seen) continue;
      const [gone, step] = [1 - now.away / full, (was.away - now.away) / full];
      const speed = step / dt;
      if (step * full < -0.5) say.add('turns back');
      if (step > dt * 0.0065 + 0.02) say.add(`jumps ${Math.round(step * 100)}% of its way in ${Math.round(dt)}ms`);
      hang = gone > 0.04 && gone < 0.96 && Math.abs(step) * full < 0.1 ? hang + dt : 0;
      if (hang > 120) say.add('stands still in the air');
      if (speed > top) top = low = speed; else low = Math.min(low, speed);
      if (gone < 0.9 && low < top * 0.6 && speed > low * 1.5 + 0.0006) say.add('gets a second push');
    }
    if (!to) say.add('never came home');
    if (say.size) bad.push(`logo ${i + 1} ${[...say].join(' and ')}`);
    return [{ line: lines(first.job), from, to }];
  });
  /** For each line: how long it takes from its first start to its last arrival, how long one logo flies, and the time between two starts */
  const long = [...new Set(flights.map((f) => f.line))].map((line) => {
    const own = flights.filter((f) => f.line === line);
    const [a, b] = [own.map((f) => f.from), own.map((f) => f.to)];
    return { all: Math.max(...b) - Math.min(...a), one: own.map((f) => f.to - f.from), apart: (Math.max(...a) - Math.min(...a)) / (own.length - 1) };
  });
  return { bad, flown: flights.length, long, tips: way.filter((f) => f.tip).length };
}

/** The 24 logos fly home. The scroll only starts them: each one then goes its whole way in the same calm movement, whatever the visitor does. */
async function landing(width, height) {
  const page = await open('index.html', width, height);
  const at = `landing ${width}x${height}`;
  const wide = width >= 1200;
  const first = wide ? '#tools .board' : '#tools .job:nth-of-type(1)'; // what flies first
  await page.evaluate(`window.logos = ${logos}`);
  const touch = !wide && await page.context().newCDPSession(page);
  /** Moves the page like a visitor: a turn of the wheel, or a pull with a finger */
  const move = async (dy) => {
    if (wide) return page.mouse.wheel(0, dy);
    const [x, y] = [width / 2, height * (dy > 0 ? 0.85 : 0.3)];
    const send = (type, y) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await send('touchStart', y);
    for (let i = 1; i <= 6; i++) { await send('touchMove', y - (dy * i) / 6); await page.waitForTimeout(12); }
    await send('touchEnd');
  };
  const flying = () => page.evaluate(() => [...document.querySelectorAll('#tools .job')].flatMap((e) => e.getAnimations({ subtree: true })).filter((a) => !(a instanceof CSSTransition) && a.playState === 'running').length);
  const lines = (job) => (wide ? 0 : width < 640 && job === 6 ? 5 : job); // on a phone, the last two groups share a row and fly as one
  /** Goes back so far that everything is in the pile again. It is under the screen, so nobody sees it. After a pull with a finger, the page first has to roll to its end. */
  const again = async () => {
    await page.evaluate(async () => { for (let same = 0, was = scrollY; same < 12;) { await new Promise((r) => requestAnimationFrame(r)); same = scrollY === was ? same + 1 : 0; was = scrollY; } });
    await bring(page, first, 1.4);
    await page.waitForTimeout(300);
    return page.evaluate(() => logos().filter((l) => l.away > 5 && l.words < 0.01).length);
  };

  // One step after another, with a mouse that rests where the board will be
  if (wide) await page.mouse.move(width * 0.47, height * 0.5);
  const pile = await again();
  ok(at, 'the logos wait in a pile', pile === 24, pile);
  await watch(page);
  for (let i = 0; i < 22 && await page.evaluate(() => logos().at(-1).seen === false || document.querySelector('#tools .job:last-child').getBoundingClientRect().bottom > innerHeight * 0.8); i++) { await move(wide ? 100 : 230); await page.waitForTimeout(wide ? 130 : 160); }
  const left = await atHome(page);
  ok(at, 'all 24 logos come home, straight and with their names', !left.length, left.join(', '));
  await page.waitForTimeout(200);
  const way = await readWay(page);
  const steps = judge(way, lines);
  ok(at, 'every logo goes home in one calm movement while the visitor scrolls on', steps.flown === 24 && !steps.bad.length, `${steps.flown} flights, ${steps.bad.length} not calm: ${steps.bad.slice(0, 4).join(' | ')}`);
  ok(at, 'every logo has the same time for its way', steps.long.every((l) => l.one.every((ms) => ms > 300 && ms < 900)), steps.long.map((l) => `${Math.round(Math.min(...l.one))}-${Math.round(Math.max(...l.one))}ms`).join(', '));
  ok(at, 'they start one after another', steps.long.every((l) => l.apart > 20 && l.apart < 90), steps.long.map((l) => `${Math.round(l.apart)}ms`).join(', '));
  ok(at, 'the whole landing is neither rushed nor slow', steps.long.every((l) => (wide ? l.all > 1100 && l.all < 1800 : l.all > 420 && l.all < 1300)), steps.long.map((l) => `${Math.round(l.all)}ms`).join(', '));
  ok(at, 'no answer opens by itself while the page moves', steps.tips === 0, `${steps.tips} frames`);
  if (wide) {
    ok(at, 'the work waits until the last logo stands', way.every((f) => !f.work || f.logos.every((l) => l.away < 0.3)), `${way.filter((f) => f.work && f.logos.some((l) => l.away >= 0.3)).length} frames too early`);
    await page.waitForTimeout(900);
    ok(at, 'and then it starts', await page.evaluate(() => document.querySelector('#tools .film.run [data-now="on"]') !== null));
  } else ok(at, 'the work on the small stage does not wait for the groups under it', way.some((f) => f.work && f.logos.some((l) => l.away > 5)));

  // Small steps back and forth while they fly
  await again();
  await watch(page);
  await bring(page, first, wide ? 0.4 : 0.6);
  await page.waitForTimeout(220);
  for (const dy of [-60, -50, 70]) { await move(dy); await page.waitForTimeout(110); }
  await page.waitForTimeout(1700);
  const back = judge(await readWay(page), lines);
  const seen = back.bad.filter((say) => !/never came home/.test(say)); // on a phone, the lower groups have not come yet
  ok(at, 'small steps back change nothing', !seen.length && !(await notHome(page, first)).length, `${seen.slice(0, 4).join(' | ')} ${(await notHome(page, first)).join(', ')}`);

  // Somebody stops where only a part can be seen
  await again();
  await page.locator(first).evaluate((e) => { const r = e.getBoundingClientRect(); scrollTo({ top: r.top + scrollY - innerHeight + r.height * 0.55, behavior: 'instant' }); });
  ok(at, 'the logos also come when somebody stops early', !(await atHome(page, first)).length, (await notHome(page, first)).join(', '));
  await again();
  await page.locator(first).evaluate((e) => { const r = e.getBoundingClientRect(); scrollTo({ top: r.top + scrollY - innerHeight + r.height * 0.2, behavior: 'instant' }); });
  ok(at, 'also when only a small piece can be seen', !(await atHome(page, first, 5000)).length, (await notHome(page, first)).join(', '));

  // The keyboard can be faster than the scroll
  await again();
  await page.locator(`${first} [data-tip]`).first().focus();
  ok(at, 'the logos come when the keyboard reaches a tool', !(await atHome(page, first)).length, (await notHome(page, first)).join(', '));
  await page.evaluate(() => document.activeElement.blur());

  // Somebody jumps over the whole part, and comes back from below
  await again();
  await bring(page, '#syllabus', -0.5);
  await page.waitForTimeout(200);
  ok(at, 'nothing flies where nobody sees it', await flying() === 0 && !(await notHome(page)).length, `${await flying()} movements, ${(await notHome(page)).slice(0, 3).join(', ')}`);
  await watch(page);
  for (let i = 0; i < 6; i++) { await move(wide ? -160 : -230); await page.waitForTimeout(120); }
  const up = judge(await readWay(page), lines);
  ok(at, 'who comes from below finds every logo at home', up.flown === 0 && !up.bad.length, `${up.flown} flights ${up.bad.slice(0, 3).join(' | ')}`);

  // Pause while they fly: they are at home at once, and nothing moves. Then everything goes on
  await again();
  await bring(page, first, wide ? 0.4 : 0.6);
  await page.waitForFunction(() => logos().some((l) => l.away > 5 && l.seen) && document.querySelector('#tools [data-logos="landing"]'), null, { polling: 30 });
  await page.waitForTimeout(150);
  await press(page, '[data-hold]');
  await page.waitForTimeout(100);
  ok(at, 'the Pause button brings them home at once', await flying() === 0 && !(await notHome(page)).length, `${await flying()} movements, ${(await notHome(page)).slice(0, 3).join(', ')}`);
  await press(page, '[data-hold]');
  await page.waitForTimeout(500);
  const on = await page.evaluate(() => ({ film: document.querySelector('#tools .film').classList.contains('run'), last: Math.round(logos().at(-1).away) }));
  ok(at, 'after the pause the work goes on, and what is under the screen waits again', on.film && (wide || on.last > 5), JSON.stringify(on));
  await close(page);
}

/** The window gets wider or narrower, or a tablet is turned, while the logos fly: nothing stays half way, and the new layout works like the old one. */
async function turning() {
  const page = await open('index.html', 1366, 768);
  await page.evaluate(`window.logos = ${logos}`);
  const onScreen = () => page.evaluate(() => logos().filter((l) => l.seen && (l.away > 0.3 || l.bent > 0.6 || l.words < 0.99)).map((l) => `${l.name} ${l.away.toFixed(1)}px away`));
  for (const [was, now, first, next] of [[[1366, 768], [900, 768], '#tools .board', '#tools .job'], [[900, 768], [1366, 768], '#tools .job', '#tools .board']]) {
    const at = `turning ${was.join('x')} to ${now.join('x')}`;
    await bring(page, first, 1.4);
    await page.waitForTimeout(300);
    await bring(page, first, 0.45);
    await page.waitForFunction(() => document.querySelector('#tools [data-logos="landing"]'), null, { polling: 30 });
    await page.waitForTimeout(200);
    await page.setViewportSize({ width: now[0], height: now[1] });
    await page.waitForTimeout(250);
    const [left, runs] = [await onScreen(), await page.evaluate(() => [...document.querySelectorAll('#tools .job')].flatMap((e) => e.getAnimations({ subtree: true })).filter((a) => !(a instanceof CSSTransition) && a.playState === 'running').length)];
    ok(at, 'every logo on the screen is at home', !left.length, left.slice(0, 4).join(', '));
    ok(at, 'the old landing is over', runs === 0, `${runs} movements`);
    await bring(page, next, 1.4);
    await page.waitForTimeout(300);
    const pile = await page.evaluate(() => logos().filter((l) => l.away > 5).length);
    ok(at, 'under the screen, all logos wait in the pile', pile === 24, pile);
    for (let i = 0; i < 26 && await page.evaluate(() => document.querySelector('#tools .job:last-child').getBoundingClientRect().bottom > innerHeight * 0.8); i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(60); }
    const late = await atHome(page);
    ok(at, 'and they all come home', !late.length, late.join(', '));
  }
  await close(page);
  // A link that leads directly to this part
  for (const [width, height, first] of [[390, 844, '#tools .job:nth-of-type(1)'], [1366, 768, '#tools .board']]) {
    const direct = await open('index.html#tools', width, height);
    ok(`#tools ${width}`, 'the logos come home when the page opens at this part', !(await atHome(direct, first)).length, (await notHome(direct, first)).join(', '));
    await close(direct);
  }
  // Without movement or without JavaScript they never leave their places
  for (const [say, more] of [['less motion', { reducedMotion: 'reduce' }], ['no JavaScript', { javaScriptEnabled: false }]]) for (const [width, height] of [[390, 844], [1366, 768]]) {
    const still = await open('index.html', width, height, more);
    ok(`${say} ${width}`, 'all logos are at home from the start', !(await notHome(still)).length, (await notHome(still)).slice(0, 4).join(', '));
    await close(still);
  }
}

async function help(width, height) {
  const page = await open('index.html', width, height);
  const at = `tools ${width}`;
  const phone = width < 1000;
  const answer = () => page.evaluate(() => { const t = document.querySelector('[data-tip-box]'); const r = t.getBoundingClientRect(); return { say: t.textContent, on: t.checkVisibility({ visibilityProperty: true, opacityProperty: true }), inside: r.left >= 0 && r.right <= document.documentElement.clientWidth + 0.5 && r.top >= 0 && r.bottom <= innerHeight }; });
  const under = (x, y) => page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-tip]')?.querySelector('.name').textContent, [x, y]);
  const larger = (name) => page.locator('#tools [data-tip]').filter({ hasText: name }).locator('.tile').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a);
  for (const name of ['Google Calendar', 'n8n', 'Perplexity']) {
    const tile = page.locator('#tools [data-tip]').filter({ hasText: name }).first();
    await tile.evaluate((e) => { const r = e.getBoundingClientRect(); scrollTo({ top: r.top + scrollY - innerHeight * 0.45, behavior: 'instant' }); });
    const group = `#tools .job:has([data-tip="${await tile.getAttribute('data-tip')}"])`;
    ok(at, `${name} and its group come home`, !(await atHome(page, group)).length, (await notHome(page, group)).join(', '));
    await page.waitForSelector(`${group}[data-logos="settled"]`, { state: 'attached' }); // in the last moment of the landing, a tool does not answer the mouse yet
    const b = await tile.boundingBox();
    if (phone) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height * 0.7); else await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.7);
    await page.waitForTimeout(350);
    const tip = await answer();
    ok(at, `${name} says what it is for`, tip.on && tip.say.includes(name) && tip.say.length > 30, JSON.stringify(tip));
    ok(at, `the box of ${name} is inside the screen`, tip.inside, JSON.stringify(tip));
  }
  if (!phone) {
    // Another tool comes under the mouse, because the page moves and not the mouse: no answer. The smallest real movement brings it
    const [x, y] = await page.locator('#tools [data-tip]').filter({ hasText: 'Slack' }).evaluate((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.move(x, y - 330);
    await page.waitForTimeout(150);
    for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, 110); await page.waitForTimeout(120); }
    await page.waitForTimeout(350);
    ok(at, 'a tool that comes under a resting mouse says nothing', !(await answer()).on && await under(x, y - 330) === 'Slack', `${await under(x, y - 330)}: ${JSON.stringify(await answer())}`);
    await page.mouse.move(x + 2, y - 329);
    await page.waitForTimeout(500);
    ok(at, 'a real movement of the mouse brings its answer, and the logo gets a little larger', (await answer()).say.startsWith('Slack') && (await answer()).on && await larger('Slack') > 1.05, `${JSON.stringify(await answer())}, ${await larger('Slack')}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    ok(at, 'Escape closes the answer', !(await answer()).on);
    await page.mouse.click(x + 2, y - 329);
    await page.waitForTimeout(250);
    ok(at, 'a click brings it', (await answer()).on && (await answer()).say.startsWith('Slack'), JSON.stringify(await answer()));
    await page.mouse.move(4, height / 2);
    await page.waitForTimeout(500);
    ok(at, 'the answer goes when the mouse leaves', !(await answer()).on && await larger('Slack') < 1.02, `${JSON.stringify(await answer())}, ${await larger('Slack')}`);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(250);
    ok(at, 'the keyboard brings the answer too', (await answer()).on && (await answer()).say.startsWith('Telegram'), JSON.stringify(await answer()));
  }
  await close(page);
}

async function calendar(width, height) {
  const page = await open('index.html', width, height);
  const at = `calendar ${width}`;
  const day = () => page.evaluate(() => { const on = [...document.querySelectorAll('.calendar li.on')]; return on.length === 1 ? Number(on[0].querySelector('.big').textContent) : -1; });
  const marked = () => page.evaluate(() => [...document.querySelectorAll('.syl .fold.now')].map((e) => e.id).join());
  await bring(page, '.calendar', 0.3);
  await page.waitForTimeout(6300);
  ok(at, 'turns by itself', (await day()) >= 2, await day());
  ok(at, 'marks its day in the list', (await marked()) === `week-1,day-${await day()}`, await marked());
  await bring(page, '#week-3 > h3');
  await press(page, '#week-3 > h3 > button');
  await page.waitForTimeout(600);
  await bring(page, '#day-17 > h4');
  await press(page, '#day-17 > h4 > button');
  await page.waitForTimeout(300);
  ok(at, 'turns to the day that somebody opens', (await day()) === 17 && (await marked()) === 'week-3,day-17', `${await day()}, ${await marked()}`);
  await bring(page, '.calendar', 0.3);
  await page.waitForTimeout(4300);
  ok(at, 'waits while a day is open', (await day()) === 17, await day());
  await bring(page, '#day-17 > h4');
  await press(page, '#day-17 > h4 > button');
  await page.waitForTimeout(600);
  await page.mouse.move(2, 2); // the calendar also waits while the mouse is on it
  await bring(page, '.calendar', 0.3);
  await page.waitForTimeout(4300);
  ok(at, 'goes on when the day is closed', (await day()) > 17, await day());
  await close(page);
}

/** 5. Links, the phone menu and the Back button. */
async function moving(width, height) {
  const at = `links ${width}`;
  const page = await open('index.html', width, height);
  const bar = await page.evaluate(() => document.querySelector('.top').offsetHeight - 1);
  const top = (what) => page.locator(what).first().evaluate((e) => Math.round(e.getBoundingClientRect().top));
  const isOpen = (list) => page.evaluate((l) => l.every((id) => document.getElementById(id).classList.contains('on')), list);
  const y = () => page.evaluate(() => Math.round(scrollY));
  const marked = () => page.locator('.top nav [aria-current]').allInnerTexts();
  if (width >= 1000) {
    let line = 0;
    for (const [say, id, end] of [['Projects', 'projects', '.lead'], ['Syllabus', 'syllabus', '.calendar'], ['How to join', 'join', '.sky']]) {
      if (id === 'join') line = await top('#syllabus');
      await press(page, `.top nav >> text=${say}`);
      await page.waitForTimeout(1000);
      const at_ = await stopped(page, `#${id} h2`, `#${id} ${end}`);
      ok(at, `"${say}" goes to its part: the title is close under the bar, and what belongs to it is on the screen`, together(at_) && page.url().endsWith(`#${id}`), at_.join(' and '));
      ok(at, `the menu marks ${say}`, (await marked()).join() === (id === 'join' ? '' : say), (await marked()).join());
    }
    await page.goBack();
    await page.waitForTimeout(250);
    ok(at, 'Back returns to the same line', Math.abs(await top('#syllabus') - line) < 5, `${line} and ${await top('#syllabus')}`);
  }
  // From a part above to a day, from the day to its project, and back again
  if (width >= 1080) await page.evaluate(() => { const way = document.querySelector('[data-day]'); scrollTo({ top: way.getBoundingClientRect().top + scrollY + (way.offsetHeight - innerHeight) * 0.85, behavior: 'instant' }); }); // through the door
  else await bring(page, '#how a');
  await page.waitForTimeout(250);
  const left = await y();
  await press(page, '#how a');
  await page.waitForTimeout(1000);
  ok(at, 'the link to Day 14 opens its week and the day', await isOpen(['week-3', 'day-14']));
  ok(at, 'Day 14 is at the top of the screen', Math.abs(await top('#day-14') - bar - 19) < 6, await top('#day-14'));
  await page.goBack();
  await page.waitForTimeout(250);
  ok(at, 'Back returns to the link', Math.abs(await y() - left) < 5, `${left} and ${await y()}`);
  await bring(page, '#week-4 > h3');
  await press(page, '#week-4 > h3 > button');
  await page.waitForTimeout(800);
  await bring(page, '#day-22 > h4');
  await press(page, '#day-22 > h4 > button');
  await page.waitForTimeout(800);
  await bring(page, '#day-22 .part a');
  const line = await top('#day-22 .part a');
  await press(page, '#day-22 .part a');
  await page.waitForTimeout(1000);
  const six = await stopped(page, '#project-6 .power', '#project-6 .film > div');
  ok(at, 'the link in Day 22 goes to project 6, and its whole example is on the screen', together(six), six.join(' and '));
  await page.goBack();
  await page.waitForTimeout(250);
  ok(at, 'Back returns to the same line of Day 22', Math.abs(await top('#day-22 .part a') - line) < 5, `${line} and ${await top('#day-22 .part a')}`);
  await close(page);

  // A link from outside, for example from a message
  const direct = await open('index.html#day-20', width, height);
  await direct.waitForTimeout(1000);
  ok(at, 'a link to Day 20 from outside opens it', await direct.evaluate((b) => { const d = document.getElementById('day-20'); return d.classList.contains('on') && document.getElementById('week-4').classList.contains('on') && Math.abs(d.getBoundingClientRect().top - b - 18) < 6; }, bar));
  await close(direct);
}
async function menu(name) {
  const phone = await open(name, 390, 844);
  await phone.click('.menu-open');
  await phone.waitForTimeout(260);
  ok(`${name} menu`, 'opens', await phone.locator('dialog.menu').isVisible());
  await phone.keyboard.press('Escape');
  ok(`${name} menu`, 'closes with Escape', !(await phone.locator('dialog.menu').isVisible()));
  await phone.click('.menu-open');
  await phone.click('dialog.menu >> text=Close');
  ok(`${name} menu`, 'closes with its button', !(await phone.locator('dialog.menu').isVisible()));
  for (const [say, id] of [['Projects', 'projects'], ['Syllabus', 'syllabus'], ['Questions', 'questions'], ['How to join', 'join']]) {
    await phone.click('.menu-open');
    await phone.click(`dialog.menu >> text=${say}`);
    const there = await phone.waitForFunction((i) => { const p = document.getElementById(i); return p && Math.abs(p.getBoundingClientRect().top - document.querySelector('.top').offsetHeight) < 6 && !document.querySelector('dialog[open]'); }, id, { timeout: 4000 }).catch(() => null);
    ok(`${name} menu`, `"${say}" works`, there !== null);
  }
  await close(phone);
}

/** The name, the Pause button and the menu never touch each other. Very small phones have the least room. */
async function bar() {
  for (const [name, width, height] of [['index.html', 320, 640], ['index.html', 360, 740], ['index.html', 740, 900], ['index.html', 1024, 768], ['404.html', 320, 640]]) {
    const page = await open(name, width, height);
    await page.evaluate(() => document.fonts.ready);
    const gaps = await page.evaluate(() => {
      const range = document.createRange();
      const things = [...document.querySelectorAll('.top .nv, .top .hold svg, .top nav a, .top .menu-open')].filter((e) => e.getClientRects().length)
        .map((e) => { range.selectNodeContents(e); return (e.matches('svg, .btn') ? e : range).getBoundingClientRect(); }).sort((a, b) => a.left - b.left);
      return things.slice(1).map((r, i) => Math.round(r.left - things[i].right));
    });
    ok(`${name} ${width}`, 'nothing in the top bar touches its neighbour', gaps.length > 0 && gaps.every((g) => g >= 8), `gaps ${gaps.join(', ')}`);
    await close(page);
  }
}

/** 6. Without JavaScript, everything can be read. */
async function plain() {
  for (const [width, height] of [[390, 844], [1440, 900]]) for (const name of pages) {
    const page = await open(name, width, height, { javaScriptEnabled: false });
    const seen = await page.evaluate(() => {
      const shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && [e, ...e.children].some((x) => x.getBoundingClientRect().height > 12);
      const list = (what) => [...document.querySelectorAll(what)].filter((e) => !shown(e)).map((e) => e.textContent.trim().slice(0, 30));
      const late = [...document.querySelectorAll('.film [data-in]')].filter((e) => !/-/.test(e.dataset.in) && e instanceof HTMLElement && e.textContent.trim() && !shown(e) && e.parentElement.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && getComputedStyle(e).display !== 'none');
      return { closed: list('.fold > .body, #projects .show, #projects .more, .weeks li, .weeks .ab, #how .say, #how .class, #tools .tile'), late: late.map((e) => e.textContent.trim().slice(0, 30)), sticky: [...document.querySelectorAll('main *')].filter((e) => getComputedStyle(e).position === 'sticky').map((e) => e.className) };
    });
    const at = `${name} ${width}, no JavaScript`;
    ok(at, 'everything is open', !seen.closed.length, seen.closed.join(' | '));
    ok(at, 'every picture is finished', !seen.late.length, seen.late.join(' | '));
    ok(at, 'nothing sticks to the screen', !seen.sticky.length, seen.sticky.join(' | '));
    if (name === 'index.html') { const s = await page.evaluate(inStreet); ok(at, 'the street is finished, and the footer follows directly', s.step === 9 && s.lit === lights(9) && s.idea === '' && await page.evaluate(gapUnderStreet) < 2, JSON.stringify(s)); }
    await close(page);
  }
}

/** 7. Colours that can be read, and headings in order. */
async function reading(name, width, height) {
  const page = await open(name, width, height, { reducedMotion: 'reduce' });
  await page.evaluate(() => document.querySelectorAll('.fold:not(.on) button').forEach((b) => b.click()));
  await page.waitForTimeout(400);
  const weak = await page.evaluate(() => {
    const rgb = (s) => { const m = s.match(/[\d.]+/g).map(Number); return m.length > 3 ? m : [...m, 1]; };
    const light = ([r, g, b]) => { const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3]));
    const list = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = walk.nextNode(); t; t = walk.nextNode()) {
      const e = t.parentElement;
      if (!t.data.trim() || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || e.closest('script, style, svg, .skip, .vh, dialog, .month, .b4 .node')) continue; // the last two stand on a ground that is not their parent
      const s = getComputedStyle(e);
      const layers = [];
      for (let p = e; p; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] === 1) break; } }
      let back = [255, 255, 255];
      for (const c of layers.reverse()) back = over(c, back);
      const front = over(rgb(s.color), back);
      const [a, b] = [light(front), light(back)].sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && Number(s.fontWeight) >= 700);
      if (ratio < (big ? 3 : 4.5)) list.push(`${t.data.trim().slice(0, 28)} ${ratio.toFixed(2)}`);
    }
    return [...new Set(list)];
  });
  ok(name, 'all text is easy to read on its ground', !weak.length, weak.join(' | '));
  const heads = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4')].filter((h) => !h.closest('.pic')).map((h) => Number(h.tagName[1])));
  ok(name, 'headings go down one step at a time', heads[0] === 1 && heads.every((h, i) => !i || h - heads[i - 1] <= 1), heads.join(''));
  const nameless = await page.evaluate(() => [...document.querySelectorAll('a, button')].filter((e) => !e.closest('[aria-hidden]') && !(e.getAttribute('aria-label') || e.textContent.trim())).length + [...document.images].filter((i) => !i.hasAttribute('alt')).length);
  ok(name, 'every link, button and image has a name', nameless === 0, nameless);
  // A message that runs along a wire must be easy to see: thicker than the wire, and in another colour
  const dull = await page.evaluate(() => [...document.querySelectorAll('.wire')].filter((w) => w.querySelector('.w2') && w.closest('svg').getClientRects().length).filter((w) => {
    const [wire, message] = ['.w1', '.w2'].map((q) => getComputedStyle(w.querySelector(q)));
    return wire.stroke === message.stroke || parseFloat(message.strokeWidth) < parseFloat(wire.strokeWidth) * 1.5;
  }).map((w) => w.closest('[data-film]')?.getAttribute('aria-label')?.slice(0, 60)));
  ok(`${name} ${width}`, 'messages on the wires can be seen', !dull.length, [...new Set(dull)].join(', '));
  // An assistant "thinks" with three dots. They must be gone before its answer comes to the same place, on wide screens and on phones
  const late = await page.evaluate(() => [...document.querySelectorAll('.film :is(.dots, .wait)[data-in]')].flatMap((dots) => ['', '-n'].flatMap((form) => {
    const read = (e, what) => e.getAttribute(`data-${what}${form}`) ?? e.getAttribute(`data-${what}`);
    const answer = [...dots.parentElement.querySelectorAll('[data-in], [data-type]')].filter((e) => e !== dots);
    const comes = Math.min(...answer.map((e) => parseFloat(read(e, 'in') ?? read(e, 'type'))));
    return comes - Number(read(dots, 'in').split('-')[1]) > 0.1 ? [] : [`${answer[0].textContent.trim().slice(0, 30)} ${read(dots, 'in')} ${comes}`];
  })));
  ok(`${name} ${width}`, 'the thinking dots leave before the answer comes', !late.length, late.join(' | '));
  await close(page);
}

/** 8. Calm: nothing moves for visitors who asked for less motion, and nothing jumps while the page loads. */
async function calm() {
  const still = await open('index.html', 1440, 900, { reducedMotion: 'reduce' });
  await still.waitForTimeout(150);
  const moving = await still.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => `${a.animationName || a.transitionProperty} on ${a.effect.target.className}`));
  ok('less motion', 'nothing moves', !moving.length, moving.join(', '));
  const end = await still.evaluate(inStreet);
  ok('less motion', 'the street is finished, and the footer follows directly', end.step === 9 && end.lit === lights(9) && await still.evaluate(gapUnderStreet) < 2, JSON.stringify(end));
  await still.locator('#week-2 > h3 > button').click();
  await still.waitForTimeout(60);
  ok('less motion', 'a title opens at once', await still.evaluate(() => document.getElementById('week-2-days').getBoundingClientRect().height > 300));
  ok('less motion', 'the calendar shows the week that somebody opens', await still.evaluate(() => document.querySelector('.calendar li.on .big').textContent) === '7');
  await still.locator('.top nav >> text=Projects').click();
  await still.waitForTimeout(60);
  const there = await stopped(still, '#projects h2', '#projects .lead');
  ok('less motion', 'a link arrives at once', together(there), there.join(' and '));
  await close(still);
  for (const [name, width, height] of [['index.html', 390, 844], ['index.html', 1440, 900]]) {
    const page = await open(name, width, height);
    const shift = await page.evaluate(async () => {
      let sum = 0;
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) sum += e.value; })).observe({ type: 'layout-shift', buffered: true });
      const end = document.documentElement.scrollHeight;
      window.wide = 0;
      for (let y = 0; y < end; y += 300) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)); window.wide = Math.max(window.wide, document.documentElement.scrollWidth - document.documentElement.clientWidth); }
      await new Promise((r) => setTimeout(r, 200));
      return sum;
    });
    ok(`${name} ${width}`, 'nothing jumps while loading and scrolling', shift < 0.02, shift.toFixed(4));
    ok(`${name} ${width}`, 'nothing sticks out at the side while it moves', await page.evaluate(() => window.wide) === 0, await page.evaluate(() => window.wide));
    await close(page);
  }
}

/* 9. Every example is seen together with its text. A visitor must not scroll up and down to understand it. */

/** Runs in the page. look([…]) tells where some things are really seen: their words, pictures and painted boxes, without what a box around them cuts off.
 *  `cut` names the words and the pictures that lose a part. */
function eyes() {
  const range = document.createRange();
  const pen = document.createElement('canvas').getContext('2d');
  const fonts = {};
  /** The place of the letters themselves: a line of text also has some empty room over and under them. */
  const letters = (r, e) => {
    const { fontWeight, fontFamily } = getComputedStyle(e);
    const font = `${fontWeight} 100px ${fontFamily}`;
    if (!fonts[font]) {
      pen.font = font;
      const m = pen.measureText('Hlgy');
      const high = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
      fonts[font] = [(m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) / high, (m.fontBoundingBoxDescent - m.actualBoundingBoxDescent) / high];
    }
    const [over, under] = fonts[font];
    return { left: r.left, right: r.right, width: r.width, top: r.top + r.height * over, bottom: r.bottom - r.height * under, height: r.height * (1 - over - under) };
  };
  const shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const left = (r, e) => { // what is left of a place
    const v = { l: r.left, r: r.right, t: r.top, b: r.bottom };
    for (let p = e; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const c = p.getBoundingClientRect();
      const more = s.overflowY === 'clip' ? parseFloat(s.overflowClipMargin) || 0 : 0;
      if (s.overflowX !== 'visible') { v.l = Math.max(v.l, c.left - more); v.r = Math.min(v.r, c.right + more); }
      if (s.overflowY !== 'visible') { v.t = Math.max(v.t, c.top - more); v.b = Math.min(v.b, c.bottom + more); }
    }
    return v;
  };
  window.look = (list) => {
    const all = { top: Infinity, bottom: -Infinity, left: Infinity, right: -Infinity, cut: [] };
    const add = (say, r, e) => {
      if (r.width < 3 || r.height < 3) return;
      const v = left(r, e);
      const gone = v.r - v.l < 1 || v.b - v.t < 1;
      if (say && Math.max(v.l - r.left, r.right - v.r, v.t - r.top, r.bottom - v.b) > 3 && !(gone && e.closest('.roll, .reel')) && !e.closest('[data-line]')) all.cut.push(say); // in a chat or a list that rolls up, an old line may be gone, but never half gone. In a field with one line, a long question moves to the left while it is typed
      if (gone) return;
      all.top = Math.min(all.top, v.t); all.bottom = Math.max(all.bottom, v.b);
      all.left = Math.min(all.left, v.l); all.right = Math.max(all.right, v.r);
    };
    for (const what of list) for (const root of document.querySelectorAll(what)) {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let t = walk.nextNode(); t; t = walk.nextNode()) {
        const e = t.parentElement;
        if (!t.data.trim() || !shown(e) || e.closest('.vh') || /, 0\)$/.test(getComputedStyle(e).color)) continue; // the rest of a text that is still being typed has no colour
        range.selectNodeContents(t);
        for (const r of range.getClientRects()) add(t.data.trim().slice(0, 30), letters(r, e), e);
      }
      for (const e of [root, ...root.querySelectorAll('*')]) {
        const picture = e.matches('img, svg');
        if ((e instanceof SVGElement && !picture) || e.closest('.net, .branch, .far') || !shown(e)) continue;
        const s = getComputedStyle(e);
        if (picture || s.borderTopWidth !== '0px' || !/, 0\)$/.test(s.backgroundColor)) add(picture && !e.closest('.street') && !/slice/.test(e.getAttribute('preserveAspectRatio')) && 'a picture', e.getBoundingClientRect(), e.parentElement); // a drawing that fills its frame may lose its edges, and the houses stand in the ground
      }
    }
    all.cut = [...new Set(all.cut)];
    return all;
  };
  /** The lines of text inside a picture that a window, a paper or a logo lies on at this moment. */
  window.covered = (what) => {
    const found = new Set();
    const alpha = (c) => (/^rgb\(/.test(c) ? 1 : parseFloat(c.match(/[\d.]+\)$/)?.[0] ?? 0));
    const painted = (e) => { const s = getComputedStyle(e); return (alpha(s.backgroundColor) > 0.5 || e.tagName === 'IMG') && s.opacity > 0.5 && s.visibility === 'visible'; };
    for (const root of document.querySelectorAll(what)) {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let t = walk.nextNode(); t; t = walk.nextNode()) {
        const e = t.parentElement;
        if (!t.data.trim() || !shown(e) || /, 0\)$/.test(getComputedStyle(e).color)) continue;
        if (e.closest('.fly')?.getAnimations().length) continue; // this paper is still on its way, out of the window where it was made
        range.selectNodeContents(t);
        for (const q of range.getClientRects()) {
          if (q.width < 6 || q.top < 0 || q.bottom > innerHeight) continue;
          for (const part of [0.04, 0.3, 0.55, 0.8, 0.96]) {
            const stack = document.elementsFromPoint(q.left + q.width * part, q.top + q.height / 2);
            const me = stack.findIndex((o) => o === e || e.contains(o));
            if (me < 0) break; // cut off by its own window
            const over = stack.slice(0, me).find((o) => !o.contains(e) && painted(o) && shown(o));
            if (over) { found.add(`"${t.data.trim().slice(0, 30)}" under .${String(over.className).split(' ').slice(0, 2).join('.')}`); break; }
          }
        }
      }
    }
    return [...found];
  };
}
/** Is there a place to stop where all of this is on the screen at the same time? Goes there and measures the free room over and under it. */
const place = (page, list) => page.evaluate(async (list) => {
  const bar = document.querySelector('.top').getBoundingClientRect().bottom;
  const free = () => { const { top, bottom, cut } = look(list); return { over: Math.round(top - bar), under: Math.round(innerHeight - bottom), cut }; };
  for (let i = 0; i < 3; i++) { // some parts stay on the screen while the page moves, so one step is not always enough
    const { over, under } = free();
    scrollBy({ top: (over - under) / 2, behavior: 'instant' });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
  return free();
}, list);
/** Stops where all of this stands in the middle of the screen, also what has not appeared yet. Then seen() looks at every moment, and the page never moves again: a visitor does not scroll either. */
const stop = (page, list) => page.evaluate(async (list) => {
  for (let i = 0; i < 3; i++) {
    const boxes = list.flatMap((what) => [...document.querySelectorAll(what)]).map((e) => e.getBoundingClientRect());
    scrollBy({ top: (Math.min(...boxes.map((r) => r.top)) - document.querySelector('.top').getBoundingClientRect().bottom - innerHeight + Math.max(...boxes.map((r) => r.bottom))) / 2, behavior: 'instant' });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
}, list);
const seen = (page, list) => page.evaluate((list) => { const { top, bottom, cut } = look(list); return { over: Math.round(top - document.querySelector('.top').getBoundingClientRect().bottom), under: Math.round(innerHeight - bottom), cut }; }, list);
const whole = (r) => r.over >= 0 && r.under >= 0 && !r.cut.length;
const tell = (r) => `${r.over}px free over it, ${r.under}px under it${r.cut.length ? `, cut: ${r.cut.slice(0, 4).join(' | ')}` : ''}`;

/** The finished pictures, with everything that belongs to them. */
async function fits(width, height) {
  const page = await open('index.html', width, height, { reducedMotion: 'reduce' }); // without movement, every picture is finished
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(eyes);
  const wide = width >= 1080;
  const project = (n) => ['.when', 'h3', '.say', '.toolrow', '.open', '.show'].map((part) => `#project-${n} ${part}`);
  const groups = [
    ...(wide ? [[1, 2], [3], [4], [5, 6], [7], [8]] : [1, 2, 3, 4, 5, 6, 7, 8].map((n) => [n])).map((row) => [`project ${row.join(' and ')}`, row.flatMap(project)]),
    ['the calendar', ['#syllabus h2', '#syllabus .lead', '.calendar', '#syllabus .head .go', ...(wide && height > 700 ? ['#week-1'] : [])]],
    ...(wide ? [['the two questions', ['#questions h2', '#questions .first', '#questions .mean']]] : [1, 2].map((n) => [`question ${n}`, [`#questions .half:nth-child(${n})`]])),
    ['how to join', ['#join h2', '#join .lead', '#join .btn', '#join .cap3', '#join .h8', '#join .walk > b', ...(width >= 960 ? ['#join .street'] : [])]], // below 960px the picture travels, so only the last house is there
  ];
  for (const [name, list] of groups) {
    const r = await place(page, list);
    ok(`fits ${width}x${height}`, `${name} is seen together with its text`, whole(r), tell(r));
  }
  // Without movement, the five chats of Day 1 stand under each other. While they play, they share one place, and the yellow part is one screen.
  const chats = await page.evaluate(() => [...document.querySelectorAll('#who .talk2')].filter((e) => e.checkVisibility() && e.getBoundingClientRect().height > 60).length);
  ok(`fits ${width}x${height}`, 'without movement, all five chats of Day 1 are there', chats === 5, `${chats} of 5`);
  await page.evaluate(() => document.documentElement.classList.add('live'));
  const day = await place(page, ['#who .first']);
  ok(`fits ${width}x${height}`, 'Day 1 is seen together with its text', whole(day), tell(day));
  await close(page);
}

/** A page whose clock only goes on with page.clock.runFor(…). What would glide arrives at once, so every moment can be measured. */
async function moments(width, height) {
  const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: width < 1000, isMobile: width < 1000 })).newPage();
  page.setDefaultTimeout(20000);
  await page.clock.install();
  await page.goto(url('index.html'));
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; return document.fonts.ready; });
  await page.evaluate(eyes);
  await page.clock.runFor(300);
  return page;
}

/** The first screen while it plays: first all four examples, then each one up to its last result. Everything is inside the stage and on the screen. */
async function stage(width, height) {
  const page = await moments(width, height);
  const last = [['Booked a call', 'Booked'], ['Staff handbook, page 4'], ['Yes, four of them. I marked them in your sheet.', 'Yes, four. I marked them.'], ['Online']];
  const seen = last.map(() => false);
  const bad = [];
  let all = false;
  for (let ms = 300, on = -1; ms < 64000; ms += 900) {
    const now = await page.evaluate(() => {
      const on = [...document.querySelectorAll('.tabs button')].findIndex((b) => b.getAttribute('aria-pressed') === 'true');
      const what = on < 0 ? '.hero .scene' : `.hero .scene:nth-child(${on + 1})`; // the one before is still leaving
      const { top, bottom, cut } = look([what]);
      const box = document.querySelector('.hero .stage').getBoundingClientRect();
      const words = [...document.querySelectorAll(`${what} *`)].filter((e) => e.textContent.trim() && e.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map((e) => e.textContent.trim());
      return { on, words, cut, out: Math.round(Math.max(box.top - top, bottom - box.bottom, bottom - innerHeight)) };
    });
    if (now.on < 0) { if (on === 3) break; all = true; }
    else if (last[now.on].some((word) => now.words.includes(word))) seen[now.on] = true;
    on = now.on;
    if (now.cut.length || now.out > 1) bad.push(`${on < 0 ? 'all four' : `example ${on + 1}`} after ${ms / 1000}s: ${now.out > 1 ? `${now.out}px too low ` : ''}${now.cut.slice(0, 3).join(' | ')}`);
    await page.clock.runFor(900);
  }
  const at = `stage ${width}x${height}`;
  ok(at, 'the picture with all four examples and each single example are complete, from the first to the last moment', all && !bad.length, bad.slice(0, 5).join(', '));
  ok(at, 'every example shows its last result', seen.every(Boolean), last.filter((_, i) => !seen[i]).map((l) => l[0]).join(', '));
  await close(page);
}

/** The examples of the projects while they play: at no moment a word is cut or covered, and the whole example stays on the screen with its text. */
async function films(width, height, list) {
  const page = await moments(width, height);
  await page.addStyleTag({ content: '.film, .film * { pointer-events: auto !important; }' });
  for (const n of list) {
    const row = width < 1080 ? [n] : [[1, 2], [5, 6]].find((two) => two.includes(n)) ?? [n]; // on computers, these stand side by side
    await stop(page, row.flatMap((n) => [`#project-${n} .when`, `#project-${n} .film > div`]));
    const group = ['.when', 'h3', '.say', '.toolrow', '.open', '.show'].map((part) => `#project-${n} ${part}`);
    const long = await page.evaluate((n) => { const f = document.querySelector(`#project-${n} .film`); return Number(getComputedStyle(f.firstElementChild).getPropertyValue('--narrow') ? f.dataset.filmN ?? f.dataset.film : f.dataset.film); }, n);
    const bad = [];
    const under = [];
    let steps = 0;
    for (let t = 0; t < long; t += 0.5, steps++) {
      await page.clock.runFor(500);
      const r = await seen(page, group);
      if (!whole(r)) bad.push(`after ${t.toFixed(1)}s ${tell(r)}`);
      under.push(...(await page.evaluate((n) => covered(`#project-${n} .film`), n)).map((say) => `${say} after ${t.toFixed(1)}s`));
    }
    ok(`films ${width}x${height}`, `project ${n} is complete at every moment`, steps > 20 && !bad.length, bad.slice(0, 3).join(', '));
    ok(`films ${width}x${height}`, `project ${n}: nothing lies on a text while it plays`, !under.length, `${under.length}: ${under.slice(0, 5).join(', ')}`);
  }
  await close(page);
}

/** The launch kit in real time: its papers fly in one after the other, and on their way none of them passes over a text. */
async function flight(width, height) {
  const page = await open('index.html', width, height, { hasTouch: width < 1000, isMobile: width < 1000 });
  await page.addStyleTag({ content: '.film, .film * { pointer-events: auto !important; }' });
  await page.evaluate(eyes);
  await place(page, ['#project-3 .film']);
  const { looks, found } = await page.evaluate(async () => {
    const found = new Set();
    let looks = 0;
    for (const end = performance.now() + 17500; performance.now() < end; looks++) {
      covered('#project-3 .film').forEach((say) => found.add(say));
      await new Promise((r) => setTimeout(r, 40));
    }
    return { looks, found: [...found] };
  });
  ok(`flight ${width}x${height}`, 'a paper that flies in never covers a text', looks > 60 && !found.length, `${looks} looks: ${found.slice(0, 6).join(', ')}`);
  await close(page);
}

/** Day 1, the live class, the tools and the two questions while they play: the picture and its words are on the screen together, the whole time. */
async function flows(width, height, part) {
  const page = await moments(width, height);
  const wide = width >= 1080;
  const groups = [
    ['Day 1 with its five tasks', ['#who .first'], '#who .chatw'],
    ...(wide ? [] : [['the live class', ['#how .class .say', '#how .room'], '#how .room']]),
    ['the tools', width >= 1200 ? ['#tools h2', '#tools .lead', '#tools .board', '#tools .tell'] : ['#tools .small', '#tools .tell'], '#tools .film'],
    ...(wide ? [['the two questions', ['#questions h2', '#questions .first', '#questions .mean'], '#questions .film']] : [1, 2].map((n) => [`question ${n}`, [`#questions .half:nth-child(${n})`], `#questions .half:nth-child(${n}) .film`])),
  ].filter((_, i) => i % 2 === part);
  for (const [name, list, film] of groups) {
    await stop(page, list);
    if (name === 'the tools' && width >= 1200) ok(`flows ${width}x${height}`, 'the logos come home', !(await atHome(page, '#tools')).length, (await notHome(page, '#tools')).join(', ')); // they fly in real time, also when the clock of the page stands still
    await page.clock.runFor(1500);
    const long = await page.evaluate((film) => Number(document.querySelector(film).dataset.film), film);
    const bad = [];
    const tasks = new Set();
    for (let t = 1.5; t < long + 3; t += 1.5) {
      const r = await seen(page, list);
      if (!whole(r)) bad.push(`after ${t}s ${tell(r)}`);
      tasks.add(await page.evaluate(() => document.querySelector('#who [data-chapter][aria-pressed="true"]').textContent.trim()));
      await page.clock.runFor(1500);
    }
    ok(`flows ${width}x${height}`, `${name}: the picture and its words are seen together, all the time`, !bad.length, `${bad.length}: ${bad.slice(0, 3).join(', ')}`);
    if (film.startsWith('#who')) ok(`flows ${width}x${height}`, 'all five tasks of Day 1 had their turn', tasks.size === 5, [...tasks].join(', '));
  }
  await close(page);
}

/** The journey while the page moves through it: every week's text is seen together with the complete board, the day and the line, and never together with the text of another week. */
async function weeks(width, height) {
  const page = await moments(width, height);
  const [from, to] = await page.evaluate(() => { const r = document.querySelector('#journey .way').getBoundingClientRect(); return [r.top + scrollY - innerHeight, r.bottom + scrollY]; });
  const step = Math.round(height / 12);
  const together = [0, 0, 0, 0]; // how far the page moves while a week is complete
  const mixed = [];
  for (let y = from; y < to; y += step) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
    await page.clock.runFor(700);
    const { seen, whole } = await page.evaluate(() => {
      const bar = document.querySelector('.top').getBoundingClientRect().bottom;
      const seen = [1, 2, 3, 4].filter((n) => { const r = look([`#journey .weeks li:nth-child(${n})`]); return r.bottom > bar + 1 && r.top < innerHeight - 1; });
      if (seen.length !== 1) return { seen };
      const { top, bottom, cut } = look(['#journey .board', '#journey .track', `#journey .weeks li:nth-child(${seen[0]})`]);
      return { seen, whole: top >= bar && bottom <= innerHeight && !cut.length };
    });
    if (seen.length > 1) mixed.push(`weeks ${seen.join(' and ')} at ${Math.round(y - from)}px`);
    if (whole) together[seen[0] - 1] += step;
  }
  const at = `weeks ${width}x${height}`;
  ok(at, 'the texts of two weeks are never on the screen together', !mixed.length, `${mixed.length}: ${mixed.slice(0, 4).join(', ')}`);
  ok(at, 'every week is seen together with its picture, its day and the line', together.every((px) => px > height * 0.3), `${together.join(', ')}px`);
  await close(page);
}

/** The calendar in the syllabus: all 24 days fit on their page, also the day with the most to say. */
async function leaves(width, height) {
  const page = await moments(width, height);
  await place(page, ['#syllabus .calendar']);
  const bad = [];
  const days = new Set();
  for (let i = 0; i < 25; i++) {
    const { day, out } = await page.evaluate(() => {
      const on = document.querySelector('#syllabus .calendar li.on');
      const box = on.getBoundingClientRect();
      const out = [...on.querySelectorAll('a *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.bottom > box.bottom + (e.closest('.won') ? 0.5 : -4) || r.right > box.right + 0.5 || r.left < box.left - 0.5); }); // .won is the ribbon along the edge
      return { day: on.querySelector('.big').textContent, out: [...out.map((e) => e.textContent.trim().slice(0, 30) || e.tagName), ...look(['#syllabus .calendar li.on']).cut].slice(0, 2) };
    });
    days.add(day);
    if (out.length) bad.push(`day ${day}: ${out.join(' | ')}`);
    await page.clock.runFor(3300);
  }
  ok(`leaves ${width}x${height}`, 'every day fits on its page of the calendar', days.size === 24 && !bad.length, `${days.size} days; ${bad.slice(0, 4).join(', ')}`);
  await close(page);
}

/** Runs in the page: what the street in "How to join" really shows. `step` says where "You" are: 0 is the start, 1 to 8 are the houses, 9 is the roof, and "between" is on the way. */
const inStreet = () => {
  const box = (e) => (typeof e === 'string' ? document.querySelector(`#join ${e}`) : e).getBoundingClientRect();
  const [you, ground, bar] = [box('.walk > b'), box('.street').bottom, document.querySelector('.top').getBoundingClientRect().bottom];
  const [x, y] = [you.left + you.width / 2, you.top + you.height / 2];
  const houses = [...document.querySelectorAll('#join .street li')].map((li) => {
    const [r, light] = [box(li), li.querySelector('.lit')];
    return { x: r.left + r.width / 2, top: r.top, day: li.querySelector('.sign').textContent, wall: getComputedStyle(li).backgroundColor, on: getComputedStyle(light).opacity === '1' && Math.abs(box(light).top - r.top) < 1 };
  });
  const at = houses.findIndex((h) => Math.abs(h.x - x) < 1.5) + 1;
  const onGround = Math.abs(ground - y) < 1.5;
  const onRoof = at === 8 && Math.abs(you.bottom - houses[7].top) < you.height * 0.2;
  return {
    step: onRoof ? 9 : onGround && at ? at : onGround && x < houses[0].x - 10 ? 0 : 'between',
    lit: houses.map((h, i) => (h.on ? i + 1 : '')).join(''),
    walls: [...new Set(houses.map((h) => h.wall))].join(),
    days: houses.map((h) => h.day).join(),
    idea: [...document.querySelectorAll('#join .own .typed-a')].map((e) => e.textContent).join(''),
    texts: ['h2', '.lead', '.btn', '.cap3'].map((q) => Math.round((box(q).top - bar) * 10) / 10), // where the words stand
    title: Math.round(box('h2').top - bar),
    foot: Math.round(innerHeight - document.querySelector('.foot').getBoundingClientRect().top),
    end: Math.round(innerHeight - document.querySelector('.foot').getBoundingClientRect().bottom),
    x: Math.round(x * 10) / 10,
  };
};
const lights = (step) => '12345678'.slice(0, step);
const gapUnderStreet = () => Math.abs(document.querySelector('.foot').getBoundingClientRect().top - document.querySelector('#join .street').getBoundingClientRect().bottom);
/** A scroll, from its first movement until the page stands still again. */
async function scrolled(page, act) {
  const y = () => page.evaluate(() => scrollY);
  const before = await y();
  await act();
  for (let i = 0; i < 24 && await y() === before; i++) await page.waitForTimeout(25); // a busy computer needs a moment to begin. At the end of the page nothing moves
  for (let was, same = 0, i = 0; same < 2 && i < 90; i++) { const now = await y(); same = now === was ? same + 1 : 0; was = now; await page.waitForTimeout(35); }
}
/** A finger pulls the page. With `swing` it leaves the glass while it moves, and the page runs on; otherwise it stops first. */
async function swipe(cdp, width, height, dir, far, swing) {
  const from = height * (dir > 0 ? 0.8 : 0.35);
  const touch = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x: width / 2, y }] });
  await touch('touchStart', from);
  for (let i = 1; i <= 12; i++) { await touch('touchMove', from - (dir * far * i) / 12); await new Promise((r) => setTimeout(r, 12)); }
  if (!swing) { await new Promise((r) => setTimeout(r, 90)); await touch('touchMove', from - dir * far); }
  await touch('touchEnd');
}

/** The street in "How to join": the visitor leads "You". One scroll brings one project, down and up again, and nothing goes on by itself.
 *  At every step the title, the button, the house of the moment and "You" are on the screen together. */
async function street(width, height) {
  const at = `street ${width}x${height}`;
  const page = await moments(width, height);
  const cdp = width < 1000 && await page.context().newCDPSession(page);
  const state = () => page.evaluate(inStreet);
  /** One scroll of a visitor: a swipe, or one notch of a mouse wheel. */
  const scroll = async (dir) => {
    await scrolled(page, () => (cdp ? swipe(cdp, width, height, dir, height * 0.34) : page.mouse.wheel(0, dir * 100)));
    await page.clock.runFor(1200);
  };
  await page.mouse.move(width / 2, height / 2);
  await page.evaluate(() => { document.querySelector('a[href="#join"]').click(); });
  await page.clock.runFor(1200);
  const first = await state();
  ok(at, 'a link stops at the start of the street, and all houses are dark', first.step === 0 && !first.lit && first.title >= 4 && first.title <= 60, JSON.stringify(first));
  const low = height < 700 && width < 500; // on a very low phone the part is pinned a little higher, so that its ground is on the screen
  let pin; // where the words stand while the part is pinned
  await page.clock.runFor(30000);
  ok(at, 'nothing goes on by itself', JSON.stringify(await state()) === JSON.stringify(first), JSON.stringify(await state()));
  const wrong = [];
  const bad = [];
  for (let step = 1; step <= 9; step++) {
    await scroll(1);
    const now = await state();
    if (now.step !== step || now.lit !== lights(step)) wrong.push(`scroll ${step}: "You" at ${now.step}, light in ${now.lit || 'no house'}`);
    pin ??= low ? now : first;
    if (now.texts.some((y, i) => Math.abs(y - pin.texts[i]) > 1)) bad.push(`step ${step}: the words moved from ${pin.texts} to ${now.texts}`);
    if (now.walls !== first.walls) bad.push(`step ${step}: a dark house has another colour, ${now.walls}`);
    bad.push(...await page.evaluate(([step, low]) => {
      const bar = document.querySelector('.top').getBoundingClientRect().bottom;
      const list = { text: low ? ['#join .btn', '#join .cap3'] : ['#join h2', '#join .lead', '#join .btn', '#join .cap3'], you: ['#join .walk > b'], house: [`#join .h${Math.min(8, step)} .lit`] };
      return Object.entries(list).flatMap(([name, what]) => {
        const { top, bottom, left, right, cut } = look(what);
        return top < bar || bottom > innerHeight || left < 0 || right > innerWidth || cut.length ? [`step ${step}, ${name}: ${[top - bar, innerWidth - right, innerHeight - bottom, left].map(Math.round).join('/')}px free around it ${cut.slice(0, 2).join(' | ')}`] : [];
      });
    }, [step, low]));
    if (step === 3 || step === 5) { // Day 12 and Day 21: somebody stops here for half a minute
      await page.clock.runFor(30000);
      const later = await state();
      if (JSON.stringify(later) !== JSON.stringify(now)) wrong.push(`after 30 seconds at step ${step}: "You" at ${later.step}, light in ${later.lit}`);
    }
  }
  ok(at, 'one scroll brings one project, from Day 6 to the roof on Day 24, and nothing goes on by itself', !wrong.length && first.days === 'Day 6,Day 8,Day 12,Day 18,Day 21,Day 22,Day 23,Day 24', `${wrong.slice(0, 4).join(' ; ')} ${first.days}`);
  ok(at, 'the title, the button, the house of the moment and "You" are on the screen together, and the words stand still', !bad.length, `${bad.length}: ${bad.slice(0, 4).join(' ; ')}`);
  const top = await state();
  ok(at, 'on the roof, the last house says "Your own idea"', top.idea.replace(/\s/g, ' ') === 'Your own idea', top.idea);
  // The next scroll goes on to the footer
  await scroll(1);
  const on = await state();
  const all = height > 1500; // the street and the whole footer are on the screen together
  ok(at, 'after the roof, the next scroll goes on to the footer', (all ? on.title === top.title && on.end >= 0 : on.title < top.title - 30 && on.foot > top.foot + 30) && on.step === 9 && on.lit === lights(9), JSON.stringify([top, on]));
  for (let i = 0; i < 12 && (await state()).end < 0; i++) await scroll(1);
  ok(at, 'the whole footer can be reached', (await state()).end >= 0, JSON.stringify(await state()));
  // And back: the street comes back finished, and every scroll takes one project away
  const back = [];
  while (back.length < 40 && !(back.at(-1)?.title > pin.title + 1)) { await scroll(-1); back.push(await state()); }
  const under = back.filter((s) => s.title < pin.title - 1);
  ok(at, 'who comes back from the footer finds the finished street', back[0].step >= 8 && under.every((s) => s.step === 9 && s.lit === lights(9)), back.map((s) => s.step).join());
  ok(at, 'scrolling up takes one project after another away, until the start of the street', ['9,8,7,6,5,4,3,2,1,0', '8,7,6,5,4,3,2,1,0'].includes([...new Set(back.map((s) => s.step))].join()) && back.length - under.length <= 13 && back.every((s) => s.lit === lights(s.step)), back.map((s) => `${s.step}${s.lit === lights(s.step) ? '' : ` (light in ${s.lit})`}`).join());
  for (let i = 0; i < 3; i++) await scroll(-1);
  const up = await state();
  ok(at, 'then the page goes back to the questions', up.title > pin.title + 200 && up.step === 0 && !up.lit, JSON.stringify(up));
  await close(page);
}

/** The same street in real time. A step is one calm walk that ends at a house, also when the visitor stops scrolling or turns around on the way. */
async function streetWalk(width, height) {
  const at = `street ${width} in real time`;
  const page = await open('index.html', width, height);
  const cdp = width < 1000 && await page.context().newCDPSession(page);
  const state = () => page.evaluate(inStreet);
  const short = (s) => `"You" at ${s.step}, light in ${s.lit || 'no house'}, title ${s.title}px under the bar`;
  /** A swipe with its swing, or one notch of a mouse wheel. calm() also waits until the street has answered. */
  const scroll = (dir) => (cdp ? swipe(cdp, width, height, dir, height * 0.28, true) : page.mouse.wheel(0, dir * 100));
  const calm = async (act) => { await scrolled(page, act); await page.waitForTimeout(1250); };
  /** Follows "You" on every frame: where they are in the street, and how often a new house was named. */
  const follow = async (ms, act) => {
    const film = page.evaluate((ms) => new Promise((done) => {
      const [you, street, first] = ['.walk > b', '.street', '.street li'].map((q) => document.querySelector(`#join ${q}`));
      const steps = [street.dataset.now];
      new MutationObserver(() => steps.push(street.dataset.now)).observe(street, { attributes: true, attributeFilter: ['data-now'] });
      const way = [];
      const start = performance.now();
      const look = () => { const t = performance.now() - start; way.push([t, you.getBoundingClientRect().left - first.getBoundingClientRect().left]); if (t < ms) requestAnimationFrame(look); else done({ way, steps }); };
      requestAnimationFrame(look);
    }), ms);
    await page.waitForTimeout(60);
    await act();
    const { way, steps } = await film;
    const moved = way.filter(([, x], i) => i && Math.abs(x - way[i - 1][1]) > 0.05);
    const pace = way.slice(1).map(([t, x], i) => (x - way[i][1]) / Math.max(1, t - way[i][0])); // px in a millisecond
    return { steps, long: moved.length ? moved.at(-1)[0] - moved[0][0] : 0, back: Math.min(...pace), fast: Math.max(...pace.map(Math.abs)), turns: pace.filter((v) => Math.abs(v) > 0.02).filter((v, i, all) => i && v * all[i - 1] < 0).length, looks: way.length };
  };
  await page.mouse.move(width / 2, height / 2);
  await page.evaluate(() => { document.querySelector('a[href="#join"]').click(); });
  await page.waitForTimeout(1300);
  const first = await state();
  const one = await follow(cdp ? 2200 : 1500, () => scroll(1));
  let now = await state();
  ok(at, 'one step is one calm walk to the next house', one.steps.join() === '0,1' && now.step === 1 && now.lit === '1' && one.long > 350 && one.long < 1100 && one.back > -0.02 && one.turns === 0, `${short(now)}, ${JSON.stringify(one)}`);
  // A long movement on a trackpad sends many small turns of the wheel. It is still one scroll
  if (!cdp) {
    await calm(async () => { for (let i = 0; i < 45; i++) { await page.mouse.wheel(0, 13); await page.waitForTimeout(9); } });
    now = await state();
    ok(at, 'a long movement on a trackpad brings one project, not several', now.step === 2 && now.lit === '12', short(now));
    await calm(() => page.keyboard.press('PageDown'));
    now = await state();
    ok(at, 'one key brings one project', now.step === 3 && now.lit === '123', short(now));
  } else for (let i = 0; i < 2; i++) await calm(() => scroll(1));
  // A hand that shakes a little changes nothing
  const shake = await follow(2400, async () => { for (let i = 0; i < 8; i++) { await page.evaluate((d) => scrollBy({ top: d, behavior: 'instant' }), i % 2 ? 22 : -22); await page.waitForTimeout(270); } });
  now = await state();
  ok(at, 'very small movements change nothing', shake.steps.length === 1 && now.step === 3, `${shake.steps.join()}, ${short(now)}`);
  // Down, and up again before "You" have arrived
  const around = await follow(cdp ? 3600 : 1800, async () => { await scroll(1); await page.waitForTimeout(cdp ? 60 : 230); await scroll(-1); });
  await calm(() => {});
  now = await state();
  ok(at, 'who turns around on the way comes back to the same house, without a jump', around.steps.join() === '3,4,3' && now.step === 3 && now.lit === '123' && around.turns <= 1 && around.fast < 4, `${short(now)}, ${JSON.stringify(around)}`);
  // The Pause button stops what repeats. The visitor still leads "You"
  await press(page, '[data-hold]');
  await page.waitForTimeout(200);
  await page.mouse.move(width / 2, height / 2);
  await calm(() => scroll(1));
  now = await state();
  ok(at, 'after Pause nothing plays, and a scroll still brings the next project', now.step === 4 && now.lit === '1234' && !(await running(page)).length, `${short(now)} ${JSON.stringify(await running(page))}`);
  await press(page, '[data-hold]');
  await page.waitForTimeout(500);
  await page.mouse.move(width / 2, height / 2);
  ok(at, 'after Play, "You" are still at the same house', (await state()).step === 4 && await changes(page, '#join', 900) === 0 && (await running(page)).every((f) => f.near), short(await state()));
  // The Back button
  await page.evaluate(() => document.querySelector('a[href="#projects"]').click());
  await page.waitForTimeout(1100);
  const away = await state();
  await page.goBack();
  await page.waitForTimeout(500);
  now = await state();
  ok(at, 'Back returns to the same house', away.title > height && now.step === 4 && now.lit === '1234' && now.title === first.title, `${short(away)}; ${short(now)}`);
  // The bars of a phone's browser come and go, and a phone is turned
  for (const [say, w, h] of [['a little higher', width, height + 56], ['as before', width, height], ...(cdp ? [['turned', height, width], ['turned back', width, height]] : [['much smaller', 1100, 700], ['as before', width, height]])]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(500);
    now = await state();
    ok(at, `when the window is ${say}, "You" stay at their house`, now.step === 4 && now.lit === '1234' && now.title >= 0 && now.title <= 60, short(now));
  }
  // A reload
  await page.evaluate(() => history.replaceState(history.state, '', location.href.split('#')[0])); // with #join in the address, the page goes to the beginning of the part
  await page.reload();
  await page.waitForTimeout(1300);
  now = await state();
  ok(at, 'after a reload "You" are at the same house', now.step === 4 && now.lit === '1234' && now.title >= 0 && now.title <= 60, short(now));
  // The end of the page is never locked
  if (!cdp) {
    await calm(() => page.keyboard.press('End'));
    await page.waitForTimeout(1200); // "Your own idea" is written
    now = await state();
    ok(at, 'the End key goes to the footer at once, and the street is finished', now.end >= 0 && now.step === 9 && now.lit === lights(9) && now.idea.length === 13, `${short(now)}, "${now.idea}", ${now.end}px`);
  }
  await close(page);
}

files();
themes();
const sizes = [[320, 640], [360, 740], [390, 844], [430, 932], [600, 960], [660, 900], [768, 1024], [1024, 768], [1080, 800], [1280, 720], [1440, 900], [1920, 1080], [2560, 1300], [667, 331], [844, 390], [1024, 690]];
const syllabus = ['#week-2', '#day-8', '#week-2 .words', '#week-3', '#day-13', '#day-18', '#week-4', '#day-24'];
const questions = [1, 2, 3, 4].map((n) => `#questions .fold:nth-child(${n})`);
const jobs = [
  () => loop(1440, 900), () => loop(390, 844), plain, calm, bar, forms,
  ...[[375, 548], [390, 844], [667, 331], [844, 390], [1024, 690], [1280, 600]].map(([w, h]) => () => pinned(w, h)),
  () => journey(844, 390), () => journey(1024, 690), // a phone and a tablet on their side
  ...[[390, 844], [768, 1024], [844, 390], [1440, 900]].map(([w, h]) => () => examples(w, h)),
  () => typing(390, 844), () => typing(1440, 900),
  ...[[360, 740], [375, 812], [390, 844], [393, 852], [412, 915], [430, 932], [768, 1024], [1024, 768], [1280, 720], [1280, 800], [1366, 768], [1440, 900], [1536, 864], [1920, 1080], [2560, 1440], [1366, 657], [1536, 730]].map(([w, h]) => () => fits(w, h)), // the last two: laptops whose browser shows all its bars
  ...[[360, 740], [390, 844], [768, 1024], [1280, 720], [1366, 657], [1366, 768], [1440, 900], [1920, 1080]].map(([w, h]) => () => stage(w, h)),
  ...[[390, 844], [1366, 768], [1440, 900]].flatMap(([w, h]) => [() => films(w, h, [1, 2, 3, 4]), () => films(w, h, [5, 6, 7, 8])]),
  () => flight(390, 844), () => flight(1440, 900),
  ...[[360, 740], [390, 844], [430, 932], [768, 1024], [844, 390], [1366, 768], [1440, 900]].map(([w, h]) => () => weeks(w, h)),
  ...[[320, 640], [360, 740], [390, 844], [640, 900], [768, 1024], [1024, 768], [1280, 720], [1366, 657], [1366, 768], [1440, 900], [1920, 1080]].map(([w, h]) => () => leaves(w, h)),
  ...[[360, 740], [390, 844], [1366, 657], [1366, 768], [1440, 900]].flatMap(([w, h]) => [() => flows(w, h, 0), () => flows(w, h, 1)]),
  ...[[320, 640], [360, 740], [390, 844], [430, 932], [844, 390], [768, 1024], [834, 1194], [1024, 690], [1080, 1920], [1280, 575], [1280, 720], [1366, 600], [1366, 657], [1366, 768], [1440, 900], [1536, 730], [1920, 1080]].map(([w, h]) => () => street(w, h)), () => streetWalk(390, 844), () => streetWalk(1366, 768),
  ...[[360, 740], [390, 844], [430, 932], [768, 1024], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]].map(([w, h]) => () => landing(w, h)), turning,
  ...[[390, 844], [1440, 900]].flatMap(([w, h]) => [
    () => alive(w, h, parts.slice(0, 4)), () => alive(w, h, parts.slice(4, 8)), () => alive(w, h, parts.slice(8)),
    () => hero(w, h), () => projects(w, h), () => journey(w, h), () => help(w, h), () => stops(w, h), () => calendar(w, h), () => moving(w, h), () => folds(w, h, syllabus), () => folds(w, h, questions),
  ]),
  ...pages.flatMap((p) => [() => menu(p), () => reading(p, 1440, 900), () => reading(p, 390, 844)]),
  ...sizes.flatMap(([w, h]) => pages.map((p) => () => layout(p, w, h))),
];
const only = process.argv[2]; // npm test hero: only the parts with this word in their name
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) { const job = jobs.shift(); if (only && !`${job.name} ${job}`.includes(only)) continue; try { await job(); } catch (e) { problems.push(`${job.name || job}: ${String(e.message).split('\n').slice(0, 3).join(' ')}`); } } }));
await browser.close();

if (problems.length) {
  console.log(`${problems.length} problems in ${checks} checks:`);
  problems.forEach((p) => console.log(' - ' + p));
  process.exit(1);
}
console.log(`All ${checks} checks passed.`);
