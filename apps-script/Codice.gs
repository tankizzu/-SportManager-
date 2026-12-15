/**
 * Gestione Società – "server" su Google Apps Script (v0.2.0, fase R1: ruoli e permessi)
 *
 * Da incollare nel progetto Apps Script collegato al Foglio
 * "Gestione Società – DATI" sull'account Google della società.
 * Il Foglio NON va condiviso con nessuno: tutti passano dall'app.
 *
 * Unica cosa da compilare: CLIENT_ID qui sotto (è pubblico, non è un segreto).
 */
const CLIENT_ID = 'INCOLLA_QUI_ID_CLIENT';

// Schede del Foglio = tabelle (stessi nomi previsti per un futuro passaggio a un altro database)
const SCHEMA = {
  societa:            ['id', 'nome', 'creata_il'],
  categorie:          ['id', 'societa_id', 'nome', 'stagione', 'archiviata', 'creata_da', 'creata_il'],
  profili:            ['id', 'nome_visualizzato', 'email', 'creato_il', 'ultimo_accesso'],
  // ruolo: presidente (categoria_id vuoto) | dirigente | allenatore. Li assegna solo un presidente.
  ruoli:              ['profilo_id', 'ruolo', 'categoria_id', 'assegnato_da', 'assegnato_il'],
  // "Categorie che vedi" di un dirigente: la chiede lui (in attesa) o la concede il presidente.
  // Finché manca l'ok del presidente vede solo calendario e squadra (livello 1).
  categorie_scelte:   ['profilo_id', 'categoria_id', 'scelta_il', 'approvata_da', 'approvata_il'],
  atleti:             ['id', 'categoria_id', 'nome_breve', 'numero_maglia', 'anno_nascita', 'ritirato_il'],
  // tipo: genitore | tutore | se_stesso
  legami_atleta:      ['atleta_id', 'profilo_id', 'tipo'],
  inviti:             ['codice', 'categoria_id', 'ruolo', 'scade_il', 'usi_max', 'usi', 'creato_da', 'revocato'],
  eventi:             ['id', 'categoria_id', 'tipo', 'inizio', 'ritrovo', 'luogo', 'avversario', 'note', 'creato_da', 'annullato'],
  risposte:           ['evento_id', 'atleta_id', 'stato', 'nota', 'risposto_da', 'aggiornato_il'],
  promemoria_inviati: ['evento_id', 'inviato_da', 'inviato_il', 'destinatari'],
  consensi:           ['profilo_id', 'versione_informativa', 'accettato_il'],
  // Registro: chi ha fatto cosa. Mai il valore di un dato, solo il riferimento.
  registro:           ['quando', 'profilo_id', 'azione', 'oggetto', 'esito'],
  // Registro delle violazioni dei dati (obbligatorio anche quelle non notificate). Lo compila il presidente a mano.
  violazioni:         ['scoperta_il', 'cosa_e_successo', 'dati_coinvolti', 'quante_persone', 'rischio',
                       'notificata_garante_il', 'famiglie_avvisate_il', 'misure_prese', 'compilato_da']
};

/* ================= LIVELLI DEI DATI E CAMPI AMMESSI ================= */

/**
 * Livelli (vedi PROJECT_ARCHITECTURE §5):
 * 0 pubblico (anche ospiti) · 1 squadra · 2 riservato · 3 protetto (codice fiscale, dalla fase R2).
 * Un campo che NON è in questo elenco non esce mai dal server.
 */
const LIVELLO = { NESSUNO: -1, PUBBLICO: 0, SQUADRA: 1, RISERVATO: 2, PROTETTO: 3 };

const CAMPI = {
  atleti: {
    numero_maglia: LIVELLO.PUBBLICO,
    id:            LIVELLO.SQUADRA,
    categoria_id:  LIVELLO.SQUADRA,
    nome_breve:    LIVELLO.SQUADRA,
    anno_nascita:  LIVELLO.RISERVATO,
    ritirato_il:   LIVELLO.RISERVATO
  },
  categorie: {
    id:        LIVELLO.SQUADRA,
    nome:      LIVELLO.SQUADRA,
    stagione:  LIVELLO.SQUADRA
  }
};

