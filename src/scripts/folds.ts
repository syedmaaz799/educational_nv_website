/**
 * Titles that open. This is the one interaction of the site, and it works the same everywhere:
 * tap a title and its details open under it, tap again and they close.
 *
 *   <div data-folds>
 *     <div class="fold on"> <h3><button aria-controls="x">…</button></h3> <div class="body" id="x">…</div> </div>
 *
 * Without this script everything is open. With data-folds="one", a wide screen keeps one item open,
 * because the picture beside the list belongs to that item (see src/components/home/Build.astro).
 */
import { reduced, reveal } from './move';

const wide = matchMedia('(min-width: 67.5em)');
const time = { duration: 300, easing: 'cubic-bezier(0.22, 0.8, 0.3, 1)' };
const canFind = 'onbeforematch' in document.documentElement; // the browser can search inside closed parts

const button = (fold: Element) => fold.querySelector<HTMLButtonElement>('button[aria-controls]')!;
/** What opens and closes: the text, and on a small screen also the picture. */
const parts = (fold: Element) => [...fold.querySelectorAll<HTMLElement>(':scope > .body, :scope > .show')].filter((p) => !p.matches('.show') || !wide.matches);

function rest(fold: Element) {
  const body = fold.querySelector<HTMLElement>(':scope > .body')!;
  const open = fold.classList.contains('on');
  button(fold).setAttribute('aria-expanded', String(open));
  if (open || !canFind) body.removeAttribute('hidden');
  else body.setAttribute('hidden', 'until-found');
}

export function set(fold: Element, open: boolean, calm = true) {
  if (fold.classList.contains('on') === open) return;
  const move = calm && !reduced();
  if (open) {
    fold.classList.add('on');
    rest(fold);
    if (move) parts(fold).forEach((p) => p.animate({ height: ['0px', `${p.offsetHeight}px`] }, time));
  } else {
    const heights = parts(fold).map((p): [HTMLElement, number] => [p, p.offsetHeight]);
    fold.classList.remove('on', 'play');
    button(fold).setAttribute('aria-expanded', 'false');
    if (!move) return rest(fold);
    const ends = heights.map(([p, h]) => p.animate({ height: [`${h}px`, '0px'], visibility: ['visible', 'visible'] }, time).finished);
    Promise.allSettled(ends).then(() => rest(fold));
  }
}

function tap(fold: Element) {
  const group = fold.closest<HTMLElement>('[data-folds]')!;
  const open = !fold.classList.contains('on');
  if (open && group.dataset.folds === 'one') {
    group.querySelectorAll('.fold').forEach((other) => {
      other.classList.toggle('shown', other === fold);
      if (other !== fold && wide.matches) set(other, false);
    });
    fold.classList.add('play');
  }
  set(fold, open);
  if (open) reveal(fold, fold);
}

export default function start() {
  document.documentElement.classList.toggle('find', canFind);
  document.querySelectorAll('[data-folds] .fold').forEach((fold) => {
    rest(fold);
    button(fold).addEventListener('click', () => tap(fold));
    fold.querySelector('.body')!.addEventListener('beforematch', () => set(fold, true, false));
  });

  // "Open all" on the syllabus page
  document.querySelectorAll<HTMLButtonElement>('[data-open-all]').forEach((all) => {
    const folds = [...document.querySelectorAll('[data-folds] .fold')];
    const say = () => { all.textContent = folds.every((f) => f.classList.contains('on')) ? 'Close all days' : 'Open all days'; };
    all.hidden = false;
    all.addEventListener('click', () => {
      const open = !folds.every((f) => f.classList.contains('on'));
      folds.forEach((f) => set(f, open, false));
      say();
    });
    document.addEventListener('click', () => requestAnimationFrame(say));
  });
}
