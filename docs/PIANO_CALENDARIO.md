# Piano – Modulo Calendario in SportManager

15 dicembre 2026 · approvato da Ste lo stesso giorno · fase 1 nella demo 0.20.0

## In breve

Porto in SportManager l'app Calendari Basket (v58) quasi così com'è: stesse funzioni, stessi pulsanti nello stesso ordine, stessi testi da condividere. Cambia solo quello che deve cambiare: niente nomi di società scritti nel codice, dati sul Drive della società e non su GitHub, modifiche riservate a dirigenti e allenatori, ragazzi solo col numero di maglia.

Lavoro in 4 fasi. Le prime 3 si vedono subito nella demo con dati finti. La quarta (dati veri condivisi tra i telefoni) arriva insieme al server del pilota (F1–F2), perché oggi il server non esiste ancora.

## Cosa ho guardato

- SportManager: PROJECT_STATUS, PROJECT_ARCHITECTURE, CHANGELOG, docs/PILOTA.md, prototipo (che ha già un suo Calendario, Partita, Incroci, Pause), app vera v0.1 e server Apps Script.
- Calendari Basket: logic.js (688 righe), app.js (2484), fx.js, diretta.js, index.html, style.css, gen_data.py, test-logic.js, CHANGELOG e stato del progetto. **Verificato:** i test della logica di Calendari Basket passano ("t6 ok").

## 1. Cosa riuso così com'è (o quasi)

Da logic.js, la logica pura che funziona già:

- allenamenti dalle regole settimanali, pause, annullo automatico nei giorni di partita;
- modifiche con storico dei cambi, partite rinviate e "prima {data, ora}", partite collegate (annullata ↔ recupero);
- ritrovo, griglia del mese, sovrapposizioni e allenamenti in conflitto;
- testi da condividere (messaggio WhatsApp, avviso per genitori), parziali, esito, precedenti, riepilogo con "Miglior tempo", statistiche per squadra;
- Dal vivo: cronometro, minuti, quintetto, risultato a fine partita.

Porto anche i test e ne aggiungo per le parti nuove.

Da app.js, fx.js, index.html e style.css: il modo di usarla (elenco per giorno con la prossima in alto, filtri a comparsa, scheda con i pulsanti nello stesso ordine, calendario con i loghi, finestra del giorno, impostazioni a 5 voci con finestre, tasto Indietro, pagina ferma sotto le finestre) e la grafica su canvas.

## 2. Cosa adatto

| Oggi in Calendari Basket | In SportManager |
|---|---|
| "Bulldogs" e "LIONS" scritti nel codice (22 punti in logic.js e fx.js, 45 in app.js) | Società, categorie, colori, loghi, palestre, campionati e link ufficiali sono dati che il dirigente imposta |
| Colori verde/blu negli Incroci e nella grafica | Colore preso dalla società (dal logo, come già fa SportManager) |
| Ritrovo per "Bulldogs"/"LIONS" | Ritrovo per categoria (casa/trasferta, minuti e luogo), modificabile per partita |
| Annullo automatico allenamenti solo per Bulldogs | Regola già presente in SportManager: "Annulla l'allenamento nei giorni di partita della stessa categoria", attivabile per categoria |
| Vincolo "U15 in casa nel weekend solo con gara Aquilotti" | **Proposta: lo lascio fuori.** Gli incroci generici (stesso giorno, staff in due posti, allenamenti in conflitto, gare senza sede) restano. Se serve, dopo si fa una regola configurabile "categoria A in casa nel giorno X solo se gioca anche B" |
| data.js fisso su GitHub, modifiche solo sul proprio telefono | Dati della società sul suo Drive (Fogli via Apps Script). Le modifiche le fanno dirigenti e allenatori e valgono per tutti. Copia sul telefono per funzionare senza rete |
| Tabellino per numero (già così) | Uguale. Il legame numero → ragazzo lo vede solo lo staff, e la famiglia solo per il proprio figlio |
| Incarichi spenti | Accesi: il dirigente li assegna ai genitori, il genitore riceve l'avviso (campanella ed email se l'ha data) |
| Dal vivo | Sì, nella fase 3 |
| Diretta (ntfy.sh) | Codice pronto ma **spento** con un interruttore. Prima di accenderla si rivaluta come mandarla (ntfy.sh è pubblico per chi conosce il canale) |
| Aspetto di Calendari Basket | **Proposta:** stesse funzioni, pulsanti e testi, ma con lo stile della società (B Cruscotto, rosso lampone, chiaro/scuro), così tutta l'app ha un aspetto solo. Il modo di usarla non cambia |

**Ruoli (proposta):**
- dirigente della categoria (e delle categorie scelte), allenatore, presidente: creano e modificano partite, eventi, allenamenti, risultati, tabellini, foto del referto; assegnano incarichi;
- genitori e atleti: guardano, condividono, ricevono avvisi; mai modifiche;
- ospite (link per categoria, già deciso): calendario e statistiche per numero, niente palestra degli allenamenti, niente note.

Le **note** della partita diventano due: "per tutti" e "solo staff", perché nelle note si scrivono spesso nomi.

## 3. Cosa resta fuori

