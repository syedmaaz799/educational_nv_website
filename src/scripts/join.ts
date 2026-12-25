/** Joining: shows which days the visitor has already tried, and sends the page to someone else. */

export default function start() {
  const root = document.getElementById('join')!;
  const line = root.querySelector<HTMLElement>('[data-tried]')!;
  const strip = [...root.querySelectorAll<HTMLElement>('[data-day]')];
  const words = (list: number[]) => (list.length < 2 ? String(list[0]) : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);

  document.addEventListener('nv:tried', (e) => {
    const tried = (e as CustomEvent<number[]>).detail;
    strip.forEach((li) => li.classList.toggle('tried', tried.includes(Number(li.dataset.day))));
    const total = strip.filter((li) => li.querySelector('a')).length;
    line.textContent = `You have already tried a small part of ${tried.length < 2 ? 'Day' : 'Days'} ${words(tried)}. ${tried.length < total ? 'In the program you do the whole day, with help in the live class.' : 'That is every exercise on this page.'}`;
  });

  // On phones this opens the normal share menu. On computers it copies the link.
  const send = root.querySelector<HTMLButtonElement>('[data-send]')!;
  const says = root.querySelector<HTMLElement>('[data-send-says]')!;
  const link = () => location.href.split('#')[0];
  const canShare = typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches;
  if (!canShare && !navigator.clipboard) return;
  const label = canShare ? 'Send this page to someone' : 'Copy the link to this page';
  send.textContent = label;
  send.hidden = false;
  send.addEventListener('click', async () => {
    try {
      if (canShare) return void (await navigator.share({ title: document.title, url: link() }));
      await navigator.clipboard.writeText(link());
      send.textContent = says.textContent = 'Link copied';
    } catch (error) {
      if ((error as Error).name === 'AbortError') return; // closed the share menu
      send.textContent = says.textContent = 'Copy the address at the top of your browser';
    }
    setTimeout(() => { send.textContent = label; says.textContent = ''; }, 4000);
  });
}
