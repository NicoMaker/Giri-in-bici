// galleria.js — Riempie ogni <section data-galleria="Stagione/periodo"> con le sue foto.
// Senza foto (o se nessuna si carica) la sezione intera sparisce dalla pagina.

import { leggiFoto, creaFoto } from "./foto.js";

const riempi = async (sezione) => {
  const [stagione, periodo] = sezione.dataset.galleria.split("/");
  const foto = await leggiFoto(stagione, periodo);
  if (!foto.length) return sezione.remove();
  const galleria = Object.assign(document.createElement("div"), {
    className: "gallery",
  });
  foto.forEach((src) => {
    const link = creaFoto(src, stagione, periodo);
    link.querySelector("img").addEventListener("error", () => {
      link.remove();
      if (!galleria.children.length) sezione.remove();
    });
    galleria.append(link);
  });
  sezione.append(galleria);
};

document.querySelectorAll("[data-galleria]").forEach(riempi);