- Sincronizzazione con Google Calendar e widget Android (già deciso il 3 dicembre: tutto passa dall'app).
- Modifiche "solo sul mio telefono" per i genitori.
- Aggiornamento automatico dell'APK, versioni per club, parti solo Android.
- **File .ics in abbonamento – proposta: fuori per ora.** Un link .ics è fisso, se viene inoltrato dice a chiunque dove e quando si trovano dei ragazzi, e il calendario del telefono non passa dai controlli del server. Se dopo il pilota servisse, si può fare un link personale che lo staff può spegnere, ma va provato prima su iPhone e Google (non so se i calendari accettano gli indirizzi di Apps Script: da verificare).
- Borsa pre-gara: spenta in Calendari Basket ma già presente nella demo di SportManager. Te lo chiedo a parte.

## 4. Lettura del referto, gratis

Oggi la fai fare a Claude in chat. In SportManager propongo due strade, entrambe gratuite e senza numero di telefono (in linea con la decisione del 3 dicembre):

1. **Trascrizione guidata sul telefono** (sempre disponibile): si inserisce il punteggio progressivo canestro per canestro, e l'app fa i controlli che oggi fa Claude: le somme devono tornare con i parziali e con il finale, ogni giocatore a referto compare anche a 0. Funziona senza rete.
2. **"Prompt + incolla"** (facoltativo): foto del solo punteggio progressivo, l'app prepara il testo da dare alla propria AI (Claude, ChatGPT, Gemini), si incolla la risposta e l'app ricontrolla i conti prima di salvare.

Scartato: lettura automatica dentro l'app (i servizi seri sono a pagamento o vogliono il numero di telefono, come Mistral). Gli OCR gratuiti che girano sul telefono leggono male la scrittura a mano. L'OCR di Google Drive resta "da provare" sulle parti stampate.

## 5. Fasi e file

**Fase 1 – Calendario di base** (la prima consegna)
Dati, elenco con prossima partita, filtri e ricerca, scheda partita (Modifica, Condividi messaggio e Avviso genitori, Segna annullata, Mappa), rinviate e annullate, eventi, allenamenti con pause e annullo automatico, ritrovo, calendario mensile con loghi e finestra del giorno, Incroci, Impostazioni Squadre e Partite.

**Fase 2 – Risultati**
Risultato e referto (4 quarti o N tempi, supplementari), tabellino, foto del referto, trascrizione guidata, Riepilogo, grafica su canvas, statistiche e precedenti, condivisione di più partite, PDF del mese.

**Fase 3 – Avvisi e Dal vivo**
Promemoria, avvisi dei dirigenti (spostata, annullata, incarico), incarichi ai genitori, Dal vivo, diretta pronta e spenta, Impostazioni Avvisi, Aspetto e Dati (link ufficiali, backup, elenco modifiche).

**Fase 4 – Dati veri condivisi** (insieme a F1–F2 del pilota)
Tabelle sul Foglio della società, funzioni sul server con il controllo dei permessi, copia sul telefono senza rete. Prima di scrivere codice: piano con code-architect, poi revisione di security-reviewer.

File toccati (fasi 1–3):
- nuovi: `js/calendario/logica.js` (logic.js reso generico), `js/calendario/vista.js` (schermate), `js/calendario/grafica.js` (fx.js), `js/calendario/diretta.js` (spento), `css/calendario.css`, `tests/calendario/` (test della logica e test nel browser);
- modificati: `prototipo/index.html` (il Calendario attuale, la scheda Partita, Incroci e Pause passano al modulo; convocazioni, distinta e tesseramento restano), `strumenti/crea_demo.py` (mette i file del modulo nella demo), `demo/`, `PROJECT_STATUS.md`, `PROJECT_ARCHITECTURE.md`, `CHANGELOG.md`, `tests/README.md`.

**Struttura dei dati sul Drive (proposta, si conferma in fase 4):** nel Foglio "Partite e risultati" le schede partite (anche gli eventi), risultati, tabellini (solo maglia, punti, falli, minuti, quintetto), regole allenamenti, pause, palestre, ritrovo per categoria, storico dei cambi; foto dei referti nella cartella Referti/ visibile solo allo staff.

## 6. Rischi e limiti

- **Il lavoro è grande**: circa 4.600 righe da trasferire (logica, schermate, grafica, stile). Per questo una fase alla volta, ognuna provata prima di passare alla successiva.
- **Fino alla fase 4 le modifiche non sono condivise**: nella demo vivono sul telefono di chi prova, come oggi.
- **Due dirigenti che modificano la stessa partita senza rete**: il server terrà l'ultima modifica e avviserà chi ha la copia vecchia; tutto resta nello storico.
- **Apps Script è lento** (1–3 secondi) e ha limiti gratuiti (email al giorno): li misureremo nel pilota.
- **Privacy**: note libere, foto del referto con i nomi, link della diretta. Le gestisco come sopra e passano da security-reviewer.
- I test che già esistono per la demo (t23–t28) andranno aggiornati dove toccano il Calendario e la Partita.

## 7. Come verifico

- Test della logica portati da Calendari Basket più quelli nuovi (ruoli, modifiche, nessun nome nei dati condivisi).
- Test nel browser con Playwright per tutti i ruoli (dirigente, allenatore, presidente, genitore, atleta, ospite) su schermo da telefono (390 px) e da PC (1440 px).
- Confronto dei testi condivisi con gli esempi reali (stessi grassetti ed emoji).
- code-reviewer e test-engineer a ogni fase; security-reviewer su ruoli, privacy e server.
- Nel resoconto separo sempre: verificato, parzialmente verificato, non verificato. La prova su iPhone e Android veri la puoi fare solo tu.

## Decisioni da prendere (una alla volta, dopo l'ok al piano)

1. Aspetto: stile della società (proposta) o identico a Calendari Basket.
2. File .ics: fuori per ora (proposta).
3. Vincolo U15/Aquilotti: fuori (proposta).
4. Borsa pre-gara: tenerla o toglierla.
5. Struttura dei dati sul Drive e permessi: in fase 4.
