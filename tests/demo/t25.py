from playwright.sync_api import sync_playwright
import json
errs=[];R={}
MET="""()=>{const m=document.querySelector('main');const H=innerHeight-90;let chars=0,minf=99,small=0,inter=0;
 const w=document.createTreeWalker(m,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.textContent.trim();if(!t)continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect();if(b.bottom<0||b.top>H||b.width==0)continue;chars+=t.length;const fs=parseFloat(getComputedStyle(n.parentElement).fontSize);if(fs<minf)minf=fs}
 m.querySelectorAll('button,a,input,select,label.tick').forEach(e=>{const b=e.getBoundingClientRect();if(b.width==0||b.top>H||b.bottom<0)return;inter++;if(b.height<44)small++});
 return {caratteri:chars,font_minimo:minf,toccabili:inter,toccabili_sotto_44:small,altezza_pagina:Math.round(m.scrollHeight||document.body.scrollHeight)}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for st in ["","a","b"]:
        for scheme in ["light","dark"]:
            pg=b.new_page(viewport={"width":390,"height":844},color_scheme=scheme);pg.on("pageerror",lambda e:errs.append(str(e)));pg.route("https://fonts.**",lambda r:r.abort())
            q="?stile="+st if st else "?stile="
            pg.goto("http://localhost:8781/index.html"+q);pg.evaluate("try{localStorage.clear()}catch(e){}")
            pg.goto("http://localhost:8781/index.html"+q);pg.click("[data-onb=google]");pg.wait_for_timeout(900);pg.click("[data-scegli='0']");pg.click("[data-onb=avanti]");pg.click("[data-onb=avanti]");pg.click("[data-onb=fine]");pg.wait_for_timeout(4300)
            nm=st or "att"
            pg.screenshot(path=f"/tmp/stili/oggi_{nm}_{scheme}.png")
            if scheme=="light":
                R[f"oggi_{nm}"]=pg.evaluate(MET);pg.screenshot(path=f"/tmp/stili/oggi_{nm}_full.png",full_page=True)
                pg.click("[data-act=ruolo]");pg.click("[data-ctx='3']");pg.wait_for_timeout(4300)
                R[f"home_{nm}"]=pg.evaluate(MET);pg.screenshot(path=f"/tmp/stili/home_{nm}_light.png");pg.screenshot(path=f"/tmp/stili/home_{nm}_full.png",full_page=True)
                pg.click("[data-act=ruolo]");pg.click("[data-ctx='2']");pg.wait_for_timeout(4300);pg.screenshot(path=f"/tmp/stili/pres_{nm}_light.png")
            pg.close()
    b.close()
print(json.dumps(R,indent=0,ensure_ascii=False));print("errors",errs)
