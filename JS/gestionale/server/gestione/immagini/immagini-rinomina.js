// ---------- cambiare nome a una qualsiasi immagine di Img/ ----------
// L'estensione resta la stessa; i riferimenti nel sito (anche l'avatar in Users.json)
// vengono aggiornati nella stessa transazione. Le bandiere si rinominano dalla loro sezione.
const rinominaImmagine = (d) => {
  d = d || {};
  const file = String(d.rel || "").replace(/^Img\//, "");
  if (!tutteLeImmagini().immagini.some((i) => i.file === file))
    throw new Error("Immagine non trovata.");
  const rel = `Img/${file}`;
  if (path.posix.dirname(rel) === CARTELLA_BANDIERE)
    throw new Error(
      "Il nome di una bandiera non si può cambiare qui: usa la sezione Bandiere.",
    );
  const vecchio = path.posix.parse(rel);
  if (vecchio.dir === "Img/Statistiche/Anni" && /^\d{4}$/.test(vecchio.name))
    throw new Error(
      "Il nome di questa icona è l'anno e serve alla pagina: non si può cambiare.",
    );
  let base = String(d.nome || "").trim();
  if (base.toLowerCase().endsWith(vecchio.ext.toLowerCase()))
    base = base.slice(0, -vecchio.ext.length);
  if (!/^[\p{L}\p{N}_ -]+(\.[\p{L}\p{N}_ -]+)*$/u.test(base))
    throw new Error("Nome non valido: usa lettere, numeri, spazi, trattini.");
  const nuovaRel = `${vecchio.dir}/${base}${vecchio.ext}`;
  if (nuovaRel === rel) return { ok: true, rel, messaggio: "Nome invariato." };
  if (fs.existsSync(assoluto(nuovaRel)))
    throw new Error(`Esiste già ${nuovaRel}: scegli un altro nome.`);
  const modifiche = new Map([[nuovaRel, fs.readFileSync(assoluto(rel))]]);
  immRiscriviRiferimenti(rel, nuovaRel, modifiche);
  if (vecchio.dir === CARTELLA_AVATAR) {
    const dati = jsonInModifiche(modifiche, FILE_UTENTI);
    for (const u of dati.users || [])
      if (u.avatar === vecchio.base) u.avatar = `${base}${vecchio.ext}`;
    modifiche.set(FILE_UTENTI, formattaJson(dati));
  }
  scriviTransazione(modifiche);
  fs.rmSync(assoluto(rel), { force: true });
  return { ok: true, rel: nuovaRel, messaggio: `Ora si chiama ${nuovaRel}.` };
};

Object.assign(module.exports, { rinominaImmagine });

// ---------- usare un'immagine già presente al posto di un'altra ----------
// Nessun file viene creato, copiato o cancellato: cambiano solo i riferimenti nel sito,
// che da `rel` passano a `con` (stessa cartella). La vecchia immagine resta disponibile.
const usaImmaginePresente = (d) => {
  d = d || {};
  const tutte = new Set(tutteLeImmagini().immagini.map((i) => `Img/${i.file}`));
  const rel = String(d.rel || "");
  const con = String(d.con || "");
  if (!tutte.has(rel) || !tutte.has(con))
    throw new Error("Immagine non trovata.");
  const cartella = path.posix.dirname(rel);
  if (path.posix.dirname(con) !== cartella)
    throw new Error(`Scegli un'immagine della stessa cartella (${cartella}).`);
  if (cartella === CARTELLA_BANDIERE)
    throw new Error("Le bandiere si gestiscono dalla sezione Bandiere.");
  if (rel === con) return { ok: true, messaggio: "È già quella in uso." };
  const modifiche = new Map();
  immRiscriviRiferimenti(rel, con, modifiche);
  if (cartella === CARTELLA_AVATAR) {
    const prima = path.posix.basename(rel);
    const dati = jsonInModifiche(modifiche, FILE_UTENTI);
    let cambiati = 0;
    for (const u of dati.users || [])
      if (u.avatar === prima) {
        u.avatar = path.posix.basename(con);
        cambiati += 1;
      }
    if (cambiati) modifiche.set(FILE_UTENTI, formattaJson(dati));
  }
  if (!modifiche.size)
    throw new Error(
      `${rel} non è usata in nessuna pagina: non c'è nulla da collegare a ${con}.`,
    );
  scriviTransazione(modifiche);
  return {
    ok: true,
    messaggio: `Ora il sito usa ${con} (nessuna copia; ${rel} resta nella cartella).`,
  };
};

Object.assign(module.exports, { usaImmaginePresente });
