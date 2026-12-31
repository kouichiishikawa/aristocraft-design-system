import type { CSSProperties, ReactElement, ReactNode } from 'react';
import type { MenuItems } from '../Menu/items';

export interface TableColumn {
  /** Which value of `cells` goes in this column. */
  key: string;
  /** One or two words. A unit goes here, not in the cells: `金額（円）`. */
  header: string;
  /** `end` for numbers: they line up at the right with digits of one width, and do not wrap. */
  align?: 'start' | 'end';
  /** What a long text does. `nowrap` for a date or a Badge, `truncate` to cut it with "…". Defaults to `wrap`, and to `nowrap` with `align: 'end'`. */
  text?: 'wrap' | 'nowrap' | 'truncate';
  /** In px. Left out, the column is as wide as its content needs, and the first one takes what is left. */
  width?: number;
  /** The header becomes a button. The rows are sorted by the page, in `onSortChange`. */
  sortable?: boolean;
}

interface RowBase {
  id: string;
  /** By the `key` of the column. The first column is the title of the row. What is left out shows "–". */
  cells: Readonly<Record<string, ReactNode>>;
  /** What the row is called in the names of its check box and its menu. Needed when the title is not plain text. */
  name?: string;
  /** Shown behind a "…" button at the end of the row. */
  menu?: MenuItems;
}
/** A row opens from its title: with a link, or with a function where there is no page to go to. */
export type TableRow = RowBase & (
  | {
      href?: string;
      /** For a router's link, e.g. `<NextLink href="…" />`. Together with `href`. */
      render?: ReactElement;
      onOpen?: never;
    }
  | { onOpen: () => void; href?: never; render?: never }
);

export type TableDirection = 'ascending' | 'descending';
export interface TableSort { key: string; direction: TableDirection }

export interface TableEmpty {
  /** What there is none of yet. */
  title: string;
  /** What to do next. */
  description?: string;
  /** One Button of `size="sm"`. */
  action?: ReactNode;
}

/** `{…}` is filled in by the table. */
export const TABLE_LABELS = {
  /** The check box for all rows. */
  selectAll: 'Select all',
  /** The check box of a row. */
  select: 'Select {name}',
  /** Takes the place of the headers, and is read. */
  selected: '{count} selected',
  /** Reads what the column of the check boxes is. */
  selection: 'Selection',
  /** Reads what the column of the menus is. */
  actions: 'Actions',
  /** The menu of a row. */
  rowActions: 'Actions for {name}',
  /** The menu for the selected rows. */
  selectedActions: 'More actions for the selected rows',
  /** The button that sorts, when the rows are shown one by one. */
  sort: 'Sort',
  /** The heading above the two directions. */
  order: 'Order',
  ascending: 'Ascending',
  descending: 'Descending',
  /** Read after the rows were sorted. */
  sorted: 'Sorted by {column}, {order}',
  /** Read while the first rows are loading. */
  loading: 'Loading',
};
export type TableLabels = typeof TABLE_LABELS;

export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));

export const isBlank = (value: ReactNode) => value === undefined || value === null || value === '' || typeof value === 'boolean';

export function nameOf(row: TableRow, columns: readonly TableColumn[]) {
  const title = row.cells[columns[0]?.key ?? ''];
  return row.name ?? (typeof title === 'string' || typeof title === 'number' ? String(title) : '');
}

/** The look of a cell, for the CSS. */
export const columnProps = (column: TableColumn) => ({
  'data-align': column.align ?? 'start',
  'data-text': column.text ?? (column.align === 'end' ? 'nowrap' : 'wrap'),
  style: column.width === undefined ? undefined : ({ '--table-column': `${column.width}px` } as CSSProperties),
});
