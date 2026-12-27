// bici/validazioni.js — continua catalogo.js.
const biciDecodificaFile = (f) => {
  if (!f || typeof f.base64 !== "string" || !f.base64)
    throw new Error("Immagine mancante: scegli un file.");
  const buffer = Buffer.from(f.base64, "base64");
  if (buffer.length < 12) throw new Error("L'immagine non è valida.");
  if (buffer.length > MAX_IMMAGINE_BICI)
    throw new Error("L'immagine è troppo grande: il limite è 50 MB.");
  return {
    buffer,
    estensione: biciEstensione(buffer),
    nome: String(f.nome || ""),
  };
};
// Decide dove va l'immagine (stessa cartella, senza sovrascrivere altro) e la mette tra le
// modifiche della transazione. Se in quella cartella c'è già un file identico lo riusa.
const biciPrevediFile = (cartellaRel, nomeBase, file, modifiche) => {
  const dir = assoluto(cartellaRel);
  if (fs.existsSync(dir))
    for (const n of fs.readdirSync(dir)) {
      const p = path.join(dir, n);
      if (
        fs.statSync(p).isFile() &&
        fs.statSync(p).size === file.buffer.length &&
        fs.readFileSync(p).equals(file.buffer)
      )
        return biciUrl(`${cartellaRel}/${n}`);
    }
  const base =
    nomeCartella(path.parse(nomeBase || file.nome || "").name) || "immagine";
  let nome = `${base}.${file.estensione}`;
  for (
    let n = 2;
    fs.existsSync(path.join(dir, nome)) ||
    modifiche.has(`${cartellaRel}/${nome}`);
    n++
  )
    nome = `${base}-${n}.${file.estensione}`;
  modifiche.set(`${cartellaRel}/${nome}`, file.buffer);
  return biciUrl(`${cartellaRel}/${nome}`);
};
// Dopo una scrittura riuscita: toglie dal disco le immagini che non sono più usate da niente.
const biciEliminaOrfane = (urls, dati) => {
  const usate = biciRiferimenti(dati);
  let eliminate = 0;
  for (const url of new Set(urls)) {
    if (!biciUrlValido(url) || usate.has(url)) continue;
    const file = assoluto(biciPercorso(url));
    if (fs.existsSync(file)) {
      fs.rmSync(file, { force: true });
      eliminate += 1;
      // se la cartella (sotto Img/Bici) è rimasta vuota la tolgo
      const cartella = path.dirname(file);
      if (
        cartella !== assoluto(CARTELLA_IMG_BICI) &&
        cartella.startsWith(assoluto(CARTELLA_IMG_BICI)) &&
        fs.readdirSync(cartella).length === 0
      )
        fs.rmdirSync(cartella);
    }
  }
  return eliminate;
};
const biciElencoFile = (rel = CARTELLA_IMG_BICI, trovati = []) => {
  const dir = assoluto(rel);
  if (!fs.existsSync(dir)) return trovati;
  for (const voce of fs.readdirSync(dir, { withFileTypes: true })) {
    if (voce.isDirectory()) biciElencoFile(`${rel}/${voce.name}`, trovati);
    else if (/\.(?:png|jpe?g|webp|gif)$/i.test(voce.name))
      trovati.push(biciUrl(`${rel}/${voce.name}`));
  }
  return trovati;
};

// ---------- validazioni ----------
const biciTesto = (v, etichetta, max) => {
  const t = String(v ?? "").trim();
  if (!t) throw new Error(`${etichetta} è obbligatorio.`);
  if (t.length > max || /[<>\u0000-\u001f]/.test(t))
    throw new Error(
      `${etichetta} non può superare ${max} caratteri né contenere < o >.`,
    );
  return t;
};
const biciNumero = (v, etichetta, min, max, intero = true) => {
  const n = Number(String(v ?? "").replace(",", "."));
  if (
    !Number.isFinite(n) ||
    (intero && !Number.isInteger(n)) ||
    n < min ||
    n > max
  )
    throw new Error(
      `${etichetta}: inserisci un numero ${intero ? "intero " : ""}tra ${min} e ${max}.`,
    );
  return n;
};

// ---------- elenco per il gestionale ----------
const elencoBici = () => {
  const dati = biciLeggi();
  const riferimenti = biciRiferimenti(dati);
  const esiste = (url) =>
    biciUrlValido(url) && fs.existsSync(assoluto(biciPercorso(url)));
  const immagine = (url) => ({
    url,
    esiste: esiste(url),
    usi: riferimenti.get(url) || 0,
  });
  return {
    ok: true,
    categorie: dati.categorie.map((c) => ({
      ...c,
      nBici: dati.bici.filter((b) => b.tipo === c.id).length,
    })),
    icone: BICI_ICONE,
    intro: dati.intro,
    home: immagine(dati.intestazioni.home),
    intestazioni: Object.fromEntries(
      dati.categorie.map((c) => [c.id, dati.intestazioni[c.id].map(immagine)]),
    ),
    bici: dati.bici.map((b) => ({ ...b, immagineEsiste: esiste(b.immagine) })),
    immaginiPresenti: biciElencoFile().map(immagine),
  };
};
