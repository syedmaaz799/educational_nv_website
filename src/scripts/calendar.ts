/**
 * The page-a-day calendar beside the syllabus. It turns to the next day by itself and marks this day in the list (.now).
 * A visitor who opens a week sees its first day. A visitor who opens a day sees this day until it is closed again.
 * For visitors who asked for less motion, it does not turn by itself, but it still shows the day that they open.
 * Every page is there from the start. .on is the page on top, and .off is a page that turns over the rings.
 */
import { isLive, isStopped, onStop } from './film';

export default function start() {
  const root = document.querySelector<HTMLElement>('[data-calendar]');
  if (!root) return;
  const pages = [...root.querySelectorAll<HTMLElement>('li')];
  let now = 0;
  let timer = 0;
  let seen = false;
  let over = false;

  const list = root.closest('section')!;
  const mark = () => {
    list.querySelectorAll('.fold.now').forEach((x) => x.classList.remove('now'));
    const day = list.querySelector(`#day-${now + 1}`);
    day?.classList.add('now');
    day?.closest('.week')?.classList.add('now');
  };
  function show(n: number) {
    if (n === now) return;
    const old = pages[now];
    old.classList.remove('on');
    old.classList.add('off');
    window.setTimeout(() => { if (pages[now] !== old) old.classList.remove('off'); }, 760);
    now = n;
    pages[n].classList.remove('off');
    pages[n].classList.add('on');
    mark();
  }
  function wait(ms = 3300) {
    clearTimeout(timer);
    if (!isLive() || !seen || over || isStopped() || list.querySelector('.day.on[id]')) return;
    timer = window.setTimeout(() => { show((now + 1) % pages.length); wait(); }, ms);
  }

  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wait(1600); }, { threshold: 0.4 }).observe(root);
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { over = true; wait(); } });
  root.addEventListener('pointerleave', () => { over = false; wait(); });
  list.addEventListener('opened', (e) => {
    const [what, n] = (e.target as Element).id.split('-');
    if (what === 'day') show(Number(n) - 1);
    if (what === 'week') show(Number(n) * 6 - 6);
    wait();
  });
  list.addEventListener('closed', () => wait());
  mark();
  onStop(() => wait());
}
