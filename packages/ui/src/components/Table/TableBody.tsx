import { useRender } from '@base-ui/react/use-render';
import { Ellipsis } from 'lucide-react';
import { Fragment, isValidElement, memo, type ReactNode } from 'react';
import { IconButton } from '../IconButton/IconButton';
import { Menu } from '../Menu/Menu';
import { columnProps, fill, isBlank, nameOf, type TableColumn, type TableRow } from './model';
import { TableCheckbox } from './TableCheckbox';
import styles from './Table.module.css';
import parts from './TableParts.module.css';

/** The title of a row that opens. All of its cell can be pressed. */
function Opener({ row, children }: { row: TableRow; children: ReactNode }) {
  const link = useRender({ defaultTagName: 'a', render: row.render, props: { className: styles.open, href: row.href, children } });
  return row.onOpen ? <button type="button" className={styles.open} onClick={row.onOpen}>{children}</button> : link;
}

interface CellsProps {
  columns: readonly TableColumn[];
  contentOf: (column: TableColumn, isTitle: boolean) => ReactNode;
}
/** One component, such as a Badge: it stands in the middle of the row, not on the baseline of a line of text. */
const isPart = (content: ReactNode) => isValidElement(content) && content.type !== Fragment;

/** The name of the column is only shown in the one-by-one form, where the headers are gone. */
const Cells = ({ columns, contentOf }: CellsProps) => columns.map((column, i) => {
  const content = contentOf(column, i === 0);
  if (i === 0) return <th key={column.key} role="rowheader" scope="row" data-title="" {...columnProps(column)}><div className={styles.content}>{content}</div></th>;
  return (
    <td key={column.key} role="cell" data-blank={content === null ? '' : undefined} {...columnProps(column)}>
      <span className={styles.name}>{column.header}</span>
      <div className={styles.content} data-part={isPart(content) ? '' : undefined}>{content}</div>
    </td>
  );
});

interface BodyRowProps {
  row: TableRow;
  columns: readonly TableColumn[];
  /** One by one, not the object: a new object would draw every row again. */
  selectLabel: string;
  menuLabel: string;
  selected: boolean;
  /** Left out when rows cannot be selected. */
  onSelect?: (id: string, selected: boolean) => void;
  hasMenu: boolean;
}

/** Apart and with `memo`: in a long table, selecting one row draws only that row again. */
export const BodyRow = memo(function BodyRow({ row, columns, selectLabel, menuLabel, selected, onSelect, hasMenu }: BodyRowProps) {
  const name = nameOf(row, columns);
  const opens = row.onOpen !== undefined || row.href !== undefined || row.render !== undefined;
  return (
    <tr role="row" className={styles.row} data-selected={selected ? '' : undefined}>
      {onSelect && (
        <td role="cell" className={styles.check}>
          <TableCheckbox name={fill(selectLabel, { name })} checked={selected} onCheckedChange={(next) => onSelect(row.id, next)} />
        </td>
      )}
      <Cells
        columns={columns}
        contentOf={({ key }, isTitle) => {
          const value = isBlank(row.cells[key]) ? '–' : row.cells[key];
          return isTitle && opens ? <Opener row={row}>{value}</Opener> : value;
        }}
      />
      {hasMenu && (
        <td role="cell" className={styles.more}>
          {row.menu && (
            <Menu size="sm" align="end" items={row.menu} trigger={<IconButton size="sm" icon={Ellipsis} label={fill(menuLabel, { name })} />} />
          )}
        </td>
      )}
    </tr>
  );
});

/** Stands in for the first rows. Nothing to read in it. */
export const LoadingRow = ({ columns, hasSelection, hasMenu }: { columns: readonly TableColumn[]; hasSelection: boolean; hasMenu: boolean }) => (
  <tr role="row" className={styles.row} aria-hidden="true">
    {hasSelection && <td role="cell" className={styles.check} />}
    <Cells columns={columns} contentOf={() => <span className={parts.bar} />} />
    {hasMenu && <td role="cell" className={styles.more} />}
  </tr>
);

/** A column without a total stays empty: "–" would say that a value is missing. */
export const TotalRow = ({ total, columns, hasSelection, hasMenu }: { total: TableRow['cells']; columns: readonly TableColumn[]; hasSelection: boolean; hasMenu: boolean }) => (
  <tr role="row" className={`${styles.row} ${styles.total}`}>
    {hasSelection && <td role="cell" className={styles.check} />}
    <Cells columns={columns} contentOf={({ key }) => (isBlank(total[key]) ? null : total[key])} />
    {hasMenu && <td role="cell" className={styles.more} />}
  </tr>
);
