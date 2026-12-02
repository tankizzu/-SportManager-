/**
 * Gestione Società – "server" su Google Apps Script (Fase 2)
 *
 * Da incollare nel progetto Apps Script collegato al Foglio
 * "Gestione Società – DATI". Il Foglio NON va condiviso con nessuno.
 *
 * Unica cosa da compilare: CLIENT_ID qui sotto (è pubblico, non è un segreto).
 */
const CLIENT_ID = 'INCOLLA_QUI_ID_CLIENT';

// Schede del Foglio = tabelle (stessi nomi previsti per un futuro passaggio a Supabase)
const SCHEMA = {
  societa:            ['id', 'nome', 'creata_il'],
  squadre:            ['id', 'societa_id', 'nome', 'stagione', 'archiviata'],
  profili:            ['id', 'nome_visualizzato', 'email', 'creato_il', 'ultimo_accesso'],
  membri_squadra:     ['squadra_id', 'profilo_id', 'ruolo', 'entrato_il'],
  atleti:             ['id', 'squadra_id', 'nome_breve', 'numero_maglia'],
  legami_atleta:      ['atleta_id', 'profilo_id', 'tipo'],
  inviti:             ['codice', 'squadra_id', 'ruolo', 'scade_il', 'usi_max', 'usi', 'creato_da', 'revocato'],
  eventi:             ['id', 'squadra_id', 'tipo', 'inizio', 'ritrovo', 'luogo', 'avversario', 'note', 'creato_da', 'annullato'],
  risposte:           ['evento_id', 'atleta_id', 'stato', 'nota', 'risposto_da', 'aggiornato_il'],
  promemoria_inviati: ['evento_id', 'inviato_da', 'inviato_il', 'destinatari'],
  consensi:           ['profilo_id', 'versione_informativa', 'accettato_il']
};

/* ================= DA ESEGUIRE A MANO DALL'EDITOR ================= */

/** 1) Esegui UNA volta: crea le schede con le intestazioni. Si può rieseguire senza danni. */
function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(SCHEMA).forEach(function (nome) {
    let sh = ss.getSheetByName(nome);
    if (!sh) sh = ss.insertSheet(nome);
    const col = SCHEMA[nome];
    sh.getRange(1, 1, 1, col.length).setValues([col]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  const vuoto = ss.getSheetByName('Foglio1') || ss.getSheetByName('Sheet1');
  if (vuoto && ss.getSheets().length > 1) ss.deleteSheet(vuoto);
  Logger.log('Schede pronte: ' + Object.keys(SCHEMA).join(', '));
}

/**
 * 2) SOLO PER IL TEST: dopo aver fatto il primo accesso dall'app,
 * crea "Bulldogs Rignano › U15" e ti mette come allenatore.
 */
function creaSquadraDiProva() {
  const email = Session.getEffectiveUser().getEmail();
  const profilo = trova_('profili', function (r) { return r.email === email; })[0];
  if (!profilo) throw new Error('Prima accedi una volta dall\'app con ' + email);
  const ora = new Date().toISOString();
  const societaId = Utilities.getUuid();
  const squadraId = Utilities.getUuid();
  aggiungi_('societa', { id: societaId, nome: 'Bulldogs Rignano', creata_il: ora });
  aggiungi_('squadre', { id: squadraId, societa_id: societaId, nome: 'U15', stagione: '2026/27', archiviata: false });
  aggiungi_('membri_squadra', { squadra_id: squadraId, profilo_id: profilo.id, ruolo: 'allenatore', entrato_il: ora });
  Logger.log('Creata squadra di prova U15 con te come allenatore.');
}

/* ================= PUNTI DI INGRESSO DELL'APP WEB ================= */

/** Apri l'URL /exec nel browser: se vedi "ok" lo script è pubblicato. */
function doGet() {
  return json_({ ok: true, messaggio: 'Gestione Società: server attivo' });
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents || '{}');
    const utente = verificaToken_(req.token);
    if (!utente) return json_({ ok: false, codice: 'TOKEN_NON_VALIDO', messaggio: 'Accesso non valido o scaduto' });

    const azioni = { io: azioneIo_ };
    const fn = azioni[req.azione];
    if (!fn) return json_({ ok: false, codice: 'AZIONE_SCONOSCIUTA' });
    return json_({ ok: true, dati: fn(utente, req.dati || {}) });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, codice: 'ERRORE_SERVER', messaggio: 'Errore del server' });
  }
}