/** Ruoli dello staff e livello massimo che danno sui ragazzi della categoria. */
const RUOLI_STAFF = {
  presidente: LIVELLO.PROTETTO,   // tutte le categorie
  dirigente:  LIVELLO.PROTETTO,   // la propria e le "Categorie che vedi"
  allenatore: LIVELLO.RISERVATO   // la propria; niente codice fiscale
};
/** Categoria chiesta da un dirigente e non ancora approvata dal presidente. */
const IN_ATTESA = 'dirigente_in_attesa';
const LIVELLO_IN_ATTESA = LIVELLO.SQUADRA;
const LEGAMI_FAMIGLIA = ['genitore', 'tutore', 'se_stesso'];

/** Chi accede senza ruolo né ragazzo collegato viene cancellato dopo questi giorni (deve rifare l'accesso). */
const GIORNI_SENZA_RUOLO = 30;
/** Ogni quanti giorni il presidente deve riconfermare la sicurezza dell'account della società. */
const GIORNI_CONFERMA_SICUREZZA = 180;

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
 * 2) Dopo il primo accesso dall'app con l'account della società:
 * lo rende presidente. Funziona solo se non c'è ancora nessun presidente.
 * Gli altri ruoli (altri presidenti, dirigenti, allenatori) li assegna il presidente dall'app.
 */
function nominaPrimoPresidente() {
  const email = Session.getEffectiveUser().getEmail();
  conBlocco_(function () {
    if (trova_('ruoli', function (r) { return r.ruolo === 'presidente'; }).length) {
      throw new Error('C\'è già un presidente: gli altri ruoli si assegnano dall\'app.');
    }
    const profilo = trova_('profili', function (r) { return r.email === email; })[0];
    if (!profilo) throw new Error('Prima accedi una volta dall\'app con ' + email);
    aggiungi_('ruoli', { profilo_id: profilo.id, ruolo: 'presidente', categoria_id: '',
      assegnato_da: 'editor', assegnato_il: new Date().toISOString() });
    registra_(profilo.id, 'nomina_primo_presidente', profilo.id, 'ok');
  });
  Logger.log('Ora sei presidente.');
}

/**
 * 3) SOLO SUL SERVER DI PROVA: crea una società e una categoria con ragazzi finti.
 * Per sicurezza funziona solo se nelle Proprietà dello script c'è AMBIENTE = prova.
 */
function creaDatiDiProva() {
  if (PropertiesService.getScriptProperties().getProperty('AMBIENTE') !== 'prova') {
    throw new Error('Solo sul server di prova (Proprietà dello script: AMBIENTE = prova).');
  }
  const ora = new Date().toISOString();
  const societaId = Utilities.getUuid();
  const categoriaId = Utilities.getUuid();
  aggiungi_('societa', { id: societaId, nome: 'Società di prova', creata_il: ora });
  aggiungi_('categorie', { id: categoriaId, societa_id: societaId, nome: 'U15 prova', stagione: '2026/27',
    archiviata: false, creata_da: 'editor', creata_il: ora });
  for (let i = 1; i <= 5; i++) {
    aggiungi_('atleti', { id: Utilities.getUuid(), categoria_id: categoriaId, nome_breve: 'Giocatore ' + i,
      numero_maglia: 3 + i, anno_nascita: 2012, ritirato_il: '' });
  }
  Logger.log('Creata la categoria "U15 prova" con 5 ragazzi finti.');
}

/**
 * 4) REQUISITO PER PARTIRE. Prima di farlo, sull'account Google della società:
 *    a. verifica in due passaggi attiva (meglio con passkey o chiave di sicurezza);
 *    b. almeno due persone della società con un proprio metodo di accesso registrato (passkey o telefono);
 *    c. email e telefono di recupero della società, non di una persona sola;
 *    d. il Foglio dei dati non condiviso con nessuno.
 * Google non permette allo script di controllare a, b e c: lo dichiara chi esegue questa funzione,
 * e resta nel registro. Il punto d lo controlla il server a ogni avvio.
 * Va ripetuta ogni GIORNI_CONFERMA_SICUREZZA giorni: fino ad allora l'app risponde "società non pronta".
 */
