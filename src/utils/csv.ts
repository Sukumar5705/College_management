/** Builds CSV text from rows (first row = header). Values are quoted when needed. */
export const toCsv = (rows: (string | number | undefined | null)[][]): string =>
  rows.map((r) => r.map((v) => { const s = v === undefined || v === null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n');
/** Triggers a browser download of generated demo data. */
export function downloadCsv(filename: string, rows: (string | number | undefined | null)[][]) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}
