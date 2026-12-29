// ---------- immagini del sito: Madonnina, copertine, statistiche, loghi ----------
// Elenca le immagini "fisse" del sito (quelle fuori dalle gallerie dei periodi e dalle bici) e dice
// dove ognuna è usata. Sostituire e eliminare sono nel file immagini/sito-modifica.js.
// Tutti i nomi iniziano con "imm" perché il file fa parte dello stesso modulo di bici.js.
const IMM_IMMAGINE = /\.(?:png|jpe?g|webp|gif)$/i;
const IMM_TESTO = /\.(?:html|json|js|css)$/i;
const IMM_ESCLUSE = new Set([
  ".git",
  "node_modules",
  "logica",
  "server",
  "comandi",
  "Img",
  "Img",
]);

// Tutti i file di testo del sito dove può comparire un'immagine (html, json, js, css).
const immTesti = (cartella = RADICE, trovati = []) => {
  for (const voce of fs.readdirSync(cartella, { withFileTypes: true })) {
    if (IMM_ESCLUSE.has(voce.name)) continue;
    const completo = path.join(cartella, voce.name);
    if (completo === path.join(RADICE, "gestionale")) continue;
    if (voce.isDirectory()) immTesti(completo, trovati);
    else if (IMM_TESTO.test(voce.name))
      trovati.push(path.relative(RADICE, completo).split(path.sep).join("/"));
  }
  return trovati;
};
// Come si può scrivere il percorso nei file del sito: con e senza codifica (spazi), sempre dopo "Img/".
const immForme = (rel) => {
  const sotto = rel.slice("Img/".length);
  return [...new Set([sotto, encodeURI(sotto)])];
};
const immUsi = (rel, testi) => {
  const forme = immForme(rel).map((s) => `Img/${s}`.toLowerCase());
  return testi
    .filter((t) => forme.some((f) => t.testo.includes(f)))
    .map((t) => t.file);
};
const immLeggiTesti = () =>
  immTesti().map((file) => ({
    file,
    testo: fs.readFileSync(assoluto(file), "utf8").toLowerCase(),
  }));

const immFileCartella = (cartellaRel) => {
  const dir = assoluto(cartellaRel);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(
      (v) => v.isFile() && !v.name.startsWith(".") && IMM_IMMAGINE.test(v.name),
    )
    .map((v) => `${cartellaRel}/${v.name}`)
    .sort((a, b) => a.localeCompare(b, "it", { numeric: true }));
};
const immGruppi = () => {
  const stagioni = new Set(
    Object.values(STAGIONI).map((s) => s.cartella.toLowerCase()),
  );
  const eCopertina = (rel) => stagioni.has(path.parse(rel).name.toLowerCase());
  return [
    {
      id: "copertine",
      titolo: "Copertine delle stagioni",
      descrizione:
        "Stanno in cima alla pagina di ogni stagione e fanno da icona della scheda.",
      file: immFileCartella("Img/Copertine").filter(eCopertina),
    },
    {
      id: "statistiche",
      titolo: "Statistiche: logo e icone degli anni",
      descrizione:
        "Il logo della pagina Statistiche e l'icona di ogni anno (Img/Statistiche/Anni).",
      file: [
        ...immFileCartella("Img/Statistiche"),
        ...immFileCartella("Img/Statistiche/Anni"),
      ],
    },
    {
      id: "loghi",
      titolo: "Loghi",
      descrizione: "Tutto quello che sta in Img/Sito/Loghi.",
      file: immFileCartella("Img/Sito/Loghi"),
    },
    {
      id: "generali",
      titolo: "Immagini generali",
      descrizione: "Immagini della home e del menu.",
      file: immFileCartella("Img/Sito"),
    },
  ];
};

const immScheda = (rel, testi) => {
  const stato = fs.statSync(assoluto(rel));
  const url = `/Img/${rel.slice("Img/".length)}`;
  return {
    rel,
    url,
    nome: path.basename(rel),
    src: `${encodeURI(url)}?v=${Math.round(stato.mtimeMs)}`,
    kb: Math.max(1, Math.round(stato.size / 1024)),
    usi: immUsi(rel, testi),
  };
};

const elencoImmaginiSito = () => {
  const testi = immLeggiTesti();
  const dati = biciLeggi();
  const home = dati.intestazioni.home;
  return {
    ok: true,
    madonnina: {
      url: home,
      esiste: !!home && fs.existsSync(assoluto(biciPercorso(home))),
    },
    gruppi: immGruppi().map((g) => ({
      ...g,
      file: g.file.map((rel) => immScheda(rel, testi)),
    })),
  };
};

// Toglie l'immagine della Madonnina dalla schermata iniziale e cancella il file se non serve più.
const eliminaMadonninaBici = () => {
  const dati = biciLeggi();
  const vecchia = dati.intestazioni.home;
  if (!vecchia)
    throw new Error("La schermata iniziale non ha nessuna immagine.");
  dati.intestazioni.home = "";
  biciScrivi(dati);
  biciEliminaOrfane([vecchia], dati);
  return {
    ok: true,
    messaggio:
      "Immagine della Madonnina eliminata: la pagina Bici mostra solo la frase.",
  };
};

Object.assign(module.exports, { elencoImmaginiSito, eliminaMadonninaBici });
