// mappa.js — Il modale "Mappa del sito": tutte le pagine, i collegamenti e le sezioni.
//
// Si apre dal pulsante nella barra o dal menu (qualsiasi [data-apri-mappa]).
// Usa l'indice del sito (../sito/indice.js): le pagine nuove compaiono da sole.
// (diviso nei file: finestra.js, ricerca.js, interazioni.js, apertura.js)

import { chiave } from "../../sito/percorsi.js";
import { disegnaFili } from "../fili.js";
import { htmlLegenda, aggiornaDove } from "../legenda.js";

import { mMappa } from "./stato.js";

mMappa.ZOOM = { min: 0.35, max: 1.6, passo: 0.15 };

// creaMappa: passo 1 di 4
mMappa.creaMappaParte1 = (ctx) => {
  ctx.dialogo = document.createElement("dialog");
  ctx.dialogo.className = "mappa-modale";
  ctx.dialogo.setAttribute("aria-label", "Mappa del sito");
  ctx.dialogo.innerHTML = `
    <div class="mappa-testa">
      <h2>Mappa del sito</h2>
      <div class="mappa-cerca" role="search">
        <input type="search" class="mappa-cerca-input" placeholder="Cerca pagina o sezione…" aria-label="Cerca nella mappa" autocomplete="off" />
        <span class="mappa-cerca-esito" aria-live="polite"></span>
      </div>
      <div class="mappa-strumenti">
        <button type="button" data-zoom="-" aria-label="Riduci">−</button>
        <button type="button" data-zoom="0" aria-label="Adatta alla finestra">Adatta</button>
        <button type="button" data-zoom="+" aria-label="Ingrandisci">+</button>
        <button type="button" data-qui>Dove sono</button>
        <button type="button" class="mappa-chiudi" data-chiudi aria-label="Chiudi la mappa">✕</button>
      </div>
    </div>
    <div class="mappa-legenda">${htmlLegenda()}</div>
    <aside class="mappa-collegamenti" aria-live="polite" hidden></aside>
    <div class="mappa-vista"><div class="mappa-ruota"><div class="mappa-tela"><p class="mappa-attesa">Sto leggendo le pagine del sito…</p></div></div></div>`;

  // Su telefono la legenda parte chiusa: resta visibile solo "Sei in ..."
  if (matchMedia("(max-width: 700px)").matches)
    ctx.dialogo.querySelector(".mappa-leg").open = false;
  ctx.vista = ctx.dialogo.querySelector(".mappa-vista");
  const ruota = ctx.dialogo.querySelector(".mappa-ruota");
  ctx.tela = ctx.dialogo.querySelector(".mappa-tela");
  ctx.stato = {
    indice: null,
    modello: null,
    zoom: 1,
    scelta: null,
    pinnata: null,
  };

  ctx.applicaZoom = (z) => {
    ctx.stato.zoom = Math.min(mMappa.ZOOM.max, Math.max(mMappa.ZOOM.min, z));
    ctx.tela.style.transform = `scale(${ctx.stato.zoom})`;
    ruota.style.width = `${ctx.tela.offsetWidth * ctx.stato.zoom}px`;
    ruota.style.height = `${ctx.tela.offsetHeight * ctx.stato.zoom}px`;
  };
  ctx.adatta = () =>
    ctx.applicaZoom(
      Math.min(
        1,
        Math.max(
          mMappa.ZOOM.min,
          (ctx.vista.clientWidth - 24) / ctx.tela.offsetWidth,
        ),
      ),
    );

  ctx.fili = () =>
    disegnaFili(
      ctx.tela,
      ctx.stato.modello,
      ctx.stato.indice.collegamenti || [],
      ctx.stato.scelta,
    );

  ctx.vaiAQui = () => {
    const k = chiave(window.location.href);
    const scheda = [...ctx.tela.querySelectorAll(".mappa-scheda")].find(
      (s) => s.dataset.k === k,
    );
    if (!scheda) return;
    const r = scheda.getBoundingClientRect(),
      v = ctx.vista.getBoundingClientRect();
    ctx.vista.scrollBy({
      left: r.left - v.left - v.width / 2 + r.width / 2,
      top: r.top - v.top - v.height / 2 + r.height / 2,
      behavior: "smooth",
    });
  };

  // ---------- ricerca: evidenzia le pagine/sezioni trovate e attenua le altre ----------
  ctx.campoRicerca = ctx.dialogo.querySelector(".mappa-cerca-input");
  ctx.esitoRicerca = ctx.dialogo.querySelector(".mappa-cerca-esito");
};
