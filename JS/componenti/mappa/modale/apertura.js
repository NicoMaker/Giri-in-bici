// apertura.js — continua mappa.js.

import { completaIndice } from "../../sito/indice.js";
import { htmlLegenda, aggiornaDove } from "../legenda.js";
import { pannelloCollegamenti, chiudiCollegamenti } from "../collegamenti.js";

import { mMappa } from "./stato.js";

// creaMappa: passo 4 di 4
mMappa.creaMappaParte4 = (ctx) => {
  ctx.dialogo.addEventListener("click", (ev) => {
    const sez = ev.target.closest(".mappa-sez-coll");
    if (sez) {
      ev.preventDefault();
      ctx.mostraSezione(sez.dataset.pagina, sez.dataset.sezioneId);
      return;
    }
    if (ev.target.closest("[data-chiudi-coll]")) {
      chiudiCollegamenti(ctx.dialogo);
      ctx.stato.pinnata = null;
      ctx.scegli(null);
      ctx.tela
        .querySelectorAll(".mappa-sez-coll.is-attivo")
        .forEach((b) => b.classList.remove("is-attivo"));
    }
  });

  ctx.tela.addEventListener("click", (ev) => {
    if (ev.target.closest(".mappa-sez-coll")) return; // gestito sopra
    const pulsante = ev.target.closest(".mappa-coll");
    if (pulsante) {
      const k = pulsante.closest(".mappa-scheda").dataset.k;
      ctx.stato.pinnata = ctx.stato.pinnata === k ? null : k;
      ctx.tela
        .querySelectorAll(".mappa-coll")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            String(b === pulsante && ctx.stato.pinnata === k),
          ),
        );
      ctx.scegli(ctx.stato.pinnata);
      return;
    }
    if (ev.target.closest("a")) ctx.dialogo.close(); // si va alla pagina (o alla sezione) scelta
  });
  ctx.dialogo
    .querySelector(".mappa-collegamenti")
    .addEventListener("click", (ev) => {
      if (ev.target.closest("a")) ctx.dialogo.close();
    });

  ctx.dialogo.addEventListener("click", (ev) => {
    if (ev.target === ctx.dialogo || ev.target.closest("[data-chiudi]"))
      return ctx.dialogo.close();
    const z = ev.target.closest("[data-zoom]");
    if (z) {
      const m = z.dataset.zoom;
      if (m === "0") ctx.adatta();
      else
        ctx.applicaZoom(
          ctx.stato.zoom + (m === "+" ? mMappa.ZOOM.passo : -mMappa.ZOOM.passo),
        );
      ctx.fili();
    }
    if (ev.target.closest("[data-qui]")) ctx.vaiAQui();
  });

  window.addEventListener(
    "sito:sezione",
    () =>
      ctx.dialogo.open &&
      ctx.stato.indice &&
      aggiornaDove(ctx.dialogo, ctx.stato.indice),
  );
  window.addEventListener(
    "sito:indice",
    (ev) => ctx.dialogo.open && ctx.disegna(ev.detail, false),
  );

  const apri = () => {
    if (!ctx.dialogo.open) ctx.dialogo.showModal();
    completaIndice().then(
      (indice) => ctx.dialogo.open && ctx.disegna(indice, true),
    );
  };
  document.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-apri-mappa]")) apri();
  });
  window.addEventListener("mappa:apri", apri);

  return { valore: ctx.dialogo };
};

mMappa.creaMappa = () => {
  const ctx = {};
  mMappa.creaMappaParte1(ctx);
  mMappa.creaMappaParte2(ctx);
  mMappa.creaMappaParte3(ctx);
  const esito4 = mMappa.creaMappaParte4(ctx);
  if (esito4) return esito4.valore;
};
