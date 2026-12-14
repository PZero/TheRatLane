// Suggests (never forces) installing the app on the home screen when it is opened in a browser.
import { createContext, useContext, useEffect, useState } from 'react';
import { useT } from '../i18n';
import Icon from './Icon';

const KEY = 'installDismissedAt';
const SNOOZE_DAYS = 5;

export const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

function platform() {
  const ua = navigator.userAgent || '';
  const iOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (iOS) return { os: 'ios', inApp: /FBAN|FBAV|Instagram|Line\/|WhatsApp|GSA\//i.test(ua) || !/Safari/i.test(ua), chrome: /CriOS/i.test(ua) };
  if (/Android/i.test(ua)) return { os: 'android', inApp: /FBAN|FBAV|Instagram|Line\/|; wv\)/i.test(ua) };
  return { os: 'desktop', inApp: false };
}

// The browser's own install prompt (Chrome/Edge on Android & desktop), captured once.
let deferred = null;
const listeners = new Set();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; listeners.forEach((f) => f()); });
  window.addEventListener('appinstalled', () => { deferred = null; listeners.forEach((f) => f()); });
}

const Ctx = createContext({ open: () => {} });
export const useInstall = () => useContext(Ctx);

export function InstallProvider({ children }) {
  const [show, setShow] = useState(false);
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    listeners.add(f);
    if (isStandalone()) return () => listeners.delete(f);
    const last = +localStorage.getItem(KEY) || 0;
    const snoozed = Date.now() - last < SNOOZE_DAYS * 864e5;
    const p = platform();
    const worthIt = p.os !== 'desktop' || deferred;
    const id = setTimeout(() => { if (!snoozed && (worthIt || deferred)) setShow(true); }, 3500);
    return () => { clearTimeout(id); listeners.delete(f); };
  }, []);
  const close = () => { localStorage.setItem(KEY, String(Date.now())); setShow(false); };
  return (
    <Ctx.Provider value={{ open: () => setShow(true), standalone: isStandalone() }}>
      {children}
      {show && !isStandalone() && <InstallSheet onClose={close} />}
    </Ctx.Provider>
  );
}

function InstallSheet({ onClose }) {
  const t = useT();
  const p = platform();
  const install = async () => {
    if (!deferred) return;
    deferred.prompt();
    const { outcome } = await deferred.userChoice.catch(() => ({}));
    deferred = null;
    if (outcome === 'accepted') onClose();
  };
  let steps;
  if (p.os === 'ios') {
    steps = [
      ...(p.inApp ? [t('in.iosInApp')] : []),
      t('in.ios1'), t('in.ios2'), t('in.ios3'),
    ];
  } else if (p.os === 'android') {
    steps = [...(p.inApp ? [t('in.andInApp')] : []), t('in.and1'), t('in.and2')];
  } else {
    steps = [t('in.desk')];
  }
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grab" />
        <div className="sheet-head">
          <img src="/pwa-192x192.png" alt="" width="52" height="52" />
          <div><h2 id="install-title">{t('in.title')}</h2><p className="small muted">{t('in.why')}</p></div>
        </div>
        {deferred ? (
          <button className="btn btn-primary" onClick={install}><Icon name="phone" size={18} /> {t('in.now')}</button>
        ) : (
          <ol className="sheet-steps">{steps.map((s, i) => <li key={i}><span>{i + 1}</span><div>{s}</div></li>)}</ol>
        )}
        <button className="btn btn-link" onClick={onClose}>{t('in.later')}</button>
      </div>
    </div>
  );
}

