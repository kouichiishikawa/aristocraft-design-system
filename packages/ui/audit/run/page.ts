// Starts the page of the audit and one browser. Used by the scripts next to it.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, type BrowserContextOptions, type Page } from 'playwright';
import { createServer } from 'vite';
import type { Audit } from '../main.tsx';

export const PORT = 6112;
export const THEMES = ['light', 'dark'] as const;
export const SURFACES = ['default', 'sunken', 'raised', 'overlay'] as const;
const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Everything a script measures goes here, and run/report.ts reads it. Not committed. */
const OUT = process.env.AUDIT_OUT ?? here('../../../../node_modules/.cache/a11y-audit');
export const outFile = (name: string) => `${OUT}/${name}`;
export function save(name: string, data: unknown) {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(outFile(name), typeof data === 'string' ? data : `${JSON.stringify(data, null, 1)}\n`);
}

export type Plan = Audit['plan'];
export interface Session {
  open: (query: Record<string, string>, options?: BrowserContextOptions) => Promise<Page>;
  plan: () => Promise<Plan>;
}

export async function withPage(work: (session: Session) => Promise<void>) {
  const server = await createServer({ configFile: here('../../vite.config.ts'), root: here('..'), server: { port: PORT, strictPort: true }, logLevel: 'error' });
  await server.listen();
  const browser = await chromium.launch();
  const open: Session['open'] = async (query, options = {}) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 1024 }, ...options });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    page.on('pageerror', (error) => { throw error; });
    await page.goto(`http://localhost:${PORT}/?${new URLSearchParams(query)}`, { timeout: 30_000 });
    await page.waitForFunction(() => Boolean(window.audit), undefined, { timeout: 30_000 });
    return page;
  };
  try {
    await work({ open, plan: async () => (await open({ view: 'colors', component: 'none' })).evaluate(() => window.audit.plan) });
  } finally {
    await browser.close();
    await server.close();
  }
}

/** Runs `work` on every item, `many` at a time. */
export async function atOnce<T>(many: number, items: readonly T[], work: (item: T) => Promise<void>) {
  const left = [...items];
  await Promise.all(Array.from({ length: many }, async () => { for (let item = left.shift(); item !== undefined; item = left.shift()) await work(item); }));
}
