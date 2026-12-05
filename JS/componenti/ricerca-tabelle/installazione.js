// installazione.js — continua ricerca-tabelle.js.

import { mRicercaTabelle } from "./stato.js";

const installa = (tabella) => {
  mRicercaTabelle.iniettaStile();
  const id = `ricerca-tabella-${++mRicercaTabelle.contatore}`;
  const contenitore =
    tabella.closest(".table-wrap, .storico-tabella-wrapper") || tabella;

  const barra = document.createElement("div");
  barra.className = "ricerca-tabella";
  barra.setAttribute("role", "search");
  barra.innerHTML = `<label class="ricerca-tabella__campo" for="${id}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="search" id="${id}" placeholder="Cerca nella tabella…" aria-label="Cerca nella tabella" autocomplete="off" />
    </label>
    <span class="ricerca-tabella__esito" aria-live="polite"></span>`;
  const colKm = mRicercaTabelle.colonnaKm(tabella);
  if (colKm >= 0) {
    const km = document.createElement("span");
    km.className = "ricerca-tabella__km";
    km.innerHTML = `Distanza
      <input type="number" min="0" step="any" inputmode="decimal" placeholder="Da km" aria-label="Distanza minima in km" data-km="min" />
      <input type="number" min="0" step="any" inputmode="decimal" placeholder="A km" aria-label="Distanza massima in km" data-km="max" />`;
    barra.querySelector(".ricerca-tabella__campo").after(km);
  }
  const vuoto = document.createElement("p");
  vuoto.className = "ricerca-tabella__vuoto";
  vuoto.hidden = true;
  contenitore.before(barra);
  contenitore.after(vuoto);

  const campo = barra.querySelector("input");
  const esito = barra.querySelector(".ricerca-tabella__esito");

  const applica = () => {
    const parole = mRicercaTabelle
      .norma(campo.value)
      .split(" ")
      .filter(Boolean);
    const righe = mRicercaTabelle.righeDati(tabella);
    const minimo = parseFloat(
      barra.querySelector('[data-km="min"]')?.value.replace(",", "."),
    );
    const massimo = parseFloat(
      barra.querySelector('[data-km="max"]')?.value.replace(",", "."),
    );
    const filtroKm = Number.isFinite(minimo) || Number.isFinite(massimo);
    const insieme = new Set();
    righe.forEach((r) => {
      const testo = mRicercaTabelle.norma(r.textContent);
      let ok = parole.every((p) => testo.includes(p));
      if (ok && filtroKm && colKm >= 0) {
        const v = mRicercaTabelle.numero(r.cells[colKm]?.textContent);
        ok =
          !Number.isNaN(v) &&
          v >= (Number.isFinite(minimo) ? minimo : -Infinity) &&
          v <= (Number.isFinite(massimo) ? massimo : Infinity);
      }
      r.classList.toggle(mRicercaTabelle.CLASSE_NASCOSTA, !ok);
      if (ok) insieme.add(r);
    });
    const visibili = insieme.size;
    const filtrato = parole.length > 0 || filtroKm;
    esito.textContent = filtrato
      ? `${visibili} ${visibili === 1 ? "risultato" : "risultati"} su ${righe.length}`
      : `${righe.length} righe`;
    vuoto.hidden = !(filtrato && righe.length && visibili === 0);
    if (!vuoto.hidden)
      vuoto.textContent = parole.length
        ? `Nessun risultato per “${campo.value.trim()}”.`
        : "Nessuna riga nell'intervallo di distanza scelto.";
    mRicercaTabelle.aggiornaTotali(tabella, righe, insieme);
  };

  campo.addEventListener("input", applica);
  barra
    .querySelectorAll("[data-km]")
    .forEach((i) => i.addEventListener("input", applica));
  // se la tabella viene ridisegnata (nuovi dati, cambio vista) il filtro resta attivo
  new MutationObserver(applica).observe(tabella, {
    childList: true,
    subtree: true,
  });
  applica();
};

const scansiona = () => {
  document.querySelectorAll("table:not([data-ricerca-pronta])").forEach((t) => {
    if (
      t.closest("dialog, [data-senza-ricerca]") ||
      t.hasAttribute("data-senza-ricerca")
    )
      return;
    if (mRicercaTabelle.righeDati(t).length < mRicercaTabelle.MIN_RIGHE) return; // ancora vuota o troppo piccola: riprova al prossimo cambio
    t.dataset.ricercaPronta = "1";
    installa(t);
  });
};

let atteso = false;
mRicercaTabelle.programma = () => {
  if (atteso) return;
  atteso = true;
  requestAnimationFrame(() => {
    atteso = false;
    scansiona();
  });
};
