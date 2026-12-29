// Chiede nome e cartella e sposta il file sul server; restituisce il nuovo percorso o null.
// soloNome: niente campo cartella, il file resta dov'è
const rinominaImmaginePresente = async (rel, soloNome = false) => {
  const sotto = rel.replace(/^Img\//, "");
  const file = sotto.split("/").pop();
  const estensione = (file.match(/\.[^.]+$/) || [""])[0];
  const cartella = `Img/${sotto}`.slice(0, -file.length - 1);
  // le cartelle già presenti, da proporre nel campo
  const elenco = soloNome
    ? { ok: false }
    : await api("/api/gestione/immagini/cartelle");
  const cartelle = elenco.ok ? elenco.cartelle.map((c) => c.percorso) : [];
  const fissa = ["Img/About_US", "Img/Icons/Stagioni"].includes(cartella);
  const r = await chiediNome({
    titolo: soloNome
      ? "Modifica solo il nome"
      : "Nome e percorso dell'immagine",
    attuale: file.slice(0, file.length - estensione.length),
    estensione,
    immagine: encodeURI(`/Img/${sotto}`),
    dove: `Img/${sotto}`,
    cartella: soloNome ? undefined : cartella,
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
