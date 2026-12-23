// bandiere-nazioni.js — campo "Nazione" con ricerca mentre si scrive.
// Si può salvare solo una nazione presente in json/Bandiere/Codici-ISO.json.
(() => {
  const campo = $("#b-nome");
  const lista = $("#b-nazioni");
  const semplice = (t) =>
    String(t || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  let nazioni = [];
  let attiva = -1;
  let nomeValido = true;

  const libera = (n) =>
    !paesi.some(
      (p) => p.codice === n.codice && p.codice !== $("#b-codice").value,
    );
  const carica = async () => {
    if (nazioni.length) return;
    const esito = await api("/api/gestione/nazioni");
    if (esito?.ok) nazioni = esito.nazioni;
  };
  // Avviso sotto il campo: vale solo per quello che c'è scritto adesso.
  const avviso = (testo) => {
    $("#b-avviso").textContent = testo;
    $("#b-avviso").hidden = !testo;
  };
  // Il nome già salvato resta valido in modifica (es. una regione).
  const controlla = () => {
    const codice = $("#b-codice").value;
    const invariato =
      codice &&
      paesi.find((p) => p.codice === codice)?.nome === campo.value.trim();
    const presente = nazioni.some(
      (n) => semplice(n.nome) === semplice(campo.value),
    );
    const n = nazioni.find((x) => semplice(x.nome) === semplice(campo.value));
    nomeValido = Boolean(invariato || presente || !nazioni.length);
    const occupata =
      !invariato && n && !libera(n) ? `${n.nome} ha già una bandiera.` : "";
    avviso(occupata);
    $("#dlg-bandiera .err-dlg").textContent = "";
    campo.setCustomValidity(
      !nomeValido ? "Scegli una nazione dall'elenco." : occupata,
    );
  };
  window.nazioneValida = () => {
    controlla();
    return nomeValido;
  };
  const scegli = (n) => {
    campo.value = n.nome;
    campo.dispatchEvent(new Event("input")); // aggiorna codice ISO e percorso
    mostra(); // l'elenco resta aperto sulla nazione scelta
  };
  const mostra = () => {
    // Se il nome è già completo mostro di nuovo tutto l'elenco, lì posizionato.
    const scritto = semplice(campo.value);
    const scelta = nazioni.find((n) => semplice(n.nome) === scritto);
    const q = scelta ? "" : scritto;
    const inizia = (n) => (semplice(n.nome).startsWith(q) ? 0 : 1);
    const trovate = nazioni
      .filter((n) => semplice(n.nome).includes(q) || semplice(n.codice) === q)
      .sort((a, b) => inizia(a) - inizia(b) || a.nome.localeCompare(b.nome));
    attiva = -1;
    const dove = lista.scrollTop;
    lista.replaceChildren(
      ...trovate.map((n) => {
        const usata = !libera(n);
        const voce = el(
          "span",
          { role: "option", "aria-selected": String(n === scelta) },
          el("span", { text: n.nome }),
          el("small", { text: usata ? "già presente" : n.codice }),
        );
        // mousedown: scelgo prima che il campo perda il focus
        voce.addEventListener("mousedown", (e) => {
          e.preventDefault();
          scegli(n); // se ha già una bandiera compare l'avviso
        });
        voce.addEventListener("click", (e) => e.preventDefault());
        return voce;
      }),
    );
    if (!trovate.length)
      lista.append(
        el("span", {
          "aria-disabled": "true",
          text: "Nessuna nazione trovata",
        }),
      );
    lista.hidden = false;
    campo.setAttribute("aria-expanded", "true");
    lista.scrollTop = scelta ? dove : 0;
    if (scelta)
      lista.children[trovate.indexOf(scelta)].scrollIntoView({
        block: "nearest",
      });
  };

  lista.addEventListener("mousedown", (e) => e.preventDefault());
  campo.addEventListener("focus", async () => {
    await carica();
  });
  campo.addEventListener("input", (e) => {
    if (e.isTrusted) mostra();
    controlla();
  });
  campo.addEventListener("click", mostra);
  // Basta l'inizio del nome: se è uno solo lo completo.
  campo.addEventListener("blur", () => {
    const q = semplice(campo.value);
    if (q.length < 2 || nazioni.some((n) => semplice(n.nome) === q)) return;
    const trovate = nazioni.filter(
      (n) => semplice(n.nome).startsWith(q) && libera(n),
    );
    if (trovate.length === 1) scegli(trovate[0]);
  });
  campo.addEventListener("keydown", (e) => {
    const voci = [...lista.querySelectorAll('[role="option"]')];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!voci.length) return;
      const passo = e.key === "ArrowDown" ? 1 : -1;
      attiva =
        attiva < 0 && passo < 0
          ? voci.length - 1
          : (attiva + passo + voci.length) % voci.length;
      voci.forEach((v, i) =>
        v.setAttribute("aria-selected", String(i === attiva)),
      );
      voci[attiva].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && voci.length) {
      // Nome già completo: Invio salva come al solito.
      const completo = nazioni.some(
        (n) => semplice(n.nome) === semplice(campo.value),
      );
      if (attiva < 0 && completo) return;
      e.preventDefault();
      (voci[attiva] || voci[0]).dispatchEvent(new MouseEvent("mousedown"));
    }
  });
  $("#b-salva").addEventListener("click", controlla);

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
    const n = nazioni.find((x) => x.codice === codice);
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
    const n = nazioni.find((x) => semplice(x.nome) === semplice(campo.value));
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
