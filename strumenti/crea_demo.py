"""Crea demo/index.html (versione installabile) partendo da prototipo/index.html.
Uso: python3 strumenti/crea_demo.py VERSIONE   (es. demo-0.5.0)
Aggiorna anche la versione nel service worker, così i dispositivi scaricano la nuova copia."""
import pathlib, re, sys

radice = pathlib.Path(__file__).resolve().parent.parent
versione = sys.argv[1]
s = (radice / "prototipo/index.html").read_text(encoding="utf-8")
testa = '''<title>Gestione Società – demo</title>
<meta name="theme-color" content="#FFFFFF">
<meta name="description" content="Demo dell'app per la società di basket: calendario, risultati, statistiche, certificati e quote.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Società demo">'''
assert "<title>Gestione Società – prototipo</title>" in s
s = s.replace("<title>Gestione Società – prototipo</title>", testa)
s = s.replace("</body>", '<script>if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){navigator.serviceWorker.register("sw.js").catch(()=>{})}</script>\n</body>')
(radice / "demo/index.html").write_text(s, encoding="utf-8")
sw = radice / "demo/sw.js"
sw.write_text(re.sub(r'const VERSIONE = "[^"]*";', f'const VERSIONE = "{versione}";', sw.read_text(encoding="utf-8")), encoding="utf-8")
print("demo/index.html creato,", versione)
