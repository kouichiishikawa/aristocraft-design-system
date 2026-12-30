/** Pictures for the stories, drawn for this repository. */
const svg = (body: string) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="1200" height="900" preserveAspectRatio="xMidYMid slice">${body}</svg>`,
)}`;

/** Three rows of buildings full of small windows: a blur shows best on fine detail. */
function city(sky: string, sun: string, rows: readonly (readonly [wall: string, light: string, top: number])[]) {
  const windows = rows.map(([, light], i) => `<pattern id="w${i}" width="9" height="12" patternUnits="userSpaceOnUse"><path fill="${light}" d="M2 3h4v5H2z"/></pattern>`);
  const buildings = rows.flatMap(([wall, , top], row) => Array.from({ length: 13 }, (_, i) => {
    const box = `x="${i * 33 - 14 + row * 9}" y="${top + ((i * 37 + row * 23) % 58)}" width="31" height="300"`;
    return `<rect ${box} fill="${wall}"/><rect ${box} fill="url(#w${row})"/>`;
  }));
  return svg(`<defs>${windows.join('')}</defs><rect width="400" height="300" fill="${sky}"/><circle cx="215" cy="70" r="34" fill="${sun}"/>${buildings.join('')}`);
}

export const pictures = {
  festival: svg('<path fill="#f2b544" d="M0 0h400v300H0z"/><circle cx="270" cy="170" r="118" fill="#e4572e"/><path fill="#7a2418" d="M0 300V190q110-80 210 0t190 10v100z"/>'),
  plants: svg('<path fill="#1f4f8f" d="M0 0h400v300H0z"/><path fill="#8fc1e8" d="M70 40h110v220H70z"/><path fill="#f4efe6" d="M150 80h180v180H150z"/><path fill="#163a69" d="M180 120h120v14H180zm0 34h84v8h-84zm0 20h100v8H180z"/>'),
  print: svg('<path fill="#d9d2c5" d="M0 0h400v300H0z"/><path fill="#3f6b57" d="M60 300V170a80 80 0 0 1 160 0v130z"/><path fill="#a9c3a4" d="M180 300V210a70 70 0 0 1 140 0v90z"/><circle cx="310" cy="82" r="34" fill="#e08a5b"/>'),
  record: svg('<path fill="#2b2545" d="M0 0h400v300H0z"/><circle cx="200" cy="150" r="112" fill="#17132b"/><g fill="none" stroke="#4a4072" stroke-width="2"><circle cx="200" cy="150" r="98"/><circle cx="200" cy="150" r="84"/><circle cx="200" cy="150" r="70"/></g><circle cx="200" cy="150" r="44" fill="#ef7f5a"/><path fill="#f7c873" d="M200 106a44 44 0 0 1 44 44h-44z"/><circle cx="200" cy="150" r="7" fill="#17132b"/>'),
  dusk: city('#f0a673', '#ffe2a8', [['#b8607a', '#ffd9a0', 90], ['#6f3f72', '#ffc56b', 135], ['#2c2347', '#ffd97a', 185]]),
  night: city('#10131f', '#f4f1de', [['#1d2438', '#46507a', 90], ['#171c2e', '#8a93bd', 135], ['#0c0f1a', '#f2d98d', 185]]),
} as const;

/** Where one box lies inside another: the four gaps, in whole pixels. */
export function gaps(inner: Element, outer: Element) {
  const [a, b] = [inner.getBoundingClientRect(), outer.getBoundingClientRect()];
  return [a.top - b.top, b.right - a.right, b.bottom - a.bottom, a.left - b.left].map(Math.round);
}

/** The parts of a card. CSS Modules changes the class names, so they are found by their place. */
export function partsOf(card: HTMLElement) {
  const surface = card.firstElementChild as HTMLElement;
  const own = [...surface.children] as HTMLElement[];
  const text = own.at(-1)!;
  const behind = surface.parentElement!.dataset.variant === 'cover' ? ([...own[0]!.children] as HTMLElement[]) : own;
  const blurs = behind.filter((part) => part.dataset.step);
  const media = behind[blurs.length]!;
  return { surface, blurs, media, picture: media.firstElementChild as HTMLElement, text, title: text.querySelector<HTMLElement>('h2, h3, h4, h5, h6')!, veils: behind === own ? [] : behind.slice(blurs.length + 1), top: behind !== own && own.length === 3 ? own[1]! : null };
}
