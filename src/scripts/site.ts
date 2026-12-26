/**
 * Everything that moves or opens starts here.
 * Keep it as the one bundled script: the builder then places it inside the page, and the site works from any folder,
 * on any host, or by opening the file directly.
 */
import folds from './folds';
import links from './links';

for (const start of [folds, links]) {
  try {
    start();
  } catch (error) {
    console.error(error); // one broken part must not stop the other
  }
}
