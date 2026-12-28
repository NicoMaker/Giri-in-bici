// ---------- ricerca rapida: le voci (sezioni, azioni, contenuti) ----------
// Ogni voce porta la sezione di appartenenza (z), da cui prende gruppo e colore.
const ICONE_SEZIONI = {
  inserimento: "plus",
  archivio: "folder",
  utenti: "users",
  bandiere: "flag",
  bici: "bike",
  immagini: "image",
  colori: "palette",
};
const voceSezione = (z) => ({
  t: NOMI_SEZIONI[z],
  s: "Sezione",
  i: ICONE_SEZIONI[z],
  z,
  f: () => vaiA(z),
});
const azioniPalette = () =>
  [
    ["archivio", "Nuovo giro", "#nuovo-giro"],
    ["bandiere", "Nuova bandiera", "#nuova-bandiera"],
    ["bici", "Nuova bici", "#nuova-bici"],
    ["utenti", "Nuovo utente", "#nuovo-utente"],
  ].map(([z, t, bottone]) => ({
    t,
    s: "Azione",
    i: "plus",
    z,
    f: () => vaiA(z, () => $(bottone).click()),
  }));
// contenuti delle sezioni: bici, utenti, bandiere e periodi
const filtraIn = (sezione, campo, valore) =>
  vaiA(sezione, () => {
    const c = $(campo);
    c.value = valore;
    c.dispatchEvent(new Event("input", { bubbles: true }));
    c.closest(".scheda")?.scrollIntoView({ behavior: "smooth" });
  });
const contenutiPalette = (q) => {
  const voce = (t, s, i, z, campo, valore, altro = "") => ({
    t,
    s,
    i,
    z,
    testo: `${t} ${altro}`,
    f: () => filtraIn(z, campo, valore),
  });
  return [
    ...(baDati?.bici || []).map((b) =>
      voce(b.nome, "Bici", "bike", "bici", "#ba-filtro", b.nome),
    ),
    ...utenti.map((u) =>
      voce(
        u.name || u.username,
        "Utente",
        "users",
        "utenti",
        "#u-filtro",
        u.username,
        u.username,
      ),
    ),
    ...paesi.map((p) =>
      voce(
        p.nome,
        "Bandiera",
        "flag",
        "bandiere",
        "#b-filtro",
        p.nome,
        p.codice,
      ),
    ),
    ...stagioni.map((x) =>
      voce(
        `${x.etichetta} ${x.periodo}`,
        "Periodo",
        "calendar",
        "colori",
        "#p-filtro",
        x.periodo,
      ),
    ),
  ]
    .filter((v) => norm(v.testo).includes(q))
    .slice(0, 12);
};
const giriPalette = (q) =>
  giri
    .filter((g) => norm(`${g.luogo} ${g.data} ${g.km}`).includes(q))
    .slice(0, 6)
    .map((g) => ({
      t: senzaToken(g.luogo),
      s: `Giro · ${dataIt(g.data)} · ${g.km} km`,
      i: "bike",
      z: "archivio",
      f: () => filtraIn("archivio", "#filtro", senzaToken(g.luogo)),
    }));
// la sezione a cui appartiene un modulo o una finestra dei "campi nascosti"
const sezioneDelCampo = (dove) =>
  FINESTRE.find((f) => f[3] === dove)?.[0] || "inserimento";
const risultatiPalette = (q) => {
  const sezioni = GRUPPI_MENU.flatMap((g) => g.sezioni)
    .map(voceSezione)
    .concat(azioniPalette())
    .filter((v) => norm(`${v.t} ${v.s}`).includes(q));
  if (q.length < 2) return sezioni;
  const contenuti = contenutiPalette(q);
  // titoli, pulsanti e campi dentro le sezioni
  const componenti = Object.keys(NOMI_SEZIONI)
    .flatMap((z) =>
      componentiSezione(
        z,
        "h2, h3, button, .etichetta, input[type=search]",
      ).map((c) => ({
        t: c.t,
        s: `In ${NOMI_SEZIONI[z]}`,
        i: "search",
        z,
        f: c.f,
        testo: `${c.t} ${c.extra || ""}`,
      })),
    )
    .filter((c) => norm(c.testo).includes(q))
    .slice(0, 12);
  const campi = campiNascosti()
    .filter((c) => norm(`${c.t} ${c.dove}`).includes(q))
    .slice(0, 12)
    .map((c) => ({
      t: c.t,
      s: `In ${c.dove}`,
      i: "search",
      z: sezioneDelCampo(c.dove),
      f: c.f,
    }));
  // niente doppioni (es. il nome di una bici che è anche un titolo nella pagina)
  const gia = new Set([...sezioni, ...contenuti].map((v) => v.t));
  return [
    ...sezioni,
    ...contenuti,
    ...componenti.filter((c) => !gia.has(c.t)),
    ...campi,
    ...giriPalette(q),
  ];
};
