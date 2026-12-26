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
