// Chiede il nuovo nome e rinomina il file sul server; restituisce il nuovo percorso o null.
const rinominaImmaginePresente = async (rel) => {
  const file = rel.split("/").pop();
  const estensione = (file.match(/\.[^.]+$/) || [""])[0];
  const r = await chiediNome({
    titolo: "Cambia nome alla foto",
    attuale: file.slice(0, file.length - estensione.length),
    estensione,
    immagine: encodeURI(`/Img/${rel.replace(/^Img\//, "")}`),
    dove: `Img/${rel.replace(/^Img\//, "")}`,
    salva: (nome) => api("/api/gestione/immagini/rinomina", { rel, nome }),
  });
  if (!r) return null;
  avvisa(r.messaggio);
  return r.rel;
};
