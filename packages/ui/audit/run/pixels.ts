// A second way to read the colors: looks for both colors of every row in a screenshot. Needs colors.json.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { OWN } from '../define.ts';
import { act, forceVisited, type Row } from './colors.ts';
import { atOnce, outFile, save, SURFACES, THEMES, withPage, type Session } from './page.ts';

const AROUND = 64;

/** Says which colors.json was compared, so that an old comparison is not taken for a new one. */
export const colorsHash = () => createHash('sha256').update(readFileSync(outFile('colors.json'))).digest('hex');

export async function run({ open, plan: getPlan }: Session) {
  const plan = await getPlan();
  const rows: Row[] = JSON.parse(readFileSync(outFile('colors.json'), 'utf8'));
  const missing: string[] = [];
  let seen = 0;
  // Three shares of the samples for each place: more pages, less waiting.
  const parts = THEMES.flatMap((theme) => SURFACES.flatMap((surface) => [0, 1, 2].map((share) => ({ theme, surface, share }))));
  await atOnce(8, parts, async ({ theme, surface, share }) => {
    // Without motion the Spinner stands still, with its strongest dot at full strength.
    const page = await open({ theme, surface }, { deviceScaleFactor: 3, reducedMotion: 'reduce' });
    for (const sample of plan.samples) {
      if (sample.index % 3 !== share || (sample.own && surface !== 'overlay')) continue;
      const mine = rows.filter((r) => r.component === sample.component && r.look === sample.look && r.state === sample.state && r.theme === theme && r.surface === (sample.own ? '自分の面' : surface));
      // First, because a screenshot that has to scroll takes the sample away from under the pointer.
      await page.locator(`[data-sample="${sample.index}"]`).evaluate((el) => el.scrollIntoView({ block: 'center' }));
      const undo = await act(page, sample);
      if (sample.visited) await forceVisited(page, sample.index);
      // The list of an open Select lies over its own label.
      const hide = sample.own ? null : await page.addStyleTag({ content: `${OWN.list} { visibility: hidden }` });
      const at = page.locator(sample.own ? OWN[sample.own] : `[data-sample="${sample.index}"]`);
      // The line and the ring of a toast stand on the page around it, beyond its shadow.
      const box = sample.own === 'toast' ? (await at.boundingBox())! : null;
      const png = (await (box
        ? page.screenshot({ caret: 'hide', animations: 'allow', clip: { x: Math.max(0, box.x - AROUND), y: box.y - AROUND, width: box.width + 2 * AROUND, height: box.height + AROUND } })
        : at.screenshot({ caret: 'hide', animations: 'allow' }))).toString('base64');
      await hide?.evaluate((el) => (el as Element).remove());
      const lost = await page.evaluate(async ({ png, wanted }) => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
        const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
        context.drawImage(image, 0, 0);
        const { data } = context.getImageData(0, 0, image.width, image.height);
        const colors = new Set<number>();
        for (let i = 0; i < data.length; i += 4) colors.add((data[i]! << 16) | (data[i + 1]! << 8) | data[i + 2]!);
        // One step per channel: the browser and the calculation may round a translucent color differently.
        const near = (hex: string) => {
          const n = parseInt(hex.slice(1), 16);
          for (let r = -1; r <= 1; r++) for (let g = -1; g <= 1; g++) for (let b = -1; b <= 1; b++) if (colors.has(n + (r << 16) + (g << 8) + b)) return true;
          return false;
        };
        return wanted.map((hex) => !near(hex));
      }, { png, wanted: mine.flatMap(({ fg, bg }) => [fg, bg]) });
      mine.forEach((row, i) => {
        seen++;
        for (const [n, name] of [[0, 'fg'], [1, 'bg']] as const) if (lost[i * 2 + n]) missing.push(`${row.component} / ${row.look} / ${row.state} / ${row.target} / ${row.surface} / ${row.theme}: ${name} ${row[name]}`);
      });
      await undo();
    }
    await page.context().close();
  });
  save('pixels.json', { of: colorsHash(), seen, missing });
  console.log(`画素で確認: ${rows.length}件のうち${seen}件を見て、色が見つからない ${missing.length}件`);
  for (const line of missing.slice(0, 30)) console.log(line);
  if (seen !== rows.length || missing.length) process.exitCode = 1;
}

if (import.meta.main) await withPage(run);
