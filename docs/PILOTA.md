# Piano del primo test pilota

> Stato: **proposta, da approvare** (15 dicembre 2026).
> Fonte di verità del progetto: questa repo (`PROJECT_STATUS.md`, `PROJECT_ARCHITECTURE.md`, `CHANGELOG.md`).

## 1. Obiettivo

Capire con poche persone vere se l'app regge l'uso di tutti i giorni prima di aprirla a tutta la società.

Domande a cui il pilota deve rispondere:

1. Le famiglie riescono a entrare da sole con il codice?
2. Lo staff usa l'app al posto di WhatsApp e dei fogli per presenze e convocazioni?
3. Il "server" gratuito su Google è abbastanza veloce e affidabile?
4. Cosa manca o confonde?

## 2. Chi partecipa (proposta)

| Chi | Quanti | Ruolo nell'app |
|---|---|---|
| Una sola categoria | 1 | — |
| Dirigente della categoria | 1 | Dirigente |
| Allenatore | 1–2 | Allenatore |
| Presidente o vice | 1 | Presidente |
| Famiglie | 5–8 | Genitore (un codice per genitore) |
| Atleta dai 14 anni (facoltativo) | 1–2 | Atleta |

Durata: **3 settimane di uso**, con almeno 6 allenamenti e 1 partita.

## 3. Cosa si prova e cosa resta fuori

**Dentro:**

- accesso con Google o con codice via email;
- ingresso delle famiglie con il codice famiglia;
- calendario, allenamenti, partite;
- convocazioni e presenze;
- stato del tesseramento;
- avvisi nell'app e per email;
- immagine della partita da condividere.
- link ospiti per i parenti (solo calendario e statistiche per numero), da provare con 2–3 parenti.

**Fuori (per ora):**

- **File dei certificati medici e altri documenti sanitari.** Resta solo la data di scadenza, inserita dal dirigente. Il motivo: per caricare dati sanitari di minori servono prima l'informativa, la base giuridica e un accordo sul trattamento dei dati con il fornitore (vedi §7).
- Dati bancari e quote.
- Lettura del referto con AI.
- Notifiche sul telefono ad app chiusa.

Restano nella demo e si aggiungono dopo il pilota.

## 4. Le fasi

Ogni fase ha chi la guida (la chat del progetto o un agente di Claude Code), cosa produce e quando si passa alla successiva.

### F0 – Preparazione (circa 1 settimana)

| Cosa | Chi | Risultato |
|---|---|---|
| Scegliere categoria e persone | Fondatore | Elenco dei partecipanti |
| Account Google dedicato della società, verifica in due passaggi, almeno 2 amministratori | Fondatore + presidente | Account pronto |
| Verificare se la società può avere Google Workspace for Nonprofits (gratuito) | Fondatore | Sì o no |
| Informativa breve del pilota e adesione delle famiglie | 06 Sicurezza (bozza), poi consulente privacy | Testo approvato |
| Nome della repo ufficiale, il cui link non dovrà cambiare | Fondatore | Nome deciso |

**Per passare a F1:** partecipanti scelti, account pronto, informativa approvata.

### F1 – Server minimo (circa 1–2 settimane)

Si parte dal server già scritto (`apps-script/Codice.gs`, guide in `docs/FASE1_GUIDA.md` e `docs/FASE2_GUIDA.md`). Si estende solo con quello che serve al pilota.

| Cosa | Chi |
|---|---|
| Piano tecnico: tabelle, funzioni, controllo dei permessi | 03 Architettura + agente `code-architect` |
| Scrittura del codice | 04 Sviluppo |
| Server di prova (dati finti) separato dal server vero | 04 Sviluppo |

Contenuto del server:

- verifica dell'accesso Google sul server, non nel telefono;
- codice di 6 cifre via email;
- ruoli e categorie;
- codici famiglia (monouso, 14 giorni, massimo 5 tentativi sbagliati);
- calendario, convocazioni, presenze, tesseramento.

**Per passare a F2:** tutte le funzioni rispondono sul server di prova.

### F2 – Collegamento dell'app (circa 1 settimana)

| Cosa | Chi |
|---|---|
| L'app legge e scrive sul server invece dei dati finti | 04 Sviluppo |
| Pulsante "Segnala un problema", che scrive nel foglio Segnalazioni | 04 Sviluppo |
| Indicatore dell'ultimo aggiornamento e messaggio chiaro se manca la rete | 04 Sviluppo |

La demo con i dati finti resta com'è, a parte.

### F3 – Verifiche (circa 3–4 giorni)

| Cosa | Chi |
|---|---|
| Test automatici di tutti i ruoli | agente `test-engineer` |
| Test dei permessi: un genitore prova ad aprire il figlio di un altro cambiando l'indirizzo o la richiesta | agente `test-engineer` + agente `security-reviewer` |
| Revisione della sicurezza: un problema grave blocca il rilascio | agente `security-reviewer`, poi 06 Sicurezza |
| Revisione del codice | agente `code-reviewer` |
| Prova su 1 Android e 1 iPhone veri | Fondatore, con la checklist di 05 Test |

