import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { isAdminUser, logOut, useCollection, useRaces, useSession } from './data';
import { fmtDay, raceStatus, today } from './dates';
import { LangSwitch, useT } from './i18n';
import Landing from './components/Landing';
import Logo from './components/Logo';
import Avatar from './components/Avatar';
import Icon from './components/Icon';
import { Onboarding, ProfileEditor, Waiting } from './components/Gate';
import Lobby, { GoalsForm } from './components/Lobby';
import Checkin from './components/Checkin';
import Track from './components/Track';
import Admin from './components/Admin';
import Dashboard from './components/Dashboard';
import { useInstall } from './components/InstallPrompt';
import { refreshPush } from './push';

// Admin-only preview of a race in progress, with fake data (loaded only when opened).
const Demo = lazy(() => import('./Demo'));

export default function App() {
  const { loading, user, profile } = useSession();
  if (loading) return <div className="center-screen"><Logo big /><div className="loader" /></div>;
  if (!user) return <Landing />;
  const admin = isAdminUser(user);
  if (!profile || (profile.status !== 'approved' && !admin)) return <Waiting profile={profile || { email: user.email, status: 'pending' }} />;
  if (!profile.avatarId || !profile.nickname) return <Onboarding profile={profile} />;
  if (admin && new URLSearchParams(location.search).has('demo')) return <Suspense fallback={<div className="loader" />}><Demo /></Suspense>;
  return <Main profile={profile} admin={admin} uid={user.uid} />;
}

function pickRace(races) {
  if (!races?.length) return null;
  const live = races.filter((r) => raceStatus(r) !== 'finished');
  return live.length ? live[live.length - 1] : races[0]; // soonest upcoming/running, else latest finished
}

