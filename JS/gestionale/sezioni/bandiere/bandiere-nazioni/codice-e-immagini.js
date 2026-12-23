// Codice ISO scritto a mano e immagini già presenti.
(() => {
  const { campo, carica, controlla } = campoNazione;
  const { mostra, scegli, avviso, libera, trova } = campoNazione;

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

  // Immagini già in cartella: si associano alla nazione senza copiarle.
  const disegnaGalleria = () => {
    $("#b-galleria-campo").hidden =
      !!$("#b-codice").value || !paesi.some((p) => !p.mancante);
    $("#b-galleria").replaceChildren(
      ...paesi
        .filter((p) => !p.mancante)
        .map((p) => {
          const voce = el(
            "button",
            { type: "button", class: "btn", title: p.file },
            el("img", { src: p.src, alt: "" }),
            el("span", { text: p.file }),
          );
          voce.addEventListener("click", () => associa(p));
          return voce;
        }),
    );
  };
  const associa = async (p) => {
    await carica();
    controlla();
    const n = trova("nome", campo.value);
    if (!n) return avvisa("Prima scegli la nazione.", true);
    if (!libera(n)) return avvisa(`${n.nome} ha già una bandiera.`, true);
    if (p.codice !== n.codice && usiBandiera(p.codice))
      return avvisa(
        `${p.file} è la bandiera di ${p.nome}, già usata nei giri: non la sposto.`,
        true,
      );
    const url = new URL("/api/gestione/bandiere/modifica", location.href);
    url.searchParams.set("codice", p.codice);
    url.searchParams.set("nome", n.nome);
    const r = await fetch(url, { method: "POST" });
    const esito = await r.json().catch(() => ({}));
    if (!r.ok || !esito.ok)
      return avvisa(
        esito.errore || "Non riesco ad associare l'immagine.",
        true,
      );
    const catalogo = await api("/api/gestione/paesi");
    if (catalogo.ok) paesi = catalogo.paesi;
    window.dispatchEvent(new Event("bandiere:aggiornate"));
    avvisa(esito.messaggio);
    await dopoModifica();
    azzeraBandiera();
    $("#dlg-bandiera").close();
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
