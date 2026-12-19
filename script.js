(function () {
  'use strict';

  var PIXEL_CONFIG = {
    contentName: 'Resina Extreme 500ml',
    contentCategory: 'Automotivo',
    checkoutPlatform: 'logzz',
    value: 99.99,
    currency: 'BRL'
  };

  function trackMeta(method, eventName, params) {
    if (typeof window.fbq === 'function') {
      window.fbq(method, eventName, params || {});
    }
  }

  function getSectionName(el) {
    var sec = el.closest('header, section, footer, .mobile-bar');
    if (!sec) return 'pagina';
    if (sec.id) return sec.id;
    if (sec.tagName === 'HEADER') return 'header';
    if (sec.tagName === 'FOOTER') return 'footer';
    if (sec.classList.contains('mobile-bar')) return 'barra_mobile';
    if (sec.classList.contains('hero')) return 'hero';
    return sec.className.split(' ')[0] || 'pagina';
  }

  function buildPayload() {
    return {
      content_name: PIXEL_CONFIG.contentName,
      content_category: PIXEL_CONFIG.contentCategory,
      content_type: 'product',
      value: PIXEL_CONFIG.value,
      currency: PIXEL_CONFIG.currency
    };
  }

  document.querySelectorAll('.faq-trigger').forEach(function (button) {
    button.addEventListener('click', function () {
      var item = button.closest('.faq-item');
      var isOpen = item.classList.contains('is-open');
      item.classList.toggle('is-open', !isOpen);
      button.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // Standard ViewContent event
  trackMeta('track', 'ViewContent', buildPayload());

  // Checkout click tracking (Standard InitiateCheckout + Custom CliqueCheckout)
  document.querySelectorAll('a[href*="entrega.logzz.com.br"]').forEach(function (link) {
    link.addEventListener('click', function () {
      trackMeta('track', 'InitiateCheckout', buildPayload());
      trackMeta('trackCustom', 'CliqueCheckout', {
        produto: PIXEL_CONFIG.contentName,
        plataforma_checkout: PIXEL_CONFIG.checkoutPlatform,
        texto_botao: (link.textContent || '').replace(/\s+/g, ' ').trim(),
        secao: getSectionName(link),
        url_destino: link.href,
        value: PIXEL_CONFIG.value,
        currency: PIXEL_CONFIG.currency
      });
    });
  });

  // Custom event when user plays product video
  document.querySelectorAll('video').forEach(function (video, idx) {
    var tracked = false;
    video.addEventListener('play', function () {
      if (tracked) return;
      tracked = true;
      var srcEl = video.querySelector('source');
      trackMeta('trackCustom', 'AssistiuVideo', {
        produto: PIXEL_CONFIG.contentName,
        video: srcEl ? srcEl.getAttribute('src') : 'video_' + (idx + 1)
      });
    });
  });
})();
