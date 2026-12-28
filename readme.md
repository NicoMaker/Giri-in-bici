📋 Aggiornamenti e Manutenzione
Questa guida descrive come aggiornare i file e creare nuove stagioni e anni per mantenere il sito sempre aggiornato.

## 🗂 Dove stanno i file

| Cartella          | Contenuto                                                          |
| ----------------- | ------------------------------------------------------------------ |
| `JS/`             | JavaScript del sito                                                |
| `JS/gestionale/`  | JavaScript del gestionale: `app/`, `sezioni/`, `avvio/`, `logica/` |
| `css/`            | Fogli di stile del sito                                            |
| `css/gestionale/` | Fogli di stile del gestionale                                      |
| `gestionale/`     | Solo la pagina del gestionale (`index.html`)                       |
| `json/`           | Dati                                                               |
| `Img/`            | Immagini                                                           |

Il server unisce i file del gestionale in `/app.js`, `/gestione.js` e `/styles.css`. Un file nuovo va aggiunto, nell'ordine giusto, all'elenco in [`JS/gestionale/server/risorse/index.js`](JS/gestionale/server/risorse/index.js).

### 📊 Cartella `JS/Statistiche/`

| Cartella                   | Pagina che la usa                              | Cosa contiene                                     |
| -------------------------- | ---------------------------------------------- | ------------------------------------------------- |
| `anni/`                    | `Statistiche/Anni/<anno>.html`                 | Tabella, medie e totali di un singolo anno        |
| `generali/`                | `Statistiche.html`                             | Totali di tutti gli anni e schede degli anni      |
| `stagioni/`                | `Statistiche/stagioni.html`                    | Confronto tra le stagioni, filtri e grafici       |
| `History/classifica-mesi/` | `Statistiche/History/ClassificaMesi.html`      | Classifiche e record (mesi, anni, stagioni, giri) |
| `History/mensili/`         | `Statistiche/History/Mensili.html` | Totali, medie e percentuali dei dodici mesi       |
| `History/storico-mensile/` | `Statistiche/History/StoricoMensile.html`      | Storico mese per mese con variazioni e grafici    |
| `History/totali/`          | `Statistiche/History/Totali.html`  | Tutti i km, mese per mese e anno per anno         |
| `History/comune/`          | Le pagine di `Statistiche/History/`            | Ordine dei mesi condiviso                         |

Nelle sottocartelle, di norma, `nucleo/` contiene avvio, dati e calcoli, `visualizzazione/` tabelle, riquadri e grafici.

## 🖥️ Gestionale con server (il modo più comodo)

Un piccolo server locale permette di gestire tutto da una pagina web, senza modificare i file a mano: i dati si scrivono da soli nei JSON e nelle cartelle giuste.

### Avvio

