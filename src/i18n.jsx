import { createContext, useCallback, useContext, useState } from 'react';
import { setDateLocale } from './dates';
import { AddIco, CompassIco, DotsIco, ShareIco } from './components/InstallIcons';

const pick = () => {
  const saved = localStorage.getItem('lang');
  if (saved === 'it' || saved === 'en') return saved;
  return (navigator.language || '').toLowerCase().startsWith('it') ? 'it' : 'en';
};

const Ctx = createContext({ lang: 'en', setLang: () => {} });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(pick);
  setDateLocale(lang === 'it' ? 'it-IT' : 'en-GB');
  document.documentElement.lang = lang;
  const setLang = (l) => { localStorage.setItem('lang', l); setLangState(l); };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

export function useT() {
  const { lang } = useContext(Ctx);
  return useCallback((key, vars = {}) => {
    const v = D[lang][key] ?? D.en[key];
    if (v === undefined) { console.warn('missing i18n key', key); return key; }
    return typeof v === 'function' ? v(vars) : v;
  }, [lang]);
}

export function LangSwitch({ className = '' }) {
  const { lang, setLang } = useLang();
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label="Language / Lingua">
      {['it', 'en'].map((l) => (
        <button key={l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)} aria-pressed={lang === l}>{l.toUpperCase()}</button>
      ))}
    </div>
  );
}

