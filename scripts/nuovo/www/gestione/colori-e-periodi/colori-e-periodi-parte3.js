
let datiCaricati = false; // le liste sono già state lette almeno una volta
let ultimaModificaLocale = 0; // quando ho salvato io: serve a non mostrare l'avviso "aggiornato in automatico"
const caricaTutto = async () => {
  mostraScheletri();
  const [g, s, c, u, pa] = await Promise.all([
    api("/api/gestione/giri"),
    api("/api/gestione/stagioni"),
    api("/api/gestione/statistiche-colori"),
    api("/api/gestione/utenti"),
    api("/api/gestione/paesi"),
  ]);
  if (!g.ok) return avvisa(g.errore, true);
  if (pa.ok) paesi = pa.paesi;
  giri = g.giri;
  stagioni = s.stagioni || [];
  colori = c.ok ? c : colori;
  utenti = u.utenti || [];
  const chiavi = [...new Map(stagioni.map((x) => [x.chiave, x.etichetta]))];
  // un aggiornamento automatico non deve cambiare le scelte di una finestra già aperta
  const scelte = {
    giro: $("#f-stagione").value,
    colore: $("#col-stagione").value,
    periodo: $("#col-periodo").value,
    tinta: $("#colore").value,
  };
  opzioni($("#f-stagione"), chiavi);
  opzioni($("#col-stagione"), chiavi);
  if (chiavi.some(([k]) => k === scelte.giro))
    $("#f-stagione").value = scelte.giro;
  if (chiavi.some(([k]) => k === scelte.colore))
    $("#col-stagione").value = scelte.colore;
  costruisciFiltri();
  selBandiere.ricarica();
  $("#colori-anni").replaceChildren(
    ...colori.anni.map((a) =>
      cartaColore(
        a.anno,
        a.colore,
        "/api/gestione/statistiche/colore-anno",
        "anno",
      ),
    ),
  );
  $("#colori-mesi").replaceChildren(
    ...colori.mesi.map((m) =>
      cartaColore(
        m.nome,
        m.colore,
        "/api/gestione/statistiche/colore-mese",
        "mese",
      ),
    ),
  );
  aggiornaPeriodoColore();
  if (
    scelte.periodo &&
    [...$("#col-periodo").options].some((o) => o.value === scelte.periodo)
  ) {
    $("#col-periodo").value = scelte.periodo;
    $("#colore").value = scelte.tinta;
  }
  disegnaGiri();
  disegnaUtenti();
  disegnaBandiere();
  disegnaRiepilogo();
  disegnaStagioni();
  disegnaPeriodi();
  datiCaricati = true;
};
// dopo un salvataggio o un'eliminazione: ricarica i dati, svuota i moduli e chiude le finestre
const dopoModifica = async () => {
  ultimaModificaLocale = Date.now();
  await caricaTutto();
  azzeraGiro();
  azzeraUtente();
  azzeraBandiera();
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
};
