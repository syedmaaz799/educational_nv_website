/**
 * Everything that moves or opens starts here.
 * Keep it as the one bundled script: the builder then places it inside the page, and the site works from any folder,
 * on any host, or by opening the file directly.
 */
import calendar from './calendar';
import films from './film';
import folds from './folds';
import hold from './hold';
import links from './links';
import scenes from './scenes';
import tip from './tip';
import circuit from './circuit';
import panel from './panel';
import tour from './tour';
import wires from './wires';

for (const start of [wires, tour, films, circuit, scenes, tip, panel, calendar, folds, links, hold]) {
  try {
    start();
  } catch (error) {
    console.error(error); // one broken part must not stop the other
  }
}
