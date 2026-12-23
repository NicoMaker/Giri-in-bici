// stato del server: puntino verde/rosso nella testata
let serverRaggiungibile = true;
let tentativiFalliti = 0;
let timerServer;
const controllaServer = async () => {
  clearTimeout(timerServer);
  let risponde = true;
  try {
    // qualunque risposta, anche un errore, vuol dire che il server è acceso
    await fetch(`/icona.svg?ping=${Date.now()}`, { cache: "no-store" });
  } catch {
    risponde = false;
  }
  tentativiFalliti = risponde ? 0 : tentativiFalliti + 1;
  // un solo tentativo a vuoto (es. server che si riavvia) non basta
  const ok = tentativiFalliti < 3;
  const pillola = $("#stato-server");
  pillola.dataset.stato = ok ? "ok" : "off";
  pillola.title = ok ? "Server connesso" : "Server non raggiungibile";
  $("#stato-server-testo").textContent = ok ? "Online" : "Offline";
  if (!ok && serverRaggiungibile)
    avvisa("Il server deve essere avviato.", true);
  if (ok && !serverRaggiungibile) avvisa("Server collegato.");
  serverRaggiungibile = ok;
  timerServer = setTimeout(controllaServer, risponde ? 10000 : 2000);
};
controllaServer();
