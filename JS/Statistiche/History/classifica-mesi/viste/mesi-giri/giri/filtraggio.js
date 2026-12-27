// filtraggio.js — continua lista-percorsi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // vistaGiri: passo 1 di 2
  mVistaGiri.vistaGiriParte1 = (ctx, dati, locale) => {
    locale.inAnni = ctx.modo === "anni";
    const stagioniScelte = dati.filtroStagione
      ? dati.filtroStagione.selezionati()
      : [];
    const anniScelti = dati.filtroAnno ? dati.filtroAnno.selezionati() : [];
    // Nessuna scelta su un filtro equivale a "tutte/tutti" per
    // quell'asse: con entrambi i filtri scelti si vede solo
    // l'incrocio esatto (es. solo Primavera 2021 e solo Estate
    // 2025, scegliendo Stagione=[Primavera, Estate] e
    // Anno=[2021, 2025] si vedono anche Primavera 2025 ed Estate
    // 2021 se esistono: per vedere ESATTAMENTE una singola coppia
    // basta lasciare una sola stagione e un solo anno selezionati).
    const perFiltriEsistenti = dati.tutteLeTappe.filter(
      (t) =>
        (!stagioniScelte.length || stagioniScelte.includes(t.stagione)) &&
        (!anniScelti.length ||
          anniScelti.includes(String(t.anno)) ||
          (ctx.modo === "classifica" && anniScelti.includes(t.periodo))),
    );
    ctx.controlliGiri.aggiornaLimiti(perFiltriEsistenti.map((t) => t.distance));
    locale.stato = ctx.controlliGiri.stato();
    const cercate = ctx.CC.cerca(
      perFiltriEsistenti,
      locale.stato.testo,
      (t) => `${t.nomeTesto || t.nome} ${t.stagione} ${t.periodo} ${t.anno}`,
    );
    locale.filtrate = ctx.CC.filtra(cercate, locale.stato, (t) => t.distance);
    // Filtro Stagione e legenda dei colori restano in entrambi i modi.
    if (dati.contenitoreStagioneEl)
      dati.contenitoreStagioneEl.style.display = "";
    const legendaEl = document.querySelector(".legenda-stagioni");
    if (legendaEl) legendaEl.style.display = "";
    ctx.pulsantiModo.forEach((p) => {
      const attivo = p.dataset.modo === ctx.modo;
      p.classList.toggle("attivo", attivo);
      p.setAttribute("aria-pressed", attivo ? "true" : "false");
    });
    const podioEl = document.getElementById("podio-tappe");
    locale.listaEl = document.getElementById("classifica-tappe");
    locale.annoEl = document.getElementById("giri-per-anno");
    if (podioEl) podioEl.hidden = locale.inAnni;
    if (locale.listaEl) locale.listaEl.hidden = locale.inAnni;
    if (locale.annoEl) locale.annoEl.hidden = !locale.inAnni;
    // Le due sezioni di questa scheda (elenco e "Giri per anno") hanno
    // un titolo ciascuna per il menu e la mappa del sito: se ne vede una.
    document
      .querySelectorAll('[data-vista-gruppo="tappe"] section[data-modo]')
      .forEach((sezione) => {
        sezione.hidden = sezione.dataset.modo !== ctx.modo;
      });
    const testi = {
      eyebrow: locale.inAnni ? "Filtri" : "Podio",
      titolo: locale.inAnni
        ? "Scegli gli anni da vedere"
        : mVistaGiri.TITOLI_PODIO_GIRI[locale.stato.ordine] ||
          mVistaGiri.TITOLI_PODIO_GIRI.desc,
      sotto: locale.inAnni
        ? "Scegli anni, stagioni e ricerca: qui sotto trovi un blocco per ogni anno."
        : "Ogni singola uscita, di ogni stagione e di ogni anno, messe a confronto una per una: non un periodo intero, il giro singolo.",
    };
    [
      ["tappe-podio-eyebrow", testi.eyebrow],
      ["tappe-podio-titolo", testi.titolo],
      ["tappe-podio-sub", testi.sotto],
    ].forEach(([id, testo]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = testo;
    });
    if (ctx.titoloSezioneEl) {
      ctx.titoloSezioneEl.textContent =
        mVistaGiri.TITOLI_ORDINE_GIRI[locale.stato.ordine] ||
        mVistaGiri.TITOLI_ORDINE_GIRI.desc;
    }
    const subEl = document.getElementById("classifica-tappe-sub");
    if (subEl) {
      subEl.textContent =
        "Ogni singola uscita, di ogni stagione e di ogni anno, una per una.";
    }
  };
})(window.ClassificaMesi);
