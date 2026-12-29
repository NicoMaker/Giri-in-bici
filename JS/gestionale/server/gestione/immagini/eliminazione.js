// ---------- eliminare un'immagine insieme ai suoi collegamenti ----------
// Si cancella il file e, nella stessa transazione, si toglie ogni riferimento nei file del sito:
// riquadri della galleria, <img>/<link>/<meta>, url() nei CSS, voci nei JSON e avatar in Users.json.

// Il percorso dell'immagine comunque sia scritto: relativo, assoluto o con l'indirizzo del sito.
const immModello = (rel) =>
  `[^"'\\s()<>=]*Img/(?:${immForme(rel).map(escRegExp).join("|")})(?:\\?[^"'\\s()<>]*)?(?=["'\\s)<>#]|$)`;

const immPulisciTesto = (testo, rel) => {
  const f = immModello(rel);
  const contiene = new RegExp(f, "i");
  const togli = (blocco) => (contiene.test(blocco) ? "" : blocco);
  return (
    testo
      // riquadro della galleria: via tutto il blocco
      .replace(/[ \t]*<a\b[^>]*?class="shot"[\s\S]*?<\/a>[ \t]*\r?\n?/gi, togli)
      .replace(
        /[ \t]*<(?:img|link|meta|source)\b(?:[^>"']|"[^"]*"|'[^']*')*>[ \t]*(?:\r?\n)?/gi,
        togli,
      )
      .replace(new RegExp(`url\\(\\s*(["']?)${f}\\1\\s*\\)`, "gi"), "none")
      // quello che resta (es. un percorso in una stringa) diventa vuoto
      .replace(new RegExp(`(["'])${f}\\1`, "gi"), "$1$1")
  );
};

// Nei JSON: la voce sparisce dagli elenchi, negli oggetti resta vuota.
const immPulisciValore = (valore, rel, chiave) => {
  const intero = new RegExp(`^${immModello(rel)}$`, "i");
  const eLei = (v) => typeof v === "string" && intero.test(v);
  if (Array.isArray(valore))
    return valore.filter((v) => !eLei(v)).map((v) => immPulisciValore(v, rel));
  if (valore && typeof valore === "object")
    return Object.fromEntries(
      Object.entries(valore).map(([k, v]) => [k, immPulisciValore(v, rel, k)]),
    );
  if (typeof valore !== "string") return valore;
  if (eLei(valore)) return "";
  // le icone delle stagioni sono scritte col solo nome del file
  if (
    ["icon", "image"].includes(chiave) &&
    path.posix.dirname(rel) === "Img/Icons/Stagioni" &&
    valore === path.posix.basename(rel)
  )
    return "";
  return immPulisciTesto(valore, rel);
};

const immModificheSenza = (rel) => {
  const modifiche = new Map();
  for (const file of immTesti()) {
    const testo = fs.readFileSync(assoluto(file), "utf8");
    if (file.endsWith(".json")) {
      const prima = JSON.parse(testo);
      const dopo = immPulisciValore(prima, rel);
      if (JSON.stringify(dopo) !== JSON.stringify(prima))
        modifiche.set(file, formattaJson(dopo));
    } else {
      const nuovo = immPulisciTesto(testo, rel);
      if (nuovo !== testo) modifiche.set(file, nuovo);
    }
  }
  if (path.posix.dirname(rel) === CARTELLA_AVATAR) {
    const nome = path.posix.basename(rel);
    const dati = jsonInModifiche(modifiche, FILE_UTENTI);
    if ((dati.users || []).some((u) => u.avatar === nome)) {
      for (const u of dati.users) if (u.avatar === nome) delete u.avatar;
      modifiche.set(FILE_UTENTI, formattaJson(dati));
    }
  }
  return modifiche;
};

// prova: true -> dice solo quali file cambierebbero, senza toccare nulla.
const eliminaImmagineOvunque = (d) => {
  d = d || {};
  const rel = String(d.rel || "");
  if (!tutteLeImmagini().immagini.some((i) => `Img/${i.file}` === rel))
    throw new Error("Immagine non trovata.");
  const modifiche = immModificheSenza(rel);
  const file = [...modifiche.keys()];
  if (path.posix.dirname(rel) === CARTELLA_BANDIERE && file.length)
    throw new Error(
      "Questa bandiera è ancora usata: eliminala dalla sezione Bandiere.",
    );
  if (d.prova) return { ok: true, file };
  // le icone degli anni hanno la loro regola: la pagina passa a quella automatica
  if (path.posix.dirname(rel) === "Img/Statistiche/Anni")
    return eliminaIconaAnno({
      file: path.posix.basename(rel),
      sostituisci: true,
    });
  const byte = fs.readFileSync(assoluto(rel));
  fs.rmSync(assoluto(rel), { force: true });
  try {
    if (modifiche.size) scriviTransazione(modifiche);
  } catch (errore) {
    fs.writeFileSync(assoluto(rel), byte);
    throw errore;
  }
  return {
    ok: true,
    file,
    messaggio: file.length
      ? `${rel} eliminata e scollegata da ${file.length} file.`
      : `${rel} eliminata.`,
  };
};

Object.assign(module.exports, { eliminaImmagineOvunque });
