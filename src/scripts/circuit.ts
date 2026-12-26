/**
 * The wire beside the eight projects. The scroll fills it with gold. When the gold reaches a project, it runs into it,
 * the switch of the project turns on and its example starts. The visitor can also use the switch: off stops the example, on goes on.
 */
import { filmAt, isLive, isStopped, onStop, stopAll } from './film';
import { follow } from './scroll';
import { route } from './wires';

const wide = matchMedia('(min-width: 67.5em)');
const reach = 0.76; // the gold is always at this height of the screen

/** The way of the wire into a block, and around it. `from` is where it leaves the trunk: at the first corner, so the two never lie on each other. */
function plan(block: HTMLElement, floor: HTMLElement) {
  const w = block.offsetWidth;
  const h = block.offsetHeight;
  const gap = parseFloat(getComputedStyle(floor).rowGap) || 60;
  const style = getComputedStyle(block);
  const port = parseFloat(style.paddingLeft) + (wide.matches ? 34 : 26);
  const x = floor.getBoundingClientRect().left - block.getBoundingClientRect().left;
  const gutter = parseFloat(getComputedStyle(floor.parentElement!).paddingLeft);
  const [, ...points] = route({ x: x - gutter / 2, y: -gap * 0.86, side: 'b' }, { x: port, y: 0, side: 't' }).split('L');
  const d = wide.matches ? `M${points.join('L')}` : `M${port} ${-gap}L${port} 0`;
  const r = parseFloat(style.borderTopLeftRadius) || 0;
  const corner = (dx: number, dy: number) => (r ? `a${r} ${r} 0 0 1 ${dx * r} ${dy * r}` : '');
  const around = !wide.matches && !r ? `M${port} 0H${w}M${port} 0H0` : `M${port} 0H${w - r}${corner(1, 1)}V${h - r}${corner(-1, 1)}H${r}${corner(-1, -1)}V${r}${corner(1, -1)}Z`;
  return { from: block.offsetTop + (wide.matches ? Number(points[0].split(' ')[1]) : -gap * 0.86), ways: [d, d, around] };
}

export default function start() {
  const floor = document.querySelector<HTMLElement>('[data-circuit]');
  if (!floor || !isLive()) return;
  const trunk = floor.querySelector<HTMLElement>('.trunk')!;
  const gold = trunk.firstElementChild as HTMLElement;
  const blocks = [...floor.querySelectorAll<HTMLElement>('.block')].map((el) => ({ el, power: el.querySelector<HTMLButtonElement>('.power')!, film: filmAt(el.querySelector('[data-film]')!)!, from: 0 }));

  const say = (b: (typeof blocks)[number], runs: boolean) => b.power.setAttribute('aria-checked', String(runs));
  const light = (b: (typeof blocks)[number]) => {
    if (b.el.classList.contains('lit')) return;
    b.el.classList.add('lit');
    setTimeout(() => { if (!isStopped()) say(b, true); b.film.unlock(); }, 620);
  };
  blocks.forEach((b) => {
    b.film.lock();
    b.power.addEventListener('click', () => {
      b.el.classList.add('lit');
      const on = b.power.getAttribute('aria-checked') !== 'true';
      if (on && isStopped()) stopAll(false);
      say(b, on);
      if (on) b.film.unlock(); else b.film.lock();
    });
  });
  onStop((stopped) => blocks.forEach((b) => say(b, !stopped && !b.film.locked)));

  const measure = () => {
    const plans = blocks.map((b) => plan(b.el, floor)); // first read everything, then change it
    blocks.forEach((b, i) => {
      b.from = plans[i].from;
      b.el.querySelectorAll('.branch path').forEach((path, k) => path.setAttribute('d', plans[i].ways[k]));
    });
    const lift = blocks[0].from;
    trunk.style.top = `${lift - 40}px`;
    trunk.style.height = `${blocks.at(-1)!.from - lift + 40}px`;
  };
  new ResizeObserver(() => { step(measure); }).observe(floor); // it also answers once at the start
  const step = (then?: () => void) => {
    const tip = scrollY + innerHeight * reach;
    const base = floor.getBoundingClientRect().top + scrollY;
    then?.();
    blocks.forEach((b) => { if (tip >= base + b.from) light(b); });
  };
  follow(trunk, (p) => { gold.style.transform = `scaleY(${p})`; }, { from: [0, reach], to: [1, reach], lag: 0.07 });
  let asked = false;
  addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; step(); }); } }, { passive: true });
}
