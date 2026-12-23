// Argomenti del comando npm, porte e indirizzi.
const path = require("path");

const args = process.argv.slice(2);
const mode = args[0] === "dev" ? "dev" : "start";
// target: "gestionale" | "index" | "giri"
const target = ["gestionale", "index", "giri"].includes(args[1])
  ? args[1]
  : "index";

// "npm run sito": solo il sito, senza pannello.
const soloSito = args[0] === "sito";
const forceSingle = args.includes("--single");
const forceBoth = args.includes("--both");

// Di default apre entrambi su "index" (sia in dev che in start),
// tranne se forzato con --single. Con --both apre sempre entrambi.
const openBoth =
  !soloSito && (forceBoth || (!forceSingle && target === "index"));

const rootDir = path.resolve(__dirname, "..", "..", "..", "..");

// Porta del server dati (gestionale / API)
const DATA_PORT = Number(process.env.PORT || 3000);
const DATA_URL = `http://localhost:${DATA_PORT}`;

// Porta del server statico per l'app web (index.html, giri.html, immagini, CSS, JS)
const WEB_PORT = Number(process.env.WEB_PORT || 5500);
const INDEX_PAGE = process.env.INDEX_FILE || "index.html";
const GIRI_PAGE = process.env.GIRI_FILE || "giri.html";

const WEB_URL =
  target === "giri"
    ? `http://localhost:${WEB_PORT}/${GIRI_PAGE}`
    : `http://localhost:${WEB_PORT}/${INDEX_PAGE}`;

module.exports = {
  soloSito,
  mode,
  target,
  openBoth,
  rootDir,
  DATA_PORT,
  DATA_URL,
  WEB_PORT,
  INDEX_PAGE,
  WEB_URL,
};
