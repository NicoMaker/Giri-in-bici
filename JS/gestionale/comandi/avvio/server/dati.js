// Avvia il server dati (con nodemon in modalità dev).
const { spawn } = require("child_process");
const { mode, rootDir, DATA_PORT } = require("../configurazione");

const avviaServerDati = () => {
  const serverCmd =
    mode === "dev"
      ? ["npx", ["nodemon", "JS/gestionale/server.js"]]
      : ["node", ["JS/gestionale/server.js"]];

  const dataServer = spawn(serverCmd[0], serverCmd[1], {
    cwd: rootDir,
    env: {
      ...process.env,
      PORT: String(DATA_PORT),
    },
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  return dataServer;
};

module.exports = { avviaServerDati };
