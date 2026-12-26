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
    ok(name, 'is light', heavy < 50_000, `${Math.round(heavy / 1000)} KB`);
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
  const toDays = [...site.matchAll(/href="#day-(\d+)"[^>]*>(Days? [^<]+)</g)].map((m) => ({ first: +m[1], days: m[2].match(/\d+/g).map(Number) }));
  ok('links', 'every project links to the first day it names', toDays.length === 8 && toDays.every((p) => p.first === p.days[0]), JSON.stringify(toDays));
  const fromDays = site.split(/id="day-(?=\d+")/).slice(1).map((part) => [parseInt(part), part.match(/href="#project-(\d+)"/)?.[1]]).filter(([, project]) => project);
  ok('links', 'days and projects name each other', fromDays.length > 8 && fromDays.every(([day, project]) => toDays[project - 1].days.includes(day)) && toDays.every((p, i) => p.days.every((day) => fromDays.some(([d, project]) => d === day && +project === i + 1))), JSON.stringify(fromDays));
  ok('name', 'NeuralVarsity is always in its own letters', !/NeuralVarsity/.test(all.replace(/<head>[\s\S]*?<\/head>/g, '').replace(/<span class="nv"[^>]*>NeuralVarsity<\/span>|(?:alt|aria-label)="[^"]*"|<p class="nv"[^>]*>NeuralVarsity<\/p>|<!--[\s\S]*?-->|<(style|script)[\s\S]*?<\/\1>/g, '')));
  ok('files', 'the PDF is there', statSync(dist + 'neuralvarsity-4-week-plan.pdf').size > 50_000);
  ok('files', 'every logo is used', readdirSync(dist + 'logos').every((f) => all.includes(`logos/${f}`)), readdirSync(dist + 'logos').filter((f) => !all.includes(`logos/${f}`)).join(' '));
}

/** 2. Things that must be true at every size. */
async function layout(name, width, height) {
  const page = await open(name, width, height, { reducedMotion: 'reduce' });
  const at = `${name} ${width}`;
  await page.evaluate(() => { document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); return document.fonts.ready; });
  // On a wide screen one project is open at a time, so each of them gets its turn
  const states = ['closed', 'open', ...(name === 'index.html' && width >= 1080 ? [2, 3, 4, 5, 6, 7].map((n) => `project ${n}`) : [])];
  for (const state of states) {
    if (state === 'open') await page.evaluate(() => document.querySelectorAll('.fold:not(.on) button').forEach((b) => b.click()));
    if (state.startsWith('project')) await page.evaluate((n) => { document.querySelector(`#project-${n} > h3 > button`).click(); document.querySelector(`#project-${n} h4 button`).click(); }, state.slice(-1));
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
    ok(at, `${state}: no word is split over two lines`, !seen.split.length, seen.split.join(', '));
    ok(at, `${state}: labels lie on nothing`, !seen.over.length, seen.over.join(', '));
    ok(at, `${state}: links and buttons are easy to tap`, !seen.small.length, seen.small.join(', '));
    ok(at, `${state}: every id is used once`, !seen.twice.length, seen.twice.join(', '));
    ok(at, `${state}: every image loads`, !seen.broken.length, seen.broken.join(', '));
    ok(at, `${state}: no tiny text outside the pictures`, !seen.tiny.length, seen.tiny.join(', '));
  }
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

/** 4. "What you will build": on a wide screen one picture shows; on a phone the picture opens under its title. */
async function build(width, height) {
  const page = await open('index.html', width, height);
  const at = `projects ${width}`;
  const wide = width >= 1080;
  const shown = () => page.evaluate(() => [...document.querySelectorAll('#projects .show')].map((s) => Number(s.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && s.getBoundingClientRect().height > 100)).join(''));
  ok(at, 'starts with the first picture', (await shown()) === '10000000', await shown());
  let want = 1;
  for (const n of [2, 5, 8, 4]) {
    const title = `#project-${n} > h3 > button`;
    await bring(page, title, 0.7);
    await press(page, title);
    await page.waitForTimeout(1000);
    want = wide ? 1 << (8 - n) : (want === 1 ? 128 : want) | 1 << (8 - n);
    ok(at, `shows picture ${n}`, (await shown()) === want.toString(2).padStart(8, '0'), await shown());
    const seen = await page.evaluate((n) => { const t = document.querySelector(`#project-${n} button`).getBoundingClientRect(); const s = document.querySelector(`#project-${n} > .show`).getBoundingClientRect(); return { title: t.top, part: (Math.min(innerHeight, s.bottom) - Math.max(document.querySelector('.top').offsetHeight, s.top)) / s.height }; }, n);
    ok(at, `title ${n} stays on the screen`, seen.title > 50 && seen.title < height - 40, seen.title);
    if (wide) ok(at, `picture ${n} is beside its title`, seen.part > 0.75, seen.part);
  }
  if (wide) {
    await press(page, '#project-4 > h3 > button');
    await page.waitForTimeout(450);
    ok(at, 'the picture stays when its title is closed', (await shown()) === '00010000', await shown());
  }
  await close(page);
}

/** 5. Links, the phone menu and the Back button. */
async function moving(width, height) {
  const at = `links ${width}`;
  const page = await open('index.html', width, height);
  const bar = width < 640 ? 62 : 76;
  const top = (what) => page.locator(what).first().evaluate((e) => Math.round(e.getBoundingClientRect().top));
  const isOpen = (list) => page.evaluate((l) => l.every((id) => document.getElementById(id).classList.contains('on')), list);
  const y = () => page.evaluate(() => Math.round(scrollY));
  const marked = () => page.locator('.top nav [aria-current]').allInnerTexts();
  if (width >= 640) {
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
  await bring(page, '#how a');
  const left = await y();
  await press(page, '#how a');
  await page.waitForTimeout(1000);
  ok(at, 'the link to Day 14 opens its week and the day', await isOpen(['week-3', 'day-14']));
  ok(at, 'Day 14 is at the top of the screen', Math.abs(await top('#day-14') - bar - 18) < 6, await top('#day-14'));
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
  ok(at, 'the link in Day 22 opens project 6', await isOpen(['project-6']) && Math.abs(await top('#project-6 button') - bar - 18) < 6, await top('#project-6 button'));
  ok(at, 'its picture is on the screen', await page.evaluate(() => { const s = document.querySelector('#project-6 > .show'); const r = s.getBoundingClientRect(); return s.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && r.top < innerHeight - 100 && r.bottom > 200; }));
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
    await phone.waitForTimeout(1200);
    ok(`${name} menu`, `"${say}" works`, await phone.evaluate((i) => { const p = document.getElementById(i); return p && Math.abs(p.getBoundingClientRect().top - 61) < 6 && !document.querySelector('dialog[open]'); }, id));
  }
  await close(phone);
}

/** 6. Without JavaScript, everything can be read. */
async function plain() {
  for (const [width, height] of [[390, 844], [1440, 900]]) for (const name of pages) {
    const page = await open(name, width, height, { javaScriptEnabled: false });
    const boxes = await page.locator('.fold > .body, #projects .show').all();
    let hidden = 0;
    for (const box of boxes) { const b = await box.boundingBox(); if (!b || b.height < 15) hidden++; }
    ok(`${name} ${width}, no JavaScript`, 'everything is open', hidden === 0, `${hidden} closed`);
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
  await still.locator('#week-2 > h3 > button').click();
  await still.waitForTimeout(60);
  ok('less motion', 'a title opens at once', await still.evaluate(() => document.getElementById('week-2-days').getBoundingClientRect().height > 300));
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
const projects = ['#project-2', '#project-3', '#project-6', '#project-7', '#project-7 .small'];
const syllabus = ['#week-1', '#day-2', '#week-1 .words', '#week-3', '#day-13', '#day-18', '#week-4', '#day-24'];
const questions = [1, 2, 3, 4, 5].map((n) => `#questions .fold:nth-child(${n})`);
const jobs = [
  () => moving(390, 844), () => moving(1440, 900), () => build(390, 844), () => build(1440, 900), () => build(1100, 760),
  ...[[390, 844], [1440, 900]].flatMap(([w, h]) => [projects, syllabus, questions].map((list) => () => folds(w, h, list))),
  ...pages.flatMap((p) => [() => menu(p), () => reading(p, 1440, 900), () => reading(p, 390, 844)]),
  plain, calm, ...sizes.flatMap(([w, h]) => pages.map((p) => () => layout(p, w, h))),
];
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) { const job = jobs.shift(); try { await job(); } catch (e) { problems.push(String(e.message).split('\n').slice(0, 3).join(' ')); } } }));
await browser.close();

if (problems.length) {
  console.log(`${problems.length} problems in ${checks} checks:`);
  problems.forEach((p) => console.log(' - ' + p));
  process.exit(1);
}
console.log(`All ${checks} checks passed.`);
