// measure.js runs in the browser, so it is tried in one (the Chromium of Playwright, as in browser.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

let browser, page;
before(async () => { browser = await chromium.launch(); page = await browser.newPage(); });
after(() => browser.close());

/** What measure.js reads from `#it` in this HTML. */
async function measured(html, rule = {}, hasRing = undefined, isText = false) {
  await page.setContent(html);
  await page.addScriptTag({ type: 'module', content: `${readFileSync(new URL('./measure.js', import.meta.url), 'utf8')}\nwindow.read = read;` });
  await page.waitForFunction(() => window.read);
  return page.evaluate(([r, ring, text]) => window.read(document.querySelector('#it'), r, document.body, text, ring), [rule, hasRing, isText]);
}
const RED = 'rgb(255, 0, 0)', BLUE = 'rgb(0, 0, 255)';
const icon = (attributes, shape = '<path d="M0 0h9"/>') => `<svg id="it" width="16" height="16" style="color: ${RED}" fill="none" stroke="currentColor" ${attributes}>${shape}</svg>`;

test('a layer that is hidden with visibility is not shown', async () => {
  assert.equal((await measured('<p id="it">a</p>')).shown, true);
  assert.equal((await measured('<p id="it" style="visibility: hidden">a</p>')).shown, false);
  assert.equal((await measured('<div style="visibility: hidden"><p id="it">a</p></div>')).shown, false);
  assert.equal((await measured('<p id="it" style="visibility: hidden; outline: 2px solid">a</p>', { ring: true })).shown, false);
});

test('the color of an icon is the paint of its shapes, not the CSS color', async () => {
  assert.deepEqual((await measured(icon(''))).inks, [RED]);
  assert.deepEqual((await measured(icon(`style="color: ${RED}; stroke: ${BLUE}"`).replace(`style="color: ${RED}" `, ''))).inks, [BLUE]);
  assert.deepEqual((await measured(icon('').replace('stroke="currentColor"', 'stroke="none"'))).inks, []);
  assert.deepEqual((await measured(icon('', `<path d="M0 0h9"/><path d="M0 9h9" stroke="${BLUE}"/>`))).inks, [RED, BLUE]);
  assert.deepEqual((await measured(icon('', '<path d="M0 0h9" stroke="none" fill="currentColor"/>'))).inks, [RED]);
});

test('the color of a Spinner is the ground of its dots', async () => {
  const spinner = (ground) => `<style>i::before { content: ''; background: ${ground} }</style><span id="it" style="color: ${RED}"><i></i><i></i></span>`;
  assert.deepEqual((await measured(spinner('currentColor'))).inks, [RED]);
  assert.deepEqual((await measured(spinner('none'))).inks, []);
});

test('a shape that paints nothing has no color, and a faint one has a faint color', async () => {
  const line = (more) => measured(icon('', `<path d="M0 0h9" ${more}/>`)).then((m) => m.inks);
  for (const gone of ['style="display: none"', 'stroke-opacity="0"', 'opacity="0"', 'visibility="hidden"']) assert.deepEqual(await line(gone), [], gone);
  assert.deepEqual((await measured(icon('', '<g opacity="0"><path d="M0 0h9"/></g>'))).inks, []);
  assert.deepEqual((await measured(icon('', '<g style="display: none"><path d="M0 0h9"/></g>'))).inks, []);
  assert.deepEqual((await measured(icon('', '<defs><path d="M0 0h9"/></defs>'))).inks, []);
  assert.deepEqual((await measured(icon('', '<path d="M0 0h9" stroke="none" fill="currentColor" fill-opacity="0"/>'))).inks, []);
  assert.deepEqual(await line('stroke-opacity="0.5"'), ['rgba(255, 0, 0, 0.5)']);
  const shape = await measured(`<svg><circle id="it" r="4" fill="${RED}" fill-opacity="0" stroke="${BLUE}" stroke-opacity="0.5"/></svg>`, { svg: true });
  assert.deepEqual([shape.fill, shape.stroke], ['rgba(255, 0, 0, 0)', 'rgba(0, 0, 255, 0.5)']);
});

test('every side has its own line color, every corner its own bend', async () => {
  const box = await measured(`<p id="it" style="border: 1px solid ${RED}; border-bottom-color: ${BLUE}; border-left: 0">a</p>`);
  assert.deepEqual(box.stroke, [RED, RED, BLUE, null]);
  const bent = await measured('<p id="it" style="border-radius: 8px; corner-shape: superellipse(1.8) superellipse(1.8) round round">a</p>');
  assert.deepEqual(bent.smooth, [1.8, 1.8, 0, 0]);
});

