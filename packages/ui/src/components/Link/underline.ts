/* Where the line under a link goes: it leaves the same room around every descender. Measures the painted pixels of the
   text. pen.ts draws the result. Design: docs/components/link.md */

/** Straight under these: their ink never reaches the line, so they are not measured for gaps. */
const CJK = /[\u2e80-\u30ff\u3100-\u312f\u31a0-\u31ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/u;
/** Joined or stacked scripts: one character cannot be drawn alone, so the browser's underline stays. */
const JOINED = /[\u0590-\u109f\u1780-\u18af]/u;
/** Room between ink and line, in line thicknesses. */
const ROOM = 1.1;
/** Shorter pieces than this many thicknesses are left out. */
const SHORTEST = 3;

interface Ink { top: number; bottom: number; columns: [x: number, ys: number[]][] }
interface Pen { thickness: number; room: number; foot: number; deepest: number; over: number }
interface Glyph { char: string; x: number; font: string; size: number }
interface Row { from: number; to: number; base: number; deep: number; glyphs: Glyph[] }

const inks = new Map<string, Ink>();
const ascents = new Map<string, { up: number; down: number }>();
let context: CanvasRenderingContext2D | null | undefined;

/** The canvas, in the page while it measures: outside it, WebKit draws Japanese in another weight than the page does. */
function canvas() {
  context ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (context && !context.canvas.isConnected) {
    context.canvas.style.display = 'none';
    document.documentElement.append(context.canvas);
  }
  return context;
}

/** Call after `measure`: takes the canvas out of the page. */
export const putAway = () => context?.canvas.remove();

/** Call when a font has loaded: the same font string now draws other shapes. */
export function forgetInk() {
  inks.clear();
  ascents.clear();
}

/** The painted pixels of one character, in px from its origin on the baseline. measureText differs between browsers. */
function inkOf(char: string, font: string, size: number): Ink {
  const key = `${font}|${char}`;
  const known = inks.get(key);
  if (known) return known;
  const cx = canvas()!;
  const scale = Math.max(1, Math.min(8, 256 / size));
  const n = Math.ceil(size * 2.5 * scale);
  cx.canvas.width = cx.canvas.height = n;
  cx.setTransform(scale, 0, 0, scale, 0, 0);
  cx.font = font;
  const [left, base] = [size * 0.5, size * 1.5];
  cx.fillText(char, left, base);
  const { data } = cx.getImageData(0, 0, n, n);
  const ink: Ink = { top: Infinity, bottom: -Infinity, columns: [] };
  for (let i = 0; i < n; i++) {
    const ys: number[] = [];
    for (let j = 0; j < n; j++) {
      if (data[(j * n + i) * 4 + 3]! < 128) continue;
      const y = (j + 0.5) / scale - base;
      ink.top = Math.min(ink.top, y - 0.5 / scale);
      ink.bottom = Math.max(ink.bottom, y + 0.5 / scale);
      if (y > 0.02 * size) ys.push(y);
    }
    if (ys.length) ink.columns.push([(i + 0.5) / scale - left, ys]);
  }
  if (inks.size > 4000) inks.clear(); // a font size that keeps changing
  inks.set(key, ink);
  return ink;
}

const fontOf = (style: CSSStyleDeclaration) => `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

/** From the top of a character's box to the baseline. Chromium rounds the ascent and the descent, WebKit does not: the
    height of the box tells which. */
function ascentOf(font: string, size: number, height: number) {
  let metrics = ascents.get(font);
  if (!metrics) {
    const cx = canvas()!;
    cx.font = font.replace(`${size}px`, '1000px'); // the canvas of WebKit rounds, so ask at a size where that is nothing
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = cx.measureText('x');
    ascents.set(font, (metrics = { up: (up * size) / 1000, down: (down * size) / 1000 }));
  }
  const { up, down } = metrics;
  const rounded = Math.round(up) + Math.round(down);
  return Math.abs(height - rounded) <= Math.abs(height - up - down) ? Math.round(up) : up;
}

function penOf(font: string, size: number, dot: number): Pen {
  const dash = inkOf('–', font, size);
  const raw = dash.bottom - dash.top;
  return {
    thickness: Math.max(2 * dot, Math.round(raw / dot) * dot),
    room: ROOM * raw,
    foot: inkOf('p', font, size).bottom,
    deepest: Math.max(...['g', 'j', 'p', 'q', 'y'].map((char) => inkOf(char, font, size).bottom)),
    over: Math.max(0, inkOf('o', font, size).bottom),
  };
}

/** The characters of the label, line by line, in px of the page. `scale` = a transform on an ancestor. */
function rowsOf(label: HTMLElement, scale: number): Row[] {
  const rows: Row[] = [];
  const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const boxes = [...label.getClientRects()];
  /** WebKit rounds the box of a character to whole px, but not the box of the label. */
  const exact = (x: number, side: 'left' | 'right') => boxes.map((box) => box[side]).find((edge) => Math.abs(edge - x) <= 1) ?? x;
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const style = getComputedStyle(node.parentElement!);
    const [font, size] = [fontOf(style), parseFloat(style.fontSize)];
    let at = 0;
    let run: { row: Row; at: number; x: number } | undefined;
    for (const raw of node.data) {
      const start = at;
      range.setStart(node, start);
      range.setEnd(node, (at += raw.length));
      const box = range.getClientRects()[0];
      if (!box?.width) continue;
      let row = rows.at(-1);
      const base = box.top + ascentOf(font, size, box.height / scale) * scale;
      if (!row || Math.abs(base - row.base) > box.height / 2) {
        rows.push((row = { from: box.left, to: box.right, base, deep: -Infinity, glyphs: [] }));
      }
      row.to = Math.max(row.to, box.right);
      if (run?.row !== row) run = { row, at: start, x: exact(box.left, 'left') };
      let x = box.left;
      if (scale === 1 && Number.isInteger(box.left) && Number.isInteger(box.right)) {
        const cx = canvas()!;
        cx.font = font;
        cx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
        const measured = run.x + cx.measureText(node.data.slice(run.at, at)).width - cx.measureText(raw).width; // with its kerning
        if (Math.abs(measured - x) <= 1) x = measured;
      }
      if (/\s/.test(raw)) continue;
      const char = style.textTransform === 'uppercase' ? raw.toUpperCase() : style.textTransform === 'lowercase' ? raw.toLowerCase() : raw;
      if (CJK.test(char)) row.deep = Math.max(row.deep, inkOf(char, font, size).bottom);
      else row.glyphs.push({ char, x, font, size });
    }
  }
  for (const row of rows) [row.from, row.to] = [exact(row.from, 'left'), exact(row.to, 'right')];
  return rows;
}

/** One line of text: `pieces` are the parts of the line, from the start of the text. */
export interface Line { left: number; y: number; width: number; pieces: [from: number, to: number][] }
export interface Underline { lines: Line[]; thickness: number }

/**
 * The line under the label, in px from `origin` (a box 1em wide). Only reads the page.
 * `undefined` = this text keeps the browser's underline.
 */
export function measure(label: HTMLElement, origin: Element): Underline | undefined {
  const style = getComputedStyle(label);
  if (!(context ?? canvas()) || style.writingMode !== 'horizontal-tb' || JOINED.test(label.textContent ?? '')) return;
  const size = parseFloat(style.fontSize);
  const zero = origin.getBoundingClientRect();
  const scale = zero.width / size;
  if (!scale) return;
  const dot = 1 / devicePixelRatio;
  const pen = penOf(fontOf(style), size, dot);
  const { thickness: t, room } = pen;
  const reach = room + t / 2;
  const rows = rowsOf(label, scale);
  if (!rows.length) return; // no text to measure
  const lines = rows.map((row): Line => {
    const width = (row.to - row.from) / scale;
    const lay = (top: number) => {
      // On whole dots of the screen, so that a thin line stays sharp.
      let dots = Math.round((row.base + top * scale) / dot);
      // Japanese keeps the same height as English. Only a character that would touch the line, such as （, moves it down.
      // WebKit paints the text on the next dot when its baseline falls between two.
      const painted = Math.ceil(row.base / dot - 0.01);
      const last = Math.ceil(painted + (row.deep * scale) / dot - 0.3); // the lowest dot with ink. A trace does not count
      dots = Math.max(dots, last + 1);
      const y = (dots * dot - row.base) / scale + t / 2;
      const blocked: [number, number][] = [];
      for (const { char, x, font, size: own } of row.glyphs) {
        for (const [dx, ys] of inkOf(char, font, own).columns) {
          let far = Infinity;
          for (const ink of ys) far = Math.min(far, Math.abs(ink - y));
          if (far >= reach) continue;
          const half = Math.sqrt(reach ** 2 - far ** 2); // the ends are round
          const center = (x - row.from) / scale + dx;
          blocked.push([center - half, center + half]);
        }
      }
      blocked.sort((a, b) => a[0] - b[0]);
      const pieces: [number, number][] = [];
      let [at, sum] = [0, 0];
      for (const [start, end] of [...blocked, [Infinity, Infinity] as const]) {
        const till = Math.min(start + t / 2, width);
        if (till - at >= SHORTEST * t) {
          pieces.push([at, till]);
          sum += till - at;
        }
        at = Math.max(at, end - t / 2);
      }
      return { y, pieces, sum };
    };
    let line = lay(Math.max(pen.foot / 2 + pen.over, pen.over + room));
    if (line.sum <= width / 4) {
      // Almost nothing left: one whole line under all the ink of the row. A row narrower than SHORTEST gets it too.
      const deepest = Math.max(pen.deepest, ...row.glyphs.map(({ char, font, size: own }) => inkOf(char, font, own).bottom));
      const middle = width / 2, half = Math.max(width, t) / 2;
      line = { ...lay(deepest + room + dot / 2 / scale), pieces: [[middle - half, middle + half]] };
    }
    return { left: (row.from - zero.left) / scale, y: (row.base - zero.top) / scale + line.y, width, pieces: line.pieces };
  });
  return { lines, thickness: t };
}

/** The `d` of the path. `cut` keeps only some parts of a piece, counted along the whole line (`total` px). */
export function pathOf({ lines, thickness: t }: Underline, cut?: (from: number, to: number, total: number) => [number, number][]) {
  const total = lines.reduce((sum, line) => sum + line.width, 0);
  let [d, before] = ['', 0];
  for (const { left, y, width, pieces } of lines) {
    for (const [from, to] of pieces) {
      for (const [a, b] of cut ? cut(before + from, before + to, total) : [[before + from, before + to] as const]) {
        if (b - a < t) continue; // shorter than its two round ends
        d += `M${+(left + a - before + t / 2).toFixed(3)} ${+y.toFixed(3)}H${+(left + b - before - t / 2).toFixed(3)}`;
      }
    }
    before += width;
  }
  return d;
}