function confermaSicurezzaAccount() {
  const condiviso = foglioCondiviso_();
  if (condiviso) throw new Error('Il Foglio è condiviso (' + condiviso + '): togli la condivisione e riprova.');
  const ora = new Date().toISOString();
  PropertiesService.getScriptProperties().setProperty('SICUREZZA_CONFERMATA_IL', ora);
  registra_('editor', 'conferma_sicurezza', 'account', 'ok');
  Logger.log('Sicurezza confermata. Da ripetere entro ' + GIORNI_CONFERMA_SICUREZZA + ' giorni.');
}

/**
 * EMERGENZA: ferma subito l'app per tutti (risponde "società non pronta").
 * Per riaprirla, dopo aver messo in sicurezza l'account, si riesegue confermaSicurezzaAccount.
 */
function fermaApp() {
  PropertiesService.getScriptProperties().deleteProperty('SICUREZZA_CONFERMATA_IL');
  registra_('editor', 'ferma_app', 'emergenza', 'ok');
  Logger.log('App ferma. Per riaprirla: confermaSicurezzaAccount.');
}

/**
 * 5) Esegui UNA volta: ogni notte alle 3 cancella chi ha fatto l'accesso ma non ha ruolo né ragazzo collegato
 * da più di GIORNI_SENZA_RUOLO giorni.
 */
function installaPuliziaNotturna() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'puliziaNotturna') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('puliziaNotturna').timeBased().everyDays(1).atHour(3).create();
  Logger.log('Pulizia notturna installata.');
}

function puliziaNotturna() {
  conBlocco_(function () {
    const limite = Date.now() - GIORNI_SENZA_RUOLO * 24 * 3600 * 1000;
    const conRuolo = {};
    ['ruoli', 'legami_atleta', 'categorie_scelte'].forEach(function (t) {
      leggiTutto_(t).forEach(function (r) { conRuolo[r.profilo_id] = true; });
    });
    const tolti = eliminaRighe_('profili', function (p) {
      const creato = Date.parse(p.creato_il);
      return !conRuolo[p.id] && !isNaN(creato) && creato < limite;
    });
    if (tolti) registra_('sistema', 'pulizia_profili_senza_ruolo', String(tolti), 'ok');
  });
}

/* ================= PUNTI DI INGRESSO DELL'APP WEB ================= */

/** Apri l'URL /exec nel browser: se vedi "ok" lo script è pubblicato. */
function doGet() {
  return json_({ ok: true, messaggio: 'Gestione Società: server attivo' });
}

const AZIONI = {
  io:                azioneIo_,
  categoria_crea:    azioneCategoriaCrea_,
  ruolo_assegna:     azioneRuoloAssegna_,
  ruolo_revoca:      azioneRuoloRevoca_,
  categoria_scegli:  azioneCategoriaScegli_,
  categoria_concedi: azioneCategoriaConcedi_,
  atleti_categoria:  azioneAtletiCategoria_
};

function doPost(e) {
  let utente = null;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!societaPronta_()) {
      return json_({ ok: false, codice: 'SOCIETA_NON_PRONTA',
        messaggio: 'La società sta completando la configurazione di sicurezza. Riprova più tardi.' });
    }
    utente = verificaToken_(req.token);
    if (!utente) return json_({ ok: false, codice: 'TOKEN_NON_VALIDO', messaggio: 'Accesso non valido o scaduto' });

    const fn = Object.prototype.hasOwnProperty.call(AZIONI, req.azione) ? AZIONI[req.azione] : null;
    if (!fn) return json_({ ok: false, codice: 'AZIONE_SCONOSCIUTA' });
    const dati = req.dati && typeof req.dati === 'object' ? req.dati : {};
    return json_({ ok: true, dati: fn(utente, dati) });
  } catch (err) {
    if (err && err.codice) {
      if (err.codice === 'NEGATO' && utente) registraRifiuto_(utente, err.oggetto || '');
      return json_({ ok: false, codice: err.codice, messaggio: err.messaggio });
    }
    // Solo il messaggio tecnico: mai la richiesta né i dati.
    console.error('Errore server: ' + (err && err.name));
    return json_({ ok: false, codice: 'ERRORE_SERVER', messaggio: 'Errore del server' });
  }
}

/* ================= AZIONI ================= */