test('the text is what is on the screen', async () => {
  assert.equal((await measured('<p id="it">Save<b>not this</b></p>')).string, 'Save');
  assert.equal((await measured('<input id="it" value="typed" placeholder="hint">')).string, 'typed');
  assert.equal((await measured('<input id="it" placeholder="hint">', { from: '::placeholder' })).string, 'hint');
  assert.equal((await measured('<input id="it" value="typed" placeholder="hint">', { from: '::placeholder' })).string, '');
  assert.equal((await measured('<button id="it" value="sent">Save</button>')).string, 'Save');
  assert.equal((await measured('<style>#it::after { content: " *" }</style><p id="it">Save</p>')).string, 'Save *');
});

test('looks that Figma does not have are listed', async () => {
  assert.deepEqual((await measured('<p id="it" style="transform: translate(4px, 4px); border: 1px solid">a</p>')).others, []);
  const styles = { 'mix-blend-mode: multiply': 'mixBlendMode multiply', 'filter: blur(2px)': 'filter blur(2px)', 'text-transform: uppercase': 'textTransform uppercase', 'font-style: italic': 'fontStyle italic', 'border: 1px dashed': 'borderStyle dashed' };
  for (const [css, said] of Object.entries(styles)) assert.deepEqual((await measured(`<p id="it" style="${css}">a</p>`)).others, [said]);
  assert.equal((await measured('<p id="it" style="rotate: 45deg">a</p>')).others.length, 1);
  assert.equal((await measured('<p id="it" style="background-image: linear-gradient(red, blue)">a</p>')).others.length, 1);
});

/** `#it` with a line that `::before` draws on its edge, or a ring that `::after` draws. `more` changes that pseudo-element. */
const lined = (more = '', own = '') => measured(`<style>#it { position: relative; border-radius: 8px; ${own} } #it::before { content: ''; position: absolute; inset: 0; border: 1px solid ${RED}; border-radius: inherit; corner-shape: inherit; ${more} }</style><p id="it">a</p>`, { line: '::before' });
const ringed = (more = '') => measured(`<style>#it { position: relative; border: 1px solid; border-radius: 8px } #it::after { content: ''; position: absolute; inset: -1px; outline: 1px solid ${RED}; border-radius: inherit; ${more} }</style><p id="it">a</p>`, { ring: '::after' });

test('a line that a pseudo-element draws is looked at on that pseudo-element', async () => {
  const usual = await lined(), ring = await ringed();
  assert.deepEqual([usual.others, usual.stroke[0], usual.strokeWidths[0]], [[], RED, 1]);
  assert.deepEqual([ring.others, ring.stroke, ring.shown], [[], RED, true]);
  for (const style of ['dashed', 'dotted', 'double']) {
    assert.deepEqual((await lined(`border-style: ${style}`)).others, [`borderStyle ${style}`]);
    assert.deepEqual((await ringed(`outline-style: ${style}`)).others, [`outlineStyle ${style}`]);
  }
  assert.deepEqual((await lined('border-bottom-style: dashed')).others, ['borderStyle dashed']);
  for (const more of ['filter: blur(2px)', 'rotate: 3deg', 'inset: -3px', 'margin: 2px', 'border-radius: 2px', 'position: static']) {
    assert.notDeepEqual((await lined(more)).others, [], more);
    assert.notDeepEqual((await ringed(more)).others, [], more);
  }
  assert.notDeepEqual((await lined('', 'border: 1px solid')).others, [], 'a second line, of the element itself');
});

test('a line of a pseudo-element that is not there has no color, and a faint one has a faint color', async () => {
  for (const gone of ['content: none', 'display: none', 'visibility: hidden']) {
    const line = await lined(gone);
    assert.deepEqual([line.stroke, line.strokeWidths], [[null, null, null, null], [0, 0, 0, 0]], gone);
    assert.equal((await ringed(gone)).shown, false, gone);
  }
  assert.equal((await lined('opacity: 0.5')).stroke[0], 'rgba(255, 0, 0, 0.5)');
  assert.equal((await ringed('opacity: 0.5')).stroke, 'rgba(255, 0, 0, 0.5)');
});

