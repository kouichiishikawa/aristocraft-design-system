import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { needsPath } from './choice-schemas';
import { hasPath } from './field-schemas';
import { menuItem } from './menu-schemas';
import { component, describe } from './usage';

// The rules are the same as in schemas.ts. The renderer finds the ids of components one list deep, not in rows[].cells[], so a cell holds text,
// and a Badge is written as a status. Cells are a list in the order of the columns, so a row cannot name a column that is not there.
const { Action, ChildList, ComponentId, DynamicBoolean, DynamicString, DynamicStringList } = CommonSchemas;

const column = z
  .object({
    key: z.string().min(1).describe('What identifies this column in the data of sortKey. Different for every column, and not shown.'),
    header: describe(DynamicString, 'The name of the column, in one or two words. A unit goes here, not in the cells, like 「金額（円）」 (amount in yen).'),
    align: z.enum(['start', 'end']).describe('Defaults to start. end for numbers: they line up at the right and do not wrap.').optional(),
    text: z.enum(['wrap', 'nowrap', 'truncate']).describe('What a long text does. Defaults to wrap, and to nowrap with align end. nowrap for a date or a Badge; truncate to cut it with "…", only when the rest can be read elsewhere.').optional(),
    width: z.number().int().positive().describe('The width in px. Usually left out: the column is then as wide as it needs, and the first one takes what is left.').optional(),
    sortable: z.boolean().describe('true to let the user sort by this column. It needs sortKey, sortDirection and sortAction.').optional(),
  })
  .strict();

const cell = z
  .object({
    text: describe(DynamicString, 'The text of the cell. Write numbers and dates the way they are shown, like 「12,480」.').optional(),
    status: z.enum(['neutral', 'success', 'warning', 'error', 'info']).describe('Shows the text as a Badge of this kind, for a status such as 「公開中」 (published). The same as status of Badge. Not in the first column.').optional(),
  })
  .strict()
  .refine((p) => p.text !== undefined || p.status === undefined, 'a status needs text');

const cells = z.array(cell).min(1);

const row = z
  .object({
    value: z.string().min(1).describe('What identifies this row in the data of selected. Different for every row, and not shown.'),
    cells: cells.describe('One for each column, in the same order. The first one is the title of the row and needs text. Write {} for a value that does not exist; it is shown as "–".'),
    href: describe(DynamicString, 'Where the title goes. The whole cell of the title can be pressed. Only https://, http://, mailto: and places in the site that start with /, # or ? can be pressed. Write either href or action, or none.').optional(),
    action: describe(Action, 'The action sent to the app when the title is pressed, when there is no address to go to.').optional(),
    menu: z.array(menuItem).min(1).describe('What can be done with this row, behind a "…" button at its end. The same as items of Menu.').optional(),
  })
  .strict()
  .refine((p) => p.href === undefined || p.action === undefined, 'a row has either href or action')
  .refine((p) => p.cells[0]?.text !== undefined, 'the first cell is the title of the row and needs text')
  .refine((p) => p.cells[0]?.status === undefined, 'the title of a row is not a status')
  .refine((p) => !p.menu?.[0]?.divider, 'the first item has no line above it');

const word = (text: string) => z.string().min(1).describe(text).optional();
const labels = z
  .object({
    selectAll: word('The check box for all rows, like 「すべて選ぶ」.'),
    select: word('The check box of a row. {name} is its title, like 「{name}を選ぶ」.'),
    selected: word('Shown while rows are selected. {count} is the number, like 「{count}件を選択中」.'),
    selection: word('The name of the column of the check boxes, like 「選択」.'),
    actions: word('The name of the column of the menus, like 「操作」.'),
    rowActions: word('The menu of a row. {name} is its title, like 「{name}の操作」.'),
    selectedActions: word('The menu for the selected rows, like 「選んだ行のほかの操作」.'),
    sort: word('The button that sorts when the rows are shown one by one, like 「並べ替え」.'),
    order: word('The heading above the two directions in its menu, like 「順番」.'),
    ascending: word('Like 「昇順」.'),
    descending: word('Like 「降順」.'),
    sorted: word('Read after sorting. {column} and {order} are filled in, like 「{column}の{order}で並べました」.'),
    loading: word('Read while loading, like 「読み込み中」.'),
  })
  .strict();

