/** Utilitas tanggal (string ISO yyyy-mm-dd; tanpa efek zona waktu). */
export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export const MONTHS_LONG = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
export const WEEKDAYS_SHORT = ["Mg", "Sn", "Sl", "Rb", "Km", "Jm", "Sb"];
const WEEKDAYS_LONG = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export function toISO(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function parseISO(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m: m - 1, d };
}

/** "2026-09-17" → "17 Sep 2026" */
export function formatDate(iso: string) {
  const { y, m, d } = parseISO(iso);
  return `${d} ${MONTHS_SHORT[m]} ${y}`;
}

/** "2026-09-17" → "17 September 2026" */
export function formatDateLong(iso: string) {
  const { y, m, d } = parseISO(iso);
  return `${d} ${MONTHS_LONG[m]} ${y}`;
}

/** Ringkas: "15 – 17 Sep 2026", "30 Agu – 2 Sep 2026", atau satu tanggal. */
export function formatRange(from: string | null, to: string | null) {
  if (!from) return "";
  if (!to || to === from) return formatDate(from);
  const a = parseISO(from);
  const b = parseISO(to);
  if (a.y === b.y && a.m === b.m) return `${a.d} – ${b.d} ${MONTHS_SHORT[b.m]} ${b.y}`;
  if (a.y === b.y) return `${a.d} ${MONTHS_SHORT[a.m]} – ${b.d} ${MONTHS_SHORT[b.m]} ${b.y}`;
  return `${formatDate(from)} – ${formatDate(to)}`;
}

/** "Kamis, 31 Desember 2026" */
export function formatToday(now: Date) {
  return `${WEEKDAYS_LONG[now.getDay()]}, ${now.getDate()} ${MONTHS_LONG[now.getMonth()]} ${now.getFullYear()}`;
}

/** "31 Des 2026 | 17 : 40 : 12 WIB" (zona waktu Asia/Jakarta) */
export function formatWib(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("day")} ${MONTHS_SHORT[Number(get("month")) - 1]} ${get("year")} | ${get("hour")} : ${get("minute")} : ${get("second")} WIB`;
}

export function inRange(iso: string, from: string | null, to: string | null) {
  if (from && iso < from) return false;
  if (to && iso > to) return false;
  return true;
}

/** Sel kalender untuk satu bulan (Minggu di kolom pertama); null = sel kosong. */
export function monthCells(year: number, month: number): (string | null)[] {
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array(first).fill(null);
  for (let d = 1; d <= days; d++) cells.push(toISO(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
