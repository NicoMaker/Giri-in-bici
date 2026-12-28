// bandiere-nazioni.js — campo "Nazione" con ricerca mentre si scrive.
// Si può salvare solo una nazione presente in json/Bandiere/Codici-ISO.json.
const campoNazione = (() => {
  const campo = $("#b-nome");
  const lista = $("#b-nazioni");
  const semplice = (t) =>
    String(t || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  let nazioni = [];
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
  tastieraNazioni(campo, lista, () =>
    nazioni.some((n) => semplice(n.nome) === semplice(campo.value)),
  );
  $("#b-salva").addEventListener("click", controlla);

  // Quello che serve a codice ISO e immagini (codice-e-immagini.js).
  const trova = (chiave, valore) =>
    nazioni.find((n) => semplice(n[chiave]) === semplice(valore));
  return {
    campo,
    semplice,
    carica,
    controlla,
    mostra,
    scegli,
    avviso,
    libera,
    trova,
  };
})();
