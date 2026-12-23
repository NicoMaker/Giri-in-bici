// percorso-pagina.js — Ricava TUTTO dalla posizione del file .html, così nelle
// pagine non si scrivono più anni, periodi, stagione né il percorso del JSON.
//
//   Estate.html                      -> json/Estate/generale.json
//   Estate/2025.html                 -> json/Estate/Periodi/2025.json
//   Autunno_Inverno/2020-2021.html   -> json/Autunno_Inverno/Periodi/2020-2021.json
//   Statistiche/Anni/2024.html       -> json/Statistiche/anni/2024.json
//
// Nell'HTML non si scrive nulla: un elemento con data-testo="..." viene riempito
// qui sotto, e a un link con data-link="..." vengono aggiunti stagione/anno.
// Va importato per PRIMO da componenti/index.js: gli altri script leggono
// window.Pagina e trovano i testi già completi.

(() => {
  const STAGIONI = {
    primavera: ["Primavera", "Primavera"],
    estate: ["Estate", "Estate"],
    autunno_inverno: ["Autunno_Inverno", "Autunno - Inverno"],
  };

  // Vale anche con gli indirizzi "puliti" di Netlify (senza .html, in minuscolo)
  const leggi = (indirizzo) => {
    let p = new URL(indirizzo, window.location.href).pathname;
    try {
      p = decodeURIComponent(p);
    } catch {
      /* già leggibile */
    }
    p = p
      .toLowerCase()
      .replace(/\/+$/, "")
      .replace(/\.html$/, "");

    let m = p.match(/\/statistiche\/anni\/(\d{4})$/);
    if (m)
      return {
        tipo: "anno",
        anno: m[1],
        json: `json/Statistiche/anni/${m[1]}.json`,
      };

    m = p.match(
      /\/(primavera|estate|autunno_inverno)(?:\/(\d{4}(?:-\d{4})?))?$/,
    );
    if (!m) return null;
    const [stagione, nome] = STAGIONI[m[1]];
    const periodo = m[2] || "";
    return {
      tipo: periodo ? "periodo" : "stagione",
      stagione,
      nome,
      nomeUrl: encodeURIComponent(nome),
      periodo,
      json: periodo
        ? `json/${stagione}/Periodi/${periodo}.json`
        : `json/${stagione}/generale.json`,
    };
  };

  const titolo = (i) => {
    if (i.tipo === "anno") return `Giri in Bici | Statistiche ${i.anno}`;
    if (i.tipo === "periodo")
      return `Giri in Bici ${i.nome} ${i.periodo} | Percorsi e chilometri`;
    return `Giri in Bici ${i.nome} | Percorsi e chilometri`;
  };

  const TESTI = {
    titolo: (i) =>
      i.tipo === "anno"
        ? `Statistiche ${i.anno}`
        : `Giri in Bici ${i.nome} ${i.periodo || ""}`.trim(),
    mesi: (i) => `I mesi del ${i.anno}`,
    grafico: (i) => `Il ${i.anno} in grafico`,
    totali: (i) => `Totali del ${i.anno}`,
    confronto: (i) =>
      `Il podio dei mesi migliori di sempre, e i record mese per mese di ogni singolo anno, a partire da ${i.anno}.`,
    vedi: (i) => `Vedi la classifica del ${i.anno}`,
  };
  const LINK = {
    tappe: (i) =>
      `?vista=tappe&stagione=${i.nomeUrl}` +
      (i.periodo ? `&anno=${i.periodo}` : ""),
    periodi: (i) => `?vista=periodi&stagione=${i.nomeUrl}`,
    record: (i) => `?vista=record&anno=${i.anno}`,
  };
  const ICONE_STAGIONI = {
    Primavera: "/Img/Primavera.jpg",
    Estate: "/Img/Estate.jpg",
    Autunno_Inverno: "/Img/Autunno_Inverno.jpg",
  };

  // Completa titolo, testi e link di un documento (anche di una pagina scaricata)
  const compila = (doc, indirizzo) => {
    const info = leggi(indirizzo);
    if (!info || !doc.body) return info;
    doc.querySelectorAll("[data-testo]").forEach((el) => {
      el.textContent = TESTI[el.dataset.testo](info);
    });
    doc.querySelectorAll("a[data-link]").forEach((a) => {
      const base = a.getAttribute("href").split("?")[0];
      a.setAttribute("href", base + LINK[a.dataset.link](info));
    });
    const h1 = doc.querySelector('h1[data-testo="titolo"]');
    if (h1 && info.stagione)
      h1.classList.add(info.stagione.replace("_", "-"));
    doc.title = titolo(info);
    return info;
  };

  // Icona della scheda del browser. Per gli anni è il file <anno>.<estensione>
  // in Img/Statistiche/Anni (stesso ordine usato dal gestionale).
  const ESTENSIONI = ["jpg", "png", "jpeg", "webp", "gif"];
  const esiste = (src) =>
    new Promise((ok) => {
      const img = new Image();
      img.onload = () => ok(true);
      img.onerror = () => ok(false);
      img.src = src;
    });
  const impostaIcona = async (info) => {
    if (!info) return;
    let href = ICONE_STAGIONI[info.stagione];
    if (info.tipo === "anno")
      for (const est of ESTENSIONI) {
        const prova = `/Img/Statistiche/Anni/${info.anno}.${est}`;
        if (await esiste(prova)) {
          href = prova;
          break;
        }
      }
    if (!href) return;
    const link = Object.assign(document.createElement("link"), {
      rel: "icon",
      href,
    });
    document.head.append(link);
  };

  window.PercorsoPagina = { leggi, compila };
  window.Pagina = compila(document, window.location.href);
  impostaIcona(window.Pagina);
})();
