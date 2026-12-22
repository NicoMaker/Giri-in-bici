// immagini-foto-periodi.js — continua immagini-presenti.js.
// Nomi dei file citati nella galleria della pagina del periodo.
const fotoInGalleria = (html, base) => {
  const trovate = new Set();
  const re = new RegExp(`href="${escRegExp(base)}/([^"/]+)"`, "g");
  for (const m of html.matchAll(re)) trovate.add(decodeURIComponent(m[1]));
  return trovate;
};
const leggiPagina = (rel) => {
  const file = assoluto(rel);
  if (!fs.existsSync(file)) throw new Error(`Pagina non trovata: ${rel}`);
  return fs.readFileSync(file, "utf8");
};

const fotoPeriodo = ({ stagione, periodo }) => {
  const d = datiPeriodoFoto(stagione, periodo);
  const nella = fotoInGalleria(leggiPagina(d.pagina), d.base);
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
  let html = leggiPagina(d.pagina);
  let tolte = 0;
  for (const n of nomi) {
    const href = `href="${d.base}/${n}"`;
    const blocco = /[ \t]*<a\b[^>]*?class="shot"[\s\S]*?<\/a>[ \t]*\n?/g;
    html = html.replace(blocco, (b) => {
      if (!b.includes(href)) return b;
      tolte += 1;
      return "";
    });
  }
  const copie = nomi.map((n) => {
    const file = assoluto(`${d.cartella}/${n}`);
    return { file, byte: fs.readFileSync(file) };
  });
  scriviTransazione(new Map([[d.pagina, html]]));
  try {
    copie.forEach((c) => fs.rmSync(c.file, { force: true }));
  } catch (errore) {
    copie.forEach((c) => fs.writeFileSync(c.file, c.byte));
    throw errore;
  }
  return {
    ok: true,
    eliminati: nomi.length,
    messaggio: `${nomi.length === 1 ? "Foto eliminata" : `${nomi.length} foto eliminate`} da ${d.s.testo} ${periodo}${tolte ? " e dalla galleria" : ""}.`,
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
