/** Week 2 exercise: add the parts of a good prompt and watch the answer change. */
import { mark, reveal } from './ui';

export default function start() {
  const lab = document.querySelector<HTMLElement>('[data-prompt]')!;
  const buttons = [...lab.querySelectorAll<HTMLButtonElement>('[data-part]')];
  const reply = lab.querySelector<HTMLElement>('[data-reply]')!;
  const note = lab.querySelector<HTMLElement>('[data-note]')!;
  const weak = lab.querySelector<HTMLElement>('[data-weak]')!;
  const whole = lab.querySelector<HTMLElement>('[data-whole]')!;
  const copied = lab.querySelector<HTMLElement>('[data-copied]')!;
  const chosen = () => buttons.filter((b) => on.has(b.dataset.part as Part));
  const textOf = (b: HTMLElement) => b.querySelector('.t')!.textContent!.trim();
  type Part = 'role' | 'context' | 'task' | 'format' | 'limits';
  const on = new Set<Part>();

  /** Each piece of text says which part of the prompt caused it, so the newest change can be marked. */
  type Piece = { t: string; by: Part[] };
  function build(): { first?: Piece; list: Piece[] } {
    const cafe = on.has('context');
    const noAds = on.has('limits');
    if (!on.has('task')) {
      const list: Piece[] = cafe
        ? [
            { t: 'Marketing for a new café starts with the people who live and work nearby.', by: ['context'] },
            { t: noAds ? 'You can use social media, posters and events.' : 'You can use social media, paid ads, posters and events.', by: noAds ? ['limits'] : [] },
            { t: 'Good marketing helps a café find regular customers.', by: ['context'] },
          ]
        : [
            { t: 'Marketing is how a business tells people about what it sells.', by: [] },
            { t: noAds ? 'There are many kinds: social media, posters and events.' : 'There are many kinds: social media, paid ads, posters and events.', by: noAds ? ['limits'] : [] },
            { t: 'Good marketing helps a business find customers.', by: [] },
          ];
      return { first: on.has('role') ? { t: 'As your coach, I would first ask who you want to reach.', by: ['role'] } : undefined, list };
    }
    const list: Piece[] = cafe
      ? [
          { t: 'Give a free coffee with every first order in opening week.', by: ['context', 'task'] },
          noAds ? { t: 'Ask the shops next door to keep your menu on their counter.', by: ['limits'] } : { t: 'Run a small paid ad for people near the café.', by: ['context', 'task'] },
          { t: 'Start a stamp card: buy nine coffees, get one free.', by: ['context', 'task'] },
          { t: 'Take a tasting tray to the offices on your street.', by: ['context', 'task'] },
          { t: 'Post one photo of the cake of the day.', by: ['context', 'task'] },
        ]
      : [
          { t: 'Post on social media every week.', by: ['task'] },
          noAds ? { t: 'Share posts with another local business.', by: ['limits'] } : { t: 'Run a small paid ad online.', by: ['task'] },
          { t: 'Ask happy customers for reviews.', by: ['task'] },
          { t: 'Give new customers a discount.', by: ['task'] },
          { t: 'Put up posters in your area.', by: ['task'] },
        ];
    return { first: on.has('role') ? { t: 'As your coach, I would start with the first idea. It is easy, and people can try it on day one.', by: ['role'] } : undefined, list };
  }

  const notes: Record<Part, string> = {
    role: 'Role: the AI now speaks like a coach and gives you advice.',
    context: 'Context: the answer is now about your café and not about every business.',
    task: 'Task: you asked for 5 ideas, so you get 5 ideas and no essay.',
    format: 'Format: the same answer is now a numbered list that is easy to read.',
    limits: 'Limits: the paid ads are gone, because you said no to them.',
  };

  function draw(newest?: Part) {
    const { first, list } = build();
    const piece = (p: Piece) => {
      const span = document.createElement(newest && (p.by.includes(newest) || newest === 'format') && on.has(newest) ? 'mark' : 'span');
      span.textContent = p.t;
      return span;
    };
    const nodes: HTMLElement[] = [];
    if (first) { const p = document.createElement('p'); p.append(piece(first)); nodes.push(p); }
    if (on.has('format')) {
      const ol = document.createElement('ol');
      list.forEach((l) => { const li = document.createElement('li'); li.append(piece(l)); ol.append(li); });
      nodes.push(ol);
    } else {
      const p = document.createElement('p');
      const parts = list.map(piece);
      // The space goes inside the mark when both neighbours are marked, so the mark runs on without gaps.
      parts.forEach((part, i) => {
        const both = part.tagName === 'MARK' && parts[i + 1]?.tagName === 'MARK';
        if (both) part.append(' ');
        p.append(part, both ? '' : ' ');
      });
      nodes.push(p);
    }
    reply.replaceChildren(...nodes);
    weak.classList.toggle('crossed', on.has('task'));
    // Phones show the prompt as one text. The newest sentence is marked there too, so the visitor sees what caused the change.
    whole.replaceChildren(...chosen().flatMap((b) => {
      const span = document.createElement('span');
      span.textContent = textOf(b);
      span.classList.toggle('new', b.dataset.part === newest);
      return [span, ' '];
    }));
    if (on.size === 5) note.textContent = 'All five parts are in. It is the same AI, and now the answer is something you could use.';
    else if (newest && on.has(newest)) note.textContent = notes[newest];
    else if (on.size === 0) note.textContent = 'This answer is correct, but it does not help anyone in particular.';
    else note.textContent = 'You took a part out. Look at what the answer lost.';
    if (on.size >= 3) mark(7);
  }

  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const part = b.dataset.part as Part;
      const add = !on.has(part);
      add ? on.add(part) : on.delete(part);
      b.setAttribute('aria-pressed', String(add));
      copied.textContent = '';
      draw(part);
      reveal(matchMedia('(max-width: 43.6875em)').matches ? b.closest('ul')! : b, note);
    }),
  );

  lab.querySelector('[data-copy]')!.addEventListener('click', async () => {
    const text = [...(on.has('task') ? [] : ['Write about marketing.']), ...chosen().map(textOf)].join(' ');
    try {
      await navigator.clipboard.writeText(text);
      copied.textContent = 'Copied. Paste it into any AI assistant and try it.';
    } catch {
      copied.textContent = 'Your browser did not allow copying. You can select the text and copy it.';
    }
  });
}
