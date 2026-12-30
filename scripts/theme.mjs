/**
 * The colours of the website. src/theme.config.ts says which theme is active, and src/themes/ has the colours of each theme.
 *
 * Styles and markup hold no colours. They name a role, for example var(--c-win), "the inside of a window".
 * The build writes the colour of the active theme into the page. So the other theme is not in the page at all: nothing can flash,
 * and the page stays small. A theme can also have its own rules, after its colours.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const folder = new URL('../src/themes/', import.meta.url);
const role = /var\((--c-[\w-]+)\)/g;

/** Everything that a theme says in its first block: its own colours, such as --gold, and the roles, --c-… */
export function coloursOf(name) {
  const css = readFileSync(new URL(`${name}.css`, folder), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  return new Map([...css.match(/:root\s*\{([^}]*)\}/)[1].matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, key, value]) => [key, value.trim()]));
}

/** Every theme needs the same roles. Otherwise a part would have no colour, and nobody would notice it before a visitor does. */
export function checkThemes() {
  const themes = readdirSync(folder).filter((file) => file.endsWith('.css')).map((file) => [file, [...coloursOf(file.slice(0, -4)).keys()].filter((key) => key.startsWith('--c-'))]);
  const all = new Set(themes.flatMap(([, roles]) => roles));
  const lost = themes.flatMap(([file, roles]) => [...all].filter((key) => !roles.includes(key)).map((key) => `src/themes/${file} has no ${key}`));
  if (lost.length) throw new Error(`The themes do not have the same roles.\n${lost.join('\n')}`);
}

export function theme(name) {
  checkThemes();
  const file = fileURLToPath(new URL(`${name}.css`, folder));
  const paint = (text, colours, names, where) => text.replace(names, (all, key) => {
    if (colours.has(key)) return paint(colours.get(key), colours, names, where);
    if (key.startsWith('--c-')) throw new Error(`${where} asks for the colour ${key}, but src/themes/${name}.css does not have it.`);
    return all;
  });
  return {
    /** Base.astro imports the active theme as "@theme.css" */
    file,
    /** In the styles, the roles become colours. The theme's own colours, such as var(--gold), stay variables in the page. */
    styles: {
      postcssPlugin: 'theme-colours',
      Once(root, { result }) {
        const from = result.opts.from ?? 'A style';
        const colours = coloursOf(name);
        root.walkDecls((rule) => {
          if (rule.prop.startsWith('--c-')) rule.remove();
          else if (rule.value.includes('var(--c-')) rule.value = paint(rule.value, colours, role, from);
        });
        result.messages.push({ type: 'dependency', plugin: 'theme-colours', file, parent: from });
      },
    },
    /** In drawings and in the head of the page, a variable is not possible everywhere. So here it is always the colour itself. */
    markup: {
      name: 'theme-colours',
      transform(code, id) {
        if (!id.includes('.astro') || id.includes('type=style') || !code.includes('var(--c-')) return;
        this.addWatchFile(file);
        const colours = coloursOf(name);
        return { code: code.replace(role, (all) => paint(all, colours, /var\((--[\w-]+)\)/g, id)), map: null };
      },
    },
  };
}
