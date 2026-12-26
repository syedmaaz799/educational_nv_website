/** Calm movements of the page. A touch, a wheel turn or a key press by the visitor always stops them. */
const query = matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => query.matches;

const still = (top: number) => scrollTo({ top, behavior: 'instant' });
let gliding = 0;
['wheel', 'touchstart', 'keydown'].forEach((name) => addEventListener(name, () => { gliding++; }, { passive: true }));

/** The height of the bar that stays at the top of the screen. */
export const barHeight = () => document.querySelector<HTMLElement>('.top')?.offsetHeight ?? 0;

/** Moves the page at once, and stops a movement that is still running. */
export function jump(top: number) {
  gliding++;
  still(top);
}

/**
 * Moves the page calmly to a place. A far jump starts close to the target and glides the last part,
 * so nobody watches the whole page rush past. `goal` is asked again on every frame, because the page can grow on the way.
 */
export function glide(goal: () => number) {
  const target = () => Math.max(0, Math.min(goal(), document.documentElement.scrollHeight - innerHeight));
  const run = ++gliding;
  if (reduced()) return still(target());
  const near = innerHeight * 0.55;
  const far = target() - scrollY;
  if (Math.abs(far) > near) still(scrollY + far - Math.sign(far) * near);
  const from = scrollY;
  const began = performance.now();
  const step = (now: number) => {
    if (run !== gliding) return;
    const p = Math.min(1, Math.max(0, (now - began) / 800));
    still(from + (target() - from) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * After a tap on a title: the title stays where it was on the screen, even when something above it closes.
 * If what opened does not fit under it, the title moves up just enough, but never under the bar at the top.
 * `was` is the place of the title before the tap, and `height` is the height of what opened.
 */
export function settle(title: Element, was: DOMRect, height: number) {
  const run = ++gliding;
  const last = Math.max(barHeight() + 14, was.top + Math.min(0, innerHeight - 24 - was.bottom - height));
  const way = last - was.top;
  const ms = reduced() ? 0 : 340 + Math.min(420, Math.abs(way));
  const began = performance.now();
  const step = () => {
    if (run !== gliding) return;
    const p = ms ? Math.min(1, (performance.now() - began) / ms) : 1;
    const off = title.getBoundingClientRect().top - (was.top + way * (0.5 - Math.cos(Math.PI * p) / 2));
    if (Math.abs(off) > 0.5) still(scrollY + off);
    if (p < 1) requestAnimationFrame(step);
  };
  step();
}
