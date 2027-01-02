// Prints the `use_figma` script that lays out the Tag page with the component page template v3 (figma/lib/page.js).
//   node figma/tag-doc-stage.js → use_figma   (run tag-stage.js first)
//   node figma/tag-doc-stage.js --remove-focus → keep the page, only add the "× focused" row to the Example
// Re-run after editing SPEC; the previous frame is kept as "Tag (old)".
import { PAGE_LIB } from './lib/page.js';

const COLORS = ['Neutral', 'Blue', 'Sky', 'Cyan', 'Teal', 'Green', 'Lime', 'Amber', 'Orange', 'Red', 'Pink', 'Purple', 'Violet'];
const tag = (Label, { color = 'Neutral', size = 'Medium', state = 'Default', ...props } = {}) => ({ variant: `Color=${color}, Size=${size}, State=${state}`, props: { Label, ...props } });
const named = (list) => list.map((c) => tag(c, { color: c }));
const SPEC = {
  page: 'Tag', set: 'Tag', width: 1232,
  header: {
    status: 'Ready', title: 'Tag',
    summary: '作品の分野や記事のカテゴリを示す部品。色は分類を見分けるために使い、意味は持たせない。状態を示すときはBadgeを使う。',
    updated: '2026-12-24', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-tag--colors',
  },
  example: {
    description: '上から、色、大きさ、アイコンと×、リンクの状態、×のフォーカス。LightとDarkは同じ構成。',
    rows: [
      named(COLORS.slice(0, 5)), named(COLORS.slice(5, 9)), named(COLORS.slice(9)),
      [tag('Medium', { color: 'Blue' }), tag('Small', { color: 'Blue', size: 'Small' })],
      [tag('Branding', { color: 'Teal', 'Icon Before': true }), tag('Music', { color: 'Purple', Remove: true }), tag('Web', { 'Icon Before': true, Remove: true })],
      [tag('Branding', { color: 'Teal', size: 'Small', 'Icon Before': true }), tag('Music', { color: 'Purple', size: 'Small', Remove: true }), tag('Web', { size: 'Small', 'Icon Before': true, Remove: true })],
      [tag('Default', { color: 'Orange' }), tag('Hovered', { color: 'Orange', state: 'Hovered' }), tag('Focused', { color: 'Orange', state: 'Focused' })],
    ],
  },
  components: {
    description: '全78 variant（Color 13 × Size 2 × State 3）。HoveredとFocusedはリンクにしたときだけ使う。',
    grid: { cols: ['Default', 'Hovered', 'Focused'], groups: COLORS, sub: [['Medium', 32], ['Small', 24]], colW: 160, rowH: 48, pad: 32, groupStride: 2 * 48 + 16 },
  },
  parts: [],
};
// The × focus ring is not a variant: the ring sits right around the × icon (gap 0), so it is drawn over an instance.
const REMOVE_FOCUS = String.raw`
async function addRemoveFocus(exampleId) {
  const ring = await figma.getNodeByIdAsync('77:2'); // the Focus Ring component; its stroke is outside
  const page = figma.root.children.find((p) => p.name === 'Tag'); await figma.setCurrentPageAsync(page);
  const set = page.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Tag'), made = [];
  const key = (name) => Object.keys(set.componentPropertyDefinitions).find((k) => k.startsWith(name + '#'));
  for (const canvas of (await figma.getNodeByIdAsync(exampleId)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) {
    if (canvas.children.some((n) => n.name === 'Remove Focused')) continue;
    const row = canvas.children.find((n) => n.name === 'Row').clone(); row.name = 'Remove Focused';
    for (const c of [...row.children]) c.remove();
    canvas.appendChild(row); made.push(row.id);
    for (const [color, size, label] of [['Neutral', 'Medium', 'Web'], ['Purple', 'Medium', 'Music'], ['Neutral', 'Small', 'Web'], ['Purple', 'Small', 'Music']]) {
      const tag = set.children.find((c) => c.name === 'Color=' + color + ', Size=' + size + ', State=Default').createInstance();
      tag.setProperties({ [key('Label')]: label, [key('Remove')]: true });
      const box = figma.createFrame(); box.name = size; box.fills = []; box.clipsContent = false; row.appendChild(box);
      box.appendChild(tag); tag.x = 0; tag.y = 0; box.resize(tag.width, tag.height);
      const icon = tag.findOne((n) => n.name === 'Remove'), slot = icon.parent; // the × sticks out of its slot (lib/slot.js)
      const r = ring.createInstance(); r.cornerRadius = 9999; box.appendChild(r);
      r.resize(icon.width, icon.height); r.x = slot.x + icon.x; r.y = slot.y + icon.y;
    }
  }
  return made;
}`;
const onlyFocus = `${REMOVE_FOCUS}
const page = figma.root.children.find((p) => p.name === 'Tag'); await figma.setCurrentPageAsync(page);
const example = page.children.find((n) => n.name === 'Tag').children.find((n) => n.name === 'Example');
const text = example.findOne((n) => n.type === 'TEXT' && n.name === 'Description');
await figma.loadFontAsync(text.fontName); text.characters = ${JSON.stringify(SPEC.example.description)};
return { rows: await addRemoveFocus(example.id), text: text.id };`;
process.stdout.write(process.argv.includes('--remove-focus')
  ? onlyFocus
  : `${PAGE_LIB}\n${REMOVE_FOCUS}\nconst out = await buildComponentPage(${JSON.stringify(SPEC)});\nout.removeFocus = await addRemoveFocus(out.example);\nreturn out;`);
