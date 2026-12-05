// scrittura.js — continua stato-url.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  const costruisci = (coppie) =>
    coppie
      .map(
        ([nome, valore]) =>
          nome + "=" + encodeURIComponent(valore).replace(/%2C/gi, ","),
      )
      .join("&");

  const S = (CM.statoUrl = {});

  S.vistaIniziale = () => mStatoUrl.vistaIniziale;
  S.vistaAttiva = mStatoUrl.vistaAttiva;
  S.VISTE = mStatoUrl.VISTE;

  // Parametri dell'indirizzo di apertura, SOLO se riguardano questa
  // scheda; per le altre schede un insieme vuoto.
  S.parametri = (vista) =>
    vista === mStatoUrl.vistaIniziale
      ? new URLSearchParams(mStatoUrl.parametriIniziali)
      : new URLSearchParams();

  // Prima che le schede si disegnino: porta nei campi comuni della
  // scheda di apertura ordine, km e testo letti dall'indirizzo.
  // (I filtri a scelta multipla li legge ogni scheda da sé.)
  S.applicaIniziale = () => {
    const controlli = mStatoUrl.controlliDi(mStatoUrl.vistaIniziale);
    if (!controlli) return;
    const p = mStatoUrl.parametriIniziali;

    const ricerca = controlli.querySelector("[data-ricerca]");
    if (ricerca && p.get("q")) ricerca.value = p.get("q");

    ["min", "max"].forEach((nome) => {
      const campo = controlli.querySelector('[data-range="' + nome + '"]');
      if (campo && mStatoUrl.numero(p.get(nome)))
        campo.value = p.get(nome).trim();
    });

    const ordine = p.get("ordine");
    if (ordine) {
      const bottoni = Array.from(controlli.querySelectorAll("[data-ordine]"));
      if (bottoni.some((b) => b.dataset.ordine === ordine)) {
        bottoni.forEach((b) => {
          const attivo = b.dataset.ordine === ordine;
          b.classList.toggle("attivo", attivo);
          b.setAttribute("aria-pressed", attivo ? "true" : "false");
        });
      }
    }
  };

  // Riscrive l'indirizzo con lo stato di adesso.
  S.sincronizza = () => {
    if (!mStatoUrl.pronto) return;
    const nuovo =
      window.location.pathname +
      "?" +
      costruisci(mStatoUrl.leggi(mStatoUrl.vistaAttiva())) +
      window.location.hash;
    const attuale =
      window.location.pathname + window.location.search + window.location.hash;
    if (nuovo !== attuale) {
      try {
        window.history.replaceState(window.history.state, "", nuovo);
      } catch (e) {
        /* alcuni browser limitano le riscritture: l'indirizzo resta com'è */
      }
    }
    window.dispatchEvent(new CustomEvent("classifica:url"));
  };

  // Da chiamare a fine caricamento: da qui in poi ogni pulsante,
  // filtro o campo riscrive l'indirizzo.
  S.avvia = () => {
    if (mStatoUrl.pronto) return;
    mStatoUrl.pronto = true;
    // Un piccolo ritardo lascia finire prima i gestori della pagina
    // (che ridisegnano e aggiornano i filtri) e legge poi lo stato vero.
    const programma = () => {
      clearTimeout(mStatoUrl.timer);
      mStatoUrl.timer = setTimeout(S.sincronizza, 80);
    };
    ["click", "input", "change"].forEach((evento) =>
      document.addEventListener(evento, programma, true),
    );
    S.sincronizza();
  };
})(window.ClassificaMesi);
