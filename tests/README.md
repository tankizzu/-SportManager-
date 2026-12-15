# Test

## tests/demo – prototipo con dati finti

Test con Playwright in Chrome, schermo da telefono (390×844). Ognuno stampa cosa ha visto e alla fine `errors []` se la pagina non ha dato errori.

Preparazione (una volta): `pip install playwright` e Chrome installato. Gli script usano `/usr/bin/google-chrome`: su un altro sistema cambia `executable_path` oppure toglilo per usare il Chromium di Playwright (`playwright install chromium`).

Uso:

```bash
cd prototipo && python3 -m http.server 8781   # terminale 1
python3 tests/demo/t28.py                     # terminale 2
```

| File | Cosa prova |
|---|---|
| `t23.py` | Immagine della partita da condividere |
| `t24.py` | Codici famiglia, richieste, tesseramento, convocazioni bloccate per chi non è tesserato |
| `t25.py`, `t26.py` | Finestre a comparsa, logo, statistiche (versioni 0.15–0.16) |
| `t27.py` | Stile B: riquadri della pagina Oggi, Home famiglia, Aspetto |
| `t28.py` | Accesso ospite: link, statistiche per numero, nessun nome, link dello staff |
| `schermate.py` | Salva le schermate principali in /tmp |

Indici dei ruoli di prova (`data-scegli` / `data-ctx`): 0 dirigente, 1 allenatore, 2 presidente, 3 ospite, 4 genitore, 5 atleta.

## tests/server – permessi del server (Apps Script)

Prova `apps-script/Codice.gs` senza Google, con un Foglio finto in memoria e solo dati finti. Serve solo Node.

```bash
node tests/server/permessi.js
```

Controlla: chi assegna i ruoli, chi vede quali categorie e quali campi (presidente, dirigente, allenatore, genitore, atleta, estraneo), "Categorie che vedi", rifiuti nel registro, nessuna email nei log, nessuna colonna non elencata nelle risposte. Non prova la verifica del token Google, che va provata sul server di prova vero.
