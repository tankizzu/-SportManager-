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
| `t29.py` | Calendario sul modello di Calendari Basket: elenco, rinviate, Condividi, avviso, Segna annullata, Modifica, mese, genitore e ospite (telefono e computer). Altro browser: `CHROME=/percorso python3 tests/demo/t29.py` |
| `schermate.py` | Salva le schermate principali in /tmp |

Indici dei ruoli di prova (`data-scegli` / `data-ctx`): 0 dirigente, 1 allenatore, 2 presidente, 3 ospite, 4 genitore, 5 atleta.
