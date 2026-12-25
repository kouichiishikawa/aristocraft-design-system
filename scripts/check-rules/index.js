// Checks the rules that types and tests cannot see: `npm run check:rules`. Exit code 1 on any violation.
// What each check does and how to add an exception: docs/rule-checks.md
import { fileURLToPath } from 'node:url';
import { checkBoundaries } from './boundaries.js';
import { checkCoverage } from './coverage.js';
import { checkCssValues } from './css-values.js';
import * as exceptions from './exceptions.js';

const root = fileURLToPath(new URL('../..', import.meta.url));
const results = {
  'package boundaries (AGENTS.md)': checkBoundaries(root, exceptions),
  'raw CSS values': checkCssValues(root, exceptions.rawValues),
  'story, doc and A2UI registration': checkCoverage(root, exceptions.coverage),
};

let failed = false;
for (const [name, errors] of Object.entries(results)) {
  if (errors.length === 0) console.log(`${name}: ok`);
  else {
    failed = true;
    console.error(`${name}: ${errors.length} error(s)\n${errors.map((e) => `  ${e}`).join('\n')}`);
  }
}
if (failed) {
  console.error('How to fix or add an exception: docs/rule-checks.md');
  process.exit(1);
}
