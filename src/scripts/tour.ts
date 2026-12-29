/**
 * The first screen: four examples in one large room, and a view that moves through it without end.
 *
 *   far    the view is far away and shows all four, finished, like a wall of screens: when the page opens, and after the last example
 *   near   the view is at one example, and that example plays. Then the view travels along the wire to the next one
 *
 * Every example has a spot in the room. The view only ever travels to a spot beside it. When a visitor picks an example that is
 * further away, that example first takes the next spot. So two examples can never lie on each other, however fast somebody clicks.
 */
import { filmOf, finishAll, isLive, isStopped, onStop, type Film } from './film';

interface Spot { x: number; y: number }
const ms = 1150;
const roomy = matchMedia('(min-width: 48em)');
/** The wall, two by two. On a large screen there is room for the names between the rows. The hero's CSS has the same numbers. */
function wall() {
  const gap = roomy.matches ? { x: 0.02, y: 0.15, end: 0.065 } : { x: 0.024, y: 0.06, end: 0.05 }; // as a part of one screen. end: the ground under the wall
  const small = 1 / (2 + gap.y + gap.end);
  return { small, middle: (1 - small * (2 + gap.x)) * 50, spot: (i: number): Spot => ({ x: (i % 2) * (1 + gap.x), y: (i >> 1) * (1 + gap.y) }) };
}