/** Restituisce il profilo (lo crea al primo accesso) e le categorie con il proprio ruolo. */
function azioneIo_(utente) {
  const ora = new Date().toISOString();
  const profilo = conBlocco_(function () {
    const sh = foglio_('profili');
    const righe = leggiTutto_('profili');
    const idProfilo = idProfilo_(utente);
    const i = righe.findIndex(function (r) { return r.id === idProfilo; });
    if (i === -1) {
      const nuovo = {
        id: idProfilo,
        nome_visualizzato: String(utente.given_name || utente.name || 'Utente').slice(0, 60),
        email: utente.email,
        creato_il: ora,
        ultimo_accesso: ora
      };
      aggiungi_('profili', nuovo);
      return nuovo;
    }
    const colUltimo = SCHEMA.profili.indexOf('ultimo_accesso') + 1;
    sh.getRange(i + 2, colUltimo).setValue(ora);
    // L'email dell'account Google può cambiare: si tiene sempre quella attuale.
    if (String(righe[i].email) !== String(utente.email)) {
      sh.getRange(i + 2, SCHEMA.profili.indexOf('email') + 1).setValue(pulisci_(String(utente.email)));
    }
    return righe[i];
  });

  const ctx = contesto_(profilo.id);
  const atleti = Object.keys(ctx.legami).length ? leggiTutto_('atleti') : [];
  const lista = categorieAttive_().map(function (c) {
    const ruolo = ruoloSuCategoria_(ctx, String(c.id), atleti);
    return ruolo ? Object.assign(filtraCampi_('categorie', c, LIVELLO.SQUADRA), { ruolo: ruolo }) : null;
  }).filter(Boolean);

  return {
    profilo: { nome_visualizzato: profilo.nome_visualizzato },
    presidente: ctx.presidente,
    // Solo al presidente: quanti giorni mancano prima che l'app si fermi per la nuova conferma di sicurezza.
    giorni_alla_conferma_sicurezza: ctx.presidente ? giorniAllaConferma_() : undefined,
    categorie: lista
  };
}

/** Presidente: crea una categoria. */
function azioneCategoriaCrea_(utente, dati) {
  richiedi_(contesto_(idProfilo_(utente)).presidente, 'categoria_crea');
  const nome = testo_(dati.nome, 40);
  const stagione = testo_(dati.stagione, 9);
  return conBlocco_(function () {
    const ctx = contesto_(idProfilo_(utente));
    richiedi_(ctx.presidente, 'categoria_crea');
    const societa = leggiTutto_('societa')[0];
    const nuova = { id: Utilities.getUuid(), societa_id: societa ? societa.id : '', nome: nome, stagione: stagione,
      archiviata: false, creata_da: ctx.profiloId, creata_il: new Date().toISOString() };
    aggiungi_('categorie', nuova);
    registra_(ctx.profiloId, 'categoria_crea', nuova.id, 'ok');
    return filtraCampi_('categorie', nuova, LIVELLO.SQUADRA);
  });
}

/**
 * Presidente: assegna un ruolo a una persona che ha già fatto il primo accesso.
 * dati: { email, ruolo: presidente|dirigente|allenatore, categoria_id (non per presidente) }
 */
function azioneRuoloAssegna_(utente, dati) {
  richiedi_(contesto_(idProfilo_(utente)).presidente, 'ruolo_assegna');
  const ruolo = scelta_(dati.ruolo, Object.keys(RUOLI_STAFF));
  const categoriaId = ruolo === 'presidente' ? '' : categoriaEsistente_(dati.categoria_id);
  const email = testo_(dati.email, 254).toLowerCase();
  return conBlocco_(function () {
    // Di nuovo dentro il blocco: un presidente appena revocato non può più assegnare.
    const ctx = contesto_(idProfilo_(utente));
    richiedi_(ctx.presidente, 'ruolo_assegna');
    const persona = personaPerEmail_(email);
    const gia = trova_('ruoli', function (r) {
      return r.profilo_id === persona.id && r.ruolo === ruolo && String(r.categoria_id) === categoriaId;
    });
    if (!gia.length) {
      aggiungi_('ruoli', { profilo_id: persona.id, ruolo: ruolo, categoria_id: categoriaId,
        assegnato_da: ctx.profiloId, assegnato_il: new Date().toISOString() });
      registra_(ctx.profiloId, 'ruolo_assegna:' + ruolo, persona.id + '@' + (categoriaId || 'tutte'), 'ok');
    }
    return { assegnato: true };
  });
}

