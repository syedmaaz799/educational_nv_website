/**
 * Opens the finished site in a real browser and uses it like a visitor.
 * Run it with:  npm run build && npm test
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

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
  const [x, y] = await page.locator(what).first().evaluate((e) => { const r = e.getClientRects()[0]; return [r.left + Math.min(r.width / 2, 60), r.top + r.height / 2]; });
  await page.mouse.click(x, y);
}
/** Scrolls until something is at a part of the screen: 0 is the top, 1 is the bottom. */
const bring = (page, what, part = 0.45) => page.locator(what).first().evaluate((e, p) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * p, behavior: 'instant' }), part);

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
        // In the pictures: everything with letters. The houses in "How to join" are only pictures of pictures.
        faint: [...document.querySelectorAll('.pic *, .set *, .chatw *')].filter((e) => shown(e) && [...e.childNodes].some((n) => n.nodeType === 3 && /[a-z]{2}/i.test(n.data)) && parseFloat(getComputedStyle(e).fontSize) < 9.9).map((e) => `${e.textContent.trim().slice(0, 24)} ${parseFloat(getComputedStyle(e).fontSize).toFixed(1)}px`),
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
const parts = ['.hero', '#who', '#project-1', '#project-4', '#project-7', '#journey', '#how', '#tools', '#syllabus', '#questions', '#join'];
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
    const middle = what === '#journey' ? '#journey .board' : what === '#how' ? '#how .screen' : what === '#tools' ? '#tools .board' : what === '#syllabus' ? '.calendar' : what === '#questions' ? '#questions .half' : what === '#join' ? '#join .sky' : `${what} .film`;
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
        const top = e.getBoundingClientRect().top;
        return [...new Set([...range.getClientRects()].filter((q) => q.width > 4).map((q) => Math.round(q.top - top + q.height / 2)))].map((y, i) => ({ e, y, say: `${e.textContent.trim().slice(0, 30)} (line ${i + 1})`, seen: 0 }));
      });
      const step = 24;
      for (let y = from - innerHeight; y < from + way.offsetHeight; y += step) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 30));
        for (const line of lines) {
          const q = line.e.getBoundingClientRect();
          const at = q.top + line.y > 4 && q.top + line.y < innerHeight - 4 && document.elementFromPoint(q.left + Math.min(20, q.width / 2), q.top + line.y);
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
    const half = await page.locator(`#tools ${group}`).evaluate((e) => [...e.querySelectorAll('li')].map((li) => Number(li.style.getPropertyValue('--q'))).filter((q) => q > 0));
    ok(at, `the tools are sorted when somebody stops at ${group}`, !half.length, half.join(' '));
  }
  const over = await page.evaluate(() => { // the areas for a finger, also while the logos still lie in their pile
    const list = [...document.querySelectorAll('#tools [data-tip]')].map((b) => b.getBoundingClientRect());
    return list.flatMap((a, i) => list.slice(i + 1).filter((b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5)).length;
  });
  ok(at, 'no tool button lies on another one', over === 0, over);
  await close(page);
}

async function help(width, height) {
  const page = await open('index.html', width, height);
  const at = `tools ${width}`;
  const phone = width < 1000;
  for (const name of ['Google Calendar', 'n8n', 'Perplexity']) {
    const tile = page.locator('#tools [data-tip]').filter({ hasText: name }).first();
    await tile.evaluate((e) => { const r = e.getBoundingClientRect(); scrollTo({ top: r.top + scrollY - innerHeight * 0.45, behavior: 'instant' }); });
    await page.waitForTimeout(1300); // the tools go to their places
    const b = await tile.boundingBox();
    if (phone) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height * 0.7); else await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.7);
    await page.waitForTimeout(350);
    const tip = await page.evaluate(() => { const t = document.querySelector('[data-tip-box]'); const r = t.getBoundingClientRect(); return { say: t.textContent, on: t.checkVisibility({ visibilityProperty: true, opacityProperty: true }), inside: r.left >= 0 && r.right <= document.documentElement.clientWidth + 0.5 && r.top >= 0 && r.bottom <= innerHeight }; });
    ok(at, `${name} says what it is for`, tip.on && tip.say.includes(name) && tip.say.length > 30, JSON.stringify(tip));
    ok(at, `the box of ${name} is inside the screen`, tip.inside, JSON.stringify(tip));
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
    for (const [say, id] of [['Projects', 'projects'], ['Syllabus', 'syllabus'], ['How to join', 'join']]) {
      await press(page, `.top nav >> text=${say}`);
      await page.waitForTimeout(1000);
      ok(at, `"${say}" goes to its part`, Math.abs(await top(`#${id}`) - bar) < 5 && page.url().endsWith(`#${id}`), await top(`#${id}`));
      ok(at, `the menu marks ${say}`, (await marked()).join() === (id === 'join' ? '' : say), (await marked()).join());
    }
    await page.goBack();
    await page.waitForTimeout(250);
    ok(at, 'Back returns to the same line', Math.abs(await top('#syllabus') - bar) < 5, await top('#syllabus'));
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
  ok(at, 'the link in Day 22 goes to project 6', Math.abs(await top('#project-6') - bar - 19) < 6, await top('#project-6'));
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
  await still.locator('#week-2 > h3 > button').click();
  await still.waitForTimeout(60);
  ok('less motion', 'a title opens at once', await still.evaluate(() => document.getElementById('week-2-days').getBoundingClientRect().height > 300));
  ok('less motion', 'the calendar shows the week that somebody opens', await still.evaluate(() => document.querySelector('.calendar li.on .big').textContent) === '7');
  await still.locator('.top nav >> text=Projects').click();
  await still.waitForTimeout(60);
  ok('less motion', 'a link arrives at once', await still.evaluate(() => Math.abs(document.getElementById('projects').getBoundingClientRect().top - 75) < 5));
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

files();
const sizes = [[320, 640], [360, 740], [390, 844], [430, 932], [600, 960], [660, 900], [768, 1024], [1024, 768], [1080, 800], [1280, 720], [1440, 900], [1920, 1080], [2560, 1300], [667, 331], [844, 390], [1024, 690]];
const syllabus = ['#week-2', '#day-8', '#week-2 .words', '#week-3', '#day-13', '#day-18', '#week-4', '#day-24'];
const questions = [1, 2, 3, 4].map((n) => `#questions .fold:nth-child(${n})`);
const jobs = [
  () => loop(1440, 900), () => loop(390, 844), plain, calm, bar, forms,
  ...[[375, 548], [390, 844], [667, 331], [844, 390], [1024, 690], [1280, 600]].map(([w, h]) => () => pinned(w, h)),
  () => journey(844, 390), () => journey(1024, 690), // a phone and a tablet on their side
  ...[[390, 844], [768, 1024], [844, 390], [1440, 900]].map(([w, h]) => () => examples(w, h)),
  () => typing(390, 844), () => typing(1440, 900),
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