export default function start() {
  const tour = document.querySelector<HTMLElement>('[data-tour]');
  if (!tour) return;
  const stage = tour.querySelector<HTMLElement>('.stage')!;
  const world = tour.querySelector<HTMLElement>('.world')!;
  const scenes = [...tour.querySelectorAll<HTMLElement>('.scene')];
  const tabs = [...tour.querySelectorAll<HTMLElement>('.tabs button')];
  const lines = tabs.map((tab) => tab.querySelector<HTMLElement>('.line i')!);
  const films: Film[] = isLive() ? scenes.map(filmOf) : [];
  const spots: (Spot | null)[] = scenes.map((_, i) => (i ? null : { x: 0, y: 0 }));
  let here: Spot = { x: 0, y: 0 };
  let far = false;
  let now = 0;
  let onScreen = false;
  let tidy = 0;
  let wait = 0;

  const look = (shift = 0) => {
    const { small, middle } = wall();
    world.style.transform = far
      ? `translate3d(${middle}%, 0, 0) scale(${small})`
      : `translate3d(calc(${-here.x * 100}% + ${shift}px), ${-here.y * 100}%, 0) scale(1)`;
  };
  const stand = (i: number, at: Spot) => {
    spots[i] = at;
    scenes[i].style.left = `${at.x * 100}%`; // not a transform: then the examples would no longer share one depth
    scenes[i].style.top = `${at.y * 100}%`;
  };
  const side = (spot: Spot) => (far || spot.x === here.x ? '' : spot.x > here.x ? 'after' : 'before');
  const same = (a: Spot | null, b: Spot) => a !== null && a.x === b.x && a.y === b.y;
  const covers = (a: Spot | null, b: Spot) => a !== null && Math.abs(a.x - b.x) < 0.99 && Math.abs(a.y - b.y) < 0.99;
  const beside = (spot: Spot | null) => spot !== null && spot.y === here.y && Math.abs(Math.abs(spot.x - here.x) - 1) < 0.03; // in the wall there is a small gap

  /** Puts an example at a spot. Whoever stood there, or partly there, leaves at once. */
  function put(i: number, at: Spot) {
    spots.forEach((p, k) => { if (k !== i && covers(p, at)) { spots[k] = null; scenes[k].style.visibility = 'hidden'; } });
    if (same(spots[i], at)) return;
    const scene = scenes[i];
    scene.classList.add('cut');
    scene.dataset.side = side(at);
    stand(i, at);
    films[i]?.stop();
    films[i]?.reset();
    void scene.offsetWidth;
    scene.classList.remove('cut');
  }

  /** Names and lines above the examples. */
  function mark(all: boolean, full = false) {
    tour!.classList.toggle('all', all);
    tabs.forEach((tab, k) => tab.setAttribute('aria-pressed', String(!all && k === now)));
    lines.forEach((line) => { line.style.transform = full ? 'scaleX(1)' : ''; });
  }
  const alone = () => {
    world.classList.remove('wall');
    scenes.forEach((scene, k) => { if (k !== now) scene.style.visibility = 'hidden'; });
  };

  /** The view goes to one example. */
  function go(i: number) {
    clearTimeout(wait);
    clearTimeout(tidy);
    const dive = far;
    films.forEach((film, k) => { if (k !== now || k !== i) film.stop(); });
    far = false;
    if (dive) here = spots[i]!;
    else if (i === now) films[i]?.reset();
    else if (beside(spots[i])) { films[i]?.reset(); here = spots[i]!; }
    else { put(i, { x: here.x + 1, y: here.y }); here = spots[i]!; }
    const moved = dive || i !== now;
    now = i;
    scenes.forEach((scene, k) => {
      const p = spots[k];
      if (!p) return;
      scene.style.visibility = 'visible';
      scene.dataset.side = dive ? '' : side(p);
    });
    mark(false);
    look();
    // The example starts a little before the view arrives
    if (dive && onScreen && !isStopped()) films[now]?.again();
    else wait = window.setTimeout(() => { if (onScreen) films[now]?.play(); }, isLive() && moved ? ms * 0.56 : 0);
    tidy = window.setTimeout(alone, isLive() && moved ? ms + 60 : 0);
  }

  /** All four examples, finished, at their places in the wall. */
  function hang() {
    world.classList.add('wall');
    scenes.forEach((scene, i) => {
      stand(i, wall().spot(i));
      scene.dataset.side = '';
      scene.style.visibility = 'visible';
    });
    finishAll(films.filter((film, i) => !scenes[i].classList.contains('done') || !film.time));
  }
  /** Changes the room at once, without a movement. */
  function cut(change: () => void) {
    tour!.classList.add('drag');
    change();
    look();
    void world.offsetWidth;
    tour!.classList.remove('drag');
  }
  /** The view goes back until the whole wall is on the screen. A moment later it dives into the first example. */
  function wide() {
    clearTimeout(tidy);
    // First the example and the view move together to the example's place in the wall: nobody can see that
    cut(() => { hang(); here = spots[now]!; });
    far = true;
    here = { x: 0, y: 0 };
    mark(true, true);
    look();
    rest(ms + 1500);
  }
  function rest(time: number) {
    clearTimeout(wait);
    wait = window.setTimeout(() => { if (far && onScreen && !isStopped()) go(0); }, time);
  }

  films.forEach((film, i) => {
    film.onEnd = () => { if (i < scenes.length - 1) go(i + 1); else { film.finish(); wide(); } };
    film.onStep = (part) => { lines[i].style.transform = `scaleX(${part})`; };
  });
  tabs.forEach((tab, i) => tab.addEventListener('click', () => go(i)));
  stage.addEventListener('click', (e) => { // a click on one of the four screens
    const i = scenes.indexOf((e.target as Element).closest<HTMLElement>('.scene')!);
    if (far && i >= 0) go(i);
  });

  // A finger, or a mouse, can pull the view to the next example or the one before
  let from: { x: number; y: number; at: number } | null = null;
  let pulling = false;
  const next = () => (now + 1) % scenes.length;
  const before = () => (now + scenes.length - 1) % scenes.length;
  stage.addEventListener('pointerdown', (e) => { if (e.isPrimary && e.button === 0 && !far) from = { x: e.clientX, y: e.clientY, at: e.timeStamp }; });
  addEventListener('pointermove', (e) => {
    if (!from || !e.isPrimary) return;
    const dx = e.clientX - from.x;
    if (!pulling) {
      if (far) { from = null; return; }
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(e.clientY - from.y)) return;
      pulling = true;
      clearTimeout(tidy);
      clearTimeout(wait);
      alone();
      films[now]?.halt();
      put(next(), { x: here.x + 1, y: here.y });
      put(before(), { x: here.x - 1, y: here.y });
      [next(), before()].forEach((k) => { scenes[k].style.visibility = 'visible'; });
      tour.classList.add('drag');
      stage.setPointerCapture?.(e.pointerId);
    }
    look(dx);
  });
  const drop = (e: PointerEvent) => {
    if (!from || !e.isPrimary) return;
    const dx = e.clientX - from.x;
    const fast = Math.abs(dx) / Math.max(1, e.timeStamp - from.at) > 0.35;
    from = null;
    if (!pulling) return;
    pulling = false;
    tour.classList.remove('drag');
    if (e.type === 'pointerup' && (Math.abs(dx) > stage.clientWidth * 0.18 || (fast && Math.abs(dx) > 24))) return go(dx < 0 ? next() : before());
    look();
    if (onScreen) films[now]?.play();
    tidy = window.setTimeout(alone, ms);
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  if (!isLive()) return;

  // The page opens with the wall. The HTML and the CSS of the hero show the same picture before this script runs.
  far = true;
  cut(hang);
  mark(true);
  addEventListener('resize', () => { if (far) cut(hang); });

  // With a mouse, the windows in front follow it a little, so they stand out from the ground
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const depth: [string, number][] = [['.far', -12], ['.mid', 5], ['.near', 13], ['.front', 24]];
    const layers = depth.map(([name, deep]) => ({ deep, all: [...tour.querySelectorAll<HTMLElement>(name)] }));
    let goal = [0, 0];
    let at = [0, 0];
    let moving = false;
    const step = () => {
      at = at.map((v, i) => v + (goal[i] - v) * 0.075);
      layers.forEach(({ deep, all }) => all.forEach((el, i) => { if (far || i === now) el.style.translate = `${(at[0] * deep).toFixed(2)}px ${(at[1] * deep * 0.6).toFixed(2)}px`; }));
      moving = onScreen && Math.abs(goal[0] - at[0]) + Math.abs(goal[1] - at[1]) > 0.002;
      if (moving) requestAnimationFrame(step);
    };
    tour.addEventListener('pointermove', (e) => {
      if (isStopped()) return;
      goal = [0.5 - e.clientX / innerWidth, 0.5 - e.clientY / innerHeight];
      if (!moving) { moving = true; requestAnimationFrame(step); }
    });
  }

  let met = false;
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (!onScreen) { clearTimeout(wait); films[now].stop(); return; }
    if (far) { rest(met ? 700 : 1100); met = true; } else if (!pulling) films[now].play();
  }, { rootMargin: '-12% 0px 0px 0px' }).observe(stage);
  onStop((stopped) => { if (stopped || !onScreen) return; if (far) rest(500); else films[now].play(); });
}
