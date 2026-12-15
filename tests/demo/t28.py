from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg=b.new_page(viewport={"width":390,"height":844});pg.on("pageerror",lambda e:errs.append(str(e)));pg.route("https://fonts.**",lambda r:r.abort())
    pg.goto("http://localhost:8781/index.html");pg.click("[data-onb=ospite]");pg.wait_for_timeout(1500)
    print("tabs:",pg.locator("nav.tabs button").all_inner_texts(),"| titolo:",pg.inner_text("header h1").replace("\n"," "))
    t=pg.inner_text("main");print(" palestra visibile?:","Palestra" in t or "PalaZ" in t,"| porte chiuse:","porte chiuse" in t);pg.screenshot(path="/tmp/o_cal.png")
    pg.click("nav [data-tab=ostat]");pg.wait_for_timeout(1300);pg.screenshot(path="/tmp/o_sq.png")
    pg.click("[data-onum]:not([data-onum='0'])");pg.wait_for_timeout(300);print(" per numero:",pg.inner_text("header h1").replace("\n"," "));pg.screenshot(path="/tmp/o_num.png")
    pg.click("main .list [data-go=partita] >> nth=0");pg.wait_for_timeout(300);t=pg.inner_text("main");print(" partita nomi?:","Luca" in t or "Davide" in t,"| incarichi?:","Incarichi" in t)
    pg.click("[data-act=infoOspite]");pg.wait_for_timeout(300);print(" info:",pg.inner_text(".sheet h2"))
    # link diretto
    pg.goto("http://localhost:8781/index.html?ospite=U13-K4PD");pg.wait_for_timeout(500);print("link U13:",pg.inner_text("header h1").replace("\n"," "))
    pg.goto("http://localhost:8781/index.html?ospite=SBAGLIATO");pg.wait_for_timeout(500);print("link sbagliato:",pg.inner_text("main.onb h1"),"|",pg.inner_text(".toast") if pg.locator(".toast").count() else "-")
    # staff: link ospiti
    pg.goto("http://localhost:8781/index.html");pg.click("[data-onb=google]");pg.wait_for_timeout(900);pg.click("[data-scegli='0']");pg.click("[data-onb=avanti]");pg.click("[data-onb=avanti]");pg.click("[data-onb=fine]");pg.wait_for_timeout(1700)
    pg.click("nav [data-tab=squadra]");pg.click("[data-id='Under 15']");pg.click("[data-act=linkOspiti]");pg.wait_for_timeout(300);print("staff link:",pg.inner_text(".codbig"));pg.screenshot(path="/tmp/o_link.png")
    pg.click("[data-act=rigeneraOspiti]");pg.wait_for_timeout(300);print(" nuovo:",pg.inner_text(".codbig"))
    # genitore indice nuovo
    pg.goto("http://localhost:8781/index.html");pg.click("[data-onb=google]");pg.wait_for_timeout(900);pg.click("[data-scegli='4']");print("genitore s2:",pg.inner_text("main.onb h1"))
    b.close()
print("errors",errs)
