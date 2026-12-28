import type { AvatarPerson } from './Avatar';

/** A drawn face, so that no photo of a real person is in the repo. Figma: Avatar Photo */
const face = (ground: string, body: string, skin: string, hair: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${ground}"/><path fill="${body}" d="M4 40C4.7 31.3 11.4 28 20 28s15.3 3.3 16 12Z"/><path fill="${skin}" d="M16.5 22h7v7a3.5 3.5 0 0 1-7 0Z"/><circle cx="20" cy="17" r="8" fill="${skin}"/><path fill="${hair}" d="M11.5 17C10.5 9 15 6.5 20 6.5S29.5 9 28.5 17c-1-4-3.5-5.5-6-6-3 2-8 1-11 6Z"/></svg>`,
  )}`;

export const people = [
  { name: '青木 陽', src: face('#adcbfa', '#4c88f7', '#fcc9a9', '#3b1702') },
  { name: 'Mina Sato', src: face('#fcc9a9', '#f73d45', '#ffb483', '#12110d') },
  { name: 'Mei Suzuki', color: 'amber' },
  { name: '林 春', src: face('#9fdf8b', '#2db193', '#ffe8b5', '#7b3a10') },
  { name: '森 夏', src: face('#fbd98d', '#cd9d29', '#7b3a10', '#12110d') },
  { name: 'Haru Studio', color: 'violet' },
  { name: '川口 秋', color: 'teal' },
] as const satisfies readonly AvatarPerson[];

export const photo = people[0].src;

/** The middle of an element, from the top left corner of another. */
export function middleIn(element: Element, frame: Element) {
  const box = element.getBoundingClientRect();
  const { left, top } = frame.getBoundingClientRect();
  return { x: box.left + box.width / 2 - left, y: box.top + box.height / 2 - top };
}
