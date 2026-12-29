// bici/cartelle.js — cartelle per personaggio delle immagini d'intestazione.
const baNomeCartella = (n) => {
  const s = String(n || "").trim();
  if (s && !/^[\p{L}\p{N} _-]+$/u.test(s))
    throw new Error("Nome cartella: solo lettere, numeri, spazi, - e _.");
  return s;
};
// Sposta i file e riscrive i loro percorsi in bici.json.
const baSposta = (dati, coppie) => {
  for (const [, a] of coppie)
    if (fs.existsSync(assoluto(biciPercorso(a))))
      throw new Error(`Esiste già ${a}: rinomina prima il file.`);
  const nuovi = new Map(coppie);
  const cambia = (u) => nuovi.get(u) || u;
  for (const [da, a] of coppie) {
    fs.mkdirSync(path.dirname(assoluto(biciPercorso(a))), { recursive: true });
    fs.renameSync(assoluto(biciPercorso(da)), assoluto(biciPercorso(a)));
  }
  dati.intestazioni.home = cambia(dati.intestazioni.home);
  for (const [k, v] of Object.entries(dati.intestazioni))
    if (Array.isArray(v)) dati.intestazioni[k] = v.map(cambia);
  dati.bici.forEach((b) => (b.immagine = cambia(b.immagine)));
  biciScrivi(dati);
  for (const [da] of coppie) {
    const dir = path.dirname(assoluto(biciPercorso(da)));
    const base = assoluto(`${CARTELLA_IMG_BICI}/Intestazione/AI`);
    if (
      path.dirname(dir) !== base &&
      fs.existsSync(dir) &&
      !fs.readdirSync(dir).length
    )
      fs.rmdirSync(dir);
  }
};
// d.azione: "sposta" (url → d.a), "rinomina" (d.da → d.a), "elimina" (d.da).
const cartellaIntestazioneBici = (d) => {
  d = d || {};
  const dati = biciLeggi();
  const c = biciCategoriaDa(dati, d.categoria);
  const radice = `/Img/Bici/Intestazione/AI/${c.cartella}/`;
  const da = baNomeCartella(d.da);
  const a = baNomeCartella(d.a);
  if (d.azione === "sposta") {
    const url = String(d.url || "");
    if (!dati.intestazioni[c.id].includes(url))
      throw new Error("Immagine non trovata in questa categoria.");
    const nuovo = radice + (a ? `${a}/` : "") + path.posix.basename(url);
    if (nuovo !== url) baSposta(dati, [[url, nuovo]]);
    return { ok: true, messaggio: "Immagine spostata." };
  }
  if (!da) throw new Error("Scegli una cartella.");
  const prefisso = `${radice}${da}/`;
  const dentro = biciElencoFile().filter((u) => u.startsWith(prefisso));
  if (d.azione === "rinomina") {
    if (!a) throw new Error("Scrivi il nuovo nome.");
    baSposta(
      dati,
      dentro.map((u) => [u, `${radice}${a}/${u.slice(prefisso.length)}`]),
    );
    return { ok: true, messaggio: "Cartella rinominata." };
  }
  if (d.azione !== "elimina") throw new Error("Azione non valida.");
  for (const [k, v] of Object.entries(dati.intestazioni))
    if (Array.isArray(v))
      dati.intestazioni[k] = v.filter((u) => !u.startsWith(prefisso));
  biciScrivi(dati);
  biciEliminaOrfane(dentro, dati);
  return { ok: true, messaggio: "Cartella eliminata." };
};
