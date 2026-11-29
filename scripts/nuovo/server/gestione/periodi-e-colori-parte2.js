// Nome mostrato e colore generale di una stagione (es. "Estate"). Si salvano in generale.json
// e in stagioni.json: le pagine del sito leggono da lì, quindi tutto si adegua senza toccare l'HTML.
const salvaStagione = ({ stagione, nome, colore }) => {
  const s = STAGIONI[stagione];
  if (!s) throw new Error("Stagione non valida.");
  const changes = new Map();
  const { file, generale, statistiche, voce } = stagioneConfig(
    changes,
    stagione,
  );
  let cambiato = false;
  if (nome !== undefined && nome !== null) {
    const n = String(nome).trim();
    if (!n || n.length > 40 || /[<>"\u0000-\u001f]/.test(n))
      throw new Error(
        "Il nome della stagione deve avere da 1 a 40 caratteri, senza < > o virgolette.",
      );
    if (n !== (generale.displayName || s.testo)) cambiato = true;
    generale.displayName = n;
    voce.displayName = n;
  }
  if (colore) {
    const errore = validaColore(colore);
    if (errore) throw new Error(errore);
    if (String(colore).trim() !== generale.seasonColor) cambiato = true;
    generale.seasonColor = String(colore).trim();
    voce.color = String(colore).trim();
  }
  if (!cambiato)
    throw new Error("Nessuna modifica: cambia il nome o il colore.");
  voce.subPeriods = generale.subPeriods;
  changes.set(file, formattaJson(generale));
  changes.set(PERCORSO_STAGIONI_JSON, formattaJson(statistiche));
  scriviTransazione(changes);
  return {
    ok: true,
    messaggio: `Stagione "${generale.displayName || s.testo}" aggiornata.`,
  };
};
// Elimina più periodi: uno alla volta (ognuno riscrive pagine, JSON e foto), riportando quali non si possono togliere.
const eliminaPeriodi = ({ periodi }) => {
  const lista = [
    ...new Set((Array.isArray(periodi) ? periodi : []).map(String)),
  ];
  if (!lista.length)
    throw new Error("Seleziona almeno un periodo da eliminare.");
  const eliminati = [];
  const bloccati = [];
  for (const voce of lista) {
    const [stagione, ...resto] = voce.split("|");
    const periodo = resto.join("|");
    try {
      eliminaPeriodo({ stagione, periodo });
      eliminati.push(`${stagione} ${periodo}`);
    } catch (e) {
      bloccati.push(`${stagione} ${periodo} (${e.message})`);
    }
  }
  if (!eliminati.length)
    throw new Error(`Non elimino nulla: ${bloccati.join("; ")}`);
  return {
    ok: true,
    eliminati: eliminati.length,
    bloccati,
    messaggio: `${eliminati.length === 1 ? "Periodo eliminato" : `${eliminati.length} periodi eliminati`}${bloccati.length ? `. Non eliminati: ${bloccati.join("; ")}` : ""}.`,
  };
};
const salvaColore = ({ stagione, periodo, colore }) => {
  const s = STAGIONI[stagione];
  if (!s) throw new Error("Stagione non valida.");
  const errore = validaColore(colore);
  if (errore) throw new Error(errore);
  const changes = new Map();
  const { file, generale, statistiche, voce } = stagioneConfig(
    changes,
    stagione,
  );
  if (!generale.subPeriods[periodo]) throw new Error("Periodo non trovato.");
  const index = Object.keys(generale.subPeriods).indexOf(periodo);
  generale.colors = generale.colors || [];
  generale.colors[index] = String(colore).trim();
  voce.subPeriods = generale.subPeriods;
  changes.set(file, formattaJson(generale));
  changes.set(PERCORSO_STAGIONI_JSON, formattaJson(statistiche));
  scriviTransazione(changes);
  return {
    ok: true,
    messaggio: `Colore aggiornato per ${s.testo} ${periodo}.`,
  };
};
const listaPeriodiGestibili = () => listaStagioni();
