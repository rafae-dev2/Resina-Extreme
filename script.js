(function () {
  'use strict';

  var KITS = {
    '2': {
      id: '2',
      name: 'Resina Extreme — Kit 2 Frascos (1 L)',
      value: 109.99,
      url: 'https://entrega.logzz.com.br/pay/meml2wwxl/2-por-10999'
    },
    '3': {
      id: '3',
      name: 'Resina Extreme — Kit 3 Frascos (1,5 L)',
      value: 129.99,
      url: 'https://entrega.logzz.com.br/pay/meml2wwxl/3-resinas'
    },
    '1': {
      id: '1',
      name: 'Resina Extreme — 1 Frasco (500 ml)',
      value: 99.99,
      url: 'https://entrega.logzz.com.br/pay/meml2wwxl/1-por-9999-entrega-garantida'
    }
  };

  var PIXEL_CONFIG = {
    contentName: 'Resina Extreme 500ml',
    contentCategory: 'Automotivo',
    checkoutPlatform: 'logzz',
    value: KITS['2'].value,
    currency: 'BRL'
  };

  var TRACKING_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'src', 'sck'];

  function collectTrackingParams() {
    var collected = {};
    try {
      var saved = window.sessionStorage.getItem('re_utms');
      if (saved) collected = JSON.parse(saved) || {};
    } catch (_) {}

    try {
      var sp = new URLSearchParams(window.location.search);
      TRACKING_KEYS.forEach(function (k) {
        var val = sp.get(k);
        if (val) collected[k] = val;
      });
      if (!collected.src && collected.utm_content) {
        collected.src = collected.utm_content;
      }
      if (Object.keys(collected).length) {
        window.sessionStorage.setItem('re_utms', JSON.stringify(collected));
      }
    } catch (_) {}
    return collected;
  }

  var TRACKING_PARAMS = collectTrackingParams();

  function appendTracking(baseUrl) {
    var keys = Object.keys(TRACKING_PARAMS);
    if (!keys.length) return baseUrl;
    try {
      var u = new URL(baseUrl);
      keys.forEach(function (k) {
        if (TRACKING_PARAMS[k]) u.searchParams.set(k, TRACKING_PARAMS[k]);
      });
      return u.toString();
    } catch (_) {
      return baseUrl;
    }
  }

  function makeEventId(prefix) {
    return (prefix || 're') + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
  }

  function trackMeta(method, eventName, params, eventId) {
    if (typeof window.fbq === 'function') {
      if (eventId) {
        window.fbq(method, eventName, params || {}, { eventID: eventId });
      } else {
        window.fbq(method, eventName, params || {});
      }
    }
  }

  function getSectionName(el) {
    var sec = el.closest('header, section, footer, .mobile-bar');
    if (!sec) return 'pagina';
    if (sec.id) return sec.id;
    if (sec.tagName === 'HEADER') return 'header';
    if (sec.tagName === 'FOOTER') return 'footer';
    if (sec.classList.contains('mobile-bar')) return 'barra_mobile';
    return sec.className.split(' ')[0] || 'pagina';
  }

  // Video tabs & tap-to-play overlay inside #demonstracao (zero heavy download before interaction)
  var showcaseVideo = document.getElementById('showcaseVideo');
  var showcaseLabel = document.getElementById('showcaseLabel');
  var videoPlayBtn = document.getElementById('videoPlayBtn');
  var videoTabs = Array.prototype.slice.call(document.querySelectorAll('.video-tab'));

  function showPlayOverlay() {
    if (videoPlayBtn) videoPlayBtn.hidden = false;
  }

  function hidePlayOverlay() {
    if (videoPlayBtn) videoPlayBtn.hidden = true;
  }

  function activateVideoTab(tab) {
    if (!tab) return;
    var src = tab.getAttribute('data-src');
    var poster = tab.getAttribute('data-poster') || '';
    var label = tab.getAttribute('data-label') || '';

    videoTabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });

    if (showcaseLabel) showcaseLabel.textContent = label;

    if (showcaseVideo && src) {
      var sourceEl = showcaseVideo.querySelector('source');
      var changed = sourceEl && sourceEl.getAttribute('src') !== src;
      if (changed) {
        try { showcaseVideo.pause(); } catch (_) {}
        sourceEl.setAttribute('src', src);
        showcaseVideo.setAttribute('poster', poster);
        showcaseVideo.setAttribute('preload', 'none');
        showcaseVideo.load();
        showPlayOverlay();
      }
    }
  }

  videoTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activateVideoTab(tab);
    });
  });

  // Hide sticky mobile bar whenever the video is playing or its controls sit near the bottom edge
  var videoShell = document.getElementById('videoShell');

  function updateMobileBarVisibility() {
    if (!videoShell || !showcaseVideo) return;
    var isPlaying = !showcaseVideo.paused && !showcaseVideo.ended;
    var r = videoShell.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var controlsNearBottomBar = r.bottom > 110 && r.bottom <= vh + 28 && r.top < vh - 80;
    document.body.classList.toggle('hide-mobile-bar', isPlaying || controlsNearBottomBar);
  }

  window.addEventListener('scroll', updateMobileBarVisibility, { passive: true });
  window.addEventListener('resize', updateMobileBarVisibility, { passive: true });

  if (videoPlayBtn && showcaseVideo) {
    videoPlayBtn.addEventListener('click', function () {
      hidePlayOverlay();
      showcaseVideo.setAttribute('preload', 'auto');
      updateMobileBarVisibility();
      showcaseVideo.play().catch(function () {
        showPlayOverlay();
        updateMobileBarVisibility();
      });
    });

    showcaseVideo.addEventListener('play', function () {
      hidePlayOverlay();
      updateMobileBarVisibility();
    });
    showcaseVideo.addEventListener('pause', updateMobileBarVisibility);
    showcaseVideo.addEventListener('ended', function () {
      showPlayOverlay();
      updateMobileBarVisibility();
    });
  }

  updateMobileBarVisibility();

  // Hero photo/play trigger scrolls smoothly to #demonstracao (keeps Demonstração tab ready, no autoplay)
  var heroVideoTrigger = document.getElementById('heroVideoTrigger');
  if (heroVideoTrigger) {
    heroVideoTrigger.addEventListener('click', function (e) {
      var demoSection = document.getElementById('demonstracao');
      var demoTab = document.querySelector('.video-tab[data-src*="video-demo-mulher"]');
      if (demoSection) {
        e.preventDefault();
        demoSection.scrollIntoView({ behavior: 'smooth' });
        if (demoTab) activateVideoTab(demoTab);
      }
    });
  }

  // FAQ accordion
  document.querySelectorAll('.faq-trigger').forEach(function (button) {
    button.addEventListener('click', function () {
      var item = button.closest('.faq-item');
      var isOpen = item.classList.contains('is-open');
      item.classList.toggle('is-open', !isOpen);
      button.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // Decorate all Logzz checkout links on initial page load with captured UTMs + fbclid
  document.querySelectorAll('a[href*="entrega.logzz.com.br"]').forEach(function (link) {
    link.href = appendTracking(link.href);
  });

  // Standard ViewContent event (fires once on page load)
  trackMeta('track', 'ViewContent', {
    content_name: PIXEL_CONFIG.contentName,
    content_category: PIXEL_CONFIG.contentCategory,
    content_type: 'product',
    value: PIXEL_CONFIG.value,
    currency: PIXEL_CONFIG.currency
  }, makeEventId('vc'));

  // Checkout click tracking (Standard InitiateCheckout + Custom CliqueCheckout — single listener per link)
  document.querySelectorAll('a[href*="entrega.logzz.com.br"]').forEach(function (link) {
    link.addEventListener('click', function () {
      var explicitKitId = link.getAttribute('data-kit-id') || '2';
      var kit = KITS[explicitKitId] || KITS['2'];
      link.href = appendTracking(kit.url);
      var icEventId = makeEventId('ic');
      var payload = {
        content_name: kit.name,
        content_category: PIXEL_CONFIG.contentCategory,
        content_type: 'product',
        value: kit.value,
        currency: PIXEL_CONFIG.currency
      };
      trackMeta('track', 'InitiateCheckout', payload, icEventId);
      trackMeta('trackCustom', 'CliqueCheckout', {
        produto: kit.name,
        kit_qtd: kit.id,
        plataforma_checkout: PIXEL_CONFIG.checkoutPlatform,
        texto_botao: (link.textContent || '').replace(/\s+/g, ' ').trim(),
        secao: getSectionName(link),
        url_destino: link.href,
        utm_content: TRACKING_PARAMS.utm_content || '',
        utm_campaign: TRACKING_PARAMS.utm_campaign || '',
        value: kit.value,
        currency: PIXEL_CONFIG.currency
      }, icEventId);
    });
  });

  // Custom event when user starts playing a video (fires once per video src)
  var trackedVideos = {};
  if (showcaseVideo) {
    showcaseVideo.addEventListener('play', function () {
      var srcEl = showcaseVideo.querySelector('source');
      var srcName = srcEl ? srcEl.getAttribute('src') : 'video_demo';
      if (trackedVideos[srcName]) return;
      trackedVideos[srcName] = true;
      trackMeta('trackCustom', 'AssistiuVideo', {
        produto: PIXEL_CONFIG.contentName,
        video: srcName
      });
    });
  }
})();
