import { Music } from 'lucide-react';
import { Button, Menu, type MenuItems } from '../../src/index';
import { DISABLED, ground, icon, line, text, type Entry, type Sample, type Target } from '../define';
import { LONG_LABEL } from './TextField';

const nothing = () => {};
const trigger = <Button>操作</Button>;
const ITEM = '[role^="menuitem"]';
const common = { description: '2行目の文', shortcut: '⌘D', icon: Music, onSelect: nothing };

/** The kinds of items. What is measured is the second item; the keys put the highlight on it, or leave it on the first. */
const kinds = {
  操作: (disabled: boolean) => ({ ...common, label: '複製する', disabled }),
  削除: (disabled: boolean) => ({ ...common, label: '削除する', danger: true, disabled }),
  オン: (disabled: boolean) => ({ label: '完了も表示する', description: '2行目の文', shortcut: '⌘D', icon: Music, disabled, checked: true, onCheckedChange: nothing }),
};
const AT = `${ITEM}:nth-child(2)`;
const items = (Object.keys(kinds) as (keyof typeof kinds)[]).flatMap((look) => (['default', 'highlighted', 'disabled', 'disabled+highlighted'] as const).map((state): Sample => {
  const isOff = state.startsWith('disabled'), isHere = state.endsWith('highlighted'), off = isOff ? DISABLED : {};
  const targets: Target[] = [
    text('名前', `${AT} [id$="label"]`, off), text('説明', `${AT} [id$="description"]`, off), text('キー操作', `${AT} [id$="shortcut"]`, off), icon('アイコン', `${AT} [class*="_icon_"] svg`, off),
  ];
  if (look === 'オン') targets.push(icon('チェック', `${AT} [class*="_check_"] svg`, off));
  if (isHere) targets.push(
    line('今いる項目の輪（外側と）', AT, '::before'), line('今いる項目の輪（内側と）', AT, '::before', { bg: { behind: AT } }), ground('今いる項目の地', AT),
  );
  return {
    look, state, own: 'menu', targets, act: { do: 'keys', at: 'button', keys: isHere ? ['Enter', 'ArrowDown'] : ['Enter'] },
    node: <Menu trigger={trigger} items={[{ label: '名前を変える', icon: Music, onSelect: nothing }, kinds[look](isOff)]} />,
  };
}));

const nested: MenuItems = [
  { heading: '見出し', items: [{ label: '名前を変える', onSelect: nothing }] },
  { label: '移動する', items: [{ label: '仕事', onSelect: nothing }] },
];
const others: Sample[] = [
  { look: '見出し', state: 'default', own: 'menu', act: { do: 'keys', at: 'button', keys: ['Enter'] }, node: <Menu trigger={trigger} items={nested} />,
    targets: [text('見出し', '[role="group"] > :first-child'), icon('2段目の矢印', '[aria-haspopup] svg')] },
  { look: '2段目を開いた項目', state: 'open', own: 'menu', act: { do: 'keys', at: 'button', keys: ['Enter', 'ArrowDown', 'ArrowRight'] }, node: <Menu trigger={trigger} items={nested} />,
    targets: [text('名前', '[aria-haspopup] [id$="label"]'), icon('2段目の矢印', '[aria-haspopup] svg'), ground('今いる項目の地', '[aria-haspopup]')] },
];

const sizes = ['sm', 'md', 'lg'] as const;
const menusOf = (list: MenuItems) => sizes.map((size) => <Menu key={size} size={size} trigger={<Button size={size}>操作</Button>} items={list} />);
const entry: Entry = {
  component: 'Menu',
  samples: [...items, ...others],
  keyboard: [
    { id: '操作', node: (log) => <Menu trigger={trigger} items={[{ label: '複製する', onSelect: () => log('copy') }, { label: '使えない', disabled: true, onSelect: () => log('off') }, 'divider', { label: '削除する', danger: true, onSelect: () => log('delete') }]} />, steps: [
      { keys: ['Tab'], focus: 'button' }, { keys: ['Enter'], shown: '[role="menu"]', focus: ITEM },
      { keys: ['ArrowDown', 'Enter'], shown: '[role="menu"]' }, { keys: ['ArrowDown', 'Enter'], log: 'delete', gone: '[role="menu"]', focus: 'button' },
      { keys: ['ArrowUp'], shown: '[role="menu"]', focus: '[data-danger]' }, { keys: ['Escape'], gone: '[role="menu"]', focus: 'button', log: 'delete' },
    ] },
    { id: '2段目', node: (log) => <Menu trigger={trigger} items={[{ label: '移動する', items: [{ label: '仕事', onSelect: () => log('work') }] }]} />, steps: [
      { keys: ['Tab', 'Enter'], shown: '[role="menu"]', focus: '[aria-haspopup]' }, { keys: ['ArrowRight'], focus: '[data-nested] [role="menuitem"]' },
      { keys: ['ArrowLeft'], gone: '[data-nested]', focus: '[aria-haspopup]' }, { keys: ['ArrowRight'], focus: '[data-nested] [role="menuitem"]' }, { keys: ['Enter'], log: 'work', gone: '[role="menu"]', focus: 'button' },
    ] },
    { id: '開いたMenuからTab', node: () => <Menu trigger={trigger} items={[{ label: '複製する', onSelect: nothing }]} />, steps: [{ keys: ['Tab', 'Enter'], shown: '[role="menu"]', focus: ITEM }] },
  ],
  layout: {
    opens: { at: 'button', what: 'menu' },
    // Å and g reach higher and lower than kanji.
    normal: menusOf([{ ...common, label: 'Ågotの曲' }, { ...common, label: '複製する' }, 'divider', { ...common, label: '削除する', danger: true }]),
    long: menusOf([{ ...common, label: LONG_LABEL, description: LONG_LABEL }, { heading: LONG_LABEL, items: [{ label: LONG_LABEL, onSelect: nothing }] }, { label: LONG_LABEL, items: [{ label: '仕事', onSelect: nothing }] }]),
  },
};
export default entry;
