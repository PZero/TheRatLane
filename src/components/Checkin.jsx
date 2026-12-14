import { useEffect, useMemo, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { dayTs } from '../data';
import { addDays, diffDays, fmtDay, maxDay, minDay, today } from '../dates';
import { MAX_METERS_PER_DAY, otherName, scoreFor, weightProgress } from '../scoring';
import { useT } from '../i18n';
import { Stepper } from './Lobby';
import Icon from './Icon';

export default function Checkin({ race, uid, entry, logs }) {
  const t = useT();
  const t0 = today();
  // Before the start gun check-ins are a warm-up: saved and charted, but not scored.
  const days = [t0, addDays(t0, -1)].filter((d) => d <= race.endDate);
  const warm = t0 < race.startDate;
  const [day, setDay] = useState(days[0]);
  const mineAll = useMemo(() => (logs || []).filter((l) => l.uid === uid), [logs, uid]);
  const existing = mineAll.find((l) => l.day === day);
  const [pool, setPool] = useState(0);
  const [meters, setMeters] = useState('');
  const [other, setOther] = useState(0);
  const [weight, setWeight] = useState('');
  const [note, setNote] = useState('');
  const [priv, setPriv] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const hasW = entry?.goals?.hasWeightGoal;
  const privRef = doc(db, 'races', race.id, 'private', uid);

  useEffect(() => { if (hasW) getDoc(privRef).then((s) => setPriv(s.exists() ? s.data() : {})).catch(() => setPriv({})); }, [hasW, race.id, uid]); // eslint-disable-line
  useEffect(() => {
    setPool(existing?.pool || 0); setMeters(existing?.meters ? String(existing.meters) : ''); setOther(existing?.other || 0); setNote(existing?.note || '');
    setWeight(priv?.weights?.[day] ? String(priv.weights[day]) : ''); setMsg('');
  }, [day, existing?.id, priv]); // eslint-disable-line

  if (!entry) return <div className="card"><h2>{t('ci.t')}</h2><p>{t0 < race.startDate ? t('ci.enterFirst') : t('ci.notIn')}</p></div>;
  if (!days.length) return <div className="card"><h2>{t('ci.t')}</h2><p>{t('ci.over')}</p></div>;

  const me = scoreFor(race, entry, mineAll, t0);
  const lastWeigh = priv?.weights ? Object.keys(priv.weights).sort().pop() : null;
  const weighDue = hasW && (!lastWeigh || lastWeigh <= addDays(t0, -7));
  const hasOther = entry.goals?.otherPerWeek > 0;
  const idle = pool + (hasOther ? other : 0) === 0;

  const save = async () => {
    setSaving(true); setMsg('');
    try {
      const data = { uid, day, pool: +pool, meters: Math.min(MAX_METERS_PER_DAY, +meters || 0), other: hasOther ? +other : 0, note: note.trim().slice(0, 140), updatedAt: serverTimestamp() };
      if (+pool === 0) data.meters = 0;
      const w = parseFloat(weight);
      if (hasW && w > 25 && w < 300 && priv?.weightStart) {
        const weights = { ...(priv.weights || {}), [day]: w };
        await setDoc(privRef, { weights }, { merge: true });
        setPriv({ ...priv, weights });
        // Only the % leaves your phone.
        const latestDay = Object.keys(weights).sort().pop();
        data.weightPct = Math.round(weightProgress({ start: priv.weightStart, target: priv.weightTarget, current: weights[latestDay], startDate: race.startDate, day: maxDay(latestDay, day) }) * 1000) / 1000;
      }
      const ref = doc(db, 'races', race.id, 'logs', `${uid}_${day}`);
      if (existing) await updateDoc(ref, data);
      else await setDoc(ref, { ...data, dayAt: dayTs(day), createdAt: serverTimestamp() });
      const cheers = t('ci.cheers');
      setMsg(cheers[Math.floor(Math.random() * cheers.length)] + (warm ? '' : day === t0 ? t('ci.bonus') : ''));
    } catch (e) { setMsg(t('c.saveErr', { m: e.message })); } finally { setSaving(false); }
  };

  return (
    <>
      {warm ? (<>
        <div className="warm-banner"><Icon name="flame" size={18} /><div><b>{t('ci.warmT')}</b><p>{t('ci.warmX')}</p></div></div>
        <div className="stat-row two">
          <div className="stat"><b>{mineAll.filter((l) => l.day < race.startDate).length}</b><small>{t('ci.warmN')}</small></div>
          <div className="stat accent"><b>{diffDays(t0, race.startDate)}</b><small>{t('lo.days', { n: diffDays(t0, race.startDate) })}</small></div>
        </div>
      </>) : (
        <div className="stat-row">
          <div className="stat"><b>{me.streak}</b><small><Icon name="flame" size={13} /> {t('ci.streak')}</small></div>
          <div className="stat"><b>{me.totals.onTime}</b><small>{t('ci.onTime')}</small></div>
          <div className="stat accent"><b>{me.points.toFixed(1)}</b><small>{t('c.points')}</small></div>
        </div>
      )}
      <div className="card">
        <div className="seg">
          {days.map((d) => (
            <button key={d} className={d === day ? 'on' : ''} onClick={() => setDay(d)}>
              {d === t0 ? t('ci.today') : t('ci.yday')}{mineAll.some((l) => l.day === d) && <Icon name="check" size={14} />}<small>{fmtDay(d)}</small>
            </button>
          ))}
        </div>
        {day !== t0 && !warm && <p className="small warn">{t('ci.late')}</p>}
        <Stepper icon="swim" label={t('ci.pool')} value={pool} set={setPool} min={0} max={2} />
        {pool > 0 && (
          <label className="field"><span><Icon name="ruler" size={16} /> {t('ci.meters')}</span>
            <input type="number" inputMode="numeric" min="0" max={MAX_METERS_PER_DAY} step="50" value={meters} placeholder={String((entry.goals.metersPerSession || 0) * pool)} onChange={(e) => setMeters(e.target.value)} /></label>
        )}
        {hasOther && <Stepper icon="other" label={otherName(entry.goals) || t('c.other')} value={other} set={setOther} min={0} max={2} />}
        {hasW && (
          <div className="sub-box private">
            <label className="field"><span><Icon name="scale" size={16} /> {t('ci.weight')} · {weighDue ? <b>{t('ci.due')}</b> : t('ci.opt')}</span>
              <input type="number" inputMode="decimal" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder={lastWeigh ? t('ci.last', { w: priv.weights[lastWeigh] }) : 'kg'} /></label>
            <p className="small"><Icon name="lock" size={14} /> {t('ci.wPriv')}</p>
          </div>
        )}
        <label className="field"><span>{t('ci.note')}</span>
          <input value={note} maxLength={140} onChange={(e) => setNote(e.target.value)} placeholder={idle ? t('ci.restPh') : t('ci.howPh')} /></label>
        <button className="btn btn-primary" disabled={saving} onClick={save}>
          {saving ? t('c.saving') : existing ? t('ci.updBtn') : idle ? t('ci.restBtn') : t('ci.logBtn')}
        </button>
        {msg && <p className="note">{msg}</p>}
        {!warm && <p className="small muted">{t('ci.restHint')}</p>}
      </div>
      <History race={race} logs={mineAll} />
    </>
  );
}

function History({ race, logs }) {
  const t = useT();
  const end = minDay(today(), race.endDate);
  const sorted = [...logs].filter((l) => l.day <= end).sort((a, b) => (a.day < b.day ? 1 : -1)).slice(0, 14);
  if (!sorted.length) return null;
  return (
    <div className="card">
      <h2 className="card-h">{t('ci.hist')}</h2>
      <ul className="history">
        {sorted.map((l) => (
          <li key={l.id}><span>{fmtDay(l.day, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
            <span className="hist-what">
              {l.pool ? <><Icon name="swim" size={15} /> {l.pool}× {l.meters ? `· ${l.meters} m` : ''}</> : null}
              {l.other ? <><Icon name="other" size={15} /> {l.other}×</> : null}
              {!l.pool && !l.other ? <><Icon name="moon" size={15} /> {t('ci.rest')}</> : null}
            </span></li>
        ))}
      </ul>
    </div>
  );
}
