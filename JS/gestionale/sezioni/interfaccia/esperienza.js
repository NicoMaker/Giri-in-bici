// ---------- esperienza d'uso: palette comandi, scorciatoie, stato del server, densità ----------
const senzaToken = (t) =>
  String(t || "")
    .replace(/\s*\{[A-Z][A-Z0-9_]{1,63}\}/g, "")
    .trim();
const vaiA = (sezione, dopo) => {
  mostraSezione(sezione);
  if (dopo) setTimeout(dopo, 30);
};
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
  el("ul", { id: "palette-lista", class: "palette-lista" }),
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
    el(
      "span",
      {},
      el("kbd", { text: "←" }),
      el("kbd", { text: "→" }),
      " sezione",
    ),
    el("span", {}, el("kbd", { text: "Esc" }), " chiudi"),
  ),
);
document.body.append(palette);
let vociPalette = [];
let attiva = 0;
