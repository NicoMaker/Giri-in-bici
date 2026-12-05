// icone-anni-eliminazione.js — continua icone-anni.js.
const eliminaIconaAnno = (d) => {
  d = d || {};
  const nome = nomeFileImmagine(d.file, ICA_FILE);
  const cartella = icaCartella();
  const percorso = assoluto(`${cartella}/${nome}`);
  if (!fs.existsSync(percorso)) throw new Error("L'icona non esiste più.");
  const rel = `${cartellaImmagini()}/Statistiche/Anni/${nome}`;
  const usano = iconeAnniPresenti().anni.filter((a) => a.file === nome);
  // altri file del sito (json, js, css...) che citano l'icona: non li tocco
  const pagineAnni = new Set(usano.map((a) => icaPagina(a.anno)));
  const altri = immUsi(rel, immLeggiTesti()).filter((f) => !pagineAnni.has(f));
  if (altri.length)
    throw new Error(
      `L'icona è citata anche in ${altri.slice(0, 3).join(", ")}: toglila prima da lì.`,
    );
  const modifiche = new Map();
  for (const a of usano) {
    if (!d.sostituisci)
      throw new Error(
        `L'icona è usata dal ${usano.map((x) => x.anno).join(", ")}: scegli prima un'altra icona, oppure conferma e la sostituisco con una creata in automatico.`,
      );
    const automatica = `${a.anno}.png`;
    if (automatica === nome)
      throw new Error(
        `${nome} è già l'icona creata in automatico per il ${a.anno}: scegline prima un'altra.`,
      );
    if (!fs.existsSync(assoluto(`${cartella}/${automatica}`)))
      modifiche.set(
        `${cartella}/${automatica}`,
        creaIconaAnno(a.anno, a.colore),
      );
    modifiche.set(
      icaPagina(a.anno),
      icaImposta(
        fs.readFileSync(assoluto(icaPagina(a.anno)), "utf8"),
        automatica,
      ),
    );
  }
  if (modifiche.size) scriviTransazione(modifiche);
  const byte = fs.readFileSync(percorso);
  try {
    fs.rmSync(percorso, { force: true });
  } catch (errore) {
    fs.writeFileSync(percorso, byte);
    throw errore;
  }
  return {
    ok: true,
    messaggio: usano.length
      ? `Icona ${nome} eliminata: ${usano.map((x) => x.anno).join(", ")} ora ${usano.length > 1 ? "usano" : "usa"} quella creata in automatico.`
      : `Icona ${nome} eliminata.`,
  };
};

Object.assign(module.exports, {
  iconeAnniPresenti,
  impostaIconaAnno,
  eliminaIconaAnno,
});
