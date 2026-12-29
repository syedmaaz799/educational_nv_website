/**
 * Plays the examples like small films. The HTML holds the finished picture; this script only says when each part appears.
 *
 *   data-film="12"        on the root: the film is 12 seconds long, then it starts again (data-film-n: on a phone)
 *   data-in="1.2"         the part appears after 1.2 seconds. "1.2-4": it also leaves after 4. "1-2 5-6": it comes twice
 *   data-type="0.8"       its text is typed from 0.8 seconds on. data-pace="30": letters in a second. data-by="word": like an AI answer
 *                         data-line: a field with one line. The styles get the typed part as --typed, and move a long text to the left
 *   data-do="0:shut 3:open"   its data-now attribute changes at these seconds
 *   data-in-n, data-type-n, data-do-n   the same for the narrow form on a phone, when it has its own timing
 *
 *   data-first="3"        on the root: the very first time, the film begins at this second. So nobody meets an empty picture
 *
 * How a part looks before its moment is in src/styles/pictures.css (.up, .drop, .pop and so on).
 * A film is prepared when it comes near the screen, not when the page opens. That keeps the start of the page fast.
 * A film runs only while it is on the screen. Visitors who asked for less motion see the finished picture.
 */
interface Typed { el: HTMLElement; at: number; pace: number; words: boolean; line: boolean; full: string; a: Text; b: Text; n: number }
interface Cue { at: number; run: () => void }

const root = document.documentElement;
export const isLive = () => root.classList.contains('live');

/** Is the narrow form of an example on the screen? The styles decide it (--narrow in pictures.css and Hero.astro), and only they know the width. */
export const isNarrow = (el: Element) => getComputedStyle(el).getPropertyValue('--narrow').trim() === '1';