const D = {
  en: {
    // common
    'c.saving': 'Saving…', 'c.signOut': 'Sign out', 'c.points': 'points', 'c.pts': 'pts', 'c.loading': 'Loading…',
    'c.saveErr': (v) => `Could not save: ${v.m}`, 'c.other': 'Other training', 'c.me': 'Me',
    'c.update': 'A new version of The Rat Lane is ready.', 'c.refresh': 'Refresh',
    // landing
    'l.cta': 'Dive in with Google', 'l.busy': 'Diving in…',
    'l.kicker': 'The swimmers’ goal race',
    'l.h1': () => <>One goal. One lane.<br /><span className="hl">One length at a time.</span></>,
    'l.lead': 'Set your goals, check in every day and get there together with the others. Consistency beats talent.',
    'l.invite': 'Invite only: the admin approves every new rat.',
    'l.how': 'How it works',
    'l.steps': [
      ['Sign in', 'Sign in with Google. The admin checks you are a real swimmer and lets you into the pool.'],
      ['Pick your rat', 'Choose one of 20 swimmer rats. No selfies: your rat is your face in the lane.'],
      ['Set your goals', 'Before the start: pool sessions per week and metres per session. Optionally a second training of your choice (gym, running, yoga…) and a target weight.'],
      ['On your marks', 'Everyone sees who has entered and who is ready on the blocks. Races last 3 to 6 months.'],
      ['Check in daily', 'Log what you did, rest days included. The calendar rules: every day is a square, and an empty square earns nothing.'],
      ['Lap after lap', 'Every month is a lap of the pool, with its own lap leader. The overall leaderboard adds up every lap.'],
    ],
    'l.scoring': 'Scoring',
    'l.scoringIntro': (v) => <>The finish wall is at <b>{v.max} points</b>: hit 100% of your goals <i>and</i> check in every single day.</>,
    'l.rows': ['Pool sessions', 'Metres swum', 'Second training (optional)', 'Weight goal (optional)', 'On-time daily check-in', 'Streaks (3+ days in a row)'],
    'l.ticks': (v) => [
      <>Every goal counts as a % of <b>your own</b> target. Skip an optional goal and the others share its points.</>,
      <>A check-in is <b>on time</b> when you log it on the same day. Daily loggers get the bonus.</>,
      <>A line shows the <b>ideal pace</b>: are you ahead of it or behind?</>,
      <>Healthy rats only: weight progress counts up to <b>{v.kg} kg per week</b>. Max {v.km} km and 2 sessions per day.</>,
    ],
    'l.privacy': 'Privacy',
    'l.pubT': 'Other rats see', 'l.pub': ['Your nickname and rat', 'Your swimming goals', 'Your daily check-ins and points', <>Your weight progress, <b>as a % only</b></>],
    'l.privT': 'Nobody sees', 'l.priv': [<b key="k">Your weight in kg. Never.</b>, 'Your start and target weight', 'Your private dashboard', 'Your Google photo and email'],
    'l.privTicks': [
      <>Your kilos live in a private record that, by the database security rules, only <b>you</b> can open (plus the admin, to fix mistakes). The % is calculated on your phone.</>,
      'Google is used only to sign you in: we get your name and email, nothing else.',
      'No ads, no trackers, no analytics, no data selling. Data is stored on Google Firebase in the EU.',
      'Want out? Ask the admin and your account and check-ins are deleted.',
    ],
    'l.faqH': 'FAQ',
    'l.faq': [
      ['Am I racing against the others?', 'Yes and no. Everyone races against their OWN goals, as a percentage. A rat doing 1,000 m a session can beat one doing 4,000 m by sticking to the plan better.'],
      ['What if I skip a day?', 'You miss that day’s points and your streak resets. You can still log yesterday until the end of today, but it won’t count as on time.'],
      ['Can I change my goals mid-race?', 'No. Goals lock at the start gun, so set honest ones.'],
      ['Is it all on trust?', 'Mostly: it’s a game between friends. There are sanity caps (2 sessions and 10 km per day) and the admin can fix obvious typos.'],
    ],
    'l.final': '20 rats are waiting on the blocks.',
    'l.foot': 'The Rat Lane · made with chlorine and cheese',
    // gate
    'g.waitT': 'Waiting on the pool deck', 'g.waitX': 'Your request has been sent to the admin. As soon as you are approved this page opens by itself.',
    'g.rejT': 'Lane closed', 'g.rejX': 'The admin did not approve this account. If you think it’s a mistake, get in touch with them.',
    'g.as': (v) => `Signed in as ${v.e}`,
    'g.pick': 'Pick your rat', 'g.change': 'Change your rat', 'g.nick': 'Nickname', 'g.nickPh': 'e.g. Turbo', 'g.mine': 'This is my rat',
    'g.welcome': (v) => `Welcome to the pool, ${v.n}! First things first:`,
    // lobby / goals
    'lo.days': (v) => (v.n === 1 ? 'day to the start' : 'days to the start'),
    'lo.span': (v) => `${v.days} days · ${v.laps} laps`,
    'lo.enter': 'Enter the race', 'lo.mine': 'My goals', 'lo.lockNote': 'Goals lock at the start gun. Be ambitious, but honest.',
    'lo.poolWk': 'Pool sessions per week', 'lo.mSess': 'Metres per pool session',
    'lo.addOther': 'Add a second training type', 'lo.otherWhat': 'What is it?', 'lo.otherPh': 'e.g. Gym, Running, Yoga', 'lo.perWk': 'Sessions per week',
    'lo.wGoal': 'I have a weight goal', 'lo.wStart': 'Start weight (kg)', 'lo.wTarget': 'Target weight (kg)',
    'lo.wPriv': 'Only you can see these numbers. The others only see your progress as a %.',
    'lo.summary': (v) => <>Over {v.days} days: <b>{v.pool}</b> swims, <b>{v.km} km</b>{v.other ? <> and <b>{v.other}</b> × {v.oname}</> : null}.</>,
    'lo.ready': 'I’m ready on the blocks', 'lo.upd': 'Update my goals', 'lo.withdraw': 'Withdraw', 'lo.withdrawQ': 'Withdraw from this race?',
    'lo.saved': 'You’re on the blocks. You can tweak your goals until the start.',
    'lo.notIn': 'You are not in this race. Catch the next one!',
    'lo.lPool': (v) => <>{v.n} pool sessions/week → <b>{v.t}</b> in total</>,
    'lo.lM': (v) => <>{v.m} m per session → <b>{v.km} km</b> in total</>,
    'lo.lO': (v) => <>{v.name}: {v.n} sessions/week → <b>{v.t}</b> in total</>,
    'lo.lW': (v) => <>Weight goal: <b>{v.on ? 'yes (private)' : 'no'}</b></>,
    'lo.blocks': 'On the blocks', 'lo.nobody': 'Nobody yet. Be the first rat in the water.', 'lo.isReady': 'ready',
    'lo.drying': 'Not entered yet', 'lo.notEntered': 'not entered',
    // check-in
    'ci.t': 'Check-in', 'ci.notIn': 'You are not in this race.', 'ci.notOpen': 'Check-ins open at the start gun.', 'ci.over': 'The race is over: the pool is closed.',
    'ci.streak': 'day streak', 'ci.onTime': 'on-time check-ins', 'ci.today': 'Today', 'ci.yday': 'Yesterday',
    'ci.late': 'Late check-in: it counts for your goals, but no on-time bonus.',
    'ci.pool': 'Pool sessions', 'ci.meters': 'Total metres swum', 'ci.weight': 'Weight (kg)', 'ci.due': 'weigh-in due', 'ci.opt': 'optional',
    'ci.last': (v) => `last: ${v.w} kg`, 'ci.wPriv': 'Private: only your progress % is shared. Once a week is plenty.',
    'ci.note': 'Note (optional)', 'ci.restPh': 'Rest day', 'ci.howPh': 'How did it go?',
    'ci.updBtn': 'Update check-in', 'ci.restBtn': 'Log a rest day', 'ci.logBtn': 'Log it',
    'ci.restHint': 'Rest days count too: checking in daily is what earns the consistency bonus.',
    'ci.hist': 'Recent check-ins', 'ci.cheers': ['Logged. Nice lengths!', 'Squeaky clean.', 'The cheese is getting closer.', 'Whiskers of steel.'], 'ci.bonus': ' On-time bonus earned.',
    'ci.rest': 'rest',
    'ci.warmT': 'Warm-up', 'ci.warmX': 'The race hasn’t started yet: log your days anyway. They show in your dashboard but only count from the start gun.', 'ci.warmN': 'warm-up check-ins',
    'ci.enterFirst': 'Set your goals in the Blocks tab first, then you can start logging your warm-up.',
    'd.warm': 'Lighter = warm-up before the start (not counted in the race).',
    // track
    'tr.over': 'Race over', 'tr.lapOf': (v) => `Lap ${v.n} of ${v.of} · day ${v.d} of ${v.len}`,
    'tr.vLap': 'This lap', 'tr.vBoard': 'Calendar', 'tr.lap': (v) => `Lap ${v.n}`, 'tr.lapDone': 'lap complete', 'tr.lapDay': (v) => `day ${v.d} of ${v.len}`,
    'tr.pace': 'ideal pace', 'tr.empty': 'The pool is empty.', 'tr.board': 'Leaderboard',
    'tr.pct': (v) => `${v.p}% of the full score`, 'tr.in': 'checked in', 'tr.notYet': 'not yet today', 'tr.vsPace': 'vs pace',
    'tr.swims': 'swims', 'tr.onTimeLine': (v) => `${v.n} on-time check-ins (+${v.c}) · best streak ${v.b} (+${v.s})`, 'tr.wGoal': 'weight goal',
    'tr.bDay': (v) => `Day ${v.d}`, 'tr.bOf': (v) => `of ${v.n}`, 'tr.workouts': 'workouts', 'tr.checkins': 'check-ins', 'tr.weeksOk': 'weeks on plan',
    'tr.lSwim': 'swim', 'tr.lRest': 'rest day', 'tr.lMiss': 'no check-in', 'tr.lLate': 'late', 'tr.lWeek': 'weekly goal met',
    'tr.bCap': (v) => `The calendar moves everyone forward together: today we are all on square ${v.d}. What you do fills your squares and earns the points that decide the leaderboard.`,
    'tr.nobody': 'Nobody on the board yet.',
    // dashboard
    'd.t': 'My dashboard', 'd.only': 'Private: only you can see this page.', 'd.enter': 'Enter a race to get your personal charts.', 'd.after': 'Your charts appear with your first check-in.',
    'd.weight': 'Weight', 'd.noW': 'No weigh-ins yet. Add one in your check-in.', 'd.latest': 'latest', 'd.since': 'since start', 'd.toT': 'to target',
    'd.target': (v) => `target ${v.w} kg`, 'd.start': (v) => `start ${v.w} kg`,
    'd.mDay': 'Metres per day', 'd.total': 'total', 'd.swimDays': 'swim days', 'd.avg': 'avg per swim', 'd.goalM': (v) => `goal ${v.m} m/session`,
    'd.poolWk': 'Pool sessions per week', 'd.goalWk': (v) => `goal ${v.n}/week`, 'd.sessions': 'sessions',
    'd.otherWk': (v) => `${v.name}: weekly goal of ${v.n}`, 'd.legend': 'goal met · missed · week in progress', 'd.week': (v) => `Week ${v.n}`, 'd.w': 'W',
    // admin
    'a.queue': 'Waiting for approval', 'a.empty': 'Nobody in the queue.', 'a.approve': 'Approve', 'a.reject': 'Reject',
    'a.new': 'New race', 'a.name': 'Name', 'a.namePh': 'e.g. Spring Splash 2027', 'a.start': 'Start', 'a.finish': 'Finish',
    'a.len': (v) => `${v.days} days · ${v.laps} monthly laps (max ${v.max} days ≈ 6 months)`, 'a.months': (v) => `${v.n} months`,
    'a.create': 'Create race', 'a.created': 'Race created: the lobby is open.', 'a.races': 'Races', 'a.noRaces': 'No races yet.',
    'a.del': 'Delete', 'a.delQ': (v) => `Delete the race "${v.n}"? Entries and check-ins stay in the database but the race disappears from the app.`,
    'a.all': 'All rats', 'a.revoke': 'Revoke', 'a.revokeQ': (v) => `Revoke access for ${v.e}?`,
    'a.pushT': 'Notifications on this device', 'a.pushX': 'Get a notification with the Rat Lane logo when someone asks to join. Turn it on from each phone you use.',
    'a.pushEnable': 'Turn on notifications', 'a.pushOn': 'On for this device.', 'a.pushOff': 'Turn off on this device', 'a.pushOnShort': 'on', 'a.pushOffShort': 'off',
    'a.pushNo': 'Not available here. On iPhone, open the Rat Lane from the home-screen icon (iOS 16.4 or later).', 'a.pushDenied': 'Notifications are blocked: allow them for the Rat Lane in your phone settings.',
    'a.prevT': 'Race preview', 'a.prevX': 'See how the race looks once it has started (pool, calendar, leaderboard, dashboard) with fake swimmers. Only you can open it; nothing is saved.', 'a.prevGo': 'Open the preview',
    'a.prevNote': 'Preview with fake data: only the admin sees this.', 'a.prevExit': 'Exit',
    'a.forget': 'Delete', 'a.forgetQ': (v) => `Delete ${v.e}? If they sign in again they will be a new request to approve.`,
    'st.lobby': 'open for entries', 'st.running': 'running', 'st.finished': 'finished',
    'st.pending': 'pending', 'st.approved': 'approved', 'st.rejected': 'rejected',
    // install
    'in.title': 'Put the Rat Lane on your home screen', 'in.why': 'It opens like a real app, full screen, one tap away from your daily check-in. Optional, of course.',
    'in.now': 'Install the app', 'in.later': 'Not now',
    'in.iosInApp': () => <>You opened the link inside another app (e.g. WhatsApp). Tap <CompassIco /> or <b>Open in Safari</b> first.</>,
    'in.ios1': () => <>Tap the <b>Share</b> button <ShareIco /> in Safari’s toolbar.</>,
    'in.ios2': () => <>Scroll down and tap <b>Add to Home Screen</b> <AddIco />.</>,
    'in.ios3': () => <>Tap <b>Add</b>. Then open the Rat Lane from your home screen and sign in once more.</>,
    'in.andInApp': () => <>You opened the link inside another app. Open it in <b>Chrome</b> first (menu <DotsIco /> → <b>Open in Chrome</b>).</>,
    'in.and1': () => <>Tap the Chrome menu <DotsIco /> (top right).</>,
    'in.and2': () => <>Tap <b>Install app</b> or <b>Add to Home screen</b>, then confirm.</>,
    'in.desk': 'Open this page on your phone to install it there: that’s where the daily check-in happens.',
    'in.show': 'Show me how',
    // app
    'app.blocksT': 'Goals & starting blocks', 'app.blocksX': 'You’re ready on the blocks. Review or change your goals until the start gun, and see who else is in.', 'app.blocksGo': 'Open goals and blocks',
    'app.blocks': 'Blocks', 'app.pool': 'Pool', 'app.checkin': 'Check-in', 'app.stats': 'My stats', 'app.me': 'Me', 'app.admin': 'Admin',
    'app.noRaceT': 'No race scheduled', 'app.noRaceX': 'The pool is quiet. The admin will open the next race soon.',
    'app.nudge': 'You haven’t checked in today. Log it now and keep the bonus.',
    'app.changeRat': 'Change rat or nickname', 'app.races': 'Races', 'app.lang': 'Language',
    'app.installT': 'Install the app', 'app.installX': () => <>iPhone: Safari → Share → <b>Add to Home Screen</b>. Android: Chrome menu ⋮ → <b>Install app</b>.</>,
  },

  it: {
    'c.saving': 'Salvataggio…', 'c.signOut': 'Esci', 'c.points': 'punti', 'c.pts': 'pt', 'c.loading': 'Caricamento…',
    'c.saveErr': (v) => `Impossibile salvare: ${v.m}`, 'c.other': 'Altro allenamento', 'c.me': 'Io',
    'c.update': 'È pronta una nuova versione di The Rat Lane.', 'c.refresh': 'Aggiorna',
    'l.cta': 'Tuffati con Google', 'l.busy': 'Tuffo in corso…',
    'l.kicker': 'La gara a obiettivi per nuotatori',
    'l.h1': () => <>Un obiettivo. Una corsia.<br /><span className="hl">Una vasca alla volta.</span></>,
    'l.lead': 'Fissa i tuoi obiettivi, registra ogni giorno e arrivaci insieme agli altri. La costanza batte il talento.',
    'l.invite': 'Solo su invito: l’admin approva ogni nuovo topo.',
    'l.how': 'Come funziona',
    'l.steps': [
      ['Accedi', 'Entra con Google. L’admin verifica che tu sia un vero nuotatore e ti fa entrare in vasca.'],
      ['Scegli il tuo topo', 'Scegli uno dei 20 topi nuotatori. Niente selfie: il tuo topo è la tua faccia in corsia.'],
      ['Fissa gli obiettivi', 'Prima della partenza: sedute in vasca a settimana e metri a seduta. Se vuoi, un secondo allenamento a scelta (palestra, corsa, yoga…) e un peso obiettivo.'],
      ['Ai blocchi', 'Tutti vedono chi si è iscritto e chi è pronto sui blocchi. Le gare durano da 3 a 6 mesi.'],
      ['Check-in ogni giorno', 'Registra cosa hai fatto, anche i giorni di riposo. Il calendario comanda: ogni giorno è una casella, e una casella vuota non vale niente.'],
      ['Giro dopo giro', 'Ogni mese è un giro di vasca, con il suo leader del giro. La classifica generale somma tutti i giri.'],
    ],
    'l.scoring': 'Punteggio',
    'l.scoringIntro': (v) => <>Il muro d’arrivo è a <b>{v.max} punti</b>: centra il 100% degli obiettivi <i>e</i> fai il check-in tutti i giorni.</>,
    'l.rows': ['Sedute in vasca', 'Metri nuotati', 'Secondo allenamento (facoltativo)', 'Obiettivo peso (facoltativo)', 'Check-in giornaliero puntuale', 'Serie (3+ giorni di fila)'],
    'l.ticks': (v) => [
      <>Ogni obiettivo conta in % rispetto al <b>tuo</b> target. Se salti un obiettivo facoltativo, i suoi punti vanno agli altri.</>,
      <>Un check-in è <b>puntuale</b> se lo registri il giorno stesso. Chi aggiorna ogni giorno prende il bonus.</>,
      <>Una linea mostra il <b>ritmo ideale</b>: sei davanti o dietro?</>,
      <>Solo topi in salute: il calo di peso conta fino a <b>{v.kg} kg a settimana</b>. Massimo {v.km} km e 2 sedute al giorno.</>,
    ],
    'l.privacy': 'Privacy',
    'l.pubT': 'Gli altri topi vedono', 'l.pub': ['Il tuo nickname e il tuo topo', 'I tuoi obiettivi di nuoto', 'I tuoi check-in e i punti', <>I progressi sul peso, <b>solo in %</b></>],
    'l.privT': 'Nessuno vede', 'l.priv': [<b key="k">Il tuo peso in kg. Mai.</b>, 'Il peso di partenza e quello obiettivo', 'La tua dashboard privata', 'La tua foto e la tua email Google'],
    'l.privTicks': [
      <>I tuoi chili stanno in una scheda privata che, per le regole di sicurezza del database, può aprire solo <b>tu</b> (più l’admin, per correggere errori). La % si calcola sul tuo telefono.</>,
      'Google serve solo per l’accesso: riceviamo nome ed email, nient’altro.',
      'Niente pubblicità, tracker, analytics o vendita di dati. I dati stanno su Google Firebase in UE.',
      'Vuoi uscire? Chiedilo all’admin e il tuo account e i check-in vengono cancellati.',
    ],
    'l.faqH': 'Domande frequenti',
    'l.faq': [
      ['Gareggio contro gli altri?', 'Sì e no. Ognuno gareggia contro i PROPRI obiettivi, in percentuale. Chi fa 1.000 m a seduta può battere chi ne fa 4.000, se rispetta meglio il piano.'],
      ['E se salto un giorno?', 'Perdi i punti di quel giorno e la serie si azzera. Puoi ancora registrare ieri entro oggi, ma non conta come puntuale.'],
      ['Posso cambiare gli obiettivi durante la gara?', 'No. Gli obiettivi si bloccano alla partenza, quindi fissali onesti.'],
      ['È tutto sulla fiducia?', 'Quasi: è un gioco tra amici. Ci sono limiti di buon senso (2 sedute e 10 km al giorno) e l’admin può correggere errori evidenti.'],
    ],
    'l.final': '20 topi ti aspettano sui blocchi.',
    'l.foot': 'The Rat Lane · fatto con cloro e formaggio',
    'g.waitT': 'In attesa a bordo vasca', 'g.waitX': 'La tua richiesta è arrivata all’admin. Appena vieni approvato questa pagina si apre da sola.',
    'g.rejT': 'Corsia chiusa', 'g.rejX': 'L’admin non ha approvato questo account. Se pensi sia un errore, contattalo.',
    'g.as': (v) => `Accesso come ${v.e}`,
    'g.pick': 'Scegli il tuo topo', 'g.change': 'Cambia il tuo topo', 'g.nick': 'Nickname', 'g.nickPh': 'es. Turbo', 'g.mine': 'È il mio topo',
    'g.welcome': (v) => `Benvenuto in vasca, ${v.n}! Per prima cosa:`,
    'lo.days': (v) => (v.n === 1 ? 'giorno alla partenza' : 'giorni alla partenza'),
    'lo.span': (v) => `${v.days} giorni · ${v.laps} giri`,
    'lo.enter': 'Iscriviti alla gara', 'lo.mine': 'I miei obiettivi', 'lo.lockNote': 'Gli obiettivi si bloccano alla partenza. Ambiziosi, ma onesti.',
    'lo.poolWk': 'Sedute in vasca a settimana', 'lo.mSess': 'Metri per seduta',
    'lo.addOther': 'Aggiungi un secondo tipo di allenamento', 'lo.otherWhat': 'Che allenamento è?', 'lo.otherPh': 'es. Palestra, Corsa, Yoga', 'lo.perWk': 'Sedute a settimana',
    'lo.wGoal': 'Ho un obiettivo di peso', 'lo.wStart': 'Peso di partenza (kg)', 'lo.wTarget': 'Peso obiettivo (kg)',
    'lo.wPriv': 'Questi numeri li vedi solo tu. Gli altri vedono solo la percentuale di avanzamento.',
    'lo.summary': (v) => <>In {v.days} giorni: <b>{v.pool}</b> nuotate, <b>{v.km} km</b>{v.other ? <> e <b>{v.other}</b> × {v.oname}</> : null}.</>,
    'lo.ready': 'Sono pronto sui blocchi', 'lo.upd': 'Aggiorna i miei obiettivi', 'lo.withdraw': 'Ritirati', 'lo.withdrawQ': 'Vuoi ritirarti da questa gara?',
    'lo.saved': 'Sei sui blocchi. Puoi ritoccare gli obiettivi fino alla partenza.',
    'lo.notIn': 'Non sei in questa gara. Ci vediamo alla prossima!',
    'lo.lPool': (v) => <>{v.n} sedute in vasca/settimana → <b>{v.t}</b> in totale</>,
    'lo.lM': (v) => <>{v.m} m a seduta → <b>{v.km} km</b> in totale</>,
    'lo.lO': (v) => <>{v.name}: {v.n} sedute/settimana → <b>{v.t}</b> in totale</>,
    'lo.lW': (v) => <>Obiettivo peso: <b>{v.on ? 'sì (privato)' : 'no'}</b></>,
    'lo.blocks': 'Sui blocchi', 'lo.nobody': 'Ancora nessuno. Sii il primo topo in acqua.', 'lo.isReady': 'pronto',
    'lo.drying': 'Non ancora iscritti', 'lo.notEntered': 'non iscritto',
    'ci.t': 'Check-in', 'ci.notIn': 'Non sei in questa gara.', 'ci.notOpen': 'I check-in si aprono alla partenza.', 'ci.over': 'La gara è finita: la piscina è chiusa.',
    'ci.streak': 'giorni di fila', 'ci.onTime': 'check-in puntuali', 'ci.today': 'Oggi', 'ci.yday': 'Ieri',
    'ci.late': 'Check-in in ritardo: conta per gli obiettivi, ma senza bonus puntualità.',
    'ci.pool': 'Sedute in vasca', 'ci.meters': 'Metri nuotati in totale', 'ci.weight': 'Peso (kg)', 'ci.due': 'è ora di pesarti', 'ci.opt': 'facoltativo',
    'ci.last': (v) => `ultimo: ${v.w} kg`, 'ci.wPriv': 'Privato: si condivide solo la % di avanzamento. Una volta a settimana basta.',
    'ci.note': 'Nota (facoltativa)', 'ci.restPh': 'Giorno di riposo', 'ci.howPh': 'Com’è andata?',
    'ci.updBtn': 'Aggiorna check-in', 'ci.restBtn': 'Registra giorno di riposo', 'ci.logBtn': 'Registra',
    'ci.restHint': 'Anche i giorni di riposo contano: il check-in quotidiano vale il bonus costanza.',
    'ci.hist': 'Ultimi check-in', 'ci.cheers': ['Registrato. Belle vasche!', 'Pulito come il cloro.', 'Il formaggio è più vicino.', 'Baffi d’acciaio.'], 'ci.bonus': ' Bonus puntualità guadagnato.',
    'ci.rest': 'riposo',
    'ci.warmT': 'Riscaldamento', 'ci.warmX': 'La gara non è ancora partita: registra comunque le tue giornate. Le vedi nella dashboard, ma contano solo dalla partenza.', 'ci.warmN': 'check-in di riscaldamento',
    'ci.enterFirst': 'Prima imposta i tuoi obiettivi nella tab Blocchi, poi puoi iniziare a registrare il riscaldamento.',
    'd.warm': 'Più chiaro = riscaldamento prima della partenza (non conta per la gara).',
    'tr.over': 'Gara finita', 'tr.lapOf': (v) => `Giro ${v.n} di ${v.of} · giorno ${v.d} di ${v.len}`,
    'tr.vLap': 'Questo giro', 'tr.vBoard': 'Calendario', 'tr.lap': (v) => `Giro ${v.n}`, 'tr.lapDone': 'giro concluso', 'tr.lapDay': (v) => `giorno ${v.d} di ${v.len}`,
    'tr.pace': 'ritmo ideale', 'tr.empty': 'La vasca è vuota.', 'tr.board': 'Classifica',
    'tr.pct': (v) => `${v.p}% del punteggio pieno`, 'tr.in': 'check-in fatto', 'tr.notYet': 'non ancora oggi', 'tr.vsPace': 'vs ritmo',
    'tr.swims': 'nuotate', 'tr.onTimeLine': (v) => `${v.n} check-in puntuali (+${v.c}) · serie migliore ${v.b} (+${v.s})`, 'tr.wGoal': 'obiettivo peso',
    'tr.bDay': (v) => `Giorno ${v.d}`, 'tr.bOf': (v) => `di ${v.n}`, 'tr.workouts': 'allenamenti', 'tr.checkins': 'check-in', 'tr.weeksOk': 'settimane in regola',
    'tr.lSwim': 'nuoto', 'tr.lRest': 'riposo', 'tr.lMiss': 'nessun check-in', 'tr.lLate': 'in ritardo', 'tr.lWeek': 'obiettivo settimanale centrato',
    'tr.bCap': (v) => `Il calendario fa avanzare tutti insieme: oggi siamo tutti alla casella ${v.d}. Quello che fai riempie le tue caselle e porta i punti che decidono la classifica.`,
    'tr.nobody': 'Ancora nessuno sul tabellone.',
    'd.t': 'La mia dashboard', 'd.only': 'Privata: questa pagina la vedi solo tu.', 'd.enter': 'Iscriviti a una gara per avere i tuoi grafici.', 'd.after': 'I grafici compaiono con il tuo primo check-in.',
    'd.weight': 'Peso', 'd.noW': 'Nessuna pesata. Aggiungila nel check-in.', 'd.latest': 'ultimo', 'd.since': 'dalla partenza', 'd.toT': 'all’obiettivo',
    'd.target': (v) => `obiettivo ${v.w} kg`, 'd.start': (v) => `partenza ${v.w} kg`,
    'd.mDay': 'Metri al giorno', 'd.total': 'totale', 'd.swimDays': 'giorni in vasca', 'd.avg': 'media a nuotata', 'd.goalM': (v) => `obiettivo ${v.m} m/seduta`,
    'd.poolWk': 'Sedute in vasca a settimana', 'd.goalWk': (v) => `obiettivo ${v.n}/sett.`, 'd.sessions': 'sedute',
    'd.otherWk': (v) => `${v.name}: obiettivo ${v.n} a settimana`, 'd.legend': 'centrato · mancato · settimana in corso', 'd.week': (v) => `Settimana ${v.n}`, 'd.w': 'S',
    'a.queue': 'In attesa di approvazione', 'a.empty': 'Nessuno in coda.', 'a.approve': 'Approva', 'a.reject': 'Rifiuta',
    'a.new': 'Nuova gara', 'a.name': 'Nome', 'a.namePh': 'es. Spring Splash 2027', 'a.start': 'Partenza', 'a.finish': 'Arrivo',
    'a.len': (v) => `${v.days} giorni · ${v.laps} giri mensili (max ${v.max} giorni ≈ 6 mesi)`, 'a.months': (v) => `${v.n} mesi`,
    'a.create': 'Crea gara', 'a.created': 'Gara creata: le iscrizioni sono aperte.', 'a.races': 'Gare', 'a.noRaces': 'Ancora nessuna gara.',
    'a.del': 'Elimina', 'a.delQ': (v) => `Eliminare la gara "${v.n}"? Iscrizioni e check-in restano nel database ma la gara sparisce dall’app.`,
    'a.all': 'Tutti i topi', 'a.revoke': 'Revoca', 'a.revokeQ': (v) => `Revocare l’accesso a ${v.e}?`,
    'a.pushT': 'Notifiche su questo dispositivo', 'a.pushX': 'Ricevi una notifica con il logo di Rat Lane quando qualcuno chiede di entrare. Attivala da ogni telefono che usi.',
    'a.pushEnable': 'Attiva le notifiche', 'a.pushOn': 'Attive su questo dispositivo.', 'a.pushOff': 'Disattiva su questo dispositivo', 'a.pushOnShort': 'attive', 'a.pushOffShort': 'non attive',
    'a.pushNo': 'Non disponibili qui. Su iPhone apri Rat Lane dall’icona nella Home (iOS 16.4 o successivo).', 'a.pushDenied': 'Notifiche bloccate: consentile per Rat Lane nelle impostazioni del telefono.',
    'a.prevT': 'Anteprima gara', 'a.prevX': 'Guarda come sarà la gara una volta partita (vasca, calendario, classifica, dashboard) con nuotatori finti. La vedi solo tu e non salva nulla.', 'a.prevGo': 'Apri l’anteprima',
    'a.prevNote': 'Anteprima con dati finti: la vede solo l’admin.', 'a.prevExit': 'Esci',
    'a.forget': 'Elimina', 'a.forgetQ': (v) => `Eliminare ${v.e}? Se rientra sarà una nuova richiesta da approvare.`,
    'st.lobby': 'iscrizioni aperte', 'st.running': 'in corso', 'st.finished': 'conclusa',
    'st.pending': 'in attesa', 'st.approved': 'approvato', 'st.rejected': 'rifiutato',
    'in.title': 'Metti Rat Lane nella schermata Home', 'in.why': 'Si apre come una vera app, a tutto schermo, a un tocco dal check-in quotidiano. Facoltativo, ovviamente.',
    'in.now': 'Installa l’app', 'in.later': 'Non ora',
    'in.iosInApp': () => <>Hai aperto il link dentro un’altra app (es. WhatsApp). Prima tocca <CompassIco /> o <b>Apri in Safari</b>.</>,
    'in.ios1': () => <>Tocca il pulsante <b>Condividi</b> <ShareIco /> nella barra di Safari.</>,
    'in.ios2': () => <>Scorri e tocca <b>Aggiungi alla schermata Home</b> <AddIco />.</>,
    'in.ios3': () => <>Tocca <b>Aggiungi</b>. Poi apri Rat Lane dalla Home e accedi ancora una volta.</>,
    'in.andInApp': () => <>Hai aperto il link dentro un’altra app. Aprilo prima in <b>Chrome</b> (menu <DotsIco /> → <b>Apri in Chrome</b>).</>,
    'in.and1': () => <>Tocca il menu di Chrome <DotsIco /> (in alto a destra).</>,
    'in.and2': () => <>Tocca <b>Installa app</b> o <b>Aggiungi a schermata Home</b> e conferma.</>,
    'in.desk': 'Apri questa pagina dal telefono per installarla lì: è lì che si fa il check-in quotidiano.',
    'in.show': 'Mostrami come',
    'app.blocksT': 'Obiettivi e blocchi di partenza', 'app.blocksX': 'Sei sui blocchi di partenza. Fino al via puoi rivedere o cambiare i tuoi obiettivi e vedere chi altro c’è.', 'app.blocksGo': 'Apri obiettivi e blocchi',
    'app.blocks': 'Blocchi', 'app.pool': 'Vasca', 'app.checkin': 'Check-in', 'app.stats': 'I miei dati', 'app.me': 'Io', 'app.admin': 'Admin',
    'app.noRaceT': 'Nessuna gara in programma', 'app.noRaceX': 'La piscina è tranquilla. L’admin aprirà presto la prossima gara.',
    'app.nudge': 'Non hai ancora fatto il check-in oggi. Registralo ora e tieni il bonus.',
    'app.changeRat': 'Cambia topo o nickname', 'app.races': 'Gare', 'app.lang': 'Lingua',
    'app.installT': 'Installa l’app', 'app.installX': () => <>iPhone: Safari → Condividi → <b>Aggiungi a Home</b>. Android: menu di Chrome ⋮ → <b>Installa app</b>.</>,
  },
};
