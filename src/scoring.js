import { addDays, diffDays, minDay, raceLength, toDay } from './dates';

// ---- The rules of the race (also shown on the landing page) ----
export const WEIGHTS = { pool: 30, meters: 20, other: 25, weight: 25 };

// The second training type is chosen by each rat (gym, running, yoga…).
export const otherName = (goals) => (goals?.otherName || '').trim();
export const CONSISTENCY_MAX = 10; // on-time check-ins
export const STREAK_MAX = 5;       // streak days (3rd consecutive day onwards)
export const MAX_POINTS = 100 + CONSISTENCY_MAX + STREAK_MAX; // 115 = finish wall
export const MAX_METERS_PER_DAY = 10000;
export const MAX_KG_PER_WEEK = 1;

export function targets(race, goals) {
  const weeks = raceLength(race) / 7;
  const pool = Math.max(0, Math.round((goals?.poolPerWeek || 0) * weeks));
  const other = Math.max(0, Math.round((goals?.otherPerWeek || 0) * weeks));
  const meters = pool * (goals?.metersPerSession || 0);
  return { pool, other, meters, weight: goals?.hasWeightGoal ? 1 : 0 };
}

// A check-in is "on time" if it was created on the very day it describes.
export function isOnTime(log) {
  const c = log.createdAt?.toDate ? log.createdAt.toDate() : null;
  return c ? toDay(c) === log.day : false;
}

/**
 * Score of one rat as of a given day.
 * logs: that rat's check-ins. Returns points and the breakdown.
 */
export function scoreFor(race, entry, logs, asOf) {
  const t = targets(race, entry?.goals);
  const end = minDay(asOf, race.endDate);
  const mine = logs.filter((l) => l.day >= race.startDate && l.day <= end).sort((a, b) => (a.day < b.day ? -1 : 1));

  let pool = 0, other = 0, meters = 0, weightPct = 0;
  const onTime = new Set();
  for (const l of mine) {
    pool += Math.min(2, l.pool || 0);
    other += Math.min(2, l.other || 0);
    meters += Math.min(MAX_METERS_PER_DAY, l.meters || 0);
    if (typeof l.weightPct === 'number') weightPct = Math.max(0, Math.min(1, l.weightPct));
    if (isOnTime(l)) onTime.add(l.day);
  }

  // Normalise component weights over the goals this rat actually set.
  const active = Object.keys(WEIGHTS).filter((k) => t[k] > 0);
  const totalW = active.reduce((s, k) => s + WEIGHTS[k], 0) || 1;
  const ratio = { pool: t.pool ? pool / t.pool : 0, other: t.other ? other / t.other : 0, meters: t.meters ? meters / t.meters : 0, weight: weightPct };
  const parts = {};
  for (const k of Object.keys(WEIGHTS)) {
    parts[k] = active.includes(k) ? (WEIGHTS[k] * 100 / totalW) * Math.min(1, ratio[k]) : 0;
  }

  // Consistency and streaks, measured against the whole race length.
  const len = raceLength(race);
  let run = 0, streakDays = 0, best = 0;
  const elapsed = diffDays(race.startDate, end) + 1;
  for (let i = 0; i < elapsed; i++) {
    const d = addDays(race.startDate, i);
    if (onTime.has(d)) { run++; if (run >= 3) streakDays++; best = Math.max(best, run); } else run = 0;
  }
  // Current streak (today not logged yet doesn't break it).
  let current = 0;
  for (let d = end; d >= race.startDate; d = addDays(d, -1)) {
    if (onTime.has(d)) current++;
    else if (d === end && current === 0) continue;
    else break;
  }
  parts.consistency = CONSISTENCY_MAX * onTime.size / len;
  parts.streak = STREAK_MAX * streakDays / len;

  const points = Object.values(parts).reduce((s, v) => s + v, 0);
  return {
    points, parts, ratio, targets: t,
    totals: { pool, other, meters, checkins: mine.length, onTime: onTime.size },
    streak: current, bestStreak: best,
    loggedToday: mine.some((l) => l.day === end),
  };
}

// Where the "ideal pace" swimmer would be as of a given day (in points).
export function pacePoints(race, asOf) {
  const len = raceLength(race);
  const elapsed = Math.max(0, Math.min(len, diffDays(race.startDate, asOf) + 1));
  return MAX_POINTS * elapsed / len;
}

// Healthy weight progress: capped at MAX_KG_PER_WEEK per elapsed week. Computed on the
// owner's phone; only the resulting % is ever published.
export function weightProgress({ start, target, current, startDate, day }) {
  const goal = Math.abs(target - start);
  if (!goal || !current) return 0;
  const moved = target < start ? start - current : current - start;
  const weeks = Math.max(1, Math.ceil((diffDays(startDate, day) + 1) / 7));
  const capped = Math.min(moved, weeks * MAX_KG_PER_WEEK, goal);
  return Math.max(0, capped / goal);
}
