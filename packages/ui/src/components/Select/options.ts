import type { LucideIcon } from 'lucide-react';

export interface SelectOption {
  /** What the form sends. `''` is the option that means "none": with `required`, it does not count as a choice. */
  value: string;
  /** The name in the list and in the field. Typing its first letters goes to it. */
  label: string;
  /** A second line in the list. Not shown in the field. */
  description?: string;
  /** An icon from `lucide-react` before the name. Also shown in the field, unless `multiple`. Give it to all options or to none. */
  icon?: LucideIcon;
  /** Shown, but it cannot be chosen. */
  disabled?: boolean;
}

/** Options under a heading. Useful from about seven options. */
export interface SelectOptionGroup {
  label: string;
  options: readonly SelectOption[];
}

export type SelectOptions = readonly (SelectOption | SelectOptionGroup)[];

export const isGroup = (entry: SelectOption | SelectOptionGroup): entry is SelectOptionGroup => 'options' in entry;

export const flatten = (options: SelectOptions) => options.flatMap((entry) => (isGroup(entry) ? entry.options : [entry]));

/** Both forms of the value: a string, or an array with `multiple`. */
export const isChosen = (value: string | readonly string[], option: SelectOption) =>
  typeof value === 'string' ? value === option.value : value.includes(option.value);
