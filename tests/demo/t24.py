from playwright.sync_api import sync_playwright
errs=[]
def staff(pg,k=0):
    pg.goto("http://localhost:8781/index.html");pg.click("[data-onb=google]");pg.wait_for_timeout(1000);pg.click(f"[data-scegli='{k}']")
    pg.click("[data-onb=avanti]");pg.click("[data-onb=avanti]");pg.click("[data-onb=fine]");pg.wait_for_timeout(1600)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg=b.new_page(viewport={"width":390,"height":844});pg.on("pageerror",lambda e:errs.append(str(e)));pg.route("https://fonts.**",lambda r:r.abort())
    # famiglia con codice
    pg.goto("http://localhost:8781/index.html");pg.click("[data-onb=google]");pg.wait_for_timeout(1000);pg.click("[data-scegli='4']")
    print("fam s2:",pg.inner_text("main.onb h1"));pg.click("[data-onb=richiedi]");print(" richiedi:",pg.inner_text("main.onb h1"));pg.click("[data-onb=indietro]");print(" indietro:",pg.inner_text("main.onb h1"))
    pg.click("[data-onb=richiedi]");pg.click("[data-onb=invia]");print(" inviata:",pg.inner_text("main.onb h1"));pg.click("[data-onb=hoCodice]");print(" ho codice:",pg.inner_text("main.onb h1"))
    pg.click("[data-onb=codice]");pg.wait_for_timeout(200);print(" dopo codice:",pg.inner_text("main.onb h1"),"|",pg.inner_text(".toast"))
    pg.click("[data-onb=avanti]");pg.click("[data-onb=fine]");pg.wait_for_timeout(1600)
    pg.click("[aria-label='Profilo e impostazioni']");pg.click("[data-act=codFamiglia]");pg.wait_for_timeout(300);print(" codFam sheet:",pg.inner_text(".sheet h2"));pg.click("[data-act=codFamOk]");pg.wait_for_timeout(200);print(" ",pg.inner_text(".toast"))
    # staff
    staff(pg,0)
    pg.click("nav [data-tab=squadra]");pg.wait_for_timeout(200);print("squadra da sistemare:",pg.inner_text("main .list .row b"))
    pg.click("[data-go=richieste]");pg.wait_for_timeout(200);print(" card:",pg.locator("main article.card").count())
    pg.click("article.card >> nth=1 >> [data-act=accettaReq]");pg.wait_for_timeout(300);print(" sheet:",pg.inner_text(".sheet h2"),pg.inner_text(".codbig"));pg.screenshot(path="/tmp/cod.png")
    pg.keyboard.press("Escape");pg.wait_for_timeout(300);print(" rimaste:",pg.locator("main article.card").count())
    pg.click("[data-back]");pg.click("[data-id='Under 15']");pg.wait_for_timeout(200);print("cat tess row:",pg.inner_text("[data-go=tesseramento]").replace("\n"," | "))
    pg.click("[data-go=tesseramento]");pg.wait_for_timeout(200);print(" tess view:",pg.inner_text("main")[:200].replace("\n"," | "));pg.screenshot(path="/tmp/tessv.png")
    pg.click("main [data-act=tess] >> nth=0");pg.wait_for_timeout(300);pg.select_option("#tsst","ok");pg.fill("#tsnum","FIP 7654321");pg.click("[data-act=tessOk]");pg.wait_for_timeout(300)
    print(" dopo salva:",pg.inner_text(".toast"),"|",pg.inner_text("main")[:160].replace("\n"," | "))
    pg.click("[data-back]");pg.wait_for_timeout(200)
    pg.click(".fab");pg.wait_for_timeout(300);pg.fill("#ngn","Mario Rossi");pg.fill("#ngm","21");pg.fill("#ngg","Papà di Mario");pg.click("[data-act=nuovoGiocOk]");pg.wait_for_timeout(300);print("nuovo:",pg.inner_text(".sheet h2"));pg.keyboard.press("Escape");pg.wait_for_timeout(300)
    print(" sub cat:",pg.inner_text("header").replace("\n"," | "))
    pg.click("text=#21 Mario Rossi");pg.wait_for_timeout(300);print(" giocatore:",pg.inner_text("main")[:400].replace("\n"," | "));pg.screenshot(path="/tmp/gioc.png",full_page=True)
    pg.click("[data-act=creaCod]");pg.wait_for_timeout(300);pg.fill("#cdper","Mamma di Mario");pg.click("[data-act=creaCodOk]");pg.wait_for_timeout(300);print(" crea:",pg.inner_text(".codbig"));pg.keyboard.press("Escape");pg.wait_for_timeout(300);print(" codici:",pg.locator("[data-act=rimandaCod]").count())
    # convocati
    pg.click("nav [data-tab=calendario]");pg.click("[data-act=calVista][data-id=mese]");pg.click("[data-mese='1']");pg.click("[data-giorno='2026-12-06']");pg.click(".sheet .gch >> nth=0");pg.click(".sheet .gc.open [data-go=partita] >> nth=0");pg.click("text=Scegli convocati >> nth=0");pg.wait_for_timeout(200)
    print("convoca disabilitati:",pg.locator("[data-conv]:disabled").count(),pg.locator(".tick .pill").all_inner_texts())
    b.close()
print("errors",errs)
