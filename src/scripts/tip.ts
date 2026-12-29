/**
 * A short answer beside a thing on the screen: <button data-tip="What it is for" data-days="Days 1 to 5">.
 * A pointer or the keyboard shows it at once, a tap shows it until the next tap. Screen readers read the same words in the button itself.
 * One box, [data-tip-box], stands under or over the button, and never outside the screen.
 *
 * A mouse must really move onto a tool. When the page scrolls, tools pass under a resting mouse, and none of them answers. A mouse
 * also gets no answer from a logo that is still on its way to its place (data-logos, see toolboard in scenes.ts). Keys, clicks and taps always do.
 */
import { isLive } from './film';

export default function start() {
  const box = document.querySelector<HTMLElement>('[data-tip-box]');
  if (!box) return;
  const root = box.parentElement!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-tip]')];
  let now: HTMLButtonElement | null = null;
  let over: HTMLButtonElement | null = null; // the tool that the mouse points at
  let [x, y] = [NaN, NaN]; // where the mouse was last

  const hide = () => { now = null; box.classList.remove('on'); };
  const show = (b: HTMLButtonElement) => {
    if (b === now) return;
    now = b;
    const [name, text, days] = [...box.children];
    name.textContent = b.querySelector('.name')!.textContent;
    text.textContent = b.dataset.tip!;
    days.textContent = b.dataset.days ?? '';
    const outer = root.getBoundingClientRect();
    const own = b.getBoundingClientRect();
    const tile = b.querySelector<HTMLElement>('.tile')!; // its place in the button, also when the logo itself is still away or a little larger
    const top = own.top + tile.offsetTop;
    const bottom = top + tile.offsetHeight;
    const low = bottom + box.offsetHeight + 40 > innerHeight || b.closest('.job.low') !== null;
    const middle = own.left + tile.offsetLeft + tile.offsetWidth / 2;
    const half = box.offsetWidth / 2;
    const left = Math.min(document.documentElement.clientWidth - 16 - box.offsetWidth, Math.max(16, middle - half));
    box.classList.toggle('up', low);
    box.style.left = `${left - outer.left}px`;
    box.style.top = `${(low ? top - box.offsetHeight - 16 : bottom + 16) - outer.top}px`;
    box.style.setProperty('--from', `${middle - left}px`);
    box.classList.add('on');
  };

  const atHome = (b: HTMLElement) => !isLive() || b.closest<HTMLElement>('.job')!.dataset.logos === 'settled';
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || (e.clientX === x && e.clientY === y)) return; // after a scroll, some browsers send a movement that never was
    [x, y] = [e.clientX, e.clientY];
    const b = (e.target as Element).closest?.<HTMLButtonElement>('[data-tip]') ?? null;
    if (!b || b === over || !atHome(b)) return;
    over = b;
    b.classList.add('over');
    show(b);
  }, { passive: true });
  buttons.forEach((b) => {
    b.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      over = null;
      b.classList.remove('over');
      hide();
    });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) show(b); });
    b.addEventListener('blur', hide);
    b.addEventListener('click', () => { if (now === b && !b.matches(':hover')) hide(); else show(b); });
  });
  document.addEventListener('pointerdown', (e) => { if (now && !(e.target as Element).closest('[data-tip]')) hide(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
}
