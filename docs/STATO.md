# Stato del progetto

**Aggiornato:** 2026-12-14 · **Fase:** in produzione, pre-gara (inviti in partenza)

## Funziona (online)
- Login Google (popup, authDomain firebaseapp.com), approvazione admin, profilo con nickname e 20 topi.
- Obiettivi: vasca/settimana, metri/seduta, secondo allenamento a scelta, peso privato.
- Blocchi di partenza; una volta pronti la tab Blocchi passa dentro "Io". Pagina iniziale: obiettivi se mancano, altrimenti check-in.
- Check-in oggi/ieri, riscaldamento prima della partenza, dashboard privata (peso, metri/giorno, sedute/settimana).
- A gara avviata: tab Vasca con "Questo giro" (vasca mensile) e "Calendario" (quadrotti), classifica.
- IT/EN ovunque, banner nuova versione, guida all'installazione (iPhone/Android/WhatsApp).
- Notifiche push all'admin per nuove richieste (Apps Script + FCM), provate con successo sul telefono.
- Anteprima gara con dati finti, solo admin (Admin → Anteprima gara).
- README in inglese con screenshot su GitHub.

## Prossimi passi
1. Creare la gara reale: Admin → Nuova gara, partenza 1/1/2027, 3 mesi.
2. Mandare gli inviti WhatsApp (testo IT/EN già pronto, rivolto a una persona, senza genere).
3. Raccogliere feedback degli amici e iterare.

## Da verificare
- Notifica di una richiesta reale con l'account secondario (testPush ok).
- Vista Vasca/Calendario con dati veri dal 1/1/2027.
- Installazione su iPhone aperta da WhatsApp.

## Decisioni in attesa dell'utente
- Restrizione dell'apiKey ai domini dell'app (consigliata, facoltativa).
- Repo pubblico con email admin visibile: lasciare così o renderlo privato.

## Registro
- 2026-12-14: notifiche push admin, anteprima gara, Blocchi dentro "Io", README e primo push su GitHub, comandi di sessione.
