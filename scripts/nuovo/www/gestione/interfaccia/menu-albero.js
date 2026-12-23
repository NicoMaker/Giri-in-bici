// ---------- menu laterale a tendina (schermi larghi) ----------
const GRUPPI_ALBERO = [
  { nome: "", sezioni: ["inserimento", "archivio"] },
  {
    nome: "Catalogo",
    colore: "#c79a2b",
    sezioni: ["bandiere", "bici", "immagini", "colori"],
  },
  { nome: "Persone", colore: "#7c5bd0", sezioni: ["utenti"] },
];
const albero = el("nav", {
  class: "albero",
  "aria-label": "Menu del gestionale",
});
document.querySelector(".testata .tabs").after(albero);
const sezioniAperte = new Set(["inserimento"]);
const gruppiChiusi = new Set();
let sezioneAttuale = "inserimento";
const alterna = (insieme, k) => {
  insieme.has(k) ? insieme.delete(k) : insieme.add(k);
  disegnaAlbero();
};
const freccia = () =>
  el("span", { class: "albero-freccia", "aria-hidden": "true" });
const voceAlbero = (s) => {
  const aperta = sezioniAperte.has(s);
  const attuale = s === sezioneAttuale;
  const icona = document.querySelector(`.tabs [data-vai="${s}"] svg`);
  const figli = aperta
    ? componentiSezione(
        s,
        ".barra-sezione button, .scheda:not(.barra-sezione) h2, .sezione-colori h3",
      )
    : [];
  return el(
    "div",
    { class: `albero-voce${attuale ? " attuale" : ""}` },
    el(
      "div",
      { class: "albero-riga" },
      el(
        "button",
        {
          type: "button",
          class: "albero-vai",
          "aria-current": String(attuale),
          onclick: () => {
            sezioniAperte.add(s);
            mostraSezione(s);
          },
        },
        el("span", { class: "albero-icona" }, icona.cloneNode(true)),
        el("span", { class: "albero-nome", text: NOMI_SEZIONI[s] }),
        attuale ? el("span", { class: "albero-qui", text: "Sei qui" }) : null,
      ),
      el(
        "button",
        {
          type: "button",
          class: "albero-apri",
          "aria-expanded": String(aperta),
          "aria-label": `Apri o chiudi ${NOMI_SEZIONI[s]}`,
          onclick: () => alterna(sezioniAperte, s),
        },
        freccia(),
      ),
    ),
    aperta && figli.length
      ? el(
          "div",
          { class: "albero-figli" },
          el("p", { class: "albero-titolo", text: "In questa sezione" }),
          ...figli.map((c) =>
            el("button", {
              type: "button",
              class: "albero-figlio",
              "aria-current": String(
                attuale && c.id === location.hash.slice(1),
              ),
              text: c.t,
              onclick: () => {
                c.f();
                setTimeout(disegnaAlbero, 0);
              },
            }),
          ),
        )
      : null,
  );
};
const disegnaAlbero = () =>
  albero.replaceChildren(
    ...GRUPPI_ALBERO.flatMap((g) => {
      const chiuso = gruppiChiusi.has(g.nome);
      const testa = g.nome
        ? el(
            "button",
            {
              type: "button",
              class: "albero-gruppo",
              "aria-expanded": String(!chiuso),
              onclick: () => alterna(gruppiChiusi, g.nome),
            },
            el("i", { "aria-hidden": "true" }),
            el("span", { text: g.nome }),
            freccia(),
          )
        : null;
      testa?.style.setProperty("--punto", g.colore);
      return [testa, ...(chiuso ? [] : g.sezioni.map(voceAlbero))].filter(
        Boolean,
      );
    }),
  );
document.addEventListener("sezione", (e) => {
  sezioneAttuale = e.detail;
  sezioniAperte.add(e.detail);
  // dopo apriCaso, che scrive nell'indirizzo il caso scelto
  setTimeout(disegnaAlbero, 0);
});
