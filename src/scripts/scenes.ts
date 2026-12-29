/** Movement that the scroll starts or leads. Each part of the page has its own idea; this file holds them all. */
import { filmAt, isLive, isStopped, onStop } from './film';
import { jump, reduced } from './move';
import { follow, mix, part } from './scroll';

const wide = matchMedia('(min-width: 67.5em)');
const side = matchMedia('(max-width: 67.49em) and (orientation: landscape)'); // a phone or a tablet on its side

/**
 * "You can start from zero": a line crosses out what nobody needs, a marker goes over what you need.
 * The scroll only starts a line. It always draws itself to the end, one after another, also when the visitor stops.
 */
function start0() {
  const lines = [...document.querySelectorAll<HTMLElement>('[data-cross], [data-mark]')];
  let free = 0; // when the pen is free again
  const see = new IntersectionObserver((list) => list.forEach((e) => {
    const el = e.target as HTMLElement;
    if (e.isIntersecting) {
      const wait = Math.max(0, free - performance.now());
      free = performance.now() + wait + 260;
      el.style.setProperty('--wait', `${Math.round(wait)}ms`);
      el.classList.add('drawn');
    } else if (e.boundingClientRect.top > innerHeight / 2) el.classList.remove('drawn'); // it is under the screen again
  }), { rootMargin: '200% 0px -14% 0px' });
  lines.forEach((el) => see.observe(el));
}

/** "From beginner to builder": the scroll goes through 24 days. A new week changes the board and plays its own part of the film. */
function journey() {
  const way = document.querySelector<HTMLElement>('[data-journey]');
  const board = way?.querySelector<HTMLElement>('[data-starts]');
  const film = board && filmAt(board);
  if (!way || !board || !film) return;
  const starts = board.dataset.starts!.split(' ').map(Number);
  const full = board.dataset.full!.split(' ').map(Number);
  const texts = [...way.querySelectorAll<HTMLElement>('.weeks > li')];
  const rail = way.querySelector<HTMLElement>('.rail')!;
  const marks = [...rail.children];
  const reel = way.querySelector<HTMLElement>('.reel ol')!;
  let week = 0;
  let day = 0;

  const play = () => film.go(isStopped() ? full[week - 1] : starts[week - 1]);
  const show = (p: number) => {
    const d = Math.min(24, Math.max(0.02, p * 24.4));
    rail.style.setProperty('--d', d.toFixed(2));
    const today = Math.min(24, Math.floor(d) + 1);
    if (today !== day) {
      day = today;
      reel.style.transform = `translateY(${-100 / 24 * (day - 1)}%)`;
      marks.forEach((m, i) => m.classList.toggle('gone', i < day));
    }
    const now = Math.ceil(day / 6);
    if (now === week) return;
    week = now;
    board.dataset.week = String(week);
    texts.forEach((li, i) => { li.dataset.side = i + 1 === week ? 'on' : i + 1 < week ? 'past' : 'next'; });
    film.loop = [starts[week - 1], starts[week]];
    play();
  };
  follow(way, (p) => { if (wide.matches) show(p); }, { from: [0, 0.09], to: [1, 1] });
  const weeks = way.querySelector<HTMLElement>('.weeks')!;
  follow(weeks, (p) => { if (!wide.matches && !side.matches) show(p); }, { from: [0, 0.82], to: [1, 1.1] });
  follow(weeks, (p) => { if (side.matches) show(p); }, { from: [0, 0.55], to: [1, 1.2] });
  onStop(play);
}

