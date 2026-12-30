// Zooms every component to 200% and 400%, and its text alone to 200%, with usual and with long text: layout.json
import type { BrowserContextOptions, Page } from 'playwright';
import { ITEMS, OWN } from '../define.ts';
import type { Problem } from '../lib/layout.ts';
import { atOnce, outFile, save, withPage, type Session } from './page.ts';

export interface LayoutResult { component: string; text: string; zoom: string; problems: Problem[]; scrolls: boolean; controls: number; lists: string[]; lost: string[] }

/** Zooming a 1280 × 1024 window to 200% leaves 640 × 512 CSS pixels, and to 400% 320 × 256 (WCAG 1.4.10). */
export const ZOOMS: { id: string; options: BrowserContextOptions; textOnly?: true }[] = [
  { id: '100%', options: {} },
  { id: '200%', options: { viewport: { width: 640, height: 512 }, deviceScaleFactor: 2 } },
  { id: '400%', options: { viewport: { width: 320, height: 256 }, deviceScaleFactor: 4 } },
  { id: '文字だけ200%', options: {}, textOnly: true },
];

/** Doubles every font size and line height token, and nothing else: what "text only" zoom does. */
export const doubleText = (page: Page) => page.evaluate(() => {
  const root = getComputedStyle(document.documentElement);
  const names = new Set([...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).flatMap((rule) => (rule instanceof CSSStyleRule ? [...rule.style] : [])).filter((name) => /^--ac-font-.*-(font-size|line-height)$/.test(name)));
  const values = [...names].map((name) => [name, root.getPropertyValue(name).trim()] as const);
  for (const [name, value] of values) {
    const px = /^([\d.]+)px$/.exec(value);
    if (px) document.documentElement.style.setProperty(name, `${+px[1]! * 2}px`);
    else if (!/^[\d.]+$/.test(value)) throw new Error(`${name}: ${value}`);
  }
  return values.length;
});

/** Tab through everything: each control has to come into view. */
async function walk(page: Page) {
  const lost: string[] = [];
  let controls = 0;
  await page.evaluate(() => { (document.activeElement as HTMLElement).blur(); scrollTo(0, 0); });
  for (;;) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(() => document.activeElement === document.body)) return { controls, lost };
    if (++controls > 60) throw new Error('Tab does not leave the page');
    await page.waitForTimeout(30);
    const problem = await page.evaluate(() => window.audit.focusProblem());
    if (problem) lost.push(problem);
  }
}

