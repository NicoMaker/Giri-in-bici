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
      imBottoneFile(
        "Sostituisci",
        "upload",
        "image/png,image/jpeg,image/webp",
        false,
        (x) => imSostituisciBandiera(p, x),
      ),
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
