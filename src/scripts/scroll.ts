/**
 * Movement that follows the scroll. It never holds the page: the visitor scrolls as always, and the parts answer.
 *
 *   follow(el, (p) => …)   p goes from 0 to 1 while the element moves over the screen
 *
 * from and to say where: { from: [0, 1], to: [1, 0] } means it starts when the top of the element (0) is at the bottom
 * of the screen (1) and ends when its bottom (1) is at the top of the screen (0).
 * The value runs a little behind the scroll, so a mouse wheel does not make it jump.
 *
 * between: [a, b] is a stretch where nobody should be left standing, because texts are half covered there. When the scroll
 * stops inside it, the part goes on to b by itself (or back to a, when the visitor was scrolling up).
 */
import { reduced } from './move';

interface Way { from?: [number, number]; to?: [number, number]; lag?: number; between?: [number, number] }
interface Follower { el: HTMLElement; tell: (p: number) => void; a: number; b: number; now: number; last: number; lag: number; near: boolean; seen: boolean; way: Way; raw: number; dir: number; since: number; rest?: number }

const list: Follower[] = [];
let asked = false;
let before = 0;
let high = innerHeight;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

function measure(f: Follower) {
  const box = f.el.getBoundingClientRect();
  const top = box.top + scrollY;
  const [e1, s1] = f.way.from ?? [0, 1];
  const [e2, s2] = f.way.to ?? [1, 0];
  f.a = top + box.height * e1 - high * s1;
  f.b = top + box.height * e2 - high * s2;
}

/** Where a part has to go: to the place of the scroll, or, when the scroll has stopped in the stretch between, out of it. */
function aim(f: Follower, p: number, now: number) {
  const [a, b] = f.way.between!;
  if (p !== f.raw) {
    const dir = Math.sign(p - f.raw);
    if (dir !== f.dir) f.rest = undefined; // the visitor turned around: the scroll leads again
    Object.assign(f, { raw: p, dir, since: now });
  }
  if (p <= a || p >= b) f.rest = undefined;
  else if (f.rest === undefined && now - f.since > 240) f.rest = f.dir < 0 ? a : b;
  return f.rest === undefined ? p : f.dir < 0 ? Math.min(p, f.rest) : Math.max(p, f.rest);
}

function frame(now: number) {
  const dt = Math.min(0.05, (now - before) / 1000);
  before = now;
  const y = scrollY; // only once: after a change, the browser would have to measure the page again
  let busy = false;
  for (const f of list) {
    if (!f.near) continue;
    const p = clamp((y - f.a) / (f.b - f.a || 1));
    const goal = f.way.between && f.lag ? aim(f, p, now) : p;
    let step = (goal - f.now) * (f.lag ? 1 - Math.exp(-dt / f.lag) : 1);
    if (f.rest !== undefined) step = Math.max(-dt * 0.42, Math.min(dt * 0.42, step)); // by itself it goes calmly
    f.now += step;
    if (Math.abs(goal - f.now) < 0.0004) f.now = goal; else busy = true;
    if (f.way.between && f.lag && f.rest === undefined && p > f.way.between[0] && p < f.way.between[1]) busy = true; // waits until the scroll has stopped
    if (f.now !== f.last) { f.last = f.now; f.tell(f.now); }
  }
  if (busy) requestAnimationFrame(frame);
  else asked = false;
}
export function wake() {
  if (asked) return;
  asked = true;
  before = performance.now();
  requestAnimationFrame(frame);
}

const near = new IntersectionObserver((entries) => {
  entries.forEach((e) => list.filter((f) => f.el === e.target).forEach((f) => {
    const jumped = e.isIntersecting && !f.seen; // it comes into sight: after a jump over the page, it stands at its place at once and does not run through everything before
    f.near = true; // one last step also when it leaves, so that it ends at 0 or 1
    f.seen = e.isIntersecting;
    if (e.isIntersecting || f.last < 0) measure(f);
    if (!e.isIntersecting) requestAnimationFrame(() => requestAnimationFrame(() => { f.near = f.seen; })); // it may be back by then
    if (f.last < 0 || jumped) f.now = clamp((scrollY - f.a) / (f.b - f.a || 1));
  }));
  wake();
}, { rootMargin: '60% 0px 60% 0px' });

export function follow(el: HTMLElement, tell: (p: number) => void, way: Way = {}) {
  const f: Follower = { el, tell, a: 0, b: 1, now: 0, last: -1, lag: reduced() ? 0 : way.lag ?? 0.09, near: false, seen: false, way, raw: 0, dir: 0, since: 0 };
  list.push(f);
  near.observe(el); // its first answer comes at once, and the element is measured then
}

/** A part of a way: 0 until a, 1 from b on, and in between with a soft start and end. */
export const part = (p: number, a: number, b: number) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

let width = innerWidth;
const again = () => { high = innerHeight; list.forEach(measure); wake(); };
addEventListener('scroll', wake, { passive: true });
addEventListener('resize', () => { if (innerWidth !== width || Math.abs(innerHeight - high) > 140) { width = innerWidth; again(); } }); // the address bar of a phone is not a new size
new ResizeObserver(again).observe(document.body); // something above opened or closed
