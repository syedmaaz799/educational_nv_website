/** Small helpers shared by the lessons. */
const query = matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => query.matches;
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Remembers which days a visitor has tried on this page, so the joining section can say so. */
const tried = new Set<number>();
export function mark(...days: number[]) {
  days.forEach((d) => tried.add(d));
  document.dispatchEvent(new CustomEvent('nv:tried', { detail: [...tried].sort((a, b) => a - b) }));
}

const still = (top: number) => scrollTo({ top, behavior: 'instant' });
let gliding = 0;
let hands = 0; // touches, wheel turns and key presses by the visitor
['wheel', 'touchstart', 'keydown'].forEach((name) => addEventListener(name, () => { gliding++; hands++; }, { passive: true }));

/** Moves the page at once, and stops a glide that is still running. */
export function jump(top: number) {
  gliding++;
  still(top);
}

/** One smooth move. `goal` is asked again on every frame, because the page can grow on the way. A touch or a scroll by the visitor stops it. */
function travel(goal: () => number, ms: number, ease: (p: number) => number) {
  const target = () => Math.max(0, Math.min(goal(), document.documentElement.scrollHeight - innerHeight));
  const run = ++gliding;
  if (reduced()) { still(target()); return Promise.resolve(); }
  const from = scrollY;
  const began = performance.now();
  return new Promise<void>((done) => {
    const step = (now: number) => {
      if (run !== gliding) return done();
      const p = Math.min(1, Math.max(0, (now - began) / ms));
      still(from + (target() - from) * ease(p));
      if (p < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });
}

/**
 * Moves the page calmly to a place. A far jump starts close to the target and glides the last part,
 * so nobody watches the whole page rush past.
 */
export function glide(goal: () => number) {
  const near = innerHeight * 0.55;
  const far = Math.max(0, Math.min(goal(), document.documentElement.scrollHeight - innerHeight)) - scrollY;
  if (!reduced() && Math.abs(far) > near) still(scrollY + far - Math.sign(far) * near);
  return travel(goal, 800, (p) => 1 - Math.pow(1 - p, 3));
}

/**
 * After a tap, makes sure the visitor can see what happened. If `to` ends below the screen, the page moves down
 * just enough, but never so far that `from` goes under the bar at the top.
 */
export function reveal(from: Element, to: Element) {
  const bar = document.querySelector<HTMLElement>('.top')?.offsetHeight ?? 0;
  const goal = () => scrollY + Math.min(from.getBoundingClientRect().top - bar - 14, to.getBoundingClientRect().bottom + 20 - innerHeight);
  const distance = goal() - scrollY;
  return distance > 8 ? travel(goal, Math.min(1100, 600 + distance), (p) => 0.5 - Math.cos(Math.PI * p) / 2) : Promise.resolve();
}

/** For a lesson with several steps: the same as `reveal`, but it stops helping as soon as the visitor scrolls on their own. */
export function follow() {
  const start = hands;
  return async (from: Element, to: Element) => { if (hands === start) await reveal(from, to); };
}

export type Point = [number, number];

/**
 * Draws a bold line over a thin one, and carries a small tag along it.
 * It is how the page shows information moving from one step to the next.
 */
export class Trace {
  private svg: SVGSVGElement;
  private lines: (() => void)[] = [];
  constructor(private box: HTMLElement) {
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('class', 'trace');
    this.svg.setAttribute('aria-hidden', 'true');
    box.prepend(this.svg);
    // When a phone is turned or a window changes size, the lines are drawn again in their new places.
    new ResizeObserver(() => this.lines.forEach((draw) => draw())).observe(box);
  }

  /** The middle of an element, measured inside the drawing. */
  at(el: Element, dx = 0.5, dy = 0.5): Point {
    const a = this.box.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    return [b.left - a.left + b.width * dx, b.top - a.top + b.height * dy];
  }

  clear() {
    this.lines = [];
    this.svg.replaceChildren();
    this.box.querySelectorAll('.tag').forEach((t) => t.remove());
  }

  /** `route` gives the points of the line. It is a function, because the points move when the page changes size. */
  async run(route: () => Point[], text = '') {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const draw = () => path.setAttribute('d', 'M' + route().map((p) => p.map(Math.round).join(' ')).join('L'));
    draw();
    this.lines.push(draw);
    path.setAttribute('pathLength', '1');
    this.svg.append(path);
    if (reduced()) return;

    const points = route();
    const legs = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    const total = legs.reduce((a, b) => a + b, 0) || 1;
    const timing = { duration: Math.min(1500, Math.max(700, 420 + total * 2.1)), easing: 'cubic-bezier(0.6, 0, 0.3, 1)', fill: 'both' as const };
    const drawing = path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], timing);

    let tag: HTMLElement | undefined;
    if (text) {
      tag = document.createElement('span');
      tag.className = 'tag';
      tag.setAttribute('aria-hidden', 'true');
      tag.textContent = text;
      this.box.append(tag);
      const w = tag.offsetWidth;
      const h = tag.offsetHeight;
      const limit = this.box.clientWidth - w;
      let done = 0;
      tag.animate(
        points.map((p, i) => {
          done += i ? legs[i - 1] : 0;
          return { offset: Math.min(1, done / total), transform: `translate(${Math.round(Math.max(0, Math.min(limit, p[0] - 13)))}px, ${Math.round(p[1] - h / 2)}px)` };
        }),
        timing,
      );
    }
    await drawing.finished.catch(() => {});
    tag?.remove();
  }
}
