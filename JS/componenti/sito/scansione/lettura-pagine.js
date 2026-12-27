// sezioni-e-link.js — Fase lenta: legge le pagine per trovare le SEZIONI e i COLLEGAMENTI.
//
// Scarica l'HTML di ogni pagina, ne ricava titolo, sezioni (con ancora) e link ad altre
// pagine del sito. Se trova un link a una pagina che il sito ancora non conosce
// (per esempio una pagina nuova collegata da una esistente) la aggiunge da sola.
// (diviso nei file: lettura-pagine.js, pagine.js)

import { FAMIGLIE, gruppoDaPercorso } from "../gruppi.js";

import { mScansione } from "./stato.js";

mScansione.MAX_PAGINE = 150;
mScansione.PARALLELE = 6;

// Tutti i modi in cui una pagina ne indica un'altra: <a> e onclick="location.href=..."
// Restituisce [{ href, el }]: l'elemento serve a sapere in quale sezione sta il link
mScansione.indirizziDa = (doc) => {
  const lista = [];
  doc
    .querySelectorAll("a[href]")
    .forEach((a) => lista.push({ href: a.getAttribute("href"), el: a }));
  doc.querySelectorAll("[onclick]").forEach((el) => {
    const m = /location\.href\s*=\s*['"]([^'"]+)['"]/.exec(
      el.getAttribute("onclick"),
    );
    if (m) lista.push({ href: m[1], el });
  });
  return lista;
};

// Quale sezione di quella pagina contiene l'elemento? (id della sezione o "")
mScansione.sezioneDi = (el, sezioni) => {
  const dentro = sezioni.find((s) => s.el.contains(el));
  return dentro ? dentro.id : "";
};

// Verso quale sezione punta un indirizzo? #ancora, oppure ?vista=...&modo=...
// (la Classifica ha una sezione per scheda); altrimenti nessuna in particolare.
mScansione.sezioneVerso = (href, pagina) => {
  let u;
  try {
    u = new URL(href, `${location.origin}${pagina.url}`);
  } catch (e) {
    return "";
  }
  const sezioni = pagina.sezioni || [];
  const ancora = decodeURIComponent(u.hash.slice(1));
  if (ancora && sezioni.some((x) => x.id === ancora)) return ancora;
  const vista = u.searchParams.get("vista");
  if (vista) {
    const modo = u.searchParams.get("modo") === "anni" ? "anni" : "";
    const trovate = sezioni.filter((x) => x.vista === vista);
    const giusta = trovate.find((x) => (x.modo || "") === modo) || trovate[0];
    if (giusta) return giusta.id;
  }
  return "";
};

mScansione.eUnaPagina = (percorso) => /\.html?$/i.test(percorso);

mScansione.padreDi = (percorso) => {
  const f = FAMIGLIE.find((x) =>
    percorso.toLowerCase().startsWith(x.cartella.toLowerCase()),
  );
  return f ? f.padre : "";
};

mScansione.categoriaDi = (percorso) => {
  const f = FAMIGLIE.find((x) =>
    percorso.toLowerCase().startsWith(x.cartella.toLowerCase()),
  );
  return f ? f.categoria : "";
};

mScansione.leggiPagina = async (pagina) => {
  try {
    const r = await fetch(pagina.url);
    if (!r.ok) return null;
    const doc = new DOMParser().parseFromString(await r.text(), "text/html");
    window.PercorsoPagina.compila(doc, pagina.url);
    return doc;
  } catch (e) {
    return null;
  }
};
