// Riordina la cartella Img: si esegue una volta, dalla cartella del progetto:  node riordina-img.js
const fs = require("fs");
const path = require("path");
const SPOSTA = [
  [
    "Img/Bici/Corsa/La Corsara .jpg",
    "Img/Bici/Corsa/La Corsara.jpg"
  ],
  [
    "Img/Bici/MTB/La Bianconera .jpg",
    "Img/Bici/MTB/La Bianconera.jpg"
  ],
  [
    "Img/Bici/MTB/La Pantera Nera .jpg",
    "Img/Bici/MTB/La Pantera Nera.jpg"
  ],
  [
    "Img/Autunno_Inverno.jpg",
    "Img/Copertine/Autunno_Inverno.jpg"
  ],
  [
    "Img/Estate.jpg",
    "Img/Copertine/Estate.jpg"
  ],
  [
    "Img/Primavera.jpg",
    "Img/Copertine/Primavera.jpg"
  ],
  [
    "Img/Icons/GitHub.png",
    "Img/Icons/Contatti/GitHub.png"
  ],
  [
    "Img/Icons/Gmail.png",
    "Img/Icons/Contatti/Gmail.png"
  ],
  [
    "Img/Icons/Telefono.png",
    "Img/Icons/Contatti/Telefono.png"
  ],
  [
    "Img/Icons/Whatsapp.png",
    "Img/Icons/Contatti/Whatsapp.png"
  ],
  [
    "Img/Icons/traguardo.png",
    "Img/Icons/Interfaccia/traguardo.png"
  ],
  [
    "Img/Icons/Statistiche.png",
    "Img/Icons/Menu/Statistiche.png"
  ],
  [
    "Img/Icons/bici.png",
    "Img/Icons/Menu/bici.png"
  ],
  [
    "Img/Icons/calendario.png",
    "Img/Icons/Menu/calendario.png"
  ],
  [
    "Img/Icons/classifica.svg",
    "Img/Icons/Menu/classifica.svg"
  ],
  [
    "Img/Icons/home.png",
    "Img/Icons/Menu/home.png"
  ],
  [
    "Img/Icons/informazioni.png",
    "Img/Icons/Menu/informazioni.png"
  ],
  [
    "Img/Icons/login.png",
    "Img/Icons/Menu/login.png"
  ],
  [
    "Img/Icons/qr_code.png",
    "Img/Icons/Menu/qr_code.png"
  ],
  [
    "Img/assets/stagioni.svg",
    "Img/Icons/Menu/stagioni.svg"
  ],
  [
    "Img/Icons/estate.png",
    "Img/Icons/Stagioni/estate.png"
  ],
  [
    "Img/Icons/inverno.png",
    "Img/Icons/Stagioni/inverno.png"
  ],
  [
    "Img/Icons/primavera.png",
    "Img/Icons/Stagioni/primavera.png"
  ],
  [
    "Img/AnimazioneBici.gif",
    "Img/Sito/AnimazioneBici.gif"
  ],
  [
    "Img/Bandiera FVG.jpg",
    "Img/Sito/Bandiera-FVG.jpg"
  ],
  [
    "Img/JN.jpg",
    "Img/Sito/JN.jpg"
  ],
  [
    "Img/Icons/Logo_chiaro.jpg",
    "Img/Sito/Logo-chiaro.jpg"
  ],
  [
    "Img/Icons/Logo Scuro.jpg",
    "Img/Sito/Logo-scuro.jpg"
  ],
  [
    "Img/Robot.jpg",
    "Img/Sito/Robot.jpg"
  ],
  [
    "Img/logo.jpg",
    "Img/Sito/logo.jpg"
  ],
  [
    "Img/Autunno_Inverno/2020-2021/1.jpg",
    "Img/Stagioni/Autunno_Inverno/2020-2021/1.jpg"
  ],
  [
    "Img/Autunno_Inverno/2021-2022/1.jpg",
    "Img/Stagioni/Autunno_Inverno/2021-2022/1.jpg"
  ],
  [
    "Img/Autunno_Inverno/2021-2022/2.jpg",
    "Img/Stagioni/Autunno_Inverno/2021-2022/2.jpg"
  ],
  [
    "Img/Autunno_Inverno/2022-2023/1.jpg",
    "Img/Stagioni/Autunno_Inverno/2022-2023/1.jpg"
  ],
  [
    "Img/Autunno_Inverno/2023-2024/1.jpg",
    "Img/Stagioni/Autunno_Inverno/2023-2024/1.jpg"
  ],
  [
    "Img/Autunno_Inverno/2023-2024/2.jpg",
    "Img/Stagioni/Autunno_Inverno/2023-2024/2.jpg"
  ],
  [
    "Img/Autunno_Inverno/2024-2025/1.jpg",
    "Img/Stagioni/Autunno_Inverno/2024-2025/1.jpg"
  ],
  [
    "Img/Autunno_Inverno/2024-2025/2.jpg",
    "Img/Stagioni/Autunno_Inverno/2024-2025/2.jpg"
  ],
  [
    "Img/Autunno_Inverno/2024-2025/3.jpg",
    "Img/Stagioni/Autunno_Inverno/2024-2025/3.jpg"
  ],
  [
    "Img/Autunno_Inverno/2025-2026/1.jpg",
    "Img/Stagioni/Autunno_Inverno/2025-2026/1.jpg"
  ],
  [
    "Img/Autunno_Inverno/2026-2027/1.jpg",
    "Img/Stagioni/Autunno_Inverno/2026-2027/1.jpg"
  ],
  [
    "Img/Estate/2020/1.jpg",
    "Img/Stagioni/Estate/2020/1.jpg"
  ],
  [
    "Img/Estate/2020/2.jpg",
    "Img/Stagioni/Estate/2020/2.jpg"
  ],
  [
    "Img/Estate/2021/1.jpg",
    "Img/Stagioni/Estate/2021/1.jpg"
  ],
  [
    "Img/Estate/2022/1.jpg",
    "Img/Stagioni/Estate/2022/1.jpg"
  ],
  [
    "Img/Estate/2022/2.jpg",
    "Img/Stagioni/Estate/2022/2.jpg"
  ],
  [
    "Img/Estate/2022/3.jpg",
    "Img/Stagioni/Estate/2022/3.jpg"
  ],
  [
    "Img/Estate/2023/1.jpg",
    "Img/Stagioni/Estate/2023/1.jpg"
  ],
  [
    "Img/Estate/2023/2.jpg",
    "Img/Stagioni/Estate/2023/2.jpg"
  ],
  [
    "Img/Estate/2023/3.jpg",
    "Img/Stagioni/Estate/2023/3.jpg"
  ],
  [
    "Img/Estate/2024/1.jpg",
    "Img/Stagioni/Estate/2024/1.jpg"
  ],
  [
    "Img/Estate/2024/2.jpg",
    "Img/Stagioni/Estate/2024/2.jpg"
  ],
  [
    "Img/Estate/2025/1.jpg",
    "Img/Stagioni/Estate/2025/1.jpg"
  ],
  [
    "Img/Estate/2026/1.jpg",
    "Img/Stagioni/Estate/2026/1.jpg"
  ],
  [
    "Img/Estate/2026/2.jpg",
    "Img/Stagioni/Estate/2026/2.jpg"
  ],
  [
    "Img/Primavera/2021/1.jpg",
    "Img/Stagioni/Primavera/2021/1.jpg"
  ],
  [
    "Img/Primavera/2022/1.jpg",
    "Img/Stagioni/Primavera/2022/1.jpg"
  ],
  [
    "Img/Primavera/2022/2.jpg",
    "Img/Stagioni/Primavera/2022/2.jpg"
  ],
  [
    "Img/Primavera/2023/1.jpg",
    "Img/Stagioni/Primavera/2023/1.jpg"
  ],
  [
    "Img/Primavera/2024/1.jpg",
    "Img/Stagioni/Primavera/2024/1.jpg"
  ],
  [
    "Img/Primavera/2024/2.jpg",
    "Img/Stagioni/Primavera/2024/2.jpg"
  ],
  [
    "Img/Primavera/2024/3.jpg",
    "Img/Stagioni/Primavera/2024/3.jpg"
  ],
  [
    "Img/Primavera/2025/1.jpg",
    "Img/Stagioni/Primavera/2025/1.jpg"
  ],
  [
    "Img/Primavera/2026/1.jpg",
    "Img/Stagioni/Primavera/2026/1.jpg"
  ],
  [
    "Img/Primavera/2026/2.jpg",
    "Img/Stagioni/Primavera/2026/2.jpg"
  ],
  [
    "Img/Primavera/2026/3.jpg",
    "Img/Stagioni/Primavera/2026/3.jpg"
  ]
];
const q = (p) => path.join(__dirname, p);
let fatti = 0;
const mancanti = [];
for (const [da, a] of SPOSTA) {
  if (fs.existsSync(q(a))) continue;
  if (!fs.existsSync(q(da))) { mancanti.push(da); continue; }
  fs.mkdirSync(path.dirname(q(a)), { recursive: true });
  fs.renameSync(q(da), q(a));
  fatti++;
}
// toglie le cartelle rimaste vuote
const pulisci = (d) => {
  for (const v of fs.readdirSync(d, { withFileTypes: true }))
    if (v.isDirectory()) pulisci(path.join(d, v.name));
  if (!fs.readdirSync(d).length) fs.rmdirSync(d);
};
if (fs.existsSync(q("Img"))) pulisci(q("Img"));
else console.log("Cartella Img non trovata: copiala qui accanto e riprova.");
console.log(`Spostati ${fatti} file.`);
if (mancanti.length) console.log("Non trovati:\n" + mancanti.join("\n"));
