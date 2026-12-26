/** Calm movements of the page. A touch, a wheel turn or a key press by the visitor always stops them. */
const query = matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => query.matches;

const still = (top: number) => scrollTo({ top, behavior: 'instant' });
let gliding = 0;
['wheel', 'touchstart', 'keydown'].forEach((name) => addEventListener(name, () => { gliding++; }, { passive: true }));

/** The height of everything that stays at the top of the screen: the bar, and the week tabs on the syllabus page. */
export const barHeight = () => [...document.querySelectorAll<HTMLElement>('.top, [data-tabs]')].reduce((sum, el) => sum + el.offsetHeight, 0);

/** Moves the page at once, and stops a glide that is still running. */
export function jump(top: number) {
  gliding++;
  still(top);
}

/** One smooth move. `goal` is asked again on every frame, because the page can grow on the way. */
function travel(goal: () => number, ms: number, ease: (p: number) => number) {
  const target = () => Math.max(0, Math.min(goal(), document.documentElement.scrollHeight - innerHeight));
  const run = ++gliding;
  if (reduced()) return still(target());
  const from = scrollY;
  const began = performance.now();
  const step = (now: number) => {
    if (run !== gliding) return;
    const p = Math.min(1, Math.max(0, (now - began) / ms));
    still(from + (target() - from) * ease(p));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * Moves the page calmly to a place. A far jump starts close to the target and glides the last part,
 * so nobody watches the whole page rush past.
 */
export function glide(goal: () => number) {
  const near = innerHeight * 0.55;
  const far = Math.max(0, Math.min(goal(), document.documentElement.scrollHeight - innerHeight)) - scrollY;
  if (!reduced() && Math.abs(far) > near) still(scrollY + far - Math.sign(far) * near);
  travel(goal, 800, (p) => 1 - Math.pow(1 - p, 3));
}

/**
 * After a tap, makes sure the visitor can see what opened. If `to` ends below the screen, the page moves down
 * just enough, but never so far that `from` goes under the bar at the top.
 */
export function reveal(from: Element, to: Element) {
  const goal = () => scrollY + Math.min(from.getBoundingClientRect().top - barHeight() - 14, to.getBoundingClientRect().bottom + 24 - innerHeight);
  setTimeout(() => {
    const distance = goal() - scrollY;
    if (distance > 8) travel(goal, Math.min(900, 480 + distance), (p) => 0.5 - Math.cos(Math.PI * p) / 2);
  }, 60);
}
