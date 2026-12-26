/**
 * Titles that open. This is the one interaction of the site, and it works the same everywhere:
 * tap a title and its details open under it, tap again and they close.
 *
 *   <div data-folds>
 *     <div class="fold on"> <h3><button aria-controls="x">…</button></h3> <div class="body" id="x">…</div> </div>
 *
 * A title can lie inside another one: a day inside its week. Without this script everything is open.
 * With data-folds="one", a wide screen keeps one item open, because the picture beside the list belongs
 * to that item (see src/components/sections/Projects.astro). There, .show is the picture.
 */
import { reduced, settle } from './move';

const wide = matchMedia('(min-width: 67.5em)');
const time = { duration: 300, easing: 'cubic-bezier(0.22, 0.8, 0.3, 1)' };
const canFind = 'onbeforematch' in document.documentElement; // the browser can search inside closed parts

export const button = (fold: Element) => fold.querySelector<HTMLButtonElement>('button[aria-controls]')!;
const bodies = (fold: Element) => [...fold.querySelectorAll<HTMLElement>(':scope > .body')];
/** What opens and closes: the text, and on a small screen also the picture. */
const parts = (fold: Element) => [...fold.querySelectorAll<HTMLElement>(':scope > .body, :scope > .show')].filter((p) => !p.matches('.show') || !wide.matches);
const groupOf = (fold: Element) => fold.closest<HTMLElement>('[data-folds]')!;

function rest(fold: Element) {
  const open = fold.classList.contains('on');
  button(fold).setAttribute('aria-expanded', String(open));
  bodies(fold).forEach((body) => {
    if (open || !canFind) body.removeAttribute('hidden');
    else body.setAttribute('hidden', 'until-found');
  });
}

const heights = (fold: Element) => parts(fold).map((p): [HTMLElement, number] => [p, p.offsetHeight]);

function show(fold: Element, calm: boolean) {
  if (fold.classList.contains('on')) return;
  fold.classList.add('on');
  rest(fold);
  if (calm && !reduced()) heights(fold).forEach(([p, h]) => p.animate({ height: ['0px', `${h}px`] }, time));
}

function hide(fold: Element, calm: boolean) {
  if (!fold.classList.contains('on')) return;
  const were = heights(fold);
  fold.classList.remove('on', 'play');
  button(fold).setAttribute('aria-expanded', 'false');
  if (!calm || reduced()) return rest(fold);
  fold.classList.add('closing');
  const ends = were.map(([p, h]) => p.animate({ height: [`${h}px`, '0px'], visibility: ['visible', 'visible'] }, time).finished);
  Promise.allSettled(ends).then(() => { fold.classList.remove('closing'); rest(fold); });
}

/** Opens an item, and closes its neighbours where only one can be open. */
function open(fold: Element, calm = true) {
  const group = groupOf(fold);
  if (group.dataset.folds === 'one') {
    [...group.children].forEach((other) => {
      other.classList.toggle('shown', other === fold);
      if (other !== fold && wide.matches) hide(other, calm);
    });
    if (!fold.classList.contains('on')) fold.classList.add('play');
  }
  show(fold, calm);
}

/** Opens an item for a link, together with the item it lies in. */
export function openAll(fold: Element) {
  const outer = groupOf(fold).closest('.fold');
  if (outer) openAll(outer);
  open(fold, false);
}

function tap(fold: Element) {
  if (fold.classList.contains('on')) return hide(fold, true);
  const title = button(fold);
  const was = title.getBoundingClientRect();
  open(fold);
  // The parts are still growing, so their full height is the height of what is inside them
  settle(title, was, parts(fold).reduce((sum, p) => sum + [...p.children].reduce((h, x) => h + x.getBoundingClientRect().height, 0), 0));
}

export default function start() {
  document.documentElement.classList.toggle('find', canFind);
  document.querySelectorAll('[data-folds] > .fold').forEach((fold) => {
    rest(fold);
    button(fold).addEventListener('click', () => tap(fold));
    bodies(fold).forEach((body) => body.addEventListener('beforematch', () => open(fold, false)));
  });
}
