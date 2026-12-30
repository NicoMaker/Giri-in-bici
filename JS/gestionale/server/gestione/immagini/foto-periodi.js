// immagini/foto-periodi.js — continua immagini/presenti.js.
// Nomi dei file in galleria (json/<Stagione>/Foto/<periodo>.json).
const fotoInGalleria = (d, periodo) => {
  const file = `json/${d.s.cartella}/Foto/${periodo}.json`;
  const elenco = fs.existsSync(assoluto(file)) ? leggi(file) : [];
  return new Set(elenco.map((src) => decodeURIComponent(src.split("/").pop())));
};

// Nei JSON delle foto c'è solo il nome: per cercare e cambiare i collegamenti
// si rimette davanti la cartella (immLeggiTesto) e la si ritoglie al salvataggio (immCompatta).
const immCartellaFoto = (file) => {
  const m = file.match(/^json\/([^/]+)\/Foto\/([^/]+)\.json$/);
  return m ? `/Img/Stagioni/${m[1]}/${m[2]}/` : "";
};
const immLeggiTesto = (file) => {
  const testo = fs.readFileSync(assoluto(file), "utf8");
  const base = immCartellaFoto(file);
  if (!base) return testo;
  const elenco = JSON.parse(testo).map((n) =>
    n.startsWith("/") ? n : base + n,
  );
  return formattaJson(elenco);
};
const immCompatta = (file, testo) => {
  const base = immCartellaFoto(file);
  if (!base) return testo;
  const elenco = JSON.parse(testo).map((n) =>
    n.startsWith(base) ? n.slice(base.length) : n,
  );
  return formattaJson(elenco);
};

const fotoPeriodo = ({ stagione, periodo }) => {
  const d = datiPeriodoFoto(stagione, periodo);
  const nella = fotoInGalleria(d, periodo);
  const foto = elencaImmaginiCartella(d.cartella, FOTO_JPG).map((file) => ({
    file,
    src: `${d.base}/${encodeURIComponent(file)}?v=${Math.round(fs.statSync(assoluto(`${d.cartella}/${file}`)).mtimeMs)}`,
    inGalleria: nella.has(file),
  }));
  return { ok: true, cartella: d.cartella, foto };
};

// Elimina foto di un periodo: toglie il blocco dalla galleria della pagina e cancella il file.
const eliminaFotoPeriodo = ({ stagione, periodo, files }) => {
  const d = datiPeriodoFoto(stagione, periodo);
  const nomi = [
    ...new Set(
      (Array.isArray(files) ? files : []).map((f) =>
        nomeFileImmagine(f, FOTO_JPG),
      ),
    ),
  ];
  if (!nomi.length) throw new Error("Seleziona almeno una foto da eliminare.");
  const mancanti = nomi.filter(
    (n) => !fs.existsSync(assoluto(`${d.cartella}/${n}`)),
  );
  if (mancanti.length)
    throw new Error(
      `Foto non trovate in ${d.cartella}: ${mancanti.join(", ")}.`,
    );
  for (const n of nomi) eliminaImmagineOvunque({ rel: `${d.cartella}/${n}` });
  return {
    ok: true,
    eliminati: nomi.length,
    messaggio: `${nomi.length === 1 ? "Foto eliminata" : `${nomi.length} foto eliminate`} da ${d.s.testo} ${periodo} e dai file che la collegavano.`,
  };
};

// Sostituisce una foto del periodo: stesso nome, così la galleria della pagina non cambia.
const sostituisciFotoPeriodo = ({ stagione, periodo, file, nuovo }) => {
  const d = datiPeriodoFoto(stagione, periodo);
  const nome = nomeFileImmagine(file, FOTO_JPG);
  const percorso = assoluto(`${d.cartella}/${nome}`);
  if (!fs.existsSync(percorso))
    throw new Error(`Foto non trovata in ${d.cartella}: ${nome}.`);
  const scelta = biciDecodificaFile(nuovo);
  if (!["jpg", "jpeg"].includes(scelta.estensione))
    throw new Error("Per le foto dei periodi serve un'immagine .jpg.");
  scriviTransazione(new Map([[`${d.cartella}/${nome}`, scelta.buffer]]));
  return { ok: true, messaggio: `Foto ${nome} sostituita.` };
};

// ---------- tutte le immagini di img, per sceglierne una già presente ----------
const tutteLeImmagini = () => {
  const radice = cartellaImmagini();
  const trovate = [];
  const visita = (sotto) => {
    const voci = fs.readdirSync(assoluto(`${radice}${sotto}`), {
      withFileTypes: true,
    });
    for (const v of voci) {
      if (v.name.startsWith(".")) continue;
      if (v.isDirectory()) visita(`${sotto}/${v.name}`);
      else if (ESTENSIONI_IMMAGINE.test(v.name))
        trovate.push(`${sotto}/${v.name}`.slice(1));
    }
  };
  visita("");
  return {
    ok: true,
    immagini: trovate.sort(ordineNomi).map((file) => ({
      file,
      src: `/Img/${file.split("/").map(encodeURIComponent).join("/")}`,
    })),
  };
};

Object.assign(module.exports, {
  tutteLeImmagini,
  avatarPresenti,
  eliminaAvatarFile,
  fotoPeriodo,
  eliminaFotoPeriodo,
  sostituisciFotoPeriodo,
});
