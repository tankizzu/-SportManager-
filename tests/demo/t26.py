from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg=b.new_page(viewport={"width":390,"height":844});pg.route("https://fonts.**",lambda r:r.abort())
    pg.goto("http://localhost:8781/index.html?stile=b");pg.click("[data-onb=google]");pg.wait_for_timeout(900);pg.click("[data-scegli='0']");pg.click("[data-onb=avanti]");pg.click("[data-onb=avanti]");pg.click("[data-onb=fine]");pg.wait_for_timeout(4300)
    print(pg.evaluate("""()=>[...document.querySelectorAll('main button,main a,main input,main select')].map(e=>{const b=e.getBoundingClientRect();return [e.className||e.tagName,Math.round(b.height),(e.textContent||'').trim().slice(0,20)]}).filter(x=>x[1]>0&&x[1]<44)"""))
    print(pg.evaluate("""()=>{const o=[];document.querySelectorAll('main *').forEach(e=>{const f=parseFloat(getComputedStyle(e).fontSize);if(f<12&&e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim()))o.push([e.className,f,e.textContent.trim().slice(0,15)])});return o.slice(0,6)}"""))
    b.close()
