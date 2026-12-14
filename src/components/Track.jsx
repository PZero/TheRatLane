import { useEffect, useMemo, useState } from 'react';
import { addDays, diffDays, fmtDay, lapAt, lapsOf, minDay, raceLength, raceStatus, today } from '../dates';
import { isOnTime, MAX_POINTS, otherName, pacePoints, scoreFor } from '../scoring';
import { useT } from '../i18n';
import Avatar from './Avatar';
import Icon from './Icon';

export function useStandings(race, entries, logs, users, asOf) {
  return useMemo(() => {
    if (!race || !entries) return [];
    const uById = Object.fromEntries((users || []).map((u) => [u.id, u]));
    const byUid = {};
    for (const l of logs || []) (byUid[l.uid] ||= []).push(l);
    return entries.filter((e) => uById[e.uid]).map((e) => ({ entry: e, user: uById[e.uid], ...scoreFor(race, e, byUid[e.uid] || [], asOf) }))
      .sort((a, b) => b.points - a.points);
  }, [race, entries, logs, users, asOf]);
}

export default function Track({ race, uid, users, entries, logs }) {
  const t = useT();
  const status = raceStatus(race);
  const len = raceLength(race);
  const laps = useMemo(() => lapsOf(race), [race]);
  const lastDay = minDay(today(), race.endDate);
  const total = diffDays(race.startDate, lastDay) + 1;
  const [dayIdx, setDayIdx] = useState(total - 1);
  const [playing, setPlaying] = useState(false);
  const [view, setView] = useState('lap');
  useEffect(() => { setDayIdx(total - 1); }, [total]);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setDayIdx((i) => { if (i >= total - 1) { setPlaying(false); return i; } return i + 1; }), 450);
    return () => clearInterval(id);
  }, [playing, total]);

  const asOf = addDays(race.startDate, dayIdx);
  const lap = lapAt(laps, asOf);
  const standings = useStandings(race, entries, logs, users, asOf);
  const prev = useStandings(race, entries, logs, users, addDays(asOf, -1));
  const atLapStart = useStandings(race, entries, logs, users, addDays(lap.start, -1));
  const pace = pacePoints(race, asOf);
  const goToLap = (l) => { setPlaying(false); setDayIdx(diffDays(race.startDate, minDay(l.end, lastDay))); };
  const progress = Math.round((total / len) * 100);

  return (
    <>
      <div className="race-head">
        <h1>{race.name}</h1>
        <p>{status === 'finished' ? t('tr.over') : t('tr.lapOf', { n: lapAt(laps, lastDay).n, of: laps.length, d: total, len })}</p>
        <div className="race-progress"><i style={{ width: `${progress}%` }} /></div>
      </div>

      {status === 'finished' && standings.length > 0 && <Podium top={standings.slice(0, 3)} />}

      <div className="seg view-seg">
        <button className={view === 'lap' ? 'on' : ''} onClick={() => setView('lap')}><Icon name="waves" size={16} /> {t('tr.vLap')}</button>
        <button className={view === 'board' ? 'on' : ''} onClick={() => setView('board')}><Icon name="grid" size={16} /> {t('tr.vBoard')}</button>
      </div>

      {view === 'lap' ? (
        <LapPool race={race} laps={laps} lap={lap} asOf={asOf} lastDay={lastDay} uid={uid}
          standings={standings} prev={prev} atLapStart={atLapStart} goToLap={goToLap} />
      ) : (
        <CalendarBoard race={race} laps={laps} standings={standings} logs={logs} asOf={asOf} uid={uid} />
      )}

      <div className="scrub">
        <button className="btn-round" onClick={() => { if (dayIdx >= total - 1) setDayIdx(0); setPlaying((p) => !p); }} aria-label="play"><Icon name={playing ? 'pause' : 'play'} size={18} /></button>
        <input type="range" min="0" max={Math.max(0, total - 1)} value={dayIdx} onChange={(e) => { setPlaying(false); setDayIdx(+e.target.value); }} />
        <span className="scrub-day">{fmtDay(asOf, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
      </div>

      <Leaderboard standings={standings} uid={uid} pace={pace} asOf={asOf} />
    </>
  );
}

/* ---------- One lap = one month, raced in the pool ---------- */
function LapPool({ race, laps, lap, asOf, lastDay, uid, standings, prev, atLapStart, goToLap }) {
  const t = useT();
  const len = raceLength(race);
  const lapMax = MAX_POINTS * lap.days / len;
  const before = Object.fromEntries(atLapStart.map((s) => [s.entry.uid, lap.start > race.startDate ? s.points : 0]));
  const lapRows = standings.map((s) => ({ ...s, lapPts: Math.max(0, s.points - (before[s.entry.uid] || 0)) })).sort((a, b) => b.lapPts - a.lapPts);
  const prevRows = prev.map((s) => ({ uid: s.entry.uid, p: Math.max(0, s.points - (before[s.entry.uid] || 0)) })).sort((a, b) => b.p - a.p);
  const prevRank = Object.fromEntries(prevRows.map((r, i) => [r.uid, i]));
  const inLap = Math.max(0, Math.min(lap.days, diffDays(lap.start, asOf) + 1));
  const lapPace = lapMax * inLap / lap.days;
  const pos = (p) => `calc(${Math.min(100, (p / lapMax) * 100)}% * 0.82 + 7%)`;
  const lapDone = asOf >= lap.end;

  return (
    <>
      <div className="lap-chips">
        {laps.map((l) => (
          <button key={l.n} disabled={l.start > lastDay} className={l.n === lap.n ? 'on' : ''} onClick={() => goToLap(l)}>
            <b>{t('tr.lap', { n: l.n })}</b><small>{fmtDay(l.start, { month: 'short' })}</small>
          </button>
        ))}
      </div>
      <p className="lap-caption">{fmtDay(lap.start)} → {fmtDay(lap.end)} · {lapDone ? t('tr.lapDone') : t('tr.lapDay', { d: inLap, len: lap.days })}</p>
      <div className="pool" role="img" aria-label={t('tr.lap', { n: lap.n })}>
        <div className="pace-line" style={{ left: pos(lapPace) }}><span>{t('tr.pace')}</span></div>
        {lapRows.map((s, i) => {
          const up = prevRank[s.entry.uid] !== undefined ? prevRank[s.entry.uid] - i : 0;
          return (
            <div className={`lane ${s.entry.uid === uid ? 'me' : ''}`} key={s.entry.uid}>
              <span className="lane-no">{i + 1}</span>
              <div className="swimmer" style={{ left: pos(s.lapPts) }}>
                <Avatar id={s.user.avatarId} size={34} />
                <span className="tag">
                  {i === 0 && s.lapPts > 0 && <Icon name="crown" size={11} />}{s.user.nickname}
                  {s.streak >= 3 && <span className="tag-streak"><Icon name="flame" size={11} />{s.streak}</span>}
                  {up > 0 && <Icon name="up" size={11} className="up" />}{up < 0 && <Icon name="down" size={11} className="down" />}
                </span>
              </div>
            </div>
          );
        })}
        {lapRows.length === 0 && <div className="lane empty">{t('tr.empty')}</div>}
        <div className="wall" />
      </div>
    </>
  );
}

/* ---------- The calendar board: the calendar moves everyone, your actions fill your squares ---------- */
const COLS = 7;
function CalendarBoard({ race, laps, standings, logs, asOf, uid }) {
  const t = useT();
  const len = raceLength(race);
  const [who, setWho] = useState(uid);
  const sel = standings.find((s) => s.entry.uid === who) || standings[0];
  const todayIdx = Math.min(len - 1, diffDays(race.startDate, asOf));
  const lapStart = Object.fromEntries(laps.map((l) => [diffDays(race.startDate, l.start), l.n]));

  const days = useMemo(() => {
    if (!sel) return [];
    const mine = (logs || []).filter((l) => l.uid === sel.entry.uid);
    const byDay = Object.fromEntries(mine.map((l) => [l.day, l]));
    const g = sel.entry.goals || {};
    let prevPts = 0;
    const out = [];
    for (let i = 0; i <= todayIdx; i++) {
      const day = addDays(race.startDate, i);
      const pts = scoreFor(race, sel.entry, mine, day).points;
      out.push({ day, log: byDay[day], gain: pts - prevPts });
      prevPts = pts;
    }
    for (let w = 0; w * 7 + 6 <= todayIdx; w++) {
      const wk = out.slice(w * 7, w * 7 + 7);
      const pool = wk.reduce((s, d) => s + (d.log?.pool || 0), 0);
      const oth = wk.reduce((s, d) => s + (d.log?.other || 0), 0);
      out[w * 7 + 6].week = pool >= (g.poolPerWeek || 0) && oth >= (g.otherPerWeek || 0) ? 'ok' : 'ko';
    }
    return out;
  }, [sel, logs, race, todayIdx]);

  if (!sel) return <div className="card"><p className="muted">{t('tr.nobody')}</p></div>;
  const trained = days.filter((d) => d.log && (d.log.pool || d.log.other)).length;
  const checkins = days.filter((d) => d.log).length;
  const weeksOk = days.filter((d) => d.week === 'ok').length;
  const weeksAll = days.filter((d) => d.week).length;
  const oName = otherName(sel.entry.goals) || t('c.other');

  return (
    <div className="card board-card">
      <div className="who-pick">
        {standings.map((s) => (
          <button key={s.entry.uid} className={s.entry.uid === sel.entry.uid ? 'on' : ''} onClick={() => setWho(s.entry.uid)}>
            <Avatar id={s.user.avatarId} size={34} /><small>{s.entry.uid === uid ? t('c.me') : s.user.nickname}</small>
          </button>
        ))}
      </div>
      <div className="board-stats">
        <div><b>{todayIdx + 1}</b><small>{t('tr.bOf', { n: len })}</small></div>
        <div><b>{trained}</b><small>{t('tr.workouts')}</small></div>
        <div><b>{checkins}</b><small>{t('tr.checkins')}</small></div>
        <div><b>{weeksOk}/{weeksAll}</b><small>{t('tr.weeksOk')}</small></div>
        <div><b>{sel.points.toFixed(1)}</b><small>{t('c.points')}</small></div>
      </div>
      <div className="cal-grid" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
        {Array.from({ length: len }, (_, i) => {
          const row = Math.floor(i / COLS);
          const col = row % 2 === 0 ? i % COLS : COLS - 1 - (i % COLS);
          const d = days[i];
          const l = d?.log;
          const future = i > todayIdx;
          const kind = future ? 'future' : !l ? 'miss' : l.pool && l.other ? 'both' : l.pool ? 'swim' : l.other ? 'other' : 'rest';
          const late = l && !isOnTime(l);
          const isEnd = i === len - 1;
          const tip = d ? `${fmtDay(d.day, { weekday: 'short', day: 'numeric', month: 'short' })}${l?.meters ? ` · ${l.meters} m` : ''}${d.gain > 0.05 ? ` · +${d.gain.toFixed(1)}` : ''}` : '';
          return (
            <div key={i} className={`sq k-${kind} ${late ? 'late' : ''} ${i === todayIdx ? 'today' : ''} ${lapStart[i] > 1 ? 'lapstart' : ''} ${isEnd ? 'end' : ''}`}
              style={{ gridRow: row + 1, gridColumn: col + 1 }} title={tip}>
              <span className="sq-n">{i + 1}</span>
              {lapStart[i] > 1 && <span className="sq-lap">L{lapStart[i]}</span>}
              {!future && kind !== 'miss' && (
                <span className="sq-ico">
                  {(kind === 'swim' || kind === 'both') && <Icon name="swim" size={14} />}
                  {(kind === 'other' || kind === 'both') && <Icon name="other" size={14} />}
                  {kind === 'rest' && <Icon name="moon" size={13} />}
                </span>
              )}
              {!future && d.gain > 0.05 && i !== todayIdx && <span className="sq-gain">+{d.gain.toFixed(1)}</span>}
              {d?.week && <span className={`sq-week ${d.week}`}><Icon name={d.week === 'ok' ? 'check' : 'x'} size={9} /></span>}
              {isEnd && <span className="sq-end"><Icon name="trophy" size={16} /></span>}
              {i === todayIdx && <span className="sq-token"><Avatar id={sel.user.avatarId} size={28} /></span>}
            </div>
          );
        })}
      </div>
      <div className="cal-legend">
        <span><i className="lg k-swim" /> {t('tr.lSwim')}</span>
        <span><i className="lg k-other" /> {oName.toLowerCase()}</span>
        <span><i className="lg k-rest" /> {t('tr.lRest')}</span>
        <span><i className="lg k-miss" /> {t('tr.lMiss')}</span>
        <span><i className="lg k-swim late" /> {t('tr.lLate')}</span>
        <span><Icon name="check" size={12} /> {t('tr.lWeek')}</span>
      </div>
      <p className="small muted">{t('tr.bCap', { d: todayIdx + 1 })}</p>
    </div>
  );
}

function Podium({ top }) {
  const t = useT();
  const order = [top[1], top[0], top[2]].filter(Boolean);
  return (
    <div className="card podium">
      {order.map((s) => {
        const place = top.indexOf(s) + 1;
        return (
          <div key={s.entry.uid} className={`pod pod-${place}`}>
            <Avatar id={s.user.avatarId} size={place === 1 ? 68 : 52} />
            <b>{s.user.nickname}</b><span>{s.points.toFixed(1)} {t('c.pts')}</span>
            <div className="pod-step">{place}</div>
          </div>
        );
      })}
    </div>
  );
}

function Bar({ icon, label, ratio }) {
  return (<div className="bar"><span><Icon name={icon} size={14} /> {label}</span><div><i style={{ width: `${Math.min(100, ratio * 100)}%` }} /></div><b>{Math.round(ratio * 100)}%</b></div>);
}

function Leaderboard({ standings, uid, pace, asOf }) {
  const t = useT();
  const [open, setOpen] = useState(uid);
  return (
    <div className="card">
      <h2 className="card-h"><Icon name="trophy" /> {t('tr.board')}</h2>
      <ol className="board">
        {standings.map((s, i) => {
          const gap = s.points - pace;
          const tg = s.targets;
          return (
            <li key={s.entry.uid} className={s.entry.uid === uid ? 'me' : ''}>
              <button className="board-row" onClick={() => setOpen(open === s.entry.uid ? null : s.entry.uid)}>
                <span className="rank">{i + 1}</span>
                <Avatar id={s.user.avatarId} size={38} />
                <span className="who"><b>{s.user.nickname}</b>
                  <small>{t('tr.pct', { p: Math.round((s.points / MAX_POINTS) * 100) })}</small>
                  <small>{s.loggedToday ? <><Icon name="check" size={11} /> {t('tr.in')}</> : asOf === today() ? t('tr.notYet') : ''}{s.streak >= 3 && <> · <Icon name="flame" size={11} /> {s.streak}</>}</small></span>
                <span className="pts"><b>{s.points.toFixed(1)}</b><small className={gap >= 0 ? 'ahead' : 'behind'}>{gap >= 0 ? '+' : ''}{gap.toFixed(1)} {t('tr.vsPace')}</small></span>
              </button>
              {open === s.entry.uid && (
                <div className="breakdown">
                  {tg.pool > 0 && <Bar icon="swim" label={`${s.totals.pool}/${tg.pool} ${t('tr.swims')}`} ratio={s.ratio.pool} />}
                  {tg.meters > 0 && <Bar icon="ruler" label={`${(s.totals.meters / 1000).toFixed(1)}/${(tg.meters / 1000).toFixed(1)} km`} ratio={s.ratio.meters} />}
                  {tg.other > 0 && <Bar icon="other" label={`${s.totals.other}/${tg.other} ${(otherName(s.entry.goals) || t('c.other')).toLowerCase()}`} ratio={s.ratio.other} />}
                  {tg.weight > 0 && <Bar icon="scale" label={t('tr.wGoal')} ratio={s.ratio.weight} />}
                  <div className="small muted">{t('tr.onTimeLine', { n: s.totals.onTime, c: s.parts.consistency.toFixed(1), b: s.bestStreak, s: s.parts.streak.toFixed(1) })}</div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
