// Riquadro nel terminale: dice che il server è partito e su quale porta.
const mostraAvviso = (nome, porta) => {
  const righe = [
    `✅ ${nome} AVVIATO`,
    `🟢 Porta ${porta} attiva`,
    `🔗 http://localhost:${porta}`,
    `🕒 ${new Date().toLocaleTimeString("it-IT")}  ·  Ctrl+C per fermare`,
  ];
  const linea = "═".repeat(46);
  console.log(`\n\x1b[32m${linea}\n  ${righe.join("\n  ")}\n${linea}\x1b[0m\n`);
};

module.exports = { mostraAvviso };
