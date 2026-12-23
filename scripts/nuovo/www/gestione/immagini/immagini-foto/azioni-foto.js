const imSostituisciFoto = async (f, [file]) => {
  const { stagione, periodo } = imScelta();
  const si = await conferma(
    "Sostituire la foto?",
    `${f.file} prende la nuova immagine. Quella di adesso non si potrà recuperare.`,
  );
  if (!si) return;
  try {
    const nuovo = await baLeggiFile(file);
    occupato("Sostituisco la foto…");
    await chiama(
      "/api/gestione/foto/sostituisci",
      { stagione, periodo, file: f.file, nuovo },
      imCaricaFoto,
    );
  } catch (e) {
    avvisa(e.message, true);
  } finally {
    occupato();
  }
};
const imEliminaFoto = async (f) => {
  const { stagione, periodo } = imScelta();
  const si = await conferma(
    "Eliminare la foto?",
    `${f.file} viene tolta dalla galleria e cancellata dalla cartella.`,
  );
  if (si)
    await chiama(
      "/api/gestione/foto/elimina",
      { stagione, periodo, files: [f.file] },
      imCaricaFoto,
    );
};
// Foto già nella cartella del periodo: entrano in galleria senza copie.
const imMettiInGalleria = async (presenti) => {
  const { stagione, periodo } = imScelta();
  const esito = await api("/api/conferma", {
    azione: "foto",
    dati: { stagione, periodo, presenti },
  });
  if (!esito.ok) return avvisa(esito.errore, true);
  avvisa(`Aggiunte alla galleria senza copie: ${presenti.join(", ")}.`);
  await imCaricaFoto();
};
const imScegliFotoPresenti = async () => {
  const { stagione, periodo } = imScelta();
  const r = await api(
    `/api/gestione/foto?stagione=${encodeURIComponent(stagione)}&periodo=${encodeURIComponent(periodo)}`,
  );
  if (!r.ok) return avvisa(r.errore, true);
  const libere = new Set(
    r.foto.filter((f) => !f.inGalleria).map((f) => `${r.cartella}/${f.file}`),
  );
  if (!libere.size)
    return avvisa("Le foto di questa cartella sono già tutte in galleria.");
  const scelte = await scegliImmaginiPresenti({
    multiplo: true,
    soloPercorsi: true,
    soloQui: true,
    cartella: r.cartella.slice("Img/".length) + "/",
    filtro: (f) => libere.has(`Img/${f}`),
  });
  if (scelte.length)
    await imMettiInGalleria(scelte.map((f) => f.split("/").pop()));
};
