const LETTER = /[\p{L}\p{N}\p{Extended_Pictographic}\p{Regional_Indicator}]/u;
/** Alphabets with capitals (Latin, Greek, Cyrillic). Japanese, Chinese and Korean have none. */
const CASED = /[\p{Lu}\p{Ll}\p{Lt}]/u;

/** What a reader sees as one character: an emoji or a letter with an accent can be several code points. */
const characters = (text: string) => Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), (part) => part.segment);

/** Without the marks before the first letter, so that 「（仮）」 gives 仮. */
const firstLetter = (word: string) => characters(word).find((character) => LETTER.test(character));

/**
 * The letters that stand for a name: the first and the last word in an alphabet ("Kouichi Ishikawa" → KI), otherwise the
 * first character (石川 → 石). Empty when the name has no letter at all.
 */
export function initialsOf(name: string): string {
  const letters = name.normalize('NFC').split(/\s+/).flatMap((word) => firstLetter(word) ?? []);
  const [first] = letters;
  if (first === undefined) return '';
  const last = letters.at(-1)!;
  const both = letters.length > 1 && CASED.test(first) && CASED.test(last);
  return (both ? first + last : first).toUpperCase();
}

/** At most `limit` characters of what fits in the avatar. */
export const shorten = (text: string, limit: number) => characters(text.trim()).slice(0, limit).join('');
