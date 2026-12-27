// Frecce e Invio nell'elenco delle nazioni.
const tastieraNazioni = (campo, lista, completo) => {
  campo.addEventListener("keydown", (e) => {
    const voci = [...lista.querySelectorAll('[role="option"]')];
    let attiva = voci.findIndex((v) => v.dataset.attiva);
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
      voci.forEach((v, i) => (v.dataset.attiva = i === attiva ? "1" : ""));
      voci[attiva].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && voci.length) {
      // Nome già completo: Invio salva come al solito.
      if (attiva < 0 && completo()) return;
      e.preventDefault();
      (voci[attiva] || voci[0]).dispatchEvent(new MouseEvent("mousedown"));
    }
  });
};
