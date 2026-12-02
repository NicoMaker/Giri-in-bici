// ---------- icone (favicon) degli anni: Img/Statistiche/Anni ----------
// Ogni anno ha la sua icona, collegata nella pagina Statistiche/Anni/<anno>.html con
// <link rel="icon">. Da qui si può:
//  • vedere le icone già presenti nella cartella e scegliere quella di un anno (senza copiarla);
//  • caricarne una nuova (se in cartella c'è già un file identico non se ne crea un altro);
//  • farla creare in automatico (l'anno scritto sul colore dell'anno);
//  • eliminarla (se è in uso la pagina dell'anno passa all'icona creata in automatico).
// Usa gli strumenti di immagini-presenti.js e immagini-sito.js (stesso modulo).
const { creaIconaAnno } = require("../../immagini/icona-anno");

const ICA_FILE = /\.(?:png|jpe?g|webp|gif)$/i;
const ICA_LINK =
  /(<link\s+rel="icon"\s+href="\/img\/Statistiche\/Anni\/)([^"]+)(")/i;
const icaCartella = () => `${cartellaImmagini()}/Statistiche/Anni`;
const icaPagina = (anno) => `Statistiche/Anni/${anno}.html`;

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
  if (!fs.existsSync(assoluto(icaPagina(anno))))
    throw new Error(`Pagina non trovata: ${icaPagina(anno)}.`);
  return trovato;
};
// Nome del file di icona collegato nella pagina dell'anno (null se manca il link).
const icaCorrente = (anno, html) => {
  const m = ICA_LINK.exec(
    html === undefined
      ? fs.readFileSync(assoluto(icaPagina(anno)), "utf8")
      : html,
  );
  return m ? decodeURIComponent(m[2]) : null;
};
const icaImposta = (html, file) => {
  if (!ICA_LINK.test(html))
    throw new Error('Nella pagina non trovo il link rel="icon" dell\'anno.');
  return html.replace(ICA_LINK, (_, a, __, c) => a + encodeURI(file) + c);
};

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
      src: `/img/Statistiche/Anni/${encodeURIComponent(file)}?v=${Math.round(stato.mtimeMs)}`,
      kb: Math.max(1, Math.round(stato.size / 1024)),
      usatoDa: anni.filter((a) => a.file === file).map((a) => a.anno),
    };
  });
  return { ok: true, cartella, anni, immagini };
};

// Prepara il file dell'icona di un anno tra le modifiche della transazione e dice come si chiama.
// Priorità: file scelto tra quelli presenti > file caricato > icona creata in automatico.
const icaPreparaFile = (d, dati, modifiche) => {
  const cartella = icaCartella();
  const altriUsano = (nome) =>
    iconeAnniPresenti().anni.some(
      (a) => a.anno !== dati.anno && a.file === nome,
    );
  if (d.file) {
    const nome = nomeFileImmagine(d.file, ICA_FILE);
    if (!fs.existsSync(assoluto(`${cartella}/${nome}`)))
      throw new Error(`${nome} non c'è in ${cartella}.`);
    return { nome, nuovo: false };
  }
  let buffer;
  let estensione;
  if (d.caricata) {
    const f = biciDecodificaFile(d.caricata);
    buffer = f.buffer;
    estensione = f.estensione === "jpeg" ? "jpg" : f.estensione;
    const uguale = trovaImmagineIdentica(cartella, buffer, ICA_FILE);
    if (uguale) return { nome: uguale, nuovo: false };
  } else {
    buffer = creaIconaAnno(dati.anno, dati.colore);
    estensione = "png";
  }
  // <anno>.<ext>; se quel nome serve a un altro anno ne cerco uno libero
  let nome = `${dati.anno}.${estensione}`;
  for (let n = 2; altriUsano(nome); n++)
    nome = `${dati.anno}-${n}.${estensione}`;
  modifiche.set(`${cartella}/${nome}`, buffer);
  return { nome, nuovo: true };
};

const impostaIconaAnno = (d) => {
  d = d || {};
  const dati = icaDatiAnno(d.anno);
  const pagina = icaPagina(dati.anno);
  const modifiche = new Map();
  const prima = icaCorrente(dati.anno);
  const { nome, nuovo } = icaPreparaFile(d, dati, modifiche);
  const html = fs.readFileSync(assoluto(pagina), "utf8");
  const nuovoHtml = icaImposta(html, nome);
  if (nuovoHtml !== html) modifiche.set(pagina, nuovoHtml);
  if (!modifiche.size)
    return { ok: true, messaggio: `L'icona del ${dati.anno} è già ${nome}.` };
  scriviTransazione(modifiche);
  return {
    ok: true,
    messaggio: nuovo
      ? `Icona del ${dati.anno} salvata in ${icaCartella()}/${nome}.`
      : `Il ${dati.anno} ora usa l'icona ${nome}${prima && prima !== nome ? ` (prima: ${prima})` : ""}.`,
  };
};

const eliminaIconaAnno = (d) => {
  d = d || {};
  const nome = nomeFileImmagine(d.file, ICA_FILE);
  const cartella = icaCartella();
  const percorso = assoluto(`${cartella}/${nome}`);
  if (!fs.existsSync(percorso)) throw new Error("L'icona non esiste più.");
  const rel = `${cartellaImmagini()}/Statistiche/Anni/${nome}`;
  const usano = iconeAnniPresenti().anni.filter((a) => a.file === nome);
  // altri file del sito (json, js, css...) che citano l'icona: non li tocco
  const pagineAnni = new Set(usano.map((a) => icaPagina(a.anno)));
  const altri = immUsi(rel, immLeggiTesti()).filter((f) => !pagineAnni.has(f));
  if (altri.length)
    throw new Error(
      `L'icona è citata anche in ${altri.slice(0, 3).join(", ")}: toglila prima da lì.`,
    );
  const modifiche = new Map();
  for (const a of usano) {
    if (!d.sostituisci)
      throw new Error(
        `L'icona è usata dal ${usano.map((x) => x.anno).join(", ")}: scegli prima un'altra icona, oppure conferma e la sostituisco con una creata in automatico.`,
      );
    const automatica = `${a.anno}.png`;
    if (automatica === nome)
      throw new Error(
        `${nome} è già l'icona creata in automatico per il ${a.anno}: scegline prima un'altra.`,
      );
    if (!fs.existsSync(assoluto(`${cartella}/${automatica}`)))
      modifiche.set(
        `${cartella}/${automatica}`,
        creaIconaAnno(a.anno, a.colore),
      );
    modifiche.set(
      icaPagina(a.anno),
      icaImposta(
        fs.readFileSync(assoluto(icaPagina(a.anno)), "utf8"),
        automatica,
      ),
    );
  }
  if (modifiche.size) scriviTransazione(modifiche);
  const byte = fs.readFileSync(percorso);
  try {
    fs.rmSync(percorso, { force: true });
  } catch (errore) {
    fs.writeFileSync(percorso, byte);
    throw errore;
  }
  return {
    ok: true,
    messaggio: usano.length
      ? `Icona ${nome} eliminata: ${usano.map((x) => x.anno).join(", ")} ora ${usano.length > 1 ? "usano" : "usa"} quella creata in automatico.`
      : `Icona ${nome} eliminata.`,
  };
};

Object.assign(module.exports, {
  iconeAnniPresenti,
  impostaIconaAnno,
  eliminaIconaAnno,
});