test('the kind of every other line counts too', async () => {
  assert.deepEqual((await measured('<p id="it" style="outline: 2px dashed">a</p>', { ring: true })).others, ['outlineStyle dashed']);
  assert.deepEqual((await measured('<p id="it" style="outline: 2px solid">a</p>', { ring: true })).others, []);
  assert.equal((await measured('<p id="it" style="outline: 2px solid">a</p>')).others.length, 1, 'no layer compares this outline');
  assert.deepEqual((await measured('<p id="it" style="outline: 2px solid">a</p>', {}, true)).others, [], 'another layer compares it');
  assert.deepEqual((await measured('<p id="it" style="text-decoration: underline">a</p>')).others, []);
  assert.deepEqual((await measured('<p id="it" style="text-decoration: underline wavy">a</p>')).others, ['textDecorationStyle wavy']);
  assert.deepEqual((await measured('<p id="it" style="text-decoration: line-through">a</p>')).others, ['textDecorationLine line-through']);
  const circle = (more) => measured(`<svg><circle id="it" r="4" stroke="${RED}" ${more}/></svg>`, { svg: true });
  assert.deepEqual((await circle('')).others, []);
  assert.deepEqual((await circle('stroke-dasharray="2 2"')).others, ['strokeDasharray 2px, 2px']);
});

test('the opacity of what is around a layer counts', async () => {
  const m = await measured('<div style="opacity: 0.5"><p id="it" style="opacity: 0.5">a</p></div>');
  assert.deepEqual([m.opacity, m.total], ['0.5', 0.25]);
});

test('the alignment of what is typed into a field is looked at', async () => {
  for (const [tag, text] of [['input', 'control'], ['textarea', 'block']]) {
    const field = (css, rule = {}) => measured(`<${tag} id="it" placeholder="hint" style="border: 0; ${css}"></${tag}>`, { text, ...rule }, undefined, true).then((m) => m.others);
    for (const css of ['', 'text-align: left', 'text-align: end; direction: rtl']) assert.deepEqual(await field(css), [], css);
    assert.deepEqual(await field('text-align: right'), ['textAlignHorizontal RIGHT']);
    assert.deepEqual(await field('text-align: end'), ['textAlignHorizontal RIGHT']);
    assert.deepEqual(await field('direction: rtl'), ['textAlignHorizontal RIGHT']);
    assert.deepEqual(await field('text-align: center', { from: '::placeholder' }), ['textAlignHorizontal CENTER']);
  }
});

test('a line that Figma draws as a filled box is a fill, but only when it is the one thing drawn', async () => {
  const bar = (css) => measured(`<div id="it" style="border: 0 solid ${RED}; ${css}"></div>`, { bar: true }).then((m) => [m.fill, m.stroke.filter(Boolean).length]);
  assert.deepEqual(await bar('border-top-width: 1px'), [RED, 0]);
  assert.deepEqual(await bar('border-left-width: 1px'), [RED, 0]);
  assert.deepEqual(await bar('border-top-width: 1px; border-bottom-width: 1px'), ['rgba(0, 0, 0, 0)', 2]);
  assert.deepEqual(await bar(`border-top-width: 1px; background: ${BLUE}`), [BLUE, 1]);
});

test('a child that lies on the element gives its ground and its shadow', async () => {
  const at = (face, own = '') => measured(`<div id="it" style="position: relative; width: 40px; height: 20px; border-radius: 4px; ${own}"><b style="position: absolute; inset: 0; border-radius: inherit; background: ${RED}; box-shadow: 0 1px 2px ${BLUE}; ${face}"></b></div>`, { face: 'b' });
  const good = await at('');
  assert.deepEqual([good.fill, good.shadow, good.others], [RED, `${BLUE} 0px 1px 2px 0px`, []]);
  const hidden = await at('visibility: hidden');
  assert.deepEqual([hidden.fill, hidden.shadow, hidden.others], ['rgba(0, 0, 0, 0)', 'none', []]);
  assert.equal((await at('opacity: 0.5')).fill, 'rgba(255, 0, 0, 0.5)');
  assert.deepEqual((await at('left: 3px')).others, ['face x 3px', 'face width -3px']);
  assert.equal((await at('border-radius: 0')).others.length, 4);
  assert.deepEqual((await at('border: 1px solid')).others, ['face border']);
  assert.deepEqual((await at('', `background: ${BLUE}`)).others, ['ground besides the face']);
});
