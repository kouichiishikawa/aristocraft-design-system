/** The numbers of the grids, shared by table-stage.js and table-doc-stage.js. */
export const HEAD_SORTS = [['Off', ['Default']], ['Unsorted', ['Default', 'Hovered', 'Focused']], ['Ascending', ['Default', 'Focused']], ['Descending', ['Default', 'Focused']]];
export const HEAD_COLS = HEAD_SORTS.flatMap(([sort, states]) => states.map((state) => ({ sort, state })));
export const CELL_KINDS = [['Text', 'Start'], ['Text', 'End'], ['Title', 'Start'], ['Title', 'Start', 'Hovered'], ['Title', 'Start', 'Focused'], ['Total', 'Start'], ['Total', 'End'], ['Loading', 'Start'], ['Loading', 'End'], ['Custom', 'Start'], ['Custom', 'End']]
  .map(([type, align, state = 'Default']) => ({ type, align, state }));
export const ROW_KINDS = [['Header', 'False'], ['Body', 'False'], ['Body', 'True'], ['Total', 'False']].map(([type, selected]) => ({ type, selected }));
export const TABLE_GRID = {
  head: { pad: 32, w: 160, colW: 192, rowH: 88 }, cell: { pad: 32, w: 160, colW: 192, rowH: 88, cols: 5 }, row: { pad: 32, w: 640, rowH: 88 },
  record: { pad: 32, w: 320, colW: 352, h: 132 }, field: { pad: 32, w: 256, colW: 288 }, box: { pad: 32, w: 640, narrow: 320, colW: 704, h: 224 },
};
