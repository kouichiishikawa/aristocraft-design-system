// Does the comparison find what it has to find? node --test packages/ui/visual/visual.test.ts
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { capture, openCamera } from './lib/capture.ts';
import { compareRuns } from './lib/compare.ts';
import { findings } from './lib/findings.ts';
import { latest, newRun, pictureFile, readShots, root, runDir, saveRun, saveShot } from './lib/store.ts';
import { serve } from './lib/storybook.ts';
import { keyOf, planOf, type Run } from './lib/types.ts';

const repo = fileURLToPath(new URL('../../..', import.meta.url));
const stories = ['a', 'b', 'c'].map((id) => ({ id, title: id, name: id }));
let browser: Browser;
before(async () => { process.env.VISUAL_OUT = mkdtempSync(join(tmpdir(), 'visual-')); browser = await chromium.launch(); });
after(() => browser.close());

async function picture(html: string, width = 40) {
  const page = await browser.newPage({ viewport: { width, height: 30 } });
  await page.setContent(`<body style="margin:0;background:#fff">${html}`);
  const png = await page.screenshot({ fullPage: true });
  await page.close();
  return png;
}

function runWith(pictures: Record<string, Buffer>, more: Partial<Run> = {}) {
  const run: Run = { ...newRun(), only: null, startedAt: new Date().toISOString(), finishedAt: new Date().toISOString(), chromium: '1', stories, planned: 18, taken: 0, missed: {}, ...more };
  saveRun(run);
  for (const [key, png] of Object.entries(pictures)) {
    mkdirSync(dirname(pictureFile(run.name, key)), { recursive: true });
    writeFileSync(pictureFile(run.name, key), png);
    saveShot(run.name, { key, hash: createHash('sha256').update(png).digest('hex'), findings: [] });
  }
  return run.name;
}

test('every story is planned in both themes and all widths, under its own name', () => {
  const plan = planOf(stories);
  assert.equal(plan.length, 3 * 2 * 3);
  assert.equal(new Set(plan.map(keyOf)).size, plan.length);
});

test('the same pictures have no difference; one faint pixel, a new size, a missing and a new picture do', async () => {
  const plain = await picture('');
  const faint = await picture('<i style="position:absolute;left:7px;top:5px;width:1px;height:1px;background:#fefefe">');
  const tall = await picture('<div style="height:50px">');
  const old = runWith({ '390-light/a': plain, '390-dark/a': plain, '390-light/b': plain, '390-light/c': plain });
  assert.deepEqual((await compareRuns(browser, old, runWith({ '390-light/a': plain, '390-dark/a': plain, '390-light/b': plain, '390-light/c': plain }))).differences, []);

  const now = runWith({ '390-light/a': faint, '390-dark/a': plain, '390-light/b': tall, '768-light/a': plain });
  const { compared, differences } = await compareRuns(browser, old, now);
  assert.equal(compared, 3);
  assert.deepEqual(differences.map(({ key, kind, pixels, size }) => [key, kind, pixels, size]), [
    ['390-light/a', 'changed', 1, undefined],
    ['390-light/b', 'changed', 40 * 20, '40×30 → 40×50'],
    ['390-light/c', 'removed', undefined, undefined],
    ['768-light/a', 'added', undefined, undefined],
  ]);
  assert.match(readFileSync(join(runDir(now), `compare-${old}`, 'index.html'), 'utf8'), /違い 4件/);
});

test('a run of some stories does not report the others as gone', async () => {
  const plain = await picture('');
  const old = runWith({ '390-light/a': plain, '390-light/b': plain });
  const some = runWith({ '390-light/a': plain }, { only: 'a', stories: stories.slice(0, 1) });
  assert.deepEqual((await compareRuns(browser, old, some)).differences, []);
});

test('a run of some stories reports the ones of its own choice that are gone or new', async () => {
  const plain = await picture('');
  const button = (...ids: string[]) => ids.map((id) => ({ id: `button--${id}`, title: id, name: id }));
  const whole = runWith({ '390-light/button--a': plain, '390-light/button--b': plain, '390-light/tag--a': plain });
  const some = runWith({ '390-light/button--a': plain }, { only: 'button--', stories: button('a') });
  const kinds = async (one: string, two: string) => (await compareRuns(browser, one, two)).differences.map(({ key, kind }) => [key, kind]);
  assert.deepEqual(await kinds(whole, some), [['390-light/button--b', 'removed']]);
  assert.deepEqual(await kinds(some, whole), [['390-light/button--b', 'added']]);
});

test('compared with the newest run that took every picture of all stories', () => {
  const whole = runWith({}, { startedAt: '2030-01-02', taken: 18 });
  runWith({}, { startedAt: '2030-01-03', only: 'a', taken: 18 });
  runWith({}, { startedAt: '2030-01-04', finishedAt: null, taken: 18 });
  runWith({}, { startedAt: '2030-01-04', taken: 17, missed: { '390-light/a': '30秒たっても終わらない' } });
  const now = runWith({}, { startedAt: '2030-01-05' });
  assert.equal(latest(now), whole);
});

