// In locale (npm, Go Live di VS Code) avvisa che il sito è avviato e su quale porta.
// Online (Netlify) non compare nulla.
const LOCALE =
  /^(localhost|127\.|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;

const mostra = () => {
  const porta = location.port || "80";
  const testo = `🟢 Sito avviato · porta ${porta} attiva`;
  console.log(
    `%c ${testo} %c ${location.origin}`,
    "background:#0ca678;color:#fff;font-weight:700;padding:4px;border-radius:4px",
    "color:#0ca678",
  );
  const riquadro = document.createElement("button");
  riquadro.type = "button";
  riquadro.className = "avviso-avvio notranslate";
  riquadro.textContent = `${testo}  ✕`;
  riquadro.title = "Chiudi";
  riquadro.style.cssText =
    "position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:9999;" +
    "padding:8px 16px;border:0;border-radius:999px;background:#12171d;color:#fff;" +
    "font:600 13px system-ui,sans-serif;white-space:nowrap;cursor:pointer;" +
    "box-shadow:0 4px 14px rgba(0,0,0,.35)";
  riquadro.addEventListener("click", () => riquadro.remove());
  document.body.append(riquadro);
};

if (LOCALE.test(location.hostname)) mostra();
