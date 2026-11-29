const selezioneGiri = creaSelezione({
  contenitore: $("#g-barra-box"),
  singolare: "giro",
  plurale: "giri",
  endpoint: "/api/gestione/giri/elimina-multiplo",
  campo: "ids",
  descrivi: (ids) => {
    const voci = ids.map((id) => {
      const g = giri.find((x) => x.id === id);
      return g
        ? `${senzaBandiere(g.luogo)} (${dataIt(g.data)}, ${g.km} km)`
        : id;
    });
    return `${voci.slice(0, 5).join("; ")}${voci.length > 5 ? `; e altri ${voci.length - 5}` : ""}. Le statistiche si aggiornano.`;
  },
  ridisegna: () => disegnaGiri(),
});
