// I numeri del momento, pronti da scrivere nel readme. `oggi` si può passare per le prove.
const raccogliDati = (oggi = new Date()) => {
  const periodi = elencaPeriodi();
  const corrente = ultimoPeriodo(periodi);
  const anno = ultimoAnno(oggi);
  // Un anno non ancora iniziato parte da Gennaio.
  const mese = anno > oggi.getFullYear() ? 0 : oggi.getMonth();
  const fileAnno = `json/Statistiche/anni/${anno}.json`;
  const statistiche = leggiOppure(fileAnno, null);
  const dai = sommaDaiGiri(periodi, anno, mese);
  const kmStat =
    statistiche &&
    statistiche.data &&
    Object.hasOwn(statistiche.data, MESI[mese])
      ? Number(statistiche.data[MESI[mese]])
      : null;
  const fotoStagione = corrente
    ? corrente.file.replace("/Periodi/", "/Foto/")
    : null;
  return {
    anno,
    nomeMese: MESI[mese],
    corrente,
    nomeStagione: corrente ? STAGIONI[corrente.chiave].testo : null,
    giriMese: dai.giri,
    kmMese: dai.km,
    fileAnno,
    esisteAnno: Boolean(statistiche),
    kmMeseStatistiche: kmStat,
    corseAnno: statistiche ? Number(statistiche.numberOfRaces) : null,
    fotoStagione,
  };
};

const sezione = (d) => {
  const righe = [];
  righe.push("### Stagione", "");
  if (d.corrente) {
    righe.push(
      `1. **Aggiorna il file JSON per la stagione ${d.nomeStagione} ${d.corrente.periodo}**`,
      `   - **Percorso:** [\`${d.corrente.file}\`](${d.corrente.file})`,
      "   - Aggiungi i dettagli delle corse seguendo lo stesso schema delle altre corse.",
      `   - **Foto:** [\`${d.fotoStagione}\`](${d.fotoStagione})`,
    );
  } else {
    righe.push(
      "1. **Nessuna stagione trovata**",
      "   - Crea la prima stagione dal gestionale (`node JS/gestionale/server.js`).",
    );
  }
  righe.push("", "### Statistiche", "");
  righe.push(
    `1. **Aggiorna il file JSON per le statistiche per il ${d.anno}**`,
    `   - **Percorso:** [\`${d.fileAnno}\`](${d.fileAnno})`,
  );
  if (d.esisteAnno) {
    righe.push(
      `   - Modifica i chilometri (km) di ${d.nomeMese} e aggiorna il numero totale di corse dell'anno.`,
    );
  } else {
    righe.push(
      `   - Il file del ${d.anno} non esiste ancora: crealo dal gestionale ("Un nuovo ANNO di Statistiche").`,
    );
  }
  return righe.join("\n");
};

const blocco = (d) =>
  `${INIZIO}\n<!-- Sezione generata da JS/gestionale/comandi/aggiorna-readme.js: non modificarla a mano. -->\n\n${sezione(d)}\n\n${FINE}`;

// Il readme aggiornato (stringa). Se i segnaposto non ci sono ancora, li crea al posto
// della vecchia sezione scritta a mano (da "### Stagione" al titolo successivo).
const costruisciReadme = (testo, d) => {
  const nuovo = blocco(d);
  const i = testo.indexOf(INIZIO);
  const f = testo.indexOf(FINE);
  if (i !== -1 && f > i)
    return testo.slice(0, i) + nuovo + testo.slice(f + FINE.length);
  const da = testo.indexOf("### Stagione");
  const a = testo.indexOf(TITOLO_SUCCESSIVO);
  if (da === -1 || a === -1 || a < da) {
    throw new Error(
      `Nel readme non trovo la sezione da rendere automatica: servono i segnaposto ${INIZIO} ... ${FINE}.`,
    );
  }
  return `${testo.slice(0, da)}${nuovo}\n\n${testo.slice(a)}`;
};

// Riscrive il readme solo se cambia qualcosa. Ritorna { cambiato, file }.
const aggiornaReadme = ({ oggi = new Date(), soloControllo = false } = {}) => {
  const file = path.join(RADICE, "readme.md");
  const prima = fs.readFileSync(file, "utf8");
  const dopo = costruisciReadme(prima, raccogliDati(oggi));
  if (dopo === prima) return { cambiato: false, file };
  if (!soloControllo) fs.writeFileSync(file, dopo, "utf8");
  return { cambiato: true, file };
};

module.exports = {
  aggiornaReadme,
  costruisciReadme,
  raccogliDati,
  sezione,
  blocco,
};
