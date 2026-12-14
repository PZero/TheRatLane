import { useState } from 'react';
import Avatar, { AVATARS } from './Avatar';
import Icon from './Icon';
import Logo from './Logo';
import { signIn } from '../data';
import { LangSwitch, useT } from '../i18n';
import { CONSISTENCY_MAX, MAX_KG_PER_WEEK, MAX_METERS_PER_DAY, MAX_POINTS, STREAK_MAX, WEIGHTS } from '../scoring';

const STEP_ICONS = ['user', 'target', 'flag', 'eye', 'calendar', 'trophy'];
const ROWS = [['swim', WEIGHTS.pool], ['ruler', WEIGHTS.meters], ['other', WEIGHTS.other], ['scale', WEIGHTS.weight], ['calendar', `+${CONSISTENCY_MAX}`], ['flame', `+${STREAK_MAX}`]];

function GoogleG() {
  return (<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>);
}

export default function Landing() {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async () => {
    setBusy(true); setErr('');
    try { await signIn(); } catch (e) { setErr(e?.message || 'Sign-in failed'); } finally { setBusy(false); }
  };
  const cta = (<button className="btn btn-google" onClick={go} disabled={busy}><GoogleG />{busy ? t('l.busy') : t('l.cta')}</button>);

  return (
    <div className="landing">
      <header className="hero">
        <div className="hero-top"><Logo light /><LangSwitch className="on-dark" /></div>
        <div className="hero-body">
          <p className="kicker">{t('l.kicker')}</p>
          <h1 className="hero-h1">{t('l.h1')}</h1>
          <p className="lead">{t('l.lead')}</p>
          {cta}
          {err && <p className="error">{err}</p>}
          <p className="invite"><Icon name="lock" size={14} /> {t('l.invite')}</p>
        </div>
        <div className="hero-lanes" aria-hidden="true">
          {AVATARS.slice(0, 4).map((a, i) => (
            <div className="hero-lane" key={a.id}><span className="hero-no">{i + 1}</span>
              <div className="hero-swimmer" style={{ '--d': `${i * 0.7}s`, '--x': `${[72, 54, 63, 41][i]}%` }}><Avatar id={a.id} size={34} /></div></div>
          ))}
        </div>
      </header>

      <main className="land-main">
        <section className="sec">
          <h2 className="sec-h">{t('l.how')}</h2>
          <ol className="steps">
            {t('l.steps').map(([title, text], i) => (
              <li key={title}><span className="step-no">{String(i + 1).padStart(2, '0')}</span>
                <div><h3><Icon name={STEP_ICONS[i]} size={18} /> {title}</h3><p>{text}</p></div></li>
            ))}
          </ol>
        </section>

        <section className="sec">
          <h2 className="sec-h">{t('l.scoring')}</h2>
          <p>{t('l.scoringIntro', { max: MAX_POINTS })}</p>
          <div className="score-table">
            {t('l.rows').map((label, i) => (
              <div key={label} className={i >= 4 ? 'bonus' : ''}><span><Icon name={ROWS[i][0]} size={18} /> {label}</span><b>{ROWS[i][1]}</b></div>
            ))}
          </div>
          <ul className="ticks">{t('l.ticks', { kg: MAX_KG_PER_WEEK, km: MAX_METERS_PER_DAY / 1000 }).map((x, i) => <li key={i}>{x}</li>)}</ul>
        </section>

        <section className="sec">
          <h2 className="sec-h">{t('l.privacy')}</h2>
          <div className="privacy-grid">
            <div className="pv"><h3><Icon name="eye" size={18} /> {t('l.pubT')}</h3><ul>{t('l.pub').map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            <div className="pv pv-private"><h3><Icon name="eyeOff" size={18} /> {t('l.privT')}</h3><ul>{t('l.priv').map((x, i) => <li key={i}>{x}</li>)}</ul></div>
          </div>
          <ul className="ticks">{t('l.privTicks').map((x, i) => <li key={i}>{x}</li>)}</ul>
        </section>

        <section className="sec">
          <h2 className="sec-h">{t('l.faqH')}</h2>
          {t('l.faq').map(([q, a]) => (<details key={q}><summary>{q}</summary><p>{a}</p></details>))}
        </section>

        <section className="final">
          <div className="avatar-parade">{AVATARS.map((a) => <Avatar key={a.id} id={a.id} size={38} />)}</div>
          <h2>{t('l.final')}</h2>
          {cta}
        </section>
      </main>
      <footer className="foot">{t('l.foot')}</footer>
    </div>
  );
}
