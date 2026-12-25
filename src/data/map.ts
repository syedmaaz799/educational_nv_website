/**
 * The NV map: the crest's N and V, with one dot for each learning day.
 * Shapes are worked out here once, so the drawing, the dots and the line always agree.
 */
type Point = [number, number];

const N: Point[] = [[0, 0], [150, 0], [318, 336], [318, 0], [458, 0], [458, 600], [310, 648], [140, 278], [140, 664], [24, 700], [0, 610]];
const V: Point[] = [[506, 0], [642, 0], [756, 372], [866, 0], [1004, 0], [852, 700], [682, 664]];

const A: Point = [70, 606];
const B: Point = [70, 84];
const C: Point = [398, 540];
const D: Point = [398, 84];
const E: Point = [592, 84];
const F: Point = [714, 602];
const G: Point = [820, 602];
const H: Point = [914, 84];

const PAD = 17;
const WIDTH = 1004;
const HEIGHT = 700;

const between = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const run = (a: Point, b: Point, from: number, to: number, of: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => between(a, b, (from + i) / of));
const at = (a: Point, b: Point, ...steps: number[]) => steps.map((t) => between(a, b, t));

const dots: Point[] = [
  ...run(A, B, 0, 3, 3), // days 1 to 4, up the N
  ...at(B, C, 0.195, 0.39, 0.585, 0.775), // days 5 to 8, down the slope
  ...at(C, D, 0, 0.4, 0.7, 1), // days 9 to 12, up again. Uneven, so that 8 and 10 do not touch on small phones
  ...run(E, F, 0, 5, 5), // days 13 to 18, down the V
  ...run(G, H, 0, 5, 5), // days 19 to 24, up to the finish
];

const round = (n: number) => Math.round(n * 100) / 100;

/** `stretch` makes the letters taller, so dots are easier to tap on a phone. */
export function drawMap(stretch = 1) {
  const s = ([x, y]: Point): Point => [x, y * stretch];
  const line = (points: Point[]) => 'M' + points.map((p) => s(p).map(round).join(' ')).join('L');
  const corners = [A, B, C, D, E, F, G, H].map(s);
  const length = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const legs = corners.slice(1).map((p, i) => length(corners[i], p));
  const total = legs.reduce((sum, l) => sum + l, 0);
  const boxW = WIDTH + PAD * 2;
  const boxH = HEIGHT * stretch + PAD * 2;

  const legOf = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 6, 6, 6, 6, 6, 6];
  const placed = dots.map((p, i) => {
    const q = s(p);
    const before = legs.slice(0, legOf[i]).reduce((sum, l) => sum + l, 0);
    return {
      left: round(((q[0] + PAD) / boxW) * 100),
      top: round(((q[1] + PAD) / boxH) * 100),
      along: Math.round(((before + length(corners[legOf[i]], q)) / total) * 10000) / 10000,
    };
  });

  return {
    viewBox: `${-PAD} ${-PAD} ${boxW} ${round(boxH)}`,
    ratio: `${boxW} / ${round(boxH)}`,
    n: line(N) + 'Z',
    v: line(V) + 'Z',
    bridge: { x: 461, y: round(84 * stretch - 20), width: 62, height: 40 },
    wire: line([A, B, C, D, E, F, G, H]),
    dots: placed,
  };
}
