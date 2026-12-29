// bici/intestazioni.js — continua bici.js.
const baAggiungiIntestazioni = async (c, elenco) => {
  const files = [...elenco];
  if (!files.length) return;
  let caricate = 0;
  occupato("Carico le immagini…");
  try {
    for (const f of files) {
      let corpo;
      try {
        corpo = { categoria: c.id, files: [await baLeggiFile(f)] };
      } catch (e) {
        avvisa(e.message, true);
        continue;
      }
      const r = await api("/api/gestione/bici/galleria/aggiungi", corpo);
      if (!r.ok) {
        avvisa(r.errore, true);
        break;
      }
      caricate += 1;
    }
  } finally {
    occupato();
  }
  if (caricate)
    avvisa(
      `${caricate === 1 ? "Immagine aggiunta" : `${caricate} immagini aggiunte`} a "${c.etichetta}".`,
    );
  await baCarica();
};
const baEliminaCategoria = async (c) => {
  if (c.nBici) {
    avvisa(
      `La categoria "${c.etichetta}" è usata da ${c.nBici} ${c.nBici === 1 ? "bici" : "bici"}: sposta o elimina prima ${c.nBici === 1 ? "quella bici" : "quelle bici"}.`,
      true,
    );
    return;
  }
  const immagini = (baDati.intestazioni[c.id] || []).length;
  if (
    !(await conferma(
      "Eliminare la categoria?",
      `"${c.etichetta}" sparisce dal catalogo e dal pulsante del sito.`,
    ))
  )
    return;
  const file =
    immagini > 0 &&
    (await conferma(
      "Eliminare anche le immagini?",
      `La categoria ha ${immagini} ${immagini === 1 ? "immagine" : "immagini"} d'intestazione. Vuoi eliminare anche i file dalla cartella?`,
      "Elimina anche i file",
    ));
  await chiama(
    "/api/gestione/bici/categorie/elimina",
    { id: c.id, eliminaImmagini: Boolean(file) },
    baCarica,
  );
};
const baApriCategoria = (c) => {
  $("#ck-id").value = c ? c.id : "";
  $("#ck-nome").value = c ? c.etichetta : "";
  $("#ck-icona").replaceChildren(
    ...baDati.icone.map((i) =>
      el("option", {
        value: i,
        text: i,
        selected: c ? c.icona === i : i === "bici",
      }),
    ),
  );
  $("#ck-icona").value = c ? c.icona : "bici";
  $("#ck-salva-testo").textContent = c ? "Salva modifiche" : "Salva categoria";
  apriDlg(
    "dlg-categoria",
    c ? "Modifica categoria" : "Nuova categoria",
    "t-categoria-dlg",
  );
  $("#ck-nome").focus();
};

// ---------- elenco bici ----------
const baVisibili = () => {
  const q = norm($("#ba-filtro").value.trim());
  const cat = $("#ba-filtro-cat").value;
  return baDati.bici.filter(
    (b) =>
      (!cat || b.tipo === cat) &&
      (!q ||
        norm(
          [
            b.nome,
            b.tipo_freni,
            b.materiale,
            b.anno,
            baEtichettaCategoria(b.tipo),
          ].join(" "),
        ).includes(q)),
  );
};
const baDisegnaLista = () => {
  const visibili = baVisibili();
  $("#ba-conteggio").textContent =
    visibili.length === baDati.bici.length
      ? `${baDati.bici.length} ${baDati.bici.length === 1 ? "bici" : "bici"} nel catalogo.`
      : `${visibili.length} di ${baDati.bici.length} bici.`;
  $("#ba-lista").replaceChildren(
    ...(visibili.length
      ? visibili.map(baNodoBici)
      : [
          el("p", {
            class: "sotto",
            text: "Nessuna bici corrisponde alla ricerca.",
          }),
        ]),
  );
};

// ---------- scegliere tra le presenti (senza copie) e cambiare nome ----------
const baScegliUrl = async (multiplo, escludi = []) => {
  const scelte = await scegliImmaginiPresenti({
    multiplo,
    soloPercorsi: true,
    cartella: "Bici/Intestazione/",
    filtro: (f) => !escludi.includes(`/Img/${f}`),
  });
  return scelte.map((f) => `/Img/${f}`);
};
const baRinomina = async (url, soloNome) => {
  if (await rinominaImmaginePresente(url.slice(1), soloNome)) {
    baVersione = Date.now();
    await baCarica();
  }
};
const baScegliMadonnina = async () => {
  const [url] = await baScegliUrl(false, [baDati.home && baDati.home.url]);
  if (url) await chiama("/api/gestione/bici/intro", { url }, baCarica);
};
