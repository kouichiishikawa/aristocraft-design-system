// Starts Vite and a headless Chromium, and measures the components. Nothing here talks to Figma.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import { createServer } from 'vite';

/** Runs `work({ specs, measureSet })` and always stops the server and the browser. */
export async function withBrowser(work) {
  const here = fileURLToPath(new URL('.', import.meta.url));
  const server = await createServer({
    root: here, configFile: false, logLevel: 'error', plugins: [react()],
    cacheDir: mkdtempSync(join(tmpdir(), 'figma-diff-')),
    server: { port: 6113, hmr: false, watch: null, fs: { allow: [fileURLToPath(new URL('../../../..', import.meta.url))] } },
    // A class is found by its name in the CSS Module: `.Button-button`.
    css: { modules: { generateScopedName: (name, file) => `${basename(file).split('.')[0]}-${name}` } },
  });
  const browser = await chromium.launch();
  try {
    await server.listen();
    const url = server.resolvedUrls.local[0];
    // Reduced motion: nothing moves while it is measured, and Spinner stands still in the frame that Figma shows.
    const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1000, height: 900 } });
    const open = async () => {
      const page = await context.newPage();
      page.setDefaultTimeout(5000);
      page.on('pageerror', (e) => console.error(`page: ${e.message}`));
      await page.goto(url, { timeout: 30000 });
      await page.waitForFunction(() => window.ready, null, { timeout: 30000 });
      return page;
    };
    const first = await open();
    const specs = await first.evaluate(() => window.specs());
    return await work({ specs, measureSet: async (name, cases, vars) => { const page = await open(); try { return await measure(page, specs[name], name, cases, vars); } finally { await page.close(); } }, page: open });
  } finally {
    await browser.close();
    await server.close();
  }
}

async function measure(page, spec, name, cases, vars) {
  const states = await page.evaluate(([n, list]) => window.draw(n, list), [name, cases]);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  for (const state of states.filter((s) => s !== 'visited')) {
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: `[data-force="${state}"]` });
    for (const nodeId of nodeIds) await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: state.split(' ') });
  }
  const read = (keys) => page.evaluate(([k, v]) => window.measure(k, v), [keys, vars]);
  const stepsOf = (c) => spec.steps?.[c.variant.State] ?? spec.steps?.['*'];
  const out = await read(cases.filter((c) => !stepsOf(c)).map((c) => c.key));
  // A list has to be opened for real, one at a time.
  for (const c of cases.filter(stepsOf)) {
    for (const [action, selector, ...rest] of stepsOf(c)) {
      const at = selector.replace('{case}', `[data-case="${c.key}"]`);
      await page.locator(at).first()[action](...rest);
    }
    // The list fades in, also with reduced motion.
    await page.waitForTimeout(60);
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    Object.assign(out, await read([c.key]));
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => ![...document.querySelectorAll('[role="listbox"], [role="menu"]')].some((e) => e.getClientRects().length));
  }
  return out;
}
