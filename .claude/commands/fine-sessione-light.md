---
description: Chiusura rapida della sessione di The Rat Lane - una riga nel registro, commit e push, senza test né resoconto
model: haiku
allowed-tools: Bash(git:*), Bash(date:*), Read, Edit
---
Salvataggio rapido. Lingua: italiano. Note dell'utente: $ARGUMENTS

1. `git status --short`. Se non c'è nulla da salvare, dillo e fermati.
2. Controllo veloce: tra i file modificati non devono esserci `.env`, file di credenziali o chiavi private (il repository è pubblico). Se ci sono, fermati e dimmelo.
3. In `docs/STATO.md`, sezione "Registro", aggiungi in alto una riga: `- AAAA-MM-GG (light): <sintesi in massimo 12 parole>`, ricavata da `git diff --stat` e dalle note dell'utente. Non modificare altre sezioni.
4. `git add -A` e commit con messaggio `wip: <stessa sintesi in inglese>`, terminato dalla riga `Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>`.
5. `git push` (se il ramo non ha upstream: `git push -u origin <ramo>`).
6. Rispondi in una riga: hash del commit e sintesi.

Non eseguire build né test, non pubblicare l'app, non leggere il codice in `src/`.

Ultima riga, sempre: «Ora puoi digitare `/clear` (poi `/stato` per ripartire). Build e test restano per il prossimo `/fine-sessione`.»
