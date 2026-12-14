// All "days" are local calendar dates as 'YYYY-MM-DD' strings.
export const pad = (n) => String(n).padStart(2, '0');
export const toDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => toDay(new Date());
export const parseDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parseDay(s); d.setDate(d.getDate() + n); return toDay(d); };
export const diffDays = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 86400000); // b - a
export const minDay = (a, b) => (a < b ? a : b);
export const maxDay = (a, b) => (a > b ? a : b);
let LOCALE = 'en-GB';
export const setDateLocale = (l) => { LOCALE = l; };
export const fmtDay = (s, opts = { day: 'numeric', month: 'short' }) =>
  parseDay(s).toLocaleDateString(LOCALE, opts);
export const MAX_RACE_DAYS = 186; // ~6 months

export function raceStatus(race, now = today()) {
  if (!race) return 'none';
  if (now < race.startDate) return 'lobby';
  if (now > race.endDate) return 'finished';
  return 'running';
}
export const raceLength = (race) => diffDays(race.startDate, race.endDate) + 1;

export const addMonths = (s, n) => {
  const d = parseDay(s); const day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last)); return toDay(d);
};

// A race is split into monthly laps: lap 1 = first month from the start gun, and so on.
// A final stub shorter than 10 days is merged into the previous lap.
export function lapsOf(race) {
  const laps = [];
  let s = race.startDate;
  for (let n = 1; s <= race.endDate; n++) {
    const next = addMonths(race.startDate, n);
    let e = addDays(next, -1);
    if (e > race.endDate || diffDays(e, race.endDate) < 10) e = race.endDate;
    laps.push({ n, start: s, end: e, days: diffDays(s, e) + 1 });
    s = addDays(e, 1);
  }
  return laps;
}
export const lapAt = (laps, day) => laps.find((l) => day >= l.start && day <= l.end) || (day < laps[0].start ? laps[0] : laps[laps.length - 1]);
