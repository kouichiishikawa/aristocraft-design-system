// Operates every pressable component with the keyboard alone, and looks at the focus in the pixels: keyboard.json
import type { Page } from 'playwright';
import type { Step } from '../define.ts';
import { atOnce, save, THEMES, withPage, type Session } from './page.ts';

export interface KeyResult { component: string; test: string; theme: string; steps: string[]; failed: string[]; ring: { changed: number; strong: number; around: number } | null }

export const stepNames = (steps: Step[]) => steps.map((s) => (s.keys ?? [`「${s.type}」を打つ`]).join('、'));

/** What is wrong after a step. Polled for a moment, because a list needs some frames to open. */
export const wrong = (page: Page, step: Step) => page.evaluate(async (s) => {
  const visible = (at: string) => [...document.querySelectorAll(at)].some((el) => !el.closest('[hidden]') && el.getBoundingClientRect().width > 0);
  const check = () => {
    const out: string[] = [];
    const now = document.activeElement!;
    if (s.focus && !now.matches(s.focus)) out.push(`フォーカスが${s.focus}に無い（今は<${now.tagName.toLowerCase()}>）`);
    if (s.log !== undefined && window.audit.logged.join() !== s.log) out.push(`呼ばれた値が「${s.log}」でなく「${window.audit.logged.join()}」`);
    if (s.shown && !visible(s.shown)) out.push(`${s.shown}が出ない`);
    if (s.gone && visible(s.gone)) out.push(`${s.gone}が消えない`);
    if (s.has) {
      const [at, name, value] = s.has;
      const el = document.querySelector(at) as HTMLInputElement;
      const is = name === 'value' ? el.value : el.getAttribute(name);
      if (is !== value) out.push(`${at}の${name}が「${value}」でなく「${is}」`);
    }
    return out;
  };
  // What must not happen has to stay so: a negative check waits the whole time.
  const end = performance.now() + 1000;
  const least = performance.now() + 150;
  while (performance.now() < end && (check().length || performance.now() < least)) await new Promise(requestAnimationFrame);
  return check();
}, step);

/**
 * Compares the picture with and without the focus. `strong` = pixels whose color changed by 3:1 or more; a 2px ring all
 * around has at least `around` of them (the perimeter of the component × 2, less the corners). `at`: `ring` of the test. Its box
 * is as large as the inner edge of the ring, which can be further away than on the other components.
 */
export async function seeRing(page: Page, at?: string) {
  const box = await page.evaluate((ringAt) => {
    if (ringAt) {
      const ringed = document.querySelector(`[data-sample] ${ringAt}`);
      if (!ringed) throw new Error(`No ${ringAt} for the ring`);
      const gap = parseFloat(getComputedStyle(ringed).outlineOffset), { x, y, width, height } = ringed.getBoundingClientRect();
      return { x: x - gap, y: y - gap, width: width + gap * 2, height: height + gap * 2 };
    }
    const el = document.activeElement!;
    const target = el.closest('[data-color]') && el.tagName === 'A' ? el.closest('[data-color]')! : el.matches('[data-color] button, button[aria-label="消す"]') ? el.firstElementChild! : el.matches('input, textarea') ? el.closest('[data-shape]') ?? el.parentElement! : el; // the box of the field, also around two inputs
    const { x, y, width, height } = target.getBoundingClientRect();
    return { x, y, width, height };
  }, at);
  const clip = { x: Math.max(0, box.x - 6), y: Math.max(0, box.y - 6), width: box.width + 12, height: box.height + 12 };
  const on = await page.screenshot({ clip, caret: 'hide' });
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  const off = await page.screenshot({ clip, caret: 'hide' });
  const counts = await page.evaluate(async ([a, b]) => {
    const data = async (png: string) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
      const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, image.width, image.height).data;
    };
    const lum = (d: Uint8ClampedArray, i: number) => [0.2126, 0.7152, 0.0722].reduce((sum, k, c) => { const s = d[i + c]! / 255; return sum + k * (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4); }, 0);
    const [x, y] = [await data(a!), await data(b!)];
    let changed = 0, strong = 0;
    for (let i = 0; i < x.length; i += 4) {
      if (x[i] === y[i] && x[i + 1] === y[i + 1] && x[i + 2] === y[i + 2]) continue;
      changed++;
      const [p, q] = [lum(x, i), lum(y, i)];
      if ((Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05) >= 3) strong++;
    }
    return { changed, strong };
  }, [on.toString('base64'), off.toString('base64')]);
  return { ...counts, around: Math.round(2 * 2 * (box.width + box.height) * 0.8) };
}

export async function run({ open, plan: getPlan }: Session) {
  const plan = await getPlan();
  const jobs = THEMES.flatMap((theme) => plan.entries.flatMap(({ component, keyboard }) =>
    typeof keyboard === 'string' ? [] : keyboard.map((test, index) => ({ theme, component, test, index }))));
  const results: KeyResult[] = [];
  await atOnce(4, jobs, async ({ theme, component, test, index }) => {
    const query = { view: 'keyboard', component, test: String(index), theme };
    const page = await open(query);
    const failed: string[] = [];
    await page.locator('#before').focus();
    for (const [n, step] of test.steps.entries()) {
      for (const key of step.keys ?? []) await page.keyboard.press(key);
      if (step.type) await page.keyboard.type(step.type);
      failed.push(...(await wrong(page, step)).map((text) => `手順${n + 1}: ${text}`));
    }
    for (let i = 0; i < (test.leave ?? 1); i++) await page.keyboard.press('Tab');
    failed.push(...(await wrong(page, { focus: '#after' })).map((text) => `Tabで出る: ${text}`));
    await page.keyboard.press('Shift+Tab');
    failed.push(...(await wrong(page, { focus: '[data-sample] *' })).map((text) => `Shift+Tabで戻る: ${text}`));
    await page.context().close();
    // The ring on a fresh page, on the first control that Tab reaches.
    const fresh = await open(query);
    await fresh.locator('#before').focus();
    await fresh.keyboard.press('Tab');
    const ring = await seeRing(fresh, test.ring);
    if (ring.strong < ring.around) failed.push(`フォーカスの印が弱い（3:1以上変わった画素 ${ring.strong}、輪なら ${ring.around}以上）`);
    await fresh.context().close();
    results.push({ component, test: test.id, theme, steps: stepNames(test.steps), failed, ring });
  });
  const place = (r: KeyResult) => jobs.findIndex((j) => j.component === r.component && j.test.id === r.test && j.theme === r.theme);
  save('keyboard.json', results.sort((a, b) => place(a) - place(b)));
  console.log(`予定 ${jobs.length}件、試した ${results.length}件、うまくいかない ${results.filter((r) => r.failed.length).length}件`);
  for (const r of results) if (r.failed.length) console.log(`${r.component} / ${r.test} / ${r.theme}: ${r.failed.join(' | ')}`);
  if (results.length !== jobs.length) process.exitCode = 1;
}

if (import.meta.main) await withPage(run);
