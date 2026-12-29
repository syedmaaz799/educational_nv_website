/** Links to a place on the page glide there, and open it if it is closed. */
import { barHeight, glide, jump } from './move';
import { button, openAll } from './folds';

/** Where the page should stop, so that the bar at the top does not cover the target. */
function placeOf(target: HTMLElement) {
  if (target.id === 'top') return () => 0;
  const style = getComputedStyle(target);
  // A part of the page stops with its title close under the bar, so that the example under it is on the screen too
  const air = Math.max(8, Math.min(28, innerHeight * 0.2 - 152));
  const room = target.matches('section') ? barHeight() - Math.max(1, parseFloat(style.paddingTop) - air) : parseFloat(style.scrollMarginTop) || barHeight() + 18;
  const line = target.matches('.fold') ? button(target) : target;
  return () => line.getBoundingClientRect().top + scrollY - room;
}

/** What the visitor was reading before a jump. The Back button returns to it, even when something above it opened in between. */
const reading = new Map<number, { seen: Element | null; top: number }>();
function remember(hash: string) {
  const key = Date.now();
  const under = document.elementFromPoint(innerWidth / 2, barHeight() + innerHeight * 0.3);
  const seen = under?.closest('.join') ?? under; // what is pinned in "How to join" does not say how far the visitor was
  reading.set(key, { seen, top: seen?.getBoundingClientRect().top ?? 0 });
  try {
    history.replaceState({ y: scrollY, key }, '');
    history.pushState(null, '', hash);
  } catch { /* previews may block this */ }
}

function go(hash: string, clicked = true) {
  const target = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!target) return false;
  if (clicked) remember(hash);
  if (target.matches('.fold')) openAll(target);
  if (clicked) {
    const focus = target.matches('.fold') ? button(target) : target;
    if (focus === target && !target.hasAttribute('tabindex')) { target.tabIndex = -1; target.style.outline = 'none'; }
    focus.focus({ preventScroll: true });
  }
  glide(placeOf(target));
  return true;
}

export default function start() {
  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest?.('a[href*="#"]') as HTMLAnchorElement | null;
    if (!link || link.href.split('#')[0] !== location.href.split('#')[0] || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((d) => d.close());
    if (go(link.hash)) e.preventDefault();
  });
  addEventListener('popstate', (e) => {
    const y = e.state?.y;
    if (typeof y !== 'number') return;
    requestAnimationFrame(() => {
      const was = reading.get(e.state.key);
      jump(was?.seen?.checkVisibility?.() ? scrollY + was.seen.getBoundingClientRect().top - was.top : y);
    });
  });
  if (location.hash.length > 1) go(location.hash, false);

  // The menu at the top shows which part is on the screen, and a thin line appears under the bar as soon as the page moves
  const parts = [...document.querySelectorAll<HTMLAnchorElement>('.top nav a[href^="#"]:not(.btn)')].map((link) => ({ link, part: document.getElementById(link.hash.slice(1))! }));
  const mark = () => {
    document.documentElement.classList.toggle('scrolled', scrollY > 6);
    document.documentElement.classList.toggle('past', scrollY > innerHeight * 0.6);
    const line = innerHeight * 0.4;
    parts.forEach(({ link, part }) => {
      const { top, bottom } = part.getBoundingClientRect();
      if (top <= line && bottom > line) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };
  let asked = false;
  addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; mark(); }); } }, { passive: true });
  mark();
}
