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
  const altri = immUsi(rel, immLeggiTesti());
  if (altri.length)
    throw new Error(
      `L'icona è citata anche in ${altri.slice(0, 3).join(", ")}: toglila prima da lì.`,
    );
  if (usano.length && !d.sostituisci)
    throw new Error(
      `L'icona è del ${usano[0].anno}: scegline prima un'altra, oppure conferma e la sostituisco con una creata in automatico.`,
    );
  const byte = fs.readFileSync(percorso);
  const automatiche = usano.map((a) => ({
    nome: `${a.anno}.png`,
    buffer: creaIconaAnno(a.anno, a.colore),
  }));
  if (automatiche.some((x) => x.nome === nome && x.buffer.equals(byte)))
    throw new Error(`${nome} è già l'icona creata in automatico.`);
  fs.rmSync(percorso, { force: true });
  try {
    if (automatiche.length)
      scriviTransazione(
        new Map(automatiche.map((x) => [`${cartella}/${x.nome}`, x.buffer])),
      );
  } catch (errore) {
    fs.writeFileSync(percorso, byte);
    throw errore;
  }
  usano.forEach((a) => icaPulisci(a.anno, `${a.anno}.png`));
  return {
    ok: true,
    messaggio: usano.length
      ? `Icona ${nome} eliminata: il ${usano[0].anno} ora usa quella creata in automatico.`
      : `Icona ${nome} eliminata.`,
  };
};

Object.assign(module.exports, {
  iconeAnniPresenti,
  impostaIconaAnno,
  eliminaIconaAnno,
});
