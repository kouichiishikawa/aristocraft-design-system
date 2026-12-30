import { useState } from 'react';
import { Button, toast, ToastRegion } from '../../src/index';
import { icon, line, OWN, ring, text, type Entry, type Sample, type Target } from '../define';
import { LONG_LABEL } from './TextField';

// One region for the whole page: every region there is shows every toast.
let hasRegion = false;
function Region() {
  const [isFirst] = useState(() => { const first = !hasRegion; hasRegion = true; return first; });
  return isFirst && <ToastRegion label="通知" closeLabel="閉じる" />;
}
/** The first button shows a toast instead of the one before, the second one takes it away. */
const buttons = (show: () => void, label = '出す') => <Button onClick={() => { toast.close(); show(); }}>{label}</Button>;
const node = (show: () => void) => <>{buttons(show)}<Button onClick={() => toast.close()}>消す</Button><Region /></>;

const nothing = () => {};
const action = { label: '元に戻す', onClick: nothing };
const SHORT = '保存しました。', LONG = `${LONG_LABEL}を保存しました。`;
const SHAPE = line('箱の線', ':scope', '::before', { bg: { page: true }, rule: 'reference', why: '飾り。箱の形は影でも分かり、中の文字と記号はどれも届く' });
const CLOSE = '[aria-label="閉じる"]';
const shown = (look: string, show: () => void, targets: Target[], keys = ['Enter']): Sample => ({ look, state: 'open', own: 'toast', act: { do: 'keys', at: 'button', keys }, node: node(show), targets: [...targets, SHAPE] });
const MARK = icon('種類のアイコン', '[class*="_glyph_"] svg'), WORDS = [text('題名', '[class*="_title_"]'), text('説明', '[class*="_description_"]')];

const BOX = OWN.toast, FIRST = '[data-sample] button';
const entry: Entry = {
  component: 'ToastRegion',
  samples: [
    shown('ふつう', () => toast(SHORT, { action }), [text('文', '[class*="_message_"]'), text('ボタンの文字', '[class*="_end_"] > button:first-child'), icon('×', `${CLOSE} svg`)]),
    shown('成功', () => toast.success(SHORT, { description: LONG }), [...WORDS, MARK]),
    shown('エラー', () => toast.error(SHORT, { description: LONG }), [...WORDS, MARK]),
    shown('処理中', () => { toast.promise(new Promise(nothing), { loading: '保存しています。', success: '', error: '' }); }, [text('文', '[class*="_message_"]'), icon('動く印', '[class*="_glyph_"] [role="status"]')]),
    shown('キーボードで入った', () => toast(SHORT, { action }), [{ ...ring(':scope'), bg: { page: true } }], ['Enter', 'F6']),
  ],
  keyboard: [
    { id: 'F6で入って閉じる', node: (log) => <>{buttons(() => toast.error(SHORT, { action: { label: 'もう一度', onClick: () => log('again') } }))}<Region /></>, steps: [
      { keys: ['Tab'], focus: FIRST }, { keys: ['Enter'], shown: BOX, focus: FIRST }, { keys: ['F6'], focus: BOX }, { keys: ['Escape'], gone: BOX, focus: FIRST },
      { keys: ['Enter'], shown: BOX }, { keys: ['F6', 'Tab'], focus: `${BOX} button` }, { keys: ['Enter'], gone: BOX, focus: FIRST, log: 'again' },
      { keys: ['Enter'], shown: BOX }, { keys: ['F6', 'Tab', 'Tab'], focus: CLOSE }, { keys: ['Enter'], gone: BOX, focus: FIRST, log: 'again' },
    ] },
    { id: '出たまま、Tabで元の場所に戻る', node: () => <>{buttons(() => toast(SHORT, { action }))}<Region /></>, steps: [
      { keys: ['Tab', 'Enter'], shown: BOX, focus: FIRST }, { keys: ['F6', 'Shift+Tab'], focus: FIRST, shown: BOX }, { keys: ['F6', 'Tab', 'Tab', 'Tab'], focus: FIRST, shown: BOX },
    ] },
  ],
  layout: {
    opens: { at: FIRST, what: 'toast' },
    normal: <>{buttons(() => toast(SHORT))}{buttons(() => toast.success(SHORT, { action }))}{buttons(() => toast.error(SHORT, { description: SHORT, action }))}<Region /></>,
    long: <>{buttons(() => toast(LONG))}{buttons(() => toast.success(LONG, { action }))}{buttons(() => toast.error(LONG, { description: LONG, action: { label: 'あとで入力する', onClick: nothing } }))}<Region /></>,
  },
};
export default entry;