function Main({ profile, admin, uid }) {
  const t = useT();
  const races = useRaces(true);
  const users = useCollection('users', true);
  const [raceId, setRaceId] = useState(null);
  const race = useMemo(() => (races || []).find((r) => r.id === raceId) || pickRace(races), [races, raceId]);
  const entries = useCollection(race ? `races/${race.id}/entries` : null, !!race);
  const logs = useCollection(race ? `races/${race.id}/logs` : null, !!race);
  const status = raceStatus(race);
  const myEntry = (entries || []).find((e) => e.uid === uid);
  // Opening page, decided once data has loaded: goals still to set → the goals page (Blocks);
  // ready in the starting blocks → straight to today's check-in.
  const [tab, setTab] = useState(() => (admin && new URLSearchParams(location.search).get('tab') === 'admin' ? 'admin' : null));
  useEffect(() => { if (admin) refreshPush(); }, [admin]);
  const loaded = races !== null && (!race || entries !== null);
  useEffect(() => {
    if (tab || !loaded) return;
    setTab(myEntry?.ready && status !== 'finished' ? 'checkin' : 'race');
  }, [tab, loaded, myEntry, status]);
  const pendingCount = (users || []).filter((u) => u.status === 'pending').length;

  // Before the start, once you're ready on the blocks, the Blocks page leaves the tab bar
  // (it's reachable from Me). From the start gun the same tab comes back as the Pool.
  const blocksInMe = status === 'lobby' && !!myEntry?.ready;
  const tabs = [
    ...(blocksInMe ? [] : [{ id: 'race', icon: status === 'lobby' ? 'flag' : 'waves', label: status === 'lobby' ? t('app.blocks') : t('app.pool') }]),
    ...(race ? [{ id: 'checkin', icon: 'plus', label: t('app.checkin') }, { id: 'stats', icon: 'chart', label: t('app.stats') }] : []),
    { id: 'me', icon: 'user', label: t('app.me') },
    ...(admin ? [{ id: 'admin', icon: 'shield', label: t('app.admin'), badge: pendingCount }] : []),
  ];
  const current = tabs.some((x) => x.id === tab) || tab === 'race' ? tab : tabs[0].id;

  let body;
  if (!loaded || !tab) body = <div className="loader" />;
  else if (current === 'admin') body = <Admin users={users} races={races} />;
  else if (current === 'me') body = <Me profile={profile} races={races} race={race} setRaceId={setRaceId} onBlocks={blocksInMe ? () => setTab('race') : null} />;
  else if (!race) body = <div className="card center"><div className="big-ico"><Icon name="waves" size={40} /></div><h2>{t('app.noRaceT')}</h2><p>{t('app.noRaceX')}</p></div>;
  else if (current === 'checkin') body = <Checkin race={race} uid={uid} entry={myEntry} logs={logs} />;
  else if (current === 'stats') body = <><Dashboard race={race} uid={uid} entry={myEntry} logs={logs} />{status !== 'lobby' && <GoalsForm race={race} uid={uid} entry={myEntry} locked />}</>;
  else if (status === 'lobby') body = <Lobby race={race} uid={uid} users={users} entries={entries} />;
  else body = <Track race={race} uid={uid} users={users} entries={entries} logs={logs} />;

  return (
    <div className="page with-tabs">
      <div className="topbar">
        <Logo />
        <button className="me-chip" onClick={() => setTab('me')} aria-label={t('app.me')}><Avatar id={profile.avatarId} size={34} /></button>
      </div>
      {status === 'running' && myEntry && current === 'race' && !(logs || []).some((l) => l.uid === uid && l.day === today()) && (
        <button className="nudge" onClick={() => setTab('checkin')}><Icon name="plus" size={18} /> {t('app.nudge')}</button>
      )}
      {body}
      <nav className="tabs">
        {tabs.map((x) => (
          <button key={x.id} className={current === x.id || (x.id === 'me' && blocksInMe && current === 'race') ? 'on' : ''} onClick={() => setTab(x.id)}>
            <span className="tab-icon"><Icon name={x.icon} size={22} />{x.badge ? <i className="badge">{x.badge}</i> : null}</span>{x.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Me({ profile, races, race, setRaceId, onBlocks }) {
  const t = useT();
  const install = useInstall();
  const [editing, setEditing] = useState(false);
  return (
    <>
      {editing ? <ProfileEditor profile={profile} change onDone={() => setEditing(false)} /> : (
        <div className="card me-card">
          <Avatar id={profile.avatarId} size={88} />
          <h2>{profile.nickname}</h2>
          <p className="small muted">{profile.email}</p>
          <button className="btn btn-ghost" onClick={() => setEditing(true)}>{t('app.changeRat')}</button>
        </div>
      )}
      {onBlocks && (
        <div className="card">
          <h2 className="card-h"><Icon name="flag" /> {t('app.blocksT')}</h2>
          <p className="small">{t('app.blocksX')}</p>
          <button className="btn btn-ghost full" onClick={onBlocks}><Icon name="target" size={16} /> {t('app.blocksGo')}</button>
        </div>
      )}
      <div className="card row-between">
        <h2 className="card-h"><Icon name="globe" /> {t('app.lang')}</h2>
        <LangSwitch />
      </div>
      {races?.length > 1 && (
        <div className="card">
          <h2 className="card-h"><Icon name="flag" /> {t('app.races')}</h2>
          {races.map((r) => (
            <button key={r.id} className={`race-pick ${race?.id === r.id ? 'on' : ''}`} onClick={() => setRaceId(r.id)}>
              <b>{r.name}</b><span className="small">{fmtDay(r.startDate)} → {fmtDay(r.endDate)} · {t(`st.${raceStatus(r)}`)}</span>
            </button>
          ))}
        </div>
      )}
      {!install.standalone && (
        <div className="card">
          <h2 className="card-h"><Icon name="phone" /> {t('app.installT')}</h2>
          <p className="small">{t('in.why')}</p>
          <button className="btn btn-ghost full" onClick={install.open}>{t('in.show')}</button>
        </div>
      )}
      <button className="btn btn-ghost full" onClick={logOut}>{t('c.signOut')}</button>
    </>
  );
}