/** "Every learning day has two parts": the door in the lesson opens, and the page goes through it into the live class. */
function learningDay() {
  const way = document.querySelector<HTMLElement>('[data-day]');
  if (!way) return;
  const pin = way.querySelector<HTMLElement>('.pin')!;
  const lesson = way.querySelector<HTMLElement>('.lesson')!;
  const screen = lesson.querySelector<HTMLElement>('.screen')!;
  const hole = way.querySelector<HTMLElement>('[data-hole]')!;
  const say = way.querySelector<HTMLElement>('.lesson .say')!;
  const room = way.querySelector<HTMLElement>('.class')!;
  const inside = room.firstElementChild as HTMLElement;
  const film = filmAt(room.querySelector('[data-film]')!)!;
  const angle = 112;
  let box = { x: 0, y: 0, w: 1, h: 1 }; // the door in the pinned screen, before anything moves
  let size = { w: 1, h: 1 };
  let at = 0;

  const show = (p: number) => {
    at = p;
    const open = part(p, 0.13, 0.33);
    const near = part(p, 0.29, 0.6);
    const wider = part(p, 0.38, 0.62);
    const zoom = 1 + near * 2.1;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const dx = (size.w / 2 - cx) * near;
    const dy = (size.h / 2 - cy) * near;
    screen.style.setProperty('--open', open.toFixed(4));
    screen.style.transform = near ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${zoom.toFixed(4)})` : '';
    say.style.opacity = String(1 - part(p, 0.26, 0.36));
    // The class is behind the door: only what the door leaves free is visible, and then the opening grows to the whole screen
    const turn = (open * angle * Math.PI) / 180;
    const w = box.w * zoom;
    const h = box.h * zoom;
    const deep = w * 6.8;
    const cover = Math.max(0, (w * Math.cos(turn) * deep) / (deep - w * Math.sin(turn)));
    const left = mix(cx + dx - w / 2 + cover, 0, wider);
    const right = mix(cx + dx + w / 2, size.w, wider);
    const top = mix(cy + dy - h / 2, 0, wider);
    const bottom = mix(cy + dy + h / 2, size.h, wider);
    room.style.clipPath = open ? `inset(${top.toFixed(1)}px ${(size.w - right).toFixed(1)}px ${(size.h - bottom).toFixed(1)}px ${left.toFixed(1)}px)` : 'inset(0 0 0 100%)';
    inside.style.transform = wider < 1 ? `scale(${mix(0.8, 1, wider).toFixed(4)})` : '';
    if (p > 0.46 && film.locked) film.unlock();
    if (p < 0.3 && !film.locked) film.lock();
  };
  const measure = () => {
    if (!wide.matches) {
      lesson.style.setProperty('--high', `${lesson.offsetHeight}px`);
      [screen, say, room, inside].forEach((e) => { e.style.transform = e.style.opacity = e.style.clipPath = ''; });
      if (film.locked) film.unlock();
      return;
    }
    if (!film.locked && at < 0.46) film.lock();
    screen.style.transform = '';
    const outer = pin.getBoundingClientRect();
    const inner = hole.getBoundingClientRect();
    const own = screen.getBoundingClientRect();
    screen.style.transformOrigin = `${inner.left + inner.width / 2 - own.left}px ${inner.top + inner.height / 2 - own.top}px`; // the door stays in the middle of the zoom
    box = { x: inner.left - outer.left, y: inner.top - outer.top, w: inner.width, h: inner.height };
    size = { w: outer.width, h: outer.height };
    show(at);
  };
  new ResizeObserver(measure).observe(pin);
  measure();
  follow(way, (p) => { if (wide.matches) show(p); }, { from: [0, 0.09], to: [1, 1], between: [0.26, 0.62] });
  follow(screen, (p) => { if (!wide.matches) screen.style.setProperty('--open', part(p, 0, 1).toFixed(3)); }, { from: [0.5, 0.62], to: [0.5, 0.36], between: [0, 1] });
  // Someone who moves with the keyboard into the class must also see it
  room.addEventListener('focusin', () => { if (wide.matches && at < 0.6) jump(way.getBoundingClientRect().top + scrollY + (way.offsetHeight - innerHeight) * 0.8); });
}

interface Group { el: HTMLElement; title: HTMLElement; tiles: HTMLElement[]; names: HTMLElement[] }
interface Landing { groups: Group[]; state?: 'waiting' | 'landing' | 'settled'; runs: Animation[]; soon?: number }
/**
 * "Which tool does which job": 24 logos fly from a pile into their places, and then the work between them starts.
 * The scroll only says when. From then on the browser moves every logo by itself, in its own time (Web Animations). So no wheel
 * turn and no finger can push, stop or repeat a landing that runs, and the script does nothing while the logos fly.
 *
 * On a wide screen the whole board is one landing, on others every group has its own. A landing is waiting, landing or settled.
 * Its groups say so in data-logos (nothing: waiting), and Tools.astro has the look for it. Only settled logos answer to the mouse
 * and to the work.
 */
function toolboard() {
  const root = document.querySelector<HTMLElement>('[data-tools]');
  const film = root && filmAt(root);
  if (!root || !film) return;
  const shelves = matchMedia('(min-width: 75em)');
  const board = root.querySelector<HTMLElement>('.board')!;
  const all = <T extends HTMLElement>(el: HTMLElement, what: string) => [...el.querySelectorAll<T>(what)];
  const groups: Group[] = all(board, '.job').map((el) => ({ el, title: el.querySelector('h3')!, tiles: all(el, '.tile'), names: all(el, '.name') }));
  const landings = new Map<Element, Landing>();
  const curve = 'cubic-bezier(0.25, 0.25, 0.15, 1)'; // a short soft start, then slower and slower
  let free = 0; // when the next group may start

  const set = (l: Landing, state: Landing['state']) => {
    clearTimeout(l.soon);
    l.runs.forEach((run) => run.cancel());
    l.runs = [];
    l.state = state;
    l.groups.forEach(({ el }) => { if (state === 'waiting') delete el.dataset.logos; else el.dataset.logos = state; });
  };
  const settle = (l: Landing) => {
    if (l.state === 'settled') return;
    set(l, 'settled');
    film.unlock();
  };
  const wait = (l: Landing) => {
    if (l.state === 'waiting') return;
    if (isStopped()) return settle(l); // the visitor pressed "Pause": everything stays at home
    set(l, 'waiting');
    if (shelves.matches && !film.locked) { film.lock(); film.reset(); }
  };
  const land = (l: Landing) => {
    if (l.state !== 'waiting') return;
    if (reduced()) return settle(l);
    const [ms, lag] = shelves.matches ? [760, 34] : [620, 56];
    const first = Math.max(0, free - performance.now()); // groups that come together start one after another, not all at once
    free = performance.now() + first + 2 * lag;
    // First read where every logo lies, then change things: in the styles all of them are at home now, and the movement brings them there
    const pile = l.groups.flatMap((g) => g.tiles).map((tile) => { const { translate, rotate, scale } = getComputedStyle(tile); return { translate, rotate, scale }; });
    set(l, 'landing');
    const run = (el: HTMLElement, frames: Keyframe[], delay: number, duration: number, easing: string) => { l.runs.push(el.animate(frames, { delay, duration, easing, fill: 'backwards' })); };
    const show = (el: HTMLElement, delay: number) => run(el, [{ opacity: 0 }, { opacity: 1 }], delay + ms * 0.4, 320, 'ease');
    let n = 0;
    l.groups.forEach(({ title, tiles, names }) => {
      show(title, first + n * lag);
      tiles.forEach((tile, i) => {
        run(tile, [pile[n], { translate: '0px 0px', rotate: '0deg', scale: '1' }], first + n * lag, ms, curve);
        show(names[i], first + n * lag);
        n++;
      });
    });
    const { runs } = l;
    Promise.all(runs.map((r) => r.finished)).then(() => { if (l.runs === runs) settle(l); }, () => {}); // one that was stopped has no end
  };

  const view = self === top ? null : document; // inside a frame, like a preview, the margins only count from the page itself
  // A part starts when 70% of it is on the screen. When a visitor stops earlier, it starts by itself: soon when 40% can be seen, a little
  // later when it is only a small piece. The screen has no upper edge here, so a part that somebody jumped over is noticed too: it goes
  // home without a movement that nobody sees. (A pile is larger than its part. So "out of sight" is always a good piece away from the screen.)
  const enter = new IntersectionObserver((list) => list.forEach(({ target, intersectionRatio: seen, boundingClientRect: { top, bottom } }) => {
    const l = landings.get(target);
    if (!l) return;
    clearTimeout(l.soon);
    if (seen < 0.1) { if (top > innerHeight * 1.25) wait(l); }
    else if (bottom < innerHeight * -0.3) settle(l);
    else if (seen < 0.7) l.soon = window.setTimeout(land, seen < 0.4 ? 1800 : 700, l);
    else land(l);
  }), { root: view, rootMargin: '99999px 0px 0px 0px', threshold: [0.1, 0.4, 0.7] });
  // Back to the pile only when a part is far under the screen again. So a small step back never changes what a visitor sees
  const leave = new IntersectionObserver((list) => list.forEach(({ target, isIntersecting, boundingClientRect: { top } }) => {
    const l = landings.get(target);
    if (l && !isIntersecting) (top > 0 ? wait : settle)(l);
  }), { root: view, rootMargin: '30% 0px 25% 0px' });

  const build = () => {
    enter.disconnect();
    leave.disconnect();
    landings.forEach((l) => set(l, 'waiting'));
    landings.clear();
    if (shelves.matches) landings.set(board, { groups, runs: [] });
    else groups.forEach((g) => landings.set(g.el, { groups: [g], runs: [] }));
  };
  const watch = () => landings.forEach((_, el) => { enter.observe(el); leave.observe(el); });
  /** After a change of the layout, or when the movement goes on again: what is under the screen waits, everything else is at home. */
  const place = () => {
    const under = [...landings.keys()].map((el) => el.getBoundingClientRect().top > innerHeight);
    [...landings.values()].forEach((l, i) => (under[i] ? wait : settle)(l));
  };

  if (shelves.matches) film.lock();
  build();
  landings.forEach(wait);
  watch();
  shelves.addEventListener('change', () => { build(); place(); if (!shelves.matches) film.unlock(); watch(); });
  onStop((stopped) => {
    if (stopped) return landings.forEach(settle);
    place();
    const { top, bottom } = root.getBoundingClientRect();
    if (top < innerHeight * 0.8 && bottom > innerHeight * 0.2) film.play(); // the pause showed the finished picture, now the work goes on
  });
  root.addEventListener('focusin', (e) => landings.forEach((l, el) => { if (el.contains(e.target as Node)) land(l); })); // the keyboard can be faster than the scroll
}

export default function start() {
  if (!isLive()) return;
  start0();
  journey();
  learningDay();
  toolboard();
}
