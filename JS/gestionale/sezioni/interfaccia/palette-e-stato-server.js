const apriPalette = () => {
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  $("#palette-q").value = "";
  attiva = 0;
  paletteAperte.clear();
  paletteChiusi.clear();
  paletteAperte.add(sezioneAttuale);
  disegnaPalette();
  // parte dalla sezione in cui ci si trova
  const qui = vociPalette.findIndex(
    (v) => v.s === "Sezione" && v.z === sezioneAttuale,
  );
  segnaAttiva(Math.max(0, qui));
  palette.showModal();
  $("#palette-q").focus();
  $("#palette-lista")
    .querySelector(".attiva")
    ?.scrollIntoView({ block: "nearest" });
  // i giri si caricano alla prima apertura di una sezione: qui servono per la ricerca
  if (!giri.length) caricaTutto().then(disegnaPalette);
  if (!baDati) baCarica().then(disegnaPalette);
};
palette.addEventListener("click", (e) => {
  if (e.target === palette) palette.close();
});
$("#palette-q").addEventListener("input", () => {
  attiva = 0;
  disegnaPalette();
});
$("#palette-q").addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const n = vociPalette.length || 1;
    segnaAttiva((attiva + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
    $("#palette-lista")
      .querySelector(".attiva")
      ?.scrollIntoView({ block: "nearest" });
  } else if (
    (e.key === "ArrowRight" || e.key === "ArrowLeft") &&
    !e.target.value &&
    vociPalette[attiva]
  ) {
    // a campo vuoto: → apre la sezione, ← la chiude
    e.preventDefault();
    const { z } = vociPalette[attiva];
    const apri = e.key === "ArrowRight";
    if (!apri) {
      const riga = vociPalette.findIndex((v) => v.s === "Sezione" && v.z === z);
      segnaAttiva(Math.max(0, riga));
    }
    alternaPalette(paletteAperte, z, apri);
  } else if (e.key === "Enter") {
    e.preventDefault();
    eseguiPalette(attiva);
  }
});
$("#apri-palette")?.addEventListener("click", apriPalette);

// scorciatoie: Ctrl/Cmd+K palette · "/" cerca · "n" nuovo
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    palette.open ? palette.close() : apriPalette();
    return;
  }
  const scrive =
    /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) ||
    document.activeElement?.isContentEditable;
  if (
    scrive ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    document.querySelector("dialog[open]")
  )
    return;
  if (e.key === "/") {
    const campo = document.querySelector(
      '[data-sezione]:not([hidden]) input[type="search"]',
    );
    if (campo) {
      e.preventDefault();
      campo.focus();
    }
  } else if (e.key === "n") {
    const nuovo = document.querySelector(
      "[data-sezione]:not([hidden]) #nuovo-giro, [data-sezione]:not([hidden]) #nuova-bandiera, [data-sezione]:not([hidden]) #nuova-bici, [data-sezione]:not([hidden]) #nuovo-utente, [data-sezione]:not([hidden]) #nuovo-colore",
    );
    if (nuovo) {
      e.preventDefault();
      nuovo.click();
    }
  }
});

// al cambio sezione il focus passa al titolo (utile con tastiera e screen reader)
let primaVolta = true;
document.addEventListener("sezione", (e) => {
  if (primaVolta) return (primaVolta = false);
  const titolo = document.querySelector(
    `[data-sezione="${e.detail}"]:not([hidden]) h2`,
  );
  if (!titolo) return;
  titolo.tabIndex = -1;
  titolo.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// densità dell'elenco giri: comoda / compatta (si ricorda)
const impostaDensita = (compatta) => {
  $("#lista").classList.toggle("compatta", compatta);
  $("#densita").setAttribute("aria-pressed", String(compatta));
  $("#densita-testo").textContent = compatta
    ? "Vista comoda"
    : "Vista compatta";
  try {
    localStorage.setItem("giri-densita", compatta ? "compatta" : "comoda");
  } catch {}
};
$("#densita").addEventListener("click", () =>
  impostaDensita(!$("#lista").classList.contains("compatta")),
);
try {
  impostaDensita(localStorage.getItem("giri-densita") === "compatta");
} catch {}
