// ricerca.js — continua mappa.js.

import { mMappa } from "./stato.js";

// creaMappa: passo 2 di 4
mMappa.creaMappaParte2 = (ctx) => {
  const norma = (t) =>
    String(t || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  ctx.trovate = [];
  ctx.posizione = -1;
  ctx.centra = (scheda) => {
    const r = scheda.getBoundingClientRect(),
      v = ctx.vista.getBoundingClientRect();
    ctx.vista.scrollBy({
      left: r.left - v.left - v.width / 2 + r.width / 2,
      top: r.top - v.top - v.height / 2 + r.height / 2,
      behavior: "smooth",
    });
  };
  ctx.applicaRicerca = (scorri = false) => {
    const q = norma(ctx.campoRicerca.value.trim());
    ctx.tela.classList.toggle("is-ricerca", Boolean(q));
    ctx.trovate = [];
    ctx.tela.querySelectorAll(".mappa-scheda").forEach((scheda) => {
      const perTitolo =
        Boolean(q) &&
        norma(scheda.querySelector(".mappa-titolo")?.textContent).includes(q);
      let perSezione = false;
      scheda.querySelectorAll(".mappa-sezioni").forEach((lista) => {
        let titoletto = null;
        let visibili = 0;
        const chiudiGruppo = () => {
          if (titoletto)
            titoletto.hidden = Boolean(q) && !perTitolo && visibili === 0;
        };
        [...lista.children].forEach((voce) => {
          if (voce.classList.contains("mappa-sezioni-titolo")) {
            chiudiGruppo();
            titoletto = voce;
            visibili = 0;
            return;
          }
          const ok =
            Boolean(q) &&
            norma(voce.querySelector("a")?.textContent).includes(q);
          voce.classList.toggle("is-trovata", ok);
          voce.hidden = Boolean(q) && !perTitolo && !ok;
          if (!voce.hidden) visibili++;
          if (ok) perSezione = true;
        });
        chiudiGruppo();
      });
      const trovata = perTitolo || perSezione;
      scheda.classList.toggle("is-trovata", trovata);
      scheda.classList.toggle("is-nascosta", Boolean(q) && !trovata);
      if (trovata) ctx.trovate.push(scheda);
    });
    ctx.esitoRicerca.textContent = !q
      ? ""
      : ctx.trovate.length
        ? `${ctx.trovate.length} ${ctx.trovate.length === 1 ? "pagina" : "pagine"}`
        : "Nessun risultato";
    ctx.posizione = -1;
    if (ctx.stato.modello) {
      ctx.applicaZoom(ctx.stato.zoom);
      ctx.fili();
    }
    if (scorri && ctx.trovate.length) {
      ctx.posizione = 0;
      ctx.centra(ctx.trovate[0]);
    }
  };
  ctx.campoRicerca.addEventListener("input", () => ctx.applicaRicerca(true));
};
