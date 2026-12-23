📋 Aggiornamenti e Manutenzione
Questa guida descrive come aggiornare i file e creare nuove stagioni e anni per mantenere il sito sempre aggiornato.

## 🖥️ Gestionale con server (il modo più comodo)

Un piccolo server locale permette di gestire tutto da una pagina web, senza modificare i file a mano: i dati si scrivono da soli nei JSON e nelle cartelle giuste.

### Avvio

1. Installa [Node.js](https://nodejs.org/) (versione 20 o più recente).
2. Dalla cartella principale del progetto (quella con `json` e `scripts`) esegui:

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
<!-- Sezione generata da scripts/aggiorna-readme.js: non modificarla a mano. -->

### Stagione

1. **Aggiorna il file JSON per la stagione Autunno - Inverno 2026-2027**
   - **Percorso:** [`json/Autunno_Inverno/Periodi/2026-2027.json`](json/Autunno_Inverno/Periodi/2026-2027.json)
   - Aggiungi i dettagli delle corse seguendo lo stesso schema delle altre corse.

### Statistiche

1. **Aggiorna il file JSON per le statistiche per il 2026**
   - **Percorso:** [`json/Statistiche/anni/2026.json`](json/Statistiche/anni/2026.json)
   - Modifica i chilometri (km) di Dicembre e aggiorna il numero totale di corse dell'anno.

<!-- AUTO:DATI-JSON:FINE -->

## 🗓 Inizio di una Nuova Stagione

### Creazione della Nuova Stagione

### Passaggi da Seguire

1. **Struttura HTML**

   Crea il file HTML per la stagione nelle cartelle di riferimento, seguendo il percorso indicato, e inserendo l'anno della stagione:

- **Primavera** 🌸: [`Primavera/`](Primavera/)
- **Estate** 🌞: [`Estate/`](Estate/)
- **Autunno Inverno** 🍁❄️: [`Autunno_Inverno/`](Autunno_Inverno/)

2. **File JSON per la Nuova Stagione**

   Crea un file JSON per la nuova stagione all'interno della cartella di riferimento con il nome dell'anno:

- **Primavera** 🌸: [`json/Primavera/Periodi/`](json/Primavera/Periodi/)
- **Estate** 🌞: [`json/Estate/Periodi/`](json/Estate/Periodi/)
- **Autunno Inverno** 🍁❄️: [`json/Autunno_Inverno/Periodi/`](json/Autunno_Inverno/Periodi/)

3. **File JSON per le Foto della Nuova Stagione**

   Crea il file JSON dedicato alle foto della stagione con il nome dell'anno nel percorso `json/<Stagione>/Foto/<anno>.json`:

- **Primavera** 🌸: [`json/Primavera/Foto/`](json/Primavera/Foto/)
- **Estate** 🌞: [`json/Estate/Foto/`](json/Estate/Foto/)
- **Autunno Inverno** 🍁❄️: [`json/Autunno_Inverno/Foto/`](json/Autunno_Inverno/Foto/)

4. **Aggiornamento del File Principale della Stagione 🌸🌞🍁❄️**

   Aggiorna il file principale del nuovo periodo nella stagione in cui hai creato la nuova sottostagione, specificando il percorso del file con il nome e il colore del nuovo periodo come fatto per gli altri. Il percorso da inserire nel campo `subPeriods` deve puntare al file JSON reale sotto `json/`:

- **Primavera** 🌸: [`json/Primavera/generale.json`](json/Primavera/generale.json)
- **Estate** 🌞: [`json/Estate/generale.json`](json/Estate/generale.json)
- **Autunno Inverno** 🍁❄️: [`json/Autunno_Inverno/generale.json`](json/Autunno_Inverno/generale.json)

5. **Sistemazione file Stagioni.json**

- **Stagione Generale** 🌸🌞🍁❄️: [`json/Statistiche/anni/stagioni/stagioni.json`](json/Statistiche/anni/stagioni/stagioni.json)
  Aggiungi il percorso del nuovo anno nella stagione interessata all'interno dei vari sottoperiodi, usando il percorso reale `json/<Stagione>/Periodi/<anno>.json`.

### Creazione della Nuova Stagione

### Passaggi da Seguire

1. **Struttura HTML**

   Crea il file HTML per la stagione nelle cartelle di riferimento, seguendo il percorso indicato, e inserendo l'anno della stagione:
   - **Primavera** 🌸: [`Primavera/`](Primavera/)
   - **Estate** 🌞: [`Estate/`](Estate/)
   - **Autunno Inverno** 🍁❄️: [`Autunno_Inverno/`](Autunno_Inverno/)

2. **File JSON per la Nuova Stagione**

   Crea un file JSON per la nuova stagione all'interno della cartella di riferimento con il nome dell'anno:
   - **Primavera** 🌸: [`json/Primavera/Periodi/`](json/Primavera/Periodi/)
   - **Estate** 🌞: [`json/Estate/Periodi/`](json/Estate/Periodi/)
   - **Autunno Inverno** 🍁❄️: [`json/Autunno_Inverno/Periodi/`](json/Autunno_Inverno/Periodi/)

3. **Aggiornamento del File Principale della Stagione 🌸🌞🍁❄️**

   Aggiorna il file principale del nuovo periodo nella stagione in cui hai creato la nuova sottostagione, specificando il percorso del file con il nome e il colore del nuovo periodo come fatto per gli altri. Il percorso da inserire nel campo `subPeriods` deve puntare al file JSON reale sotto `json/`:
   - **Primavera** 🌸: [`json/Primavera/generale.json`](json/Primavera/generale.json)
   - **Estate** 🌞: [`json/Estate/generale.json`](json/Estate/generale.json)
   - **Autunno Inverno** 🍁❄️: [`json/Autunno_Inverno/generale.json`](json/Autunno_Inverno/generale.json)

4. **Sistemazione file Stagioni.json**
   - **Stagione Generale** 🌸🌞🍁❄️: [`json/Statistiche/anni/stagioni/stagioni.json`](json/Statistiche/anni/stagioni/stagioni.json)
     Aggiungi il percorso del nuovo anno nella stagione interessata all'interno dei vari sottoperiodi, usando il percorso reale `json/<Stagione>/Periodi/<anno>.json`.

---

## 📅 Creazione di un Nuovo Anno

### Passaggi da Seguire

1. **Creare la Struttura HTML**
   - Crea un nuovo file HTML per il nuovo anno nella cartella: [`Statistiche/Anni/`](Statistiche/Anni/) con il nome del nuovo anno.

2. **Creare il File JSON**
   - Crea un nuovo file JSON per l'anno nella cartella: [`json/Statistiche/anni/`](json/Statistiche/anni/) con il nome del nuovo anno.

3. **Aggiornare le Immagini**
   - Aggiungi l'icona (favicon) dell'anno in [`Img/Statistiche/Anni/`](Img/Statistiche/Anni/) con il nome del nuovo anno (`<anno>.jpg`), e verifica che il link `rel="icon"` della pagina punti a quel file. Con lo script guidato lo fa in automatico.

4. **Aggiornare il File di Storia Generale**
   - Tutte le pagine di Statistiche (Statistiche, Statistiche Totali, Statistiche Mensili, Storico Mensile) leggono ora un unico file: [`json/Statistiche/History/Storico.json`](json/Statistiche/History/Storico.json).
   - Aggiungi il nuovo anno in `anni` con il percorso (`json/Statistiche/anni/<anno>.json`).
   - Aggiungi il colore del nuovo anno in fondo a `coloriAnni` (usato dalle pagine Statistiche e Storico Mensile).
   - `coloriMesi` è la tavolozza usata solo per il grafico mensile a barre e di norma non va toccata quando si aggiunge un anno.

---

## 🚩 Bandiere dei Paesi (senza server)

Le bandiere si inseriscono a mano così:

1. **Metti l'immagine** (PNG, JPG o WebP, con un nome senza spazi né accenti, es. `Slovenia.png`) direttamente in [`Img/Icons/Bandiere/`](Img/Icons/Bandiere).
2. **Registrala nel file di riferimento** [`json/Bandiere/Bandiere-personalizzate.json`](json/Bandiere/Bandiere-personalizzate.json) aggiungendo una voce:

   ```json
   {
     "codice": "SLOVENIA",
     "nome": "Slovenia",
     "sigla": "SI",
     "file": "Slovenia.png"
   }
   ```

   - `codice`: il nome in maiuscolo (`SLOVENIA`) oppure un codice scelto da te, per esempio ISO (`SI`, `SVN`). Solo lettere maiuscole, numeri e `_`, da 2 a 16 caratteri, iniziando con una lettera. Non serve nessun prefisso.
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

Ogni anno ha la sua icona in `Img/Statistiche/Anni`, collegata con `<link rel="icon">` nella pagina `Statistiche/Anni/<anno>.html`.

Dal server (`node scripts/server.js`):

- **Nuovo anno**: sotto il colore compaiono le icone già presenti nella cartella. Se ne scegli una la uso così com'è, senza copiarla (se c'è già un file col nome dell'anno lo scelgo io). Se non c'è nulla, carichi la tua oppure la creo io con l'anno scritto sul colore.
- **Immagini › Icone (favicon) degli anni**: per ogni anno puoi scegliere un'altra icona tra le presenti, caricarne una nuova, farla creare in automatico o eliminarla (se era in uso la pagina passa all'icona automatica).

## 📊 Anno scritto nei grafici

Il plugin `js/chart/plugin-etichette-anno.js` scrive l'anno dentro fette, barre e punti, non solo come colore. Nei grafici a barre dei mesi il nome del mese è scritto dentro la barra e i km sopra, dove c'è spazio. Nel grafico dello storico totale l'anno compare dove inizia (anche con i filtri attivi).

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
