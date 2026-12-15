"""Calendario (modulo da Calendari Basket): elenco, scheda, rinviata, Condividi, avviso, Segna annullata, Modifica, mese, ruoli.
Uso: con il prototipo servito su http://localhost:8781 (vedi tests/README.md)."""
import os, sys
from playwright.sync_api import sync_playwright

CHROME = os.environ.get("CHROME", "/usr/bin/google-chrome")
URL = "http://localhost:8781/index.html"
errs, ko = [], []

def ok(cond, cosa):
    print(("  ok   " if cond else "  NO   ") + cosa)
    if not cond: ko.append(cosa)

def entra(pg, i):
    pg.goto(URL); pg.click("[data-onb=google]"); pg.wait_for_timeout(900); pg.click(f"[data-scegli='{i}']")
    for _ in range(6):
        if pg.locator("[data-onb=fine]").count(): pg.click("[data-onb=fine]"); break
        if pg.locator("[data-onb=avanti]").count(): pg.click("[data-onb=avanti]")
        elif pg.locator("[data-onb=entra]").count(): pg.click("[data-onb=entra]")
        else: break
        pg.wait_for_timeout(200)
    pg.wait_for_timeout(1700)
    if pg.locator("nav.tabs").count() == 0: pg.evaluate("()=>{}")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    for w, h, nome in [(390, 844, "telefono"), (1440, 900, "computer")]:
        print("==", nome)
        pg = b.new_page(viewport={"width": w, "height": h}); pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.route("https://fonts.**", lambda r: r.abort())
        entra(pg, 0)
        pg.click("nav [data-tab=calendario]"); pg.wait_for_timeout(300)
        t = pg.inner_text("main")
        ok("Prossima partita" in t, "elenco con la prossima partita in alto")
        ok(pg.locator(".gc .rv:has-text('Nuova data')").count() == 1, "partita rinviata anche alla data di prima, con la nuova data")
        ok("Riunione genitori" in t, "evento (riunione) in elenco")
        # scheda della partita spostata
        pg.click(".gc[data-id=p2] .gch"); pg.wait_for_timeout(100)
        bt = pg.locator(".gc[data-id=p2] .acts .btn").all_inner_texts()
        ok(bt[:4] == ["Modifica", "Condividi", "Risultato e referto", "Segna annullata"], "pulsanti nell'ordine di Calendari Basket: " + ", ".join(bt))
        ok("Rinviata: era" in pg.inner_text(".gc[data-id=p2]"), "alla nuova data: 'Rinviata: era …'")
        pg.click(".gc[data-id=p2] [data-act=calCondividi]"); pg.click(".sheet [data-act=calAvviso]")
        av = pg.input_value("#calmsg"); ok("*SPOSTATA* 🔁" in av and "Nuova data:" in av, "avviso per genitori (spostata)")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
        pg.click(".gc[data-id=p2] [data-act=calCondividi]"); pg.click(".sheet [data-act=calMsg]")
        ms = pg.input_value("#calmsg"); ok(ms.startswith("🏀 *Under 15") and "🆚" in ms and "📍" in ms, "messaggio WhatsApp come Calendari Basket")
        ok("wa.me/?text=" in pg.get_attribute("#calwa", "href"), "WhatsApp senza numero preimpostato")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
        # nota solo staff
        pg.click(".gc[data-id=p1] .gch"); ok("Solo staff" in pg.inner_text(".gc[data-id=p1]"), "il dirigente vede la nota solo staff")
        # segna annullata -> avviso aperto da solo
        pg.click(".gc[data-id=p1] [data-act=calAnnulla]"); pg.wait_for_timeout(200)
        ok("Annullare la partita?" in pg.inner_text(".sheet"), "Segna annullata chiede conferma (l'avviso parte a tutte le famiglie)")
        pg.click("[data-act=confermaOk]"); pg.wait_for_timeout(200)
        ok("*ANNULLATA* ❌" in pg.input_value("#calmsg"), "Segna annullata apre l'avviso per i genitori")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
        ok(pg.locator(".gc.x[data-id=p1]").count() == 1, "partita annullata barrata")
        # modifica: sposto una partita
        pg.click(".gc[data-id=p1] .gch") if pg.locator(".gc.open[data-id=p1]").count() == 0 else None
        pg.click(".gc[data-id=p1] [data-act=calAnnulla]"); pg.wait_for_timeout(200)
        pg.click(".gc[data-id=p1] .gch") if pg.locator(".gc.open[data-id=p1]").count() == 0 else None
        pg.click(".gc[data-id=p1] [data-act=calModifica]"); pg.fill("#ce-data", ""); pg.click("[data-act=calSalva]"); ok(pg.locator("#ceerr:not([hidden])").count() == 1, "Modifica: data vuota non accettata")
        pg.fill("#ce-data", "2026-12-07"); pg.click("[data-act=calSalva]"); pg.wait_for_timeout(200)
        ok("SPOSTATA" in pg.input_value("#calmsg"), "Modifica con un'altra data: avviso pronto")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
        ok(pg.locator(".gc[data-id='p1~r']").count() == 1, "dopo la modifica la partita resta anche alla data di prima")
        # filtri e ricerca
        pg.click(".cft"); pg.click("[data-calf=train]"); ok(pg.locator(".gc.tr:not(:has(.bdg.ev))").count() == 0, "filtro: senza allenamenti (gli eventi restano)")
        pg.click("[data-calf=train]"); pg.click("main h1, header h1"); ok(pg.locator("#cfp[hidden]").count() == 1, "i filtri si chiudono toccando fuori")
        pg.fill("#calq", "Basket Nord"); pg.wait_for_timeout(100); ok(pg.locator(".gc").count() >= 1 and pg.locator(".chero").count() == 0, "ricerca per testo")
        pg.fill("#calq", "")
        # mese
        pg.click("[data-act=calVista][data-id=mese]"); pg.click("[data-mese='1']"); pg.wait_for_timeout(200)
        ok(pg.locator(".cal2 [data-giorno='2026-12-11'] .logo.lx").count() == 1, "mese: logo barrato alla data di prima")
        pg.click("[data-giorno='2026-12-13']"); pg.wait_for_timeout(300)
        ok("1 partita" in pg.inner_text(".sheet h2"), "finestra del giorno con il conteggio: " + pg.inner_text(".sheet h2").replace("\n", " "))
        pg.screenshot(path=f"/tmp/t29-{nome}-mese.png")
        pg.keyboard.press("Escape")
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), "niente scorrimento orizzontale")
        # genitore: niente modifiche, niente note staff
        pg.click("[data-act=ruolo]"); pg.click("[data-ctx='4']"); pg.wait_for_timeout(600); pg.click("nav [data-tab=calendario]"); pg.click("[data-act=calVista][data-id=elenco]"); pg.wait_for_timeout(300)
        pg.click(".gc[data-id=p1] .gch"); bt = pg.locator(".gc[data-id=p1] .acts .btn").all_inner_texts()
        ok("Modifica" not in bt and "Segna annullata" not in bt and "Condividi" in bt, "genitore: solo Condividi e Mappa (" + ", ".join(bt) + ")")
        ok("Solo staff" not in pg.inner_text("main") and "divise di riserva" not in pg.inner_text("main"), "genitore: niente nota dello staff")
        ok(pg.locator(".fab").count() == 0, "genitore: niente pulsante +")
        # ospite
        pg.goto(URL + "?ospite=U15-7QX2"); pg.wait_for_timeout(500); t = pg.inner_text("main")
        ok("porte chiuse" in t and "Palestra 1" not in t and "Palestra 2" not in t, "ospite: allenamenti senza palestra")
        pg.click(".gc[data-id=p1] .gch"); ok(pg.locator(".gc[data-id=p1] [data-act=calCondividi]").count() == 0 and "Fonte" not in pg.inner_text(".gc[data-id=p1]"), "ospite: niente Condividi, niente fonte e note")
        pg.screenshot(path=f"/tmp/t29-{nome}-ospite.png")
        pg.close()
    b.close()
print("errors", errs)
print("falliti", ko)
sys.exit(1 if errs or ko else 0)
