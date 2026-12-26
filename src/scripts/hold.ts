/** The button in the bar at the top: it stops everything that moves by itself, and starts it again. */
import { isStopped, stopAll } from './film';

export default function start() {
  const button = document.querySelector<HTMLButtonElement>('[data-hold]');
  button?.addEventListener('click', () => {
    stopAll(!isStopped());
    const say = isStopped() ? 'Play the moving examples' : 'Pause the moving examples';
    button.setAttribute('aria-pressed', String(isStopped()));
    button.setAttribute('aria-label', say);
    button.title = say;
  });
}
