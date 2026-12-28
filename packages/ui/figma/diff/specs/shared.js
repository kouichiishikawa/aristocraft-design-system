// Pieces that several specs use.
export const SIZE = { 'Extra Small': 'xs', Small: 'sm', Medium: 'md', Large: 'lg', 'Extra Large': 'xl', 'Extra Extra Large': 'xxl' };
export const lower = (s) => s?.toLowerCase();

/** The states of an element that is pressed or focused as a whole. */
export const statesOf = (selector, field = selector) => ({
  Hovered: { [selector]: 'hover' },
  Pressed: { [selector]: 'hover active' },
  Focused: { [field]: 'focus focus-visible' },
});

export const FRAME_ONLY = '置き場所を決めるだけの枠。中にある層の位置で比べる';
export const FILLS = 'Figmaは残りの幅いっぱい、コードは文字の幅。左端がそろうので見た目は同じ';
export const SAMPLE_WIDTH = '見本の幅。コードは親の幅に合わせる';
export const SAMPLE_COUNT = '見本の文字数。コードは入力された文字を数える';
export const INHERITED = '色は親から受け継ぐ。使う側の部品で比べる';

/** The layers of a nested component: the paths get `path/` in front, the selectors `scope `. */
export function nested(path, scope, layers) {
  const move = (at) => [at ?? ''].flat().map((q) => `${scope} ${q}`.trim());
  return Object.fromEntries(Object.entries(layers).map(([layer, rule]) => [
    layer ? `${path}/${layer}` : path,
    rule.skip ? rule : { ...rule, at: move(rule.at), ...(rule.tokens && { tokens: Object.fromEntries(Object.entries(rule.tokens).map(([k, t]) => [k, { ...t, at: move(t.at) }])) }) },
  ]));
}

export const label = {
  'Field Label': { at: '.Field-label', omit: { w: '必須の印の有無で変わる文字の幅' }, tokens: { 間隔の変数: { at: '.Field-required', css: 'marginLeft' } } },
  'Field Label/Label': { at: '.Field-label' },
  'Field Label/Required': { at: '.Field-required' },
};
/** `box`: false where the text is indented by padding, so that the frames differ and only what is inside is compared. */
export const support = (path = 'Support Text', box = true) => ({
  [path]: box ? { at: '.Field-support' } : { at: '.Field-support', omit: { x: FRAME_ONLY, w: FRAME_ONLY } },
  [`${path}/Message`]: { at: ['.Field-error', '.Field-description'], omit: { w: FILLS } },
  [`${path}/Message/Icon Box`]: { skip: FRAME_ONLY },
  [`${path}/Message/Icon Box/Icon`]: { at: '.Field-errorIcon svg' },
  [`${path}/Message/Support`]: { at: ['.Field-errorText', '.Field-description'], omit: { w: FILLS } },
  [`${path}/Count`]: { at: '.Field-count', omit: { 文字: SAMPLE_COUNT } },
});
export const iconGapIfRequired = { 間隔の変数: { at: '.Field-required', css: 'marginLeft' } };
