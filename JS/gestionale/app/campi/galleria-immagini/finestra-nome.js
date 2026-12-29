// Finestra per cambiare nome (al posto del prompt del browser).
// salva(nome) restituisce { ok, errore, ... }: se qualcosa non va l'errore resta nella finestra.
// La promessa dà l'esito riuscito, oppure null se si annulla o il nome non cambia.
const chiediNome = ({
  titolo,
  attuale,
  estensione = "",
  immagine,
  dove,
  salva,
}) =>
  new Promise((fine) => {
    let esito = null;
    const errore = el("p", { class: "err-dlg", role: "alert" });
    const campoNome = casella("text", attuale, {
      id: "fn-nome",
      spellcheck: "false",
      oninput: () => {
        errore.textContent = "";
        si.disabled = !campoNome.value.trim();
      },
    });
    const chiudi = () => d.close();
    const si = el(
      "button",
      { class: "btn primario", type: "submit" },
      conIcona("check", "Salva nome"),
    );
    const invia = async (e) => {
      e.preventDefault();
      const nome = campoNome.value.trim();
      if (!nome || nome === attuale) return chiudi();
      si.disabled = true;
      const r = await salva(nome);
      si.disabled = false;
      if (!r.ok) {
        errore.textContent = r.errore;
        campoNome.focus();
        return;
      }
      esito = r;
      chiudi();
    };
    const d = el(
      "dialog",
      { class: "finestra-nome", "aria-labelledby": "fn-titolo" },
      el(
        "div",
        { class: "dlg-testa" },
        el("span", { class: "dlg-icona" }, ico("edit")),
        el("h2", { id: "fn-titolo", text: titolo }),
        el(
          "button",
          {
            class: "btn",
            type: "button",
            "aria-label": "Chiudi",
            onclick: chiudi,
          },
          ico("close"),
        ),
      ),
      immagine
        ? el(
            "div",
            { class: "fn-anteprima" },
            el("img", { src: immagine, alt: "" }),
          )
        : null,
      dove ? el("code", { class: "fn-dove", text: dove }) : null,
      errore,
      el(
        "form",
        { onsubmit: invia },
        el("label", { class: "etichetta", for: "fn-nome", text: "Nuovo nome" }),
        el(
          "div",
          { class: "fn-campo" },
          campoNome,
          estensione
            ? el("span", { class: "fn-estensione", text: estensione })
            : null,
        ),
        el(
          "div",
          { class: "azioni" },
          si,
          el("button", {
            class: "btn",
            type: "button",
            text: "Annulla",
            onclick: chiudi,
          }),
        ),
      ),
    );
    d.addEventListener("click", (e) => {
      if (e.target === d) chiudi();
    });
    d.addEventListener("close", () => {
      const avviso = $("#notifica");
      if (d.contains(avviso)) document.body.append(avviso);
      d.remove();
      fine(esito);
    });
    document.body.append(d);
    d.showModal();
    campoNome.select();
  });
