# Fase 1 – Preparazione account Google (niente codice)

Tempo: circa 20–30 minuti, meglio da PC, con l'account Google che userai per l'app.
Se un pulsante ha un nome diverso da quello scritto qui, fermati e mandami uno screenshot.

🔒 = segreto, non incollarlo mai in chat né su GitHub. ✅ = puoi mandarmelo.

---

## A. ~~Rinomina il repository~~ SALTATO: il nome `-Gestione-Societ-` resta così
Il nome attuale `-Gestione-Societ-` è nato dalla "à" e darebbe un indirizzo brutto (`tankizzu.github.io/-Gestione-Societ-/`).
1. Apri https://github.com/tankizzu/-Gestione-Societ- → **Settings** (in alto, ingranaggio).
2. In **General**, campo **Repository name**: scrivi `gestione-societa` → **Rename**.
3. L'indirizzo dell'app sarà `https://tankizzu.github.io/gestione-societa/`.
   GitHub reindirizza da solo il vecchio link.

---

## B. Il Foglio-database
1. Vai su drive.google.com → **Nuovo** → **Fogli Google** → **Foglio di lavoro vuoto**.
2. Rinominalo: `Gestione Società – DATI`.
3. **Non condividerlo con nessuno.** Lo leggerà solo lo script, che gira come te.
4. Lascialo vuoto: le schede (societa, categorie, eventi, …) le crea lo script in Fase 2.

## C. Il progetto Apps Script (il "server")
1. Dal Foglio: menu **Estensioni** → **Apps Script**.
2. In alto a sinistra clicca su "Progetto senza titolo" → rinomina `Gestione Società – Server` → **Rinomina**.
3. Chiudi la scheda. Il codice da incollare e la pubblicazione come "App web" arrivano in Fase 2, con istruzioni passo passo.

---

## D. Login con Google (Client ID)
Usa un **progetto Google Cloud nuovo**, separato da Strafobico.
1. Vai su console.cloud.google.com → selettore progetti in alto → **Nuovo progetto** → nome `gestione-societa` → **Crea**, poi selezionalo.
2. Menu ☰ → **Google Auth Platform** (o "API e servizi → Schermata consenso OAuth") → **Inizia**:
   - Nome app: `Gestione Società`. Email di assistenza: la tua.
   - Pubblico/Audience: **Esterno**.
   - Email di contatto: la tua → accetta le condizioni → **Crea**.
3. Sezione **Pubblico/Audience** → **Pubblica app** → conferma (stato "In produzione").
   Senza questo passaggio entrano solo i tester aggiunti a mano. Con solo nome ed email non serve la verifica di Google.
4. Sezione **Client** → **Crea client**:
   - Tipo di applicazione: **Applicazione web**. Nome: `gestione-societa-web`.
   - **Origini JavaScript autorizzate** → **Aggiungi URI** → `https://tankizzu.github.io`
   - **URI di reindirizzamento autorizzati**: lascia vuoto.
   - **Crea**.
5. Copia:
   - ✅ **ID client** (finisce con `.apps.googleusercontent.com`). È pubblico e va nell'app.
   - 🔒 **Client secret**: non serve, non copiarlo da nessuna parte.

---

## E. Cosa mandarmi
- ✅ Conferma del nuovo nome del repo
- ✅ ID client
- ✅ Conferma che Foglio e progetto Apps Script esistono (non serve il link)

Con questi dati preparo la Fase 2: scheletro dell'app, login Google, tema chiaro/scuro, codice dello script da incollare e guida alla pubblicazione.
