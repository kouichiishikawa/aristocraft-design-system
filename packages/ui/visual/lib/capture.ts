// Opens one story, waits until it stands still, and takes the picture.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import { findings } from './findings.ts';
import { PORT } from './storybook.ts';
import { keyOf, WIDTHS, WINDOWS, type Plan, type Shot, type Width } from './types.ts';

/** Every picture is taken at this time of this day, so that "today" in a calendar stays where it is. */
export const NOW = '2027-01-15T12:00:00+09:00';
/** For one picture, from the opening to the file. Most take less than a second. */
const LIMIT = 30_000;
const TRIES = 20;

/** Moves the clock to NOW and lets it run on: a timeout or a date a story gives itself is not touched. */
function moveClock(now: number) {
  const Real = Date;
  const by = now - Real.now();
  const moved = () => Real.now() + by;
  globalThis.Date = new Proxy(Real, {
    construct: (target, args, as) => Reflect.construct(target, args.length ? args : [moved()], as),
    apply: () => new Real(moved()).toString(),
    get: (target, key) => (key === 'now' ? moved : Reflect.get(target, key)),
  });
}

/** A browser with its windows. A page that never comes to rest can only be ended with its browser, so that one is replaced. */
export interface Camera { browser: Browser; windows: Windows }
export async function openCamera(): Promise<Camera> {
  // Painting only the changed part again leaves the curved edges off by a shade, differently each time.
  const browser = await chromium.launch({ args: ['--disable-partial-raster'] });
  return { browser, windows: await openWindows(browser) };
}

/** One context per width, kept for the whole run: its pages share the files they have loaded. */
export type Windows = Record<Width, BrowserContext>;
export async function openWindows(browser: Browser): Promise<Windows> {
  const pairs = await Promise.all(WIDTHS.map(async (width) => {
    // `colorScheme` stays light in Dark too. The theme comes from data-theme, and has to win over the system.
    const context = await browser.newContext({ viewport: { width, height: WINDOWS[width] }, deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'no-preference', locale: 'ja-JP', timezoneId: 'Asia/Tokyo' });
    await context.addInitScript(moveClock, Date.parse(NOW));
    return [width, context] as const;
  }));
  return Object.fromEntries(pairs) as Windows;
}

interface Channel { last: (event: string) => unknown[] | undefined }
declare global { interface Window { __STORYBOOK_ADDONS_CHANNEL__?: Channel } }

/** Waits for the end of `play`. Returns what went wrong in it. */
async function finished(page: Page): Promise<string | undefined> {
  const handle = await page.waitForFunction(() => {
    const last = (event: string) => window.__STORYBOOK_ADDONS_CHANNEL__?.last(event)?.[0];
    if (last('storyMissing')) return { error: 'storyが見つからない' };
    if (!last('storyFinished')) return null;
    // Its `status` is 'success' also when `play` threw: only these events tell.
    const thrown = (last('playFunctionThrewException') ?? last('storyThrewException') ?? last('storyErrored') ?? [last('unhandledErrorsWhilePlaying')].flat()[0]) as { message?: string; title?: string } | undefined;
    return { error: thrown && (thrown.message ?? thrown.title ?? '理由の分からない失敗') };
  }, undefined, { timeout: 0 });
  return (await handle.jsonValue())?.error;
}

/** Takes pictures until two in a row are the same. Playwright ends the transitions and stops the endless animations. */
async function still(page: Page): Promise<{ png: Buffer; restless: boolean }> {
  const take = () => page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' });
  let png = await take();
  for (let i = 0; i < TRIES; i++) {
    await page.waitForTimeout(50);
    const next = await take();
    if (next.equals(png)) return { png, restless: false };
    png = next;
  }
  return { png, restless: true };
}

async function shoot(page: Page, plan: Plan, file: string): Promise<Shot> {
  // The accessibility check runs in the tests. Here it would only take time.
  await page.goto(`http://localhost:${PORT}/iframe.html?viewMode=story&id=${plan.story.id}&globals=theme:${plan.theme};a11y.manual:!true`, { timeout: 0 });
  const error = await finished(page);
  await page.evaluate(async () => { await document.fonts.ready; });
  const { png, restless } = await still(page);
  const shot: Shot = { key: keyOf(plan), hash: createHash('sha256').update(png).digest('hex'), ...(error && { error }), ...(restless && { restless }), findings: await page.evaluate(findings) };
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, png);
  return shot;
}

/**
 * A script that loops inside the page answers nothing: not `evaluate`, and not the closing of the page.
 * So the limit is kept out here, and the whole browser goes.
 */
export async function capture(camera: Camera, plan: Plan, file: string, limit = LIMIT): Promise<Shot> {
  const page = await camera.windows[plan.width].newPage();
  const late = Symbol();
  let timer: NodeJS.Timeout | undefined;
  const work = shoot(page, plan, file).finally(() => page.close());
  const end = await Promise.race([work, new Promise<typeof late>((done) => { timer = setTimeout(done, limit, late); })]).finally(() => clearTimeout(timer));
  if (end !== late) return end;
  work.catch(() => {}); // it fails when its browser goes
  await camera.browser.close();
  Object.assign(camera, await openCamera());
  throw new Error(`${limit / 1000}秒たっても終わらない`);
}

/**
 * Some stories check a place or a date while it still moves, and fail now and then. What they show is then half of the way.
 * They are tried again, and the picture says so.
 */
export async function captureSteady(camera: Camera, plan: Plan, file: string, tries = 5): Promise<Shot> {
  const retried: string[] = [];
  for (;;) {
    const shot = await capture(camera, plan, file);
    if (!shot.error || retried.length + 1 >= tries) return { ...shot, ...(retried.length && { retried }) };
    retried.push(shot.error.split('\n')[0]!);
  }
}
