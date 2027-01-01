// Where the pictures are kept: one folder per run, outside every checkout of this repository, never overwritten.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Run, Shot } from './types.ts';

const here = dirname(fileURLToPath(import.meta.url));
const git = (...args: string[]) => execFileSync('git', ['-C', here, ...args], { encoding: 'utf8' }).trim();

/** The real path, also for a folder that does not exist yet: a link must not lead back into the repository. */
function real(path: string): string {
  return existsSync(path) ? realpathSync(path) : join(real(dirname(path)), basename(path));
}

/** The checkout this file is in, and the main one that its worktrees belong to. */
const checkouts = () => [git('rev-parse', '--show-toplevel'), dirname(git('rev-parse', '--path-format=absolute', '--git-common-dir'))].map(real);

/** The folder of all runs. Stops when it would be inside the repository: pictures are not committed. */
export function root(path = process.env.VISUAL_OUT ?? join(homedir(), '.cache/aristocraft-visual')): string {
  const at = real(resolve(path));
  for (const repo of checkouts()) if (at === repo || at.startsWith(repo + sep)) throw new Error(`画像の置き場所がリポの中です: ${at}`);
  return at;
}

export const runDir = (name: string) => join(root(), name);
export const pictureFile = (name: string, key: string) => join(runDir(name), `${key}.png`);

const runFile = (name: string) => join(runDir(name), 'run.json');
const shotsFile = (name: string) => join(runDir(name), 'shots.jsonl');
/** Written beside it first: a crash leaves the old file, not half of a new one that later runs cannot read. */
export function saveRun(run: Run) {
  writeFileSync(`${runFile(run.name)}.new`, `${JSON.stringify(run, null, 1)}\n`);
  renameSync(`${runFile(run.name)}.new`, runFile(run.name));
}
export function readRun(name: string): Run {
  if (!existsSync(runFile(name))) throw new Error(`${name} という回はありません（${root()}）`);
  return JSON.parse(readFileSync(runFile(name), 'utf8'));
}

/** A new folder, named after the commit. mkdir fails on an existing one, so an old run is never written over. */
export function newRun(): Pick<Run, 'name' | 'commit' | 'changed'> {
  const commit = git('rev-parse', 'HEAD');
  const changed = git('status', '--porcelain', '--', ':/packages', ':(exclude,top)packages/ui/visual') !== '';
  mkdirSync(root(), { recursive: true });
  for (let n = 1; ; n++) {
    const name = `${commit.slice(0, 7)}${changed ? '-changed' : ''}-${n}`;
    try {
      mkdirSync(runDir(name));
      return { name, commit, changed };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
  }
}

/** Starts with a new line, so that a line cut off by a crash does not swallow the next one. */
export function saveShot(name: string, shot: Shot) {
  appendFileSync(shotsFile(name), `\n${JSON.stringify(shot)}`);
}

function parse(line: string): Shot | null {
  try { return JSON.parse(line); } catch { return null; } // cut off by a crash: the picture is taken again
}

/** The pictures of a run. One whose file is gone does not count, and neither does a line cut off by a crash. */
export function readShots(name: string): Map<string, Shot> {
  const shots = new Map<string, Shot>();
  if (!existsSync(shotsFile(name))) return shots;
  for (const line of readFileSync(shotsFile(name), 'utf8').split('\n')) {
    const shot = parse(line);
    if (shot && existsSync(pictureFile(name, shot.key))) shots.set(shot.key, shot);
  }
  return shots;
}

/** The newest run that took every picture of all stories: what a new run is compared with when nothing else is named. */
export function latest(except: string): string | null {
  const runs = readdirSync(root()).filter((name) => name !== except && existsSync(runFile(name))).map(readRun);
  const whole = runs.filter((run) => run.finishedAt && !run.only && run.taken === run.planned).sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  return whole.at(-1)?.name ?? null;
}
