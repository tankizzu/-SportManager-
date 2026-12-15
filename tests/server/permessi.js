// Test dei permessi del server (apps-script/Codice.gs) con un Foglio finto in memoria.
// Uso: node tests/server/permessi.js   (serve solo Node, nessuna libreria)
// Solo dati finti. Il token Google è sostituito: ogni "token" è l'id di una persona di prova.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

/* ---------- Finti servizi di Google ---------- */
function creaAmbiente() {
  const fogli = {};
  function foglio(nome) {
    const righe = [];
    return {
      righe,
      getDataRange: () => ({ getValues: () => righe.map(r => r.slice()) }),
      getRange: (r, c, nr, nc) => ({
        setValues: v => { v.forEach((riga, i) => { righe[r - 1 + i] = righe[r - 1 + i] || []; riga.forEach((x, j) => { righe[r - 1 + i][c - 1 + j] = x; }); }); return { setFontWeight: () => {} }; },
        setValue: x => { righe[r - 1][c - 1] = x; }
      }),
      appendRow: r => righe.push(r.slice()),
      deleteRow: n => righe.splice(n - 1, 1),
      setFrozenRows: () => {}
    };
  }
  const ss = {
    getSheetByName: n => fogli[n] || null,
    insertSheet: n => (fogli[n] = foglio(n)),
    getSheets: () => Object.values(fogli),
    deleteSheet: () => {}
  };
  const log = [];
  const ctx = {
    SpreadsheetApp: { getActive: () => ss },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    CacheService: { getScriptCache: () => ({ get: () => null, put: () => {} }) },
    Utilities: { getUuid: (() => { let n = 0; return () => 'id' + (++n); })() },
    ContentService: { createTextOutput: t => ({ testo: t, setMimeType() { return this; } }), MimeType: { JSON: 'json' } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => (k === 'AMBIENTE' ? 'prova' : null) }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'societa@esempio.test' }) },
    Logger: { log: () => {} },
    console: { error: m => log.push(String(m)), log: () => {} },
    Date, JSON, Object, String, Math, Number, Error
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../../apps-script/Codice.gs'), 'utf8'), ctx);
  // Token finto: "tok:<sub>:<email>"
  ctx.verificaToken_ = t => {
    if (typeof t !== 'string' || !t.startsWith('tok:')) return null;
    const [, sub, email] = t.split(':');
    return { sub, email, given_name: 'Prova ' + sub, exp: Date.now() / 1000 + 3600 };
  };
  ctx.setup();
  return { ctx, fogli, log };
}

const { ctx, fogli, log } = creaAmbiente();
function chiama(chi, azione, dati) {
  const tok = chi ? 'tok:' + chi + ':' + chi + '@esempio.test' : 'nessuno';
  return JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ token: tok, azione, dati }) } }).testo);
}
function righe(nome) { return ctx.leggiTutto_(nome); }

let ok = 0, ko = 0;
function verifica(descr, cond) {
  if (cond) { ok++; console.log('  ok   ' + descr); } else { ko++; console.log('  NO   ' + descr); }
}
function negato(r) { return r.ok === false && r.codice === 'NEGATO' && r.dati === undefined; }

/* ---------- Persone di prova: primo accesso ---------- */
['pres', 'dir15', 'dir17', 'all15', 'gen1', 'ath2', 'estraneo'].forEach(p => chiama(p, 'io'));
ctx.Session.getEffectiveUser = () => ({ getEmail: () => 'pres@esempio.test' });
ctx.nominaPrimoPresidente();

console.log('Ruoli e categorie');
const u15 = chiama('pres', 'categoria_crea', { nome: 'U15', stagione: '2026/27' }).dati.id;
const u17 = chiama('pres', 'categoria_crea', { nome: 'U17', stagione: '2026/27' }).dati.id;
verifica('il presidente crea le categorie', u15 && u17);
verifica('un dirigente non crea categorie', negato(chiama('dir15', 'categoria_crea', { nome: 'X', stagione: '2026/27' })));
verifica('un estraneo non si assegna ruoli', negato(chiama('estraneo', 'ruolo_assegna', { email: 'estraneo@esempio.test', ruolo: 'presidente' })));
chiama('pres', 'ruolo_assegna', { email: 'dir15@esempio.test', ruolo: 'dirigente', categoria_id: u15 });
chiama('pres', 'ruolo_assegna', { email: 'dir17@esempio.test', ruolo: 'dirigente', categoria_id: u17 });
chiama('pres', 'ruolo_assegna', { email: 'all15@esempio.test', ruolo: 'allenatore', categoria_id: u15 });
verifica('un dirigente non assegna ruoli', negato(chiama('dir15', 'ruolo_assegna', { email: 'all15@esempio.test', ruolo: 'dirigente', categoria_id: u17 })));
verifica('ruolo su categoria inesistente rifiutato', chiama('pres', 'ruolo_assegna', { email: 'dir15@esempio.test', ruolo: 'dirigente', categoria_id: 'non-esiste' }).codice === 'DATI_NON_VALIDI');
verifica('ruolo sconosciuto rifiutato', chiama('pres', 'ruolo_assegna', { email: 'dir15@esempio.test', ruolo: 'admin', categoria_id: u15 }).codice === 'DATI_NON_VALIDI');
verifica('non si toglie l\'ultimo presidente', chiama('pres', 'ruolo_revoca', { email: 'pres@esempio.test', ruolo: 'presidente' }).codice === 'ULTIMO_PRESIDENTE');
verifica('nominaPrimoPresidente non funziona due volte', (() => { try { ctx.nominaPrimoPresidente(); return false; } catch (e) { return true; } })());

