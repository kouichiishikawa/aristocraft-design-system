/** Puts the number where the text says {count}: "未読{count}件" → "未読3件". Without {count} it goes after the text. */
export const withCount = (text: string, count: number) => (text.includes('{count}') ? text.replaceAll('{count}', String(count)) : `${text} ${count}`);