const running = new Set<Film>();
let last = 0;
let asked = false;
function frame(now: number) {
  const dt = Math.min(0.08, Math.max(0, (now - last) / 1000));
  last = now;
  running.forEach((film) => film.step(dt));
  if (running.size) requestAnimationFrame(frame);
  else asked = false;
}
function wake() {
  if (asked) return;
  asked = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

export class Film {
  time = 0;
  long = 10;
  /** Called at the end. Without it the film starts again by itself. */
  onEnd?: () => void;
  /** Called on every frame, with the part of the film that is over: 0 to 1. */
  onStep?: (part: number) => void;
  /** Only these seconds play, again and again. Everything that comes in them must also leave before they end. */
  loop?: [number, number];
  private cues: Cue[] = [];
  private next = 0;
  private typed: Typed[] = [];
  private narrow?: boolean;
  private ending = 0;
  private wanted = false;
  private met = false;
  /** A locked film waits, also when it is on the screen: its project is not switched on. */
  locked = false;

  constructor(readonly el: HTMLElement) {}

  /** Makes the typed texts ready: the part that is typed already, and the rest, which keeps its space. */
  private split() {
    this.el.querySelectorAll<HTMLElement>('[data-type]').forEach((t) => {
      const full = t.textContent!.trim().replace(/^(.{16,}) (\S{1,9})$/, '$1\u00a0$2'); // the last two words of a longer text stay together
      const a = Object.assign(document.createElement('span'), { className: 'typed-a' });
      const b = Object.assign(document.createElement('span'), { className: 'typed-b' });
      t.replaceChildren(a, b);
      t.classList.add('ready');
      const texts = { a: a.appendChild(new Text(full)), b: b.appendChild(new Text('')) };
      this.typed.push({ el: t, at: 0, pace: Number(t.dataset.pace ?? 30), words: t.dataset.by === 'word', line: 'line' in t.dataset, full, ...texts, n: full.length });
    });
  }

  /** Reads the times. The narrow form can have its own. This comes before every change, because it asks for a size. */
  private read(narrow = this.isNarrow()) {
    if (narrow === this.narrow) return;
    if (this.narrow === undefined) this.split();
    this.narrow = narrow;
    const say = (e: HTMLElement | SVGElement, name: string) => (narrow && e.dataset[`${name}N`]) || e.dataset[name];
    this.long = Number(say(this.el, 'film') ?? 10);
    this.cues = [];
    this.el.querySelectorAll<HTMLElement | SVGElement>('[data-in]').forEach((e) => {
      say(e, 'in')!.split(' ').forEach((span) => {
        const [from, to] = span.split('-').map(Number);
        this.cues.push({ at: from, run: () => e.classList.add('in') });
        if (to) this.cues.push({ at: to, run: () => e.classList.remove('in') });
      });
    });
    this.el.querySelectorAll<HTMLElement | SVGElement>('[data-do]').forEach((e) => {
      say(e, 'do')!.split(' ').forEach((step) => {
        const [at, now] = step.split(':');
        this.cues.push({ at: Number(at), run: () => { e.dataset.now = now; } });
      });
    });
    // A message that runs along a wire that is already on: data-run="4.2 6" (forward), data-back="5" (back)
    (['run', 'back'] as const).forEach((way) => this.el.querySelectorAll<SVGElement>(`[data-${way}]`).forEach((e) => {
      say(e, way)!.split(' ').map(Number).forEach((at) => {
        this.cues.push({ at, run: () => e.classList.add(way === 'run' ? 'run-it' : 'run-back') });
        this.cues.push({ at: at + 0.64, run: () => e.classList.remove('run-it', 'run-back') });
      });
    }));
    this.typed.forEach((t) => { t.at = Number(say(t.el, 'type')); });
    this.cues.sort((x, y) => x.at - y.at);
  }

  /** The film is the box that is measured, so the answer stands on what is inside it. */
  isNarrow() { return isNarrow(this.el.firstElementChild ?? this.el); }

  private write(t: Typed, n: number) {
    if (n === t.n) return;
    t.n = n;
    t.a.data = t.full.slice(0, n);
    t.b.data = t.full.slice(n);
    if (t.line) t.el.style.setProperty('--typed', (n / t.full.length).toFixed(3));
  }

  /** Back to the start, at once. */
  reset() {
    const { el } = this;
    this.read();
    el.classList.add('cut');
    el.classList.remove('out', 'done');
    this.time = this.next = this.ending = 0;
    el.querySelectorAll('.in, .run-it, .run-back, .typing').forEach((e) => e.classList.remove('in', 'run-it', 'run-back', 'typing'));
    this.typed.forEach((t) => this.write(t, 0));
    this.due();
    void el.offsetWidth; // the start must be on the screen before anything moves
    el.classList.remove('cut');
  }

  /** The finished picture, at once. */
  finish() { finishAll([this]); }
  end(narrow: boolean) {
    this.read(narrow);
    this.stop();
    this.el.classList.add('cut', 'done');
    this.el.classList.remove('out');
    this.met = true;
    this.ending = 0;
    this.typed.forEach((t) => { this.write(t, t.full.length); t.el.classList.remove('typing'); });
    this.cues.forEach((c) => c.run());
    this.time = this.long;
  }

  /** Jumps to a second of the film, at once. */
  seek(time: number) {
    this.reset();
    this.el.classList.add('cut');
    this.time = time;
    this.due();
    this.typed.forEach((t) => this.write(t, t.at > time ? 0 : Math.min(t.full.length, Math.floor((time - t.at) * t.pace))));
    void this.el.offsetWidth;
    this.el.classList.remove('cut');
  }

  /** Moves to another second without a cut: only what is different there changes, and it changes smoothly. */
  go(time: number) {
    const { el } = this;
    this.read();
    el.classList.remove('out', 'done');
    this.met = true;
    this.next = this.ending = 0;
    this.time = time;
    el.querySelectorAll('.in, .run-it, .run-back, .typing').forEach((e) => e.classList.remove('in', 'run-it', 'run-back', 'typing'));
    this.due();
    this.typed.forEach((t) => this.write(t, t.at > time ? 0 : Math.min(t.full.length, Math.floor((time - t.at) * t.pace))));
  }

  /** The picture before the film runs for the first time. */
  ready() {
    if (this.met) return;
    this.met = true;
    const first = Number(this.el.dataset.first ?? 0);
    if (first) this.seek(first); else this.reset();
  }

  private due() {
    while (this.next < this.cues.length && this.cues[this.next].at <= this.time) this.cues[this.next++].run();
  }

  step(dt: number) {
    if (this.ending) {
      this.ending -= dt;
      if (this.ending <= 0) this.reset();
      return;
    }
    this.time += dt;
    this.due();
    for (const t of this.typed) {
      if (t.at > this.time || (t.n === t.full.length && !t.el.classList.contains('typing'))) continue;
      let n = Math.min(t.full.length, Math.floor((this.time - t.at) * t.pace) + 1);
      if (t.words && n < t.full.length) n = t.full.lastIndexOf(' ', n) + 1;
      this.write(t, n);
      t.el.classList.toggle('typing', n < t.full.length || this.time < t.at + t.full.length / t.pace + 0.35);
    }
    if (this.loop && this.time >= this.loop[1]) return this.go(this.loop[0]);
    this.onStep?.(Math.min(1, this.time / this.long));
    if (this.time < this.long) return;
    if (this.onEnd) return this.onEnd();
    this.ending = 0.36;
    this.el.classList.add('out');
  }

  play() {
    this.wanted = true;
    if (!isLive() || this.locked || running.has(this)) return;
    if (stopped) { if (!this.time) this.finish(); return; } // paused by the visitor: show the finished picture instead of an empty one
    this.ready();
    if (!this.time || this.el.classList.contains('done')) this.reset();
    this.el.classList.add('run');
    running.add(this);
    wake();
  }

  /** The finished picture fades away, and the film starts from the beginning. */
  again() {
    this.wanted = true;
    if (!isLive() || this.locked || stopped) return;
    this.met = true;
    this.ending = 0.36;
    this.el.classList.add('out', 'run');
    running.add(this);
    wake();
  }

  stop() {
    this.wanted = false;
    this.halt();
  }

  halt() {
    running.delete(this);
    this.el.classList.remove('run');
  }

  lock() { this.locked = true; this.halt(); }
  unlock() { this.locked = false; if (this.wanted) this.play(); }

  get waiting() { return this.wanted; }
}

/** The finished pictures of several films. First all sizes are read, then everything is changed: so the browser measures the page only once. */
export function finishAll(films: Film[]) {
  if (!films.length) return;
  const narrow = films.map((film) => film.isNarrow());
  films.forEach((film, i) => film.end(narrow[i]));
  void films[0].el.offsetWidth;
  films.forEach((film) => film.el.classList.remove('cut'));
}

/* ---------- The visitor can stop all movement ---------- */
let stopped = false;
const all: Film[] = [];
const told: ((stopped: boolean) => void)[] = [];
export const isStopped = () => stopped;
export const onStop = (tell: (stopped: boolean) => void) => { told.push(tell); };
export function stopAll(now: boolean) {
  stopped = now;
  root.classList.toggle('still', now);
  all.forEach((film) => { if (now) film.halt(); else if (film.waiting) film.play(); });
  told.forEach((tell) => tell(now));
}

/** Makes a film out of an element, and remembers it for the Pause button. */
export function filmOf(el: HTMLElement) {
  const film = new Film(el);
  all.push(film);
  return film;
}

/**
 * A film with chapters: buttons that name its parts and bring the visitor to them.
 *   <div data-chapters> <button data-chapter="6.6">Explain</button> … <div class="film" data-film="33">…</div> </div>
 * A jump first clears the picture, so an old and a new part never lie on each other.
 */
function chapters(root: HTMLElement, film: Film) {
  const buttons = [...root.querySelectorAll<HTMLElement>('[data-chapter]')];
  const starts = buttons.map((b) => Number(b.dataset.chapter));
  const lines = buttons.map((b) => b.querySelector<HTMLElement>('.line i'));
  let now = -1;
  const mark = (n: number) => {
    if (n === now) return;
    now = n;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    lines.forEach((line) => { if (line) line.style.transform = ''; });
  };
  film.onStep = () => {
    const n = starts.findLastIndex((s) => s <= film.time + 0.01);
    mark(n);
    const end = starts[n + 1] ?? film.long;
    const line = lines[n];
    if (line) line.style.transform = `scaleX(${Math.min(1, (film.time - starts[n]) / (end - starts[n]))})`;
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    mark(i);
    film.seek(starts[i]);
    film.play();
  }));
  mark(0);
}

const films = new Map<Element, Film>();
export const filmAt = (el: Element) => films.get(el);
const sight = 'IntersectionObserver' in window && new IntersectionObserver((list) => list.forEach((e) => {
  const film = films.get(e.target)!;
  if (e.isIntersecting) film.play(); else film.stop();
}), { rootMargin: '-14% 0px -18% 0px' });

/** A little before a film comes to the screen, its first picture is made. */
const near = 'IntersectionObserver' in window && new IntersectionObserver((list) => list.forEach((e) => {
  if (!e.isIntersecting) return;
  films.get(e.target)!.ready();
  (near as IntersectionObserver).unobserve(e.target);
}), { rootMargin: '70% 0px 70% 0px' });

/** Plays every film that is on the screen. Films with data-by-hand are started by another script. */
export default function start() {
  if (!isLive() || !sight || !near) return;
  document.querySelectorAll<HTMLElement>('[data-film]:not([data-by-hand])').forEach((el) => {
    const film = filmOf(el);
    films.set(el, film);
    near.observe(el);
    sight.observe(el);
    const root = el.closest<HTMLElement>('[data-chapters]');
    if (root) chapters(root, film);
  });
}
