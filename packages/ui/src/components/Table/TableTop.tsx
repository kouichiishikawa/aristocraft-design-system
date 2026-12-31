import { Ellipsis } from 'lucide-react';
import type { FocusEventHandler, ReactNode, Ref } from 'react';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import type { MenuItems } from '../Menu/items';
import { Menu } from '../Menu/Menu';
import { fill, type TableColumn, type TableDirection, type TableLabels, type TableSort } from './model';
import { TableCheckbox } from './TableCheckbox';
import { sortIcon } from './TableHead';
import styles from './Table.module.css';
import parts from './TableParts.module.css';

interface SortMenuProps { columns: readonly TableColumn[]; sort?: TableSort; onSortChange: (sort: TableSort) => void; labels: TableLabels }

/** Only in the one-by-one form: the headers are gone there. */
function SortMenu({ columns, sort, onSortChange, labels }: SortMenuProps) {
  const header = columns.find(({ key }) => key === sort?.key)?.header;
  const name = header && sort ? `${labels.sort}: ${header}, ${labels[sort.direction]}` : labels.sort;
  return (
    <span className={styles.onlyStacked}>
      <Menu
        size="sm"
        align="end"
        trigger={<Button size="sm" variant="tertiary" iconAfter={sortIcon(header ? sort?.direction : undefined)} aria-label={name}>{header ?? labels.sort}</Button>}
        items={[
          {
            heading: labels.sort,
            options: columns.filter(({ sortable }) => sortable).map(({ key, header: label }) => ({ value: key, label })),
            value: sort?.key ?? '',
            onValueChange: (key) => onSortChange({ key, direction: sort?.direction ?? 'ascending' }),
          },
          {
            heading: labels.order,
            // Without a column there is nothing to turn around.
            options: (['ascending', 'descending'] as const).map((value) => ({ value, label: labels[value], disabled: !sort })),
            value: sort?.direction ?? '',
            onValueChange: (direction) => { if (sort) onSortChange({ key: sort.key, direction: direction as TableDirection }); },
          },
        ]}
      />
    </span>
  );
}

interface TableTopProps {
  onFocus: FocusEventHandler;
  onBlur: FocusEventHandler;
  labels: TableLabels;
  /** Left out when rows cannot be selected. */
  all?: { ref: Ref<HTMLElement>; checked: boolean; count: number; onCheckedChange: (checked: boolean) => void };
  actions?: ReactNode;
  menu?: MenuItems;
  /** Left out when the rows are never shown one by one, or nothing can be sorted. */
  sorting?: SortMenuProps;
}

/**
 * Lies over the row of the headers; in the one-by-one form it is the first row. It holds the check box for all rows, always
 * the same element, so that the focus stays on it when the bar comes and goes.
 */
export function TableTop({ labels, all, actions, menu, sorting, onFocus, onBlur }: TableTopProps) {
  const isBar = !!all && all.count > 0;
  return (
    <div className={styles.top} onFocus={onFocus} onBlur={onBlur}>
      {all && (
        <TableCheckbox ref={all.ref} name={labels.selectAll} checked={all.checked} indeterminate={isBar && !all.checked} onCheckedChange={all.onCheckedChange}>
          {!isBar && <span className={styles.onlyStacked}>{labels.selectAll}</span>}
        </TableCheckbox>
      )}
      {isBar && (
        <div className={parts.actions}>
          <span className={parts.count}>{fill(labels.selected, { count: all.count })}</span>
          {actions}
          {menu && <Menu size="sm" align="end" items={menu} trigger={<IconButton size="sm" icon={Ellipsis} label={labels.selectedActions} />} />}
        </div>
      )}
      {!isBar && sorting && <SortMenu {...sorting} />}
    </div>
  );
}
