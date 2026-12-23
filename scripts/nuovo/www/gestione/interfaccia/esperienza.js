// ---------- esperienza d'uso: palette comandi, scorciatoie, stato del server, densità ----------
const senzaToken = (t) =>
  String(t || "")
    .replace(/\s*\{[A-Z][A-Z0-9_]{1,63}\}/g, "")
    .trim();
const vaiA = (sezione, dopo) => {
  mostraSezione(sezione);
  if (dopo) setTimeout(dopo, 30);
};
const azioniPalette = () => [
  { t: "Inserimento", s: "Sezione", i: "plus", f: () => vaiA("inserimento") },
  { t: "Archivio giri", s: "Sezione", i: "folder", f: () => vaiA("archivio") },
  { t: "Utenti", s: "Sezione", i: "users", f: () => vaiA("utenti") },
  { t: "Bandiere", s: "Sezione", i: "flag", f: () => vaiA("bandiere") },
  { t: "Bici", s: "Sezione", i: "bike", f: () => vaiA("bici") },
  { t: "Immagini", s: "Sezione", i: "image", f: () => vaiA("immagini") },
  {
    t: "Colori e periodi",
    s: "Sezione",
    i: "palette",
    f: () => vaiA("colori"),
  },
  {
    t: "Nuovo giro",
    s: "Azione",
    i: "plus",
    f: () => vaiA("archivio", () => $("#nuovo-giro").click()),
  },
  {
    t: "Nuova bandiera",
    s: "Azione",
    i: "plus",
    f: () => vaiA("bandiere", () => $("#nuova-bandiera").click()),
  },
  {
    t: "Nuova bici",
    s: "Azione",
    i: "plus",
    f: () => vaiA("bici", () => $("#nuova-bici").click()),
  },
  {
    t: "Nuovo utente",
    s: "Azione",
    i: "plus",
    f: () => vaiA("utenti", () => $("#nuovo-utente").click()),
  },
];
const palette = el(
  "dialog",
  { id: "dlg-palette", class: "palette", "aria-label": "Cerca azioni e giri" },
  el("input", {
    id: "palette-q",
    type: "search",
    placeholder: "Cerca giri, bici, utenti, bandiere, sezioni…",
    autocomplete: "off",
    "aria-label": "Cerca azioni e giri",
  }),
  el("ul", { id: "palette-lista", class: "palette-lista", role: "listbox" }),
  el(
    "p",
    { class: "palette-aiuto" },
    el(
      "span",
      {},
      el("kbd", { text: "↑" }),
      el("kbd", { text: "↓" }),
      " scorri",
    ),
    el("span", {}, el("kbd", { text: "Invio" }), " apri"),
    el("span", {}, el("kbd", { text: "Esc" }), " chiudi"),
  ),
);
document.body.append(palette);
let vociPalette = [];
let attiva = 0;
// contenuti delle sezioni: bici, utenti, bandiere e periodi
const filtraIn = (sezione, campo, valore) =>
  vaiA(sezione, () => {
    const c = $(campo);
    c.value = valore;
    c.dispatchEvent(new Event("input", { bubbles: true }));
    c.closest(".scheda")?.scrollIntoView({ behavior: "smooth" });
  });
const contenutiPalette = (q) => {
  const voce = (t, s, i, sezione, campo, valore, altro = "") => ({
    t,
    s,
    i,
    testo: `${t} ${altro}`,
    f: () => filtraIn(sezione, campo, valore),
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
const disegnaPalette = () => {
  const q = norm($("#palette-q").value.trim());
  const azioni = azioniPalette().filter(
    (a) => !q || norm(`${a.t} ${a.s}`).includes(q),
  );
  const trovati =
    q.length >= 2
      ? giri
          .filter((g) => norm(`${g.luogo} ${g.data} ${g.km}`).includes(q))
          .slice(0, 6)
          .map((g) => ({
            t: senzaToken(g.luogo),
            s: `Giro · ${dataIt(g.data)} · ${g.km} km`,
            i: "bike",
            f: () =>
              vaiA("archivio", () => {
                const campo = $("#filtro");
                campo.value = senzaToken(g.luogo);
                campo.dispatchEvent(new Event("input", { bubbles: true }));
              }),
          }))
      : [];
  // titoli, pulsanti e campi dentro le sezioni
  const componenti =
    q.length >= 2
      ? Object.keys(NOMI_SEZIONI)
          .flatMap((s) =>
            componentiSezione(
              s,
              "h2, h3, button, .etichetta, input[type=search]",
            ).map((c) => ({
              t: c.t,
              s: `In ${NOMI_SEZIONI[s]}`,
              i: "search",
              f: c.f,
              testo: `${c.t} ${c.extra || ""}`,
            })),
          )
          .filter((c) => norm(c.testo).includes(q))
          .slice(0, 12)
      : [];
  const opzioniModuli =
    q.length >= 2
      ? campiNascosti()
          .filter((c) => norm(`${c.t} ${c.dove}`).includes(q))
          .slice(0, 12)
          .map((c) => ({ t: c.t, s: `In ${c.dove}`, i: "search", f: c.f }))
      : [];
  const contenuti = q.length >= 2 ? contenutiPalette(q) : [];
  // niente doppioni (es. il nome di una bici che è anche un titolo nella pagina)
  const giaTrovati = new Set(contenuti.map((v) => v.t));
  const altri = componenti.filter((c) => !giaTrovati.has(c.t));
  vociPalette = [
    ...azioni,
    ...contenuti,
    ...altri,
    ...opzioniModuli,
    ...trovati,
  ];
  attiva = Math.min(attiva, Math.max(0, vociPalette.length - 1));
  $("#palette-lista").replaceChildren(
    ...(vociPalette.length
      ? vociPalette.map((v, n) =>
          el(
            "li",
            {
              class: `palette-voce${n === attiva ? " attiva" : ""}`,
              role: "option",
              "aria-selected": String(n === attiva),
              onclick: () => eseguiPalette(n),
            },
            el("span", { class: "palette-icona" }, ico(v.i)),
            el("span", { class: "palette-titolo", text: v.t }),
            el("span", { class: "palette-tipo", text: v.s }),
          ),
        )
      : [el("li", { class: "palette-vuoto", text: "Nessun risultato." })]),
  );
  $("#palette-lista")
    .querySelector(".attiva")
    ?.scrollIntoView({ block: "nearest" });
};
const eseguiPalette = (n) => {
  const voce = vociPalette[n];
  if (!voce) return;
  palette.close();
  voce.f();
};
