/**
 * Everything that moves or opens starts here, on every page.
 * Keep it as the one bundled script: the builder then places it inside the page, and the site works from any folder,
 * on any host, or by opening the file directly.
 */
import folds from './folds';
import links from './links';
import pictures from './pictures';

for (const start of [folds, links, pictures]) {
  try {
    start();
  } catch (error) {
    console.error(error); // one broken part must not stop the others
  }
}
