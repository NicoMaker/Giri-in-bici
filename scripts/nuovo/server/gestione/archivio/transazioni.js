const jsonInModifiche = (map, rel) =>
  map.has(rel) ? JSON.parse(map.get(rel)) : leggi(rel);
const stagioneConfig = (map, chiave) => {
  const s = STAGIONI[chiave];
  const file = `json/${s.cartella}/generale.json`;
  const generale = jsonInModifiche(map, file);
  const statistiche = jsonInModifiche(map, PERCORSO_STAGIONI_JSON);
  const voce = statistiche.seasons.find(
    (x) => x.name === chiave || x.name === s.testo,
  );
  if (!voce)
    throw new Error(`Configurazione statistiche non trovata per ${s.testo}.`);
  return { s, file, generale, statistiche, voce };
};
// Le pagine di una cartella sono tutte uguali: se ne copia una vera già esistente.
const paginaModello = (cartella, chiavi) => {
  for (const chiave of [...chiavi].reverse()) {
    const file = assoluto(`${cartella}/${chiave}.html`);
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, "utf8");
    if (!html.includes('http-equiv="refresh"')) return html;
  }
  throw new Error(`Nessuna pagina modello trovata in ${cartella}.`);
};
const garantisciPeriodo = (map, chiave, periodo) => {
  const { s, file, generale, statistiche, voce } = stagioneConfig(map, chiave);
  const periodFile = nomeFileGiri(chiave, periodo);
  if (!generale.subPeriods[periodo]) {
    generale.subPeriods[periodo] = periodFile;
    voce.subPeriods[periodo] = periodFile;
    map.set(file, formattaJson(generale));
    map.set(PERCORSO_STAGIONI_JSON, formattaJson(statistiche));
    map.set(periodFile, "[]\n");
    const pagina = `${s.cartella}/${periodo}.html`;
    if (!fs.existsSync(assoluto(pagina)))
      map.set(
        pagina,
        paginaModello(s.cartella, Object.keys(generale.subPeriods)),
      );
  }
};
const aggiornaStatistica = (map, anno, mese, deltaKm, deltaGiri) => {
  const storico = jsonInModifiche(map, PERCORSO_STORICO_JSON);
  const file =
    storico.anni[String(anno)] || `json/Statistiche/anni/${anno}.json`;
  let dati;
  if (map.has(file)) dati = JSON.parse(map.get(file));
  else if (fs.existsSync(assoluto(file))) dati = leggi(file);
  else {
    dati = { year: String(anno), numberOfRaces: 0, data: {} };
    storico.anni[String(anno)] = file;
    const colori = ["#2dd4bf", "#60a5fa", "#f59e0b", "#a78bfa"];
    storico.coloriAnni = storico.coloriAnni || [];
    storico.coloriAnni.push(colori[(anno - 1) % colori.length]);
    const pagina = `Statistiche/Anni/${anno}.html`;
    if (!fs.existsSync(assoluto(pagina)))
      map.set(
        pagina,
        paginaModello("Statistiche/Anni", Object.keys(storico.anni)),
      );
    map.set(PERCORSO_STORICO_JSON, formattaJson(storico));
    // icona del nuovo anno: <anno>.png creata in automatico, se non ce n'è già una
    if (!icaCorrente(anno))
      map.set(
        `${icaCartella()}/${anno}.png`,
        creaIconaAnno(String(anno), storico.coloriAnni.at(-1)),
      );
  }
  const meseNome = MESI[mese];
  const nuovoKm = (Number(dati.data[meseNome]) || 0) + deltaKm;
  if (!Number.isFinite(nuovoKm) || nuovoKm < 0)
    throw new Error(
      `La modifica produrrebbe km negativi in ${meseNome} ${anno}.`,
    );
  dati.data[meseNome] = nuovoKm;
  dati.numberOfRaces = (Number(dati.numberOfRaces) || 0) + deltaGiri;
  if (dati.numberOfRaces < 0)
    throw new Error(
      `Il totale delle corse di ${anno} non può diventare negativo.`,
    );
  map.set(file, formattaJson(dati));
};
const normalize = (data) => {
  const d = parseData(data.data);
  const stagione = String(data.stagione || "");
  if (!STAGIONI[stagione]) throw new Error("Scegli una stagione valida.");
  const lg = normalizzaLuogo(data);
  const km = Number(data.km);
  if (!Number.isInteger(km) || km <= 0)
    throw new Error("I km devono essere un numero intero maggiore di zero.");
  return { d, stagione, periodo: periodoGiro(stagione, d), ...lg, km };
};
const salvaGiro = (body) => {
  const changes = new Map();
  let old = null;
  if (body.id) {
    const ref = stagioneDaId(body.id);
    const oldFile = nomeFileGiri(ref.chiave, ref.periodo);
    const list = leggi(oldFile);
    if (!list[ref.index])
      throw new Error("Il giro da modificare non esiste più.");
    const oldDate = dataSalvata(list[ref.index]);
    if (!oldDate)
      throw new Error("La data del giro esistente non è leggibile.");
    old = {
      ref,
      oldFile,
      list,
      ride: list[ref.index],
      date: {
        ...oldDate,
        anno: annoPeriodo(ref.chiave, ref.periodo, oldDate.mese),
      },
    };
  }
  const n = normalize(body);
  const targetFile = nomeFileGiri(n.stagione, n.periodo);
  garantisciPeriodo(changes, n.stagione, n.periodo);
  if (old) {
    if (old.oldFile === targetFile) {
      const list = changes.has(targetFile)
        ? JSON.parse(changes.get(targetFile))
        : old.list;
      list.splice(old.ref.index, 1);
      changes.set(targetFile, formattaJson(list));
    } else {
      old.list.splice(old.ref.index, 1);
      changes.set(old.oldFile, formattaJson(old.list));
    }
  }
  const list = changes.has(targetFile)
    ? JSON.parse(changes.get(targetFile))
    : leggi(targetFile);
  const nomeData = `${String(n.d.giorno).padStart(2, "0")} ${MESI[n.d.mese]}`;
  const place = costruisciPlace(n);
  verificaBandiere(n.luogo, n.links); // ogni bandiera usata deve esistere in Img/Icons/Bandiere/<Nome>/
  list.push({ date: nomeData, place, distance: n.km });
  list.sort((a, b) => {
    const da = dataSalvata(a),
      db = dataSalvata(b);
    if (!da || !db) return 0;
    const ordine = (x) =>
      STAGIONI[n.stagione].formato === "biennio"
        ? x.mese >= 8
          ? x.mese - 8
          : x.mese + 4
        : x.mese;
    return ordine(da) - ordine(db) || da.giorno - db.giorno;
  });
  changes.set(targetFile, formattaJson(list));
  if (old) {
    aggiornaStatistica(
      changes,
      old.date.anno,
      old.date.mese,
      -Number(old.ride.distance || 0),
      0,
    );
    aggiornaStatistica(changes, n.d.anno, n.d.mese, n.km, 0);
  } else aggiornaStatistica(changes, n.d.anno, n.d.mese, n.km, 1);
  scriviTransazione(changes);
  return {
    ok: true,
    messaggio: old
      ? "Giro modificato e statistiche aggiornate."
      : "Giro aggiunto e statistiche aggiornate.",
  };
};
