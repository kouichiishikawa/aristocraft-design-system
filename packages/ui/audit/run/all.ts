// All measurements on one server: node packages/ui/audit/run/all.ts, and then run/report.ts writes the documents.
import { run as colors } from './colors.ts';
import { run as keyboard } from './keyboard.ts';
import { run as layout } from './layout.ts';
import { withPage } from './page.ts';
import { run as pixels } from './pixels.ts';

// The pixels are compared with what colors has saved, so only the others can run beside each other.
await withPage((session) => Promise.all([colors(session).then(() => pixels(session)), keyboard(session), layout(session)]).then(() => {}));
