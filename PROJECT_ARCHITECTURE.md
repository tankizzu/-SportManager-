# PROJECT_ARCHITECTURE – Gestione Società (nome provvisorio)

Ultimo aggiornamento: 2026-12-15
Riferimento visivo completo: Whiteboard "App società – mappa e piano" (mappa + albero dei pulsanti).

## 1. Cos'è
App **generica** per società sportive giovanili (proponibile a più società), che unirà nel tempo:
- Gestione Società (convocazioni, giocatori, segreteria),
- Calendari Basket (partite, risultati, referti, statistiche),
- Archivio allenamenti (sedute, presenze),
- Basket Archive (esercizi e Creator Diagrammi).

Utenti: presidenza, dirigenti, allenatori, altre figure, genitori, atleti grandi (accesso autonomo, età da confermare: ipotesi 14 anni).

## 2. Decisioni prese
| Data | Decisione |
|---|---|
| 2026-11-28 | Nessun pagamento online: solo registro di chi ha pagato |
| 2026-11-29 | Test con l'ecosistema Google (Drive, Fogli, Apps Script); Supabase rimandato |
| 2026-11-29 | App generica, nessun nome di società nel codice |
| 2026-11-30 | **Tutti i dati sull'account Google della società** (non personale). Lo staff entra col proprio Google |
| 2026-11-30 | Modalità "in locale" come alternativa (dati nel telefono + backup su file) |
| 2026-11-30 | L'app deve funzionare anche senza rete (presenze, tabellino) e sincronizzare dopo |
| 2026-11-30 | Il "livello dati" è isolato in un solo modulo, per poter passare a Supabase senza rifare l'app |
| 2026-11-30 | WhatsApp: l'app prepara il messaggio e apre WhatsApp (telefono, Desktop o Web); l'invio lo fa la persona. Niente API a pagamento, niente bot non ufficiali |
| 2026-11-30 | Fase 0: prototipo cliccabile con dati finti prima del codice vero |
| 2026-12-02 | **Solo i dirigenti (e la segreteria) caricano file e modificano dati.** Genitori e atleti in sola lettura |
| 2026-12-02 | Accesso famiglie: entrano col proprio Google, chiedono l'accesso, email al dirigente della categoria che accetta e collega (genitore → figlio, atleta ≥14 → sé stesso) |
| 2026-12-02 | Avvisi automatici alle famiglie solo per: certificato mancante/in scadenza, rate, partite o allenamenti annullati o spostati. Inviati a tutti nello stesso momento |
| 2026-12-02 | All'apertura: accesso con Google e configurazione guidata. Staff con codice invito; famiglie con richiesta al dirigente |
| 2026-12-02 | Collegamenti persona ↔ ragazzo molti-a-molti: genitore, tutore legale, delegato, sé stesso. Genitori e tutori approvati dal dirigente o dai gestori; i delegati li aggiunge il genitore in autonomia (vedono solo calendario e convocazioni) |
| 2026-12-02 | Accesso alternativo a Google: codice di 6 cifre via email (Apps Script, gratuito). Avvisi via email facoltativi a un indirizzo scelto dalla persona |
| 2026-12-02 | Dati a tre livelli: Drive per ciò che si condivide; file sensibili e archivio solo sul computer della società; a fine stagione archivio locale e Drive svuotato |
| 2026-12-02 | IBAN e dati bancari inseriti da dirigente/segreteria nelle impostazioni; le famiglie li vedono accanto alle rate. Ogni modifica registrata e notificata al presidente (contro le truffe da cambio IBAN) |
| 2026-12-02 | Grafica in stile iTunes (mockup approvato): testo di sistema, rosso lampone #FA2D48, copertine con il campo, palla che rimbalza nei caricamenti, animazioni con rispetto di "riduci movimento" |
| 2026-12-02 | Configurazione mai "chiusa": categorie aggiungibili, rinominabili e archiviabili in qualsiasi momento; ogni passo (rosa, calendario, palestre, famiglie, staff) sempre modificabile, stato calcolato dai dati |
| 2026-12-02 | Calendari Basket confluisce in Gestione Società (mappa approvata): scheda partita (ritrovo, incarichi, borsa, referto), incroci, pause e regole, palestra di casa, promemoria staff, Google Calendar per squadra. Partita in diretta rimandata. Le famiglie ricevono anche l'avviso degli incarichi assegnati |
| 2026-12-03 | Referto: trascrizione guidata sul telefono (gratis, nessun servizio esterno). Esclusi Gemini gratuito (dati usati da Google, vietato per app usate da minori e nello SEE senza piano a pagamento) e Cloud Vision (richiede fatturazione). OCR di Google Drive via Apps Script da provare come aiuto per le parti stampate |
| 2026-12-12 | **Stile B "Cruscotto"**: pagina iniziale con riquadri a numeri grandi, ora grande, stati con icona e parola, contrasto del testo grigio 7,5:1. Scelto dopo il confronto con l'attuale e con A Essenziale (meno testo da leggere, nessun pulsante sotto 44 px) |
| 2026-12-11 | Il dirigente, sulle categorie aggiunte in "Categorie che vedi", può sia guardare sia modificare (come sulla propria) |
| 2026-12-11 | **Accesso famiglie con codice.** Il giocatore esiste prima in archivio (inserito dal dirigente o da una richiesta "Da sistemare"); la famiglia entra con un codice personale per genitore (monouso, 14 giorni), mandato per email dall'account della società o su WhatsApp dal dirigente. Genitori separati: un codice a testa. Più figli: più codici sullo stesso account. Atleti dai 14 anni: il codice va al genitore |
| 2026-12-11 | **Tesseramento** per ragazzo: stato (tesserato, pratica in corso, non tesserato), numero e data. Chi non è tesserato non può essere convocato |
| 2026-12-03 | Logo della società nelle impostazioni: usato nell'app e nelle immagini condivise, il cui colore si adatta al logo |
| 2026-12-03 | Immagine da condividere per la partita (prima e dopo), disegnata sul telefono come in Calendari Basket; ragazzi solo col numero di maglia |
| 2026-12-03 | **Niente segreteria.** Ogni dirigente è assegnato alla sua categoria e vede quella; le altre solo se le sceglie in "Categorie che vedi". Allenatori e presidenti (anche più di uno) vedono tutto. Iscrizioni, quote e certificati li gestiscono il dirigente della categoria e i presidenti |
| 2026-12-03 | Tema chiaro/scuro solo nelle impostazioni, automatico di base (segue il telefono). Tolto dalla configurazione iniziale |
| 2026-12-03 | Home: il blocco in alto scorre tra impegno precedente, di oggi (o prossimo) e successivo |
| 2026-12-03 | Famiglie: la rata da pagare è una riga compatta; i dati bancari compaiono solo toccandola |
| 2026-12-03 | Niente Google Calendar: tolto "Calendario sul telefono". Tutto passa dall'app |
| 2026-12-03 | Referto: in aggiunta alla trascrizione guidata, "prompt + incolla" con l'AI personale del dirigente, foto del solo punteggio progressivo (nessun nome). L'app controlla i conti |
| 2026-12-03 | Notifiche: campanella ed email subito; sul telefono dopo, con Web Push (diretto o via Firebase sull'account della società). Accesso Google solo con nome ed email (nessuna verifica Google, nessun limite di utenti) |
| 2026-12-03 | Due repo: SportManager per le prove, una repo ufficiale per le famiglie; backend di prova separato da quello con dati veri |
| 2026-12-15 | **Accesso ospite**: un link per categoria, senza codice né account, rigenerabile e disattivabile dal dirigente. Solo calendario, risultati e statistiche per numero di maglia; niente nomi, palestra degli allenamenti, convocazioni, documenti. Il server dovrà verificare il token del link a ogni richiesta e restituire solo questi dati. Non è un link aperto a tutti perché il calendario dice dove e quando si trovano dei minori |
| 2026-12-15 | **App per tutte le società, in futuro in abbonamento.** La responsabilità dei dati resta della società: tutti i dati stanno sul Google Drive della società o su un suo server. Nessun servizio centrale gestito da chi vende; assistenza solo con accesso temporaneo concesso dalla società e registrato |
| 2026-12-15 | **Dati riservati a livelli** (§5.1). Ruoli assegnati solo dal presidente: categorie con uno o più dirigenti e allenatori. Presidente tutto; dirigente la propria categoria e le "Categorie che vedi", codice fiscale compreso (una categoria in più la chiede il dirigente o la concede il presidente; finché il presidente non dà l'ok, solo calendario e squadra); **allenatore solo la propria categoria, senza codice fiscale** (cambia la decisione del 2026-12-03); famiglie solo i propri dati, scadenze e calendario della categoria |
| 2026-12-15 | Codice fiscale spento di base e **fuori dal pilota**; ogni società lo accende da sé dopo un avviso, registrato. Sempre mascherato, intero solo con "Mostra" registrato. Dati del genitore: nome, email, telefono (solo contatto, mai per l'accesso). I dati inseriti dallo staff li conferma la famiglia; in alternativa li compila la famiglia in un modulo (unico punto in cui scrive, cambia la decisione del 2026-12-02) |
| 2026-12-02 | Statistiche squadra e giocatore sul modello di "Calendari Basket 2026/27" (vinte–perse, medie, forma, quarti, marcatori, tabella giocatori) |

## 3. Architettura proposta (versione Google)
```
PWA (GitHub Pages)  ──login Google──▶  token d'identità
   │  coda offline (IndexedDB) per presenze e tabellini
   ▼
App web Apps Script (eseguita come ACCOUNT DELLA SOCIETÀ)
   ├─ verifica token e ruolo (organigramma nel Foglio Impostazioni)
   ├─ legge/scrive i Fogli della società
   ├─ salva i file caricati nelle cartelle Drive giuste
   └─ manda email di promemoria (MailApp, 100 destinatari/giorno)
Drive dell'account della società: cartella "Gestione Società/"
```
Perché Apps Script e non un file per famiglia: il server gira come account della società, quindi genitori e atleti non hanno mai accesso diretto a Fogli o cartelle; ogni richiesta passa dal controllo dei permessi. Risolve la "domanda aperta" sui genitori senza condividere file.

Limiti noti: notifiche sul telefono non ancora previste nel backend (per ora avvisi nell'app, email, WhatsApp preparato); Apps Script lento (1–3 s); quote giornaliere dell'account gratuito.

## 4. Struttura cartelle sul Drive della società
```
Gestione Società/
├ Impostazioni e organigramma (foglio)
├ Esercizi e schemi/
└ <Società>/<Stagione>/
   ├ Giocatori e iscrizioni · Quote · Certificati (scadenze) · Partite e risultati (fogli)
   ├ Allenamenti/ · Referti/ · Famiglie/ · Documenti/ (solo dirigente della categoria e presidenti) · Backup/
   └ Registro modifiche (foglio)
```

## 5. Modello dati (schede del Foglio = future tabelle)
societa · stagioni · categorie · gruppi · persone (staff) · ruoli (persona, società, categoria, ruolo) · atleti (nome breve, maglia, categoria, gruppo) · legami_famiglia · codici_accesso (codice, atleta, per chi, email, via, data, stato: in attesa/usato/scaduto; monouso, 14 giorni) · richieste_accesso (chi, email, tipo, nome del ragazzo, categoria chiesta) · inviti · eventi (partita/allenamento, ripetizione) · convocazioni · risposte · assenze_programmate · presenze · risultati · tabellini (maglia, punti, falli) · quote_rate · pagamenti · certificati (solo scadenza) · tessere (atleta, stagione, stato: tesserato/in corso/non tesserato, ente e numero, data) · file_caricati (tipo, stato) · articoli · richieste_materiale · numeri_maglia · palestre_orari · avvisi · sondaggi · voti · consensi · registro_modifiche.

Dati minimi: niente documenti d'identità, indirizzi, diagnosi, referti medici, altezza/peso.

### 5.1 Livelli dei dati (server v0.2.0)
| Livello | Dati | Chi |
|---|---|---|
| 0 Pubblico | numero di maglia, calendario partite, risultati, statistiche per numero | anche ospiti e altre famiglie della categoria |
| 1 Squadra | nome breve, presenze, convocazioni | staff della categoria; famiglia solo il proprio ragazzo |
| 2 Riservato | anno di nascita, tessera, scadenza certificato, nome/email/telefono dei genitori | presidente, dirigente, allenatore della categoria; famiglia solo il proprio |
| 3 Protetto | codice fiscale (dalla fase R2, fuori dal pilota) | presidente, dirigente della categoria; famiglia solo il proprio |
| 4 Vietato | dati sanitari, bancari delle famiglie, documenti, foto, indirizzi | nessuno senza decisione registrata |

Nel server (`apps-script/Codice.gs`) il controllo è in un solo punto (`contesto_`, `livelloSuAtleta_`) e ogni risposta passa da `filtraCampi_` con l'elenco `CAMPI`: un campo non elencato non esce mai. Ruoli nella scheda `ruoli` (presidente | dirigente | allenatore), "Categorie che vedi" in `categorie_scelte` (valgono solo finché la persona è dirigente; senza `approvata_il` danno solo il livello 1), registro in `registro` (mai il valore dei dati). Piano completo: Claude Doc "Piano dati riservati dei giocatori".

## 6. Ruoli (sintesi)
Casi previsti: più figli (stessa o diverse categorie o società), genitori separati (accesso sospendibile), ruoli multipli (dirigente e genitore), ragazzo in due categorie, 14 anni (account proprio), 18 anni (decide l'atleta), delegati, senza Google (codice via email), trasferimento (collegamento archiviato).
Presidenti (uno o più): tutto, compresi iscrizioni, quote e documenti; assegnano i ruoli · Allenatore: la propria categoria, senza codice fiscale (dal 2026-12-15) · Dirigente: la propria categoria (altre solo se scelte in "Categorie che vedi"), accetta le richieste d'accesso, carica certificati, segna i pagamenti, annulla/sposta, risultati · Genitore: sola lettura sul figlio · Atleta (≥14): sola lettura su sé stesso. Nel tabellino le famiglie vedono gli altri ragazzi solo col numero di maglia.

## 7. Navigazione (prototipo v3, 2026-12-02)
- Apertura: Accesso → Chi sei (Dirigente, Allenatore, Presidente, Genitore, Atleta) → Codice invito / Richiesta di accesso → Avvisi → Pronto. Il tema si sceglie nelle impostazioni.
- Staff: Oggi (sezioni: prossimo impegno, da fare, settimana, squadra, ultima partita) · Calendario (mese + In arrivo / Già fatti, pulsante +) · Squadra (categorie → ragazzi per stato) · Altro (strumenti + Impostazioni). Campanella "Da fare" in alto. Sposta/annulla = avviso automatico a tutte le famiglie.
- Famiglia e atleta (sola lettura): Home (prossimo impegno, certificato, rate, ultima partita) · Calendario (con annullati barrati) · Statistiche (mie / squadra) · Avvisi. Profilo dall'icona in alto con scelta degli avvisi.
- Partita giocata: risultato, parziali per quarto, grafico andamento, tabellino.
- Regole: un solo pulsante principale per schermata; semaforo verde/giallo/rosso.
- Schermi: telefono (barra in basso), tablet ≥720 px (barra laterale con icone), computer ≥1100 px (barra laterale con nomi, contenuto fino a 1000 px).
- Privacy e sicurezza: pagina in Altro (staff) e Profilo (famiglia).
- Demo installabile: cartella demo/ (stessa pagina del prototipo + manifest.webmanifest + sw.js + icone), indirizzo previsto https://tankizzu.github.io/-SportManager-/demo/. Separata dall'app vera (v0.1.0 nella radice). demo/index.html si genera con `python3 strumenti/crea_demo.py demo-X.Y.Z` dal prototipo: non modificarlo a mano.
Albero dei pulsanti sulla Whiteboard: fa ancora riferimento alla versione 1.

## 8. Fasi
0 Prototipo cliccabile · 1 Base (account società, Drive, privacy, demo) · 2 Società, ruoli, giocatori, gruppi, divise, stagioni · 3 Iscrizioni, quote, certificati, tessere, registro · 4 Partite · 5 Genitori e atleti · 6 File, notifiche, messaggi, sondaggi · 7 Allenamenti, palestre, presenze offline · 8 Esercizi e schemi · 9 Turni, camp, questionario · 10 Chat, ricevute detrazione.

## 9. Struttura del codice
```
gestione-societa/
├ index.html, css/, js/, sw.js, manifest.webmanifest, icons/   (PWA, v0.1.0)
├ apps-script/Codice.gs                                         (server, v0.1.0)
├ prototipo/index.html                                          (fase 0, dati finti)
├ docs/                                                         (guide passo passo)
└ PROJECT_STATUS.md · PROJECT_ARCHITECTURE.md · CHANGELOG.md
```

## 10. Storico
- 2026-11-28: proposta iniziale PWA + Supabase (archiviata, resta l'opzione per il futuro).
- 2026-11-29: versione 0.1.0 PWA + Apps Script con login Google (codice pronto, non ancora pubblicato).
