// Chiede nome e cartella e sposta il file sul server; restituisce il nuovo percorso o null.
const rinominaImmaginePresente = async (rel) => {
  const sotto = rel.replace(/^Img\//, "");
  const file = sotto.split("/").pop();
  const estensione = (file.match(/\.[^.]+$/) || [""])[0];
  const cartella = `Img/${sotto}`.slice(0, -file.length - 1);
  // le cartelle già presenti, da proporre nel campo
  const elenco = await api("/api/gestione/immagini-tutte");
  const cartelle = elenco.ok
    ? [
        ...new Set(
          elenco.immagini.map((i) =>
            `Img/${i.file}`.split("/").slice(0, -1).join("/"),
          ),
        ),
      ].sort()
    : [];
  const fissa = ["Img/About_US", "Img/Icons/Stagioni"].includes(cartella);
  const r = await chiediNome({
    titolo: "Nome e percorso dell'immagine",
    attuale: file.slice(0, file.length - estensione.length),
    estensione,
    immagine: encodeURI(`/Img/${sotto}`),
    dove: `Img/${sotto}`,
    cartella,
    cartelle,
    cartellaFissa: fissa
      ? "Il sito cerca queste immagini qui: puoi solo cambiare il nome."
      : "",
    salva: (nome, nuovaCartella) =>
      api("/api/gestione/immagini/rinomina", {
        rel,
        nome,
        cartella: nuovaCartella,
      }),
  });
  if (!r) return null;
  avvisa(r.messaggio);
  return r.rel;
};
