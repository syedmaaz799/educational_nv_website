/**
 * Opens the finished site in a real browser and uses it like a visitor.
 * Run it with:  npm run build && npm test
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (!existsSync(dist + 'index.html')) { console.error('Build the site first:  npm run build'); process.exit(1); }
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); }
catch { console.error('This needs Playwright. Run:\n  npm install --no-save playwright\n  npx playwright install chromium'); process.exit(1); }

const problems = [];
let checks = 0;
const ok = (where, what, good) => { checks++; if (!good) problems.push(`${where}: ${what}`); };
const url = (name) => pathToFileURL(dist + name).href;
const browser = await chromium.launch();

async function open(name, width, height, more = {}) {
  const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: width < 1000, isMobile: width < 1000, ...more })).newPage();
  page.setDefaultTimeout(9000);
  page.on('pageerror', (e) => problems.push(`${name} ${width}: script error, ${e.message}`));
  await page.goto(url(name));
  return page;
}
const text = (page, selector) => page.locator(selector).first().innerText();

/** The exercises. Each one works in its own tab, so they can be tested at the same time. */
const exercises = {
  async map(page, at) {
    await page.check('input[name=day][value="18"]');
    ok(at, 'the map shows Day 18', (await text(page, '.day h2')).includes('part 2') && (await text(page, '[data-status]')).includes('project 4'));
    await page.click('[data-next]');
    ok(at, '"Next day" goes to Day 19', (await text(page, '.day-n')).includes('19'));
  },
  async automation(page, at) {
    await page.fill('#auto-name', 'Ayesha');
    await page.click('text=Run the automation');
    await page.waitForFunction(() => document.querySelector('[data-auto] [data-result]').textContent.includes('Ayesha'));
    ok(at, 'the automation greets by name', true);
  },
  async agent(page, at) {
    for (const [id, tool] of [['news', 'search'], ['order', 'sheet'], ['ready', 'email']]) {
      await page.check(`input[name=job][value=${id}]`);
      await page.click('text=Run the agent');
      await page.waitForFunction(() => document.querySelector('[data-agent] [data-result]').textContent.length > 10);
      ok(at, `the agent picks ${tool}`, await page.locator(`[data-tool=${tool}].used`).count() === 1 && await page.locator('[data-tool].used').count() === 1);
    }
  },
  async mistake(page, at) {
    await page.click('[data-line="0"]');
    ok(at, 'a true line is marked as right', (await text(page, '[data-says]')).includes('This line is right'));
    await page.click('[data-line="2"]');
    ok(at, 'the false line is found', (await text(page, '[data-says]')).includes('hallucination'));
  },
  async prompt(page, at) {
    for (const part of ['role', 'context', 'task', 'format', 'limits']) await page.click(`[data-part=${part}]`);
    ok(at, 'all five prompt parts are on', await page.locator('[data-part][aria-pressed=true]').count() === 5);
  },
  async lead(page, at) {
    for (const [name, label, calls] of [['rina', 'Hot lead', 5], ['daniel', 'Warm lead', 4], ['mia', 'Cold lead', 4]]) {
      await page.check(`input[name=lead][value=${name}]`);
      await page.click('text=Send this message');
      await page.waitForFunction((l) => document.querySelector('[data-lead] [data-status]').textContent.startsWith(l), label, { timeout: 15000 });
      ok(at, `${name} is a ${label}`, await page.locator('[data-lead] .node.on').count() === calls);
    }
  },
  async book(page, at) {
    for (let i = 0; i < 4; i++) {
      await page.check(`input[name=ask][value="${i}"]`);
      await page.waitForFunction(() => document.querySelector('[data-book] [data-good]').textContent.length > 10);
      ok(at, `handbook question ${i + 1}`, await page.locator('[data-section].hit').count() === (i === 3 ? 0 : 1));
    }
  },
  async projects(page, at) {
    for (let i = 1; i <= 8; i++) {
      const row = page.locator(`[aria-controls=project-${i}]`);
      if ((await row.getAttribute('aria-expanded')) !== 'true') await row.click();
      ok(at, `project ${i} opens`, await page.locator(`#project-${i}`).isVisible() && await page.locator('.panel.open').count() === 1);
    }
  },
};
async function tryOut(names, width, height, more = {}) {
  const page = await open('index.html', width, height, more);
  for (const name of names) await exercises[name](page, `${name}, ${width} wide${more.reducedMotion ? ', reduced motion' : ''}`);
  if (names.length === Object.keys(exercises).length) {
    ok('joining', 'knows what was tried', /Days 4, 7, 14, 15, 17, 18, 19 and 21/.test(await text(page, '[data-tried]')));
  }
  await page.context().close();
}

