// avvio.js — continua vista-periodi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  CM.avviaVistaPeriodi = async () => {
    const ctx = {};
    mVistaPeriodi.avviaVistaPeriodiParte1(ctx);
    await mVistaPeriodi.avviaVistaPeriodiParte2(ctx);
  };
})(window.ClassificaMesi);
