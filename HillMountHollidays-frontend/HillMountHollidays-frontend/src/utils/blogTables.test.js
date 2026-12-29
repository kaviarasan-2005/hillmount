import test from 'node:test';
import assert from 'node:assert/strict';
import { createBlogTable, moveTableColumn, moveTableRow, newTableColumn, serializeBlogTable, tableCell } from './blogTables.js';

test('moving a blog table column moves its heading and all corresponding cells together', () => {
  const table = { ...createBlogTable(), columns: [newTableColumn('Place'), newTableColumn('Days')], rows: [{ id: 'row-1', cells: [tableCell('Kathmandu'), tableCell('2')] }, { id: 'row-2', cells: [tableCell('Pokhara'), tableCell('3')] }] };
  const reordered = moveTableRow(moveTableColumn(table, 1, -1), 1, -1);
  assert.deepEqual(reordered.columns.map((col) => col.label), ['Days', 'Place']);
  assert.deepEqual(reordered.rows.map((row) => row.cells.map((cell) => cell.text)), [['3', 'Pokhara'], ['2', 'Kathmandu']]);
  const html = serializeBlogTable(reordered);
  assert.ok(html.indexOf('Days') < html.indexOf('Place'));
  assert.ok(html.indexOf('Pokhara') < html.indexOf('Kathmandu'));
  assert.deepEqual(table.rows[0].cells.map((cell) => cell.text), ['Kathmandu', '2']);
});

test('tables preserve formatting in unchanged cells, escape typed text and number rows in final order', () => {
  const table = { ...createBlogTable(), caption: 'A < B', numbered: true, columns: [newTableColumn('Details')], rows: [{ id: 'r1', cells: [{ text: 'Important', html: '<strong>Important</strong>' }] }, { id: 'r2', cells: [tableCell('<script>alert(1)</script>\nNext line')] }] };
  const html = serializeBlogTable(table);
  assert.match(html, /A &lt; B/);
  assert.match(html, /<strong>Important<\/strong>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;<br>Next line/);
  assert.doesNotMatch(html, /<script>/);
  assert.ok(html.indexOf('>1</td>') < html.indexOf('>2</td>'));
  assert.equal(moveTableRow(table, 0, -1), table);
});
