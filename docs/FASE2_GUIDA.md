# Fase 2 – Mettere online la prima versione (0.1.0)

Risultato finale: apri l'app dal telefono, accedi con Google e vedi "Ciao <nome>" e "Le mie squadre".
Tempo: 30–45 minuti, da PC. Se qualcosa non torna, mandami uno screenshot.

Prima di iniziare devi aver fatto la **Fase 1, punti B, C e D** (Foglio, progetto Apps Script, ID client). Il punto A (rinomina della repo) si salta.

Indirizzo dell'app: **https://tankizzu.github.io/-Gestione-Societ-/**

---

## 1. Incolla il codice del server
1. Apri il Foglio `Gestione Società – DATI` → **Estensioni** → **Apps Script**.
2. A sinistra c'è il file `Codice.gs`. Cancella tutto il suo contenuto.
3. Apri il file `apps-script/Codice.gs` dello zip (con Blocco note), copia tutto e incollalo.
4. Alla riga 9, sostituisci `INCOLLA_QUI_ID_CLIENT` con il tuo **ID client**. Lascia gli apici: `'1234-abc.apps.googleusercontent.com'`.
5. Salva con l'icona del dischetto (o Ctrl+S).

## 2. Crea le schede del Foglio
1. In alto, nel menu a tendina accanto a **Esegui**, scegli `setup` → **Esegui**.
2. Google chiede le autorizzazioni:
   - **Rivedi autorizzazioni** → scegli il tuo account.
   - "Google non ha verificato questa app" → **Avanzate** → **Vai a Gestione Società – Server (non sicuro)**.
     È normale: l'app è tua e non è pubblicata su un negozio.
   - **Consenti**.
3. Torna al Foglio: ora ci sono le schede `societa`, `categorie`, `profili`, … con le intestazioni in grassetto.

## 3. Pubblica il server come "App web"
1. In Apps Script, in alto a destra: **Esegui il deployment** → **Nuovo deployment**.
2. Accanto a "Seleziona tipo" clicca l'ingranaggio ⚙ → **App web**.
3. Compila:
   - Descrizione: `v0.1.0`
   - **Esegui come:** `Me (tua email)`
   - **Chi ha accesso:** `Chiunque`
     Serve perché anche i genitori possano usarla. Senza un accesso Google valido il server risponde "non valido", e il Foglio resta privato.
4. **Esegui il deployment** → copia l'**URL dell'app web** (finisce con `/exec`).
5. Prova: incolla l'URL nel browser. Devi vedere `{"ok":true,"messaggio":"Gestione Società: server attivo"}`.

## 4. Compila la configurazione dell'app
1. Nello zip apri `js/config.js` con Blocco note.
2. Sostituisci:
   - `INCOLLA_QUI_ID_CLIENT` → il tuo ID client
   - `INCOLLA_QUI_URL_APP_WEB` → l'URL `/exec` del punto 3
3. Salva. (Sono dati pubblici: possono stare su GitHub.)

## 5. Carica i file su GitHub
1. Apri https://github.com/tankizzu/-Gestione-Societ- → **Add file** → **Upload files**.
2. Dalla cartella estratta dello zip, **trascina tutto il contenuto** (cartelle `css`, `js`, `icons`, `docs`, `apps-script` e i file `index.html`, `manifest.webmanifest`, `sw.js`, `.md`).
   Usa Chrome sul PC: trascinando le cartelle, GitHub mantiene i percorsi.
3. In basso: messaggio `Versione 0.1.0` → **Commit changes**.
4. Controlla che `index.html` sia nella cartella principale della repo, non dentro un'altra cartella.

## 6. Attiva GitHub Pages
1. Nella repo: **Settings** → **Pages** (menu a sinistra).
2. Source: **Deploy from a branch** → Branch: `main`, cartella `/ (root)` → **Save**.
3. Aspetta 1–2 minuti e ricarica: in alto compare "Your site is live at …".

## 7. Prova
**Android (Chrome)**
1. Apri https://tankizzu.github.io/-Gestione-Societ-/ → **Accedi con Google**.
2. Devi vedere "Ciao <tuo nome>" e "Non sei ancora in nessuna squadra".
3. Menu ⋮ → **Installa app** (o "Aggiungi a schermata Home").

**Diventa presidente**
1. In Apps Script scegli la funzione `nominaPrimoPresidente` → **Esegui**. Funziona una volta sola: rende presidente l'account con cui hai fatto il primo accesso.
2. Ricarica l'app: devi vedere le categorie (all'inizio nessuna).

**Sicurezza dell'account (obbligatoria: senza, l'app risponde "società non pronta")**
1. Sull'account Google della società controlla, da https://myaccount.google.com/security :
   - **verifica in due passaggi attiva**, meglio con passkey o chiave di sicurezza;
   - **almeno due persone della società** con un proprio metodo di accesso registrato (passkey o telefono);
   - **email e telefono di recupero della società**, non di una persona sola.
2. Il Foglio `Gestione Società – DATI` **non deve essere condiviso** con nessuno (pulsante Condividi: solo il proprietario).
3. In Apps Script scegli `confermaSicurezzaAccount` → **Esegui**. Se il Foglio è condiviso si rifiuta e ti dice perché.
   La prima volta Google chiede anche il permesso di **vedere e gestire i file di Google Drive**: serve solo per controllare che il Foglio non sia condiviso. È un permesso ampio: per questo l'account della società deve contenere solo i file della società.
4. Va ripetuta **ogni 6 mesi**: quando scade, l'app si ferma finché non la riesegui.
5. **In caso di problemi** (account forse rubato, Foglio condiviso per errore): esegui subito `fermaApp`. L'app si ferma per tutti finché non rifai il punto 3.

**Pulizia notturna (una volta sola)**
1. Scegli `installaPuliziaNotturna` → **Esegui**. Ogni notte alle 3 cancella chi ha fatto l'accesso da più di 30 giorni senza un ruolo né un ragazzo collegato.

**Solo sul server di prova: dati finti**
1. In Apps Script: ⚙ **Impostazioni progetto** → **Proprietà dello script** → aggiungi `AMBIENTE` con valore `prova`.
2. Scegli la funzione `creaDatiDiProva` → **Esegui**.
3. Ricarica l'app: deve comparire **U15 prova – Presidente**. Sul server vero questa funzione si rifiuta di partire.

**iPhone (Safari)**
1. Apri lo stesso indirizzo → Condividi ⬆︎ → **Aggiungi alla schermata Home**.
2. Apri l'app dall'icona → **Accedi con Google**.
3. Scrivimi se il login su iPhone non va: è il punto da verificare in questa fase.

---

## Per gli aggiornamenti futuri del server
Quando ti mando un nuovo `Codice.gs`:
1. Incollalo come al punto 1.
2. **Esegui il deployment** → **Gestisci deployment** → matita ✏ → Versione: **Nuova versione** → **Esegui il deployment**.

L'URL resta lo stesso, quindi `config.js` non va toccato.
