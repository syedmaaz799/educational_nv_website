/** Calm jumps, days that open from a link, and the current week in the bar. The phone menu has its own script in Menu.astro. */
import { glide, jump } from './ui';

/** Where the page should stop, so that the bar at the top does not cover the target. */
function placeOf(target: HTMLElement) {
  if (target.id === 'top') return () => 0;
  const bar = document.querySelector<HTMLElement>('.top')?.offsetHeight ?? 0;
  const room = target.matches('section, header') ? bar - 2 : bar + 14;
  return () => target.getBoundingClientRect().top + scrollY - room;
}

function go(hash: string, remember = true) {
  const id = decodeURIComponent(hash.slice(1));
  const target = document.getElementById(id);
  if (!target) return false;
  const day = target.querySelector<HTMLDetailsElement>(':scope > details');
  if (day) day.open = true;
  if (remember) {
    try {
      history.replaceState({ y: scrollY }, ''); // so that the Back button returns to the line the visitor was reading
      history.pushState(null, '', hash);
    } catch { /* previews may block this */ }
  }
  const focus = day?.querySelector('summary') ?? target;
  if (focus === target && !target.hasAttribute('tabindex')) { target.tabIndex = -1; target.style.outline = 'none'; }
  focus.focus({ preventScroll: true });
  glide(placeOf(target));
  return true;
}

export default function start() {
  const menu = document.querySelector<HTMLDialogElement>('[data-menu]');
  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest?.('a[href*="#"]') as HTMLAnchorElement | null;
    if (!link || link.href.split('#')[0] !== location.href.split('#')[0] || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (menu?.open) menu.close();
    if (go(link.hash)) e.preventDefault();
  });
  addEventListener('popstate', (e) => {
    const y = e.state?.y;
    if (typeof y === 'number') requestAnimationFrame(() => jump(y));
  });
  if (location.hash.startsWith('#day-')) go(location.hash, false);

  // The current week in the top bar
  const tabs = new Map([...document.querySelectorAll<HTMLAnchorElement>('.top .tab')].map((a) => [a.hash.slice(1), a]));
  const seen = new IntersectionObserver(
    (list) => list.forEach((x) => { const tab = tabs.get(x.target.id); if (x.isIntersecting) tab?.setAttribute('aria-current', 'true'); else tab?.removeAttribute('aria-current'); }),
    { rootMargin: '-45% 0px -54%' },
  );
  tabs.forEach((_, id) => { const el = document.getElementById(id); if (el) seen.observe(el); });
}
