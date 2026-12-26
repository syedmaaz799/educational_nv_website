/**
 * A short answer beside a thing on the screen: <button data-tip="What it is for" data-days="Days 1 to 5">.
 * A pointer or the keyboard shows it at once, a tap shows it until the next tap. Screen readers read the same words in the button itself.
 * One box, [data-tip-box], stands under or over the button, and never outside the screen.
 */
export default function start() {
  const box = document.querySelector<HTMLElement>('[data-tip-box]');
  if (!box) return;
  const root = box.parentElement!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-tip]')];
  let now: HTMLButtonElement | null = null;

  const hide = () => { now = null; box.classList.remove('on'); };
  const show = (b: HTMLButtonElement) => {
    if (b === now) return;
    now = b;
    const [name, text, days] = [...box.children];
    name.textContent = b.querySelector('.name')!.textContent;
    text.textContent = b.dataset.tip!;
    days.textContent = b.dataset.days ?? '';
    const outer = root.getBoundingClientRect();
    const tile = b.querySelector('.tile')!.getBoundingClientRect();
    const low = tile.bottom + box.offsetHeight + 40 > innerHeight || b.closest('.job.low') !== null;
    const middle = tile.left + tile.width / 2;
    const half = box.offsetWidth / 2;
    const left = Math.min(document.documentElement.clientWidth - 16 - box.offsetWidth, Math.max(16, middle - half));
    box.classList.toggle('up', low);
    box.style.left = `${left - outer.left}px`;
    box.style.top = `${(low ? tile.top - box.offsetHeight - 16 : tile.bottom + 16) - outer.top}px`;
    box.style.setProperty('--from', `${middle - left}px`);
    box.classList.add('on');
  };

  buttons.forEach((b) => {
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(b); });
    b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) show(b); });
    b.addEventListener('blur', hide);
    b.addEventListener('click', () => { if (now === b && !b.matches(':hover')) hide(); else show(b); });
  });
  document.addEventListener('pointerdown', (e) => { if (now && !(e.target as Element).closest('[data-tip]')) hide(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
}
