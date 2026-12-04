const MARGINE = 12;
const motoRidotto = window.matchMedia("(prefers-reduced-motion: reduce)");
const comportamento = () => (motoRidotto.matches ? "auto" : "smooth");

const STILE = `
.frecce-riquadro{max-height:min(70vh,640px);overflow:auto}
.frecce-riquadro thead{position:sticky;top:0;z-index:30}
.frecce-riquadro .frecce-riga-testa>th{position:sticky;top:0;z-index:30}
.frecce-testa{display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;gap:.55rem;margin:.35rem auto 0}
.frecce-testa button{display:inline-grid;place-items:center;flex:none;width:44px;height:44px;padding:0;font:700 1.15rem/1 sans-serif;color:#0f172a;background:#fff;border:0;border-radius:999px;box-shadow:0 3px 10px rgba(0,0,0,.28);cursor:pointer}
.frecce-testa button[data-d=sx]::before{content:"◀"}
.frecce-testa button[data-d=su]::before{content:"▲"}
.frecce-testa button[data-d=giu]::before{content:"▼"}
.frecce-testa button[data-d=dx]::before{content:"▶"}
.frecce-testa button:disabled{opacity:.4;cursor:default}
.frecce-riquadro thead th,.frecce-riquadro tr.frecce-riga-testa>th{background-color:var(--a1,#6d28d9);background-image:linear-gradient(120deg,var(--a1,#8b5cf6),var(--a2,#7c3aed));isolation:isolate}
main tr.riga-scelta>*{box-shadow:inset 0 3px 0 var(--a1,#0d9488),inset 0 -3px 0 var(--a1,#0d9488)}
main .cella-scelta{outline:2px solid var(--a1,#0d9488);outline-offset:-2px;background-image:linear-gradient(rgba(13,148,136,.22),rgba(13,148,136,.22))}
@media(max-width:640px){.frecce-testa button{width:40px;height:40px}.frecce-testa{gap:.45rem}}
@media print{.frecce-testa{display:none}.frecce-riquadro{max-height:none;overflow:visible}}
`;
