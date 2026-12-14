import { useState } from 'react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { logOut } from '../data';
import { LangSwitch, useT } from '../i18n';
import Avatar, { AVATARS } from './Avatar';
import Icon from './Icon';
import Logo from './Logo';

export function Waiting({ profile }) {
  const t = useT();
  const rejected = profile?.status === 'rejected';
  return (
    <div className="center-screen">
      <div className="topbar wide"><Logo /><LangSwitch /></div>
      <div className="card narrow">
        <div className="big-ico"><Icon name={rejected ? 'x' : 'clock'} size={40} /></div>
        <h2>{rejected ? t('g.rejT') : t('g.waitT')}</h2>
        <p>{rejected ? t('g.rejX') : t('g.waitX')}</p>
        <p className="small muted">{t('g.as', { e: profile?.email })}</p>
        <button className="btn btn-ghost" onClick={logOut}>{t('c.signOut')}</button>
      </div>
    </div>
  );
}

export function ProfileEditor({ profile, onDone, change }) {
  const t = useT();
  const [nickname, setNickname] = useState(profile?.nickname || (profile?.displayName || '').split(' ')[0] || '');
  const [avatarId, setAvatarId] = useState(profile?.avatarId || '');
  const [saving, setSaving] = useState(false);
  const ok = nickname.trim().length >= 2 && avatarId;
  const save = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', profile.id), { nickname: nickname.trim().slice(0, 20), avatarId, updatedAt: serverTimestamp() });
      onDone?.();
    } finally { setSaving(false); }
  };
  return (
    <div className="card">
      <h2>{change ? t('g.change') : t('g.pick')}</h2>
      <label className="field"><span>{t('g.nick')}</span>
        <input value={nickname} maxLength={20} onChange={(e) => setNickname(e.target.value)} placeholder={t('g.nickPh')} /></label>
      <div className="avatar-grid">
        {AVATARS.map((a) => (
          <button key={a.id} type="button" className={`avatar-pick ${avatarId === a.id ? 'on' : ''}`} onClick={() => setAvatarId(a.id)}>
            <Avatar id={a.id} size={60} /><span>{a.name}</span>
          </button>
        ))}
      </div>
      <button className="btn btn-primary sticky-btn" disabled={!ok || saving} onClick={save}>{saving ? t('c.saving') : t('g.mine')}</button>
    </div>
  );
}

export function Onboarding({ profile }) {
  const t = useT();
  return (
    <div className="page">
      <div className="topbar"><Logo /><LangSwitch /></div>
      <p className="intro">{t('g.welcome', { n: profile.displayName?.split(' ')[0] || 'rat' })}</p>
      <ProfileEditor profile={profile} />
    </div>
  );
}
