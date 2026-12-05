// interazioni.js — continua mappa.js.

import { chiave } from "../../sito/percorsi.js";
import { costruisciModello } from "../modello.js";
import { htmlTela } from "../schede.js";
import { htmlLegenda, aggiornaDove } from "../legenda.js";
import { pannelloCollegamenti, chiudiCollegamenti } from "../collegamenti.js";

import { mMappa } from "./stato.js";

// creaMappa: passo 3 di 4
mMappa.creaMappaParte3 = (ctx) => {
  ctx.campoRicerca.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && ctx.trovate.length) {
      ev.preventDefault();
      ctx.posizione = (ctx.posizione + 1) % ctx.trovate.length;
      ctx.centra(ctx.trovate[ctx.posizione]);
    } else if (ev.key === "Escape" && ctx.campoRicerca.value) {
      ev.preventDefault();
      ev.stopPropagation();
      ctx.campoRicerca.value = "";
      ctx.applicaRicerca();
    }
  });

  ctx.disegna = (indice, primaVolta) => {
    ctx.stato.indice = indice;
    ctx.stato.modello = costruisciModello(indice);
    ctx.tela.style.transform = "none";
    ctx.tela.innerHTML = htmlTela(
      ctx.stato.modello,
      chiave(window.location.href),
    );
    if (window.Icone) window.Icone.riempi(ctx.tela);
    if (!primaVolta) ctx.applicaZoom(ctx.stato.zoom);
    else if (matchMedia("(max-width: 700px)").matches)
      ctx.applicaZoom(0.6); // telefono: leggibile, poi si scorre
    else ctx.adatta();
    aggiornaDove(ctx.dialogo, indice);
    ctx.fili();
    if (ctx.campoRicerca.value.trim()) ctx.applicaRicerca();
    else if (primaVolta) ctx.vaiAQui();
  };

  ctx.scegli = (k) => {
    ctx.stato.scelta = k || ctx.stato.pinnata;
    ctx.fili();
  };

  ctx.tela.addEventListener("mouseover", (ev) => {
    const s = ev.target.closest(".mappa-scheda");
    if (s && !ctx.stato.pinnata) ctx.scegli(s.dataset.k);
  });
  ctx.tela.addEventListener(
    "mouseleave",
    () => !ctx.stato.pinnata && ctx.scegli(null),
  );
  ctx.tela.addEventListener("focusin", (ev) => {
    const s = ev.target.closest(".mappa-scheda");
    if (s && !ctx.stato.pinnata) ctx.scegli(s.dataset.k);
  });
  // ⇄ accanto a una sezione: da dove ci si arriva e dove porta
  ctx.mostraSezione = (k, idSezione) => {
    if (!ctx.stato.indice) return;
    const coinvolte = pannelloCollegamenti(
      ctx.dialogo,
      ctx.stato.indice,
      k,
      idSezione,
    );
    ctx.stato.pinnata = k;
    ctx.tela
      .querySelectorAll(".mappa-coll")
      .forEach((b) => b.setAttribute("aria-pressed", "false"));
    ctx.tela
      .querySelectorAll(".mappa-sez-coll")
      .forEach((b) =>
        b.classList.toggle(
          "is-attivo",
          b.dataset.pagina === k && b.dataset.sezioneId === idSezione,
        ),
      );
    ctx.stato.scelta = k;
    ctx.fili();
    // evidenzia tutte le pagine coinvolte (oltre a quella scelta)
    ctx.tela.querySelectorAll(".mappa-scheda").forEach((s) => {
      if (s.dataset.k !== k)
        s.classList.toggle("is-collegata", coinvolte.has(s.dataset.k));
    });
  };
};
