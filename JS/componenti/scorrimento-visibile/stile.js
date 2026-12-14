// stile.js — L'aspetto degli aiuti di scorrimento-visibile.js.

export const STILE = `
.sv-area{position:relative;min-width:0}
.sv-area:has(>.storico-tabella-wrapper){margin-bottom:2rem}
.sv-area>.storico-tabella-wrapper{margin-bottom:0}
.sv-barra{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem;box-sizing:border-box;width:100%;max-width:520px;margin:.6rem auto 0;padding:.45rem;color:var(--ink);background:var(--surface);border:2px solid var(--a1);border-radius:18px;box-shadow:0 8px 24px rgba(15,23,42,.18)}
.sv-centro{display:flex;flex:1;min-width:0;flex-direction:column;align-items:center;gap:.15rem;text-align:center;line-height:1.3;font-variant-numeric:tabular-nums}
.sv-titolo{max-width:100%;overflow:hidden;text-overflow:ellipsis;font-size:.82rem;white-space:nowrap}
.sv-resto{white-space:pre-line;font-size:.8rem;font-weight:700;color:var(--a1)}
.sv-binario{position:relative;width:100%;height:6px;margin-top:.15rem;overflow:hidden;background:var(--surface-3);border-radius:99px}
.sv-cursore{position:absolute;top:0;bottom:0;min-width:10px;background:linear-gradient(90deg,var(--a1),var(--a2));border-radius:99px}
.sv-passo{flex:none;width:40px;height:44px;padding:0;font:700 .9rem/1 sans-serif;color:#fff;background:linear-gradient(120deg,var(--a1),var(--a2));border:0;border-radius:14px;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.sv-salti{display:flex;flex:1 0 100%;flex-wrap:wrap;justify-content:center;gap:.35rem;padding-top:.1rem}
.sv-salto{flex:1 1 auto;min-width:84px;height:34px;padding:0 .6rem;font:700 .74rem/1 sans-serif;color:var(--a1);background:var(--surface-3);border:1px solid var(--a1);border-radius:10px;cursor:pointer;white-space:nowrap}
.sv-salto:disabled{opacity:.35;cursor:default}
.sv-salto[hidden]{display:none}
.sv-passo:disabled{opacity:.3;cursor:default}
.sv-passo[hidden],.grafico-tutti-mesi>.gs-barra{display:none}
.sv-area>.frecce-riquadro,.sv-area>.storico-tabella-wrapper{max-height:max(240px,min(640px,100vh - 220px))!important}
.sv-ombra{display:none!important}
.sv-ombra--sx,.sv-ombra--dx{top:var(--sv-su,0);bottom:var(--sv-sotto,0);width:44px}
.sv-ombra--sx{left:var(--sv-sx,0);background:linear-gradient(90deg,rgba(15,23,42,.22),transparent)}
.sv-ombra--dx{right:0;background:linear-gradient(270deg,rgba(15,23,42,.22),transparent)}
.sv-ombra--giu{left:0;right:0;bottom:var(--sv-giu,0);height:56px;background:linear-gradient(0deg,rgba(15,23,42,.22),transparent)}
.grafico-tutti-mesi{height:calc(var(--chart-h,460px) + 50px);min-height:calc(var(--chart-h,460px) + 50px)}
.sv-area>[hidden],.sv-barra[hidden]{display:none}
.sv-area>.table-wrap,.sv-area>.storico-tabella-wrapper,.gs-vista{scrollbar-width:thin;scrollbar-color:var(--a1) var(--surface-3)}
.sv-area table tbody td:first-child,.sv-area table thead th:first-child{box-shadow:inset -2px 0 0 var(--a1)}
.sv-area table thead tr:last-child th{box-shadow:inset 0 -2px 0 var(--a1)}
.sv-area table tfoot td,.sv-area table tfoot th{box-shadow:inset 0 2px 0 var(--a1)}
@media print{.sv-barra,.sv-ombra{display:none}.sv-area>.frecce-riquadro,.sv-area>.storico-tabella-wrapper{max-height:none!important}}
`;