1. Installa [Node.js](https://nodejs.org/) (versione 20 o più recente).
2. Dalla cartella principale del progetto (quella con `package.json`) esegui:

   ```bash
   npm i
   npm run dev # modalità sviluppatore (gestionale)
   npm run start # modalità normale (gestionale)
   npm run dev_index # modalità sviluppatore (gestionale + sito)
   npm run start_index # modalità normale (gestionale + sito)
   npm run sito # avvia solo il sito statico
   npm run format # formatta i file con Prettier
   ```

3. Apri `http://localhost:3000` nel browser. Da telefono sulla stessa rete Wi-Fi usa l'indirizzo "IP Locale" mostrato nel terminale. Per fermarlo: `Ctrl + C`.
4. Opzioni utili: `--porta=3100` (cambia porta) e `--prova` (modalità prova: non scrive nulla).

### Cosa si può fare

| Sezione              | Funzioni                                                                                                                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Inserimento**      | Aggiungi giri, mesi, foto, stagioni e anni con una procedura guidata e anteprima prima di scrivere.                                                                                           |
| **Archivio giri**    | Cerca, filtra (stagione, anno, mese, km), ordina, modifica ed elimina uno o più giri insieme (casella a sinistra, Maiusc per un intervallo).                                                  |
| **Utenti**           | Elenco con avatar (o icona se manca), modifica ed eliminazione multipla.                                                                                                                      |
| **Bandiere**         | Crea, sostituisci, rinomina ed elimina bandiere. Si possono eliminare più bandiere insieme; quelle ancora usate nei giri vengono protette.                                                    |
| **Immagini**         | Madonnina in Bici (sostituisci o elimina), immagini d'intestazione delle categorie, copertine delle stagioni, logo e icone delle Statistiche, loghi, icone delle bandiere e foto dei periodi. |
| **Colori e periodi** | Nome e colore generale di ogni stagione (es. Estate), colori dei periodi, eliminazione multipla dei periodi.                                                                                  |

Scorciatoia: `Ctrl + K` apre la ricerca comandi.

### Aggiornamento automatico

Il gestionale controlla le cartelle `Img` e `json`: se aggiungi o cambi un file (anche a mano o da codice) i dati si aggiornano da soli, **senza ricaricare la pagina**. Accanto a "Online" compare "live".

### Bandiere con il server

1. Apri la sezione **Bandiere** → **Nuova bandiera**, scrivi il nome (es. `Slovenia`) e scegli l'immagine PNG, JPG o WebP. Il campo **Codice** è facoltativo: se lo lasci vuoto il codice è il nome in maiuscolo (`SLOVENIA`), altrimenti scrivi per esempio il codice ISO (`SI`). Il codice si sceglie alla creazione e poi non cambia; sotto il nome vedi subito quale verrà usato nei giri (es. `{SLOVENIA}`).
2. Il server salva l'immagine in `Img/Icons/Bandiere/Slovenia.png` e la registra, con il suo codice, in [`json/Bandiere/Bandiere-personalizzate.json`](json/Bandiere/Bandiere-personalizzate.json).
3. Nei giri la bandiera si sceglie dal campo "bandiera" del luogo. Le pagine **Giri** e **About us** mostrano da sole l'elenco dei paesi con le loro bandiere: non serve toccare l'HTML.

Se metti un'immagine direttamente in `Img/Icons/Bandiere/` il server la registra da solo all'avvio e mentre è acceso.

### Immagini già presenti (avatar, bandiere, foto)

In ogni punto dove si carica un'immagine puoi anche **scegliere tra quelle già nella cartella**, **modificarla** ed **eliminarla**, senza creare copie:

- **Avatar** (Utenti → Nuovo/Modifica): sotto "Carica un'immagine" c'è la galleria di `Img/About_US`. Un clic assegna l'immagine all'utente (non si copia nulla); il cestino (due clic per confermare) elimina il file dalla cartella. Se la usa un altro utente il server si ferma e lo dice; se la usa solo l'utente che stai modificando gli toglie il riferimento. Se carichi un file identico a uno già presente viene riusato quello.
- **Bandiere**: se carichi un'immagine identica a una già in `Img/Icons/Bandiere` non viene creato nulla e ti viene indicata la bandiera che esiste già (vale anche in modifica, dove non si può duplicare l'immagine di un'altra bandiera). L'eliminazione resta protetta per le bandiere usate nei giri.
- **Foto dei periodi** (Inserimento → Aggiungi foto): sotto l'area di caricamento compaiono le foto già nella cartella del periodo, con l'etichetta _In galleria_ / _Non in galleria_. Quelle non in galleria si scelgono con un clic e vengono aggiunte senza copiarle; un file caricato identico a uno già presente non viene ricopiato; il cestino toglie la foto dalla galleria e cancella il file.

### Immagini del sito

La sezione **Immagini** raccoglie in un posto solo tutte le immagini del sito: ognuna si può **sostituire** ed **eliminare**.

- **Madonnina in Bici**: la sostituisci con un'altra o la elimini (anche dalla sezione Bici). Se la elimini la pagina Bici mostra solo la frase.
- **Immagini d'intestazione delle categorie**: le aggiungi con "Aggiungi immagini" e finiscono da sole nella cartella della categoria (`Img/Bici/Intestazione/AI/<categoria>/`, creata se manca); le sposti o le elimini dalle miniature.
- **Copertine delle stagioni, Statistiche, loghi**: sostituzione con anteprima. Se cambi formato (per esempio da `.jpg` a `.png`) il file prende la nuova estensione e tutti i riferimenti nelle pagine vengono aggiornati. Un'immagine ancora usata dal sito non si può eliminare: il server dice dove è usata.
- **Icone delle bandiere**: sostituisci l'icona o elimina la bandiera (quelle usate nei giri restano protette).
- **Foto dei periodi**: scegli stagione e periodo e carica i `.jpg`: vanno in `Img/<Stagione>/<periodo>/` (per esempio `Img/Estate/2020/`), la cartella viene creata se non esiste e la galleria della pagina del periodo si aggiorna da sola.

### Stagioni

Dalla sezione **Colori e periodi → Stagioni** si cambiano il nome mostrato e il colore generale di ogni stagione; il colore vale anche nelle schede delle statistiche del sito. I periodi hanno come nome l'anno (`2026`, `2026-2027`) perché le statistiche sono legate a quell'anno, quindi non si rinominano: si creano e si eliminano.

---

## ✋ Senza server (a mano, con i file)

Se preferisci non usare il server, tutto si può fare modificando direttamente i file come descritto qui sotto.

## 📂 Aggiornare i Dati JSON

<!-- AUTO:DATI-JSON:INIZIO -->
<!-- Sezione generata da JS/gestionale/comandi/aggiorna-readme.js: non modificarla a mano. -->

### Stagione

1. **Aggiorna il file JSON per la stagione Autunno - Inverno 2026-2027**
   - **Percorso:** [`json/Autunno_Inverno/Periodi/2026-2027.json`](json/Autunno_Inverno/Periodi/2026-2027.json)
   - Aggiungi i dettagli delle corse seguendo lo stesso schema delle altre corse.

### Statistiche

1. **Aggiorna il file JSON per le statistiche per il 2026**
   - **Percorso:** [`json/Statistiche/anni/2026.json`](json/Statistiche/anni/2026.json)
   - Modifica i chilometri (km) di Dicembre e aggiorna il numero totale di corse dell'anno.

<!-- AUTO:DATI-JSON:FINE -->

## 🧠 Le pagine si compilano da sole

Nelle pagine delle stagioni e degli anni non si scrivono anno, periodo, stagione, percorso del JSON né icona: lo script [`JS/componenti/comune/percorso-pagina.js`](JS/componenti/comune/percorso-pagina.js) li ricava dalla cartella e dal nome del file.

| Pagina                           | Dati letti                                    | Icona                                      |
| -------------------------------- | --------------------------------------------- | ------------------------------------------ |
| `Estate.html`                    | `json/Estate/generale.json`                   | `Img/Estate.jpg`                           |
| `Estate/2025.html`               | `json/Estate/Periodi/2025.json`               | `Img/Estate.jpg`                           |
| `Autunno_Inverno/2025-2026.html` | `json/Autunno_Inverno/Periodi/2025-2026.json` | `Img/Autunno_Inverno.jpg`                  |
| `Statistiche/Anni/2025.html`     | `json/Statistiche/anni/2025.json`             | `Img/Statistiche/Anni/2025.jpg` (o `.png`) |

Primavera funziona come Estate. Nell'HTML, un elemento con `data-testo="..."` viene riempito dallo script, e un link con `data-link="..."` riceve stagione e anno. Il nome del file è quindi obbligatorio: anno (`2027`) oppure biennio per Autunno - Inverno (`2027-2028`).

## 🗓 Nuova stagione (a mano)

1. **Pagina**: copia un'altra pagina della stessa cartella (`Primavera/`, `Estate/` o `Autunno_Inverno/`) e rinominala con il nuovo periodo. Non va modificato nulla al suo interno.
2. **Giri**: crea `json/<Stagione>/Periodi/<periodo>.json` (un elenco, anche vuoto: `[]`).
3. **Foto**: crea `json/<Stagione>/Foto/<periodo>.json` con l'elenco delle foto.
4. **generale.json**: in `json/<Stagione>/generale.json` aggiungi il periodo a `subPeriods` e il suo colore a `colors`.
5. **stagioni.json**: in [`json/Statistiche/anni/stagioni/stagioni.json`](json/Statistiche/anni/stagioni/stagioni.json) aggiungi lo stesso percorso nei `subPeriods` della stagione.

## 📅 Nuovo anno (a mano)

1. **Pagina**: copia un'altra pagina di `Statistiche/Anni/` e rinominala con il nuovo anno, senza modificarla.
2. **Dati**: crea `json/Statistiche/anni/<anno>.json`.
3. **Icona**: metti `<anno>.jpg` (o `.png`) in `Img/Statistiche/Anni/`.
4. **Storico**: in [`json/Statistiche/History/Storico.json`](json/Statistiche/History/Storico.json) aggiungi l'anno in `anni` e il suo colore in fondo a `coloriAnni`. `coloriMesi` di norma non si tocca.

---

## 🚩 Bandiere dei Paesi (senza server)

Le bandiere si inseriscono a mano così:

1. **Metti l'immagine** (PNG, JPG o WebP, con un nome senza spazi né accenti, es. `Slovenia.png`) direttamente in [`Img/Icons/Bandiere/`](Img/Icons/Bandiere).
2. **Registrala nel file di riferimento** [`json/Bandiere/Bandiere-personalizzate.json`](json/Bandiere/Bandiere-personalizzate.json) aggiungendo una voce:

   ```json
   {
     "codice": "SLOVENIA",
     "nome": "Slovenia",
     "file": "Slovenia.png"
   }
   ```

   - `sigla` (facoltativa): un secondo nome per la bandiera, per esempio `"sigla": "SI"` per la Slovenia o `"AT"` per l'Austria.
   - Nel luogo di un giro la bandiera si scrive tra graffe col **nome, il codice o la sigla**, senza badare a maiuscole: `{Slovenia}`, `{slovenia}`, `{SLOVENIA}` e `{SI}` sono la stessa cosa (così come `{Austria}` e `{AT}`). Il server le salva sempre come immagine e le mostra con il codice vero (`{SLOVENIA}`).
   - `nome`: come si legge nelle pagine.
   - `file`: nome esatto del file nella cartella (maiuscole comprese).

3. **Usala in un giro** aggiungendo l'immagine nel campo `place` del giro, subito dopo il luogo:

   ```html
   Da Tarvisio a Bled
   <img src="/Img/Icons/Bandiere/Slovenia.png" alt="Slovenia" />
   ```

4. Le pagine **Giri** e **About us** leggono `json/Bandiere/Bandiere-personalizzate.json` e mostrano da sole le bandiere registrate: la voce nel file di riferimento è quindi **obbligatoria** anche senza server.

Per eliminarla fai il contrario: togli la voce dal JSON, cancella l'immagine e rimuovi l'`<img>` dai giri che la usano.

---

## 🖼 Icone (favicon) degli anni

L'icona di un anno è il file con il suo nome in `Img/Statistiche/Anni` (`2025.jpg` o `.png`). Non va collegata in nessun file.

Dal gestionale:

- **Nuovo anno**: puoi scegliere un'icona presente (viene copiata col nome dell'anno), caricarne una o lasciare che venga creata con l'anno scritto sul colore.
- **Immagini › Icone (favicon) degli anni**: per ogni anno puoi cambiarla, caricarla, crearla o eliminarla (in quel caso passa all'icona automatica).

## 📊 Anno scritto nei grafici

Il plugin `JS/chart/etichette-anno/` scrive l'anno dentro fette, barre e punti, non solo come colore. Nei grafici a barre dei mesi il nome del mese è scritto dentro la barra e i km sopra, dove c'è spazio. Nel grafico dello storico totale l'anno compare dove inizia (anche con i filtri attivi).

## 🔐 Credenziali

1. **Nome Utente**
   - **Percorso:** [`json/About_US/Users.json`](json/About_US/Users.json)

2. **Password Giornaliera**
   - Formato della password: `Giri DD/MM/YYYY`
   - `DD` è il giorno, `MM` il mese e `YYYY` l'anno.
   - I numeri di giorno e mese devono essere preceduti da uno zero se minori di 10 (es. 09 per il 9).

---

## 🌐 Logo e Apertura del Sito

![Logo](Img/logo.jpg)

- Link al sito: [Vai al sito](https://giri-in-bici.netlify.app/)

---

## 👥 Avatar dei Partecipanti

- [Avatar NM](https://www.komoot.com/it-it/user/1372754001803)

  ![Avatar NM](Img/About_US/AvatarNM.jpg)

- [Avatar JR](https://www.komoot.com/it-it/user/1381372752571)

  ![Avatar JR](Img/About_US/AvatarJR.png)

---

## 🔎 Filtri nelle pagine delle statistiche

Le pagine **Anni**, **Stagioni**, **Statistiche totali**, **Statistiche mensili** e **Storico mensile** hanno sopra la tabella una barra di filtri:

- scegli **uno o più anni** (o periodi), **uno o più mesi** e, dove serve, le **stagioni**;
- imposta un intervallo di **km** (Da / A);
- tabella, totali, percentuali, medie e grafici si ricalcolano **solo su quello che vedi**, e una riga di sintesi mostra quanti mesi/giri sono inclusi e che percentuale rappresentano;
- le medie che non si possono calcolare su una parte dei dati (per esempio "km medi per corsa" quando i mesi sono filtrati, perché le corse si contano per anno intero) mostrano `n/d`;
- "Reimposta filtri" riporta tutto com'era.

Nelle altre tabelle il campo **Cerca** accetta anche **Da / A km** quando c'è una colonna distanza, e le righe "Totale" seguono i filtri.

---

## 💻 Tecnologie Utilizzate

Il sito è stato sviluppato utilizzando le seguenti tecnologie:

<p align="left">
  <a href="https://developer.mozilla.org/en-US/docs/Glossary/HTML5" target="_blank" rel="noreferrer">
    <img src="https://raw.githubusercontent.com/danielcranney/readme-generator/main/public/icons/skills/html5-colored.svg" width="36" height="36" alt="HTML5" />
  </a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/CSS" target="_blank" rel="noreferrer">
    <img src="https://raw.githubusercontent.com/danielcranney/readme-generator/main/public/icons/skills/css3-colored.svg" width="36" height="36" alt="CSS3" />
  </a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noreferrer">
    <img src="https://raw.githubusercontent.com/danielcranney/readme-generator/main/public/icons/skills/javascript-colored.svg" width="36" height="36" alt="JavaScript" />
  </a>
</p>