/** Presidente: toglie un ruolo. Non si può togliere l'ultimo presidente. */
function azioneRuoloRevoca_(utente, dati) {
  richiedi_(contesto_(idProfilo_(utente)).presidente, 'ruolo_revoca');
  const ruolo = scelta_(dati.ruolo, Object.keys(RUOLI_STAFF));
  const categoriaId = ruolo === 'presidente' ? '' : testo_(dati.categoria_id, 64);
  const email = testo_(dati.email, 254).toLowerCase();
  return conBlocco_(function () {
    const ctx = contesto_(idProfilo_(utente));
    richiedi_(ctx.presidente, 'ruolo_revoca');
    const persona = personaPerEmail_(email);
    if (ruolo === 'presidente') {
      // Conta le persone, non le righe: deve restare almeno un presidente diverso da chi si toglie.
      const altri = {};
      trova_('ruoli', function (r) { return r.ruolo === 'presidente' && r.profilo_id !== persona.id; })
        .forEach(function (r) { altri[r.profilo_id] = true; });
      if (!Object.keys(altri).length) throw errore_('ULTIMO_PRESIDENTE', 'Serve almeno un presidente: nominane un altro prima.');
    }
    const tolti = eliminaRighe_('ruoli', function (r) {
      return r.profilo_id === persona.id && r.ruolo === ruolo && String(r.categoria_id) === categoriaId;
    });
    // Chi non è più dirigente da nessuna parte perde anche le "Categorie che vedi" (e i loro ok).
    if (ruolo === 'dirigente' && !trova_('ruoli', function (r) { return r.profilo_id === persona.id && r.ruolo === 'dirigente'; }).length) {
      eliminaRighe_('categorie_scelte', function (r) { return r.profilo_id === persona.id; });
    }
    registra_(ctx.profiloId, 'ruolo_revoca:' + ruolo, persona.id + '@' + (categoriaId || 'tutte'), tolti ? 'ok' : 'nessuno');
    return { tolti: tolti };
  });
}

/**
 * Dirigente: chiede o toglie una categoria in "Categorie che vedi". dati: { categoria_id, vedi: true|false }
 * La richiesta resta in attesa (solo calendario e squadra) finché il presidente non la approva.
 */
function azioneCategoriaScegli_(utente, dati) {
  const ctx = contesto_(idProfilo_(utente));
  richiedi_(ctx.dirigente, 'categoria_scegli');
  // Aggiungere: solo categorie attive. Togliere: sempre.
  const categoriaId = dati.vedi === true ? categoriaEsistente_(dati.categoria_id) : testo_(dati.categoria_id, 64);
  return conBlocco_(function () {
    const mia = function (r) { return r.profilo_id === ctx.profiloId && String(r.categoria_id) === categoriaId; };
    if (dati.vedi !== true) {
      eliminaRighe_('categorie_scelte', mia);
    } else if (!trova_('categorie_scelte', mia).length) {
      aggiungi_('categorie_scelte', { profilo_id: ctx.profiloId, categoria_id: categoriaId, scelta_il: new Date().toISOString() });
    }
    registra_(ctx.profiloId, dati.vedi === true ? 'categoria_chiedi' : 'categoria_togli', categoriaId, 'ok');
    const approvata = dati.vedi === true && trova_('categorie_scelte', mia).some(function (r) { return !!r.approvata_il; });
    return { vedi: dati.vedi === true, approvata: approvata };
  });
}

/**
 * Presidente: concede (o toglie) a un dirigente una categoria in più, con tutti i dati.
 * Approva anche una richiesta in attesa. dati: { email, categoria_id, concedi: true|false }
 */
