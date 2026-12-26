/**
 * Draws the wires between the parts of an example: straight lines with 45-degree corners, like the circuit lines in the crest.
 *
 *   <div data-wires> … <svg class="net"><g class="wire" data-from="chat r .4" data-to="agent l"></g></svg> … </div>
 *
 * "chat r .4" is the part with data-part="chat", its right side, 40% of the way down. Sides: l r t b. Without a number: the middle.
 * "edge l .5" is the left edge of the whole box, and the wire comes from outside it.
 * The lines are measured again when the box changes its size, so they fit the wide and the narrow form.
 */
import { isNarrow } from './film';

interface Port { x: number; y: number; side: string }

const NS = 'http://www.w3.org/2000/svg';
const under = 14; // a wire ends a little under the window, so that no gap opens when the windows move

function boxOf(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let e: HTMLElement | null = el; e && e !== root; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function portOf(say: string, root: HTMLElement): Port | null {
  const [name, side, part = '0.5'] = say.split(' ');
  const p = Number(part);
  if (name === 'edge') {
    const w = root.clientWidth;
    const h = root.clientHeight;
    const far = Math.max(40, ((root.parentElement?.clientWidth ?? w) - w) / 2 + 40); // the edge of what is around the box
    return side === 'l' ? { x: -far, y: h * p, side: 'r' } : side === 'r' ? { x: w + far, y: h * p, side: 'l' } : side === 't' ? { x: w * p, y: -far, side: 'b' } : { x: w * p, y: h + far, side: 't' };
  }
  const el = [...root.querySelectorAll<HTMLElement>(`[data-part="${name}"]`)].find((e) => e.offsetWidth > 0);
  if (!el) return null;
  const b = boxOf(el, root);
  if (side === 'l') return { x: b.x + under, y: b.y + b.h * p, side };
  if (side === 'r') return { x: b.x + b.w - under, y: b.y + b.h * p, side };
  if (side === 't') return { x: b.x + b.w * p, y: b.y + under, side };
  return { x: b.x + b.w * p, y: b.y + b.h - under, side };
}

const r = (n: number) => Math.round(n * 10) / 10;

/** The way from one port to the other, with 45-degree corners. */
export function route(a: Port, b: Port, corner = 16) {
  const flat = (p: Port) => p.side === 'l' || p.side === 'r';
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const sx = Math.sign(dx) || 1;
  const sy = Math.sign(dy) || 1;
  const start = `M${r(a.x)} ${r(a.y)}`;
  const end = `L${r(b.x)} ${r(b.y)}`;
  if (Math.abs(dy) < 2 || Math.abs(dx) < 2) return start + end;
  if (flat(a) && flat(b)) {
    const m = a.x + dx / 2;
    if (Math.abs(dx) > Math.abs(dy) + 24) return `${start}L${r(m - (sx * Math.abs(dy)) / 2)} ${r(a.y)}L${r(m + (sx * Math.abs(dy)) / 2)} ${r(b.y)}${end}`;
    const c = Math.min(corner, Math.abs(dy) / 2, Math.abs(dx) / 2);
    return `${start}L${r(m - sx * c)} ${r(a.y)}L${r(m)} ${r(a.y + sy * c)}L${r(m)} ${r(b.y - sy * c)}L${r(m + sx * c)} ${r(b.y)}${end}`;
  }
  if (!flat(a) && !flat(b)) {
    const m = a.y + dy / 2;
    if (Math.abs(dy) > Math.abs(dx) + 24) return `${start}L${r(a.x)} ${r(m - (sy * Math.abs(dx)) / 2)}L${r(b.x)} ${r(m + (sy * Math.abs(dx)) / 2)}${end}`;
    const c = Math.min(corner, Math.abs(dy) / 2, Math.abs(dx) / 2);
    return `${start}L${r(a.x)} ${r(m - sy * c)}L${r(a.x + sx * c)} ${r(m)}L${r(b.x - sx * c)} ${r(m)}L${r(b.x)} ${r(m + sy * c)}${end}`;
  }
  const c = Math.min(corner, Math.abs(dy), Math.abs(dx));
  return flat(a)
    ? `${start}L${r(b.x - sx * c)} ${r(a.y)}L${r(b.x)} ${r(a.y + sy * c)}${end}`
    : `${start}L${r(a.x)} ${r(b.y - sy * c)}L${r(a.x + sx * c)} ${r(b.y)}${end}`;
}

/** Reads where the parts of an example are. The answer draws the wires: so several examples can be read first, and drawn together. */
function plan(root: HTMLElement): () => void {
  const net = root.querySelector<SVGSVGElement>('.net');
  const [w, h] = [root.clientWidth, root.clientHeight];
  if (!net || !w) return () => {};
  const narrow = isNarrow(root);
  const ways = [...net.querySelectorAll<SVGGElement>('.wire')].map((wire) => {
    const from = portOf((narrow && wire.dataset.fromN) || wire.dataset.from!, root);
    const to = portOf((narrow && wire.dataset.toN) || wire.dataset.to!, root);
    return { wire, d: from && to ? route(from, to) : '' };
  });
  return () => {
    net.setAttribute('viewBox', `0 0 ${w} ${h}`);
    ways.forEach(({ wire, d }) => put(wire, d));
  };
}

function put(wire: SVGGElement, d: string) {
  if (!wire.firstChild) for (const name of ['w0', 'w1', 'w2']) {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('class', name);
    path.setAttribute('pathLength', '1');
    wire.append(path);
  }
  wire.style.display = d ? '' : 'none';
  wire.querySelectorAll('path').forEach((path) => path.setAttribute('d', d));
}

export default function start() {
  const drawn = new Set<HTMLElement>();
  const draw = (roots: Iterable<HTMLElement>) => [...roots].map(plan).forEach((now) => now());
  const watch = new ResizeObserver((list) => draw(list.map((e) => e.target as HTMLElement)));
  // An example far down the page gets its wires a little before it comes to the screen
  const near = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    const root = e.target as HTMLElement;
    near.unobserve(root);
    drawn.add(root);
    watch.observe(root); // the first answer draws them
  }), { rootMargin: '100% 0px 100% 0px' });
  document.querySelectorAll<HTMLElement>('[data-wires]').forEach((root) => near.observe(root));
  document.fonts?.ready.then(() => draw(drawn));
}
