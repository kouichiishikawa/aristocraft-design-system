// Measures every sample on every surface in both themes: colors.json
import type { Page } from 'playwright';
import type { Reading } from '../lib/read.ts';
import { judge } from '../lib/read.ts';
import { fromHex } from '../lib/color.ts';
import { ITEMS, OWN, type Target } from '../define.ts';
import { atOnce, save, SURFACES, THEMES, withPage, type Plan, type Session } from './page.ts';

type PlannedSample = Plan['samples'][number];
export interface Row extends Reading {
  component: string; look: string; state: string; target: string; surface: string; theme: string; rule: string; why?: string;
}

/** The number of rows, from the plan alone: targets × surfaces × themes. What opens has one surface, its own. */
export const planned = (plan: Plan) =>
  plan.samples.reduce((sum, { own, targets }) => sum + targets.length * (own ? 1 : SURFACES.length) * THEMES.length, 0);

export async function act(page: Page, { act, own, index }: PlannedSample) {
  if (!act) return async () => {};
  const at = page.locator(`[data-sample="${index}"]`).locator(act.at).first();
  if (act.do === 'hover' || act.do === 'press') {
    await at.hover();
    if (act.do === 'press') await page.mouse.down();
    // The button is let go outside, so nothing is clicked.
    return async () => { await page.mouse.move(0, 0); await page.mouse.up(); };
  }
  await page.keyboard.press('Shift'); // the keyboard was used last, so :focus-visible matches
  await at.focus();
  if (own === 'tooltip') {
    await page.waitForFunction((popup) => { const box = document.querySelector(`${popup} > *`); return box && getComputedStyle(box).opacity === '1'; }, OWN.tooltip);
    return async () => { await at.blur(); await page.waitForFunction((popup) => !document.querySelector(popup), OWN.tooltip); };
  }
  if (own === 'toast' && act.do === 'keys') {
    for (const key of act.keys) {
      await page.keyboard.press(key);
      await page.waitForFunction((popup) => { const box = document.querySelector(popup); return box && getComputedStyle(box).opacity === '1'; }, OWN.toast);
    }
    // The second button of the sample takes it away. A loading one cannot be closed from the inside.
    return async () => {
      await page.locator(`[data-sample="${index}"] button`).nth(1).press('Enter');
      await page.waitForFunction(() => !document.querySelector('[data-toast]'));
      await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    };
  }
  if (own === 'dialog' && act.do === 'keys') {
    for (const key of act.keys) {
      await page.keyboard.press(key);
      await page.waitForFunction((popup) => { const box = document.querySelector(popup); return box && getComputedStyle(box).opacity === '1' && box.contains(document.activeElement); }, OWN.dialog);
    }
    return async () => {
      await page.keyboard.press('Escape');
      await page.waitForFunction((popup) => !document.querySelector(popup), OWN.dialog);
      await at.blur();
    };
  }
  if (act.do === 'keys') {
    const kind = own === 'menu' ? 'menu' : 'list';
    for (const key of act.keys) {
      await page.keyboard.press(key);
      if (own) await page.waitForFunction((item) => document.activeElement?.matches(item), ITEMS[kind]);
    }
    if (own) await page.waitForFunction((popup) => { const list = document.querySelector(popup); return list && getComputedStyle(list).opacity === '1'; }, OWN[kind]);
    // A field can open a calendar too.
    const opened = !own && (await page.locator(OWN.dialog).count()) ? 'dialog' : kind;
    return async () => {
      // Closed, a list stays in the page, hidden. A second level closes first.
      for (let i = 0; i < 2 && (await page.locator(OWN[opened]).count()); i++) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(own === 'menu' ? 250 : 0);
      }
      await page.waitForFunction((popup) => !document.querySelector(popup), OWN[opened]);
      await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    };
  }
  return () => at.blur();
}

export async function forceVisited(page: Page, index: number) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `[data-sample="${index}"] a` });
  await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['visited'] });
}

/** The color of a visited link: forced through the DevTools protocol (a headless browser has no history), then read from a
    screenshot of the square in it, because getComputedStyle answers as if it were not visited. */
async function readVisited(page: Page, index: number, usual: Reading) {
  await forceVisited(page, index);
  const box = (await page.locator(`[data-sample="${index}"] a`).boundingBox())!;
  const seen = await pixel(page, await page.screenshot({ clip: { x: box.x + box.width / 2 - 2, y: box.y + box.height / 2 - 2, width: 4, height: 4 } }));
  if (seen === usual.fg || seen === usual.bg) throw new Error(`the link does not look visited (${seen})`);
  return judge({ rule: 'text' } as Target, fromHex(seen), fromHex(usual.bg), 16, 400);
}
/** The first pixel of a PNG, read by the browser. */
export const pixel = (page: Page, png: Buffer) => page.evaluate(async (data) => {
  const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
  const context = new OffscreenCanvas(1, 1).getContext('2d')!;
  context.drawImage(image, 0, 0);
  return `#${[...context.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}, png.toString('base64'));

export async function run({ open, plan: getPlan }: Session) {
  const plan = await getPlan();
  const rows: Row[] = [];
  const errors: string[] = [];
  const parts = THEMES.flatMap((theme) => SURFACES.map((surface) => ({ theme, surface })));
  await atOnce(4, parts, async ({ theme, surface }) => {
    const page = await open({ theme, surface });
    for (const sample of plan.samples) {
      if (sample.own && surface !== 'overlay') continue;
      const where = `${sample.component} / ${sample.look} / ${sample.state} / ${surface} / ${theme}`;
      try {
        const undo = await act(page, sample);
        const readings = await page.evaluate((index) => window.audit.read(index), sample.index);
        if (sample.visited) readings[0] = await readVisited(page, sample.index, readings[0] as Reading);
        readings.forEach((reading, i) => {
          const { id, rule, why } = sample.targets[i]!;
          if ('error' in reading) errors.push(`${where}: ${reading.error}`);
          else rows.push({ component: sample.component, look: sample.look, state: sample.state, target: id, surface: sample.own ? '自分の面' : surface, theme, rule, why, ...reading });
        });
        await undo();
      } catch (error) {
        errors.push(`${where}: ${(error as Error).message.split('\n')[0]}`);
      }
    }
    await page.context().close();
  });
  const order = (row: Row) => plan.samples.findIndex((s) => s.component === row.component && s.look === row.look && s.state === row.state);
  const place = (row: Row) => parts.findIndex((part) => part.theme === row.theme && part.surface === row.surface);
  rows.sort((a, b) => order(a) - order(b) || place(a) - place(b));
  save('colors.json', rows);
  console.log(`予定 ${planned(plan)}件、測った ${rows.length}件、読めなかった ${errors.length}件、届かない ${rows.filter((row) => row.pass === false).length}件`);
  for (const error of errors.slice(0, 40)) console.error(error);
  if (errors.length || rows.length !== planned(plan)) process.exitCode = 1;
}

if (import.meta.main) await withPage(run);
