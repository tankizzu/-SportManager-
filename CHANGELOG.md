# CHANGELOG – Gestione Società (nome provvisorio)

## [0.19.1-demo] – 2026-12-15
### Cambiato
- L'allenatore di prova segue solo le categorie assegnate dal presidente (Under 13 e Under 15) e non ha "Categorie che vedi". Testi di "Chi sei?", "Categorie che vedi" e "Privacy e sicurezza" allineati ai nuovi permessi (codice fiscale solo presidenti e dirigenti).
### File
- prototipo/index.html, demo/index.html, demo/sw.js

## [server 0.2.0] – 2026-12-15
### Aggiunto
- Fase R1 dei dati riservati: ruoli assegnati dal presidente (presidente, dirigente, allenatore; più persone per categoria), "Categorie che vedi" del dirigente, legami famiglia.
- Controllo unico dei permessi sul server e **elenco dei campi ammessi per livello**: un dato non elencato non esce mai, nemmeno al presidente.
- Azioni: `categoria_crea`, `ruolo_assegna`, `ruolo_revoca`, `categoria_scegli` (richiesta del dirigente), `categoria_concedi` (ok o concessione del presidente), `atleti_categoria`. Una categoria in più dà tutti i dati solo con l'ok del presidente; prima, solo calendario e squadra. Registro delle operazioni e dei rifiuti, senza valori dei dati.
- `nominaPrimoPresidente` (una sola volta) e `creaDatiDiProva` (solo con AMBIENTE = prova).
- Test dei permessi senza Google: `node tests/server/permessi.js` (82 controlli, compresa la verifica del token Google).
- Protezioni: nessuna formula entra nel Foglio (anche dal nome dell'account Google), rifiuti nel registro al massimo uno ogni 10 minuti per persona, permessi ricontrollati dentro il blocco, email del profilo aggiornata a ogni accesso, email doppie rifiutate, ultimo presidente contato per persona, categorie archiviate e ragazzi ritirati esclusi.
- I legami famiglia (genitore → ragazzo) per ora si scrivono a mano nella scheda `legami_atleta`: l'azione arriva con i codici famiglia.
- **Sicurezza dell'account come requisito**: l'app risponde solo dopo `confermaSicurezzaAccount` (verifica in due passaggi, due persone con accesso, recupero della società; da ripetere ogni 180 giorni) e solo se il Foglio non è condiviso. `fermaApp` per le emergenze, con effetto immediato. Il presidente vede quanti giorni mancano alla prossima conferma.
- Tolto l'ultimo ruolo di dirigente, si cancellano anche le sue "Categorie che vedi"; una categoria in più si concede solo a un dirigente.
- Pulizia notturna (`installaPuliziaNotturna`): chi ha fatto l'accesso da più di 30 giorni senza ruolo né ragazzo collegato viene cancellato.
- Ogni testo scritto nel Foglio resta testo ("00" non diventa 0, niente formule).
- Scheda `violazioni`: registro delle violazioni dei dati, compilato dal presidente.
### Cambiato
- Schede `squadre` → `categorie`, `membri_squadra` → `ruoli`; nuove colonne `atleti.anno_nascita`, `atleti.ritirato_il`. Nessun server pubblicato, quindi nessun dato da spostare.
- L'allenatore vede solo la propria categoria.
- Testi che iniziano con = + - @ salvati come testo, non come formula.
### Tolto
- `creaSquadraDiProva`, che conteneva il nome di una società vera.
### File
- apps-script/Codice.gs, js/app.js, tests/server/permessi.js, tests/README.md, CLAUDE.md, docs/FASE1_GUIDA.md, docs/FASE2_GUIDA.md, PROJECT_ARCHITECTURE.md, PROJECT_STATUS.md, CHANGELOG.md

## [0.19.0-demo] – 2026-12-15
### Aggiunto
- **Accesso ospite senza codice** per nonni, zii e amici: un solo link per categoria (es. `?ospite=U15-7QX2`), niente account né codici personali.
- L'ospite vede solo **Calendario** e **Statistiche** (squadra e "Per numero": tocca un numero di maglia e vede punti e partite). Mai nomi, convocazioni, incarichi, certificati, quote o avvisi. Gli allenamenti compaiono come "a porte chiuse", senza palestra.
- Staff: in Squadra > categoria, riga "Link ospiti" con Manda su WhatsApp, Copia messaggio, Crea un nuovo link (il vecchio smette di funzionare) e Disattiva.
- Schermata di accesso: "Hai il link ospiti? Guarda calendario e statistiche". Link scaduto → avviso "chiedi quello nuovo alla società".
### File
- prototipo/index.html, demo/index.html, demo/sw.js, PROJECT_ARCHITECTURE.md, docs/PILOTA.md

## [0.18.0-demo] – 2026-12-12
### Cambiato
- Scelto lo stile **B Cruscotto**, ora l'unico: pagina Oggi con blocco in alto e 4 riquadri a numeri grandi; Home delle famiglie con i riquadri certificato, quote, presenze, punti; ora grande con il giorno sopra; stati con icona e parola; testo grigio più scuro (#545458 chiaro, #AEAEB2 scuro).
### Tolto
- "Stile di prova" in Aspetto, gli stili Attuale e A Essenziale con il loro codice; dalla pagina Oggi del dirigente "Da fare" a schede, "Questa settimana", "La tua squadra" e "Ultima partita" (l'ultima partita si vede scorrendo il blocco in alto, il resto è nei riquadri e in Prossimi giorni).
### File
- prototipo/index.html, demo/index.html, demo/sw.js

## [0.17.0-demo] – 2026-12-12
### Aggiunto (prova, da scegliere)
- Aspetto → "Stile di prova": Attuale, A Essenziale, B Cruscotto (anche con ?stile=a / ?stile=b nel link). Si ricorda sul dispositivo.
- In A e B: ora grande nel blocco in alto con il giorno sopra (Oggi, Domani, Mercoledì); stati con icona e parola (✓ ! ✕) oltre al colore; testo grigio più scuro (contrasto 7,5:1 invece di 5,1:1); puntini e link "Calendario" toccabili a 44 px; mese delle date a 12 px.
- A Essenziale, pagina Oggi: blocco in alto, Da fare con contatore e al massimo 3 righe con un pulsante ciascuna, Prossimi giorni. Famiglie: certificato e quote come righe con etichetta di stato.
- B Cruscotto, pagina Oggi: blocco in alto e 4 riquadri con numeri grandi (cose da fare, non possono giocare, da tesserare, richieste; per il presidente rate scadute), poi Prossimi giorni. Famiglie: 4 riquadri (certificato, quote, presenze, punti a partita).
### File
- prototipo/index.html, demo/index.html, demo/sw.js

## [0.16.1-demo] – 2026-12-11
### Corretto
- Sottotitolo della scheda del ragazzo: "tessera FIP …" invece di "tesserato, fip …".
### Mappa
- Whiteboard aggiornata: "Hai un codice?", richieste "Da sistemare", tesseramento (elenco e finestra), "Aggiungi un ragazzo", "Codice di accesso", "Aggiungi un figlio"; 14 schermate nuove.

## [0.16.0-demo] – 2026-12-11
### Aggiunto
- Codice famiglia (es. FAM-7K2Q): personale, uno per genitore, monouso, valido 14 giorni. Dalla scheda del ragazzo: "Crea un codice per un genitore", elenco dei codici con stato e "Rimanda"; finestra con il codice grande, "Manda per email", "Manda su WhatsApp" (messaggio già scritto), "Copia messaggio".
- "Aggiungi un ragazzo" (il + nella categoria): nome, maglia, categoria, tesseramento, genitore facoltativo. Se c'è il genitore parte subito il codice; altrimenti il ragazzo resta in archivio e il codice si crea quando serve.
- Tesseramento per ogni ragazzo: Tesserato (numero e data), Pratica in corso, Non tesserato. Scheda in cima al ragazzo con "Aggiorna tesseramento"; nella categoria la riga "Tesseramento 8/10" apre l'elenco diviso in Non tesserati, Pratica in corso, Tesserati.
- Squadra: riga "Da sistemare" con le richieste di accesso.
- Famiglie: in Profilo "Aggiungi un figlio con un codice".
### Cambiato
- Accesso di genitori e atleti: prima "Hai un codice?" (Entra); in alternativa "Chiedi l'accesso", poi "Ho ricevuto il codice".
- Richieste di accesso → "Da sistemare": se il ragazzo è già in archivio "Collega e manda il codice", se è un nome nuovo si sceglie la categoria e "Aggiungi e manda il codice".
- Chi non è tesserato non può giocare: finisce in "Non possono giocare" e non si può convocare (etichetta "Tessera").
### Corretto
- "2 rata scaduta" → "2 rate scadute"; presenze "NaN%" per un ragazzo appena aggiunto.
### File
- prototipo/index.html, demo/index.html, demo/sw.js

## [0.15.0-demo] – 2026-12-03
### Aggiunto
- Partita: "Condividi il risultato come immagine" (dopo la gara) e "Immagine della partita" (prima), sul modello di Calendari Basket: logo, risultato, parziali, migliori marcatori, punti per quarto e tabellino con i soli numeri di maglia. Pulsante Condividi (sul telefono apre la condivisione, sul computer scarica il PNG).
- Impostazioni staff: "Logo della società". Il logo compare in alto nelle schermate principali, nella barra laterale su tablet e computer, nella schermata di accesso, nell'icona della scheda del browser e al centro delle immagini; il colore delle immagini si adatta al colore del logo.
- Statistiche (di squadra, della famiglia, risultato della partita): all'apertura i numeri contano fino al valore, le barre crescono, i riquadri salgono. Con "riduci movimento" niente animazione.
### Cambiato
- Finestre a comparsa: si chiudono trascinandole in basso (dal bordo in alto, o dal contenuto quando è già in cima; col mouse dalla maniglia), toccando fuori, con Esc o con il gesto indietro. Aprirle e chiuderle non ridisegna più la schermata sotto.
### File
- prototipo/index.html, demo/index.html, demo/sw.js

## [0.14.0-demo] – 2026-12-03
### Cambiato
- Ruoli: tolta la segreteria. Dirigente assegnato alla sua categoria, con "Categorie che vedi" nelle impostazioni per aggiungere le altre; Allenatore e Presidente vedono tutte le categorie. "Chi sei?" ora propone Dirigente, Allenatore, Presidente, Genitore, Atleta. Testi di privacy e registro aggiornati.
- Configurazione iniziale: tolto il passo "Aspetto" (ora 4 passi). Il tema resta nelle impostazioni, automatico di base. Il consiglio "Mettila tra le app" è passato nell'ultimo passo.
- Home (staff, presidente, famiglie, atleta): il blocco in alto scorre tra impegno precedente, di oggi o prossimo, e successivo, con i puntini per sapere dove sei (toccabili, utili al computer). Il precedente mostra il risultato o "Inserisci risultato".
- Famiglie: la rata da pagare è una riga compatta (importo e scadenza); toccandola si apre la finestra con intestatario, IBAN, causale e importo da copiare.
### Corretto
- Pulsante "Distinta gara" nel blocco in alto: il testo era bianco su bianco.
### File
- prototipo/index.html, demo/index.html, demo/sw.js

## [0.13.0-demo] – 2026-12-03
### Aggiunto
- Referto, "Leggi con un'AI (facoltativo)": si fotografa solo il punteggio progressivo e i parziali (niente nomi), si copia il prompt per la propria AI (Claude, ChatGPT, Gemini), si incolla la risposta. L'app riempie parziali e canestri, segna in tratteggio le maglie non lette o non in squadra e non lascia salvare finché non sono completate a mano. Scelta "Noi siamo la squadra A/B".
- Impostazioni (staff e famiglie): "Notifiche sul telefono" con stato, pulsante "Attiva le notifiche" e notifica di prova; su iPhone senza app nella schermata Home spiega come installarla.
### Tolto
- "Calendario sul telefono" (Google Calendar): tutto passa dall'app.
### File
- prototipo/index.html, demo/index.html, demo/sw.js

## [0.12.0-demo] – 2026-12-03
### Aggiunto
- "Trascrivi dal referto" (livello 1, gratis e senza servizi esterni), tarato sul referto UISP/FIP:
  - foto del referto in alto, sempre visibile, con zoom (resta sul telefono finché non si salva);
  - 1. Risultato: parziali per periodo, totale calcolato;
  - 2. Canestri: griglia del punteggio progressivo (1…punti finali, periodi a colori, fine periodo sottolineata); tocchi il numero barrato e scegli la maglia scritta accanto; l'app calcola tiro libero / 2 / 3 punti dalla differenza;
  - 3. Falli: cinque riquadri "P" per giocatore e spunta "entrato";
  - controlli: punti assegnati = punteggio, canestri di fine periodo presenti, salti oltre 3 punti; "Salva nel tabellino" solo quando torna tutto.
- Entrate: "Trascrivi dal referto" nella pagina Risultato, in Altre azioni e nella sezione "Foto del referto" della partita.
### Note
- Provato con la foto di un referto vero (U12 del 28/11/2026): punti per giocatore ricostruiti dal progressivo, somma 16 uguale al risultato e ai parziali 6-6-2-2. La foto non è nel repository.

## [0.11.0-demo] – 2026-12-02
### Aggiunto (da Calendari Basket 2026/27)
- Scheda partita: Ritrovo modificabile (orario e luogo), Incarichi (segnapunti, cronometrista, addetto al campo; una persona per incarico a partita), Borsa pre-gara da spuntare, Foto del referto per le partite giocate.
- Incarichi ai genitori: chi viene scelto riceve un avviso; le famiglie vedono "I tuoi incarichi" in Home e nella partita; nuova scelta "Incarichi alle partite" negli avvisi.
- Calendario: loghi (iniziali) degli avversari nei giorni di partita; per chi segue più categorie, filtro "le mie squadre"; nel + "Messaggio della settimana per WhatsApp" e "Importa o aggiorna il calendario federale" (con differenze prima di salvare).
- Incroci (Altro): conflitti di orario tra le tue squadre e giorni con più impegni, anche di altre società (solo per te). I conflitti compaiono anche in "Da fare", insieme agli incarichi da assegnare.
- Prepara le squadre → Calendario → "Pause e regole": pause degli allenamenti (si annullano da soli con avviso alle famiglie) e regola "annulla l'allenamento nei giorni di partita".
- Palestre e orari: palestra di casa per categoria e vincolo da controllare.
- Impostazioni: "Promemoria delle gare" per lo staff (giorni prima per organizzare, poi a ridosso); "Calendario sul telefono" con scelta delle squadre per Google Calendar.
### Non incluso
- Partita in diretta: rimandata, manca il personale per gestirla.

## [0.10.1-demo] – 2026-12-02
### Corretto
- Gesto "indietro" del telefono (e tasto Indietro di Android e del browser): chiude un livello alla volta dentro l'app (finestra aperta → schermata precedente → scheda iniziale "Oggi"/"Home"); solo dalla schermata iniziale chiude l'app. Funziona anche nei passi della configurazione iniziale; dopo l'accesso il gesto non riporta alla configurazione.
- iPhone con app installata: iOS non ha il gesto indietro nelle app installate dal browser, quindi l'app ne aggiunge uno trascinando dal bordo sinistro (la schermata segue il dito).

## [0.10.0-demo] – 2026-12-02
### Modificato
- "Prepara la squadra" diventa "Prepara le squadre" (dirigente e segreteria), modificabile in ogni momento:
  - scelta della categoria in alto e "Nuova categoria" (nome dall'elenco o personalizzato, colore della copertina);
  - 5 passi per categoria sempre apribili, con lo stato calcolato dai dati: rosa, calendario, palestre e orari, famiglie collegate, staff;
  - "Nome e colore" (rinomina aggiorna ragazzi, partite, allenamenti e orari) e "Archivia categoria" con conferma.
- Palestre e orari: aggiungi orario con il +, tocca un orario per toglierlo.
- Staff per categoria: togli o invita con codice.
- Categoria senza ragazzi: messaggio con "Importa da foglio" e +; nella Squadra la copertina mostra "Da preparare".

## [0.9.2-demo] – 2026-12-02
### Corretto
- Disegno del campo nella copertina del prossimo impegno: cerchio di metà campo sulla linea di metà campo, fuori dall'area dei 3 punti; area, lunetta del tiro libero, linea da 3 con gli angoli, tabellone e canestro in proporzione.
### Modificato
- Tolta la scritta "Dettagli": si apre la partita o l'allenamento toccando la copertina; il pulsante dentro (Segna presenze, Scegli convocati, Distinta) resta e fa la sua azione.

## [0.9.1-demo] – 2026-12-02
### Modificato
- Barra in basso (telefono) sospesa come un blocco semitrasparente staccato dai bordi, con l'app che scorre dietro; la scheda attiva ha uno sfondo a pillola. Entra con un piccolo volo all'apertura, si rimpicciolisce (solo icone) scorrendo in giù e torna scorrendo in su. Su tablet e computer resta la barra laterale.

## [0.9.0-demo] – 2026-12-02
### Modificato
- Nuova grafica in stile iTunes (approvata dal mockup "Gestione Società – mockup stile iTunes"): testo di sistema, titoli grandi, sfondo bianco e gruppi grigio chiaro, rosso lampone come colore principale, barre semitrasparenti, pulsanti a pillola; tema scuro rifatto.
- Prossimo impegno come copertina blu con il disegno del campo; categorie come copertine quadrate colorate; "Da fare" come fila di schede che scorrono; impegni con riquadro della data.
### Aggiunto
- Palla da basket che rimbalza durante i caricamenti (accesso, preparazione della squadra, aggiornamento statistiche).
- Animazioni: campanella che oscilla quando ci sono cose da fare (anche "Avvisi" per le famiglie), numero che batte quando cresce, pulsanti che si abbassano al tocco, schermate che scorrono di lato, finestre che salgono con un piccolo rimbalzo, sezioni che si aprono scendendo, mese del calendario che scorre, spunta disegnata nei messaggi di conferma. Con "riduci movimento" attivo restano solo dissolvenze.

## [0.8.0-demo] – 2026-12-02
### Aggiunto
- Dati bancari nelle impostazioni di dirigente e segreteria: intestatario, IBAN (con controllo di validità), banca, causale con {rata}, {ragazzo}, {categoria}. Modifica nel registro, email al presidente.
- Per le famiglie, accanto a ogni rata da pagare: intestatario, IBAN, causale già compilata, importo, pulsanti "Copia".
### Modificato
- Calendario: "In arrivo" e "Partite giocate" (prima "Già fatti", ora solo partite) diventano sezioni che si aprono e chiudono.
- Squadra: categorie come riquadri quadrati affiancati (2 su telefono, 3 su tablet, 4 su computer) con i numeri del semaforo.
- Categoria: "Non possono giocare", "Da controllare", "A posto" si aprono e chiudono (aperta di partenza solo "Non possono giocare").

## [0.7.0-demo] – 2026-12-02
### Aggiunto
- Genitori con più figli: selettore Tutti / nome del figlio in Home, Calendario e Statistiche; calendario unico con il nome del figlio su ogni impegno; avvisi con il nome del figlio. Dati finti: Luca (Under 15) e Nicolò (Under 13), eventi Under 13.
- Più genitori o tutori per ragazzo (genitori separati): scheda del ragazzo con "Famiglia e persone collegate", referente per le quote, "Sospendi / Riattiva" con conferma.
- Delegati (nonni, chi accompagna): li aggiunge il genitore da solo, vedono solo calendario e convocazioni.
- Accesso con codice via email, in alternativa a Google.
- Avvisi anche via email (facoltativi), a un indirizzo scelto dalla persona: nella configurazione iniziale e nel Profilo.
- Pagina "Dove sono i dati": cosa sta su Drive, cosa solo sul computer della società, archiviazione a fine stagione, copia con Google Drive per desktop.
- Richiesta di accesso del secondo genitore; nella richiesta "Genitore / Tutore legale" e "Aggiungi un altro figlio".
### Note
- Sconto fratelli: da decidere con le società, quote ancora per ragazzo.

## [0.6.0-demo] – 2026-12-02
### Aggiunto
- Schermata di accesso all'apertura ("Continua con Google", sintesi privacy) e prima configurazione guidata in 5 passi: chi sei, codice invito (staff) o richiesta di accesso (famiglie), avvisi, aspetto, "tutto pronto" con i primi passi.
- Campanella "Da fare" in alto per lo staff: tutte le cose ancora da fare in una finestra a comparsa.
- Calendario mensile come in Calendari Basket (pallini per partite e allenamenti, annullati vuoti in rosso, tocco sul giorno = impegni del giorno), sotto "In arrivo" e "Già fatti".
- Pulsante tondo "+" (calendario e categoria) al posto di "Aggiungi".
- Squadra divisa per categorie; nella categoria i ragazzi sono raggruppati in "Non possono giocare", "Da controllare", "A posto".
- "Prepara la squadra" (dirigente): lista dei passi per partire.
- Impostazioni: "Calendario sul telefono", "Aspetto" (automatico, chiaro, scuro), "Esci".
- Dati finti per Under 13 e Under 12.
### Modificato
- "Oggi" alleggerita in sezioni: prossimo impegno, da fare (una riga), questa settimana, la tua squadra, ultima partita. La segreteria vede da fare e categorie.
- Tolti i filtri a pulsanti in Squadra e Calendario: in calendario la legenda Partite/Allenamenti accende e spegne i pallini.
- Il tema si cambia da Impostazioni, non più dall'intestazione.

## [0.5.0-demo] – 2026-12-02
### Aggiunto
- Versione per tablet e computer: da 720 px la barra in basso diventa una barra laterale; da 1100 px barra laterale con nomi e titolo, contenuto più largo. Le schede "da fare" si affiancano su 2 colonne (tablet) o 3 (computer). I fogli in basso diventano finestre al centro.
- Pagina "Installa l'app" con i passi anche per iPad, tablet Android e computer (Chrome/Edge).
- strumenti/crea_demo.py: crea demo/index.html dal prototipo e aggiorna la versione del service worker.
### Modificato
- demo/manifest.webmanifest: tolto il blocco in verticale, per usarla anche in orizzontale su tablet e computer.
- demo/sw.js: versione demo-0.5.0 (i dispositivi scaricano l'aggiornamento).

## [0.4.0-demo] – 2026-12-02
### Aggiunto
- Pagina "Privacy e sicurezza" (da Altro per lo staff, dal Profilo per le famiglie): cosa raccogliamo, chi vede cosa, protezioni, conservazione, diritti; per lo staff la lista "Prima di usarla davvero" (DPIA, informativa, incarichi, verifica in due passaggi, tempi di conservazione).
- Pagina "Installa sul telefono" con i passi per iPhone e Android e pulsante di installazione dove Chrome lo permette.
- Cartella demo/: versione installabile (PWA) della demo con manifest, service worker (funziona senza rete) e icone. Da pubblicare con GitHub Pages.
### Note
- Dati finti, niente viene salvato. La demo non usa account Google né server.

## [0.3.0-prototipo] – 2026-12-02
### Modificato
- prototipo/index.html (versione 3):
  - genitori e atleti in sola lettura: Home, Calendario, Statistiche, Avvisi; nuovo contesto "Atleta" (15 anni);
  - avvisi solo per certificato, rate e partite/allenamenti annullati o spostati, visibili solo alla famiglia interessata;
  - dirigente: richieste di accesso con "Accetta e collega" / "Rifiuta"; annulla e sposta avvisano tutte le famiglie;
  - dirigente e segreteria caricano i certificati;
  - risultato con parziali per quarto, controllo del totale del tabellino;
  - statistiche di squadra e del giocatore sul modello di Calendari Basket.
### Corretto
- Il messaggio a comparsa non cancella più i campi che si stanno compilando.
- PROJECT_ARCHITECTURE.md, PROJECT_STATUS.md aggiornati.

## [0.2.1-prototipo] – 2026-11-30
### Modificato
- prototipo/index.html riscritto (versione 2, più immediata):
  - schermata "Oggi" con schede da fare, un solo pulsante ciascuna, in ordine di urgenza;
  - staff con 4 schede: Oggi, Calendario (partite e allenamenti insieme), Squadra, Altro;
  - partita con un'azione principale che cambia col momento (Convoca, Promemoria, Distinta, Risultato); il resto in "Altre azioni";
  - voci di "Altro" diverse per ruolo (allenatore o segreteria);
  - squadra divisa a semaforo: non possono giocare, da controllare, a posto;
  - famiglia su una sola pagina: prossima partita con Sì/No/Forse grandi, poi solo le cose da fare;
  - primo avvio guidato "Prepara la squadra";
  - un solo pulsante principale per schermata.

## [0.2.0-prototipo] – 2026-11-30
### Aggiunto
- prototipo/index.html: prototipo cliccabile con dati finti (staff e famiglia, tema chiaro/scuro).
### Modificato
- PROJECT_ARCHITECTURE.md riscritto: app generica, account Google della società, Apps Script come server, offline, modello dati esteso, navigazione, 11 fasi.
- PROJECT_STATUS.md: fase 0 in corso.
### Note
- Nessun dato reale; il prototipo non salva niente.

## [0.1.0] – 2026-11-29
### Aggiunto
- App PWA: index.html, css/style.css, js/config.js, js/app.js, sw.js, manifest.webmanifest, icone.
- Login con Google (Google Identity Services), schermata "Le mie squadre", tema automatico/chiaro/scuro, suggerimento d'installazione su iPhone.
- apps-script/Codice.gs: server con verifica del token Google, creazione del profilo al primo accesso, elenco squadre, funzioni `setup` e `creaSquadraDiProva`.
- docs/FASE2_GUIDA.md.
### Modificato
- Nome della repo tenuto (`-Gestione-Societ-`); FASE1_GUIDA punto A saltato.

## [0.0.2] – 2026-11-29
### Modificato
- Test spostato tutto su Google (Apps Script + Foglio). Supabase rimandato.
- PROJECT_ARCHITECTURE.md: nuova sezione 1-bis con schema, limiti e contro.
- PROJECT_STATUS.md: decisioni, fasi 1 e 5, rischi.
- docs/FASE1_GUIDA.md: riscritta per Google (niente Supabase).

## [0.0.1] – 2026-11-28
### Aggiunto
- docs/FASE1_GUIDA.md: guida passo passo per GitHub, Supabase e login Google.
### Modificato
- PROJECT_STATUS.md: piano approvato, scelte provvisorie, Fase 0 completata.

## [0.0.0] – 2026-11-28
### Aggiunto
- PROJECT_ARCHITECTURE.md: confronto stack, login, modello dati, notifiche, privacy.
- PROJECT_STATUS.md: domande aperte e piano a fasi.
- CHANGELOG.md.
### Note
- Nessun codice: in attesa di approvazione del piano.
