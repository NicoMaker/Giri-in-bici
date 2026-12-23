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
    placeholder: "Cerca una sezione, un campo, un pulsante o un giro…",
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
  vociPalette = [...azioni, ...componenti, ...trovati];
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
