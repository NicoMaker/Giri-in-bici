// Applica subito il tema (chiaro/scuro) salvato, prima che la pagina venga disegnata,
// così non c'è nessun lampo di colore sbagliato. Va caricato nell'<head>, senza defer.
try {
  var t = localStorage.getItem("giri-tema");
  if (t !== "dark" && t !== "light")
    t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.tema = t;
} catch (e) {}
