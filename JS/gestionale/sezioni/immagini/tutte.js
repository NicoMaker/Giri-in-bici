// immagini/tutte.js — "Tutte le immagini": si sfogliano per stagione o sezione.
(() => {
  const gruppo = $("#im-tutte-gruppo");
  const sotto = $("#im-tutte-sotto");
  const cerca = $("#im-tutte-cerca");
  const STAGIONI_FISSE = ["Primavera", "Estate", "Autunno_Inverno"];
  let immagini = [];

  const parti = (file) => file.split("/");
  const cartella = (file) => parti(file).slice(1, -1).join("/");
  const riempi = (select, tutte, valori) => {
    const prima = select.value;
    opzioni(select, [
      ["", tutte],
      ...valori.map((v) => [v, v.replace("_", " ")]),
    ]);
    select.value = valori.includes(prima) ? prima : "";
  };
  const disegna = () => {
    const delGruppo = immagini.filter(
      (i) => !gruppo.value || parti(i.file)[0] === gruppo.value,
    );
    riempi(
      sotto,
      "Tutte",
      gruppo.value
        ? [...new Set(delGruppo.map((i) => cartella(i.file)))]
            .filter(Boolean)
            .sort()
        : [],
    );
    const q = cerca.value.trim().toLowerCase();
    const viste = delGruppo.filter(
      (i) =>
        (!sotto.value || cartella(i.file) === sotto.value) &&
        i.file.toLowerCase().includes(q),
    );
    $("#im-tutte-conta").textContent = viste.length
      ? `${viste.length} ${viste.length === 1 ? "immagine" : "immagini"}`
      : "Nessuna immagine qui.";
    $("#im-tutte-lista").replaceChildren(...viste.map(scheda));
  };
  const scheda = (i) => {
    const rel = `Img/${i.file}`;
    const azione = (testo, onclick) =>
      el("button", { type: "button", class: "btn", text: testo, onclick });
    const sostituisci = async (file) => {
      const r = await api("/api/gestione/immagini/sostituisci", {
        rel,
        file: await baLeggiFile(file),
      });
      avvisa(r.ok ? r.messaggio : r.errore, !r.ok);
      if (r.ok) carica();
    };
    const campo = el("input", {
      type: "file",
      accept: "image/*",
      hidden: true,
    });
    campo.addEventListener("change", () => sostituisci(campo.files[0]));
    return el(
      "div",
      {},
      el(
        "a",
        { href: i.src, target: "_blank", rel: "noopener" },
        el("img", { src: i.src, alt: "", loading: "lazy" }),
        el("span", { text: i.file }),
      ),
      azione("Nome e percorso", async () => {
        if (await rinominaImmaginePresente(rel)) carica();
      }),
      azione("Solo nome", async () => {
        if (await rinominaImmaginePresente(rel, true)) carica();
      }),
      azione("Carica nuova immagine", () => campo.click()),
      azione("Scegli tra le presenti", () => usaPresenteAlPosto(rel, carica)),
      el("button", {
        type: "button",
        class: "btn danger",
        text: "Elimina",
        onclick: () => {
          // le bandiere del catalogo si eliminano con la loro regola
          const bandiera = paesi.find(
            (p) => `Icons/Bandiere/${p.file}` === i.file,
          );
          if (bandiera) return eliminaBandiera(bandiera);
          eliminaImmagineOvunque(rel, carica);
        },
      }),
      campo,
    );
  };
  const carica = async () => {
    const r = await api("/api/gestione/immagini-tutte");
    if (!r.ok) return avvisa(r.errore, true);
    immagini = r.immagini;
    const altre = immagini
      .map((i) => parti(i.file)[0])
      .filter((g) => !STAGIONI_FISSE.includes(g) && !g.includes("."));
    riempi(gruppo, "Tutte", [...STAGIONI_FISSE, ...new Set(altre)]);
    disegna();
  };
  $("#im-tutte-conta").before(
    el("button", {
      type: "button",
      class: "btn",
      text: "Cartelle: crea o rinomina",
      onclick: () =>
        apriCartelle(
          carica,
          ["Img", gruppo.value, sotto.value].filter(Boolean).join("/"),
        ),
    }),
  );
  gruppo.addEventListener("change", disegna);
  sotto.addEventListener("change", disegna);
  cerca.addEventListener("input", disegna);
  const sezione = gruppo.closest(".sezione-pagina");
  new MutationObserver(() => {
    if (!sezione.hidden) carica();
  }).observe(sezione, { attributeFilter: ["hidden"] });
  window.addEventListener("bandiere:aggiornate", () => {
    if (!sezione.hidden) carica();
  });
  if (!sezione.hidden) carica();
})();