const unique = (values: string[]) => new Set(values).size === values.length;

export const TableApi = component(
  'Table',
  z
    .object({
      label: describe(DynamicString, 'What is listed, like 「作品」 (works). Not shown: screen readers read it before the table. For a visible title, put a Text above.'),
      columns: z.array(column).min(2).describe('The columns, the title of the rows first. About five at most.'),
      rows: z.array(row).describe('The rows, in the order they are shown. At most a few hundred. An empty list shows empty, or gray bars while loading.'),
      total: cells.describe('A last row in bold with the totals. One for each column, in the same order.').optional(),
      sortKey: describe(DynamicString, 'The key of the column the rows are sorted by. Write a path, like { "@path": "/sort/key" }: what the user presses is written there.').optional(),
      sortDirection: describe(DynamicString, 'ascending or descending. Write a path, like { "@path": "/sort/direction" }: it is written there together with sortKey.').optional(),
      sortAction: describe(Action, 'The action sent to the app after both were written. The table does not sort by itself: the app sends the rows again in the new order. Put both paths in its context.').optional(),
      selected: describe(DynamicStringList, 'The values of the selected rows, as a list. Writing a path, like { "@path": "/selected" }, gives every row a check box, and what the user selects is written there. Leave it out when nothing is done with several rows at once.').optional(),
      selectionActions: describe(ChildList, 'The ids of one or two Buttons of size sm. They take the place of the headers while rows are selected. Put the path of selected in the context of their action.').optional(),
      selectionMenu: z.array(menuItem).min(1).describe('More actions for the selected rows, behind a "…" button. The same as items of Menu.').optional(),
      narrow: z.enum(['scroll', 'stack']).describe('What happens where there is less than 480px. Defaults to scroll: the columns move to the side and the title stays, for comparing numbers. stack shows the rows one by one, for reading each row or for rows with check boxes.').optional(),
      maxHeight: z.number().int().positive().describe('The largest height in px. The rows then scroll inside and the headers stay in sight. Usually left out.').optional(),
      empty: z
        .object({
          title: describe(DynamicString, 'What there is none of, like 「作品はまだありません」 (no works yet).'),
          description: describe(DynamicString, 'What to do next, in one sentence.').optional(),
        })
        .strict()
        .describe('Shown below the headers when there are no rows. Always write it when rows can be empty.')
        .optional(),
      emptyAction: describe(ComponentId, 'The id of one Button of size sm, shown below empty.').optional(),
      loading: describe(DynamicBoolean, 'true while the rows are being loaded. Without rows, gray bars stand in for them. Rows that are there stay, for example while they are sorted.').optional(),
      labels: labels.describe('The words of the table itself. Each one defaults to English, so write those that are used in the language of the UI.').optional(),
    })
    .strict()
    // The published JSON cannot say these; the processor checks them.
    .refine((p) => unique(p.columns.map(({ key }) => key)), 'every column needs a key of its own')
    .refine((p) => unique(p.rows.map(({ value }) => value)), 'every row needs a value of its own')
    .refine((p) => [...p.rows.map((r) => r.cells), ...(p.total ? [p.total] : [])].every(({ length }) => length === p.columns.length), 'a row needs one cell for each column')
    .refine((p) => p.selected === undefined || hasPath(p.selected), needsPath('selected'))
    .refine((p) => p.selected !== undefined || (p.selectionActions === undefined && p.selectionMenu === undefined), 'selectionActions and selectionMenu need selected')
    .refine((p) => p.emptyAction === undefined || p.empty !== undefined, 'emptyAction needs empty')
    .refine((p) => !p.selectionMenu?.[0]?.divider, 'the first item has no line above it')
    .refine((p) => [p.sortKey, p.sortDirection].every((x) => x === undefined || hasPath(x)), needsPath('sortKey and sortDirection'))
    .refine((p) => {
      const parts = [p.sortKey, p.sortDirection, p.sortAction].filter((x) => x !== undefined).length;
      return parts === (p.columns.some(({ sortable }) => sortable) ? 3 : 0);
    }, 'a sortable column needs sortKey, sortDirection and sortAction, and they need a sortable column'),
);