function azioneCategoriaConcedi_(utente, dati) {
  richiedi_(contesto_(idProfilo_(utente)).presidente, 'categoria_concedi');
  const email = testo_(dati.email, 254).toLowerCase();
  const categoriaId = dati.concedi === true ? categoriaEsistente_(dati.categoria_id) : testo_(dati.categoria_id, 64);
  return conBlocco_(function () {
    const ctx = contesto_(idProfilo_(utente));
    richiedi_(ctx.presidente, 'categoria_concedi');
    const persona = personaPerEmail_(email);
    if (dati.concedi === true &&
        !trova_('ruoli', function (r) { return r.profilo_id === persona.id && r.ruolo === 'dirigente'; }).length) {
      throw errore_('NON_DIRIGENTE', 'Si può concedere una categoria in più solo a un dirigente.');
    }
    const sua = function (r) { return r.profilo_id === persona.id && String(r.categoria_id) === categoriaId; };
    eliminaRighe_('categorie_scelte', sua);
    if (dati.concedi === true) {
      const ora = new Date().toISOString();
      aggiungi_('categorie_scelte', { profilo_id: persona.id, categoria_id: categoriaId, scelta_il: ora,
        approvata_da: ctx.profiloId, approvata_il: ora });
    }
    registra_(ctx.profiloId, dati.concedi === true ? 'categoria_concedi' : 'categoria_nega', persona.id + '@' + categoriaId, 'ok');
    return { concessa: dati.concedi === true };
  });
}

/**
 * I ragazzi di una categoria, con i soli campi che il ruolo può vedere.
 * Famiglie: il proprio ragazzo con i suoi dati, gli altri solo con il numero di maglia.
 */
function azioneAtletiCategoria_(utente, dati) {
  const ctx = contesto_(idProfilo_(utente));
  const categoriaId = testo_(dati.categoria_id, 64);
  const attiva = categorieAttive_().some(function (c) { return String(c.id) === categoriaId; });
  // Una categoria archiviata la vede solo il presidente.
  const atleti = attiva || ctx.presidente
    ? trova_('atleti', function (a) { return String(a.categoria_id) === categoriaId; }) : [];
  const famigliaInCategoria = haLegameInCategoria_(ctx, atleti);
  const visibili = atleti.map(function (a) {
    const liv = livelloSuAtleta_(ctx, a, famigliaInCategoria);
    return liv >= LIVELLO.PUBBLICO ? filtraCampi_('atleti', a, liv) : null;
  }).filter(Boolean);
  // Nessun permesso su nessun ragazzo della categoria = rifiuto (stessa risposta se la categoria non esiste).
  richiedi_(visibili.length > 0, 'atleti_categoria:' + categoriaId);
  return visibili;
}

/* ================= PERMESSI (unico punto di controllo) ================= */

/** Ricostruisce dal Foglio chi è la persona: mai dai dati mandati dal telefono. */
function contesto_(profiloId) {
  const ruoli = trova_('ruoli', function (r) { return r.profilo_id === profiloId; });
  const ctx = { profiloId: profiloId, presidente: false, dirigente: false, categorie: {}, legami: {} };
  ruoli.forEach(function (r) {
    if (r.ruolo === 'presidente') ctx.presidente = true;
    else if (RUOLI_STAFF[r.ruolo] !== undefined && r.categoria_id) {
      const id = String(r.categoria_id);
      // Se una persona ha due ruoli sulla stessa categoria, vale il più alto.
      if (!ctx.categorie[id] || RUOLI_STAFF[r.ruolo] > livelloRuolo_(ctx.categorie[id])) ctx.categorie[id] = r.ruolo;
      if (r.ruolo === 'dirigente') ctx.dirigente = true;
    }
  });
  // "Categorie che vedi" valgono solo finché la persona è dirigente.
  if (ctx.dirigente) {
    trova_('categorie_scelte', function (s) { return s.profilo_id === profiloId; }).forEach(function (s) {
      const id = String(s.categoria_id);
      const ruolo = s.approvata_il ? 'dirigente' : IN_ATTESA;
      if (!ctx.categorie[id] || livelloRuolo_(ruolo) > livelloRuolo_(ctx.categorie[id])) ctx.categorie[id] = ruolo;
    });
  }
  trova_('legami_atleta', function (l) { return l.profilo_id === profiloId; }).forEach(function (l) {
    if (LEGAMI_FAMIGLIA.indexOf(l.tipo) !== -1) ctx.legami[String(l.atleta_id)] = l.tipo;
  });
  return ctx;
}

function livelloRuolo_(ruolo) { return ruolo === IN_ATTESA ? LIVELLO_IN_ATTESA : RUOLI_STAFF[ruolo]; }

