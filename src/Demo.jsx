// Preview with fake data: ?demo, ?demo=stats, ?demo=warm, ?demo=lobby.
// Open to anyone in development; in production only the admin can open it (see App.jsx).
import { useState } from 'react';
import { addDays, today } from './dates';
import { useT } from './i18n';
import Icon from './components/Icon';
import { AVATARS } from './components/Avatar';
import Track from './components/Track';
import { Participants } from './components/Lobby';
import Logo from './components/Logo';
import Dashboard from './components/Dashboard';
import Checkin from './components/Checkin';

const names = ['Turbo', 'Bea', 'Gigi', 'Marco', 'Lulu', 'Zed', 'Pippo'];
const MODES = [['', 'waves', 'app.pool'], ['stats', 'chart', 'app.stats'], ['warm', 'flame', 'ci.warmT'], ['lobby', 'flag', 'app.blocks']];

export default function Demo() {
  const t = useT();
  const [mode, setModeState] = useState(new URLSearchParams(location.search).get('demo') || '');
  const setMode = (m) => { setModeState(m); history.replaceState(null, '', m ? `?demo=${m}` : '?demo'); scrollTo(0, 0); };
  const warm = mode === 'warm';
  const lobby = mode === 'lobby' || warm;
  const start = lobby ? addDays(today(), 5) : addDays(today(), -50);
  const race = { id: 'demo', name: 'Winter Splash 2027', startDate: start, endDate: addDays(start, 120) };
  const users = names.map((n, i) => ({ id: 'u' + i, nickname: n, avatarId: AVATARS[i * 3 % 20].id, status: 'approved' }));
  const entries = users.slice(0, lobby ? 4 : 7).map((u, i) => ({ uid: u.id, ready: true, goals: { poolPerWeek: 3 + (i % 2), metersPerSession: 1500 + i * 300, otherPerWeek: i % 3 === 2 ? 0 : 2, otherName: i % 2 ? 'Running' : 'Gym', hasWeightGoal: i % 2 === 0 } }));
  const logs = [];
  if (!lobby) entries.forEach((e, i) => {
    const diligence = 0.95 - i * 0.1;
    for (let d = 0; d <= 50; d++) {
      const day = addDays(start, d);
      if (((d * 7 + i * 13) % 100) / 100 > diligence) continue;
      const late = (d + i) % 9 === 0;
      const created = new Date(addDays(day, late ? 1 : 0) + 'T20:00:00');
      logs.push({ id: e.uid + day, uid: e.uid, day, pool: d % 2 ? 1 : 0, meters: d % 2 ? e.goals.metersPerSession : 0, other: d % 3 === 0 && i % 3 !== 2 ? 1 : 0, weightPct: e.goals.hasWeightGoal ? Math.min(1, d / 60) : undefined, createdAt: { toDate: () => created } });
    }
  });
  if (warm) for (let d = -12; d < 0; d++) {
    const day = addDays(today(), d);
    if (d % 4 === 0) continue;
    logs.push({ id: 'u0' + day, uid: 'u0', day, pool: d % 2 ? 1 : 0, meters: d % 2 ? 1400 + (d % 3) * 200 : 0, other: d % 3 === 0 ? 1 : 0, createdAt: { toDate: () => new Date(day + 'T20:00:00') } });
  }
  return (
    <div className="page">
      <div className="topbar"><Logo /><a className="btn btn-small btn-ghost" href="/"><Icon name="x" size={14} /> {t('a.prevExit')}</a></div>
      <p className="preview-note"><Icon name="eye" size={14} /> {t('a.prevNote')}</p>
      <div className="seg preview-seg">{MODES.map(([m, ic, k]) => (
        <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}><Icon name={ic} size={15} /> {t(k)}</button>
      ))}</div>
      {warm ? <><Checkin race={race} uid="u0" entry={entries[0]} logs={logs} /><Dashboard race={race} uid="u0" entry={entries[0]} logs={logs} demoPriv={{ weightStart: 84, weightTarget: 78, weights: { [addDays(today(), -10)]: 84.2, [addDays(today(), -3)]: 83.6 } }} /></> : mode === 'stats' ? <Dashboard race={race} uid="u0" entry={entries[0]} logs={logs} demoPriv={{ weightStart: 84, weightTarget: 78, weights: Object.fromEntries([0, 7, 14, 21, 28, 35, 42, 49].map((d, k) => [addDays(start, d), +(84 - k * 0.6 + (k % 2) * 0.3).toFixed(1)])) }} /> : lobby ? <Participants race={race} users={users} entries={entries} /> : <Track race={race} uid="u0" users={users} entries={entries} logs={logs} />}
    </div>
  );
}
