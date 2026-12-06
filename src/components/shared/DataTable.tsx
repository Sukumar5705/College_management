import React from 'react';
import './DataTable.css';

export interface Column<T> { key: string; header: string; render: (row: T) => React.ReactNode; sortValue?: (row: T) => string | number; align?: 'right'; }
export interface DataTableProps<T> {
  columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string; onRowClick?: (row: T) => void; caption: string; empty?: React.ReactNode; pageSize?: number;
}
/** Sortable, paginated table. It scrolls horizontally inside its own wrapper on narrow screens (the page itself never overflows). */
export function DataTable<T>({ columns, rows, rowKey, onRowClick, caption, empty, pageSize = 10 }: DataTableProps<T>) {
  const [sort, setSort] = React.useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = React.useState(0);
  const sorted = React.useMemo(() => {
    const col = columns.find((c) => c.key === sort?.key);
    if (!col?.sortValue || !sort) return rows;
    const v = col.sortValue;
    return [...rows].sort((a, b) => (v(a) < v(b) ? -1 : v(a) > v(b) ? 1 : 0) * sort.dir);
  }, [rows, sort, columns]);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize)), safe = Math.min(page, pages - 1);
  const slice = sorted.slice(safe * pageSize, safe * pageSize + pageSize);
  if (!rows.length) return <>{empty ?? <p className="note">Nothing to show.</p>}</>;
  return (
    <div className="dt">
      <div className="dt__scroll" tabIndex={0} role="region" aria-label={caption}>
        <table className="dt__table">
          <caption className="u-sr-only">{caption}</caption>
          <thead><tr>{columns.map((c) => (
            <th key={c.key} scope="col" className={c.align === 'right' ? 'dt__r' : ''} aria-sort={sort?.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
              {c.sortValue ? <button type="button" className="dt__sort" onClick={() => setSort((s) => (s?.key === c.key ? { key: c.key, dir: (s.dir * -1) as 1 | -1 } : { key: c.key, dir: 1 }))}>{c.header}{sort?.key === c.key ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}</button> : c.header}
            </th>))}</tr></thead>
          <tbody>{slice.map((r) => (
            <tr key={rowKey(r)} className={onRowClick ? 'dt__row--click' : ''} onClick={() => onRowClick?.(r)} onKeyDown={(e) => { if (onRowClick && e.key === 'Enter') onRowClick(r); }} tabIndex={onRowClick ? 0 : undefined}>
              {columns.map((c) => <td key={c.key} className={c.align === 'right' ? 'dt__r' : ''}>{c.render(r)}</td>)}
            </tr>))}</tbody>
        </table>
      </div>
      {pages > 1 && <div className="dt__pager"><button type="button" disabled={safe === 0} onClick={() => setPage(safe - 1)}>Previous</button><span>Page {safe + 1} of {pages} • {sorted.length} rows</span><button type="button" disabled={safe >= pages - 1} onClick={() => setPage(safe + 1)}>Next</button></div>}
    </div>
  );
}
export default DataTable;
