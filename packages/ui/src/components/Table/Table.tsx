'use client';

import { useCallback, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type ReactNode } from 'react';
import type { MenuItems } from '../Menu/items';
import { fill, TABLE_LABELS, type TableColumn, type TableEmpty, type TableLabels, type TableRow, type TableSort } from './model';
import { TableAnnouncer } from './TableAnnouncer';
import { BodyRow, LoadingRow, TotalRow } from './TableBody';
import { TableHead } from './TableHead';
import { TableTop } from './TableTop';
import { useTableScroll } from './useTableScroll';
import styles from './Table.module.css';
import parts from './TableParts.module.css';

export interface TableProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** What is listed. Not shown: screen readers read it before the table. */
  label: string;
  /** The first one is the title of the rows. It stays in sight when the others move to the side. */
  columns: readonly TableColumn[];
  /** Up to a few hundred. Already in the order to show. */
  rows: readonly TableRow[];
  /** A last row in bold, by the `key` of the column. */
  total?: Readonly<Record<string, ReactNode>>;

  /** How the rows are sorted now. */
  sort?: TableSort;
  /** A header was pressed: sort the rows and give `sort` back. The first press on a column is `ascending`, the next one turns it around. */
  onSortChange?: (sort: TableSort) => void;

  /** The rows get check boxes. */
  selectable?: boolean;
  /** The `id` of every selected row. It may hold rows that are not in `rows`, such as those of another page. */
  selected?: readonly string[];
  /** Without `selected`: what is selected at first. */
  defaultSelected?: readonly string[];
  onSelectedChange?: (selected: string[]) => void;
  /** Takes the place of the headers while rows are selected: one or two Buttons of `size="sm"`. */
  selectionActions?: ReactNode;
  /** More actions for the selected rows, behind a "…" button. */
  selectionMenu?: MenuItems;

  /** Where there is less than 480px: `scroll` = the columns move to the side, `stack` = the rows are shown one by one. */
  narrow?: 'scroll' | 'stack';
  /** Shown below the headers when there are no rows. */
  empty?: TableEmpty;
  /** Without rows, gray bars stand in for them. Rows that are there stay, for example while they are sorted. */
  loading?: boolean;
  /** The words of the table itself. They default to English. */
  labels?: Partial<TableLabels>;
}

const NONE: readonly string[] = [];

/**
 * Rows and columns. For pairs of a name and a value, use a list. Give it a height (`style`) to keep the headers in sight
 * while the rows scroll. `ref` and every prop that is not listed go to the box around the table.
 */
export function Table({
  label, columns, rows, total, sort, onSortChange, selectable = false, selected, defaultSelected = NONE, onSelectedChange, selectionActions,
  selectionMenu, narrow = 'scroll', empty, loading = false, labels: words, className, ...rest
}: TableProps) {
  const labels = { ...TABLE_LABELS, ...words };
  const scroller = useRef<HTMLDivElement>(null);
  const all = useRef<HTMLElement>(null);
  const canScroll = useTableScroll(scroller);

  const [own, setOwn] = useState(defaultSelected);
  const chosen = selectable ? (selected ?? own) : NONE;
  const latest = useRef({ chosen, onSelectedChange });
  useLayoutEffect(() => { latest.current = { chosen, onSelectedChange }; });
  const select = useCallback((ids: readonly string[], on: boolean) => {
    const { chosen: before, onSelectedChange: tell } = latest.current, changed = new Set(ids);
    const next = [...before.filter((id) => !changed.has(id)), ...(on ? ids : [])];
    setOwn(next);
    tell?.(next);
  }, []);
  const selectOne = useCallback((id: string, on: boolean) => select([id], on), [select]);

  const isEmpty = rows.length === 0;
  const picked = new Set(chosen);
  const count = isEmpty ? 0 : picked.size;
  // The focus was on a button of the bar, and the bar is gone: the check box for all rows stands where it was.
  const inBar = useRef(false);
  useLayoutEffect(() => {
    if (count > 0 || !inBar.current) return;
    inBar.current = false;
    if (document.activeElement === document.body) (all.current ?? scroller.current)!.focus();
  }, [count]);

  const canSort = !isEmpty && onSortChange && columns.some(({ sortable }) => sortable) ? onSortChange : undefined;
  const sortBy = (key: string) => canSort?.({ key, direction: sort?.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending' });
  const sortedBy = columns.find(({ key }) => key === sort?.key);
  const hasMenu = rows.some(({ menu }) => menu);
  const sides = { columns, hasMenu, hasSelection: selectable };
  const hasTop = !isEmpty && (selectable || (narrow === 'stack' && canSort));

  return (
    <div {...rest} className={className ? `${styles.root} ${className}` : styles.root} data-narrow={narrow} data-selecting={count > 0 ? '' : undefined}>
      {hasTop && (
        <TableTop
          onFocus={({ target }) => { inBar.current = target !== all.current; }}
          onBlur={({ relatedTarget }) => { if (relatedTarget) inBar.current = false; }}
          labels={labels}
          all={selectable ? { ref: all, count, checked: rows.every(({ id }) => picked.has(id)), onCheckedChange: (on) => select(rows.map(({ id }) => id), on) } : undefined}
          actions={selectionActions}
          menu={selectionMenu}
          sorting={narrow === 'stack' && canSort ? { columns, sort, onSortChange: canSort, labels } : undefined}
        />
      )}
      {/* Safari does not give the focus to a box that scrolls by itself. */}
      <div ref={scroller} className={styles.scroller} {...(canScroll ? { role: 'region', 'aria-label': label, tabIndex: 0 } : { tabIndex: -1 })}>
        <table role="table" className={styles.table} aria-label={label} aria-busy={loading || undefined}>
          <TableHead {...sides} sort={sort} onSort={canSort && count === 0 ? sortBy : undefined} labels={labels} />
          <tbody role="rowgroup">
            {rows.map((row) => (
              <BodyRow key={row.id} row={row} columns={columns} selectLabel={labels.select} menuLabel={labels.rowActions} selected={picked.has(row.id)} onSelect={selectable ? selectOne : undefined} hasMenu={hasMenu} />
            ))}
            {isEmpty && loading && [0, 1, 2].map((i) => <LoadingRow key={i} {...sides} />)}
          </tbody>
          {total && !isEmpty && <tfoot role="rowgroup"><TotalRow {...sides} total={total} /></tfoot>}
        </table>
      </div>
      {isEmpty && loading && <span className={parts.visuallyHidden}>{labels.loading}</span>}
      {isEmpty && !loading && empty && (
        <div className={parts.empty}>
          <p className={parts.emptyTitle}>{empty.title}</p>
          {empty.description && <p>{empty.description}</p>}
          {empty.action && <div className={parts.emptyAction}>{empty.action}</div>}
        </div>
      )}
      <TableAnnouncer
        sorted={sort && sortedBy ? fill(labels.sorted, { column: sortedBy.header, order: labels[sort.direction] }) : ''}
        selected={selectable ? fill(labels.selected, { count }) : ''}
      />
    </div>
  );
}
