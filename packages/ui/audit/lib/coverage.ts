// What the audit has to cover, read from the sources, so that a forgotten component or state shows up.
interface Planned { samples: { component: string; look: string; state: string; visited?: true }[] }

/** Components are the exports with a capital first letter that are neither types nor constants. */
export function missingComponents(index: string, components: string[]) {
  const exported = [...index.matchAll(/^export \{([^}]+)\}/gm)].flatMap((m) => m[1]!.split(',').map((name) => name.trim())).filter((name) => /^[A-Z][a-z]/.test(name));
  if (!exported.length) throw new Error('No component is exported');
  return exported.filter((name) => !components.includes(name));
}

/** The table "部品 × 状態" of docs/components/README.md: every ○ of an audited component needs a sample. */
export function missingStates(readme: string, { samples }: Planned) {
  const lines = readme.slice(readme.indexOf('**部品 × 状態**')).split('\n').filter((line) => line.startsWith('|'));
  const cells = (line: string) => line.split('|').slice(1, -1).map((cell) => cell.trim());
  const states = cells(lines[0]!).slice(1);
  if (!states.includes('hovered')) throw new Error('The table of states was not found');
  const missing: string[] = [];
  for (const line of lines.slice(2)) {
    const [names, ...marks] = cells(line);
    if (marks.length !== states.length) break; // the next table
    for (const component of names!.split(' / ')) {
      const mine = samples.filter((sample) => sample.component === component);
      if (!mine.length) continue; // not built yet: missingComponents knows the ones that are
      states.forEach((state, i) => {
        if (marks[i] === '—') return;
        const found = mine.some((s) => s.state.split('+').includes(state)
          || (state === 'selected' && (s.look.includes('オン') || s.look.includes('選んだ') || s.visited))
          || (state === 'checked' && s.look === 'オン'));
        if (!found) missing.push(`${component} / ${state}`);
      });
    }
  }
  return missing;
}

/** Size and shape are not in the list of colors. True only while no rule for a size or a shape sets a color. */
export function colorsBySize(css: string) {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{([^{}]*)\}/g);
  return [...rules].filter(([, selector, body]) => /data-(size|shape)/.test(selector!) && /(^|[\s;-])(color|background|fill|stroke|opacity)\s*:|--ac-color/.test(body!)).map(([, selector]) => selector!.trim());
}

/** What was planned but not measured, measured twice, or measured and no longer planned. */
export function differences(wanted: string[], got: string[]) {
  const count = (list: string[]) => list.reduce((map, item) => map.set(item, (map.get(item) ?? 0) + 1), new Map<string, number>());
  const [plan, results] = [count(wanted), count(got)];
  return [...new Set([...wanted, ...got])].map((item) => [item, plan.get(item) ?? 0, results.get(item) ?? 0] as const).filter(([, a, b]) => a !== b).map(([item, a, b]) => `${item}: 予定${a}、結果${b}`);
}
