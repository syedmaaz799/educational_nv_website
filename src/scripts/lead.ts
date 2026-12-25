/** Week 3 exercise: follow one message through the lead assistant. */
import { follow, reduced, wait, mark, Trace } from './ui';

export default function start() {
  const lab = document.querySelector<HTMLFormElement>('[data-lead]')!;
  const leads: { id: string; label: string; why: string; out: string[] }[] = JSON.parse(document.getElementById('leads-data')!.textContent!);
  const line = new Trace(lab.querySelector<HTMLElement>('[data-line]')!);
  const slips = [...lab.querySelectorAll<HTMLElement>('[data-slip]')];
  const stops = [...lab.querySelectorAll<HTMLElement>('.stop')];
  const nodes = stops.map((s) => s.querySelector<HTMLElement>('.node')!);
  const outs = stops.map((s) => s.querySelector<HTMLElement>('[data-out]')!);
  const status = lab.querySelector<HTMLElement>('[data-status]')!;
  let turn = 0;

  function reset() {
    turn++;
    line.clear();
    slips.forEach((s) => s.classList.remove('read', 'judged'));
    stops.forEach((s) => s.classList.remove('skipped'));
    nodes.forEach((n) => n.classList.remove('on'));
    outs.forEach((o) => (o.textContent = ''));
    status.textContent = '';
  }
  lab.addEventListener('change', () => {
    reset();
    const id = new FormData(lab).get('lead');
    slips.forEach((s) => s.setAttribute('aria-hidden', String(s.dataset.slip !== id)));
  });
  lab.addEventListener('submit', async (e) => {
    e.preventDefault();
    reset();
    const id = turn;
    const gone = () => id !== turn;
    const show = follow();
    const lead = leads.find((l) => l.id === new FormData(lab).get('lead'))!;
    const slip = slips.find((s) => s.dataset.slip === lead.id)!;
    void slip.offsetWidth;
    slip.classList.add('read');
    if (!reduced()) await wait(1450);
    if (gone()) return;
    slip.classList.add('judged');
    if (!reduced()) await wait(900);
    if (gone()) return;
    await show(stops[0], stops[stops.length - 1]);
    for (let i = 0; i < stops.length; i++) {
      if (gone()) return;
      if (!lead.out[i]) {
        stops[i].classList.add('skipped');
        outs[i].textContent = 'Not needed this time.';
        break;
      }
      if (i > 0) await line.run(() => [line.at(nodes[i - 1]), line.at(nodes[i])]);
      if (gone()) return;
      nodes[i].classList.add('on');
      outs[i].textContent = lead.out[i];
      show(stops[Math.max(0, i - 1)], stops[i]); // on a small screen the line is longer than the screen
      if (!reduced()) await wait(420);
    }
    if (gone()) return;
    status.textContent = `${lead.label}. ${lead.why} ${lead.out.filter(Boolean).join(' ')}`;
    mark(17, 18);
  });
}
