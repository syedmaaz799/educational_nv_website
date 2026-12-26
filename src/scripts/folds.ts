/**
 * Titles that open, for the full syllabus and the questions: tap a title and its details open under it, tap again and they close.
 *
 *   <div data-folds>
 *     <div class="fold"> <h3><button aria-controls="x">…</button></h3> <div class="body" id="x">…</div> </div>
 *
 * A title can lie inside another one: a day inside its week. Without this script everything is open.
 * data-open-wide on a .fold: it is open from the start on a wide screen.
 * When something opens or closes, it sends the event "opened" or "closed" (the calendar in calendar.ts listens to it).
 */
import { reduced, settle } from './move';

const time = { duration: 300, easing: 'cubic-bezier(0.22, 0.8, 0.3, 1)' };
const canFind = 'onbeforematch' in document.documentElement; // the browser can search inside closed parts

export const button = (fold: Element) => fold.querySelector<HTMLButtonElement>('button[aria-controls]')!;
const body = (fold: Element) => fold.querySelector<HTMLElement>(':scope > .body')!;

function rest(fold: Element) {
  const open = fold.classList.contains('on');
  button(fold).setAttribute('aria-expanded', String(open));
  if (open || !canFind) body(fold).removeAttribute('hidden');
  else body(fold).setAttribute('hidden', 'until-found');
}

function open(fold: Element, calm = true) {
  if (fold.classList.contains('on')) return;
  fold.classList.add('on');
  rest(fold);
  const b = body(fold);
  if (calm && !reduced()) b.animate({ height: ['0px', `${b.offsetHeight}px`] }, time);
  fold.dispatchEvent(new CustomEvent('opened', { bubbles: true }));
}

function close(fold: Element) {
  const b = body(fold);
  const was = b.offsetHeight;
  fold.classList.remove('on');
  button(fold).setAttribute('aria-expanded', 'false');
  fold.dispatchEvent(new CustomEvent('closed', { bubbles: true }));
  if (reduced()) return rest(fold);
  fold.classList.add('closing');
  b.animate({ height: [`${was}px`, '0px'], visibility: ['visible', 'visible'] }, time).finished.catch(() => {}).then(() => { fold.classList.remove('closing'); rest(fold); });
}

/** Opens an item for a link, together with the item it lies in. */
export function openAll(fold: Element) {
  const outer = fold.closest('[data-folds]')!.closest('.fold');
  if (outer) openAll(outer);
  open(fold, false);
}

function tap(fold: Element) {
  if (fold.classList.contains('on')) return close(fold);
  const title = button(fold);
  const was = title.getBoundingClientRect();
  open(fold);
  // The part is still growing, so its full height is the height of what is inside it
  settle(title, was, [...body(fold).children].reduce((h, x) => h + x.getBoundingClientRect().height, 0));
}

export default function start() {
  document.documentElement.classList.toggle('find', canFind);
  const wide = matchMedia('(min-width: 67.5em)').matches;
  document.querySelectorAll<HTMLElement>('[data-folds] > .fold').forEach((fold) => {
    if (wide && 'openWide' in fold.dataset) fold.classList.add('on');
    rest(fold);
    button(fold).addEventListener('click', () => tap(fold));
    body(fold).addEventListener('beforematch', () => open(fold, false));
  });
}
