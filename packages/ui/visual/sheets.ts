// Lays the pictures of one run out on sheets, to look at all of them: node packages/ui/visual/sheets.ts <run>
// The empty ground around a picture is cut away, and pictures that are then the same are shown once.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium, type Page } from 'playwright';
import { share } from './lib/pool.ts';
import { pictureFile, readRun, readShots, runDir } from './lib/store.ts';
import { THEMES, WIDTHS, type Story, type Theme } from './lib/types.ts';

const SHEET = 1760;
const TALL = 2000;
const PAGES = 4;
const { positionals: [name], values: options } = parseArgs({ allowPositionals: true, options: { only: { type: 'string' } } });
if (!name) throw new Error('回の名前が要ります: node packages/ui/visual/sheets.ts <回の名前> [--only <idの一部>]');

/** What is left of a picture without the ground around it. `null`: nothing but one color. */
interface Cut { x: number; y: number; width: number; height: number; full: number; hash: string }

async function cutOf(page: Page, file: string): Promise<Cut | null> {
  return page.evaluate(async (png) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
    const { width, height } = image;
    const context = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true })!;
    context.drawImage(image, 0, 0);
    const data = new Uint32Array(context.getImageData(0, 0, width, height).data.buffer);
    let [left, top, right, bottom] = [width, height, -1, -1];
    for (let i = 0; i < data.length; i++) {
      if (data[i] === data[0]) continue;
      const x = i % width; const y = (i - x) / width;
      if (x < left) left = x; if (x > right) right = x; if (y < top) top = y; if (y > bottom) bottom = y;
    }
    if (right < 0) return null;
    const box = { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
    const sum = await crypto.subtle.digest('SHA-256', context.getImageData(box.x, box.y, box.width, box.height).data);
    return { ...box, full: width, hash: `${box.width}×${box.height} ${[...new Uint8Array(sum)].map((byte) => byte.toString(16)).join()}` };
  }, readFileSync(file).toString('base64'));
}

const run = readRun(name);
const shots = readShots(name);
const keys = [...shots.keys()].filter((key) => !options.only || key.includes(options.only));
const browser = await chromium.launch();
try {
  const cuts = new Map<string, Cut | null>();
  const pages = await Promise.all(Array.from({ length: PAGES }, async () => {
    const page = await browser.newPage();
    // crypto.subtle needs a secure page.
    await page.route('https://sheets.invalid/', (route) => route.fulfill({ contentType: 'text/html', body: '' }));
    await page.goto('https://sheets.invalid/');
    return page;
  }));
  await share(pages, keys, async (page, key) => { cuts.set(key, await cutOf(page, pictureFile(name, key))); });
  await Promise.all(pages.map((page) => page.close()));

  const cells = (story: Story, theme: Theme) => {
    const same = new Map<string, { key: string; cut: Cut | null; widths: number[] }>();
    for (const width of WIDTHS) {
      const key = `${width}-${theme}/${story.id}`;
      if (!cuts.has(key)) continue;
      const cut = cuts.get(key)!;
      const hash = cut?.hash ?? '';
      if (same.has(hash)) same.get(hash)!.widths.push(width);
      else same.set(hash, { key, cut, widths: [width] });
    }
    return [...same.entries()];
  };

  // Stories that look the same in every theme and width share one block.
  const blocks = new Map<string, { stories: Story[]; rows: ReturnType<typeof cells>[] }>();
  for (const story of run.stories) {
    const rows = THEMES.map((theme) => cells(story, theme));
    if (!rows.flat().length) continue;
    const look = JSON.stringify(rows.map((row) => row.map(([hash, { widths }]) => [hash, widths])));
    if (blocks.has(look)) blocks.get(look)!.stories.push(story);
    else blocks.set(look, { stories: [story], rows });
  }

  const cell = ({ key, cut, widths }: { key: string; cut: Cut | null; widths: number[] }) => cut
    ? `<figure><figcaption>${widths.join('=')}</figcaption><i style="width:${cut.width + 16}px;height:${cut.height + 16}px;background:url('../${key}.png') ${8 - cut.x}px ${8 - cut.y}px no-repeat"></i></figure>`
    : `<figure><figcaption>${widths.join('=')}</figcaption><b>1色だけ</b></figure>`;
  const html = [...blocks.values()].map(({ stories, rows }) => `<section><h2>${stories.map(({ id }) => id.replace(/^components-/, '')).join(' ＝ ')}</h2>${rows.map((row) => `<div>${row.map(([, value]) => cell(value)).join('')}</div>`).join('')}</section>`).join('');
  const folder = join(runDir(name), `sheets${options.only ? `-${options.only}` : ''}`);
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder);
  writeFileSync(join(folder, 'index.html'), `<!doctype html><html lang="ja"><meta charset="utf-8"><title>${name}</title><style>
body{margin:0;width:${SHEET}px;display:flex;flex-wrap:wrap;align-items:start;gap:0 8px;background:#b8b8c8;font:12px/1.4 system-ui}section{padding:6px 8px;border-top:2px solid #446;max-width:${SHEET - 16}px}h2{font-size:13px;margin:0;width:0;min-width:100%;overflow-wrap:anywhere}
div{display:flex;gap:8px;align-items:start;margin-top:4px}figure{margin:0;flex:none}figcaption{font-size:11px}i{display:block}</style>${html}</html>\n`);

  const page = await browser.newPage({ viewport: { width: SHEET, height: 1000 } });
  await page.goto(`file://${folder}/index.html`);
  // A row that is too wide, and a block that is too tall, are made smaller as a whole.
  const ends = await page.evaluate(([width, tall]) => {
    for (const row of document.querySelectorAll('div')) { const wide = row.scrollWidth; if (wide > width - 16) row.style.zoom = String((width - 16) / wide); }
    for (const block of document.querySelectorAll('section')) { const high = block.getBoundingClientRect().height; if (high > tall) block.style.zoom = String(tall / high); }
    return [...document.querySelectorAll('section')].map((el) => { const box = el.getBoundingClientRect(); return [box.top, box.bottom] as const; });
  }, [SHEET, TALL] as const);
  const sheets: [number, number][] = [];
  for (const [top, bottom] of ends) {
    const last = sheets.at(-1);
    if (last && (bottom - last[0] <= TALL || top < last[1])) last[1] = Math.max(last[1], bottom);
    else sheets.push([top, bottom]);
  }
  for (const [i, [top, bottom]] of sheets.entries()) await page.screenshot({ fullPage: true, clip: { x: 0, y: top, width: SHEET, height: bottom - top }, path: join(folder, `${String(i + 1).padStart(3, '0')}.png`) });
  const shown = [...blocks.values()].flatMap(({ rows }) => rows.flat()).length;
  console.log(`${keys.length}枚 → 違って見えるもの ${shown}枚、story ${run.stories.length}件 → ${blocks.size}組、シート ${sheets.length}枚（${folder}）`);
  for (const [key, cut] of cuts) if (!cut) console.log(`  1色だけ ${key}`);
} finally {
  await browser.close();
}
