// Avvio di npm start / npm run dev: mette insieme le parti di JS/gestionale/comandi/avvio/.
const {
  target,
  openBoth,
  rootDir,
  DATA_URL,
  WEB_PORT,
  INDEX_PAGE,
  WEB_URL,
  soloSito,
} = require("./avvio/configurazione");
const { avviaServerDati } = require("./avvio/server/dati");
const { creaServerWeb } = require("./avvio/server/web");
const { waitForDataPortAndOpen } = require("./avvio/attesa-server");
const { openUrls } = require("./avvio/browser");
const { mostraAvviso } = require("./avvio/avviso");
const { gestisciChiusura } = require("./avvio/chiusura");

const dataServer = soloSito ? null : avviaServerDati();

let webServer = null;

if (target === "gestionale") {
  console.log(`Solo gestionale su ${DATA_URL}`);
  waitForDataPortAndOpen(
    DATA_URL,
    openBoth
      ? [DATA_URL, `http://localhost:${WEB_PORT}/${INDEX_PAGE}`]
      : DATA_URL,
  );
} else {
  // Avvia il server statico per l'app web sulla porta 5500
  webServer = creaServerWeb(rootDir, INDEX_PAGE);

  webServer.on("error", (e) => {
    console.error(
      e.code === "EADDRINUSE"
        ? `\n❌ Porta ${WEB_PORT} già occupata: il sito è forse già avviato.\n`
        : `\n❌ Impossibile avviare il sito: ${e.message}\n`,
    );
    dataServer?.kill("SIGINT");
    process.exit(1);
  });

  webServer.listen(WEB_PORT, () => {
    if (!soloSito) console.log(`Server dati su ${DATA_URL}`);
    console.log(`App web su ${WEB_URL}`);
    const urls = openBoth ? [DATA_URL, WEB_URL] : WEB_URL;
    // Con il gestionale acceso il riquadro del sito esce per ultimo, in fondo.
    const pronto = () => mostraAvviso("Sito", WEB_PORT);
    if (soloSito) {
      pronto();
      openUrls(urls);
    } else waitForDataPortAndOpen(DATA_URL, urls, 30, pronto);
  });
}

gestisciChiusura(webServer, dataServer);
