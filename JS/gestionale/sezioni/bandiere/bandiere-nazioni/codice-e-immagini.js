// Codice ISO scritto a mano e immagini già presenti.
(() => {
  const { campo, carica, controlla } = campoNazione;
  const { mostra, scegli, avviso, trova } = campoNazione;

  // Codice ISO scritto a mano: compare il nome della nazione.
  const iso = $("#b-iso");
  // Solo lettere: numeri e simboli non si possono scrivere né incollare.
  iso.addEventListener("beforeinput", (e) => {
    if (e.data && /[^a-z]/i.test(e.data)) e.preventDefault();
  });
  iso.addEventListener("input", async () => {
    // alcune tastiere del telefono saltano beforeinput: ripulisco qui
    iso.value = iso.value.replace(/[^a-z]/gi, "").toUpperCase();
    await carica();
    const codice = iso.value.trim().toUpperCase();
    const n = trova("codice", codice);
    if (n) {
      scegli(n);
      iso.value = n.codice;
      return;
    }
    // Codice incompleto o sconosciuto: il nome di prima non vale più.
    campo.value = "";
    controlla();
    mostra();
    if (codice.length === 2) avviso(`Codice ${codice} sconosciuto.`);
  });
  // Se esco con un codice non valido torna quello della nazione scritta.
  iso.addEventListener("blur", () => percorsoBandiera());

  // Tutte le immagini della cartella: toccane una per usarla (anche se è di un'altra nazione).
  const disegnaGalleria = async () => {
    const esito = await api("/api/gestione/bandiere/file");
    const file = esito?.ok ? esito.file : [];
    $("#b-galleria-campo").hidden = !file.length;
    $("#b-galleria").replaceChildren(
      ...file.map((f) => {
        const voce = el(
          "button",
          { type: "button", class: "btn", title: f.file },
          el("img", { src: f.src, alt: "" }),
          el("strong", { text: f.file }),
          el("small", { text: f.usataDa.join(", ") || "non usata" }),
        );
        voce.dataset.file = f.file;
        voce.addEventListener("click", () => {
          scegliFileBandiera(null);
          $("#b-file").value = "";
          bandieraScelta = f.file;
          $("#b-anteprima").src = f.src;
          $("#b-anteprima").hidden = false;
          segnaBandieraScelta();
          percorsoBandiera();
        });
        return voce;
      }),
    );
    segnaBandieraScelta();
    // Porto in vista quella selezionata.
    $("#b-galleria [aria-pressed='true']")?.scrollIntoView({
      block: "nearest",
    });
  };
  new MutationObserver(() => {
    if (!$("#dlg-bandiera").open) return;
    disegnaGalleria();
    carica().then(mostra);
  }).observe($("#dlg-bandiera"), { attributeFilter: ["open"] });

  // La stessa finestra si apre anche dalla sezione Immagini.
  document.body.append($("#dlg-bandiera"));
  const nuova = el("button", {
    type: "button",
    class: "btn primario",
    id: "im-nuova-bandiera",
    text: "＋ Nuova bandiera",
  });
  nuova.addEventListener("click", () => $("#nuova-bandiera").click());
  $("#im-bandiere").before(nuova);
})();
