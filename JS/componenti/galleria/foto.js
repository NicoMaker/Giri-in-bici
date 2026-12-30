// foto.js — I blocchi HTML delle foto e il JSON che le elenca (json/<Stagione>/Foto/<periodo>.json).

const NOMI = { Autunno_Inverno: "Autunno - Inverno" };

export const leggiFoto = async (stagione, periodo) => {
  try {
    const r = await fetch(`/json/${stagione}/Foto/${periodo}.json`, {
      cache: "no-cache",
    });
    const elenco = r.ok ? await r.json() : [];
    // nel JSON c'è solo il nome del file: la cartella è quella di stagione e periodo
    return elenco.map((n) =>
      n.startsWith("/") ? n : `/Img/Stagioni/${stagione}/${periodo}/${n}`,
    );
  } catch {
    return [];
  }
};

export const creaFoto = (src, stagione, periodo) => {
  const nome = decodeURIComponent(src.split("/").pop()).replace(/\.[^.]+$/, "");
  const link = Object.assign(document.createElement("a"), {
    className: "shot",
    href: src,
    target: "_blank",
    rel: "noopener",
  });
  link.setAttribute("download", "");
  const img = Object.assign(document.createElement("img"), {
    className: "immagine",
    alt: `Foto ${NOMI[stagione] || stagione} ${periodo} numero ${nome}`,
    loading: "lazy",
    src,
  });
  link.append(img);
  return link;
};