/** Things that must be true at every size. */
async function layout(name, width, height) {
  const page = await open(name, width, height);
  const at = `${name} ${width}`;
  const seen = await page.evaluate(() => {
    const wide = document.documentElement.clientWidth;
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
    const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    return {
      sideways: document.documentElement.scrollWidth - wide,
      outside: [...document.querySelectorAll('body *')].filter((e) => shown(e) && !e.closest('svg, .vh, dialog, .skip') && e.getBoundingClientRect().right > wide + 1).map((e) => e.className || e.tagName).slice(0, 3),
      cut: [...document.querySelectorAll('p, h1, h2, h3, h4, li, dd, dt, td, th, a, button, label, span')].filter((e) => shown(e) && !e.closest('.vh, svg') && !e.classList.contains('vh') && e.clientWidth > 1 && getComputedStyle(e).overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim().slice(0, 40)).slice(0, 3),
      broken: [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)).filter((id) => !ids.includes(id)),
      twice: ids.filter((id, i) => ids.indexOf(id) !== i),
      odd: (document.body.innerText.match(/undefined|\bnull\b|NaN|\[object/g) || []),
      h1: document.querySelectorAll('h1').length,
      ...(() => {
        // With every day and project open: text that leaves its column, and words that are split at a hyphen.
        document.querySelectorAll('details').forEach((d) => { d.open = true; });
        const panels = [...document.querySelectorAll('.panel')];
        const left = new Set();
        const split = new Set();
        const look = (root) => {
          const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          for (let t = walk.nextNode(); t; t = walk.nextNode()) {
            const e = t.parentElement;
            if (!t.data.trim() || e.closest('.vh, .long, .skip, dialog, script, style') || (e.clientWidth === 1 && getComputedStyle(e).overflow === 'hidden') || !e.checkVisibility({ visibilityProperty: true })) continue;
            const r = document.createRange();
            for (const found of t.data.matchAll(/to be announced|[\p{L}\d]+(?:-[\p{L}\d]+)+/giu)) {
              r.setStart(t, found.index);
              r.setEnd(t, found.index + found[0].length);
              if (new Set([...r.getClientRects()].filter((c) => c.width > 1).map((c) => Math.round(c.top))).size > 1) split.add(found[0]);
            }
            const column = e.closest('.panel > *, .wrap');
            if (!column) continue;
            const style = getComputedStyle(column);
            const box = column.getBoundingClientRect();
            r.selectNodeContents(t);
            if ([...r.getClientRects()].some((c) => c.width > 1 && (c.right > box.right - parseFloat(style.paddingRight) + 2 || c.left < box.left + parseFloat(style.paddingLeft) - 2))) left.add(t.data.trim().slice(0, 30));
          }
        };
        look(document.body);
        for (const panel of panels) {
          panels.forEach((p) => p.classList.toggle('open', p === panel));
          look(panel);
        }
        panels.forEach((p, i) => p.classList.toggle('open', i === 0));
        return { left: [...left].slice(0, 4), split: [...split].slice(0, 4) };
      })(),
      wrapped: [...document.querySelectorAll('.btn, .tab, .menu-open, .nv')].filter((e) => shown(e) && !e.closest('dialog')).filter((e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].filter((c) => c.width > 1).map((c) => Math.round(c.top / 6))).size > 1; }).map((e) => e.textContent.trim()).slice(0, 5),
      crossing: (() => {
        // The middle part of every line of text, compared with every other line of text.
        const lines = [];
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let t = walk.nextNode(); t; t = walk.nextNode()) {
          const e = t.parentElement;
          if (!t.data.trim() || e.closest('.vh, .skip, .top, dialog, script, style, svg') || (e.clientWidth === 1 && getComputedStyle(e).overflow === 'hidden') || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
          const half = parseFloat(getComputedStyle(e).fontSize) * 0.34;
          const r = document.createRange();
          r.selectNodeContents(t);
          for (const c of r.getClientRects()) if (c.width > 2) lines.push({ e, l: c.left, r: c.right, t: (c.top + c.bottom) / 2 - half, b: (c.top + c.bottom) / 2 + half, s: t.data.trim().slice(0, 24) });
        }
        lines.sort((a, b) => a.t - b.t);
        const found = [];
        lines.forEach((a, i) => {
          for (let j = i + 1; j < lines.length && lines[j].t < a.b - 3; j++) {
            const b = lines[j];
            if (a.e !== b.e && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 3) found.push(`"${a.s}" and "${b.s}"`);
          }
        });
        return found.slice(0, 4);
      })(),
      small: [...document.querySelectorAll('a, button, input, summary')].filter((e) => shown(e) && !e.closest('p, dd, .vh, .skip') && e.getBoundingClientRect().height < 24).map((e) => e.textContent.trim().slice(0, 30)).slice(0, 5),
    };
  });
  ok(at, 'no sideways scrolling', seen.sideways <= 0);
  ok(at, `nothing outside the screen: ${seen.outside}`, !seen.outside.length);
  ok(at, `no text is cut off: ${seen.cut}`, !seen.cut.length);
  ok(at, `links on the page work: ${seen.broken}`, !seen.broken.length);
  ok(at, `every id is used once: ${seen.twice}`, !seen.twice.length);
  ok(at, `no code words in the text: ${seen.odd}`, !seen.odd.length);
  ok(at, 'one main heading', seen.h1 === 1);
  ok(at, `button and tab words stay on one line: ${seen.wrapped}`, !seen.wrapped.length);
  ok(at, `no text runs into other text: ${seen.crossing}`, !seen.crossing.length);
  ok(at, `buttons are big enough: ${seen.small}`, !seen.small.length);
  ok(at, `text stays in its column: ${seen.left}`, !seen.left.length);
  ok(at, `words are not split: ${seen.split}`, !seen.split.length);
  await page.context().close();
}

