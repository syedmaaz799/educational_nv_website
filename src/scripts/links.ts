/** Links to a place on the same page glide there, and open it if it is closed. */
import { barHeight, glide, jump } from './move';
import { set } from './folds';

/** Where the page should stop, so that the bar at the top does not cover the target. */
function placeOf(target: HTMLElement) {
  if (target.id === 'top') return () => 0;
  const room = target.matches('section') ? barHeight() - 1 : barHeight() + 18;
  return () => target.getBoundingClientRect().top + scrollY - room;
}

function go(hash: string, remember = true) {
  const target = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!target) return false;
  const fold = target.matches('.fold') ? target : null;
  if (fold) set(fold, true, false);
  if (remember) {
    try {
      history.replaceState({ y: scrollY }, ''); // so that the Back button returns to the line the visitor was reading
      history.pushState(null, '', hash);
    } catch { /* previews may block this */ }
  }
  if (remember) {
    const focus = fold?.querySelector('button') ?? target;
    if (focus === target && !target.hasAttribute('tabindex')) { target.tabIndex = -1; target.style.outline = 'none'; }
    focus.focus({ preventScroll: true });
  }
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
  if (document.getElementById(location.hash.slice(1))) go(location.hash, false);

  // The week tabs show which week is on the screen
  const tabs = document.querySelectorAll<HTMLAnchorElement>('[data-tabs] a');
  if (tabs.length) {
    const mark = () => {
      const line = barHeight() + innerHeight * 0.25;
      let now = 0;
      tabs.forEach((tab, i) => { if (document.getElementById(tab.hash.slice(1))!.getBoundingClientRect().top <= line) now = i; });
      tabs.forEach((tab, i) => (i === now ? tab.setAttribute('aria-current', 'true') : tab.removeAttribute('aria-current')));
    };
    let asked = false;
    addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; mark(); }); } }, { passive: true });
    mark();
  }

  // A thin line under the bar as soon as the page moves
  const top = document.createElement('i');
  top.style.cssText = 'position:absolute;top:0;width:1px;height:12px';
  document.body.prepend(top);
  new IntersectionObserver(([x]) => document.documentElement.classList.toggle('scrolled', !x.isIntersecting)).observe(top);
}