export async function run({ open, plan: getPlan }: Session) {
  const { entries } = await getPlan();
  const jobs = entries.flatMap(({ component, opens }) => ['normal', 'long'].flatMap((text) => ZOOMS.map((zoom) => ({ component, opens, text, zoom }))));
  const results: LayoutResult[] = [];
  await atOnce(4, jobs, async ({ component, opens, text, zoom }) => {
    const page = await open({ view: 'layout', component, text }, zoom.options);
    if (zoom.textOnly && !(await doubleText(page))) throw new Error('No font token was found');
    const problems = await page.evaluate(() => window.audit.layout());
    const scrolls = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    if (process.argv.includes('--pictures')) await page.screenshot({ path: outFile(`${component}-${text}-${zoom.id.replace('%', '')}.png`), fullPage: true });
    const { controls, lost } = await walk(page);
    const lists: string[] = [];
    // Every size has its own list.
    for (const trigger of opens ? await page.locator(opens.at).all() : []) {
      await trigger.focus();
      const size = await trigger.getAttribute('data-size');
      const picture = async () => { if (process.argv.includes('--pictures')) await page.screenshot({ path: outFile(`${component}-${text}-${zoom.id.replace('%', '')}-open-${size}.png`) }); };
      lists.push(size ?? '');
      if (opens!.what === 'tooltip') {
        await page.waitForFunction((at) => document.querySelector(at), OWN.tooltip);
        await page.waitForTimeout(50); // it is placed in the next frame
        const problem = await page.evaluate((at) => window.audit.focusProblem(at), `${OWN.tooltip} > *`);
        if (problem) lost.push(`吹き出し: ${problem}`);
        problems.push(...(await page.evaluate((at) => window.audit.layout(at), OWN.tooltip)).map((p) => ({ ...p, what: `吹き出しの${p.what}` })));
        await picture();
        await page.keyboard.press('Escape');
        await page.waitForFunction((at) => !document.querySelector(at), OWN.tooltip);
        continue;
      }
      await page.keyboard.press('Enter');
      if (opens!.what === 'toast') {
        await page.waitForFunction((at) => document.querySelector(at) && !document.querySelector('[data-starting-style]'), OWN.toast);
        await page.keyboard.press('F6');
        // The toast, and then each of its buttons.
        const stops = 1 + await page.locator(`${OWN.toast} button`).count();
        for (let i = 0; i < stops; i++) {
          await page.waitForTimeout(50);
          if (!(await page.evaluate((at) => document.activeElement!.closest(at), OWN.toast))) throw new Error(`${component}: Tab leaves the toast too early`);
          const problem = await page.evaluate(() => window.audit.focusProblem());
          if (problem) lost.push(`通知: ${problem}`);
          if (i < stops - 1) await page.keyboard.press('Tab');
        }
        problems.push(...(await page.evaluate((at) => window.audit.layout(at), OWN.toast)).map((p) => ({ ...p, what: `通知の${p.what}` })));
        await picture();
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.querySelector('[data-toast]'));
        continue;
      }
      if (opens!.what === 'dialog') {
        await page.waitForFunction((at) => document.querySelector(at)?.contains(document.activeElement), OWN.dialog);
        // The focus goes round in it. Each control has to come into view, up to the one that was seen first.
        const seen: string[] = [];
        for (;;) {
          await page.keyboard.press('Tab');
          await page.waitForTimeout(50);
          const here = await page.evaluate((at) => String([...document.querySelectorAll(`${at} *`)].indexOf(document.activeElement!)), OWN.dialog);
          if (here === '-1') throw new Error(`${component}: Tab leaves what has opened`);
          if (seen.includes(here)) break;
          seen.push(here);
          const problem = await page.evaluate(() => window.audit.focusProblem());
          if (problem) lost.push(`開いた窓: ${problem}`);
        }
        problems.push(...(await page.evaluate((at) => window.audit.layout(at), OWN.dialog)).map((p) => ({ ...p, what: `開いた窓の${p.what}` })));
        await picture();
        await page.keyboard.press('Escape');
        await page.waitForFunction((at) => !document.querySelector(at), OWN.dialog);
        continue;
      }
      const kind = opens!.what === 'menu' ? 'menu' : 'list', list = OWN[kind];
      await page.waitForFunction(([at, item]) => document.querySelector(at!) && document.activeElement?.matches(item!), [list, ITEMS[kind]]);
      const options = await page.locator(`${list} ${ITEMS[kind]}`).count();
      await page.keyboard.press('Home');
      for (let i = 0; i < options; i++) {
        await page.waitForTimeout(50); // it scrolls to the item in the next frame
        const problem = await page.evaluate(() => window.audit.focusProblem());
        if (problem) lost.push(`開いた一覧: ${problem}`);
        await page.keyboard.press('ArrowDown');
      }
      problems.push(...(await page.evaluate((at) => window.audit.layout(at), list)).map((p) => ({ ...p, what: `開いた一覧の${p.what}` })));
      await picture();
      await page.keyboard.press('Escape');
      await page.waitForFunction((at) => !document.querySelector(at), list);
    }
    results.push({ component, text, zoom: zoom.id, problems, scrolls, controls, lists, lost });
    await page.context().close();
  });
  const place = (r: LayoutResult) => jobs.findIndex((j) => j.component === r.component && j.text === r.text && j.zoom.id === r.zoom);
  save('layout.json', results.sort((a, b) => place(a) - place(b)));
  console.log(`予定 ${jobs.length}件、測った ${results.length}件、問題のある ${results.filter((r) => r.problems.length || r.scrolls || r.lost.length).length}件`);
  for (const r of results) if (r.problems.length || r.scrolls || r.lost.length) console.log(`${r.component} / ${r.text} / ${r.zoom}${r.scrolls ? ' [横スクロール]' : ''}: ${r.problems.map((p) => `${p.kind} ${p.what} ${p.px}px`).concat(r.lost).join(' | ')}`);
  if (results.length !== jobs.length) process.exitCode = 1;
}

if (import.meta.main) await withPage(run);
