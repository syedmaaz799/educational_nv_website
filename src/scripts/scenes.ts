/** Movement that the scroll starts or leads. Each part of the page has its own idea; this file holds them all. */
import { filmAt, filmOf, isLive, isStopped, onStop } from './film';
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

/**
 * "Your eight projects, day by day": the scroll leads "You" along the street, to one project after another, and back again.
 *
 * Nothing here goes on by itself. What counts is one scroll, and not how far it goes: one notch of a mouse wheel, one swipe, one move
 * on a trackpad or one key brings one project. A new scroll begins when the page stood still, when a finger comes down, when a key is
 * pressed, or when the wheel turns again after a short rest. Very small scrolls add up. Only a scroll that is longer than a screen
 * brings more projects.
 *
 * The script only says where "You" are and which houses have light. The styles in Skyline.astro make the way there, so every step ends
 * at a house, also when the visitor stops in the middle of a scroll or turns around.
 *
 * The part is pinned meanwhile (Join.astro). The height of .way says how long: as far as this visitor still needs. It changes only when a
 * scroll begins or has ended, and only under the edge of the screen. So the footer comes with the next scroll after the roof, for everybody.
 */
function skyline() {
  const join = document.querySelector<HTMLElement>('.join');
  const pin = join?.querySelector<HTMLElement>('.pin');
  const street = pin?.querySelector<HTMLElement>('.street');
  if (!join || !pin || !street) return;
  const sky = street.parentElement!;
  const you = street.querySelector<HTMLElement>('.walk > b')!;
  const lights = [...street.querySelectorAll<HTMLElement>('.lit')];
  const idea = filmOf(street.querySelector<HTMLElement>('.own')!); // "Your own idea" is written when its house has light
  const road = join.querySelector<HTMLElement>('.way')!;
  const foot = document.querySelector<HTMLElement>('.foot')!;
  const crest = foot.querySelector('img')!;
  const last = lights.length;
  const roof = last + 1;
  const near = 24; // so close to its place, the part counts as pinned

  /** How far a scroll goes for its first project, for a second one, and for every one after that. */
  const far = (nth: number) => (nth === 0 ? 36 : nth === 1 ? Math.max(1000, innerHeight * 1.1) : 200);

  let now = 0; // where "You" are: 0 is the start of the street, 1 to 8 a house, 9 the roof
  let raw = -1e6; // how far the page has moved since the part was pinned. Less than 0: it is not there yet
  let at = 0; // the same, but never outside the street
  let way = 0; // how far the page can move until the part goes on
  let line = 0; // where the part is on the screen when it is pinned
  let place = 0; // how far the page is scrolled when that begins
  let from = 0; // where this scroll began, or where it brought its last project
  let edge = 0; // the furthest point of this scroll
  let dir = 1; // 1: down, -1: up
  let brought = 1; // how many projects this scroll has brought. A scroll from another part of the page only brings the street to its place
  let room = 1; // the way for one project. On the way back every project has its place there, so that the street ends where the page goes on
  let lead = 0; // so many projects may "You" be ahead of that place. Less than 0: behind it. So one scroll brings one project there too
  let waits = false; // the screen is so tall that the footer is on it too. It waits there with the street
  let calm = 0; // so much of the footer may be on the screen with the finished street: its empty top, or all of it when it waits
  let seen = false;
  let still = 0;
  let turned = 0;
  let there = 0; // when "You" arrive at their house, in which direction they walk, and when they have come down from the roof
  let ahead = true;
  let down = 0;
  const dark = lights.map(() => 0); // when a house lost its light

  const out = () => raw < -near || raw > way + near;
  /** How far a visitor may scroll until the roof. The scroll that reaches it ends there too. */
  const need = () => {
    let sum = far(2);
    for (let i = 0; i < roof - now; i++) sum += far(i);
    return Math.max(far(0) + far(1), sum);
  };
  const keep = (n: number) => {
    if (Math.abs(n - way) < 1) return;
    way = n;
    road.style.height = `${Math.ceil(way)}px`;
    foot.style.setProperty('--pin-way', road.style.height);
  };
  const play = () => sky.classList.toggle('run', seen && !isStopped()); // the ring on the roof, and the dots in a message
  /** Everything is at its place at once. */
  const cut = (change?: () => void) => {
    sky.classList.add('cut');
    change?.();
    void you.offsetWidth;
    sky.classList.remove('cut');
  };

  /** "You" go to a house, and the light follows them. */
  const go = (n: number) => {
    const t = performance.now();
    const [was, house] = [Math.min(now, last), Math.min(n, last)];
    if (now === roof) down = t + 600;
    const wait = Math.max(0, down - t);
    if (house !== was) {
      street.style.setProperty('--walk-ease', t < there && ahead === house > was ? 'cubic-bezier(0.25, 0.4, 0.3, 1)' : ''); // they walk already, so they don't start again
      ahead = house > was;
      there = t + wait + 640;
    }
    street.style.setProperty('--walk-wait', `${wait}ms`);
    street.style.setProperty('--roof-wait', `${n === roof ? Math.max(0, there - t) : 0}ms`);
    lights.forEach((light, i) => {
      const on = i < n;
      if (on === i < now) return;
      const after = on ? (t - dark[i] < 760 ? 0 : (380 * (i + 1 - was)) / (house - was)) : wait + 90 * (was - 1 - i);
      light.style.setProperty('--light-wait', `${Math.round(after)}ms`);
      light.classList.toggle('in', on);
      if (!on) dark[i] = t;
    });
    if (n >= last && now < last) {
      if (sky.matches('.cut')) idea.finish();
      else { if (t - dark[last - 1] >= 760) idea.reset(); idea.play(); }
    }
    now = n;
    street.dataset.now = String(n);
  };

  /** A new scroll begins here. */
  const begin = () => {
    if (out()) return;
    if (brought) {
      if (dir > 0 && now) room = at / now;
      from = edge = at;
      brought = 0;
      lead = 0.6;
    }
    const free = Math.max(0, innerHeight - pin.getBoundingClientRect().bottom); // under the street
    if (!waits && way - at < free) return; // the footer is coming already
    keep(now === roof ? Math.min(way, at + Math.max(0, free - calm)) : at + Math.max(free, need()));
  };
  /** The page stands still, so the scroll has ended. */
  const rest = () => requestAnimationFrame(() => {
    if (out() || Math.abs(line - join.getBoundingClientRect().top - raw) > 0.5) return;
    begin();
    try { history.replaceState({ ...history.state, street: [way, now ? at / now : room] }, ''); } catch { /* previews may block this */ }
  });

  const read = () => {
    const before = raw;
    raw = line - join.getBoundingClientRect().top;
    place = scrollY - raw;
    if (raw === before) return;
    clearTimeout(still);
    still = window.setTimeout(rest, 200);
    at = Math.min(way, Math.max(0, raw));
    const leap = Math.abs(raw - before) > innerHeight; // a link, the Back button or the scroll bar: the place says where "You" are
    if (out() || leap) {
      if (raw > way) room = way / roof;
      if (out()) dir = raw < 0 ? 1 : -1;
      from = edge = at;
      brought = 1;
      lead = -0.5;
    } else if ((at - edge) * dir >= 0) edge = at;
    else if ((edge - at) * dir >= far(0)) { // the visitor turned around
      dir = -dir;
      from = edge;
      edge = at;
      brought = 0;
      lead = 0.6;
    }
    let n = leap ? Math.min(roof, Math.round(at / room)) : now;
    while (n !== (dir > 0 ? roof : 0)) {
      const step = far(dir > 0 ? brought : 0);
      if ((at - from) * dir < step || (dir < 0 && at > (n + lead) * room)) break;
      from += step * dir;
      n += dir;
      brought++;
      lead = -1.1;
    }
    if (raw <= 0) n = 0;
    if (raw >= way) n = roof;
    const { top, bottom } = pin.getBoundingClientRect();
    const sees = bottom > 0 && top < innerHeight;
    if (n !== now) { if (seen && sees) go(n); else cut(() => go(n)); }
    if (sees !== seen) { seen = sees; play(); }
  };

  const measure = () => {
    join.style.setProperty('--pin-high', `${Math.ceil(pin.offsetHeight + you.offsetHeight / 2 + 8)}px`);
    const own = getComputedStyle(pin);
    const top = parseFloat(own.top);
    line = top - parseFloat(own.marginTop) - parseFloat(getComputedStyle(join).paddingTop);
    const air = parseFloat(getComputedStyle(foot).paddingTop);
    const words = top + pin.getBoundingClientRect().height + air; // where the footer begins to speak, under the street
    waits = words + crest.offsetHeight < document.documentElement.clientHeight;
    foot.classList.toggle('waits', waits);
    foot.style.setProperty('--foot-line', `${words}px`);
    calm = air + (waits ? foot.firstElementChild!.clientHeight : 0);
  };

  idea.onEnd = () => idea.stop();
  const [long, each] = history.state?.street ?? []; // after a reload the page is at the same place, and "You" are at the same house
  keep(long ?? need());
  room = each ?? way / roof;
  new ResizeObserver(measure).observe(pin);
  follow(join, () => { idea.ready(); read(); }, { lag: 0 });
  join.addEventListener('touchstart', begin, { passive: true });
  join.addEventListener('wheel', (e) => { if (e.timeStamp - turned > 140) begin(); turned = e.timeStamp; }, { passive: true });
  addEventListener('keydown', (e) => { if (!e.repeat) begin(); });
  foot.addEventListener('focusin', (e) => requestAnimationFrame(() => { // the keyboard is at a link of the footer that is not on the screen yet: a footer that waits has to go on
    const under = (e.target as Element).getBoundingClientRect().bottom + 24 - innerHeight;
    if (waits && raw < way && under > 0) jump(place + way + under);
  }));
  onStop(play);
  // When the window changes or a phone is turned, "You" stay at their house. (The bars of a phone's browser change nothing here.)
  let wide = innerWidth;
  addEventListener('resize', () => {
    const was = place;
    measure();
    place = scrollY + join.getBoundingClientRect().top - line;
    if (!out() && Math.abs(place - was) > 1) jump(place + raw);
    if (innerWidth !== wide) cut();
    wide = innerWidth;
  });
}

export default function start() {
  if (!isLive()) return;
  start0();
  journey();
  learningDay();
  toolboard();
  skyline();
}
