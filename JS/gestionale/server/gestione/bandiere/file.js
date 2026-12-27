// Più nazioni possono usare la stessa immagine: un file si tocca solo se non serve a nessun altro.
const fileUsatoDaAltri = (archivio, file, codice) =>
  archivio.some(
    (b) => b.codice !== codice && b.file.toLowerCase() === file.toLowerCase(),
  );
// L'immagine "di casa" di una nazione: Austria.png (o Austria_2.png) per Austria.
const fileProprio = (file, nome) =>
  baseFile(file).replace(/_\d+$/, "").toLowerCase() ===
  nomeCartella(nome).toLowerCase();
// Un nome file non ancora occupato: Austria.png, Austria_2.png, ...
const fileLibero = (base, estensione) => {
  let nome = base;
  for (let n = 2; fileConStessoNome(nome); n++) nome = `${base}_${n}`;
  return `${nome}.${estensione}`;
};
// Controlla che l'immagine scelta dalla galleria sia davvero nella cartella.
const fileInCartella = (file) => {
  const trovato = elencaImmaginiCartella(CARTELLA_BANDIERE).find(
    (n) => n === file && /\.(?:png|jpe?g|webp)$/i.test(n),
  );
  if (!trovato)
    throw new Error(
      "L'immagine scelta non è più nella cartella delle bandiere.",
    );
  return trovato;
};
// Tutte le immagini della cartella, con le nazioni che le usano.
const fileBandiere = () => {
  sincronizzaBandiere();
  const archivio = leggiBandierePersonalizzate();
  return elencaImmaginiCartella(CARTELLA_BANDIERE)
    .filter((n) => /\.(?:png|jpe?g|webp)$/i.test(n))
    .map((file) => ({
      file,
      src: `${urlBandiera(file)}?v=${Math.round(fs.statSync(percorsoBandiera(file)).mtimeMs)}`,
      usataDa: archivio.filter((b) => b.file === file).map((b) => b.nome),
    }));
};
