// Elimina una bandiera: toglie la voce dal catalogo e cancella l'immagine.
// Se è ancora usata in qualche giro si ferma, così nessun giro resta con un'immagine rotta.
const eliminaBandieraPersonalizzata = (codice) => {
  sincronizzaBandiere();
  const archivio = leggiBandierePersonalizzate();
  const bandiera = archivio.find((b) => b.codice === codice);
  if (!bandiera) throw new Error("Bandiera non trovata nel catalogo.");
  const usi = elencoGiri().filter((g) =>
    String(g.luogo || "").includes(`{${codice}}`),
  ).length;
  if (usi)
    throw new Error(
      `La bandiera ${bandiera.nome} è usata in ${usi} ${usi === 1 ? "giro" : "giri"}: toglila prima dai giri (bandiera nel luogo), poi eliminala.`,
    );
  const file = percorsoBandiera(bandiera.file);
  const byte = fs.existsSync(file) ? fs.readFileSync(file) : null;
  scriviTransazione(
    new Map([
      [
        FILE_BANDIERE_PERSONALIZZATE,
        formattaJson(senzaCodice(archivio.filter((b) => b.codice !== codice))),
      ],
    ]),
  );
  try {
    fs.rmSync(file, { force: true });
  } catch (errore) {
    if (byte) fs.writeFileSync(file, byte);
    throw errore;
  }
  return { ok: true, messaggio: `Bandiera "${bandiera.nome}" eliminata.` };
};
// Elimina più bandiere insieme. Quelle ancora usate nei giri restano al loro posto e vengono elencate.
const eliminaBandiere = ({ codici }) => {
  const richieste = [
    ...new Set((Array.isArray(codici) ? codici : []).map(String)),
  ];
  if (!richieste.length)
    throw new Error("Seleziona almeno una bandiera da eliminare.");
  sincronizzaBandiere();
  const archivio = leggiBandierePersonalizzate();
  const giri = elencoGiri();
  const trovate = archivio.filter((b) => richieste.includes(b.codice));
  if (!trovate.length)
    throw new Error("Le bandiere selezionate non esistono più.");
  const usata = (b) =>
    giri.some((g) => String(g.luogo || "").includes(`{${b.codice}}`));
  const bloccate = trovate.filter(usata);
  const daEliminare = trovate.filter((b) => !usata(b));
  if (!daEliminare.length)
    throw new Error(
      `Non elimino nulla: ${bloccate.map((b) => b.nome).join(", ")} ${bloccate.length === 1 ? "è usata" : "sono usate"} nei giri. ${bloccate.length === 1 ? "Toglila" : "Toglile"} prima dai giri.`,
    );
  const codiciVia = new Set(daEliminare.map((b) => b.codice));
  const copie = daEliminare.map((b) => ({
    file: percorsoBandiera(b.file),
    byte: fs.existsSync(percorsoBandiera(b.file))
      ? fs.readFileSync(percorsoBandiera(b.file))
      : null,
  }));
  scriviTransazione(
    new Map([
      [
        FILE_BANDIERE_PERSONALIZZATE,
        formattaJson(
          senzaCodice(archivio.filter((b) => !codiciVia.has(b.codice))),
        ),
      ],
    ]),
  );
  try {
    copie.forEach((c) => fs.rmSync(c.file, { force: true }));
  } catch (errore) {
    copie.forEach((c) => c.byte && fs.writeFileSync(c.file, c.byte));
    throw errore;
  }
  const base =
    daEliminare.length === 1
      ? "Bandiera eliminata"
      : `${daEliminare.length} bandiere eliminate`;
  return {
    ok: true,
    eliminati: daEliminare.length,
    bloccate: bloccate.map((b) => b.nome),
    messaggio: bloccate.length
      ? `${base}. Non eliminate perché usate nei giri: ${bloccate.map((b) => b.nome).join(", ")}.`
      : `${base}.`,
  };
};
const elencoPaesi = () => {
  sincronizzaBandiere();
  return leggiElencoPaesi();
};
module.exports = {
  elencoUtenti,
  salvaUtente,
  salvaAvatarUtente,
  eliminaUtente,
  eliminaUtenti,
  elencoPaesi,
  sincronizzaBandiere,
  salvaBandieraPersonalizzata,
  modificaBandieraPersonalizzata,
  scambiaImmaginiBandiere,
  eliminaBandieraPersonalizzata,
  eliminaBandiere,
  codiceBandiera,
  elencoNazioni,
  elencoGiri,
  listaStagioni,
  listaPeriodiGestibili,
  salvaGiro,
  eliminaGiro,
  eliminaGiri,
  salvaColore,
  eliminaPeriodo,
  eliminaPeriodi,
  salvaStagione,
};
