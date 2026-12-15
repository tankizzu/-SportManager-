# PROJECT_STATUS – Gestione Società (nome provvisorio)

Ultimo aggiornamento: 2026-12-15
Fase attuale: **0 – Prototipo cliccabile con dati finti** (in corso)

## Fatto
- Analisi, mappa completa e albero dei pulsanti sulla Whiteboard.
- Versione 0.1.0 (PWA + Apps Script, login Google): codice pronto, **non pubblicato né provato** su dispositivi reali.
- Demo in chat: convocazioni; iscrizioni, quote, certificati.
- Prototipo fase 0 (prototipo/index.html): versione 3 (famiglie in sola lettura, avvisi automatici, richieste d'accesso, statistiche come Calendari Basket). Provato con clic automatici nel browser; non provato su telefono.
- Demo installabile (demo/, 2026-12-02): service worker e funzionamento senza rete provati in Chrome sul computer; Chrome non segnala errori di installabilità (a parte la modalità di prova). Pubblicata su GitHub Pages (repo tankizzu/-SportManager-): https://tankizzu.github.io/-SportManager-/demo/ — si apre correttamente in Chrome sul computer. Dalla 0.5.0 impaginazione per telefono, tablet e computer, provata nel browser alle tre misure (390, 820, 1440 px). **Non ancora provata su iPhone/Android.**

- Demo 0.19.0 (15 dic 2026): stile B Cruscotto, codici famiglia, tesseramento, link ospiti per i parenti. Provata con clic automatici nel browser.
- Piano del pilota scritto (docs/PILOTA.md) con 6 agenti in .claude/agents (code-architect, code-reviewer, security-reviewer, test-engineer, release-manager, pilot-feedback). In attesa di approvazione.

- Dati riservati (15 dic 2026): piano approvato (Claude Doc "Piano dati riservati dei giocatori"), codice fiscale fuori dal pilota. Fase R1 scritta: server 0.2.0 con ruoli e permessi, provato solo con i test automatici (`node tests/server/permessi.js`), **non ancora su Google**. Prossime: R2 (Sheet per categoria, codice fiscale mascherato), R3 (modulo famiglie e conferma dei dati), R4 (cancellazione, violazioni, installazione per altre società).

## Da fare nella fase 0
- Provare la demo installata su iPhone e Android.
- Far provare il prototipo allo staff e alle due società.
- Raccogliere correzioni su schermate e pulsanti.
- Whiteboard "mappa completa dell'app" aggiornata alla demo 0.16.x (11 dic 2026), con la schermata accanto a ogni scheda.

## Prossime fasi
Vedi PROJECT_ARCHITECTURE.md §8.

## Decisioni in sospeso
- Sconto fratelli e quote per famiglia (da discutere con le società).
- Età per l'accesso autonomo degli atleti (ipotesi 14 anni).
- Accesso per chi non ha Google (ipotesi: codice via email, più avanti).
- Nome della repo ufficiale per le famiglie (separata dalla repo di prova SportManager); il link non dovrà più cambiare.
- Creare l'account Google della società (a carico dell'utente).

## Rischi
- Progetto ampio: procedere a piccoli passi, una categoria per volta.
- Notifiche: si parte con campanella ed email (~100 destinatari al giorno con Gmail gratuito). Notifiche sul telefono ad app chiusa in un secondo momento: Web Push diretto da Apps Script (da provare: serve una libreria di cifratura) oppure Firebase sullo stesso account della società. Su iPhone servono iOS 16.4+ e app nella schermata Home.
- Lettura del referto con AI: solo con l'AI personale del dirigente (prompt + incolla) e foto del solo punteggio progressivo; la risposta va sempre controllata.
- Certificati medici: solo sull'account della società, file cancellato dopo l'approvazione.
- Informativa privacy da far rivedere alla società prima di coinvolgere le famiglie.

## Regole di lavoro
- Consegnare solo i file nuovi o modificati, con la stessa struttura di cartelle.
- Istruzioni passo passo per ogni operazione manuale.
- Nessuna chiave segreta nel codice.