/** Ruolo da mostrare su una categoria, o null se la persona non la vede. */
function ruoloSuCategoria_(ctx, categoriaId, atleti) {
  if (ctx.presidente) return 'presidente';
  if (ctx.categorie[categoriaId]) return ctx.categorie[categoriaId];
  const mio = atleti.filter(function (a) {
    return String(a.categoria_id) === categoriaId && ctx.legami[String(a.id)] && !a.ritirato_il;
  })[0];
  return mio ? (ctx.legami[String(mio.id)] === 'se_stesso' ? 'atleta' : 'genitore') : null;
}

/**
 * Livello massimo dei dati di questo ragazzo che la persona può vedere.
 * famigliaInCategoria: la persona ha un ragazzo (non ritirato) in questa categoria.
 */
function livelloSuAtleta_(ctx, atleta, famigliaInCategoria) {
  if (ctx.presidente) return RUOLI_STAFF.presidente;
  const cat = String(atleta.categoria_id);
  let liv = LIVELLO.NESSUNO;
  if (ctx.categorie[cat]) liv = livelloRuolo_(ctx.categorie[cat]);
  // Famiglia: tutti i dati del proprio ragazzo (o di sé stesso).
  if (ctx.legami[String(atleta.id)]) liv = Math.max(liv, LIVELLO.PROTETTO);
  // Famiglia: gli altri ragazzi della stessa categoria solo col numero di maglia.
  if (liv === LIVELLO.NESSUNO && famigliaInCategoria) liv = LIVELLO.PUBBLICO;
  return liv;
}

/** Vero se tra questi ragazzi (di una categoria) c'è un ragazzo della persona non ritirato. */
function haLegameInCategoria_(ctx, atletiCategoria) {
  return atletiCategoria.some(function (a) { return ctx.legami[String(a.id)] && !a.ritirato_il; });
}

/** Tiene solo i campi ammessi fino a quel livello. Un campo non elencato in CAMPI non esce mai. */
function filtraCampi_(tabella, riga, livello) {
  const ammessi = CAMPI[tabella] || {};
  const out = {};
  Object.keys(ammessi).forEach(function (c) {
    if (ammessi[c] <= livello && riga[c] !== undefined) out[c] = riga[c];
  });
  return out;
}

