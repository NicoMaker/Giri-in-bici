// ---------- icone delle bandiere (Img/Icons/Bandiere) ----------
const imSostituisciBandiera = async (p, [file]) => {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type))
    return avvisa("Usa un'immagine PNG, JPG o WebP.", true);
  const url = new URL("/api/gestione/bandiere/modifica", window.location.href);
  url.searchParams.set("nome", p.nome);
  url.searchParams.set("codice", p.codice);
  occupato("Sostituisco l'icona…");
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
    });
    const esito = await r.json().catch(() => ({}));
    if (!r.ok || !esito.ok)
      return avvisa(esito.errore || "Non riesco a sostituire l'icona.", true);
    const catalogo = await api("/api/gestione/paesi");
    if (catalogo.ok) paesi = catalogo.paesi;
    window.dispatchEvent(new Event("bandiere:aggiornate"));
    avvisa(esito.messaggio || "Icona sostituita.");
  } finally {
    occupato();
  }
};
const imCartaBandiera = (p) => {
  const usi = usiBandiera(p.codice);
  return el(
    "article",
    { class: `im-carta${p.mancante ? " im-carta--rotta" : ""}` },
    el(
      "div",
      { class: "im-carta-img im-carta-img--bandiera" },
      baImmagine(
        { url: p.src.split("?")[0], esiste: !p.mancante },
        "im-img",
        p.nome,
      ),
    ),
    el(
      "div",
      { class: "im-carta-info" },
      el("strong", { text: `${p.nome} · ${p.codice}` }),
      el("code", { text: `Img/Icons/Bandiere/${p.file}` }),
      el("span", {
        class: `ride-tag ${p.mancante ? "tag-avviso" : usi ? "tag-ok" : ""}`,
        text: p.mancante
          ? "File mancante: sostituiscilo"
          : usi
            ? `Usata in ${usi} ${usi === 1 ? "giro" : "giri"}`
            : "Non ancora usata",
      }),
    ),
    el(
      "div",
      { class: "im-carta-azioni" },
      baBottone("image", "Scegli presente", () => imScambiaBandiera(p)),
      imBottoneFile(
        "Carica nuova",
        "upload",
        "image/png,image/jpeg,image/webp",
        false,
        (x) => imSostituisciBandiera(p, x),
      ),
      baBottone("edit", "Modifica nome", () => imRinominaBandiera(p)),
      baBottone("trash", "Elimina", () => eliminaBandiera(p), "btn danger"),
    ),
  );
};
const imDisegnaBandiere = () => {
  $("#im-bandiere").replaceChildren(
    ...(paesi.length
      ? paesi.map(imCartaBandiera)
      : [
          el("p", {
            class: "sotto",
            text: "Nessuna bandiera: creane una dalla sezione Bandiere.",
          }),
        ]),
  );
};
const imRinominaBandiera = async (p) => {
  const esito = await chiediNome({
    titolo: "Cambia nome alla bandiera",
    attuale: p.nome,
    immagine: p.mancante ? "" : p.src,
    dove: `Img/Icons/Bandiere/${p.file}`,
    salva: async (nome) => {
      const url = new URL(
        "/api/gestione/bandiere/modifica",
        window.location.href,
      );
      url.searchParams.set("codice", p.codice);
      url.searchParams.set("nome", nome);
      try {
        const r = await fetch(url, { method: "POST" });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.ok) return j;
        return {
          ok: false,
          errore: j.errore || "Non riesco a cambiare il nome.",
        };
      } catch {
        return { ok: false, errore: "Il server deve essere avviato." };
      }
    },
  });
  if (!esito) return;
  const catalogo = await api("/api/gestione/paesi");
  if (catalogo.ok) paesi = catalogo.paesi;
  window.dispatchEvent(new Event("bandiere:aggiornate"));
  avvisa(esito.messaggio);
};
const imScambiaBandiera = async (p) => {
  const [scelta] = await scegliImmaginiPresenti({
    soloPercorsi: true,
    soloQui: true,
    cartella: "Icons/Bandiere/",
    filtro: (f) => f !== `Icons/Bandiere/${p.file}`,
  });
  if (!scelta) return;
  const si = await conferma(
    "Scambiare le immagini?",
    `${p.nome} prende ${scelta.split("/").pop()} e l'altra nazione prende l'immagine di ${p.nome}.`,
    "Scambia",
  );
  if (!si) return;
  const r = await api("/api/gestione/bandiere/scambia", {
    codice: p.codice,
    file: scelta.split("/").pop(),
  });
  if (!r.ok) return avvisa(r.errore, true);
  const catalogo = await api("/api/gestione/paesi");
  if (catalogo.ok) paesi = catalogo.paesi;
  window.dispatchEvent(new Event("bandiere:aggiornate"));
  avvisa(r.messaggio);
};
