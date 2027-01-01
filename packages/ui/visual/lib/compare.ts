// Compares two runs. First the files, then, only where they differ, the pixels in a canvas of the browser.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Browser, Page } from 'playwright';
import { pictureFile, readRun, readShots, runDir } from './store.ts';
import type { Run } from './types.ts';

export interface Difference { key: string; kind: 'changed' | 'added' | 'removed'; pixels?: number; size?: string; file?: string }
export interface Comparison { before: string; after: string; compared: number; differences: Difference[]; notes: string[] }

interface Pixels { pixels: number; before: [number, number]; after: [number, number]; png: string }

/** Counts every pixel that is not exactly the same, also where only one picture has any. No tolerance. */
export async function comparePixels(page: Page, before: Buffer, after: Buffer): Promise<Pixels> {
  return page.evaluate(async (files) => {
    const [a, b] = await Promise.all(files.map(async (file) => createImageBitmap(await (await fetch(`data:image/png;base64,${file}`)).blob())));
    const width = Math.max(a!.width, b!.width);
    const height = Math.max(a!.height, b!.height);
    const read = (image: ImageBitmap) => {
      const context = new OffscreenCanvas(width, height).getContext('2d')!;
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, width, height);
    };
    const [one, two] = [read(a!), read(b!)];
    const [p, q] = [new Uint32Array(one.data.buffer), new Uint32Array(two.data.buffer)];
    let pixels = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i] !== q[i]) { pixels++; q[i] = 0xff0000ff; } // red, in the order of the bytes
      else q[i] = (q[i]! & 0x00ffffff) | 0x40000000;
    }
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    canvas.getContext('2d')!.putImageData(two, 0, 0);
    return { pixels, before: [a!.width, a!.height], after: [b!.width, b!.height], png: canvas.toDataURL('image/png').split(',')[1]! };
  }, [before.toString('base64'), after.toString('base64')]);
}

/** Which pictures both runs should have: with `--only`, the rest of the other run is not "removed". */
const covers = (run: Run) => { const ids = new Set(run.stories.map(({ id }) => id)); return (key: string) => !run.only || ids.has(key.split('/')[1]!); };

export async function compareRuns(browser: Browser, before: string, after: string): Promise<Comparison> {
  const [old, now] = [readRun(before), readRun(after)];
  const [a, b] = [readShots(before), readShots(after)];
  const keys = [...new Set([...a.keys(), ...b.keys()])].filter((key) => covers(old)(key) && covers(now)(key)).sort();
  const differences: Difference[] = [];
  const different: string[] = [];
  for (const key of keys) {
    if (!a.has(key)) differences.push({ key, kind: 'added' });
    else if (!b.has(key)) differences.push({ key, kind: 'removed' });
    else if (a.get(key)!.hash !== b.get(key)!.hash) different.push(key);
  }
  const folder = `compare-${before}`;
  const page = await browser.newPage();
  for (const key of different) {
    const { pixels, before: was, after: is, png } = await comparePixels(page, readFileSync(pictureFile(before, key)), readFileSync(pictureFile(after, key)));
    if (!pixels && `${was}` === `${is}`) continue;
    const file = join(folder, `${key}.png`);
    mkdirSync(dirname(join(runDir(after), file)), { recursive: true });
    writeFileSync(join(runDir(after), file), Buffer.from(png, 'base64'));
    differences.push({ key, kind: 'changed', pixels, file, ...(`${was}` !== `${is}` && { size: `${was.join('×')} → ${is.join('×')}` }) });
  }
  await page.close();
  const notes = old.chromium === now.chromium ? [] : [`Chromiumのバージョンが違います: ${old.chromium} → ${now.chromium}`];
  const result: Comparison = { before, after, compared: keys.filter((key) => a.has(key) && b.has(key)).length, differences: differences.sort((x, y) => x.key.localeCompare(y.key)), notes };
  mkdirSync(join(runDir(after), folder), { recursive: true });
  writeFileSync(join(runDir(after), folder, 'differences.json'), `${JSON.stringify(result, null, 1)}\n`);
  writeFileSync(join(runDir(after), folder, 'index.html'), pageOf(result));
  return result;
}

const LABEL = { changed: '変わった', added: '増えた', removed: '無くなった' } as const;

function pageOf({ before, after, compared, differences, notes }: Comparison): string {
  const picture = (src: string, title: string) => `<figure><figcaption>${title}</figcaption><img loading="lazy" src="${src}" alt="${title}"></figure>`;
  const row = ({ key, kind, pixels, size, file }: Difference) => `<section><h2>${key}</h2><p>${LABEL[kind]}${pixels === undefined ? '' : ` ${pixels}画素`}${size ? ` 大きさ ${size}` : ''}</p><div>${
    kind === 'added' ? '' : picture(`../../${before}/${key}.png`, '前')}${kind === 'removed' ? '' : picture(`../${key}.png`, '後')}${file ? picture(`../${file}`, '違う画素（赤）') : ''}</div></section>`;
  return `<!doctype html><html lang="ja"><meta charset="utf-8"><title>画像の比べ</title>
<style>body{font:15px/1.7 system-ui;margin:24px;background:#fff;color:#111}div{display:flex;gap:16px;align-items:start}figure{margin:0;flex:1;min-width:0}img{max-width:100%;border:1px solid #999}h2{font-size:16px;margin:32px 0 0}</style>
<h1>${before} → ${after}</h1><p>比べた画像 ${compared}枚、違い ${differences.length}件</p>${notes.map((note) => `<p>${note}</p>`).join('')}${differences.map(row).join('')}</html>\n`;
}
