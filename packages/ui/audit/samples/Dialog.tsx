import type { ReactNode } from 'react';
import { Button, Dialog, DialogClose, Drawer, TextField, type DialogProps } from '../../src/index';
import { icon, line, OWN, ring, text, type Entry, type Sample, type Target } from '../define';

const OPEN = '[data-sample] button', CLOSE = '[aria-label="閉じる"]';
const SHORT = 'この内容で送信します。', LONG = 'とても長い説明を入れたときに、窓の中で折り返し、題名とボタンが残ることを確認するための文です。';
const MANY = Array.from({ length: 30 }, (_, i) => <p key={i}>{LONG}</p>);
const close = (button: ReactNode) => <DialogClose>{button as never}</DialogClose>;
const actions = (cancel: string, main: string) => <>{close(<Button>{cancel}</Button>)}{close(<Button variant="primary">{main}</Button>)}</>;
const ask = { variant: 'confirmation', title: '下書きを削除しますか', children: '削除した下書きは、元に戻せません。', actions: <>{close(<Button>キャンセル</Button>)}{close(<Button variant="danger">削除する</Button>)}</> } satisfies Partial<DialogProps>;

const BODY: Target[] = [text('題名', 'h2'), text('中身', '[class*="_content_"]')];
const WHY = '続きがある印。中身が途中で切れて見えることと、スクロールでも分かる';
const LINE = line('続きの線', '[class*="_footer_"] > [data-shown]', undefined, { rule: 'reference', why: WHY });
const HANDLE: Target = { id: '払える印', fg: { at: '[class*="_handle_"]', prop: 'backgroundColor' }, bg: { outside: '[class*="_handle_"]' }, rule: 'reference', why: '飾り。閉じる操作は×でもできる' };
const opened = (look: string, node: ReactNode, targets: Target[], keys = ['Enter']): Sample => ({ look, state: 'open', own: 'dialog', act: { do: 'keys', at: 'button', keys }, node, targets });
const trigger = <Button>開く</Button>;