function richiedi_(condizione, oggetto) {
  if (!condizione) {
    const e = errore_('NEGATO', 'Non hai il permesso per questa operazione.');
    e.oggetto = oggetto;
    throw e;
  }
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

/**
 * L'app risponde solo se il presidente ha confermato la sicurezza dell'account negli ultimi
 * GIORNI_CONFERMA_SICUREZZA giorni e il Foglio non è condiviso. Controllo in cache per 10 minuti.
 */
function societaPronta_() {
  // La conferma si legge sempre (fermaApp ha effetto subito); in cache solo il controllo della condivisione,
  // legato alla data della conferma. Se il Foglio viene condiviso dopo, l'app se ne accorge entro 10 minuti.
  const conferma = PropertiesService.getScriptProperties().getProperty('SICUREZZA_CONFERMATA_IL') || '';
  const il = Date.parse(conferma);
  if (isNaN(il) || Date.now() - il >= GIORNI_CONFERMA_SICUREZZA * 24 * 3600 * 1000) return false;
  const cache = CacheService.getScriptCache();
  const chiave = 'non_condiviso_' + conferma;
  if (cache.get(chiave) === 'si') return true;
  if (foglioCondiviso_()) return false;
  cache.put(chiave, 'si', 600);
  return true;
}

/** Giorni che mancano alla prossima conferma della sicurezza (per avvisare il presidente). */
function giorniAllaConferma_() {
  const il = Date.parse(PropertiesService.getScriptProperties().getProperty('SICUREZZA_CONFERMATA_IL') || '');
  return isNaN(il) ? 0 : Math.max(0, Math.ceil(GIORNI_CONFERMA_SICUREZZA - (Date.now() - il) / 86400000));
}

/** Descrive come è condiviso il Foglio dei dati, o '' se è privato. */
function foglioCondiviso_() {
  const ss = SpreadsheetApp.getActive();
  const file = DriveApp.getFileById(ss.getId());
  if (file.getSharingAccess() !== DriveApp.Access.PRIVATE) return 'link aperto';
  // Tutti gli editor e i lettori tranne l'account della società stesso (proprietario).
  const io = String(Session.getEffectiveUser().getEmail()).toLowerCase();
  const altri = ss.getEditors().concat(ss.getViewers()).filter(function (u) {
    return String(u.getEmail()).toLowerCase() !== io;
  });
  return altri.length ? altri.length + ' persone' : '';
}

function idProfilo_(utente) { return 'g_' + utente.sub; } // prefisso: il Foglio non trasforma l'id in numero

/** Scrive nel registro. Mai il valore di un dato: solo chi, cosa e il riferimento. */
function registra_(profiloId, azione, oggetto, esito) {
  try {
    aggiungi_('registro', { quando: new Date().toISOString(), profilo_id: profiloId, azione: azione,
      oggetto: String(oggetto).slice(0, 200), esito: esito });
  } catch (e) {
    console.error('Registro non scritto: ' + e.message);
  }
}

/** Rifiuti nel registro: al massimo uno ogni 10 minuti per persona, così nessuno può riempire il Foglio. */
function registraRifiuto_(utente, oggetto) {
  const cache = CacheService.getScriptCache();
  const chiave = 'neg_' + utente.sub;
  const n = Number(cache.get(chiave) || 0);
  cache.put(chiave, String(n + 1), 600);
  if (n === 0) registra_(idProfilo_(utente), 'negato', oggetto, 'negato');
}

/* ================= CONTROLLO DEI DATI IN ARRIVO ================= */

function errore_(codice, messaggio) { const e = new Error(codice); e.codice = codice; e.messaggio = messaggio; return e; }
function testo_(v, max) {
  if (typeof v !== 'string' && typeof v !== 'number') throw errore_('DATI_NON_VALIDI', 'Dati mancanti o non validi.');
  const s = String(v).trim();
  if (!s || s.length > max) throw errore_('DATI_NON_VALIDI', 'Dati mancanti o non validi.');
  return s;
}
/**
 * Ogni testo scritto nel Foglio resta testo: l'apostrofo davanti impedisce che diventi una formula
 * (= + - @), un numero ("00" → 0) o una data. Il Foglio non mostra l'apostrofo. Vale per OGNI scrittura.
 */
function pulisci_(v) {
  return typeof v === 'string' && v !== '' ? "'" + v : v;
}
function scelta_(v, ammessi) {
  if (ammessi.indexOf(v) === -1) throw errore_('DATI_NON_VALIDI', 'Dati mancanti o non validi.');
  return v;
}
function categoriaEsistente_(v) {
  const id = testo_(v, 64);
  if (!categorieAttive_().filter(function (c) { return String(c.id) === id; }).length) {
    throw errore_('DATI_NON_VALIDI', 'Categoria non trovata.');
  }
  return id;
}
/** La persona con quell'email. Se più profili hanno la stessa email, rifiuta: meglio nessuno che quello sbagliato. */
function personaPerEmail_(email) {
  const trovate = trova_('profili', function (r) { return String(r.email).toLowerCase() === email; });
  if (trovate.length > 1) throw errore_('PERSONA_AMBIGUA', 'Più accessi con questa email: controlla la scheda profili.');
  // PERSONA_NON_TROVATA lo riceve solo un presidente.
  if (!trovate.length) throw errore_('PERSONA_NON_TROVATA', 'Chiedi alla persona di accedere una volta all\'app, poi riprova.');
  return trovate[0];
}
function categorieAttive_() {
  return trova_('categorie', function (c) { return String(c.archiviata) !== 'true'; });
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
  foglio_(nome).appendRow(SCHEMA[nome].map(function (c) { return obj[c] === undefined ? '' : pulisci_(obj[c]); }));
}
/** Elimina le righe che rispettano il filtro (dal basso, così gli indici restano giusti). */
function eliminaRighe_(nome, filtro) {
  const sh = foglio_(nome);
  const righe = leggiTutto_(nome);
  let tolte = 0;
  for (let i = righe.length - 1; i >= 0; i--) {
    if (filtro(righe[i])) { sh.deleteRow(i + 2); tolte++; }
  }
  return tolte;
}
function conBlocco_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}
