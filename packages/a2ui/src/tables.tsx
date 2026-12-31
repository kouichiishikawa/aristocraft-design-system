import { createComponentImplementation } from '@a2ui/react';
import { Badge, Table, type BadgeProps, type TableRow } from '@aristocraft/ui';
import type { ReactNode } from 'react';
import { renderChildren } from './children';
import text from './components/Text.module.css';
import { allowedHref } from './href';
import { toItems } from './menus';
import { TableApi } from './table-schemas';

interface Cell { text?: string; status?: BadgeProps['status'] }
const toNode = ({ text: words, status }: Cell): ReactNode => (status && words ? <Badge size="sm" status={status}>{words}</Badge> : words);

export const A2uiTable = createComponentImplementation(TableApi, ({ props, buildChild }) => {
  const { sortKey, sortDirection, sortAction, setSortKey, setSortDirection, empty } = props;
  const toCells = (cells: readonly Cell[]) =>
    Object.fromEntries(props.columns.map(({ key }, i): [string, ReactNode] => [key, toNode(cells[i] ?? {})]));
  const rows = props.rows.map(({ value, cells, href, action, menu }): TableRow => {
    const row = { id: value, cells: toCells(cells), menu: menu && toItems(menu) };
    return action ? { ...row, onOpen: () => void action() } : { ...row, href: allowedHref(href) };
  });
  return (
    <Table
      className={text.slotColors}
      style={{ maxHeight: props.maxHeight }}
      label={props.label ?? ''}
      columns={props.columns.map(({ key, header, align, text: long, width, sortable }) => ({ key, header: header ?? '', align, text: long, width, sortable }))}
      rows={rows}
      total={props.total && toCells(props.total)}
      sort={sortKey ? { key: sortKey, direction: sortDirection === 'descending' ? 'descending' : 'ascending' } : undefined}
      onSortChange={sortAction && (({ key, direction }) => {
        setSortKey?.(key);
        setSortDirection?.(direction);
        void sortAction();
      })}
      selectable={!!props.setSelected}
      selected={Array.isArray(props.selected) ? props.selected : []} // the data may hold nothing yet
      onSelectedChange={props.setSelected}
      selectionActions={renderChildren(props.selectionActions, buildChild)}
      selectionMenu={props.selectionMenu && toItems(props.selectionMenu)}
      narrow={props.narrow}
      empty={empty && { title: empty.title ?? '', description: empty.description, action: props.emptyAction && buildChild(props.emptyAction) }}
      loading={props.loading}
      labels={props.labels}
    />
  );
});