/* ---------- Ragazzi finti ---------- */
const A = (id, cat, nome, maglia, anno) => ctx.aggiungi_('atleti', { id, categoria_id: cat, nome_breve: nome, numero_maglia: maglia, anno_nascita: anno, ritirato_il: '' });
A('a1', u15, 'Giocatore 1', 4, 2012); A('a2', u15, 'Giocatore 2', 5, 2011); A('a3', u17, 'Giocatore 3', 7, 2010);
ctx.aggiungi_('legami_atleta', { atleta_id: 'a1', profilo_id: 'g_gen1', tipo: 'genitore' });
ctx.aggiungi_('legami_atleta', { atleta_id: 'a2', profilo_id: 'g_ath2', tipo: 'se_stesso' });

console.log('Chi vede cosa');
const io = chi => chiama(chi, 'io').dati;
verifica('il presidente vede tutte le categorie', io('pres').categorie.length === 2 && io('pres').presidente === true);
verifica('il dirigente U15 vede solo U15', JSON.stringify(io('dir15').categorie.map(c => c.nome)) === '["U15"]');
verifica('l\'allenatore U15 vede solo U15', JSON.stringify(io('all15').categorie.map(c => c.nome + ':' + c.ruolo)) === '["U15:allenatore"]');
verifica('il genitore vede la categoria del figlio', JSON.stringify(io('gen1').categorie.map(c => c.nome + ':' + c.ruolo)) === '["U15:genitore"]');
verifica('un estraneo non vede categorie', io('estraneo').categorie.length === 0);

const lista = (chi, cat) => chiama(chi, 'atleti_categoria', { categoria_id: cat });
const pres = lista('pres', u15).dati;
verifica('presidente: anno di nascita visibile', pres.every(a => a.anno_nascita));
const all = lista('all15', u15).dati;
verifica('allenatore: vede nomi e anno della sua categoria', all.length === 2 && all.every(a => a.nome_breve && a.anno_nascita));
verifica('allenatore: niente U17', negato(lista('all15', u17)));
verifica('dirigente U15: niente U17', negato(lista('dir15', u17)));
const gen = lista('gen1', u15).dati;
const mio = gen.find(a => a.id === 'a1');
const altro = gen.find(a => a.id !== 'a1');
verifica('genitore: il proprio figlio con nome e anno', mio && mio.nome_breve === 'Giocatore 1' && mio.anno_nascita === 2012);
verifica('genitore: gli altri solo col numero di maglia', altro && JSON.stringify(Object.keys(altro)) === '["numero_maglia"]');
verifica('genitore: niente altra categoria', negato(lista('gen1', u17)));
verifica('atleta: sé stesso con nome', lista('ath2', u15).dati.some(a => a.id === 'a2' && a.nome_breve));
verifica('estraneo: rifiutato', negato(lista('estraneo', u15)));
verifica('categoria inesistente: stessa risposta di un rifiuto', negato(lista('dir15', 'non-esiste')));

console.log('Categorie che vedi');
verifica('l\'allenatore non può sceglierne', negato(chiama('all15', 'categoria_scegli', { categoria_id: u17, vedi: true })));
chiama('dir15', 'categoria_scegli', { categoria_id: u17, vedi: true });
verifica('il dirigente U15 dopo la scelta vede U17 con tutti i dati', (lista('dir15', u17).dati || []).some(a => a.anno_nascita));
chiama('pres', 'ruolo_revoca', { email: 'dir15@esempio.test', ruolo: 'dirigente', categoria_id: u15 });
verifica('tolto il ruolo di dirigente, le categorie scelte non valgono più', negato(lista('dir15', u17)) && negato(lista('dir15', u15)));

console.log('Sicurezza');
verifica('token non valido rifiutato', chiama(null, 'io').codice === 'TOKEN_NON_VALIDO');
verifica('azione sconosciuta rifiutata', chiama('pres', 'leggiTutto_', { nome: 'profili' }).codice === 'AZIONE_SCONOSCIUTA');
verifica('azione "constructor" rifiutata', chiama('pres', 'constructor', {}).codice === 'AZIONE_SCONOSCIUTA');
chiama('pres', 'categoria_crea', { nome: '=IMPORTXML("x")', stagione: '2026/27' });
verifica('una formula non entra nel Foglio', righe('categorie').every(c => !String(c.nome).startsWith('=')));
const reg = righe('registro');
verifica('i rifiuti finiscono nel registro', reg.some(r => r.esito === 'negato' && r.profilo_id === 'g_estraneo'));
verifica('le assegnazioni di ruolo finiscono nel registro', reg.some(r => r.azione === 'ruolo_assegna:allenatore'));
const tutto = JSON.stringify(reg) + log.join('\n');
verifica('nessuna email né nome nel registro e nei log', !/@esempio\.test|Giocatore/.test(tutto));
// Una colonna in più nel Foglio (come un futuro codice fiscale) non deve mai uscire.
const atl = fogli.atleti.righe; atl[0].push('codice_fiscale'); for (let i = 1; i < atl.length; i++) atl[i].push('FINTO' + i);
const risposte = JSON.stringify([lista('pres', u15), lista('all15', u15), lista('gen1', u15), chiama('pres', 'io')]);
verifica('una colonna non elencata nel server non esce mai, nemmeno al presidente', risposte.indexOf('FINTO') === -1 && risposte.indexOf('codice_fiscale') === -1);
console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exit(ko ? 1 : 0);
