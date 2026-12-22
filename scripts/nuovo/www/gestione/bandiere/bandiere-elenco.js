const disegnaBandiere = () => {
  const q = norm($("#b-filtro").value.trim());
  const dati = paesi.filter(
    (p) => !q || norm(p.nome).includes(q) || norm(p.codice).includes(q),
  );
  $("#b-conteggio").textContent = `${dati.length} di ${paesi.length} bandiere`;
  $("#b-lista").replaceChildren(
    ...(dati.length
      ? dati.map((p) => {
          const usi = usiBandiera(p.codice);
          const immagine = el("img", {
            src: p.src,
            alt: p.nome,
            loading: "lazy",
          });
          immagine.addEventListener(
            "error",
            () =>
              immagine.replaceWith(
                el("span", { class: "carta-bandiera__vuota" }, ico("alert")),
              ),
            { once: true },
          );
          return el(
            "article",
            {
              class: `carta-bandiera${p.mancante ? " carta-bandiera--rotta" : ""}${selezioneBandiere.ha(p.codice) ? " selezionata" : ""}`,
            },
            el(
              "label",
              { class: "spunta carta-bandiera__spunta" },
              selezioneBandiere.casella(p.codice, p.nome),
            ),
            el("div", { class: "carta-bandiera__immagine" }, immagine),
            el(
              "div",
              { class: "carta-bandiera__info" },
              el(
                "div",
                { class: "carta-bandiera__titolo" },
                el("strong", { text: p.nome }),
                el("span", {
                  class: "carta-bandiera__iso",
                  title: `Codice ISO: nei giri si scrive {${p.codice}}`,
                  text: p.codice,
                }),
              ),
              el("code", { text: `img/Icons/Bandiere/${p.file}` }),
              el(
                "span",
                {
                  class: `ride-tag ${p.mancante ? "tag-avviso" : usi ? "tag-ok" : ""}`,
                },
                ico(p.mancante ? "alert" : usi ? "check" : "flag"),
                p.mancante
                  ? "File mancante: sostituiscilo"
                  : usi
                    ? `Usata in ${usi} ${usi === 1 ? "giro" : "giri"}`
                    : "Non ancora usata",
              ),
            ),
            el(
              "div",
              { class: "carta-bandiera__azioni" },
              el(
                "button",
                {
                  class: "btn",
                  type: "button",
                  onclick: () => modificaBandiera(p),
                },
                ...conIcona("edit", "Modifica"),
              ),
              baBottone("image", "Scegli presente", () => imScambiaBandiera(p)),
              baBottone("upload", "Carica nuova", async () => {
                const scelto = await chiediFile(
                  "image/png,image/jpeg,image/webp",
                );
                if (scelto) await imSostituisciBandiera(p, [scelto]);
              }),
              baBottone("edit", "Modifica nome", () => imRinominaBandiera(p)),
              el(
                "button",
                {
                  class: "btn danger",
                  type: "button",
                  title: usi
                    ? "Prima togli la bandiera dai giri che la usano"
                    : "Elimina la bandiera",
                  onclick: () => eliminaBandiera(p),
                },
                ...conIcona("trash", "Elimina"),
              ),
            ),
          );
        })
      : [
          el(
            "div",
            { class: "empty-state" },
            ico("flag", "ico-grande"),
            el("span", {
              text: paesi.length
                ? "Nessuna bandiera trovata."
                : "Nessuna bandiera: creane una con “Nuova bandiera” o metti un'immagine in img/Icons/Bandiere.",
            }),
          ),
        ]),
  );
  selezioneBandiere.aggiorna(
    dati.map((p) => p.codice),
    paesi.map((p) => p.codice),
  );
};
