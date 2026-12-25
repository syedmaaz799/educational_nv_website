/** Projects: one is open at a time. On wide screens the open one sits beside the list. */
import { reveal } from './ui';

export default function start() {
  const box = document.querySelector<HTMLElement>('[data-projects]')!;
  const rows = [...box.querySelectorAll<HTMLElement>('.row')];
  const panels = [...box.querySelectorAll<HTMLElement>('.panel')];
  const wide = matchMedia('(min-width: 62.5em)');

  function show(index: number) {
    rows.forEach((row, i) => {
      row.classList.toggle('open', i === index);
      panels[i].classList.toggle('open', i === index);
      row.querySelector('button')!.setAttribute('aria-expanded', String(i === index));
    });
  }
  rows.forEach((row, i) => {
    row.querySelector('button')!.addEventListener('click', () => {
      const wasOpen = row.classList.contains('open');
      if (wasOpen && wide.matches) return;
      const before = row.getBoundingClientRect().top;
      show(wasOpen ? -1 : i);
      // Closing a project above this one must not move the row away from the finger.
      const moved = row.getBoundingClientRect().top - before;
      if (Math.abs(moved) > 1) scrollBy({ top: moved, behavior: 'instant' });
      if (!wasOpen && !wide.matches) reveal(row, panels[i].querySelector('.drawing')!);
    });
  });
  const oneOpen = () => { if (wide.matches && !box.querySelector('.row.open')) show(0); };
  wide.addEventListener('change', oneOpen);
}
