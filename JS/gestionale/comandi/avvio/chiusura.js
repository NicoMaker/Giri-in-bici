// Spegne insieme i due server.
const gestisciChiusura = (webServer, dataServer) => {
  function shutdown() {
    if (webServer) webServer.close();
    dataServer?.kill("SIGINT");
    process.exit(0);
  }

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  dataServer?.on("exit", (code) => {
    if (webServer) webServer.close();
    process.exit(code ?? 0);
  });
};

module.exports = { gestisciChiusura };
