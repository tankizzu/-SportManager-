from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg=b.new_page(viewport={"width":390,"height":844});pg.on("pageerror",lambda e:errs.append(str(e)));pg.route("https://fonts.**",lambda r:r.abort())
    pg.goto("http://localhost:8781/index.html");pg.click("[data-onb=google]");pg.wait_for_timeout(900);pg.click("[data-scegli='0']");pg.click("[data-onb=avanti]");pg.click("[data-onb=avanti]");pg.click("[data-onb=fine]");pg.wait_for_timeout(4300)
    pg.screenshot(path="/tmp/f_oggi.png");print("kpi:",pg.locator(".kpi").count())
    pg.click(".kpi >> nth=1");pg.wait_for_timeout(300);print("kpi apre:",pg.inner_text("header h1"));pg.click("[data-back]")
    pg.click("[data-act=ruolo]");pg.click("[data-ctx='2']");pg.wait_for_timeout(4300);pg.screenshot(path="/tmp/f_pres.png")
    pg.click("[data-act=ruolo]");pg.click("[data-ctx='4']");pg.wait_for_timeout(4300);pg.screenshot(path="/tmp/f_home.png")
    pg.click("button.kpi >> nth=0");pg.wait_for_timeout(300);print("quote apre:",pg.inner_text(".sheet h2") if pg.locator(".sheet").count() else "niente");pg.keyboard.press("Escape")
    pg.click("[aria-label='Profilo e impostazioni']");pg.click("[data-act=aspetto]");pg.wait_for_timeout(300);print("aspetto:",pg.inner_text(".sheet").replace("\n"," | "))
    b.close()
print("errors",errs)
