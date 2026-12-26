/**
 * Opens the finished site in a real browser and uses it like a visitor.
 * Run it with:  npm run build && npm test
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (!existsSync(dist + 'index.html')) { console.error('Build the site first:  npm run build'); process.exit(1); }
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); }
catch { console.error('This needs Playwright. Run:\n  npm install --no-save playwright\n  npx playwright install chromium'); process.exit(1); }

const problems = [];
let checks = 0;
const ok = (where, what, good, more = '') => { checks++; if (!good) problems.push(`${where}: ${what}${more ? ` (${more})` : ''}`); };
const url = (name) => pathToFileURL(dist).href + name;
const pages = ['index.html', 'projects.html', 'syllabus.html', '404.html'];
const browser = await chromium.launch();

async function open(name, width, height, more = {}) {
  const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: width < 1000, isMobile: width < 1000, ...more })).newPage();
  page.setDefaultTimeout(9000);
  page.on('pageerror', (e) => problems.push(`${name} ${width}: script error, ${e.message}`));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(`${name} ${width}: the browser says ${m.text()}`); });
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) problems.push(`${name}: asks another server, ${r.url()}`); });
  await page.goto(url(name));
  return page;
}
const close = (page) => page.context().close();

/** 1. The files: links, private words, facts, weight. */
function files() {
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
    const heavy = Buffer.byteLength(source);
    ok(name, 'is light', heavy < 190_000, `${Math.round(heavy / 1000)} KB`);
  }
  const words = all.replace(/<(style|script)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
  // Things that must never be on the site: internal notes, trainers, unknown details, empty marketing words.
  for (const never of [/brightbrew/i, /to be announced/i, /\bTBA\b/, /trainer/i, /instructor/i, /\bretain\b/i, /\bnode count/i, /\d+ ?(min|minutes|hours|hrs)\b/i, /unlock/i, /supercharge/i, /transform your/i, /fast-paced/i, /cutting-edge/i, /seamless/i, /revolutioni/i, /game.chang/i, /undefined|\bnull\b|NaN|\[object/, /lorem/i, /[→·✓🚀]/u, /@neuralvarsity/i]) {
    ok('words', `${never} is not on the site`, !never.test(words), words.match(never)?.[0]);
  }
  const count = (re, source) => new Set([...source.matchAll(re)].map((m) => m[1])).size;
  ok('facts', '24 days', count(/id="day-(\d+)"/g, html['syllabus.html']) === 24);
  ok('facts', '4 weeks', count(/id="week-(\d+)"/g, html['syllabus.html']) === 4);
  ok('facts', '8 projects', count(/id="project-(\d+)"/g, html['projects.html']) === 8);
  const toDays = [...html['projects.html'].matchAll(/#day-(\d+)"[^>]*>Days? (\d+)/g)];
  ok('links', 'every project links to the first day it names', toDays.length === 8 && toDays.every((m) => m[1] === m[2]), toDays.map((m) => m.slice(1).join(' for ')).join(', '));
  ok('name', 'NeuralVarsity is always in its own letters', !/NeuralVarsity/.test(all.replace(/<head>[\s\S]*?<\/head>/g, '').replace(/<span class="nv"[^>]*>NeuralVarsity<\/span>|(?:alt|aria-label)="[^"]*"|<p class="nv"[^>]*>NeuralVarsity<\/p>|<!--[\s\S]*?-->|<(style|script)[\s\S]*?<\/\1>/g, '')));
  ok('files', 'the PDF is there', statSync(dist + 'neuralvarsity-4-week-plan.pdf').size > 50_000);
  ok('files', 'every logo is used', readdirSync(dist + 'logos').every((f) => all.includes(`logos/${f}`)), readdirSync(dist + 'logos').filter((f) => !all.includes(`logos/${f}`)).join(' '));
}

/** 2. Things that must be true at every size. */
async function layout(name, width, height) {
  const page = await open(name, width, height, { reducedMotion: 'reduce' });
  const at = `${name} ${width}`;
  await page.evaluate(() => { document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); return document.fonts.ready; });
  for (const state of ['closed', 'open']) {
    if (state === 'open') await page.evaluate(() => document.querySelectorAll('.fold:not(.on) button').forEach((b) => b.click()));
    await page.waitForTimeout(120);
    const seen = await page.evaluate(() => {
      const wide = document.documentElement.clientWidth;
      const shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().width > 1;
      const outside = [];
      const cut = [];
      const split = new Set();
      const over = [];
      for (const e of document.querySelectorAll('body *')) {
        if (!shown(e) || e.closest('.vh, .skip, dialog')) continue;
        const r = e.getBoundingClientRect();
        if (!e.closest('svg') && r.width && (r.right > wide + 1 || r.left < -1)) outside.push(e.className || e.tagName);
      }
      const walk = document.createTreeWalker(document.querySelector('body'), NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let t = walk.nextNode(); t; t = walk.nextNode()) {
        const e = t.parentElement;
        if (!t.data.trim() || !shown(e) || e.closest('.vh, .skip, dialog, script, style')) continue;
        range.selectNodeContents(t);
        // Text that runs out of the closest box that hides what is outside
        const box = e.closest('.win, .paper, .phone, td, .pic, .fold, .card, .wrap');
        if (box && !e.closest('.body[hidden], .fold:not(.on) > .body')) {
          const b = box.getBoundingClientRect();
          for (const r of range.getClientRects()) if (r.width > 1 && (r.right > b.right + 1.5 || r.left < b.left - 1.5)) { cut.push(t.data.trim().slice(0, 40)); break; }
          if (e.closest('.pic')) for (const r of range.getClientRects()) if (r.width > 1 && r.bottom > b.bottom + 2) { cut.push(`below: ${t.data.trim().slice(0, 40)}`); break; }
        }
        if (!e.closest('.pic')) for (const found of t.data.matchAll(/[\p{L}\d]+(?:-[\p{L}\d]+)+/gu)) {
          range.setStart(t, found.index); range.setEnd(t, found.index + found[0].length);
          if (new Set([...range.getClientRects()].filter((c) => c.width > 1).map((c) => Math.round(c.top))).size > 1) split.add(found[0]);
        }
      }
      // The two labels of a picture must not lie on something else
      for (const say of document.querySelectorAll('.pic .say')) {
        if (!shown(say)) continue;
        const a = say.getBoundingClientRect();
        for (const w of say.parentElement.querySelectorAll(':scope > .win, :scope > .paper, :scope > .phone')) {
          if (!shown(w)) continue;
          const b = w.getBoundingClientRect();
          if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) over.push(say.textContent);
        }
      }
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
      const small = [...document.querySelectorAll('a, button')].filter((e) => shown(e) && !e.closest('.skip, p, dd')).filter((e) => e.getBoundingClientRect().height < 40).map((e) => e.textContent.trim());
      return {
        sideways: document.documentElement.scrollWidth - wide, outside: outside.slice(0, 3), cut: cut.slice(0, 4), split: [...split], over, small,
        twice: ids.filter((id, i) => ids.indexOf(id) !== i),
        broken: [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src.split('/').pop()),
        tiny: [...document.querySelectorAll('body *')].filter((e) => shown(e) && !e.closest('.pic, .vh, .skip') && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15.9).map((e) => e.textContent.trim().slice(0, 30)),
      };
    });
    ok(at, `${state}: no sideways scrolling`, seen.sideways <= 0, seen.sideways);
    ok(at, `${state}: nothing outside the screen`, !seen.outside.length, seen.outside.join(', '));
    ok(at, `${state}: no text is cut`, !seen.cut.length, seen.cut.join(' | '));
    ok(at, `${state}: no word is split at its hyphen`, !seen.split.length, seen.split.join(', '));
    ok(at, `${state}: labels lie on nothing`, !seen.over.length, seen.over.join(', '));
    ok(at, `${state}: links and buttons are easy to tap`, !seen.small.length, seen.small.join(', '));
    ok(at, `${state}: every id is used once`, !seen.twice.length, seen.twice.join(', '));
    ok(at, `${state}: every image loads`, !seen.broken.length, seen.broken.join(', '));
    ok(at, `${state}: no tiny text outside the pictures`, !seen.tiny.length, seen.tiny.join(', '));
  }
  await close(page);
}

/** 3. Titles that open. After a tap the title stays where it is, and the answer is on the screen. */
async function folds(name, width, height) {
  const page = await open(name, width, height);
  const at = `${name} ${width}, titles that open`;
  const buttons = page.locator('[data-folds] .fold > h3 > button');
  const n = await buttons.count();
  for (let i = 0; i < n; i += name === 'syllabus.html' ? 5 : 1) {
    const b = buttons.nth(i);
    if ((await b.getAttribute('aria-expanded')) === 'true') continue;
    await b.evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - innerHeight * 0.45));
    await page.waitForTimeout(60);
    const before = await b.evaluate((e) => e.getBoundingClientRect().top);
    await b.click();
    await page.waitForTimeout(150);
    ok(at, `${i} says that it is open`, (await b.getAttribute('aria-expanded')) === 'true');
    await page.waitForTimeout(1150);
    const now = await b.evaluate((e) => {
      const body = document.getElementById(e.getAttribute('aria-controls')).getBoundingClientRect();
      const bar = [...document.querySelectorAll('.top, [data-tabs]')].reduce((s, x) => s + x.offsetHeight, 0);
      return { top: e.getBoundingClientRect().top, bar, bodyTop: body.top, body: body.height };
    });
    ok(at, `${i} is still on the screen`, now.top >= now.bar - 2 && now.top < height, `${Math.round(before)} to ${Math.round(now.top)}`);
    ok(at, `${i} shows its text`, now.body > 20 && now.bodyTop < height - 20);
  }
  if (n) {
    const last = buttons.nth(n - 1);
    if ((await last.getAttribute('aria-expanded')) === 'false') { await last.click(); await page.waitForTimeout(450); }
    await last.click();
    await page.waitForTimeout(450);
    ok(at, 'the last one closes again', (await last.getAttribute('aria-expanded')) === 'false' && await last.evaluate((e) => document.getElementById(e.getAttribute('aria-controls')).getBoundingClientRect().height < 1));
    await last.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(450);
    ok(at, 'the keyboard opens it', (await last.getAttribute('aria-expanded')) === 'true');
  }
  await close(page);
}

/** 4. "What you will build": on a wide screen one picture shows; on a phone the picture opens under its title. */
async function build(width, height) {
  const page = await open('index.html', width, height);
  const at = `projects on the home page, ${width}`;
  const shown = () => page.evaluate(() => [...document.querySelectorAll('#build .show')].map((s) => Number(s.checkVisibility({ visibilityProperty: true }) && s.getBoundingClientRect().height > 100)).join(''));
  await page.locator('#build').scrollIntoViewIfNeeded();
  ok(at, 'starts with the first picture', (await shown()) === '100', await shown());
  for (const i of [1, 2, 0]) {
    const b = page.locator('#build .fold button').nth(i);
    if (width < 1080 && i === 0) break;
    await b.click();
    await page.waitForTimeout(1200);
    const want = width < 1080 ? ['110', '111'][i - 1] : ['100', '010', '001'][i];
    ok(at, `shows picture ${i + 1}`, (await shown()) === want, await shown());
    ok(at, `title ${i + 1} stays on the screen`, await b.evaluate((e) => { const t = e.getBoundingClientRect().top; return t > 50 && t < innerHeight - 40; }));
  }
  if (width >= 1080) {
    const b = page.locator('#build .fold button').nth(0);
    await b.click();
    await page.waitForTimeout(450);
    ok(at, 'the picture stays when its title is closed', (await shown()) === '100', await shown());
  }
  await close(page);
}

/** 5. Links, the phone menu and the Back button. */
async function moving() {
  const page = await open('index.html', 1440, 900);
  await page.locator('nav >> text=How to join').first().click();
  await page.waitForTimeout(1100);
  ok('links', '"How to join" goes to its section', await page.evaluate(() => Math.abs(document.getElementById('join').getBoundingClientRect().top - 75) < 6), String(await page.evaluate(() => document.getElementById('join').getBoundingClientRect().top)));
  await page.goBack();
  await page.waitForTimeout(300);
  ok('links', 'Back returns to the same line', await page.evaluate(() => scrollY < 5));
  await page.locator('text=See an example: Day 14').click();
  await page.waitForURL(/syllabus\.html#day-14/);
  await page.waitForTimeout(1200);
  ok('links', 'Day 14 opens from its link', await page.evaluate(() => { const d = document.getElementById('day-14'); const t = d.getBoundingClientRect().top; return d.classList.contains('on') && t > 120 && t < 200; }));
  ok('links', 'the tab of week 3 is marked', (await page.locator('[data-tabs] [aria-current]').innerText()) === 'Week 3');
  await page.locator('[data-tabs] >> text=Week 2').click();
  await page.waitForTimeout(1100);
  ok('links', 'the week tab goes to its week', (await page.locator('[data-tabs] [aria-current]').innerText()) === 'Week 2');
  await page.locator('[data-open-all]').click();
  await page.waitForTimeout(200);
  ok('links', '"Open all days" opens everything', await page.evaluate(() => document.querySelectorAll('.day.on').length === 24) && (await page.locator('[data-open-all]').innerText()) === 'Close all days');
  await close(page);

  for (const name of pages) {
    const phone = await open(name, 390, 844);
    await phone.click('.menu-open');
    await phone.waitForTimeout(260);
    ok(`${name} menu`, 'opens', await phone.locator('dialog.menu').isVisible());
    await phone.keyboard.press('Escape');
    ok(`${name} menu`, 'closes with Escape', !(await phone.locator('dialog.menu').isVisible()));
    await phone.click('.menu-open');
    await phone.click('dialog.menu >> text=Close');
    ok(`${name} menu`, 'closes with its button', !(await phone.locator('dialog.menu').isVisible()));
    await phone.click('.menu-open');
    await phone.click('dialog.menu >> text=How to join');
    await phone.waitForTimeout(1300);
    ok(`${name} menu`, '"How to join" works', await phone.evaluate(() => { const j = document.getElementById('join'); return j && Math.abs(j.getBoundingClientRect().top - 61) < 6 && !document.querySelector('dialog[open]'); }));
    await close(phone);
  }
}

/** 6. Without JavaScript, everything can be read. */
async function plain() {
  for (const [width, height] of [[390, 844], [1440, 900]]) for (const name of pages) {
    const page = await open(name, width, height, { javaScriptEnabled: false });
    const boxes = await page.locator('.fold > .body, #build .show').all();
    let hidden = 0;
    for (const box of boxes) { const b = await box.boundingBox(); if (!b || b.height < 15) hidden++; }
    ok(`${name} ${width}, no JavaScript`, 'everything is open', hidden === 0, `${hidden} closed`);
    await close(page);
  }
}

/** 7. Colours that can be read, and headings in order. */
async function reading(name) {
  const page = await open(name, 1440, 900, { reducedMotion: 'reduce' });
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
      if (!t.data.trim() || !e.checkVisibility({ visibilityProperty: true }) || e.closest('script, style, svg, .skip, .vh, dialog')) continue;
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
  const nameless = await page.evaluate(() => [...document.querySelectorAll('a, button')].filter((e) => !(e.getAttribute('aria-label') || e.textContent.trim())).length + [...document.images].filter((i) => !i.hasAttribute('alt')).length);
  ok(name, 'every link, button and image has a name', nameless === 0, nameless);
  await close(page);
}

/** 8. Calm: nothing moves for visitors who asked for less motion, and nothing jumps while the page loads. */
async function calm() {
  const still = await open('index.html', 1440, 900, { reducedMotion: 'reduce' });
  await still.waitForTimeout(150);
  ok('less motion', 'nothing moves', await still.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length === 0));
  await still.locator('#build .fold button').nth(1).click();
  await still.waitForTimeout(60);
  ok('less motion', 'a title opens at once', await still.evaluate(() => document.getElementById('build-5').getBoundingClientRect().height > 60));
  await close(still);
  for (const [name, width, height] of [['index.html', 390, 844], ['index.html', 1440, 900], ['syllabus.html', 390, 844], ['projects.html', 1440, 900]]) {
    const page = await open(name, width, height);
    const shift = await page.evaluate(async () => {
      let sum = 0;
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) sum += e.value; })).observe({ type: 'layout-shift', buffered: true });
      const end = document.documentElement.scrollHeight;
      for (let y = 0; y < end; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 25)); }
      await new Promise((r) => setTimeout(r, 200));
      return sum;
    });
    ok(`${name} ${width}`, 'nothing jumps while loading and scrolling', shift < 0.02, shift.toFixed(4));
    await close(page);
  }
}

files();
const sizes = [[320, 640], [360, 740], [390, 844], [430, 932], [600, 960], [768, 1024], [1024, 768], [1080, 800], [1280, 720], [1440, 900], [1920, 1080]];
const jobs = [
  ...pages.flatMap((p) => sizes.map(([w, h]) => () => layout(p, w, h))),
  ...['index.html', 'projects.html', 'syllabus.html'].flatMap((p) => [[390, 844], [1440, 900]].map(([w, h]) => () => folds(p, w, h))),
  () => build(390, 844), () => build(1440, 900), () => build(1100, 760),
  moving, plain, calm, ...pages.map((p) => () => reading(p)),
];
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) { const job = jobs.shift(); try { await job(); } catch (e) { problems.push(String(e.message).split('\n').slice(0, 3).join(' ')); } } }));
await browser.close();

if (problems.length) {
  console.log(`${problems.length} problems in ${checks} checks:`);
  problems.forEach((p) => console.log(' - ' + p));
  process.exit(1);
}
console.log(`All ${checks} checks passed.`);
