/* Meta Pixel — troque SEU_PIXEL_ID pelo ID numérico do Pixel (Gerenciador de Eventos) */
var PIXEL_ID = 'SEU_PIXEL_ID';

(function () {
  var ok = /^\d{6,}$/.test(PIXEL_ID);
  if (ok) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
  }
  // Wrapper seguro: funciona mesmo sem Pixel configurado (só registra no console)
  window.track = function (event, params) {
    if (ok && window.fbq) fbq('track', event, params || {});
    else if (window.console) console.info('[pixel desativado]', event, params || {});
  };
})();