const DIALOG = OWN.dialog;
/** It has opened and holds the focus. A Tab before that is lost, because the dialog takes the focus after it. */
const INSIDE = `${DIALOG}, ${DIALOG} *`;
const entries: Entry[] = [
  {
    component: 'Dialog',
    samples: [
      opened('ふつう', <Dialog title="送信する内容" closeLabel="閉じる" trigger={trigger} actions={actions('戻る', '送信する')}>{SHORT}</Dialog>, [...BODY, icon('×', `${CLOSE} svg`), ring(CLOSE)]),
      opened('確認', <Dialog {...ask} trigger={trigger} />, [...BODY, ring('[class*="_actions_"] > button')]),
      opened('長い中身', <Dialog title="送信する内容" closeLabel="閉じる" trigger={trigger}>{MANY}</Dialog>, [...BODY, LINE]),
    ],
    keyboard: [
      { id: 'ふつう', node: () => <Dialog title="作品を追加" closeLabel="閉じる" trigger={trigger} actions={actions('キャンセル', '追加する')}><TextField label="題名" /></Dialog>, steps: [
        { keys: ['Tab'], focus: OPEN }, { keys: ['Enter'], shown: DIALOG, focus: CLOSE }, { keys: ['Tab'], focus: 'input' },
        { keys: ['Tab', 'Tab', 'Tab'], focus: CLOSE, shown: DIALOG }, { keys: ['Shift+Tab'], focus: `${DIALOG} [class*="_actions_"] > :last-child` },
        { keys: ['Escape'], gone: DIALOG, focus: OPEN }, { keys: ['Enter'], shown: DIALOG }, { keys: ['Enter'], gone: DIALOG, focus: OPEN },
      ] },
      { id: '確認', node: (log) => <Dialog {...ask} trigger={trigger} onOpenChange={(open) => log(open ? '開く' : '閉じる')} />, steps: [
        { keys: ['Tab', 'Enter'], shown: '[role="alertdialog"]', focus: `${DIALOG} [class*="_actions_"] > :first-child` },
        { keys: ['Enter'], gone: DIALOG, focus: OPEN, log: '開く,閉じる' }, { keys: ['Space'], shown: DIALOG }, { keys: ['Escape'], gone: DIALOG, focus: OPEN },
      ] },
      { id: '長い中身を動かす', node: () => <Dialog title="送信する内容" closeLabel="閉じる" trigger={trigger}>{MANY}</Dialog>, steps: [
        { keys: ['Tab', 'Enter'], focus: INSIDE }, { keys: ['Tab'], focus: `${DIALOG} [role="group"]` }, { keys: ['End'], shown: '[class*="_header_"] > [data-shown]' }, { keys: ['Escape'], gone: DIALOG },
      ] },
    ],
    layout: {
      opens: { at: OPEN, what: 'dialog' },
      normal: <>{(['sm', 'md', 'lg'] as const).map((size) => <Dialog key={size} size={size} title="送信する内容" closeLabel="閉じる" trigger={trigger} actions={actions('戻る', '送信する')}>{SHORT}</Dialog>)}<Dialog {...ask} trigger={trigger} /></>,
      long: <>{(['sm', 'md', 'lg'] as const).map((size) => <Dialog key={size} size={size} title={LONG} closeLabel="閉じる" trigger={trigger} actions={actions('あとで入力する', 'この内容で完了する')}>{MANY}</Dialog>)}<Dialog {...ask} title={LONG} trigger={trigger}>{LONG}</Dialog></>,
    },
  },
  {
    component: 'Drawer',
    samples: [
      opened('下', <Drawer title="絞り込み" closeLabel="閉じる" trigger={trigger} actions={actions('キャンセル', '適用する')}>{SHORT}</Drawer>, [...BODY, icon('×', `${CLOSE} svg`), ring(CLOSE), HANDLE], ['Enter', 'Tab']),
      opened('右', <Drawer side="right" title="絞り込み" closeLabel="閉じる" trigger={trigger}>{MANY}</Drawer>, [...BODY, icon('×', `${CLOSE} svg`), LINE]),
    ],
    keyboard: (['bottom', 'right'] as const).map((side) => ({
      id: side === 'right' ? '右' : '下', node: () => <Drawer side={side} title="絞り込み" closeLabel="閉じる" trigger={trigger} actions={actions('キャンセル', '適用する')}>{SHORT}</Drawer>, steps: [
        { keys: ['Tab', 'Enter'], shown: DIALOG, focus: DIALOG }, { keys: ['Tab'], focus: CLOSE }, { keys: ['Tab', 'Tab', 'Tab'], focus: CLOSE },
        { keys: ['Escape'], gone: DIALOG, focus: OPEN }, { keys: ['Enter'], shown: DIALOG, focus: DIALOG }, { keys: ['Tab', 'Enter'], gone: DIALOG, focus: OPEN },
      ],
    })),
    layout: {
      opens: { at: OPEN, what: 'dialog' },
      normal: (['bottom', 'right'] as const).map((side) => <Drawer key={side} side={side} title="絞り込み" closeLabel="閉じる" trigger={trigger} actions={actions('キャンセル', '適用する')}>{SHORT}</Drawer>),
      long: (['bottom', 'right'] as const).map((side) => <Drawer key={side} side={side} title={LONG} closeLabel="閉じる" trigger={trigger} actions={actions('あとで入力する', 'この内容で完了する')}>{MANY}</Drawer>),
    },
  },
  {
    // It draws nothing by itself: its colors are those of the button in it.
    component: 'DialogClose',
    samples: [],
    keyboard: [{ id: '囲んだボタンで閉じる', node: (log) => <Dialog title="保存しました" closeLabel="閉じる" trigger={trigger} actions={close(<Button onClick={() => log('click')}>戻る</Button>)}>{SHORT}</Dialog>,
      steps: [{ keys: ['Tab', 'Enter'], focus: INSIDE }, { keys: ['Tab'], focus: `${DIALOG} [class*="_actions_"] > button` }, { keys: ['Enter'], gone: DIALOG, focus: OPEN, log: 'click' }] }],
    layout: {
      opens: { at: OPEN, what: 'dialog' },
      normal: <Dialog title="保存しました" closeLabel="閉じる" trigger={trigger} actions={close(<Button>戻る</Button>)}>{SHORT}</Dialog>,
      long: <Dialog title={LONG} closeLabel="閉じる" trigger={trigger} actions={close(<Button>一覧に戻る</Button>)}>{LONG}</Dialog>,
    },
  },
];
export default entries;
