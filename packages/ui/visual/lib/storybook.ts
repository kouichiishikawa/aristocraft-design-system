// Builds the Storybook into the folder of the run, and serves it from there.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Story } from './types.ts';

export const PORT = 6126;
const ui = fileURLToPath(new URL('../..', import.meta.url));
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

/** With the settings of this folder (main.ts, preview.ts), and with React for development, as in the tests: it applies every change before `play` goes on. */
export function build(to: string) {
  execFileSync('npx', ['storybook', 'build', '--quiet', '-c', 'visual', '-o', to], { cwd: ui, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, NODE_ENV: 'development', STORYBOOK_DISABLE_TELEMETRY: '1' } });
}

export function readStories(dir: string): Story[] {
  const { entries } = JSON.parse(readFileSync(join(dir, 'index.json'), 'utf8')) as { entries: Record<string, Story & { type: string }> };
  return Object.values(entries).filter((entry) => entry.type === 'story').map(({ id, title, name }) => ({ id, title, name }));
}

export async function serve(dir: string): Promise<() => Promise<void>> {
  const server = createServer(async (request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url!, 'http://localhost').pathname));
    try {
      const body = await readFile(join(dir, path));
      response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream', 'cache-control': 'max-age=3600' }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((done, fail) => server.once('error', fail).listen(PORT, '127.0.0.1', done));
  return () => new Promise((done) => { server.close(() => done()); server.closeAllConnections(); });
}
