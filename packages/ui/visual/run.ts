// Takes a picture of every story, compares it with the last run, and lists what differs: npm run visual
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { captureSteady, openCamera } from './lib/capture.ts';
import { compareRuns } from './lib/compare.ts';
import { share } from './lib/pool.ts';
import { latest, newRun, pictureFile, readRun, readShots, runDir, saveRun, saveShot } from './lib/store.ts';
import { build, readStories, serve } from './lib/storybook.ts';
import { keyOf, planOf, type Run } from './lib/types.ts';

/** Pages open at a time. Each has a browser of its own: pages of one browser wait for each other. */
const PAGES = 4;
const { values: options } = parseArgs({ options: { only: { type: 'string' }, against: { type: 'string' }, resume: { type: 'string' } } });
if (options.resume && options.only) throw new Error('--resume は、始めたときの範囲のまま続けます。--only は付けません');
if (options.against) readRun(options.against); // before the work, not after it

const browser = await chromium.launch();

/** The Storybook is built once and kept with the pictures, so that a resumed run goes on with the same code. */
function start(): Run {
  if (options.resume) return readRun(options.resume);
  const only = options.only ?? null;
  const made = newRun();
  build(join(runDir(made.name), 'storybook'));
  const stories = readStories(join(runDir(made.name), 'storybook')).filter(({ id }) => !only || id.includes(only));
  if (!stories.length) throw new Error(`「${only}」を含むstoryがありません`);
  const run: Run = { ...made, only, startedAt: new Date().toISOString(), finishedAt: null, chromium: browser.version(), stories, planned: planOf(stories).length, taken: 0, missed: {} };
  saveRun(run);
  return run;
}

async function takeAll(run: Run) {
  const done = readShots(run.name);
  const left = planOf(run.stories).filter((plan) => !done.has(keyOf(plan)));
  console.log(`${run.name}: story ${run.stories.length}件、予定 ${run.planned}枚、残り ${left.length}枚`);
  const stop = await serve(join(runDir(run.name), 'storybook'));
  const cameras = await Promise.all(Array.from({ length: PAGES }, openCamera));
  const missed: Run['missed'] = {};
  let count = 0;
  try {
    await share(cameras, left, async (camera, plan) => {
      try {
        saveShot(run.name, await captureSteady(camera, plan, pictureFile(run.name, keyOf(plan))));
      } catch (error) {
        missed[keyOf(plan)] = String(error).split('\n')[0]!;
      }
      if (++count % 200 === 0) console.log(`  ${count} / ${left.length}`);
    });
  } finally {
    await Promise.all(cameras.map((one) => one.browser.close()));
    await stop();
  }
  const shots = readShots(run.name);
  saveRun({ ...run, finishedAt: new Date().toISOString(), taken: shots.size, missed });
  console.log(`撮った ${shots.size}枚 / 予定 ${run.planned}枚（${runDir(run.name)}）`);
  for (const [key, why] of Object.entries(missed)) console.log(`  撮れない ${key}: ${why}`);
  const all = [...shots.values()];
  for (const { key, error } of all.filter((shot) => shot.error)) console.log(`  playが失敗 ${key}: ${error!.split('\n')[0]}`);
  const retried = all.filter((shot) => shot.retried && !shot.error);
  if (retried.length) console.log(`  playが失敗し、やり直して撮れた ${retried.length}枚`);
  for (const { key, retried: why } of retried) console.log(`    ${key}（${why!.length}回）: ${why![0]}`);
  for (const { key } of all.filter((shot) => shot.restless)) console.log(`  止まらない ${key}`);
  if (shots.size !== run.planned) process.exitCode = 1;
}

try {
  const run = start();
  if (run.chromium !== browser.version()) throw new Error(`始めたときとChromiumのバージョンが違います（${run.chromium} → ${browser.version()}）。新しく撮ってください`);
  await takeAll(run);
  const before = options.against ?? latest(run.name);
  if (!before) console.log('前の画像がありません。次に流したときから比べます');
  else {
    const { compared, differences, notes } = await compareRuns(browser, before, run.name);
    console.log(`${before} と比べた: ${compared}枚、違い ${differences.length}件`);
    for (const note of notes) console.log(`  ${note}`);
    for (const { key, kind, pixels, size } of differences) console.log(`  ${{ changed: '変わった', added: '増えた', removed: '無くなった' }[kind]} ${key}${pixels === undefined ? '' : ` ${pixels}画素`}${size ? ` ${size}` : ''}`);
    const page = join(runDir(run.name), `compare-${before}`, 'index.html');
    if (differences.length && existsSync(page)) console.log(`  並べて見る: ${page}`);
    if (differences.length) process.exitCode = 1;
  }
} finally {
  await browser.close();
}
