// Runs inside Figma, like reader.js, and only reads: the value of every variable in Light and Dark, the Text Styles and the Effect Styles.
const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('') + ((c.a ?? 1) < 1 ? '/' + Math.round(c.a * 100) / 100 : '');
const all = await figma.variables.getLocalVariablesAsync();
const byId = new Map(all.map((v) => [v.id, v]));
const cols = new Map((await figma.variables.getLocalVariableCollectionsAsync()).map((c) => [c.id, c]));
const resolve = (v, mode) => {
  const c = cols.get(v.variableCollectionId), m = c.modes.find((x) => x.name === mode) ?? c.modes[0];
  const x = v.valuesByMode[m.modeId];
  if (x?.type === 'VARIABLE_ALIAS') return resolve(byId.get(x.id), mode);
  return typeof x === 'object' ? hex(x) : typeof x === 'number' ? Math.round(x * 1000) / 1000 : x;
};
const lines = all.map((v) => { const a = resolve(v, 'Light'), b = resolve(v, 'Dark'); return v.name + '=' + a + (a === b ? '' : '|' + b); });
// What a semantic variable points to, and what the styles are bound to: another variable can have the same value.
const target = (v, mode) => { const c = cols.get(v.variableCollectionId), x = v.valuesByMode[(c.modes.find((m) => m.name === mode) ?? c.modes[0]).modeId]; return x?.type === 'VARIABLE_ALIAS' ? byId.get(x.id)?.name ?? x.id : ''; };
const aliases = all.map((v) => [v.name, target(v, 'Light'), target(v, 'Dark')]).filter(([, a, b]) => a || b).map(([name, a, b]) => `${name}=${a}${a === b ? '' : '|' + b}`);
const nameOf = (alias) => byId.get([alias].flat()[0]?.id)?.name ?? '';
const textStyles = await figma.getLocalTextStylesAsync();
const bindings = textStyles.map((s) => `${s.name}=${['fontFamily', 'fontSize', 'fontWeight'].map((k) => nameOf(s.boundVariables?.[k])).join('|')}`);
const styles = textStyles.map((s) => `${s.name}=${s.fontSize}|${s.lineHeight.unit === 'AUTO' ? 'auto' : s.lineHeight.value + (s.lineHeight.unit === 'PERCENT' ? '%' : 'px')}|${Math.round(s.letterSpacing.value * 1000) / 1000}${s.letterSpacing.unit === 'PERCENT' ? '%' : 'px'}|${s.fontName.style}|${s.textDecoration}${s.textCase === 'ORIGINAL' ? '' : '|' + s.textCase}${s.paragraphSpacing || s.paragraphIndent ? `|${s.paragraphSpacing} ${s.paragraphIndent}` : ''}`);
const px = (n) => Math.round(n * 100) / 100;
const effectStyles = await figma.getLocalEffectStylesAsync();
const effectBindings = effectStyles.map((s) => `${s.name}=${s.effects.map((e) => nameOf(e.boundVariables?.color)).join('|')}`);
const effects = effectStyles.map((s) => `${s.name}=${s.effects.map((e) => `${e.type} ${px(e.offset.x)} ${px(e.offset.y)} ${px(e.radius)} ${px(e.spread)} ${hex(e.color)}${e.visible ? '' : ' hidden'}${e.blendMode === 'NORMAL' ? '' : ' ' + e.blendMode}`).join(', ')}`);
return { vars: all.length, effects: effects.join('\n'), lines: lines.join('\n'), styles: styles.join('\n'), aliases: aliases.join('\n'), bindings: [...bindings, ...effectBindings].join('\n') };
