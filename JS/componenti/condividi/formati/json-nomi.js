// json-nomi.js — continua conversione.js.

import { mFormati } from "./stato.js";

// ---------- JSON ----------

mFormati.comeJson = (dati, originale, conLink) => {
  const tabelle = dati.tabelle.map((t) => ({
    titolo: t.titolo,
    intestazioni: t.intestazioni,
    righe: t.righe.map((r) => {
      const voce = { celle: r.celle };
      if (conLink && r.link.length) voce.link = r.link;
      return voce;
    }),
  }));
  const elenchi = dati.elenchi.map((e) => ({
    titolo: e.titolo,
    voci: e.voci.map((v) => {
      const voce = { testo: v.testo };
      if (conLink && v.link.length) voce.link = v.link;
      return voce;
    }),
  }));

  const uscita = {
    titolo: dati.titolo,
    pagina: dati.pagina,
    url: dati.url,
    esportatoIl: mFormati.oggi(),
    riepilogo: dati.riepilogo,
    tabelle,
    elenchi,
    grafici: dati.grafici,
  };

  if (originale) {
    // Dati originali del sito, così come sono salvati nel file JSON.
    // Senza link ai percorsi, il codice HTML dei luoghi diventa testo semplice.
    const pulisciValori = (v) =>
      Array.isArray(v)
        ? v.map(pulisciValori)
        : v && typeof v === "object"
          ? Object.fromEntries(
              Object.entries(v).map(([k, x]) => [k, pulisciValori(x)]),
            )
          : conLink
            ? v
            : mFormati.senzaTag(v);
    uscita.datiOriginali = {
      file: originale.file,
      dati: pulisciValori(originale.dati),
    };
  }

  return JSON.stringify(uscita, null, 2) + "\n";
};

// ---------- Nome del file ----------

mFormati.nomeFile = (dati, estensione) => {
  const base = (dati.titolo || "dati")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/^giri-in-bici-?/, "")
    .slice(0, 60);
  return `giri-in-bici-${base || "dati"}-${mFormati.oggi()}.${estensione}`;
};
