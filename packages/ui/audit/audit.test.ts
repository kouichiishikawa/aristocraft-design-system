// Does the audit find what it has to find? node --test packages/ui/audit/audit.test.ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apca, contrast, fromHex, hex, over } from './lib/color.ts';
import { colorsBySize, differences, missingComponents, missingStates } from './lib/coverage.ts';
import { colorProposals, proposalFor } from './proposals.ts';
import { OWN, type KeyTest } from './define.ts';
import { judge, type Reading } from './lib/read.ts';
import { act } from './run/colors.ts';
import { seeRing, wrong } from './run/keyboard.ts';
import { withPage } from './run/page.ts';

const near = (is: number, want: number) => assert.ok(Math.abs(is - want) < 0.01, `${is} is not ${want}`);

test('contrast and APCA give the published values', () => {
  near(contrast(fromHex('#000000'), fromHex('#ffffff')), 21);
  near(contrast(fromHex('#777777'), fromHex('#ffffff')), 4.478);
  // The reference values of apca-w3.
  for (const [text, ground, lc] of [['#888888', '#ffffff', 63.056], ['#ffffff', '#888888', -68.541], ['#000000', '#aaaaaa', 58.146], ['#112233', '#ddeeff', 91.668]] as const) near(apca(fromHex(text), fromHex(ground)), lc);
});

test('a translucent color is laid over the one below', () => {
  assert.equal(hex(over({ r: 0, g: 0, b: 0, a: 0.5 }, fromHex('#ffffff'))), '#808080');
  assert.equal(hex(over({ r: 255, g: 0, b: 0, a: 0.2 }, fromHex('#0000ff'))), '#3300CC');
  assert.throws(() => over(fromHex('#000000'), { r: 0, g: 0, b: 0, a: 0.5 }));
});

test('the limits: not rounded, and lower for large text', () => {
  const target = { id: '', fg: { at: '', prop: 'color' }, bg: { behind: '' }, rule: 'text' } as const;
  const pass = (color: string, size: number, weight: number) => judge(target, fromHex(color), fromHex('#ffffff'), size, weight).pass;
  assert.equal(pass('#777777', 16, 400), false); // 4.478
  assert.equal(pass('#767676', 16, 400), true); // 4.54
  assert.equal(pass('#777777', 24, 400), true);
  assert.equal(pass('#777777', 19, 700), true);
  assert.equal(pass('#777777', 19, 400), false);
});

test('a missing component, state or proposal is noticed', () => {
  const index = "export { Button } from './B';\nexport type { ButtonProps } from './B';\nexport { Card, brands, BRAND_VIEWBOX } from './C';";
  assert.deepEqual(missingComponents(index, ['Button']), ['Card']);
  const readme = '**部品 × 状態**\n\n| 部品 | hovered | focused |\n|---|---|---|\n| Button / Tab | ○ | ○ |\n| Link | — | href のときだけ |\n';
  assert.deepEqual(missingStates(readme, { samples: [{ component: 'Button', look: '', state: 'hovered' }, { component: 'Link', look: '', state: 'default' }] }), ['Button / focused', 'Link / focused']);
  assert.deepEqual(colorsBySize(".a[data-size='sm'] { height: 1px; }\n.b[data-size='sm'] { color: red; }\n.c { color: red; }"), [".b[data-size='sm']"]);
  assert.deepEqual(differences(['a', 'b', 'c'], ['a', 'a', 'b', 'old']), ['a: 予定1、結果2', 'c: 予定1、結果0', 'old: 予定0、結果1']);
  assert.throws(() => proposalFor(colorProposals, { component: 'Button', target: '文字' } as never), /No proposal/);
});

test('in the page, a broken component is found', { timeout: 60_000 }, () => withPage(async ({ open, plan }) => {
  const sample = (await plan()).samples.find((s) => s.component === 'Button' && s.state === 'focused')!;
  const colors = async (css: string) => {
    const page = await open({ component: 'Button' });
    await page.addStyleTag({ content: css || '/* as it is */' });
    await act(page, sample);
    const readings = await page.evaluate((index) => window.audit.read(index), sample.index);
    return Object.fromEntries(sample.targets.map(({ id }, i) => [id, readings[i] as Reading & { error?: string }]));
  };
  const keyboard = async (css: string) => {
    const page = await open({ view: 'keyboard', component: 'Button', test: '0' });
    await page.addStyleTag({ content: css || '/* as it is */' });
    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    const lost = await wrong(page, { focus: '[data-sample] button' });
    return { lost, ring: lost.length ? null : await seeRing(page) };
  };
  const layout = async (css: string) => {
    const page = await open({ view: 'layout', component: 'Button', text: 'normal' });
    await page.addStyleTag({ content: css || '/* as it is */' });
    return page.evaluate(() => window.audit.layout());
  };
  const [fine, pale, noRing, ringed, faint, hidden, normal, wide, cut] = await Promise.all([
    colors(''), colors('[data-sample] button, [data-sample] button * { color: #bbb !important; }'), colors('[data-sample] button { outline: none !important; }'),
    keyboard(''), keyboard('[data-sample] button { outline-color: #ddd !important; }'), keyboard('[data-sample] button { visibility: hidden; }'),
    layout(''), layout('[data-sample] button { min-width: 1500px; }'), layout('[data-sample] button { width: 40px !important; overflow: hidden; }'),
  ]);
  const text = Object.keys(fine).find((id) => id.includes('文字'))!;
  const ring = Object.keys(fine).find((id) => id.includes('輪'))!;
  assert.equal(fine[text]!.pass, true);
  assert.equal(pale[text]!.pass, false);
  assert.equal(fine[ring]!.pass, true);
  assert.match(noRing[ring]!.error!, /No outline/);
  assert.ok(ringed.ring!.strong >= ringed.ring!.around);
  assert.ok(faint.ring!.strong < faint.ring!.around);
  assert.equal(hidden.lost.length, 1);
  assert.deepEqual(normal, []);
  assert.ok(wide.length > 0);
  assert.ok(cut.length > 0);
}));

