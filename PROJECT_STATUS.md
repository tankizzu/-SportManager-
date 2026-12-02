# PROJECT_STATUS – Gestione Società (nome provvisorio)

Ultimo aggiornamento: 2026-12-02
Fase attuale: **0 – Prototipo cliccabile con dati finti** (in corso)

## Fatto
- Analisi, mappa completa e albero dei pulsanti sulla Whiteboard.
- Versione 0.1.0 (PWA + Apps Script, login Google): codice pronto, **non pubblicato né provato** su dispositivi reali.
- Demo in chat: convocazioni; iscrizioni, quote, certificati.
- Prototipo fase 0 (prototipo/index.html): versione 3 (famiglie in sola lettura, avvisi automatici, richieste d'accesso, statistiche come Calendari Basket). Provato con clic automatici nel browser; non provato su telefono.
- Demo installabile (demo/, 2026-12-02): service worker e funzionamento senza rete provati in Chrome sul computer; Chrome non segnala errori di installabilità (a parte la modalità di prova). Pubblicata su GitHub Pages (repo tankizzu/-SportManager-): https://tankizzu.github.io/-SportManager-/demo/ — si apre correttamente in Chrome sul computer. Dalla 0.5.0 impaginazione per telefono, tablet e computer, provata nel browser alle tre misure (390, 820, 1440 px). **Non ancora provata su iPhone/Android.**

## Da fare nella fase 0
- Provare la demo installata su iPhone e Android.
- Far provare il prototipo allo staff e alle due società.
- Raccogliere correzioni su schermate e pulsanti.
- Aggiornare la Whiteboard (albero dei pulsanti fermo alla v1).

## Prossime fasi
Vedi PROJECT_ARCHITECTURE.md §8.

## Decisioni in sospeso
- Sconto fratelli e quote per famiglia (da discutere con le società).
- Età per l'accesso autonomo degli atleti (ipotesi 14 anni).
- Accesso per chi non ha Google (ipotesi: codice via email, più avanti).
- Creare l'account Google della società (a carico dell'utente).

## Rischi
- Progetto ampio: procedere a piccoli passi, una categoria per volta.
- Notifiche: email gratuite (~100 destinatari al giorno con Gmail gratuito); notifiche push da valutare.
- Certificati medici: solo sull'account della società, file cancellato dopo l'approvazione.
- Informativa privacy da far rivedere alla società prima di coinvolgere le famiglie.

## Regole di lavoro
- Consegnare solo i file nuovi o modificati, con la stessa struttura di cartelle.
- Istruzioni passo passo per ogni operazione manuale.
- Nessuna chiave segreta nel codice.
