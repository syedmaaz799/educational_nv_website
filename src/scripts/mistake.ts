/** Week 1 exercise: find the false line in an AI summary. */
import { mark, reveal } from './ui';

export default function start() {
  const lab = document.querySelector<HTMLElement>('[data-mistake]')!;
  const says = lab.querySelector<HTMLElement>('[data-says]')!;
  const sources = [...lab.querySelectorAll<HTMLElement>('[data-source]')];
  const answers = [...lab.querySelectorAll<HTMLElement>('[data-say]')];

  // The pen loop is drawn at the real size of the line, so it keeps its shape on every screen.
  const pen = lab.querySelector<SVGSVGElement>('.pen')!;
  const loop = pen.querySelector('path')!;
  const shape = loop.getAttribute('d')!;
  new ResizeObserver(() => {
    const { width, height } = pen.getBoundingClientRect();
    if (!width) return;
    let across = false;
    pen.setAttribute('viewBox', `0 0 ${width} ${height}`);
    loop.setAttribute('d', shape.replace(/-?\d+/g, (n) => ((across = !across) ? (+n * width) / 400 : (+n * height) / 100).toFixed(1)));
  }).observe(pen);

  lab.querySelectorAll<HTMLButtonElement>('[data-line]').forEach((button) =>
    button.addEventListener('click', () => {
      const from = Number(button.dataset.from);
      sources.forEach((s, i) => s.classList.toggle('found', i === from));
      const first = !button.matches('.checked, .circled');
      if (button.dataset.right === 'yes') {
        button.classList.add('checked');
        if (first) button.insertAdjacentHTML('beforeend', '<span class="vh"> This line is right.</span>');
      } else {
        button.classList.add('circled');
        if (first) button.insertAdjacentHTML('beforeend', '<span class="vh"> This line is wrong.</span>');
        mark(4);
      }
      says.replaceChildren(...answers[Number(button.dataset.line)].cloneNode(true).childNodes);
      reveal(button, says);
    }),
  );
}
