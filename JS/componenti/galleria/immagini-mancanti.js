// immagini-mancanti.js — In tutto il sito un'immagine che non c'è non lascia il riquadro rotto.

const nascondi = (img) => {
  const src = img.getAttribute("src") || "";
  if (!src.includes("Img/")) return;
  img.style.display = "none";
};

// quelle che falliscono da adesso in poi (anche create dagli script)
document.addEventListener(
  "error",
  (e) => e.target.tagName === "IMG" && nascondi(e.target),
  true,
);
// quelle già fallite prima che partisse questo file
[...document.images]
  .filter((i) => i.complete && !i.naturalWidth && !i.src.endsWith(".svg"))
  .forEach(nascondi);
