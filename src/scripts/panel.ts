/**
 * The panel with the details of a project. The content is written once, under its project; the panel borrows it.
 * When the visitor goes to the next project, the old content leaves first. So two projects are never on top of each other.
 */
import { reduced } from './move';

export default function start() {
  const box = document.querySelector<HTMLDialogElement>('[data-panel-box]');
  if (!box) return;
  const links = [...document.querySelectorAll<HTMLElement>('[data-panel]')];
  const title = box.querySelector<HTMLElement>('h3')!;
  const count = box.querySelector<HTMLElement>('.count')!;
  const into = box.querySelector<HTMLElement>('.into')!;
  const inner = box.querySelector<HTMLElement>('.inner2')!;
  const turns = [...box.querySelectorAll<HTMLButtonElement>('[data-turn]')];
  const blocks = links.map((link) => link.closest<HTMLElement>('.block')!);
  const more = blocks.map((b) => b.querySelector<HTMLElement>('.more')!);
  let now = 0;
  let run = 0;

  const name = (n: number) => blocks[(n + blocks.length) % blocks.length].querySelector('h3')!.textContent!;
  const fill = () => {
    const old = into.firstElementChild;
    if (old) blocks[more.indexOf(old as HTMLElement)].append(old);
    into.append(more[now]);
    title.textContent = name(now);
    count.textContent = `Project ${now + 1} of ${blocks.length}`;
    turns.forEach((b) => { b.querySelector('.t1')!.textContent = name(now + Number(b.dataset.turn)); });
    inner.scrollTop = 0;
  };
  const show = (n: number) => { now = n; run++; box.classList.remove('swapping'); fill(); if (!box.open) box.showModal(); inner.focus({ preventScroll: true }); };
  const turn = (way: number) => {
    now = (now + way + blocks.length) % blocks.length;
    const mine = ++run;
    if (reduced()) return fill();
    box.style.setProperty('--way', String(way));
    box.classList.add('swapping');
    setTimeout(() => {
      if (mine !== run) return; // clicked again: only the last one arrives
      fill();
      box.style.setProperty('--way', String(-way));
      void box.offsetWidth;
      box.classList.remove('swapping');
    }, 115);
  };

  links.forEach((link, n) => {
    link.setAttribute('role', 'button');
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (e) => { e.preventDefault(); show(n); });
    link.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); show(n); } });
  });
  turns.forEach((b) => b.addEventListener('click', () => turn(Number(b.dataset.turn))));
  box.querySelector('[data-close]')!.addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
}
