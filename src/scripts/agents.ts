/** The first small lesson: a fixed automation, and an AI agent that chooses a tool. */
import { follow, reduced, wait, mark, Trace } from './ui';

export default function start() {
  const root = document.getElementById('agents')!;

  // Automation: one straight line, the same every time.
  const auto = root.querySelector<HTMLFormElement>('[data-auto]')!;
  const line = new Trace(auto.querySelector<HTMLElement>('.wire')!);
  const input = auto.querySelector('input')!;
  const blank = auto.querySelector<HTMLElement>('[data-blank]')!;
  const result = auto.querySelector<HTMLElement>('[data-result]')!;
  const nodes = [...auto.querySelectorAll<HTMLElement>('.node')];
  let autoRun = 0;
  const clearAuto = () => { autoRun++; line.clear(); blank.textContent = ''; result.textContent = ''; nodes.forEach((n) => n.classList.remove('on')); };
  input.addEventListener('input', clearAuto);
  auto.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAuto();
    const id = autoRun;
    const gone = () => id !== autoRun;
    const name = input.value.trim() || 'friend';
    input.blur();
    nodes[0].classList.add('on');
    await follow()(auto.querySelector('.btn')!, result);
    if (gone()) return;
    await line.run(() => [line.at(nodes[0]), line.at(nodes[1])], name);
    if (gone()) return;
    nodes[1].classList.add('on');
    blank.textContent = name;
    if (!reduced()) await wait(550);
    if (gone()) return;
    await line.run(() => [line.at(nodes[1]), line.at(nodes[2])], `Hello ${name}, welcome.`);
    if (gone()) return;
    nodes[2].classList.add('on');
    result.textContent = `Hello ${name}, welcome.`;
    mark(14);
  });

  // AI agent: the line splits, and the agent chooses one path.
  type Job = { id: string; ask: string; tool: string; why: string; out: string };
  const jobs: Job[] = JSON.parse(document.getElementById('jobs-data')!.textContent!);
  const agent = root.querySelector<HTMLFormElement>('[data-agent]')!;
  const paths = new Trace(agent.querySelector<HTMLElement>('.wire')!);
  const why = agent.querySelector<HTMLElement>('[data-why]')!;
  const answer = agent.querySelector<HTMLElement>('[data-result]')!;
  const kitBox = agent.querySelector<HTMLElement>('.tools')!;
  const kit = [...agent.querySelectorAll<HTMLElement>('[data-tool]')];
  const stops = [...agent.querySelectorAll<HTMLElement>('.node')];
  let agentRun = 0;
  const clearAgent = () => { agentRun++; paths.clear(); why.textContent = 'It will pick one of its tools.'; answer.textContent = ''; kit.forEach((t) => t.classList.remove('used')); stops.forEach((s) => s.classList.remove('on')); };
  clearAgent();
  agent.addEventListener('change', clearAgent);
  agent.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAgent();
    const id = agentRun;
    const gone = () => id !== agentRun;
    const job = jobs.find((j) => j.id === new FormData(agent).get('job'))!;
    const tool = kit.find((t) => t.dataset.tool === job.tool)!;
    stops[0].classList.add('on');
    const show = follow();
    const button = agent.querySelector('.btn')!;
    await show(button, answer);
    if (gone()) return;
    await paths.run(() => [paths.at(stops[0]), paths.at(stops[1])], 'Request');
    if (gone()) return;
    stops[1].classList.add('on');
    why.textContent = `“${job.why}”`;
    show(button, answer);
    if (!reduced()) await wait(1100);
    if (gone()) return;
    // From the agent, along the upper rail and down to the tool. Then from the tool along the lower rail to the result.
    const dot = () => paths.at(tool.querySelector('i')!);
    await paths.run(() => {
      const [from, to, rail] = [paths.at(stops[1]), dot(), paths.at(kitBox, 0, 0)[1] + 1.5];
      return [from, [from[0], rail], [to[0], rail], to];
    });
    if (gone()) return;
    tool.classList.add('used');
    if (!reduced()) await wait(450);
    if (gone()) return;
    await paths.run(() => {
      const [from, to, rail] = [dot(), paths.at(stops[2]), paths.at(kitBox, 0, 1)[1] - 1.5];
      return [from, [from[0], rail], [to[0], rail], to];
    });
    if (gone()) return;
    stops[2].classList.add('on');
    answer.textContent = job.out;
    show(button, answer);
    mark(15);
  });
}