test('in the page, a ring around the card of the focused link is seen, and a broken one is found', { timeout: 60_000 }, () => withPage(async ({ open, plan }) => {
  const tests = (await plan()).entries.find((e) => e.component === 'Card')!.keyboard as Omit<KeyTest, 'node'>[];
  const index = tests.findIndex((t) => t.id === 'plain'); // its ring is the furthest away: 8px
  const at = tests[index]!.ring!;
  const ring = async (css: string, where = at) => {
    const page = await open({ view: 'keyboard', component: 'Card', test: String(index) });
    await page.addStyleTag({ content: css || '/* as it is */' });
    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    return seeRing(page, where);
  };
  const surface = `[data-sample] ${at}`;
  const [fine, none, pale, oneSide] = await Promise.all([
    ring(''), ring(`${surface} { outline: none !important; }`), ring(`${surface} { outline-color: #ddd !important; }`),
    ring(`${surface} { clip-path: inset(-20px -20px 0 -20px); }`), // without its lower side
  ]);
  assert.ok(fine.strong >= fine.around, JSON.stringify(fine));
  for (const broken of [none, pale, oneSide]) assert.ok(broken.strong < broken.around, JSON.stringify(broken));
  await assert.rejects(ring('', '.not-there'), /No \.not-there for the ring/);
}));

test('in the page, the face below a tab counts as its ground, and a row that scrolls is not cut', { timeout: 60_000 }, () => withPage(async ({ open, plan }) => {
  const sample = (await plan()).samples.find((s) => s.component === 'Tabs' && s.look === '選んだ見出し' && s.state === 'default')!;
  const label = async (css: string) => {
    const page = await open({ component: 'Tabs' });
    await page.addStyleTag({ content: css });
    return ((await page.evaluate((index) => window.audit.read(index), sample.index))[sample.targets.findIndex((t) => t.id === '文字')] as Reading).bg;
  };
  const problems = async (css: string) => {
    const page = await open({ view: 'layout', component: 'Tabs', text: 'long' }, { viewport: { width: 320, height: 256 } });
    await page.addStyleTag({ content: css });
    return (await page.evaluate(() => window.audit.layout())).length;
  };
  const face = '[role="tab"] > [data-surface]', row = ':has(> [role="tablist"])';
  const [half, none, scrolls, cut] = await Promise.all([
    label(`main { background: #fff !important; } ${face} { background: rgba(0, 0, 0, 0.5) !important; }`), label(`main { background: #fff !important; } ${face} { background: none !important; }`),
    problems('/* as it is */'), problems(`${row} { overflow: hidden !important; }`),
  ]);
  assert.deepEqual([half, none], ['#808080', '#FFFFFF']);
  assert.equal(scrolls, 0);
  assert.ok(cut > 0);
}));

test('in what opens, a broken tooltip is found', { timeout: 60_000 }, () => withPage(async ({ open, plan }) => {
  const sample = (await plan()).samples.find((s) => s.own === 'tooltip')!;
  const look = async (css: string) => {
    const page = await open({ component: 'Tooltip' });
    await page.addStyleTag({ content: css });
    const undo = await act(page, sample);
    const [reading] = await page.evaluate((index) => window.audit.read(index), sample.index);
    const place = await page.evaluate((at) => window.audit.focusProblem(at), `${OWN.tooltip} > *`);
    await undo();
    return { passes: (reading as Reading).pass, place, gone: await page.evaluate((at) => !document.querySelector(at), OWN.tooltip) };
  };
  const [fine, pale, away] = await Promise.all([look('/* as it is */'), look(`${OWN.tooltip} > * { color: #555 !important; }`), look(`${OWN.tooltip} > * { margin-left: -2000px; }`)]);
  assert.deepEqual(fine, { passes: true, place: null, gone: true });
  assert.equal(pale.passes, false);
  assert.match(away.place!, /画面の外/);
}));
