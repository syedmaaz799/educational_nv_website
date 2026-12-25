/** The NV map: choosing a day fills the line up to that day and shows what you make. */
import { reveal } from './ui';

export default function start() {
  type Item = { t: string; m: string; w: number; p: number; s: string; a: number; b: number };
  const root = document.querySelector<HTMLElement>('.hero')!;
  const list: Item[] = JSON.parse(document.getElementById('map-data')!.textContent!);
  const sheet = root.querySelector<HTMLElement>('.day')!;
  const map = root.querySelector<HTMLElement>('.map')!;
  const get = (s: string) => sheet.querySelector<HTMLElement>(s)!;
  const back = root.querySelector<HTMLButtonElement>('[data-back]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-next]')!;
  const wide = map.querySelector<SVGElement>('.wide')!;
  const tall = map.querySelector<SVGElement>('.tall')!;
  let now = 1;

  function show(n: number) {
    now = n;
    const d = list[n - 1];
    sheet.className = `day w${d.w}`;
    sheet.querySelectorAll('[data-n]').forEach((e) => (e.textContent = String(n)));
    get('[data-title]').textContent = d.t;
    get('[data-make]').textContent = d.m;
    get('[data-status]').textContent = d.s;
    get('.squares').querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i < d.p));
    get('[data-open]').setAttribute('href', `#day-${n}`);
    wide.style.setProperty('--p', String(d.a));
    tall.style.setProperty('--p', String(d.b));
    back.disabled = n === 1;
    next.disabled = n === list.length;
  }
  function pick(n: number) {
    const input = map.querySelector<HTMLInputElement>(`input[value="${n}"]`)!;
    input.checked = true;
    show(n);
  }
  map.addEventListener('change', (e) => {
    show(Number((e.target as HTMLInputElement).value));
    reveal(next, get('.makes'));
  });
  const turn = (by: number) => { pick(now + by); reveal(next, get('.day-text')); };
  back.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  // The page already shows Day 1. Only change it when the browser remembers another day.
  const kept = Number(map.querySelector<HTMLInputElement>('input:checked')?.value ?? 1);
  if (kept > 1) pick(kept);
}
