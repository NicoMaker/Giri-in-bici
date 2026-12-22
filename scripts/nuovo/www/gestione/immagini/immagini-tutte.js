// immagini-tutte.js — "Tutte le immagini": si sfogliano per stagione o sezione.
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
    $("#im-tutte-lista").replaceChildren(
      ...viste.map((i) =>
        el(
          "a",
          { href: i.src, target: "_blank", rel: "noopener" },
          el("img", { src: i.src, alt: "", loading: "lazy" }),
          el("span", { text: i.file }),
        ),
      ),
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