**Per passare a F4:** zero problemi gravi aperti, prova sui telefoni veri superata.

### F4 – Partenza

L'agente `release-manager` prepara:

- il punto di ripristino (tag in git);
- la pubblicazione sulla repo ufficiale;
- il collegamento al server vero;
- le istruzioni passo passo.

Poi il dirigente inserisce i ragazzi della categoria e manda i codici su WhatsApp. Il fondatore controlla che tutti siano entrati entro 3 giorni.

### F5 – Uso (3 settimane)

- Le segnalazioni arrivano dal pulsante nell'app o su WhatsApp al fondatore.
- **Ogni settimana:** l'agente `pilot-feedback` toglie i dati personali, raggruppa le segnalazioni, assegna la gravità e propone i compiti. 00 Coordinamento sceglie cosa correggere subito.
- **Correzioni urgenti:** solo quelle che bloccano, rilasciate con `release-manager` e sempre con la possibilità di tornare indietro.

### F6 – Chiusura

Si confrontano i risultati con i criteri del §5 e si decide se partire con tutta la società, ripetere il pilota o fermarsi. La decisione va registrata e i documenti aggiornati.

## 5. Criteri di successo

| Misura | Obiettivo |
|---|---|
| Famiglie entrate da sole entro 3 giorni | ≥ 80% |
| Allenamenti con presenze segnate nell'app | ≥ 80% |
| Partite con convocazioni fatte nell'app | 100% |
| Tempo per fare una convocazione | < 2 minuti |
| Segnalazioni gravi (dati sbagliati o visti da chi non deve) | 0 |
| Tempo di apertura di una schermata | < 3 secondi |
| Staff che vuole continuare | ≥ 2 su 3 |

## 6. Ruoli: chat e agenti

Si usano le 7 chat del progetto (vedi `claude/PROMPT_CHAT.md` nel Project) e gli agenti di Claude Code in `.claude/agents/`.

| Chat | Agente di Claude Code | Nel pilota |
|---|---|---|
| 00 Coordinamento | — | Stato, priorità, decisioni, scheda di passaggio |
| 01 Prodotto | — | Perimetro del pilota, criteri di accettazione |
| 02 UX/UI | — | Testi di accesso, errori, "Segnala un problema" |
| 03 Architettura | `code-architect` | Piano del server e delle tabelle |
| 04 Sviluppo | — | Server e collegamento dell'app |
| 05 Test | `test-engineer` | Test automatici, checklist per i telefoni veri |
| 06 Sicurezza | `security-reviewer` | Permessi, codici, minori, informativa |
| — | `code-reviewer` | Revisione di ogni modifica prima del rilascio |
| — | `release-manager` **(nuovo)** | Versioni, rilascio, ripristino |
| — | `pilot-feedback` **(nuovo)** | Smistamento settimanale delle segnalazioni |

**Passaggio tra chat e agenti:** ogni lavoro si chiude con la scheda di passaggio (formato in `PROMPT_CHAT.md`). Gli agenti non decidono: propongono, e il fondatore approva.

## 7. Rischi principali

| Rischio | Cosa facciamo |
|---|---|
| Con un account Gmail gratuito non c'è un accordo sul trattamento dei dati con Google | Nel pilota niente dati sanitari né bancari. Si verifica Workspace for Nonprofits e si chiede al consulente privacy |
| Account della società perso o bloccato | Verifica in due passaggi, 2 amministratori, copia settimanale del foglio dati |
| Un genitore vede dati non suoi | Controllo dei permessi sul server e test dedicati in F3. Se succede, si ferma il pilota |
| Limite di 100 email al giorno | Con 8 famiglie basta. Il conteggio si tiene sul foglio |
| Server lento (1–3 secondi) | Si misura in F3 e in F5 |
| Le persone non lo usano | Pilota breve, check settimanale, correzioni rapide |

## 8. Checklist "pronti a partire"

- [ ] Partecipanti scelti e d'accordo
- [ ] Informativa del pilota approvata e adesioni raccolte
- [ ] Account della società con verifica in due passaggi e 2 amministratori
- [ ] Server di prova e server vero separati
- [ ] Test automatici e test dei permessi superati
- [ ] Revisione di sicurezza senza problemi gravi
- [ ] Prova su Android e iPhone veri superata
- [ ] Tag di ripristino creato
- [ ] Istruzioni per staff e famiglie pronte
- [ ] Foglio Segnalazioni attivo

## 9. Decisioni aperte

Da prendere una alla volta:

1. Quale categoria e quali persone.
2. Account Google della società: già esistente o nuovo dedicato.
3. Nome della repo ufficiale.
4. Durata: 3 settimane o di più.
