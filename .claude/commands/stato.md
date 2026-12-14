---
description: Carica il contesto di The Rat Lane a inizio sessione e riassume lo stato (da usare dopo /clear)
model: haiku
allowed-tools: Read, Glob, Bash(git log:*), Bash(git status:*), Bash(ls:*)
---
Carica il contesto del progetto The Rat Lane. Note dell'utente: $ARGUMENTS

1. Leggi `CLAUDE.md`, `docs/STATO.md` e il file più recente in `docs/sessioni/`.
2. `git status --short` e `git log --oneline -5`.
3. Non leggere il codice in `src/`: si legge solo quando serve per il lavoro.
4. Non modificare nessun file.

Rispondi in italiano, in massimo 8 righe: fase attuale, cosa funziona, cosa è da verificare, decisioni in attesa, prossimo passo consigliato, eventuali modifiche non salvate.
