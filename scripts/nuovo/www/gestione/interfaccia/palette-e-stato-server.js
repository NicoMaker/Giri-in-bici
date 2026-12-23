const apriPalette = () => {
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  $("#palette-q").value = "";
  attiva = 0;
  disegnaPalette();
  palette.showModal();
  $("#palette-q").focus();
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
    attiva = (attiva + (e.key === "ArrowDown" ? 1 : n - 1)) % n;
    disegnaPalette();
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

// stato del server: puntino verde/rosso nella testata
let serverRaggiungibile = true;
let tentativiFalliti = 0;
let timerServer;
const controllaServer = async () => {
  clearTimeout(timerServer);
  let risponde = true;
  try {
    // qualunque risposta, anche un errore, vuol dire che il server è acceso
    await fetch(`/icona.svg?ping=${Date.now()}`, { cache: "no-store" });
  } catch {
    risponde = false;
  }
  tentativiFalliti = risponde ? 0 : tentativiFalliti + 1;
  // un solo tentativo a vuoto (es. server che si riavvia) non basta
  const ok = tentativiFalliti < 3;
  const pillola = $("#stato-server");
  pillola.dataset.stato = ok ? "ok" : "off";
  pillola.title = ok ? "Server connesso" : "Server non raggiungibile";
  $("#stato-server-testo").textContent = ok ? "Online" : "Offline";
  if (!ok && serverRaggiungibile)
    avvisa("Il server deve essere avviato.", true);
  if (ok && !serverRaggiungibile) avvisa("Server collegato.");
  serverRaggiungibile = ok;
  timerServer = setTimeout(controllaServer, risponde ? 10000 : 2000);
};
controllaServer();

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
