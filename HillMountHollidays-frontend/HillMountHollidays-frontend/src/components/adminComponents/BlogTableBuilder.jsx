import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { blankTableRow, moveTableColumn, moveTableRow, newTableColumn, tableCell, escapeTableText } from '../../utils/blogTables';

export default function BlogTableBuilder({ initial, editing, onSave, onCancel }) {
  const [model, setModel] = useState(initial);
  const dialog = useRef(null);
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.querySelector('input')?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); onCancel(); }
      if (event.key !== 'Tab') return;
      const items = [...dialog.current.querySelectorAll('button:not(:disabled), input, textarea')];
      const first = items[0];
      const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', onKey); };
  }, [onCancel]);

  const updateCell = (rowId, column, text) => setModel((previous) => ({ ...previous, rows: previous.rows.map((row) => row.id === rowId ? { ...row, cells: row.cells.map((cell, index) => index === column ? tableCell(text) : cell) } : row) }));

  return <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-3 md:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
    <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="blog-table-title" className="bg-white rounded-2xl shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col">
      <div className="flex justify-between gap-4 border-b border-gray-100 px-5 py-4"><div><h3 id="blog-table-title" className="text-lg font-bold text-[#142b49]">{editing ? 'Edit table' : 'Add a table'}</h3><p className="text-xs text-gray-500 mt-1">Choose your columns and arrange rows in the order they should appear. After inserting, use the article toolbar to format cell text.</p></div><button type="button" aria-label="Close table editor" onClick={onCancel} className="self-start text-gray-400"><X size={20} /></button></div>
      <div className="p-5 overflow-auto space-y-5">
        <div className="flex flex-wrap gap-5 items-end"><label className="flex-1 min-w-48 text-xs font-semibold text-gray-600">Table title (optional)<input value={model.caption} onChange={(event) => setModel((previous) => ({ ...previous, caption: event.target.value }))} className="block w-full rounded-lg border border-gray-200 px-3 py-2 mt-2 text-sm font-normal" /></label><label className="flex gap-2 items-center text-xs text-gray-600 py-2"><input type="checkbox" checked={model.numbered} onChange={(event) => setModel((previous) => ({ ...previous, numbered: event.target.checked }))} className="accent-[#1E88E5]" />Show row numbers</label></div>

        <section><div className="flex justify-between items-center gap-3 mb-3"><h4 className="text-sm font-bold text-gray-800">Columns, left to right</h4><button type="button" onClick={() => setModel((previous) => ({ ...previous, columns: [...previous.columns, newTableColumn(`Column ${previous.columns.length + 1}`)], rows: previous.rows.map((row) => ({ ...row, cells: [...row.cells, tableCell()] })) }))} className="inline-flex items-center gap-1 text-xs font-bold text-[#1E88E5]"><Plus size={14} /> Add column</button></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{model.columns.map((column, index) => <div key={column.id} className="rounded-xl border border-gray-200 p-3"><label className="text-[10px] text-gray-400 font-bold">COLUMN {index + 1}<input aria-label={`Column ${index + 1} heading`} value={column.label} onChange={(event) => setModel((previous) => ({ ...previous, columns: previous.columns.map((col) => col.id === column.id ? { ...col, label: event.target.value, html: escapeTableText(event.target.value) } : col) }))} className="block w-full text-sm font-normal text-gray-700 rounded-lg border border-gray-200 mt-1 px-2 py-2" /></label><div className="flex justify-end gap-2 mt-2"><button type="button" aria-label={`Move column ${index + 1} left`} disabled={index === 0} onClick={() => setModel((previous) => moveTableColumn(previous, index, -1))} className="disabled:opacity-25 p-1"><ChevronLeft size={15} /></button><button type="button" aria-label={`Move column ${index + 1} right`} disabled={index === model.columns.length - 1} onClick={() => setModel((previous) => moveTableColumn(previous, index, 1))} className="disabled:opacity-25 p-1"><ChevronRight size={15} /></button><button type="button" aria-label={`Remove column ${index + 1}`} disabled={model.columns.length === 1} onClick={() => setModel((previous) => ({ ...previous, columns: previous.columns.filter((col) => col.id !== column.id), rows: previous.rows.map((row) => ({ ...row, cells: row.cells.filter((_, cellIndex) => cellIndex !== index) })) }))} className="text-red-500 disabled:opacity-25 p-1"><Trash2 size={14} /></button></div></div>)}</div>
        </section>

        <section><div className="flex justify-between items-center gap-3 mb-3"><h4 className="text-sm font-bold text-gray-800">Rows, top to bottom</h4><button type="button" onClick={() => setModel((previous) => ({ ...previous, rows: [...previous.rows, blankTableRow(previous.columns.length)] }))} className="inline-flex items-center gap-1 text-xs font-bold text-[#1E88E5]"><Plus size={14} /> Add row</button></div>
          <div className="overflow-x-auto"><table className="w-full border-collapse text-left"><thead><tr><th className="text-xs text-gray-400 p-2">Order</th>{model.columns.map((column) => <th key={column.id} className="text-xs text-[#175384] bg-blue-50 border border-blue-100 p-2 min-w-40">{column.label || 'Untitled column'}</th>)}<th className="p-2 text-xs text-gray-400">Actions</th></tr></thead><tbody>{model.rows.map((row, rowIndex) => <tr key={row.id}><td className="p-2 text-xs text-gray-400">{rowIndex + 1}</td>{model.columns.map((column, colIndex) => <td key={column.id} className="border border-gray-200 p-2 align-top"><textarea aria-label={`Row ${rowIndex + 1}, ${column.label || `column ${colIndex + 1}`}`} value={row.cells[colIndex]?.text || ''} onChange={(event) => updateCell(row.id, colIndex, event.target.value)} rows={2} className="w-full min-w-36 text-sm text-gray-700 resize-y rounded border border-gray-200 p-2" /></td>)}<td className="p-2"><div className="flex gap-1"><button type="button" aria-label={`Move row ${rowIndex + 1} up`} disabled={rowIndex === 0} onClick={() => setModel((previous) => moveTableRow(previous, rowIndex, -1))} className="disabled:opacity-25 p-1"><ArrowUp size={14} /></button><button type="button" aria-label={`Move row ${rowIndex + 1} down`} disabled={rowIndex === model.rows.length - 1} onClick={() => setModel((previous) => moveTableRow(previous, rowIndex, 1))} className="disabled:opacity-25 p-1"><ArrowDown size={14} /></button><button type="button" aria-label={`Remove row ${rowIndex + 1}`} disabled={model.rows.length === 1} onClick={() => setModel((previous) => ({ ...previous, rows: previous.rows.filter((item) => item.id !== row.id) }))} className="text-red-500 disabled:opacity-25 p-1"><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div>
        </section>
      </div>
      <div className="border-t border-gray-100 px-5 py-4 flex justify-end gap-3"><button type="button" onClick={onCancel} className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600">Cancel</button><button type="button" onClick={() => onSave(model)} className="bg-[#1E88E5] hover:bg-[#175384] text-white font-bold text-sm px-5 py-2 rounded-lg">{editing ? 'Update table' : 'Insert table'}</button></div>
    </div>
  </div>;
}
