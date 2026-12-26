/** The automation in "What you will build" runs once when it comes into view, so that visitors see the steps happen one after the other. */
import { reduced } from './move';

export default function start() {
  if (reduced() || !('IntersectionObserver' in window)) return;
  document.querySelectorAll<HTMLElement>('[data-run]').forEach((picture) => {
    if (picture.getBoundingClientRect().top < innerHeight) return; // already on the screen: leave it finished
    picture.classList.add('wait');
    const look = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) return;
      look.disconnect();
      picture.classList.replace('wait', 'run');
    }, { threshold: 0.45 });
    look.observe(picture);
  });
}