/* ================= AZIONI ================= */

/** Restituisce il profilo (lo crea al primo accesso) e le squadre dell'utente. */
function azioneIo_(utente) {
  const ora = new Date().toISOString();
  const profilo = conBlocco_(function () {
    const sh = foglio_('profili');
    const righe = leggiTutto_('profili');
    const idProfilo = 'g_' + utente.sub; // prefisso: il Foglio non trasforma l'id in numero
    const i = righe.findIndex(function (r) { return r.id === idProfilo; });
    if (i === -1) {
      const nuovo = {
        id: idProfilo,
        nome_visualizzato: utente.given_name || utente.name || 'Utente',
        email: utente.email,
        creato_il: ora,
        ultimo_accesso: ora
      };
      aggiungi_('profili', nuovo);
      return nuovo;
    }
    const colUltimo = SCHEMA.profili.indexOf('ultimo_accesso') + 1;
    sh.getRange(i + 2, colUltimo).setValue(ora);
    return righe[i];
  });

  const membri = trova_('membri_squadra', function (r) { return r.profilo_id === profilo.id; });
  const squadre = leggiTutto_('squadre');
  const lista = membri.map(function (m) {
    const s = squadre.find(function (q) { return q.id === m.squadra_id; });
    return s && String(s.archiviata) !== 'true' ? { id: s.id, nome: s.nome, ruolo: m.ruolo } : null;
  }).filter(Boolean);

  return {
    profilo: { nome_visualizzato: profilo.nome_visualizzato },
    squadre: lista
  };
}

/* ================= SICUREZZA ================= */

/**
 * Verifica il token Google: firmato da Google, emesso per la NOSTRA app,
 * email verificata, non scaduto. Il risultato resta in cache 30 minuti
 * per risparmiare chiamate (limite 20.000 al giorno).
 */
function verificaToken_(token) {
  if (!token || typeof token !== 'string' || token.length > 4096) return null;
  const chiave = 'tok_' + Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
  const cache = CacheService.getScriptCache();
  const inCache = cache.get(chiave);
  if (inCache) {
    const u = JSON.parse(inCache);
    return u.exp * 1000 > Date.now() ? u : null;
  }
  const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token),
    { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return null;
  const info = JSON.parse(r.getContentText());
  const valido = info.aud === CLIENT_ID &&
    (info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com') &&
    String(info.email_verified) === 'true' &&
    Number(info.exp) * 1000 > Date.now();
  if (!valido) return null;
  const utente = { sub: info.sub, email: info.email, name: info.name, given_name: info.given_name, exp: Number(info.exp) };
  const secondi = Math.min(1800, Math.max(1, Math.floor(utente.exp - Date.now() / 1000)));
  cache.put(chiave, JSON.stringify(utente), secondi);
  return utente;
}

/* ================= FUNZIONI DI SERVIZIO ================= */

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function foglio_(nome) {
  const sh = SpreadsheetApp.getActive().getSheetByName(nome);
  if (!sh) throw new Error('Scheda mancante: ' + nome + ' (esegui setup)');
  return sh;
}
function leggiTutto_(nome) {
  const valori = foglio_(nome).getDataRange().getValues();
  const col = valori.shift() || [];
  return valori.map(function (riga) {
    const o = {};
    col.forEach(function (c, i) { o[c] = riga[i] instanceof Date ? riga[i].toISOString() : riga[i]; });
    return o;
  });
}
function trova_(nome, filtro) { return leggiTutto_(nome).filter(filtro); }
function aggiungi_(nome, obj) {
  foglio_(nome).appendRow(SCHEMA[nome].map(function (c) { return obj[c] === undefined ? '' : obj[c]; }));
}
function conBlocco_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}
