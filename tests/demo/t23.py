from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg=b.new_page(viewport={"width":390,"height":844});pg.on("pageerror",lambda e:errs.append(str(e)));pg.route("https://fonts.**",lambda r:r.abort())
    pg.goto("http://localhost:8781/index.html");pg.click("[data-onb=google]");pg.wait_for_timeout(1000);pg.click("[data-scegli='0']")
    pg.click("[data-onb=avanti]");pg.click("[data-onb=avanti]");pg.click("[data-onb=fine]");pg.wait_for_timeout(4200)
    # finestra: chiusura senza ridisegnare
    pg.evaluate("document.querySelector('main').dataset.segno='x'")
    pg.click("header .bell");pg.wait_for_timeout(400);pg.keyboard.press("Escape");pg.wait_for_timeout(400)
    print("main non ridisegnato dopo Esc:",pg.evaluate("document.querySelector('main').dataset.segno==='x'"),"veli:",pg.locator(".veil").count())
    pg.click("header .bell");pg.wait_for_timeout(400);pg.mouse.click(195,60);pg.wait_for_timeout(400)
    print("dopo tocco fuori:",pg.evaluate("document.querySelector('main').dataset.segno==='x'"),pg.locator(".veil").count())
    pg.click("header .bell");pg.wait_for_timeout(400);r=pg.eval_on_selector(".sheet","e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+8]}")
    pg.mouse.move(*r);pg.mouse.down();pg.mouse.move(r[0],r[1]+60,steps=5);pg.wait_for_timeout(100);pg.screenshot(path="/tmp/drag.png");pg.mouse.move(r[0],r[1]+200,steps=5);pg.mouse.up();pg.wait_for_timeout(400)
    print("dopo trascinamento:",pg.evaluate("document.querySelector('main').dataset.segno==='x'"),pg.locator(".veil").count())
    pg.click("header .bell");pg.wait_for_timeout(400);pg.evaluate("history.back()");pg.wait_for_timeout(400)
    print("dopo indietro:",pg.evaluate("document.querySelector('main').dataset.segno==='x'"),pg.locator(".veil").count(), pg.evaluate("history.state"))
    # logo
    pg.click("nav [data-tab=altro]");pg.click("[data-act=logo]");pg.wait_for_timeout(300);pg.set_input_files("#logofile","/tmp/logo_test.png");pg.wait_for_timeout(600)
    print("logo:",pg.locator("header .hlogo").count(), pg.inner_text(".toast"));pg.screenshot(path="/tmp/logo1.png")
    # statistiche
    pg.click("[data-go=statistiche]");pg.wait_for_timeout(250);pg.screenshot(path="/tmp/st_a.png");pg.wait_for_timeout(1300);pg.screenshot(path="/tmp/st_b.png")
    print("vinte-perse finale:",pg.inner_text(".score b >> nth=0"))
    pg.click("main .list [data-go=partita] >> nth=0");pg.wait_for_timeout(300)
    pg.click("[data-act=grafica]");pg.wait_for_timeout(1500);print("immagine pronta:",pg.locator(".graf.pronta").count());pg.screenshot(path="/tmp/graf.png")
    src=pg.get_attribute("#grafimg","src");import base64;open("/tmp/graf_full.png","wb").write(base64.b64decode(src.split(",")[1]))
    with pg.expect_download() as dl: pg.click("[data-act=grafCondividi]")
    print("scaricata:",dl.value.suggested_filename)
    pg.keyboard.press("Escape");pg.wait_for_timeout(300)
    pg.click("[data-back]");pg.click("[data-back]");pg.click("nav [data-tab=calendario]");pg.click("[data-act=calVista][data-id=mese]");pg.click("[data-mese='1']");pg.click("[data-giorno='2026-12-06']");pg.click(".sheet .gch >> nth=0");pg.click(".sheet .gc.open [data-go=partita] >> nth=0");pg.wait_for_timeout(300)
    pg.click("[data-act=grafica]");pg.wait_for_timeout(1200);src=pg.get_attribute("#grafimg","src");open("/tmp/graf_pre.png","wb").write(base64.b64decode(src.split(",")[1]))
    b.close()
print("errors",errs)
