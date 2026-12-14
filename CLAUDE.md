# The Rat Lane

PWA mobile-first per una "gara a obiettivi" tra amici nuotatori (solo su invito). Live: https://the-rat-lane.web.app · Repo: https://github.com/PZero/TheRatLane (pubblico).
Lingua: rispondere all'utente in **italiano**; codice, commenti e README in inglese; l'app è bilingue IT/EN.

## Regole di prodotto (decise dall'utente)
- Admin unico: `fnicora@gmail.com` (in `src/firebase.js` e `firestore.rules`). Ogni nuovo iscritto va approvato.
- Il **calendario governa**: tutti avanzano insieme giorno per giorno, il punteggio dipende da ciò che si fa. Gare di 3–6 mesi divise in giri mensili.
- **Il peso non è mai pubblico**: gli altri vedono solo la % di avanzamento (`races/{id}/private/{uid}` leggibile solo da owner e admin).
- Prima della partenza: check-in di **riscaldamento** (visibili in dashboard, mai conteggiati).
- Grafica "sportiva pulita": navy `#0f1b2d` + lime `#c8f031`, Barlow Condensed + Inter, icone lineari, niente emoji nell'interfaccia.
- Testi rivolti agli utenti senza indicazione di genere.

## Struttura
- `src/` React 19 + Vite. `App.jsx` (tab e pagina iniziale), `components/` (Landing, Gate, Lobby, Checkin, Track, Dashboard, Admin, InstallPrompt, UpdateBanner…), `scoring.js`, `dates.js`, `i18n.jsx` (dizionari IT/EN), `push.js`, `Demo.jsx` (anteprima con dati finti: in dev con `?demo`, in produzione solo admin).
- `firestore.rules` + `tests/rules.test.mjs` (21 test, emulatore Firestore, serve Java).
- `public/push-sw.js` gestisce le notifiche push nel service worker.
- `tools/notify-admin/` Apps Script installato sull'account dell'utente ("Rat Lane notifiche"): ogni minuto cerca richieste in attesa e manda push FCM ai dispositivi in `adminPush/`.
- `docs/STATO.md` stato e registro (**leggerlo a inizio sessione**), `docs/sessioni/` un file per sessione.

## Comandi
- `npm run dev` (http://localhost:5173, demo: `?demo`, `?demo=stats`, `?demo=warm`, `?demo=lobby`)
- `npm run build` · `npm run test:rules` · `npm run deploy` (build + firebase deploy; solo hosting: `firebase deploy --only hosting`)
- Firebase: progetto `the-rat-lane` (Firestore eur3), CLI già autenticata. authDomain deve restare `the-rat-lane.firebaseapp.com`.

## Attenzioni
- Il repo è pubblico: mai committare chiavi, token, `.env`, dati reali degli utenti. L'apiKey web di Firebase è pubblica per design.
- Non spostare date di gare reali per fare prove (le regole bloccano gli obiettivi dopo la partenza): usare l'anteprima admin.
