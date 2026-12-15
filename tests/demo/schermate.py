from playwright.sync_api import sync_playwright
O="/home/claude/lavagna/shots3/";errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    def nuova():
        pg=b.new_page(viewport={"width":390,"height":844});pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.route("https://fonts.**",lambda r:r.abort());pg.goto("http://localhost:8781/index.html");pg.wait_for_timeout(200);return pg
    def snap(pg,n,w=500): pg.wait_for_timeout(w);pg.screenshot(path=O+n+".png")
    def esc(pg): pg.keyboard.press("Escape");pg.wait_for_timeout(350)
    pg=nuova();pg.click("[data-onb=google]");pg.wait_for_timeout(1000);snap(pg,"chi")
    pg.click("[data-scegli='4']");snap(pg,"codfam");pg.click("[data-onb=richiedi]");snap(pg,"rich");pg.click("[data-onb=invia]");snap(pg,"inviata")
    pg.click("[data-onb=hoCodice]");pg.click("[data-onb=codice]");pg.click("[data-onb=avanti]");pg.click("[data-onb=fine]");pg.wait_for_timeout(4300)
    pg.click("[aria-label='Profilo e impostazioni']");snap(pg,"prof");pg.click("[data-act=codFamiglia]");snap(pg,"codfam2");pg.close()
    pg=nuova();pg.click("[data-onb=google]");pg.wait_for_timeout(1000);pg.click("[data-scegli='0']");pg.click("[data-onb=avanti]");pg.click("[data-onb=avanti]");pg.click("[data-onb=fine]");pg.wait_for_timeout(4300)
    pg.click("nav [data-tab=squadra]");snap(pg,"sq");pg.click("[data-go=richieste]");snap(pg,"req");pg.click("article.card >> nth=1 >> [data-act=accettaReq]");snap(pg,"codice");esc(pg);pg.click("[data-back]")
    pg.click("[data-id='Under 15']");snap(pg,"cat");pg.click("[data-go=tesseramento]");snap(pg,"tessv");pg.click("main [data-act=tess] >> nth=1");snap(pg,"tess");esc(pg);pg.click("[data-back]")
    pg.click(".fab");snap(pg,"nuovog");esc(pg)
    pg.click("[data-apri='cat:Under 15:ko']") if pg.locator("[data-apri='cat:Under 15:ko'][aria-expanded=false]").count() else None
    pg.click("text=Davide S. >> nth=0");pg.wait_for_timeout(300);pg.evaluate("scrollTo(0,260)");snap(pg,"rag")
    b.close()
print("errors",errs)
