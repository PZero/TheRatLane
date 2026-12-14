---
description: Chiusura completa della sessione di The Rat Lane - build, test delle regole, resoconto, stato, commit e push
model: sonnet
allowed-tools: Bash(git:*), Bash(npm run build), Bash(npm run test:rules), Bash(date:*), Read, Write, Edit, Grep, Glob
---
Chiudi la sessione di lavoro su The Rat Lane seguendo questi passi, in ordine. Lingua: italiano. Note aggiuntive dell'utente: $ARGUMENTS

1. **Quadro delle modifiche**: `git status --short` e `git diff --stat`. Se non c'è nulla da salvare, dillo e fermati.
2. **Controlli**: `npm run build`, poi `npm run test:rules` (emulatore Firestore, richiede Java; può impiegare un minuto). Se uno dei due fallisce, mostra all'utente l'errore o i test falliti e chiedi se salvare comunque (in quel caso il commit avrà il prefisso `wip:`).
3. **Controllo riservatezza** sui file da salvare (il repository GitHub è **pubblico**): nessuna chiave privata, token, password, `client_secret`, `.env` o file di credenziali; nessun dato reale degli utenti dell'app (email di partecipanti, pesi). L'apiKey web di Firebase in `src/firebase.js` e l'email dell'admin sono ammesse. Se trovi altro, fermati e riportamelo senza fare il commit.
4. **Documentazione**:
   - Riscrivi `docs/STATO.md` (meno di 60 righe, stesse sezioni: Funziona, Prossimi passi, Da verificare, Decisioni in attesa dell'utente, Registro). Nel **Registro** aggiungi in alto una riga `- AAAA-MM-GG: <sintesi>`; non cancellare le righe precedenti.
   - Crea `docs/sessioni/AAAA-MM-GG.md` (se esiste già, aggiungi una sezione in fondo): cosa è stato fatto, decisioni prese con motivazione, problemi aperti, prossimi passi. Massimo 40 righe.
   - Se sono cambiate regole di prodotto, struttura, comandi o attenzioni, aggiorna `CLAUDE.md`.
   - Se sono cambiate funzioni visibili agli utenti, valuta se aggiornare `README.md` (in inglese).
5. **Commit**: `git add -A`, commit con messaggio in inglese che riassume la sessione, terminato dalla riga `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
6. **Push**: `git push` sul ramo corrente (se non ha upstream: `git push -u origin <ramo>`). In caso di errore di rete riprova fino a 3 volte.
7. **Pubblicazione**: non pubblicare l'app. Se nella sessione è cambiato codice in `src/`, `public/` o `firestore.rules` e non risulta pubblicato, ricordalo all'utente (`npm run deploy`, o `firebase deploy --only hosting` / `--only firestore:rules`).
8. **Riepilogo all'utente** (massimo 6 righe): esito di build e test, file di sessione, hash del commit, eventuale promemoria di pubblicazione, prossimo passo consigliato.

Ultima riga, sempre: «Ora puoi digitare `/clear` (poi `/stato` per ripartire).»
