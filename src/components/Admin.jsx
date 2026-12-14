import { useEffect, useState } from 'react';
import { disablePush, enablePush, pushOnHere, pushSupport } from '../push';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { dayTs, endOfDayTs } from '../data';
import { addDays, addMonths, diffDays, fmtDay, lapsOf, MAX_RACE_DAYS, raceStatus, today } from '../dates';
import { useT } from '../i18n';
import Avatar from './Avatar';
import Icon from './Icon';

function PushCard() {
  const t = useT();
  const [state, setState] = useState('…');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const check = async () => { const s = await pushSupport(); setState(s === 'granted' && pushOnHere() ? 'on' : s); };
  useEffect(() => { check(); }, []);
  const act = async (fn) => { setBusy(true); setErr(''); try { await fn(); } catch (e) { setErr(e.message === 'denied' ? t('a.pushDenied') : String(e.message || e)); } setBusy(false); check(); };
  return (
    <details className="card fold">
      <summary className="card-h"><Icon name="bell" /> {t('a.pushT')}
        <span className={`fold-state ${state === 'on' ? 'ok' : ''}`}>{state === 'on' ? t('a.pushOnShort') : t('a.pushOffShort')}</span></summary>
      <p className="small">{t('a.pushX')}</p>
      {state === 'unsupported' && <p className="small warn">{t('a.pushNo')}</p>}
      {state === 'denied' && <p className="small warn">{t('a.pushDenied')}</p>}
      {state === 'on'
        ? <><p className="note"><Icon name="check" size={16} /> {t('a.pushOn')}</p>
            <button className="btn btn-ghost full" disabled={busy} onClick={() => act(disablePush)}>{t('a.pushOff')}</button></>
        : (state === 'default' || state === 'granted') && <button className="btn btn-primary" disabled={busy} onClick={() => act(enablePush)}><Icon name="bell" size={16} /> {t('a.pushEnable')}</button>}
      {err && <p className="error small">{err}</p>}
    </details>
  );
}

export default function Admin({ users, races }) {
  const t = useT();
  const list = users || [];
  const pending = list.filter((u) => u.status === 'pending');
  const others = list.filter((u) => u.status !== 'pending');
  const setStatus = (u, status) => updateDoc(doc(db, 'users', u.id), { status, reviewedAt: serverTimestamp() });

  return (
    <>
      <div className="card">
        <h2 className="card-h"><Icon name="clock" /> {t('a.queue')} <span className="pill">{pending.length}</span></h2>
        {pending.length === 0 && <p className="muted">{t('a.empty')}</p>}
        {pending.map((u) => (
          <div className="admin-row" key={u.id}>
            <div><b>{u.displayName || '—'}</b><div className="small muted">{u.email}</div></div>
            <div className="btns">
              <button className="btn btn-small btn-primary" onClick={() => setStatus(u, 'approved')}>{t('a.approve')}</button>
              <button className="btn btn-small btn-ghost" onClick={() => setStatus(u, 'rejected')}>{t('a.reject')}</button>
            </div>
          </div>
        ))}
      </div>

      <RaceForm />

      <div className="card">
        <h2 className="card-h"><Icon name="flag" /> {t('a.races')}</h2>
        {(races || []).map((r) => (
          <div className="admin-row" key={r.id}>
            <div><b>{r.name}</b><div className="small muted">{fmtDay(r.startDate)} → {fmtDay(r.endDate)} · {t(`st.${raceStatus(r)}`)}</div></div>
            <button className="btn btn-small btn-ghost" onClick={() => { if (confirm(t('a.delQ', { n: r.name }))) deleteDoc(doc(db, 'races', r.id)); }}>{t('a.del')}</button>
          </div>
        ))}
        {(!races || races.length === 0) && <p className="muted">{t('a.noRaces')}</p>}
      </div>

      <div className="card">
        <h2 className="card-h"><Icon name="user" /> {t('a.all')} <span className="pill">{others.length}</span></h2>
        {others.map((u) => (
          <div className="admin-row" key={u.id}>
            <div className="who-row">{u.avatarId ? <Avatar id={u.avatarId} size={36} /> : <span className="avatar-empty"><Icon name="user" size={18} /></span>}
              <div><b>{u.nickname || u.displayName}</b><div className="small muted">{u.email} · {t(`st.${u.status}`)}</div></div></div>
            {u.status === 'approved'
              ? <button className="btn btn-small btn-ghost" onClick={() => confirm(t('a.revokeQ', { e: u.email })) && setStatus(u, 'rejected')}>{t('a.revoke')}</button>
              : <div className="btns">
                  {u.status === 'rejected' && <button className="btn btn-small btn-ghost" onClick={() => confirm(t('a.forgetQ', { e: u.email })) && deleteDoc(doc(db, 'users', u.id))}>{t('a.forget')}</button>}
                  <button className="btn btn-small btn-primary" onClick={() => setStatus(u, 'approved')}>{t('a.approve')}</button>
                </div>}
          </div>
        ))}
      </div>
      <div className="card">
        <h2 className="card-h"><Icon name="eye" /> {t('a.prevT')}</h2>
        <p className="small">{t('a.prevX')}</p>
        <a className="btn btn-ghost full" href="/?demo"><Icon name="play" size={16} /> {t('a.prevGo')}</a>
      </div>
      <PushCard />
    </>
  );
}

function RaceForm() {
  const t = useT();
  const [name, setName] = useState('');
  const [start, setStart] = useState(addDays(today(), 7));
  const [end, setEnd] = useState(addDays(addMonths(addDays(today(), 7), 3), -1));
  const [msg, setMsg] = useState('');
  const len = diffDays(start, end) + 1;
  const ok = name.trim() && start >= today() && len >= 7 && len <= MAX_RACE_DAYS;
  const create = async () => {
    await addDoc(collection(db, 'races'), {
      name: name.trim(), startDate: start, endDate: end,
      startAt: dayTs(start), endAt: endOfDayTs(end), createdAt: serverTimestamp(),
    });
    setName(''); setMsg(t('a.created'));
  };
  return (
    <div className="card">
      <h2 className="card-h"><Icon name="plus" /> {t('a.new')}</h2>
      <label className="field"><span>{t('a.name')}</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('a.namePh')} /></label>
      <div className="row2">
        <label className="field"><span>{t('a.start')}</span><input type="date" value={start} min={today()} onChange={(e) => setStart(e.target.value)} /></label>
        <label className="field"><span>{t('a.finish')}</span><input type="date" value={end} min={start} onChange={(e) => setEnd(e.target.value)} /></label>
      </div>
      <p className={`small ${len > MAX_RACE_DAYS || len < 7 ? 'warn' : 'muted'}`}>{t('a.len', { days: len, laps: len >= 1 && end >= start ? lapsOf({ startDate: start, endDate: end }).length : 0, max: MAX_RACE_DAYS })}</p>
      <div className="btns-row">{[3, 4, 6].map((m) => <button key={m} type="button" className="btn btn-small btn-ghost" onClick={() => setEnd(addDays(addMonths(start, m), -1))}>{t('a.months', { n: m })}</button>)}</div>
      <button className="btn btn-primary" disabled={!ok} onClick={create}>{t('a.create')}</button>
      {msg && <p className="note">{msg}</p>}
    </div>
  );
}
