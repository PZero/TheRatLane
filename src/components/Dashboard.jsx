// "My private dashboard": only ever rendered for the signed-in rat, with their own data.
// Weight comes from races/{race}/private/{uid}, which the security rules lock to owner + admin.
import { useMemo, useState } from 'react';
import { useDoc } from '../data';
import { addDays, diffDays, fmtDay, minDay, today } from '../dates';
import { otherName } from '../scoring';
import { useT } from '../i18n';
import Icon from './Icon';

const INK = '#0f1b2d', MUTED = '#64748b', GRID = '#e8edf3', SERIES = '#1f6feb', PRE = '#a9c4f5', REF = '#0f1b2d';

function useWidth() {
  const [w, setW] = useState(320);
  const ref = (el) => { if (el && Math.abs(el.clientWidth - w) > 4) setW(el.clientWidth); };
  return [ref, w];
}

/** Bars anchored to a zero baseline, optional dashed reference line, tap/hover tooltip. */
function BarChart({ data, refValue, refLabel, unit, fmtX, height = 170 }) {
  const [box, W] = useWidth();
  const [hover, setHover] = useState(null);
  const pad = { l: 34, r: 8, t: 12, b: 22 };
  const max = Math.max(1, refValue || 0, ...data.map((d) => d.v)) * 1.1;
  const iw = W - pad.l - pad.r, ih = height - pad.t - pad.b;
  const bw = iw / Math.max(1, data.length);
  const y = (v) => pad.t + ih - (v / max) * ih;
  const ticks = [0, max / 2, max].map((v) => Math.round(v));
  const every = Math.ceil(data.length / 6);
  const h = hover != null ? data[hover] : null;
  return (
    <div className="chart" ref={box}>
      <svg width={W} height={height} role="img">
        {ticks.map((t) => (<g key={t}><line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke={GRID} /><text x={pad.l - 4} y={y(t) + 3} textAnchor="end" fontSize="9" fill={MUTED}>{t}</text></g>))}
        {data.map((d, i) => {
          const x = pad.l + i * bw, bh = Math.max(0, y(0) - y(d.v));
          const gap = bw > 6 ? 2 : 1;
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
              <rect x={x} y={pad.t} width={bw} height={ih} fill="transparent" />
              {d.v > 0 && <path d={roundTop(x + gap / 2, y(d.v), Math.max(1, bw - gap), bh, Math.min(4, (bw - gap) / 2))} fill={d.pre ? PRE : SERIES} opacity={hover == null || hover === i ? 1 : 0.45} />}
              {i % every === 0 && <text x={x + bw / 2} y={height - 6} textAnchor="middle" fontSize="9" fill={MUTED}>{fmtX(d)}</text>}
            </g>
          );
        })}
        <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke={MUTED} />
        {refValue > 0 && (<g><line x1={pad.l} x2={W - pad.r} y1={y(refValue)} y2={y(refValue)} stroke={REF} strokeWidth="2" strokeDasharray="5 4" />
          <text x={W - pad.r} y={y(refValue) - 4} textAnchor="end" fontSize="9" fontWeight="700" fill={INK}>{refLabel}</text></g>)}
      </svg>
      {h && <div className="tip">{h.label}: <b>{h.v.toLocaleString()} {unit}</b></div>}
    </div>
  );
}
const roundTop = (x, y, w, h, r) => `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;

/** Weight line with start / target reference lines and a crosshair tooltip. */
function WeightChart({ points, start, target, labels, height = 180 }) {
  const [box, W] = useWidth();
  const [hover, setHover] = useState(null);
  const pad = { l: 34, r: 10, t: 14, b: 22 };
  const vals = [start, target, ...points.map((p) => p.v)];
  const lo = Math.floor(Math.min(...vals) - 1), hi = Math.ceil(Math.max(...vals) + 1);
  const iw = W - pad.l - pad.r, ih = height - pad.t - pad.b;
  const n = Math.max(1, points[points.length - 1]?.i || 1);
  const x = (i) => pad.l + (i / n) * iw;
  const y = (v) => pad.t + ih - ((v - lo) / (hi - lo)) * ih;
  const path = points.map((p, k) => `${k ? 'L' : 'M'}${x(p.i)},${y(p.v)}`).join('');
  const h = hover != null ? points[hover] : null;
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.touches?.[0]?.clientX ?? e.clientX) - r.left;
    let best = 0;
    points.forEach((p, k) => { if (Math.abs(x(p.i) - px) < Math.abs(x(points[best].i) - px)) best = k; });
    setHover(best);
  };
  return (
    <div className="chart" ref={box}>
      <svg width={W} height={height} role="img" onMouseMove={onMove} onTouchStart={onMove} onClick={onMove}>
        {[lo, (lo + hi) / 2, hi].map((t) => (<g key={t}><line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke={GRID} /><text x={pad.l - 4} y={y(t) + 3} textAnchor="end" fontSize="9" fill={MUTED}>{t.toFixed(0)}</text></g>))}
        <line x1={pad.l} x2={W - pad.r} y1={y(target)} y2={y(target)} stroke={REF} strokeWidth="2" strokeDasharray="5 4" />
        <text x={W - pad.r} y={y(target) - 4} textAnchor="end" fontSize="9" fontWeight="700" fill={INK}>{labels.target}</text>
        <text x={pad.l + 2} y={y(start) - 4} fontSize="9" fill={MUTED}>{labels.start}</text>
        {points.length > 1 && <path d={path} fill="none" stroke={SERIES} strokeWidth="2" strokeLinejoin="round" />}
        {points.map((p, k) => <circle key={k} cx={x(p.i)} cy={y(p.v)} r={hover === k ? 5 : 4} fill={SERIES} stroke="#fff" strokeWidth="2" />)}
        {h && <line x1={x(h.i)} x2={x(h.i)} y1={pad.t} y2={pad.t + ih} stroke={MUTED} strokeDasharray="2 3" />}
      </svg>
      {h && <div className="tip">{fmtDay(h.day, { weekday: 'short', day: 'numeric', month: 'short' })}: <b>{h.v} kg</b></div>}
    </div>
  );
}

export default function Dashboard({ race, uid, entry, logs, demoPriv }) {
  const t = useT();
  const g = entry?.goals || {};
  const livePriv = useDoc(g.hasWeightGoal && !demoPriv ? `races/${race.id}/private/${uid}` : null, !!g.hasWeightGoal && !demoPriv);
  const priv = demoPriv || livePriv;
  const end = minDay(today(), race.endDate);
  const mine = useMemo(() => Object.fromEntries((logs || []).filter((l) => l.uid === uid).map((l) => [l.day, l])), [logs, uid]);
  // The charts start at the race start, or earlier if there are warm-up check-ins / weigh-ins.
  const firstData = [...Object.keys(mine), ...Object.keys(priv?.weights || {})].sort()[0];
  const from = firstData && firstData < race.startDate ? firstData : race.startDate;
  const elapsed = Math.max(0, diffDays(from, end) + 1);
  const hasWarm = from < race.startDate;

  const daily = useMemo(() => Array.from({ length: elapsed }, (_, i) => {
    const day = addDays(from, i);
    return { day, pre: day < race.startDate, v: mine[day]?.meters || 0, label: fmtDay(day, { weekday: 'short', day: 'numeric', month: 'short' }) };
  }), [elapsed, mine, from, race.startDate]);

  // Weeks are counted from the start gun: W1, W2… and W-1, W-2… for warm-up weeks.
  const weeks = useMemo(() => {
    const out = [];
    if (!elapsed) return out;
    const k0 = Math.floor(diffDays(race.startDate, from) / 7), k1 = Math.floor(diffDays(race.startDate, end) / 7);
    for (let k = k0; k <= k1; k++) {
      const ws = addDays(race.startDate, k * 7);
      const days = Array.from({ length: 7 }, (_, j) => addDays(ws, j)).filter((d) => d >= from && d <= end).map((d) => mine[d]);
      out.push({
        n: k >= 0 ? k + 1 : k, pre: k < 0, complete: addDays(ws, 6) <= end,
        v: days.reduce((s, l) => s + (l?.pool || 0), 0),
        other: days.reduce((s, l) => s + (l?.other || 0), 0),
      });
    }
    return out;
  }, [elapsed, mine, from, end, race.startDate]);

  if (!entry) return <div className="card"><h2 className="card-h"><Icon name="lock" /> {t('d.t')}</h2><p className="muted">{t('d.enter')}</p></div>;
  if (!elapsed) return <div className="card"><h2 className="card-h"><Icon name="lock" /> {t('d.t')}</h2><p className="muted">{t('d.after')}</p></div>;
  const warmNote = hasWarm && <p className="small muted warm-note"><i className="lg-pre" /> {t('d.warm')}</p>;

  const weighins = priv?.weights ? Object.entries(priv.weights).sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([day, v]) => ({ day, v, i: Math.max(0, diffDays(from, day)) })) : [];
  const totalKm = daily.reduce((s, d) => s + d.v, 0) / 1000;
  const swimDays = daily.filter((d) => d.v > 0).length;
  const oName = otherName(g) || t('c.other');
  const weekData = weeks.map((w) => ({ ...w, label: t('d.week', { n: w.n }) }));

  return (
    <div className="card dash">
      <h2 className="card-h"><Icon name="lock" /> {t('d.t')}</h2>
      <p className="small muted">{t('d.only')}</p>

      {g.hasWeightGoal && (
        <section>
          <h3><Icon name="scale" size={18} /> {t('d.weight')}</h3>
          {priv === undefined ? <p className="muted small">{t('c.loading')}</p> : weighins.length === 0 ? <p className="muted small">{t('d.noW')}</p> : (<>
            <div className="dash-kpis">
              <div><b>{weighins[weighins.length - 1].v} kg</b><small>{t('d.latest')}</small></div>
              <div><b>{(weighins[weighins.length - 1].v - priv.weightStart).toFixed(1)} kg</b><small>{t('d.since')}</small></div>
              <div><b>{Math.abs(priv.weightTarget - weighins[weighins.length - 1].v).toFixed(1)} kg</b><small>{t('d.toT')}</small></div>
            </div>
            <WeightChart points={weighins} start={priv.weightStart} target={priv.weightTarget} labels={{ start: t('d.start', { w: priv.weightStart }), target: t('d.target', { w: priv.weightTarget }) }} />
          </>)}
        </section>
      )}

      <section>
        <h3><Icon name="ruler" size={18} /> {t('d.mDay')}</h3>
        <div className="dash-kpis">
          <div><b>{totalKm.toFixed(1)} km</b><small>{t('d.total')}</small></div>
          <div><b>{swimDays}</b><small>{t('d.swimDays')}</small></div>
          <div><b>{swimDays ? Math.round((totalKm * 1000) / swimDays) : 0} m</b><small>{t('d.avg')}</small></div>
        </div>
        {warmNote}
        <BarChart data={daily} refValue={g.metersPerSession} refLabel={t('d.goalM', { m: g.metersPerSession })} unit="m" fmtX={(d) => fmtDay(d.day, { day: 'numeric', month: 'numeric' })} />
      </section>

      <section>
        <h3><Icon name="swim" size={18} /> {t('d.poolWk')}</h3>
        <BarChart data={weekData} refValue={g.poolPerWeek} refLabel={t('d.goalWk', { n: g.poolPerWeek })} unit={t('d.sessions')} fmtX={(d) => `${t('d.w')}${d.n}`} height={150} />
        {warmNote}
      </section>

      {g.otherPerWeek > 0 && (
        <section>
          <h3><Icon name="other" size={18} /> {t('d.otherWk', { name: oName, n: g.otherPerWeek })}</h3>
          <div className="week-checks">
            {weeks.map((w) => {
              const state = w.other >= g.otherPerWeek ? 'ok' : w.complete ? 'ko' : 'open';
              return (<div key={w.n} className={`wk ${state} ${w.pre ? 'pre' : ''}`}><small>{t('d.w')}{w.n}</small><Icon name={state === 'ok' ? 'check' : state === 'ko' ? 'x' : 'clock'} size={16} /></div>);
            })}
          </div>
          <p className="small muted wk-legend"><Icon name="check" size={13} /> <Icon name="x" size={13} /> <Icon name="clock" size={13} /> {t('d.legend')}</p>
        </section>
      )}
    </div>
  );
}
