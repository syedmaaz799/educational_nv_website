/**
 * Everything interactive on the home page starts here.
 * Keep it as one entry: the builder can then place the script inside the page,
 * and the site works from any folder, on any host, or by opening the file directly.
 */
import map from './map';
import agents from './agents';
import mistake from './mistake';
import prompt from './prompt';
import lead from './lead';
import book from './book';
import projects from './projects';
import join from './join';
import site from './site';

for (const start of [site, map, projects, join, agents, mistake, prompt, lead, book]) {
  try {
    start();
  } catch (error) {
    console.error(error); // one broken lesson must not stop the others
  }
}
