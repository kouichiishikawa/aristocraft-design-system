// Prints the `use_figma` script that builds "Avatar Group" on its own page: Size 4 (24 to 48).
//   node figma/avatar-group-stage.js → use_figma   (run avatar-stage.js first, then avatar-doc-stage.js group)
// People go in the slot. The first is in front; everyone after it has Stacked on, which cuts the 2px gap. The rest is one more
// Avatar with "+3". An existing set is updated in place (lib/field.js); `--check` only lists differences.
import { fieldLib } from './lib/field.js';
import { SIZES } from './avatar-spec.js';

const sizes = Object.entries(SIZES).filter(([, s]) => s.overlap).map(([name, s], i) => ({ s: name, gap: s.overlap[0], name: 'Size=' + name, x: 32 + i * 240, y: 32, layers: ['Avatars', 'Overflow'] }));
process.stdout.write(`${fieldLib()}${String.raw`
const avatar = await main('Avatar', 'Avatar');
for (const s of ['Font/Label/XS', 'Font/Label/SM', 'Font/Label/LG']) await figma.loadFontAsync(styles[s].fontName);
const one = (size, color, map) => props(variant(avatar, 'Color=' + color + ', Size=' + size + ', Shape=Circle').createInstance(), map);
const person = (size, n, map) => { const i = one(size, 'Neutral', { 'Show Image': true, 'Show Initials': false, ...map }); props(i.children[0].children.find((x) => x.name === 'Image'), { Photo: 'Person ' + n }); return i; };
await buildField({ page: 'Avatar Group', name: 'Avatar Group', x: 0, y: 0, isSet: true, size: [1024, 112], items: ${JSON.stringify(sizes)},
  description: '複数の人をまとめて見せる。左の人が手前。見せるのは4人までにし（変えてよい）、残りは「+3」のようにまとめる。人はAvatarsのスロットに入れ、2人目からAvatarのStackedをオンにする。どれもShapeはCircleにし、印は付けない。残りの人数はOverflowのInitialsで変え、残りがいなければShow Overflowをオフにする。押せない。大きさは24・32・40・48（既定は40）。実装: <AvatarGroup label size max>',
  create(i) {
    const c = component('HORIZONTAL'); c.primaryAxisSizingMode = 'AUTO'; c.counterAxisAlignItems = 'CENTER';
    const s = slot(c, c, 'Avatars'), xs = i.s === 'Extra Small';
    for (const a of [person(i.s, 1, {}), person(i.s, 2, { Stacked: true }), one(i.s, 'Amber', { Initials: xs ? 'M' : 'MS', Stacked: true }), person(i.s, 3, { Stacked: true })]) s.appendChild(a);
    exposed(c, one(i.s, 'Neutral', { Initials: '+3', Stacked: true }), 'Overflow');
    return c;
  },
  update(c, i) { for (const n of [c, layer(c, 'Avatars')]) { bind(n, { itemSpacing: i.gap }); put(n, 'itemReverseZIndex', true); } },
  links: [['Overflow', 'Show Overflow', 'visible', true]],
  slot: { description: '人の数だけAvatarを入れる。2人目からStackedをオンにする', preferredValues: [{ type: 'COMPONENT_SET', key: avatar.key }] } });
return report();`}`);
