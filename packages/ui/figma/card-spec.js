// What card-stage.js and card-doc-stage.js share: the variants of the Card set, and the sample pictures (drawn for this file).
export const VARIANTS = ['Plain', 'Outlined', 'Elevated', 'Cover'], STATES = ['Default', 'Hovered', 'Focused'];
export const W = { Vertical: 320, Horizontal: 640 }, COL = 384, ROW = 480, PAD = 32;
// Image fills of the file. A new file needs the pictures uploaded first; then put the hashes here.
export const PICTURES = {
  city: '4954af7e7f00896d6e5f682963b8f568061579fa', festival: '4bd2c22b764db989dd9644439cf1cfa1e212f048', plants: 'bc33783e0aa42b4568ebee3d276de099d47681dd',
  print: '9b2573e672e8bb048311183e06a06262aee939a7', record: '196ec8c47945197f9f9953de5e3b9be1afdfa803',
};
// Horizontal looks the same in every state, so it exists only as Default: 4 × 3 + 4 = 16.
export const ITEMS = VARIANTS.flatMap((variant, r) => [...STATES.map((state) => ['Vertical', state]), ['Horizontal', 'Default']].map(([orientation, state], c) => ({
  name: `Variant=${variant}, Orientation=${orientation}, State=${state}`, variant, orientation, state, x: PAD + c * COL, y: PAD + r * ROW, w: W[orientation],
})));
