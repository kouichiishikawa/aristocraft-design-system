// Prints the `use_figma` script that builds one of the Radio components on the "Radio" page.
//   node figma/radio-stage.js <control|option|group> [--check] → use_figma   (in that order, after field-parts-stage.js)
// Design: docs/components/radio.md. What exists is updated in place; --check only lists the differences (lib/field.js).
import { choiceScript } from './lib/choice.js';

process.stdout.write(choiceScript('Radio', process.argv[2]));
