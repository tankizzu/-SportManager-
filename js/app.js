// Gestione Società – logica dell'app (Fase 2: login + home)
(function () {
  "use strict";

  var CFG = window.CONFIG;
  var CHIAVE_TOKEN = "gs_token";
  var CHIAVE_TEMA = "gs_tema";
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Memoria locale (protetta: in alcuni contesti può fallire) ----------
  function leggi(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function scrivi(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function togli(k) { try { localStorage.removeItem(k); } catch (e) {} }

  // ---------- Viste ----------
  function mostra(vista) {
    ["vista-carico", "vista-login", "vista-home"].forEach(function (id) {
      $(id).hidden = id !== vista;
    });
    $("btn-esci").hidden = vista !== "vista-home";
  }
  var timerAvviso;
  function avviso(testo) {
    var el = $("avviso");
    el.textContent = testo; el.hidden = false;
    clearTimeout(timerAvviso);
    timerAvviso = setTimeout(function () { el.hidden = true; }, 4000);
  }

  // ---------- Tema: automatico → chiaro → scuro ----------
  var TEMI = ["auto", "chiaro", "scuro"];
  var ETICHETTE = { auto: "automatico", chiaro: "chiaro", scuro: "scuro" };
  function applicaTema(t) {
    if (t === "auto") document.documentElement.removeAttribute("data-tema");
    else document.documentElement.setAttribute("data-tema", t);
    $("btn-tema").title = "Tema: " + ETICHETTE[t];
    $("btn-tema").setAttribute("aria-label", "Tema: " + ETICHETTE[t] + ". Tocca per cambiare");
  }
  function cambiaTema() {
    var att = leggi(CHIAVE_TEMA) || "auto";
    var nuovo = TEMI[(TEMI.indexOf(att) + 1) % TEMI.length];
    scrivi(CHIAVE_TEMA, nuovo); applicaTema(nuovo);
    avviso("Tema " + ETICHETTE[nuovo]);
  }

  // ---------- Token Google ----------
  function scadenzaToken(jwt) {
    try {
      var p = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(decodeURIComponent(escape(atob(p)))).exp * 1000;
    } catch (e) { return 0; }
  }
  function tokenValido() {
    var t = leggi(CHIAVE_TOKEN);
    if (!t) return null;
    return scadenzaToken(t) - Date.now() > 60 * 1000 ? t : null;
  }

  // ---------- Chiamate al server (Apps Script) ----------
  // text/plain evita il controllo CORS preliminare che Apps Script non gestisce.
  function api(azione, dati) {
    var token = tokenValido();
    if (!token) return Promise.reject({ codice: "NON_AUTENTICATO" });
    return fetch(CFG.API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ azione: azione, token: token, dati: dati || {} })
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw { codice: res.codice, messaggio: res.messaggio };
        return res.dati;
      });
  }

  // ---------- Login ----------
  function alLogin(risposta) {
    scrivi(CHIAVE_TOKEN, risposta.credential);
    caricaHome();
  }
  function preparaGoogle() {
    if (!window.google || !google.accounts || !google.accounts.id) {
      setTimeout(preparaGoogle, 200); return;
    }
    google.accounts.id.initialize({
      client_id: CFG.GOOGLE_CLIENT_ID,
      callback: alLogin,
      auto_select: true,
      cancel_on_tap_outside: false,
      use_fedcm_for_prompt: true
    });
    google.accounts.id.renderButton($("google-btn"), {
      theme: document.documentElement.getAttribute("data-tema") === "scuro" ? "filled_black" : "outline",
      size: "large", text: "signin_with", shape: "pill", locale: "it"
    });
    avvio();
  }
  function mostraLogin(messaggio) {
    togli(CHIAVE_TOKEN);
    mostra("vista-login");
    $("login-errore").hidden = !messaggio;
    $("login-errore").textContent = messaggio || "";
    // Riaccesso automatico se l'utente aveva già dato il consenso
    try { google.accounts.id.prompt(); } catch (e) {}
  }
  function esci() {
    try { google.accounts.id.disableAutoSelect(); } catch (e) {}
    togli(CHIAVE_TOKEN);
    mostraLogin();
    avviso("Sei uscito");
  }

  // ---------- Home ----------
  var RUOLI = { presidente: "Presidente", dirigente: "Dirigente", dirigente_in_attesa: "Dirigente (in attesa di ok)", allenatore: "Allenatore", genitore: "Genitore", atleta: "Atleta" };
  function caricaHome() {
    mostra("vista-carico");
    api("io")
      .then(function (d) {
        $("nome-utente").textContent = d.profilo.nome_visualizzato;
        var lista = $("lista-squadre");
        lista.textContent = "";
        d.categorie.forEach(function (s) {
          var c = document.createElement("div");
          c.className = "card squadra";
          var n = document.createElement("strong"); n.textContent = s.nome;
          var r = document.createElement("span"); r.className = "ruolo"; r.textContent = RUOLI[s.ruolo] || s.ruolo;
          c.appendChild(n); c.appendChild(r); lista.appendChild(c);
        });
        $("vuoto-squadre").hidden = d.categorie.length > 0;
        mostra("vista-home");
      })
      .catch(function (err) {
        if (err && (err.codice === "NON_AUTENTICATO" || err.codice === "TOKEN_NON_VALIDO")) {
          mostraLogin(err.codice === "TOKEN_NON_VALIDO" ? "Accesso scaduto: accedi di nuovo." : "");
        } else {
          mostraLogin("Non riesco a contattare il server. Controlla la connessione e riprova.");
          console.error(err);
        }
      });
  }

  function avvio() {
    if (tokenValido()) caricaHome(); else mostraLogin();
  }

  // ---------- Suggerimento installazione iPhone ----------
  function suggerimentoIOS() {
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    var installata = window.navigator.standalone === true ||
      (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
    $("suggerimento-ios").hidden = !(ios && !installata);
  }

  // ---------- Partenza ----------
  $("versione").textContent = CFG.VERSIONE;
  applicaTema(leggi(CHIAVE_TEMA) || "auto");
  $("btn-tema").addEventListener("click", cambiaTema);
  $("btn-esci").addEventListener("click", esci);
  suggerimentoIOS();

  if (CFG.GOOGLE_CLIENT_ID.indexOf("INCOLLA") === 0 || CFG.API_URL.indexOf("INCOLLA") === 0) {
    mostra("vista-login");
    $("login-errore").hidden = false;
    $("login-errore").textContent = "Configurazione mancante: compila js/config.js.";
  } else {
    preparaGoogle();
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