test('a new run never takes the folder of an old one, and a picture with a cut-off line is taken again', async () => {
  assert.notEqual(newRun().name, newRun().name);
  // The second one ends with a brace, and is no more complete than the first.
  for (const cut of ['{"key":"390-light/b","ha', '{"key":"390-light/b","hash":"1","findings":[{"kind":"wide"}']) {
    const plain = await picture('');
    const name = runWith({ '390-light/a': plain, '390-light/b': plain, '390-light/c': plain });
    const lines = readFileSync(join(runDir(name), 'shots.jsonl'), 'utf8').trim().split('\n');
    writeFileSync(join(runDir(name), 'shots.jsonl'), `${lines[0]}\n${cut}`);
    assert.deepEqual([...readShots(name).keys()], ['390-light/a']);
    for (const line of lines.slice(1)) saveShot(name, JSON.parse(line)); // as --resume does
    assert.deepEqual([...readShots(name).keys()].sort(), ['390-light/a', '390-light/b', '390-light/c']);
  }
});

test('pictures are not kept in the repository, also not through a link', () => {
  assert.throws(() => root(join(repo, 'packages/ui/visual/out')));
  assert.throws(() => root(repo));
  const link = join(mkdtempSync(join(tmpdir(), 'visual-')), 'link');
  symlinkSync(repo, link);
  assert.throws(() => root(join(link, 'out')));
  assert.ok(root(join(tmpdir(), 'visual-elsewhere')));
});

test('the signs of a broken layout', async () => {
  const look = async (html: string) => {
    const page = await browser.newPage({ viewport: { width: 200, height: 200 } });
    await page.setContent(`<body style="margin:0;font:16px/20px sans-serif">${html}`);
    const kinds = new Set((await page.evaluate(findings)).map(({ kind }) => kind));
    await page.close();
    return [...kinds].sort();
  };
  assert.deepEqual(await look('<p>fine</p><p>also fine</p>'), []);
  assert.deepEqual(await look('<button style="width:300px">too wide</button>'), ['outside', 'wide']);
  assert.deepEqual(await look('<div style="width:50px;overflow:hidden;white-space:nowrap">a long line of text</div>'), ['cut']);
  assert.deepEqual(await look('<div style="height:20px">under</div><div style="margin-top:-20px">over</div>'), ['overlap']);
  assert.deepEqual(await look('<div style="height:20px">page</div><div style="position:absolute;top:0">list</div>'), []);
  assert.deepEqual(await look('<div style="width:100px;overflow-x:auto;white-space:nowrap">a row that can be scrolled</div>'), []);
  assert.deepEqual(await look('<div></div>'), ['empty']);
});

test('a story that loops for ever is given up, and the next one is taken', { timeout: 20_000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'visual-'));
  // As the check of a story does: it changes the page, and is called again by that change.
  writeFileSync(join(dir, 'iframe.html'), `<body>text<script>
    window.__STORYBOOK_ADDONS_CHANNEL__ = { last: (event) => event === 'storyFinished' ? [{ status: 'success' }] : undefined };
    if (location.search.includes('id=a&')) addEventListener('load', () => setTimeout(() => {
      const again = () => { const i = document.createElement('i'); document.body.append(i); i.remove(); };
      new MutationObserver(again).observe(document.body, { childList: true });
      again();
    }));</script>`);
  const stop = await serve(dir);
  const camera = await openCamera();
  const first = camera.browser;
  try {
    const [loop, , , , , , fine] = planOf(stories).sort((a, b) => a.story.id.localeCompare(b.story.id));
    await assert.rejects(capture(camera, loop!, join(dir, 'a.png'), 2000), /2秒たっても終わらない/);
    assert.equal(first.isConnected(), false);
    assert.equal((await capture(camera, fine!, join(dir, 'b.png'), 5000)).error, undefined);
  } finally {
    await camera.browser.close();
    await stop();
  }
});

test('a play that throws is a failure, although the story says it ended well', { timeout: 20_000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'visual-'));
  writeFileSync(join(dir, 'iframe.html'), `<body>text<script>
    const fails = location.search.includes('id=a&');
    window.__STORYBOOK_ADDONS_CHANNEL__ = { last: (event) => event === 'storyFinished' ? [{ status: 'success' }] : event === 'playFunctionThrewException' && fails ? [{ message: 'no' }] : undefined };
  </script>`);
  const stop = await serve(dir);
  const camera = await openCamera();
  try {
    const errorOf = async (id: string) => (await capture(camera, planOf(stories).find(({ story }) => story.id === id)!, join(dir, `${id}.png`))).error;
    assert.deepEqual([await errorOf('a'), await errorOf('b')], ['no', undefined]);
  } finally {
    await camera.browser.close();
    await stop();
  }
});
