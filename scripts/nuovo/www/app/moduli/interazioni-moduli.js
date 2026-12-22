const mostraFatto = (r) => {
  $("#risultato").replaceChildren(
    el(
      "div",
      { class: "esito ok" },
      el("h3", {}, ico("check"), "Fatto: file scritti"),
      corpoRiepilogo({ ...r, avvisi: [] }),
    ),
  );
  $("#risultato").scrollIntoView({
    behavior: "smooth",
    block: "nearest",
  });
};
const disegnaMenu = () => {
  const gruppi = [...new Set(stato.casi.map((c) => c.gruppo || "Altro"))];
  $("#menu").replaceChildren(
    ...gruppi.flatMap((g) => [
      el("h3", { class: "gruppo-menu", text: g }),
      ...stato.casi
        .filter((c) => (c.gruppo || "Altro") === g)
        .map((c) =>
          el(
            "button",
            {
              class: "voce",
              type: "button",
              "data-id": c.id,
              onclick: () => {
                mostraSezione("inserimento");
                apriCaso(c.id);
              },
            },
            el(
              "span",
              { class: "voce-ico" },
              ico(
                {
                  giro: "bike",
                  mese: "calendar",
                  foto: "image",
                  stagione: "leaf",
                  anno: "chart",
                }[c.id] || "flag",
              ),
            ),
            el(
              "span",
              {},
              el("strong", { text: c.titolo }),
              el("small", { text: c.descrizione }),
            ),
          ),
        ),
    ]),
  );
};
const mostraSezione = (nome) => {
  document.querySelectorAll("[data-sezione]").forEach((s) => {
    s.hidden = s.dataset.sezione !== nome;
  });
  document
    .querySelectorAll("[data-vai]")
    .forEach((b) =>
      b.setAttribute("aria-current", String(b.dataset.vai === nome)),
    );
  if (
    location.hash.slice(1) !== nome &&
    ["archivio", "utenti", "bandiere", "bici", "immagini", "colori"].includes(
      nome,
    )
  )
    history.replaceState(null, "", `#${nome}`);
  document.dispatchEvent(new CustomEvent("sezione", { detail: nome }));
};
(async () => {
  try {
    await ricarica();
  } catch (e) {
    $("#vista").replaceChildren(
      el("h2", { text: "Non riesco a leggere i dati" }),
      el("p", { text: e.message }),
    );
    return;
  }
  $("#radice").textContent = stato.radice;
  $("#badge-prova").hidden = !stato.prova;
  disegnaMenu();
  document
    .querySelectorAll("[data-vai]")
    .forEach((b) =>
      b.addEventListener("click", () => mostraSezione(b.dataset.vai)),
    );
  const h = location.hash.slice(1);
  if (
    ["archivio", "utenti", "bandiere", "bici", "immagini", "colori"].includes(h)
  ) {
    apriCaso("giro");
    mostraSezione(h);
  } else {
    mostraSezione("inserimento");
    apriCaso(h || "giro");
  }
})();

// Altezze reali di testata e barra titolo: la barra e i filtri fissi le usano per agganciarsi subito sotto.
(() => {
  const aggiorna = () => {
    const testata = document.querySelector(".testata");
    if (testata && testata.offsetHeight)
      document.documentElement.style.setProperty(
        "--altezza-testata",
        // con il menu laterale la testata non copre nulla dall'alto
        testata.offsetHeight > innerHeight / 2
          ? "0px"
          : `${testata.offsetHeight}px`,
      );
    const barra = document.querySelector(
      ".sezione-pagina:not([hidden]) > .barra-sezione",
    );
    document.documentElement.style.setProperty(
      "--altezza-barra",
      barra ? `${barra.offsetHeight + 8}px` : "0px",
    );
  };
  if ("ResizeObserver" in window) {
    const osservatore = new ResizeObserver(aggiorna);
    const testata = document.querySelector(".testata");
    if (testata) osservatore.observe(testata);
    document
      .querySelectorAll(".barra-sezione")
      .forEach((b) => osservatore.observe(b));
  }
  window.addEventListener("resize", aggiorna);
  window.addEventListener("hashchange", aggiorna);
  aggiorna();
})();
