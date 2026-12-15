# CLAUDE.md – Gestione Società (SportManager)

Istruzioni per Claude Code. Leggile all'inizio di ogni sessione.

## Cos'è

PWA gratuita per società di basket giovanile, generica (nessun nome di società nel codice).
Funzioni: calendario, allenamenti, partite, convocazioni, presenze, statistiche, tesseramento, certificati, quote, avvisi.
Accessi:
- **Staff:** presidente (tutto, assegna i ruoli), dirigente (la sua categoria più quelle scelte, codice fiscale compreso), allenatore (la sua categoria, senza codice fiscale). Dal server 0.2.0; il prototipo mostra ancora l'allenatore su tutte le categorie.
- **Famiglie e atleti dai 14 anni:** solo lettura, con il codice famiglia.
- **Ospiti:** un link per categoria; solo calendario e statistiche per numero di maglia.

- Demo con dati finti: https://tankizzu.github.io/-SportManager-/demo/
- Prova ospite: https://tankizzu.github.io/-SportManager-/demo/?ospite=U15-7QX2

## Chi è il fondatore

- Non è un programmatore. Spiegazioni semplici, in italiano, istruzioni passo passo e verificabili.
- Allena e dirige in due società di basket giovanile, separate: l'app deve andare bene per entrambe.
- Quando gli consegni un aggiornamento di file, dagli **solo i file nuovi o modificati**, con gli stessi percorsi.

## Regole di lavoro (dal Project "App Società Sportiva")

1. Prima capire, poi un piano breve, **poi aspettare l'ok**, poi sviluppare solo quello approvato.
2. Una domanda alla volta quando manca un'informazione importante.
3. Non toccare parti non coinvolte nella richiesta.
4. Gratis: niente servizi o dipendenze a pagamento. Se uno servisse davvero, va spiegato il perché, indicato il costo e valutata l'alternativa gratuita.
5. Non inventare API, impostazioni o comportamenti: per cose che cambiano, controlla la documentazione ufficiale.
6. Segnala sempre rischi e limiti.
7. A fine lavoro: cosa è cambiato, cosa resta da fare, documenti aggiornati.

## Sicurezza (non negoziabile)

- **Permessi verificati sul server**, mai solo nell'app. Nessuno deve vedere dati di altri cambiando indirizzo, parametri o richieste.
- **Minori:** raccogliere il minimo indispensabile (GDPR). Nel pilota niente file sanitari né dati bancari.
- **Nessuna credenziale o chiave segreta** nel codice dell'app o nel repo.
- **Niente numero di telefono** per l'accesso: Google o codice via email.
- Ogni modifica che tocca accessi, ruoli, codici, dati dei minori o il server passa dall'agente `security-reviewer`. Un problema grave blocca il rilascio.

## Dove sono le cose

| Percorso | Cosa |
|---|---|
| `prototipo/index.html` | Prototipo completo (un solo file, JS senza librerie, dati finti). È la versione di riferimento per il design |
| `demo/` | Demo installabile, generata da `strumenti/crea_demo.py` |
| `index.html`, `js/`, `css/`, `sw.js`, `manifest.webmanifest` | App vera v0.1 (login Google), mai provata su dispositivi |
| `apps-script/Codice.gs` | Server v0.1 su Google Apps Script (CLIENT_ID ancora segnaposto) |
| `docs/FASE1_GUIDA.md`, `docs/FASE2_GUIDA.md` | Guide passo passo per il server |
| `docs/PILOTA.md`, `docs/PILOTA_FEEDBACK.md` | Piano del primo test con poche persone (proposta da approvare) e tabella delle segnalazioni |
| `PROJECT_STATUS.md` | Stato attuale |
| `PROJECT_ARCHITECTURE.md` | Decisioni prese (tabella §2), modello dati, ruoli |
| `CHANGELOG.md` | Storico delle versioni |
| `tests/demo/` | Test Playwright del prototipo (vedi `tests/README.md`) |
| `.claude/agents/` | Agenti del progetto |

Questi file del repo sono la **fonte di verità**. I documenti nel Project claude.ai "App Società Sportiva" (docs/*.md del 7 nov 2026) sono superati, tranne `docs/PILOTA.md` e `claude/PROMPT_CHAT.md`.

## Agenti (`.claude/agents/`)

| Agente | Quando |
|---|---|
| `code-architect` | Prima di ogni funzione nuova o modifica su più parti: consegna un piano, non scrive codice |
| `code-reviewer` | Dopo ogni modifica, prima del rilascio |
| `security-reviewer` | Accesso, ruoli, codici, minori, documenti, email, server; prima di ogni rilascio del pilota |
| `test-engineer` | Dopo ogni modifica: test Playwright di tutti i ruoli, test dei permessi, checklist per i telefoni |
| `release-manager` | Versione pronta: numero, CHANGELOG, service worker, tag, istruzioni. Mai sulla repo ufficiale o sul server vero senza ok esplicito del fondatore |
| `pilot-feedback` | Ogni settimana durante il pilota: smista le segnalazioni senza dati personali |

Gli agenti propongono, il fondatore decide. Flusso tipico: `code-architect` → ok del fondatore → sviluppo → `test-engineer` + `code-reviewer` (+ `security-reviewer`) → `release-manager`.

## Comandi

```bash
# provare il prototipo in locale
cd prototipo && python3 -m http.server 8781    # poi http://localhost:8781/index.html

# test (con il server sopra acceso, da un altro terminale)
python3 tests/demo/t28.py

# rigenerare la demo dopo aver modificato il prototipo (aumenta la versione)
python3 strumenti/crea_demo.py demo-0.19.1
```

Commit con messaggio in italiano. Push su `main`: GitHub Pages pubblica la demo in 1–2 minuti.

## Prototipo: come è fatto

- Stato in `D` (dati) e `S` (schermo). Viste `V.nome()` restituiscono `{t,sub,h}`. Azioni `A.nome()`. Clic gestiti con attributi `data-*` (`data-go`, `data-act`, `data-tab`…) e poi `render()`.
- Finestre a comparsa: `sheet({k:...})`. Un'azione che cambia dati dentro una finestra chiama `render()` e restituisce `false`.
- Contesti di prova in `D.contesti` (indici: 0 dirigente U15, 1 allenatore, 2 presidente, 3 ospite, 4 genitore, 5 atleta). `ruolo()` = `ctx().tipo`: `dir` (dirigente e allenatore; l'allenatore ha `tutte:true`), `pres`, `ospite`, `fam` (genitore e atleta).
- Stile unico B "Cruscotto": riquadri `.kpis/.kpi`, stati `chip()`, ora grande `.when2`. Rosso lampone `#FA2D48`, tema chiaro/scuro automatico. Bersagli di tocco almeno 44 px, testo almeno 12 px.

## Prossimi passi

1. Approvazione del piano pilota (`docs/PILOTA.md`), poi le decisioni aperte una alla volta: **categoria e persone**, account Google della società, nome della repo ufficiale, durata.
2. F1 del pilota: estendere `apps-script/Codice.gs` (piano con `code-architect` prima di scrivere codice).
3. Ancora da fare:
   - prova della demo su Android e iPhone veri;
   - aggiornare la mappa sulla Whiteboard (stile B e ospiti);
   - sconto fratelli;
   - lettura automatica dei documenti (Drive OCR).
