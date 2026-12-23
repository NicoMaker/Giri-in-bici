const baAggiungiPresenti = async (c) => {
  const urls = await baScegliUrl(
    true,
    (baDati.intestazioni[c.id] || []).map((i) => i.url),
  );
  if (urls.length)
    await chiama(
      "/api/gestione/bici/galleria/aggiungi",
      { categoria: c.id, urls },
      baCarica,
    );
};
const baCambiaConPresente = async (c, im) => {
  const [nuovoUrl] = await baScegliUrl(
    false,
    (baDati.intestazioni[c.id] || []).map((i) => i.url),
  );
  if (nuovoUrl)
    await chiama(
      "/api/gestione/bici/galleria/cambia",
      { categoria: c.id, url: im.url, nuovoUrl },
      baCarica,
    );
};
const baCambiaConNuova = (c, im) => {
  const campo = el("input", {
    type: "file",
    accept: "image/png,image/jpeg,image/webp,image/gif",
  });
  campo.addEventListener("change", async () => {
    if (!campo.files[0]) return;
    try {
      const file = await baLeggiFile(campo.files[0]);
      await chiama(
        "/api/gestione/bici/galleria/cambia",
        { categoria: c.id, url: im.url, file },
        baCarica,
      );
    } catch (e) {
      avvisa(e.message, true);
    }
  });
  campo.click();
};
