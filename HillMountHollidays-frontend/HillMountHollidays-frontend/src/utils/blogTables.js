let nextId = 0;
const id = () => `table-item-${++nextId}`;
export const escapeTableText = (value) => String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/\n/g, '<br>');
export const tableCell = (text = '') => ({ text, html: escapeTableText(text) });
export const blankTableRow = (columns) => ({ id: id(), cells: Array.from({ length: columns }, () => tableCell()) });
export const newTableColumn = (label) => ({ id: id(), label, html: escapeTableText(label) });

export function createBlogTable() {
  return { caption: '', numbered: false, columns: [1, 2, 3].map((index) => newTableColumn(`Column ${index}`)), rows: [blankTableRow(3), blankTableRow(3)] };
}

export function moveTableRow(model, index, offset) {
  const target = index + offset;
  if (target < 0 || target >= model.rows.length) return model;
  const rows = [...model.rows];
  [rows[index], rows[target]] = [rows[target], rows[index]];
  return { ...model, rows };
}

export function moveTableColumn(model, index, offset) {
  const target = index + offset;
  if (target < 0 || target >= model.columns.length) return model;
  const columns = [...model.columns];
  [columns[index], columns[target]] = [columns[target], columns[index]];
  const rows = model.rows.map((row) => {
    const cells = [...row.cells];
    [cells[index], cells[target]] = [cells[target], cells[index]];
    return { ...row, cells };
  });
  return { ...model, columns, rows };
}

export function serializeBlogTable(model) {
  const cellStyle = 'border:1px solid #cbd5e1;padding:10px;text-align:left;vertical-align:top';
  const header = (html) => `<th scope="col" style="${cellStyle};background:#eff6ff;font-weight:700">${html}</th>`;
  const cell = (html) => `<td style="${cellStyle}">${html || '<br>'}</td>`;
  return `<div class="blog-table-wrapper" style="overflow-x:auto;margin:16px 0"><table style="width:100%;border-collapse:collapse">${model.caption ? `<caption style="text-align:left;font-weight:700;margin-bottom:8px">${escapeTableText(model.caption)}</caption>` : ''}<thead><tr>${model.numbered ? header('#') : ''}${model.columns.map((column) => header(column.html || escapeTableText(column.label))).join('')}</tr></thead><tbody>${model.rows.map((row, index) => `<tr>${model.numbered ? cell(String(index + 1)) : ''}${model.columns.map((_, col) => cell(row.cells[col]?.html)).join('')}</tr>`).join('')}</tbody></table></div><p><br></p>`;
}

export function readBlogTable(table) {
  const rows = [...table.rows];
  const header = rows.find((row) => row.parentElement.tagName === 'THEAD') || (rows[0]?.querySelector('th') ? rows[0] : null);
  const numbered = header?.cells[0]?.textContent.trim() === '#';
  const width = Math.max(1, ...rows.map((row) => row.cells.length)) - (numbered ? 1 : 0);
  const columns = Array.from({ length: width }, (_, index) => {
    const cell = header?.cells[index + (numbered ? 1 : 0)];
    return { ...newTableColumn(cell?.textContent || `Column ${index + 1}`), ...(cell ? { html: cell.innerHTML } : {}) };
  });
  const body = rows.filter((row) => row !== header).map((row) => ({ id: id(), cells: columns.map((_, index) => {
    const cell = row.cells[index + (numbered ? 1 : 0)];
    return { text: cell?.innerText || cell?.textContent || '', html: cell?.innerHTML || '' };
  }) }));
  return { caption: table.caption?.textContent || '', numbered, columns, rows: body.length ? body : [blankTableRow(width)] };
}
