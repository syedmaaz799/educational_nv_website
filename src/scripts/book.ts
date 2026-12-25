/** Week 4 exercise: compare an AI with and without the handbook. */
import { follow, reduced, wait, mark } from './ui';

export default function start() {
  const lab = document.querySelector<HTMLElement>('[data-book]')!;
  type Ask = { q: string; s: number; plain: string; good: string; note: string; src: string };
  const asks: Ask[] = JSON.parse(document.getElementById('asks-data')!.textContent!);
  const get = (s: string) => lab.querySelector<HTMLElement>(s)!;
  const sections = [...lab.querySelectorAll<HTMLElement>('[data-section]')];
  /** Where the answer came from, as a link to that place in the handbook. */
  const source = (text: string) => {
    if (!text) return ['Nothing found in the handbook'];
    const link = document.createElement('a');
    link.href = '#handbook';
    link.textContent = text;
    return ['Found in ', link];
  };
  let turn = 0;
  lab.addEventListener('change', async (e) => {
    const id = ++turn;
    const a = asks[Number((e.target as HTMLInputElement).value)];
    sections.forEach((s) => s.classList.remove('hit'));
    get('[data-plain]').textContent = a.plain;
    get('[data-good]').textContent = '';
    get('[data-src]').textContent = 'Looking in the handbook…';
    get('[data-note]').textContent = '';
    void lab.offsetWidth;
    const show = follow();
    show(get('.asks label'), get('.answers'));
    if (!reduced()) await wait(350);
    if (id !== turn) return;
    if (a.s >= 0) sections[a.s].classList.add('hit');
    if (!reduced()) await wait(900);
    if (id !== turn) return;
    get('[data-good]').textContent = a.good;
    get('[data-src]').replaceChildren(...source(a.src));
    get('[data-note]').textContent = a.note;
    show(get('.asks label'), get('.answers'));
    mark(19, 21);
  });
}
