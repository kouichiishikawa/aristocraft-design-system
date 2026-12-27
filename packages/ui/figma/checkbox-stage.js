// Prints the `use_figma` script that builds one of the Checkbox components on the "Checkbox" page.
//   node figma/checkbox-stage.js <control|option|group> [--check] → use_figma   (in that order, after field-parts-stage.js)
// Design: docs/components/checkbox.md. What exists is updated in place; --check only lists the differences (lib/field.js).
import { choiceScript } from './lib/choice.js';

process.stdout.write(choiceScript('Checkbox', process.argv[2]));
