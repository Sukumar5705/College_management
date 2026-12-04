const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const p = (iso: string) => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return { y, m: m - 1, d }; };
/** "2026-10-28" -> "28 Oct 2026" */
export const formatDate = (iso: string, withYear = true) => { const { y, m, d } = p(iso); return `${String(d).padStart(2, '0')} ${MONTHS[m]}${withYear ? ` ${y}` : ''}`; };
export const formatDay = (iso: string) => String(p(iso).d).padStart(2, '0');
export const formatMonthShort = (iso: string) => MONTHS[p(iso).m].toUpperCase();
export const formatTime = (iso: string) => { const [h, m] = iso.slice(11, 16).split(':').map(Number); return `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
export const formatDateTime = (iso: string) => `${formatDate(iso)} • ${formatTime(iso)}`;
export const formatDuration = (min: number) => `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`;
/** First weekday offset (Mon=0) of the month containing `iso`. */
export const monthStartOffset = (iso: string) => { const { y, m } = p(iso); return (new Date(y, m, 1).getDay() + 6) % 7; };
export const monthLabel = (month: string) => { const [y, m] = month.split('-').map(Number); return `${['January','February','March','April','May','June','July','August','September','October','November','December'][m - 1].toUpperCase()} ${y}`; };
export const daysBetween = (a: string, b: string) => Math.round((Date.UTC(...(Object.values(p(b)) as [number, number, number])) - Date.UTC(...(Object.values(p(a)) as [number, number, number]))) / 864e5);

export const addDays = (iso: string, n: number) => { const { y, m, d } = p(iso); return new Date(Date.UTC(y, m, d + n)).toISOString().slice(0, 10); };
