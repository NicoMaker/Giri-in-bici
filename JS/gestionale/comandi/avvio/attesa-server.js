// Aspetta che il server dati risponda, poi apre il browser.
const http = require("http");
const { openUrls } = require("./browser");

let opened = false;
function waitForDataPortAndOpen(
  dataUrl,
  urlsToOpen,
  attemptsLeft = 30,
  alPronto = () => {},
) {
  if (opened) return;

  const req = http.get(dataUrl, (res) => {
    res.resume();
    opened = true;
    alPronto();
    openUrls(urlsToOpen);
  });

  req.on("error", () => {
    if (attemptsLeft > 0) {
      setTimeout(
        () =>
          waitForDataPortAndOpen(
            dataUrl,
            urlsToOpen,
            attemptsLeft - 1,
            alPronto,
          ),
        500,
      );
    } else {
      opened = true;
      alPronto();
      openUrls(urlsToOpen);
    }
  });

  req.setTimeout(1000, () => req.destroy());
}

module.exports = { waitForDataPortAndOpen };
