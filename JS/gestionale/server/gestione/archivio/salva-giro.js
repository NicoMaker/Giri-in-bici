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