/** On a phone, the answer to a tap must be on the screen and not below it. Each control is tapped a little below the middle of the screen. */
const taps = {
  map: ['.dot:has([value="14"])', '.day [data-make]'],
  automation: ['[data-auto] .btn', '[data-auto] [data-result]'],
  agent: ['[data-agent] .btn', '[data-agent] [data-result]'],
  mistake: ['[data-line="2"]', '[data-says]'],
  prompt: ['[data-part="limits"]', '[data-prompt] [data-note]'],
  lead: ['[data-lead] .btn', '[data-lead] .stop:last-child [data-out]'],
  book: ['.asks label:has([value="2"])', '[data-book] [data-good]'],
};
async function answersInView(names) {
  const page = await open('index.html', 375, 553); // an iPhone SE with the bars of the browser showing
  for (const name of names) {
    const [control, answer] = taps[name];
    const before = await page.evaluate((a) => document.querySelector(a).textContent.trim(), answer);
    const [x, y] = await page.evaluate((c) => {
      const e = document.querySelector(c);
      const place = e.getBoundingClientRect();
      scrollTo(0, scrollY + place.top + place.height / 2 - innerHeight * 0.6);
      const r = e.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    }, control);
    await page.touchscreen.tap(x, y);
    // Wait until the answer is there, and the page has then stood still for a moment. (The page starts to move just after the answer appears.)
    await page.waitForFunction(([a, old]) => {
      const now = document.querySelector(a).textContent.trim();
      if (window.lastY !== scrollY || window.lastText !== now) { window.lastY = scrollY; window.lastText = now; window.since = performance.now(); }
      return now && now !== old && performance.now() - window.since > 600;
    }, [answer, before], { timeout: 15000 });
    const [top, bottom] = await page.evaluate((a) => { const r = document.querySelector(a).getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; }, answer);
    ok(`phone, ${name}`, `the answer is on the screen (from ${top} to ${bottom} of 553)`, top >= 60 && bottom <= 555);
  }
  await page.context().close();
}
/** Nothing jumps: the buttons of the map stay under the finger, and the page below an exercise stays where it is. */
async function standsStill(width, height) {
  const page = await open('index.html', width, height, { reducedMotion: 'reduce' });
  const moved = await page.evaluate(async () => {
    const nap = (ms) => new Promise((done) => setTimeout(done, ms));
    const press = (selector) => document.querySelector(selector).click();
    const track = async (selector, steps, ms) => {
      const place = () => document.querySelector(selector).getBoundingClientRect().top + scrollY;
      const seen = [place()];
      for (const step of steps) { step(); await nap(ms); seen.push(place()); }
      return Math.round(Math.max(...seen) - Math.min(...seen));
    };
    const days = Array.from({ length: 24 }, (_, i) => () => press(`input[name=day][value="${i + 1}"]`));
    return {
      'the "Next day" button': await track('[data-next]', days, 5),
      'the part below the map': await track('#agents', days, 5),
      'the text below the agent': await track('#agents .after', ['order', 'ready', 'news'].map((job) => () => { press(`input[value=${job}]`); press('[data-agent] .btn'); }), 60),
      'the part below "Spot the mistake"': await track('#week-1 .rest', [0, 1, 2].map((i) => () => press(`[data-line="${i}"]`)), 60),
      'the part below "Follow one message"': await track('#week-3 .rest', ['rina', 'daniel', 'mia'].map((name) => () => { press(`input[value=${name}]`); press('[data-lead] .btn'); }), 60),
      'the part below the handbook': await track('#week-4 .rest', [0, 1, 2, 3].map((i) => () => press(`input[name=ask][value="${i}"]`)), 60),
    };
  });
  for (const [what, by] of Object.entries(moved)) ok(`standing still at ${width}`, `${what} moves by ${by}px`, by <= 1);
  await page.context().close();
}
/** The logo, the Back button, and a visitor who scrolls while an example is running. */
async function moving() {
  const page = await open('index.html', 390, 664);
  const press = (selector) => page.evaluate((s) => document.querySelector(s).click(), selector);
  const y = () => page.evaluate(() => Math.round(scrollY));
  await press('.foot a[href="#week-3"]');
  await page.waitForTimeout(1200);
  await page.evaluate(() => scrollBy({ top: 700, behavior: 'instant' }));
  const reading = await y();
  await press('.foot a[href="#join"]');
  await page.waitForTimeout(1200);
  await page.goBack();
  await page.waitForTimeout(400);
  ok('Back button', `returns to the same line (${await y()}, was ${reading})`, Math.abs(await y() - reading) < 3);
  await press('.top .brand');
  await page.waitForTimeout(1200);
  ok('logo', 'goes to the top of the page', await y() === 0);

  await press('[data-lead] .btn');
  await page.evaluate(() => { dispatchEvent(new Event('touchstart')); scrollTo({ top: 500, behavior: 'instant' }); });
  await page.waitForFunction(() => document.querySelector('[data-lead] [data-status]').textContent, null, { timeout: 15000 });
  ok('a running example', 'does not move the page when the visitor scrolls away', await y() === 500);
  await page.context().close();
}
/** Turning the phone: the lines that were drawn move with the steps they connect. */
async function turning() {
  const page = await open('index.html', 390, 844, { reducedMotion: 'reduce' });
  for (const lab of ['[data-auto]', '[data-agent]', '[data-lead]']) await page.evaluate((s) => document.querySelector(`${s} .btn`).click(), lab);
  await page.waitForTimeout(300);
  for (const [width, height] of [[844, 390], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    const off = await page.evaluate(() => ['[data-auto]', '[data-agent]', '[data-lead]'].map((s) => {
      const line = [...document.querySelectorAll(`${s} .trace path`)].pop();
      const dot = [...document.querySelectorAll(`${s} .node.on`)].pop();
      if (!line || !dot) return 999;
      const end = line.getPointAtLength(line.getTotalLength()).matrixTransform(line.getScreenCTM());
      const r = dot.getBoundingClientRect();
      return Math.round(Math.hypot(end.x - r.left - r.width / 2, end.y - r.top - r.height / 2));
    }));
    ok(`turned to ${width} wide`, `the drawn lines end at the last step (off by ${off} px)`, off.every((d) => d <= 2));
  }
  await page.context().close();
}
/** A visitor who has made the text in their browser twice as large never has to scroll sideways. */
async function largeText() {
  const large = await chromium.launch({ args: ['--blink-settings=defaultFontSize=32'] });
  for (const [name, width] of [['index.html', 390], ['plan.html', 390], ['index.html', 1440], ['plan.html', 1440]]) {
    const page = await (await large.newContext({ viewport: { width, height: 844 }, isMobile: width < 1000, hasTouch: width < 1000, reducedMotion: 'reduce' })).newPage();
    await page.goto(url(name));
    await page.waitForTimeout(200);
    ok(`${name} ${width}`, 'uses the text size of the browser', await page.evaluate(() => getComputedStyle(document.documentElement).fontSize) === '32px');
    const side = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(`${name} ${width} with double-size text`, `does not scroll sideways (${side} px too wide)`, side <= 0);
    await page.context().close();
  }
  await large.close();
}
/** The project drawings stay readable, and no project title ends with one short, lonely word. */
async function drawings() {
  const page = await open('index.html', 1440, 900, { reducedMotion: 'reduce' });
  for (const width of [320, 390, 600, 768, 1000, 1100, 1180, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(200);
    const { small, lonely } = await page.evaluate(() => {
      const small = [], lonely = [];
      for (const button of document.querySelectorAll('#projects .row button')) {
        if (button.getAttribute('aria-expanded') !== 'true') button.click();
        const picture = document.getElementById(button.getAttribute('aria-controls')).querySelector('.pic');
        for (const t of picture.querySelectorAll('svg text')) {
          const size = parseFloat(getComputedStyle(t).fontSize) * (t.getScreenCTM()?.a ?? 1);
          if (t.getClientRects().length && size < 14) small.push(`${t.textContent} ${size.toFixed(1)}px`);
        }
        const title = button.querySelector('.t');
        const range = document.createRange();
        const words = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
        const lines = {};
        while (words.nextNode()) for (let i = 0; i < words.currentNode.length; i++) {
          range.setStart(words.currentNode, i); range.setEnd(words.currentNode, i + 1);
          const y = Math.round(range.getBoundingClientRect().top / 12);
          lines[y] = (lines[y] ?? '') + words.currentNode.data[i];
        }
        const last = Object.keys(lines).length > 1 ? Object.values(lines).pop().trim() : 'one line is fine';
        if (/^\S{1,6}$/.test(last)) lonely.push(`${title.textContent} (${last})`);
      }
      return { small, lonely };
    });
    ok(`drawings at ${width}`, `every letter is at least 14px (${small.join(', ')})`, !small.length);
    ok(`project titles at ${width}`, `no lonely last word (${lonely.join(', ')})`, !lonely.length);
  }
  await page.context().close();
}
async function menu() {
  const phone = await open('index.html', 390, 844);
  await phone.click('.menu-open');
  ok('phone menu', 'opens', await phone.locator('dialog.menu').isVisible());
  await phone.locator('dialog.menu a', { hasText: 'Week 3' }).click();
  await phone.waitForTimeout(1200);
  const top = await phone.evaluate(() => Math.round(document.getElementById('week-3').getBoundingClientRect().top));
  ok('phone menu', `goes to Week 3 and closes (stopped at ${top})`, !(await phone.locator('dialog.menu').isVisible()) && Math.abs(top - 60) < 12);
  await phone.context().close();
}
async function links() {
  const desk = await open('index.html', 1366, 768);
  await desk.check('input[name=day][value="21"]');
  await desk.click('[data-open]');
  await desk.waitForTimeout(1200);
  const top = await desk.evaluate(() => Math.round(document.getElementById('day-21').getBoundingClientRect().top));
  ok('day link', `opens Day 21 in view (stopped at ${top})`, await desk.locator('#day-21 .full').isVisible() && top > 60 && top < 140);
  ok('top bar', 'marks Week 4', await desk.locator('.top .tab[aria-current]').innerText() === 'Week 4');
  await desk.context().close();
}
async function plain() {
  const page = await open('index.html', 390, 844, { javaScriptEnabled: false });
  ok('without scripts', 'all projects can be read', await page.locator('#project-8').isVisible());
  ok('without scripts', 'days still open', await page.locator('#day-5 summary').isVisible());
  await page.context().close();
}

/** Links between files must point to files that exist. */
for (const name of ['index.html', 'plan.html']) {
  const html = readFileSync(dist + name, 'utf8');
  for (const [, link] of html.matchAll(/(?:href|src)="\.\/([^"#]+)/g)) ok(name, `file ${link} exists`, existsSync(dist + link));
}

const all = Object.keys(exercises);
const jobs = [
  () => tryOut(all, 390, 844, { reducedMotion: 'reduce' }),
  ...[[1366, 768], [390, 844]].flatMap(([w, h]) => [['map', 'automation', 'mistake', 'prompt'], ['agent'], ['lead'], ['book', 'projects']].map((names) => () => tryOut(names, w, h))),
  ...[[320, 640], [360, 740], [390, 844], [600, 900], [700, 900], [768, 1024], [1000, 700], [1024, 768], [1180, 820], [1280, 800], [1440, 900], [1920, 1080]].map(([w, h]) => () => layout('index.html', w, h)),
  ...[[320, 640], [768, 1024], [1024, 768], [1440, 900]].map(([w, h]) => () => layout('plan.html', w, h)),
  () => answersInView(['map', 'agent', 'mistake', 'prompt']),
  () => answersInView(['lead', 'book', 'automation']),
  ...[[320, 640], [375, 667], [390, 844], [768, 1024], [1024, 768], [1366, 650], [1440, 900]].map(([w, h]) => () => standsStill(w, h)),
  menu, links, plain, moving, turning, drawings, largeText,
];
// A few at a time, so that a slow computer is not overloaded.
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) await job().catch((e) => problems.push(e.message.split('\n').slice(0, 3).join(' ')));
}));
await browser.close();

if (problems.length) {
  console.error(`${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`All good: ${checks} checks passed.`);
