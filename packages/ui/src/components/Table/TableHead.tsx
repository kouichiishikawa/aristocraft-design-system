import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { Icon } from '../Icon/Icon';
import { columnProps, type TableColumn, type TableLabels, type TableSort } from './model';
import styles from './Table.module.css';
import head from './TableHead.module.css';
import parts from './TableParts.module.css';

export const sortIcon = (direction?: TableSort['direction']) => (direction ? { ascending: ArrowUp, descending: ArrowDown }[direction] : ChevronsUpDown);

interface TableHeadProps {
  columns: readonly TableColumn[];
  sort?: TableSort;
  /** Left out while there is nothing to sort, or the bar lies over the headers: they are then only text. */
  onSort?: (key: string) => void;
  hasSelection: boolean;
  hasMenu: boolean;
  labels: TableLabels;
}

/* The roles are written out in all of the table: the one-by-one form changes `display`, and browsers have dropped the
   roles of a table for that. */
export function TableHead({ columns, sort, onSort, hasSelection, hasMenu, labels }: TableHeadProps) {
  return (
    <thead role="rowgroup" className={styles.head}>
      <tr role="row">
        {hasSelection && <th role="columnheader" scope="col" className={styles.check}><span className={parts.visuallyHidden}>{labels.selection}</span></th>}
        {columns.map((column, i) => {
          const direction = sort?.key === column.key ? sort.direction : undefined;
          const canSort = column.sortable && onSort;
          return (
            <th key={column.key} role="columnheader" scope="col" aria-sort={direction} data-title={i === 0 ? '' : undefined} {...columnProps(column)}>
              {canSort && (
                <button type="button" className={`${head.sort} ${styles.onlyWide}`} data-sorted={direction && ''} onClick={() => onSort(column.key)}>
                  <span>{column.header}</span>
                  <Icon icon={sortIcon(direction)} size="sm" className={head.glyph} />
                </button>
              )}
              <span className={canSort ? styles.onlyStacked : styles.header}>{column.header}</span>
            </th>
          );
        })}
        {hasMenu && <th role="columnheader" scope="col" className={styles.more}><span className={parts.visuallyHidden}>{labels.actions}</span></th>}
      </tr>
    </thead>
  );
}
