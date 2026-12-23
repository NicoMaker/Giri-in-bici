// ---------- icone (favicon) degli anni: Img/Statistiche/Anni ----------
// L'icona di un anno è il file <anno>.<estensione> in quella cartella: non è scritta da
// nessuna parte. Da qui si può:
//  • vedere le icone e usarne una già presente (viene copiata col nome dell'anno);
//  • caricarne una nuova;
//  • farla creare in automatico (l'anno scritto sul colore dell'anno);
//  • eliminarla (se è di un anno, quell'anno passa all'icona creata in automatico).
// Usa gli strumenti di immagini-presenti.js e immagini-sito.js (stesso modulo).
const {
  creaIconaAnno,
} = require("../../../../JS/gestionale/logica/immagini/icona-anno");

const ICA_FILE = /\.(?:png|jpe?g|webp|gif)$/i;
const icaCartella = () => `${cartellaImmagini()}/Statistiche/Anni`;

const icaAnni = () => {
  const storico = leggi(PERCORSO_STORICO_JSON);
  const anni = Object.keys(storico.anni).sort((a, b) => Number(a) - Number(b));
  return anni.map((anno, i) => ({
    anno,
    colore: (storico.coloriAnni || [])[i] || "#14568f",
  }));
};
const icaDatiAnno = (anno) => {
  const trovato = icaAnni().find((a) => a.anno === String(anno));
  if (!trovato) throw new Error(`L'anno ${anno} non esiste nelle statistiche.`);
  return trovato;
};
// Stesso ordine di ricerca di JS/componenti/comune/percorso-pagina.js
const ICA_ESTENSIONI = ["jpg", "png", "jpeg", "webp", "gif"];
const icaDellAnno = (anno) =>
  ICA_ESTENSIONI.map((e) => `${anno}.${e}`).filter((n) =>
    fs.existsSync(assoluto(`${icaCartella()}/${n}`)),
  );
const icaCorrente = (anno) => icaDellAnno(anno)[0] || null;
// Di ogni anno resta un solo file: toglie gli altri <anno>.* dopo il salvataggio
const icaPulisci = (anno, tieni) =>
  icaDellAnno(anno)
    .filter((n) => n !== tieni)
    .forEach((n) =>
      fs.rmSync(assoluto(`${icaCartella()}/${n}`), { force: true }),
    );

const iconeAnniPresenti = () => {
  const cartella = icaCartella();
  const anni = icaAnni().map((a) => {
    const file = icaCorrente(a.anno);
    const esiste = !!file && fs.existsSync(assoluto(`${cartella}/${file}`));
    return { ...a, file, esiste };
  });
  const immagini = elencaImmaginiCartella(cartella, ICA_FILE).map((file) => {
    const stato = fs.statSync(assoluto(`${cartella}/${file}`));
    return {
      file,
      src: `/Img/Statistiche/Anni/${encodeURIComponent(file)}?v=${Math.round(stato.mtimeMs)}`,
      kb: Math.max(1, Math.round(stato.size / 1024)),
      usatoDa: anni.filter((a) => a.file === file).map((a) => a.anno),
    };
  });
  return { ok: true, cartella, anni, immagini };
};

// Prepara il file <anno>.<ext> tra le modifiche della transazione e dice come si chiama.
// Priorità: file scelto tra quelli presenti > file caricato > icona creata in automatico.
const icaPreparaFile = (d, dati, modifiche) => {
  const cartella = icaCartella();
  let buffer;
  let estensione;
  if (d.file) {
    const scelto = nomeFileImmagine(d.file, ICA_FILE);
    if (!fs.existsSync(assoluto(`${cartella}/${scelto}`)))
      throw new Error(`${scelto} non c'è in ${cartella}.`);
    buffer = fs.readFileSync(assoluto(`${cartella}/${scelto}`));
    estensione = path.extname(scelto).slice(1).toLowerCase();
  } else if (d.caricata) {
    const f = biciDecodificaFile(d.caricata);
    buffer = f.buffer;
    estensione = f.estensione;
  } else {
    buffer = creaIconaAnno(dati.anno, dati.colore);
    estensione = "png";
  }
  if (estensione === "jpeg") estensione = "jpg";
  const nome = `${dati.anno}.${estensione}`;
  const percorso = assoluto(`${cartella}/${nome}`);
  const uguale =
    fs.existsSync(percorso) && fs.readFileSync(percorso).equals(buffer);
  if (!uguale) modifiche.set(`${cartella}/${nome}`, buffer);
  return nome;
};

const impostaIconaAnno = (d) => {
  d = d || {};
  const dati = icaDatiAnno(d.anno);
  const modifiche = new Map();
  const prima = icaCorrente(dati.anno);
  const nome = icaPreparaFile(d, dati, modifiche);
  if (!modifiche.size && prima === nome)
    return { ok: true, messaggio: `L'icona del ${dati.anno} è già ${nome}.` };
  if (modifiche.size) scriviTransazione(modifiche);
  icaPulisci(dati.anno, nome);
  return {
    ok: true,
    messaggio: `Icona del ${dati.anno} salvata in ${icaCartella()}/${nome}.`,
  };
};
