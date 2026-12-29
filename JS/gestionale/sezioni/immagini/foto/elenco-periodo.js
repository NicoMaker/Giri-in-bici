// ---------- foto dei periodi (Img/Stagioni/<Stagione>/<periodo>/) e caricamento della sezione ----------
// Le foto nuove vanno nella cartella del periodo scelto (es. Estate 2020 -> Img/Stagioni/Estate/2020/):
// se la cartella non c'è la crea il server, e la galleria della pagina del periodo si aggiorna da sola.
let imPeriodi = [];
const imScelta = () => ({
  stagione: $("#im-foto-stagione").value,
  periodo: $("#im-foto-periodo").value,
});
const imDisegnaSelettoriFoto = () => {
  const stagione = $("#im-foto-stagione").value;
  const chiavi = [...new Set(imPeriodi.map((p) => p.chiave))];
  opzioni(
    $("#im-foto-stagione"),
    chiavi.map((k) => [k, imPeriodi.find((p) => p.chiave === k).etichetta]),
  );
  if (chiavi.includes(stagione)) $("#im-foto-stagione").value = stagione;
  imDisegnaPeriodi();
};
const imDisegnaPeriodi = () => {
  const periodo = $("#im-foto-periodo").value;
  const elenco = imPeriodi
    .filter((p) => p.chiave === $("#im-foto-stagione").value)
    .map((p) => p.periodo);
  opzioni(
    $("#im-foto-periodo"),
    elenco.map((p) => [p, p]),
  );
  if (elenco.includes(periodo)) $("#im-foto-periodo").value = periodo;
  return imCaricaFoto();
};
const imCaricaFoto = async () => {
  const { stagione, periodo } = imScelta();
  const box = $("#im-foto-lista");
  if (!stagione || !periodo) return box.replaceChildren();
  const r = await api(
    `/api/gestione/foto?stagione=${encodeURIComponent(stagione)}&periodo=${encodeURIComponent(periodo)}`,
  );
  if (!r.ok) return avvisa(r.errore, true);
  $("#im-foto-cartella").textContent =
    `Le foto nuove vanno in ${r.cartella}/ (se la cartella non c'è la crea il server).`;
  box.replaceChildren(
    ...(r.foto.length
      ? r.foto.map((f) =>
          el(
            "figure",
            { class: "ba-miniatura" },
            el("img", {
              class: "ba-miniatura-img",
              src: f.src,
              alt: f.file,
              loading: "lazy",
            }),
            el("figcaption", {
              text: `${f.file} · ${f.inGalleria ? "in galleria" : "non in galleria"}`,
            }),
            el(
              "div",
              { class: "ba-miniatura-azioni" },
              imBottoneFile(
                "Carica nuova",
                "upload",
                "image/jpeg",
                false,
                (x) => imSostituisciFoto(f, x),
              ),
              baBottone("edit", "Nome e percorso", async () => {
                if (await rinominaImmaginePresente(`${r.cartella}/${f.file}`))
                  imCaricaFoto();
              }),
              baBottone("edit", "Solo nome", async () => {
                const rel = `${r.cartella}/${f.file}`;
                if (await rinominaImmaginePresente(rel, true)) imCaricaFoto();
              }),
              f.inGalleria
                ? baBottone("image", "Scegli tra le presenti", () =>
                    usaPresenteAlPosto(
                      `${r.cartella}/${f.file}`,
                      imCaricaFoto,
                      // solo foto di questo periodo non ancora in galleria
                      (p) =>
                        r.foto.some(
                          (x) =>
                            !x.inGalleria &&
                            `${r.cartella}/${x.file}` === `Img/${p}`,
                        ),
                    ),
                  )
                : baBottone("plus", "Metti in galleria", () =>
                    imMettiInGalleria([f.file]),
                  ),
              baBottone(
                "trash",
                "Elimina",
                () => imEliminaFoto(f),
                "btn danger",
              ),
            ),
          ),
        )
      : [
          el("p", {
            class: "sotto",
            text: "Nessuna foto per questo periodo: caricane una con il pulsante qui sopra.",
          }),
        ]),
  );
};
const imAggiungiFoto = async (files) => {
  const { stagione, periodo } = imScelta();
  const jpg = files.filter((f) => /\.jpe?g$/i.test(f.name));
  if (!jpg.length)
    return avvisa("Per le foto dei periodi servono file .jpg.", true);
  const sid = crypto.randomUUID();
  occupato("Carico le foto…");
  try {
    for (const f of jpg) {
      const r = await fetch(
        `/api/upload?sid=${sid}&cartella=foto&nome=${encodeURIComponent(f.name)}`,
        { method: "POST", body: f },
      );
      if (!r.ok)
        throw new Error(
          (await r.json().catch(() => ({}))).errore ||
            "Caricamento non riuscito.",
        );
    }
    const esito = await api("/api/conferma", {
      azione: "foto",
      dati: { stagione, periodo, sid },
    });
    if (!esito.ok) return avvisa(esito.errore, true);
    avvisa(
      `${jpg.length === 1 ? "Foto aggiunta" : `${jpg.length} foto aggiunte`} a ${stagione.replace("_", " ")} ${periodo}.`,
    );
    await imCaricaFoto();
  } catch (e) {
    avvisa(e.message, true);
  } finally {
    occupato();
  }
};
