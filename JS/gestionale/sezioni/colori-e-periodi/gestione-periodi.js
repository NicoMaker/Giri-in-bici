const selezionePeriodi = creaSelezione({
  contenitore: $("#p-barra-box"),
  singolare: "periodo",
  plurale: "periodi",
  endpoint: "/api/gestione/stagioni/elimina-periodi",
  campo: "periodi",
  descrivi: (chiavi) =>
    `${chiavi.map((c) => c.replace("|", " ")).join(", ")}: verranno rimossi pagina, JSON, foto e giri. Le statistiche si aggiornano. L'ultimo periodo di una stagione è protetto.`,
  ridisegna: () => disegnaPeriodi(),
});
const disegnaPeriodi = () => {
  const q = norm($("#p-filtro").value.trim());
  const gruppi = [...new Set(stagioni.map((s) => s.chiave))];
  $("#lista-periodi").replaceChildren(
    ...gruppi.map((k) => {
      const lista = stagioni.filter(
        (s) =>
          s.chiave === k &&
          (!q || norm(`${s.etichetta} ${s.periodo}`).includes(q)),
      );
      return lista.length
        ? el(
            "div",
            { class: "periodo-gruppo" },
            el("h3", { text: lista[0].etichetta }),
            el(
              "div",
              { class: "periodi-grid" },
              lista.map((s) =>
                el(
                  "div",
                  {
                    class: `periodo-card${selezionePeriodi.ha(`${s.chiave}|${s.periodo}`) ? " selezionata" : ""}`,
                    style: `--periodo-colore:${s.colore}`,
                  },
                  el(
                    "label",
                    { class: "spunta" },
                    selezionePeriodi.casella(
                      `${s.chiave}|${s.periodo}`,
                      `${s.etichetta} ${s.periodo}`,
                    ),
                  ),
                  el("span", {
                    class: "periodo-chip",
                    text: s.periodo,
                  }),
                  el(
                    "button",
                    {
                      class: "btn danger",
                      type: "button",
                      onclick: async () => {
                        if (
                          await conferma(
                            "Eliminare il periodo?",
                            `${s.etichetta} ${s.periodo}: verranno rimossi pagina, JSON, foto e giri. Le statistiche si aggiornano.`,
                          )
                        )
                          await chiama(
                            "/api/gestione/stagioni/elimina-periodo",
                            { stagione: s.chiave, periodo: s.periodo },
                            dopoModifica,
                          );
                      },
                    },
                    ...conIcona("trash", "Elimina"),
                  ),
                ),
              ),
            ),
          )
        : null;
    }),
  );
  const chiaviTutte = stagioni.map((s) => `${s.chiave}|${s.periodo}`);
  selezionePeriodi.aggiorna(
    stagioni
      .filter((s) => !q || norm(`${s.etichetta} ${s.periodo}`).includes(q))
      .map((s) => `${s.chiave}|${s.periodo}`),
    chiaviTutte,
  );
};
