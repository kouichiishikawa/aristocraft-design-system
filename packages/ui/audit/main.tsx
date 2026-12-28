// One page, five uses: ?view=colors | keyboard | layout, chosen by the scripts in run/.
import { createRoot } from 'react-dom/client';
import '@aristocraft/fonts/inter-display.css';
import '@aristocraft/tokens/css';
import '../.storybook/preview.css';
import './main.css';
import { endMotion } from '../src/motion.testing';
import type { Entry } from './define';
import { readSample } from './lib/read';
import { focusProblem, layoutProblems } from './lib/layout';

const files = import.meta.glob<{ default: Entry | Entry[] }>('./samples/[A-Z]*.tsx', { eager: true });
const entries = Object.values(files).flatMap((file) => file.default);
const samples = entries.flatMap((entry) => entry.samples.map((sample) => ({ component: entry.component, ...sample })));

const query = new URLSearchParams(location.search);
const view = query.get('view') ?? 'colors';
const surface = query.get('surface') ?? 'default';
const pick = query.get('component');
document.documentElement.setAttribute('data-theme', query.get('theme') ?? 'light');
endMotion();

const logged: string[] = [];
const log = (entry: string) => { logged.push(entry); };

const plan = {
  entries: entries.map(({ component, keyboard, layout }) => ({
    component,
    opens: layout.opens,
    keyboard: typeof keyboard === 'string' ? keyboard : keyboard.map(({ id, steps, leave }) => ({ id, steps, leave })),
  })),
  samples: samples.map(({ component, look, state, act, own, visited, targets }, index) => ({
    index, component, look, state, act, own, visited, targets: targets.map(({ id, rule, why }) => ({ id, rule, why })),
  })),
};

const audit = {
  plan,
  logged,
  read: (index: number) => {
    const sample = samples[index]!;
    return readSample(sample.own ? document.querySelector('[data-open]:has(> [role="listbox"])')! : document.querySelector(`[data-sample="${index}"]`)!, sample);
  },
  layout: layoutProblems,
  focusProblem,
};
export type Audit = typeof audit;
declare global { interface Window { audit: Audit } }

function View() {
  if (view === 'colors') {
    return samples.map((sample, index) => (
      (!pick || pick === sample.component) && <div key={index} className="sample" data-sample={index}>{sample.node}</div>
    ));
  }
  const entry = entries.find(({ component }) => component === pick);
  if (!entry) return null;
  if (view === 'keyboard') {
    const test = (entry.keyboard as Exclude<Entry['keyboard'], string>)[Number(query.get('test'))]!;
    return <><button id="before">before</button><div className="sample" data-sample="keyboard">{test.node(log)}</div><button id="after">after</button></>;
  }
  return <div className="layout" data-sample="layout">{entry.layout[query.get('text') === 'long' ? 'long' : 'normal']}</div>;
}

createRoot(document.getElementById('root')!).render(<main data-surface={surface}><View /></main>);
document.fonts.ready.then(() => requestAnimationFrame(() => { window.audit = audit; }));
