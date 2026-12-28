// measure.js runs in the browser, so it is tried in one (the Chromium of Playwright, as in browser.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

let browser, page;
before(async () => { browser = await chromium.launch(); page = await browser.newPage(); });
after(() => browser.close());

/** What measure.js reads from `#it` in this HTML. */
async function measured(html, rule = {}) {
  await page.setContent(html);
  await page.addScriptTag({ type: 'module', content: `${readFileSync(new URL('./measure.js', import.meta.url), 'utf8')}\nwindow.read = read;` });
  await page.waitForFunction(() => window.read);
  return page.evaluate((r) => window.read(document.querySelector('#it'), r, document.body, false), rule);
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
