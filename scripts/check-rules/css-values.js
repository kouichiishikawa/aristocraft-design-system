// Finds colors and dimensions in packages/ui/src that do not come from a token.
import { filesIn, postcss, read } from './lib.js';

const NAMED_COLORS = new Set(
  `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue
  chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey
  darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray
  darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen
  fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki
  lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen
  lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime
  limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue
  mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive
  olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum
  powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver
  skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white
  whitesmoke yellow yellowgreen`.split(/\s+/),
);
// Right in forced-colors mode, where the user picks the colors. Anywhere else they bypass the tokens.
const SYSTEM_COLORS = new Set(
  `accentcolor accentcolortext activetext buttonborder buttonface buttontext canvas canvastext field fieldtext graytext
  highlight highlighttext linktext mark marktext selecteditem selecteditemtext visitedtext`.split(/\s+/),
);
const COLOR_FUNCTIONS = new Set('rgb rgba hsl hsla hwb lab lch oklab oklch color device-cmyk'.split(' '));

// Words here are names the author made up, not colors.
const NAME_PROPS = /^(composes|font|font-family|animation|animation-name|grid|grid-(area|row|column|template).*|container|container-name|view-transition-name|will-change|transition|transition-property|counter-.*)$/;
// Plain numbers here count things or give proportions. No token exists for them (z-index: docs/pf-08-primitive-tokens.md).
const COUNT_PROPS = /^(flex|flex-grow|flex-shrink|order|z-index|grid|grid-.*|columns|column-count|orphans|widows|(-webkit-)?line-clamp|aspect-ratio|tab-size|animation|animation-iteration-count)$/;
const LINE_WIDTH_PROPS = /^(border|outline|column-rule)(-.*)?$/;

const TOKEN = /(?<hex>#[0-9a-z]+)|(?<name>-{0,2}[a-z_][\w-]*)(?<call>\()?|(?<number>[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(?<unit>%|[a-z]+)?/gi;

/** The raw values in one declaration, as written. Zero, 100% and ±1 without a unit are not design decisions. */
export function rawValues(prop, value, { forcedColors = false } = {}) {
  const text = value
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(["'])(?:\\.|(?!\1).)*\1/g, ' ')
    .replace(/url\([^)]*\)/gi, ' ');
  const found = [];
  TOKEN.lastIndex = 0;
  for (let match; (match = TOKEN.exec(text)); ) {
    const { hex, name, call, number, unit } = match.groups;
    if (hex) found.push(hex);
    else if (name) {
      const word = name.toLowerCase();
      if (call && COLOR_FUNCTIONS.has(word)) {
        const end = closingParen(text, TOKEN.lastIndex);
        found.push(text.slice(match.index, end).replace(/\s+/g, ' '));
        TOKEN.lastIndex = end;
      } else if (call) continue;
      else if (NAMED_COLORS.has(word) && !NAME_PROPS.test(prop)) found.push(name);
      else if (SYSTEM_COLORS.has(word) && !forcedColors && !NAME_PROPS.test(prop)) found.push(name);
      else if (/^(thin|medium|thick)$/.test(word) && LINE_WIDTH_PROPS.test(prop)) found.push(name);
    } else if (!isNeutral(prop, Number(number), unit)) found.push(match[0]);
  }
  return found;
}

function isNeutral(prop, number, unit) {
  if (number === 0) return true;
  if (unit === '%') return number === 100;
  if (unit) return unit.toLowerCase() === 'fr';
  return COUNT_PROPS.test(prop) || (Math.abs(number) === 1 && prop !== 'line-height');
}

function closingParen(text, from) {
  let depth = 1;
  let i = from;
  for (; i < text.length && depth > 0; i++) depth += text[i] === '(' ? 1 : text[i] === ')' ? -1 : 0;
  return i;
}

export function checkCssValues(root, exceptions) {
  const errors = [];
  const used = new Set();
  const key = (e, prop, value) => `${exceptions.indexOf(e)} ${prop} ${value}`;

  const check = (file, line, where, prop, value, options) => {
    for (const raw of new Set(rawValues(prop, value, options))) {
      const exception = exceptions.find((e) => (e.file === '*' || e.file === file) && e.where === where && e.values[prop]?.includes(raw));
      if (exception) used.add(key(exception, prop, raw));
      else errors.push(`${file}:${line}: ${where} { ${prop}: ${value.replace(/\s+/g, ' ')} } has ${raw}, which is not from a token.`);
    }
  };

  for (const file of filesIn(root, 'packages/ui/src').filter((f) => f.endsWith('.css'))) {
    const css = postcss.parse(read(root, file), { from: file });
    css.walkDecls((decl) => {
      const { where, forcedColors } = contextOf(decl);
      check(file, decl.source.start.line, where, decl.prop.toLowerCase(), decl.value, { forcedColors });
    });
    // CSS variables do not work in a query, so a width there needs an exception that names its breakpoint token.
    css.walkAtRules(/^(media|container)$/, (rule) => check(file, rule.source.start.line, `@${rule.name}`, 'width', rule.params));
    css.walkAtRules('value', (rule) => check(file, rule.source.start.line, '@value', 'value', definedValue(rule.params)));
  }

  for (const e of exceptions) {
    for (const [prop, values] of Object.entries(e.values)) {
      for (const value of values) {
        if (!used.has(key(e, prop, value))) errors.push(`exceptions.js: rawValues ${e.file} ${e.where} { ${prop}: ${value} } is no longer used. Remove it.`);
      }
    }
  }
  return errors;
}

/** What a CSS Modules `@value name: value` defines, without the name. `@value a, b from "path"` defines nothing. */
function definedValue(params) {
  if (/^[^"':]*\sfrom\s*(["']|[\w-]+\s*$)/i.test(params)) return '';
  return params.replace(/^\s*[\w-]+\s*:?/, '');
}

/** The selector around a declaration ("@keyframes name" inside keyframes) and whether it only applies in forced colors. */
function contextOf(decl) {
  const selectors = [];
  let forcedColors = false;
  for (let node = decl.parent; node && node.type !== 'root'; node = node.parent) {
    if (node.type === 'rule') selectors.unshift(node.selector.replace(/\s+/g, ' '));
    else if (/keyframes$/.test(node.name)) return { where: `@keyframes ${node.params}`, forcedColors };
    else if (node.name === 'media' && /forced-colors:\s*active/.test(node.params)) forcedColors = true;
    else if (node.name === 'property') selectors.unshift(`@property ${node.params}`);
  }
  return { where: selectors.join(' '), forcedColors };
}
