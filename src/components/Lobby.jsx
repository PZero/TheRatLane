import { useEffect, useState } from 'react';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { diffDays, fmtDay, lapsOf, raceLength, raceStatus, today } from '../dates';
import { otherName, targets } from '../scoring';
import { useT } from '../i18n';
import Avatar from './Avatar';
import Icon from './Icon';

function Countdown({ race }) {
  const t = useT();
  const days = diffDays(today(), race.startDate);
  return (
    <div className="countdown">
      <div className="cd-num">{days}</div>
      <div className="cd-label">{t('lo.days', { n: days })}</div>
      <div className="small">{fmtDay(race.startDate, { weekday: 'short', day: 'numeric', month: 'long' })} → {fmtDay(race.endDate, { day: 'numeric', month: 'long' })} · {t('lo.span', { days: raceLength(race), laps: lapsOf(race).length })}</div>
    </div>
  );
}

export function GoalsForm({ race, uid, entry, locked }) {
  const t = useT();
  const g = entry?.goals || {};
  const [pool, setPool] = useState(g.poolPerWeek ?? 3);
  const [meters, setMeters] = useState(g.metersPerSession ?? 2000);
  const [oOn, setOOn] = useState(!!g.otherPerWeek);
  const [oName, setOName] = useState(g.otherName || '');
  const [oPer, setOPer] = useState(g.otherPerWeek || 2);
  const other = oOn ? oPer : 0;
  const [wOn, setWOn] = useState(g.hasWeightGoal ?? false);
  const [wStart, setWStart] = useState('');
  const [wTarget, setWTarget] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const privPath = `races/${race.id}/private/${uid}`;

  useEffect(() => {
    getDoc(doc(db, ...privPath.split('/'))).then((s) => {
      if (s.exists()) { setWStart(s.data().weightStart ?? ''); setWTarget(s.data().weightTarget ?? ''); }
    }).catch(() => {});
  }, [privPath]);

  const ws = parseFloat(wStart), wt = parseFloat(wTarget);
  const weightOk = !wOn || (ws > 25 && ws < 300 && wt > 25 && wt < 300 && ws !== wt);
  const otherOk = !oOn || (oName.trim().length >= 2 && oPer >= 1 && oPer <= 14);
  const valid = pool >= 0 && pool <= 14 && meters >= 0 && meters <= 10000 && (pool > 0 || other > 0 || wOn) && weightOk && otherOk;
  const tg = targets(race, { poolPerWeek: pool, otherPerWeek: other, metersPerSession: meters, hasWeightGoal: wOn });

  const save = async () => {
    setSaving(true); setMsg('');
    try {
      if (wOn) await setDoc(doc(db, ...privPath.split('/')), { weightStart: ws, weightTarget: wt, updatedAt: serverTimestamp() }, { merge: true });
      await setDoc(doc(db, 'races', race.id, 'entries', uid), {
        uid, ready: true,
        goals: { poolPerWeek: +pool, metersPerSession: +meters, otherPerWeek: +other, otherName: oOn ? oName.trim().slice(0, 24) : '', hasWeightGoal: wOn },
        joinedAt: entry?.joinedAt || serverTimestamp(), updatedAt: serverTimestamp(),
      });
      setMsg(t('lo.saved'));
    } catch (e) { setMsg(t('c.saveErr', { m: e.message })); } finally { setSaving(false); }
  };
  const withdraw = async () => {
    if (!confirm(t('lo.withdrawQ'))) return;
    await deleteDoc(doc(db, 'races', race.id, 'entries', uid));
  };

  if (locked) {
    return (
      <div className="card">
        <h2 className="card-h"><Icon name="target" /> {t('lo.mine')}</h2>
        {entry ? (
          <ul className="goal-list">
            <li><Icon name="swim" size={18} /> {t('lo.lPool', { n: g.poolPerWeek, t: tg.pool })}</li>
            <li><Icon name="ruler" size={18} /> {t('lo.lM', { m: g.metersPerSession, km: (tg.meters / 1000).toFixed(1) })}</li>
            {g.otherPerWeek > 0 && <li><Icon name="other" size={18} /> {t('lo.lO', { name: otherName(g) || t('c.other'), n: g.otherPerWeek, t: tg.other })}</li>}
            <li><Icon name="scale" size={18} /> {t('lo.lW', { on: g.hasWeightGoal })}</li>
          </ul>
        ) : <p>{t('lo.notIn')}</p>}
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="card-h"><Icon name="target" /> {entry ? t('lo.mine') : t('lo.enter')}</h2>
      <p className="small muted">{t('lo.lockNote')}</p>
      <Stepper icon="swim" label={t('lo.poolWk')} value={pool} set={setPool} min={0} max={14} />
      <label className="field"><span><Icon name="ruler" size={16} /> {t('lo.mSess')}</span>
        <input type="number" inputMode="numeric" min="0" max="10000" step="100" value={meters} onChange={(e) => setMeters(Math.max(0, +e.target.value))} /></label>
      <label className="toggle"><input type="checkbox" checked={oOn} onChange={(e) => setOOn(e.target.checked)} /> <span><Icon name="other" size={16} /> {t('lo.addOther')}</span></label>
      {oOn && (
        <div className="sub-box">
          <label className="field"><span>{t('lo.otherWhat')}</span>
            <input value={oName} maxLength={24} onChange={(e) => setOName(e.target.value)} placeholder={t('lo.otherPh')} /></label>
          <Stepper label={t('lo.perWk')} value={oPer} set={setOPer} min={1} max={14} />
        </div>
      )}
      <label className="toggle"><input type="checkbox" checked={wOn} onChange={(e) => setWOn(e.target.checked)} /> <span><Icon name="scale" size={16} /> {t('lo.wGoal')}</span></label>
      {wOn && (
        <div className="sub-box private">
          <div className="row2">
            <label className="field"><span>{t('lo.wStart')}</span><input type="number" inputMode="decimal" step="0.1" value={wStart} onChange={(e) => setWStart(e.target.value)} /></label>
            <label className="field"><span>{t('lo.wTarget')}</span><input type="number" inputMode="decimal" step="0.1" value={wTarget} onChange={(e) => setWTarget(e.target.value)} /></label>
          </div>
          <p className="small"><Icon name="lock" size={14} /> {t('lo.wPriv')}</p>
        </div>
      )}
      <div className="summary">{t('lo.summary', { days: raceLength(race), pool: tg.pool, km: (tg.meters / 1000).toFixed(1), other: tg.other, oname: oName.trim() || t('c.other') })}</div>
      <button className="btn btn-primary" disabled={!valid || saving} onClick={save}>{saving ? t('c.saving') : entry ? t('lo.upd') : t('lo.ready')}</button>
      {entry && <button className="btn btn-link" onClick={withdraw}>{t('lo.withdraw')}</button>}
      {msg && <p className="note">{msg}</p>}
    </div>
  );
}

export function Stepper({ label, icon, value, set, min = 0, max = 9 }) {
  return (
    <div className="stepper">
      <span>{icon && <Icon name={icon} size={16} />} {label}</span>
      <div>
        <button type="button" onClick={() => set(Math.max(min, value - 1))} aria-label="−">−</button>
        <b>{value}</b>
        <button type="button" onClick={() => set(Math.min(max, value + 1))} aria-label="+">+</button>
      </div>
    </div>
  );
}

export function Participants({ race, users, entries }) {
  const t = useT();
  const approved = (users || []).filter((u) => u.status === 'approved' && u.avatarId);
  const byUid = Object.fromEntries((entries || []).map((e) => [e.uid, e]));
  const ready = approved.filter((u) => byUid[u.id]?.ready);
  const notYet = approved.filter((u) => !byUid[u.id]);
  const status = raceStatus(race);
  return (
    <div className="card">
      <h2 className="card-h"><Icon name="flag" /> {t('lo.blocks')} <span className="pill">{ready.length}</span></h2>
      {ready.length === 0 && <p className="muted">{t('lo.nobody')}</p>}
      <div className="blocks">
        {ready.map((u, i) => (
          <div className="block" key={u.id}><div className="block-num">{i + 1}</div><Avatar id={u.avatarId} size={46} /><span>{u.nickname}</span><span className="ready"><Icon name="check" size={12} /> {t('lo.isReady')}</span></div>
        ))}
      </div>
      {status === 'lobby' && notYet.length > 0 && (<>
        <h3 className="muted">{t('lo.drying')}</h3>
        <div className="blocks dim">{notYet.map((u) => (<div className="block" key={u.id}><Avatar id={u.avatarId} size={38} /><span>{u.nickname}</span><span className="small">{t('lo.notEntered')}</span></div>))}</div>
      </>)}
    </div>
  );
}

export default function Lobby({ race, uid, users, entries }) {
  const mine = (entries || []).find((e) => e.uid === uid);
  return (
    <>
      <div className="card race-head"><h1>{race.name}</h1><Countdown race={race} /></div>
      <GoalsForm race={race} uid={uid} entry={mine} key={mine ? 'e' : 'n'} />
      <Participants race={race} users={users} entries={entries} />
    </>
  );
}
