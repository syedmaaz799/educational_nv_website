/** Movement that follows the scroll. Each part of the page has its own idea; this file holds them all. */
import { filmAt, isLive, isStopped, onStop } from './film';
import { jump } from './move';
import { follow, mix, part } from './scroll';

const wide = matchMedia('(min-width: 67.5em)');
const side = matchMedia('(max-width: 67.49em) and (orientation: landscape)'); // a phone or a tablet on its side

/**
 * The scroll starts a part, and from `at` on the part goes to its end by itself, in so many seconds.
 * So a visitor can stop anywhere and never meets something half done. Under `low` it is ready to start again.
 */
function itself(tell: (p: number) => void, at: number, low: number, seconds: number) {
  let own = 0; // how far it went by itself
  let shown = 0;
  let last = 0;
  const show = (p: number) => { shown = p; tell(p); };
  const go = (now: number) => {
    if (!last) return;
    own = Math.min(1, own + Math.min(0.05, (now - last) / 1000) / seconds);
    last = now;
    if (own > shown) show(own);
    if (own < 1) requestAnimationFrame(go); else last = 0;
  };
  return (p: number) => {
    if (p < low) { own = last = 0; show(p); return; }
    if (p > own) show(p);
    if (p > at && own < 1 && !last) { own = Math.max(own, shown); last = performance.now(); requestAnimationFrame(go); }
  };
}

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

/** "Which tool does which job": the logos fly from a pile into their places. The work between them starts when they stand. */
function toolboard() {
  const root = document.querySelector<HTMLElement>('[data-tools]');
  const film = root && filmAt(root);
  if (!root || !film) return;
  const shelves = matchMedia('(min-width: 75em)');
  const jobs = [...root.querySelectorAll<HTMLElement>('.job')];
  const sort = (list: HTMLElement[], p: number, lag: number) => list.forEach((li, i) => li.style.setProperty('--q', (1 - part(p, i * lag, i * lag + 1 - (list.length - 1) * lag)).toFixed(4)));
  const all = jobs.flatMap((job) => [...job.querySelectorAll<HTMLElement>('li')]);
  film.lock();
  const show = (p: number) => {
    sort(all, p, 0.022);
    jobs.forEach((job) => { job.style.setProperty('--q', (job.lastElementChild!.lastElementChild as HTMLElement).style.getPropertyValue('--q')); });
    if (p > 0.985 && film.locked) film.unlock();
    else if (p < 0.8 && !film.locked) { film.lock(); film.reset(); }
  };
  const board = itself(show, 0.32, 0.14, 1.6);
  follow(root.querySelector<HTMLElement>('.board')!, (p) => { if (shelves.matches) board(p); else film.unlock(); }, { from: [0, 0.96], to: [0.5, 0.56] });
  jobs.forEach((job) => {
    const own = itself((p) => {
      sort([...job.querySelectorAll<HTMLElement>('li')], p, 0.07);
      job.style.setProperty('--q', String(1 - part(p, 0, 0.5)));
    }, 0.25, 0.08, 1.1);
    follow(job, (p) => { if (!shelves.matches) own(p); }, { from: [0, 0.98], to: [0.5, 0.66] });
  });
}

export default function start() {
  if (!isLive()) return;
  start0();
  journey();
  learningDay();
  toolboard();
}
