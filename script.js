(function () {
  'use strict';

  var KITS = {
    '2': {
      id: '2',
      name: 'Resina Extreme — Kit 2 Frascos (1 L)',
      badge: '2 unidades • 1 L',
      title: 'Compre 1 e leve 2 • 1 L',
      shortLabel: 'Leve 2',
      whole: '109',
      cents: ',99',
      priceText: 'R$ 109,99',
      unitHtml: 'Sai por <strong>R$ 55,00</strong> por frasco • rende <strong>16 a 20 aplicações</strong> (só +R$ 10 que 1 unid.)',
      buySub: 'R$ 109,99 (R$ 55,00/frasco • 16 a 20 aplicações)',
      ctaText: 'Consultar meu CEP — 2 por R$ 109,99',
      value: 109.99,
      url: 'https://entrega.logzz.com.br/pay/meml2wwxl/2-por-10999'
    },
    '3': {
      id: '3',
      name: 'Resina Extreme — Kit 3 Frascos (1,5 L)',
      badge: '3 unidades • 1,5 L',
      title: 'Compre 2 e leve 3 • 1,5 L',
      shortLabel: 'Leve 3',
      whole: '129',
      cents: ',99',
      priceText: 'R$ 129,99',
      unitHtml: 'Sai por <strong>R$ 43,33</strong> por frasco • rende <strong>24 a 30 aplicações</strong>',
      buySub: 'R$ 129,99 (R$ 43,33/frasco • 24 a 30 aplicações)',
      ctaText: 'Consultar meu CEP — 3 por R$ 129,99',
      value: 129.99,
      url: 'https://entrega.logzz.com.br/pay/meml2wwxl/3-resinas'
    },
    '1': {
      id: '1',
      name: 'Resina Extreme — 1 Frasco (500 ml)',
      badge: '1 unidade • 500 ml',
      title: '1 unidade • Frasco de 500 ml',
      shortLabel: '1 unid.',
      whole: '99',
      cents: ',99',
      priceText: 'R$ 99,99',
      unitHtml: 'Opção para testar 1 frasco de 500 ml • rende <strong>8 a 10 aplicações</strong>',
      buySub: 'R$ 99,99 (1 frasco de 500 ml • 8 a 10 aplicações)',
      ctaText: 'Consultar meu CEP — 1 por R$ 99,99',
      value: 99.99,
      url: 'https://entrega.logzz.com.br/pay/meml2wwxl/1-por-9999-entrega-garantida'
    }
  };

  var selectedKit = KITS['2'];

  var PIXEL_CONFIG = {
    contentName: 'Resina Extreme 500ml',
    contentCategory: 'Automotivo',
    checkoutPlatform: 'logzz',
    value: selectedKit.value,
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
    var sec = el.closest('header, aside, section, footer, .mobile-bar');
    if (!sec) return 'pagina';
    if (sec.id) return sec.id;
    if (sec.classList.contains('buy-box')) return 'buy_box';
    if (sec.tagName === 'HEADER') return 'header';
    if (sec.tagName === 'FOOTER') return 'footer';
    if (sec.classList.contains('mobile-bar')) return 'barra_mobile';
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

  function pauseAllVideos(exceptVideo) {
    document.querySelectorAll('video').forEach(function (v) {
      if (v !== exceptVideo) {
        try { v.pause(); } catch (_) {}
      }
    });
  }

  // Swipeable main gallery carousel (finger swipe, mouse drag, arrows, dots & thumbnails)
  var track = document.getElementById('galleryTrack');
  var slides = track ? Array.prototype.slice.call(track.querySelectorAll('.stage-slide')) : [];
  var thumbBtns = Array.prototype.slice.call(document.querySelectorAll('.thumb-btn'));
  var dotBtns = Array.prototype.slice.call(document.querySelectorAll('.stage-dot'));
  var prevBtn = document.getElementById('galleryPrev');
  var nextBtn = document.getElementById('galleryNext');
  var counter = document.getElementById('galleryCounter');
  var currentIndex = 0;
  var scrollTimer = null;

  function setActiveSlide(idx) {
    var total = slides.length;
    if (!total) return;
    currentIndex = ((idx % total) + total) % total;

    thumbBtns.forEach(function (b, i) {
      b.classList.toggle('is-active', i === currentIndex);
    });
    dotBtns.forEach(function (d, i) {
      d.classList.toggle('is-active', i === currentIndex);
    });
    if (counter) {
      counter.textContent = (currentIndex + 1) + ' / ' + total;
    }

    // Pause gallery videos when sliding away from them
    slides.forEach(function (sl, i) {
      if (i !== currentIndex) {
        var vid = sl.querySelector('video');
        if (vid) {
          try { vid.pause(); } catch (_) {}
        }
      }
    });
  }

  function goToSlide(idx) {
    if (!track || !slides.length) return;
    var total = slides.length;
    var target = ((idx % total) + total) % total;
    setActiveSlide(target);
    track.scrollTo({
      left: target * track.clientWidth,
      behavior: 'smooth'
    });
  }

  if (track && slides.length) {
    thumbBtns.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        goToSlide(idx);
      });
    });

    dotBtns.forEach(function (dot, idx) {
      dot.addEventListener('click', function () {
        goToSlide(idx);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToSlide(currentIndex - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToSlide(currentIndex + 1);
      });
    }

    track.addEventListener('scroll', function () {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        if (!track.clientWidth) return;
        var idx = Math.round(track.scrollLeft / track.clientWidth);
        if (idx >= 0 && idx < slides.length && idx !== currentIndex) {
          setActiveSlide(idx);
        }
      }, 60);
    }, { passive: true });

    // Optional mouse drag-to-scroll on desktop (ignores video element controls)
    var isDragging = false;
    var startX = 0;
    var startScrollLeft = 0;

    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.target.closest('video')) return;
      isDragging = true;
      startX = e.clientX;
      startScrollLeft = track.scrollLeft;
      track.style.scrollSnapType = 'none';
      track.style.scrollBehavior = 'auto';
    });

    window.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      var delta = e.clientX - startX;
      track.scrollLeft = startScrollLeft - delta;
    });

    function endDrag() {
      if (!isDragging) return;
      isDragging = false;
      track.style.scrollSnapType = '';
      track.style.scrollBehavior = '';
      if (track.clientWidth) {
        goToSlide(Math.round(track.scrollLeft / track.clientWidth));
      }
    }

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  }

  // Premium Interactive Video Theater (tabs + clickable chapters synced with timeupdate)
  var showcaseVideo = document.getElementById('showcaseVideo');
  var showcaseLabel = document.getElementById('showcaseLabel');
  var videoTabs = Array.prototype.slice.call(document.querySelectorAll('.video-tab'));
  var chaptersPanel = document.getElementById('chaptersPanel');
  var altVideoNote = document.getElementById('altVideoNote');
  var chapterRows = Array.prototype.slice.call(document.querySelectorAll('.chapter-row'));
  var activeInitialTab = document.querySelector('.video-tab.is-active');
  var usingChapters = activeInitialTab ? activeInitialTab.getAttribute('data-chapters') === 'true' : false;
  if (chaptersPanel) chaptersPanel.hidden = !usingChapters;
  if (altVideoNote) altVideoNote.hidden = usingChapters;

  videoTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var src = tab.getAttribute('data-src');
      var poster = tab.getAttribute('data-poster') || '';
      var label = tab.getAttribute('data-label') || '';
      usingChapters = tab.getAttribute('data-chapters') === 'true';

      videoTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      if (showcaseLabel) showcaseLabel.textContent = label;
      if (chaptersPanel) chaptersPanel.hidden = !usingChapters;
      if (altVideoNote) altVideoNote.hidden = usingChapters;

      if (showcaseVideo && src) {
        pauseAllVideos(showcaseVideo);
        var sourceEl = showcaseVideo.querySelector('source');
        if (sourceEl && sourceEl.getAttribute('src') !== src) {
          sourceEl.setAttribute('src', src);
          showcaseVideo.setAttribute('poster', poster);
          showcaseVideo.load();
          showcaseVideo.play().catch(function () {});
        }
      }
    });
  });

  var switchToDemoBtn = document.getElementById('switchToDemoBtn');
  if (switchToDemoBtn) {
    switchToDemoBtn.addEventListener('click', function () {
      var demoTab = document.querySelector('.video-tab[data-chapters="true"]');
      if (demoTab) demoTab.click();
    });
  }

  chapterRows.forEach(function (row) {
    row.addEventListener('click', function () {
      if (!showcaseVideo) return;
      var targetTime = parseFloat(row.getAttribute('data-time') || '0');
      chapterRows.forEach(function (r) { r.classList.toggle('is-active', r === row); });
      pauseAllVideos(showcaseVideo);
      if (showcaseVideo.readyState >= 1) {
        showcaseVideo.currentTime = targetTime;
        showcaseVideo.play().catch(function () {});
      } else {
        showcaseVideo.addEventListener('loadedmetadata', function onMeta() {
          showcaseVideo.currentTime = targetTime;
          showcaseVideo.play().catch(function () {});
        }, { once: true });
        showcaseVideo.load();
      }
    });
  });

  if (showcaseVideo && chapterRows.length) {
    var chapterTimes = chapterRows.map(function (r) {
      return parseFloat(r.getAttribute('data-time') || '0');
    });

    showcaseVideo.addEventListener('timeupdate', function () {
      if (!usingChapters) return;
      var t = showcaseVideo.currentTime;
      var activeIdx = 0;
      for (var i = 0; i < chapterTimes.length; i++) {
        if (t >= chapterTimes[i] - 0.15) activeIdx = i;
      }
      chapterRows.forEach(function (r, idx) {
        r.classList.toggle('is-active', idx === activeIdx);
      });
    });
  }

  // Secondary samples section horizontal carousel arrows (mobile)
  var photosTrack = document.getElementById('photosTrack');
  var photosPrev = document.getElementById('photosPrev');
  var photosNext = document.getElementById('photosNext');

  if (photosTrack) {
    if (photosPrev) {
      photosPrev.addEventListener('click', function () {
        photosTrack.scrollBy({
          left: -Math.round(photosTrack.clientWidth * 0.84),
          behavior: 'smooth'
        });
      });
    }
    if (photosNext) {
      photosNext.addEventListener('click', function () {
        photosTrack.scrollBy({
          left: Math.round(photosTrack.clientWidth * 0.84),
          behavior: 'smooth'
        });
      });
    }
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

  // Interactive Kit Selector (syncs PDP, Buy Box, Video Theater, Final CTA & Mobile Bar)
  var kitButtons = Array.prototype.slice.call(document.querySelectorAll('.kit-opt'));

  function applyKit(kitId) {
    var kit = KITS[kitId];
    if (!kit) return;
    selectedKit = kit;
    PIXEL_CONFIG.value = kit.value;

    kitButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-kit') === kitId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    var badge = document.getElementById('pdpUnitBadge');
    var pWhole = document.getElementById('pdpPriceWhole');
    var pCents = document.getElementById('pdpPriceCents');
    var pUnit = document.getElementById('pdpUnitPrice');
    var buyTitle = document.getElementById('buyBoxTitle');
    var buySub = document.getElementById('buyBoxSub');
    var thLabel = document.getElementById('theaterKitLabel');
    var thPrice = document.getElementById('theaterKitPrice');
    var fDesc = document.getElementById('finalCtaDesc');
    var mPrice = document.getElementById('mobileBarPrice');
    var mSub = document.getElementById('mobileBarSub');
    var buyCta = document.getElementById('buyBoxCta');
    var thCta = document.getElementById('theaterCta');
    var fCta = document.getElementById('finalCta');

    if (badge) badge.textContent = kit.badge;
    if (pWhole) pWhole.textContent = kit.whole;
    if (pCents) pCents.textContent = kit.cents;
    if (pUnit) pUnit.innerHTML = kit.unitHtml;
    if (buyTitle) buyTitle.textContent = kit.title;
    if (buySub) buySub.textContent = kit.buySub;
    if (thLabel) thLabel.textContent = kit.title;
    if (thPrice) thPrice.textContent = kit.priceText;
    if (fDesc) fDesc.textContent = 'Kit selecionado: ' + kit.title + ' — ' + kit.priceText + ' com entrega garantida. Consulte seu CEP e pague somente na entrega.';
    if (mPrice) mPrice.textContent = kit.priceText;
    if (mSub) mSub.textContent = kit.shortLabel + ' • Pague só na entrega';
    if (buyCta) buyCta.textContent = kit.ctaText;
    if (thCta) thCta.textContent = kit.ctaText;
    if (fCta) fCta.textContent = kit.ctaText;

    document.querySelectorAll('a[data-kit-link="true"]').forEach(function (a) {
      a.href = appendTracking(kit.url);
    });
  }

  kitButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyKit(btn.getAttribute('data-kit'));
    });
  });

  // Decorate all Logzz checkout links on initial page load with captured UTMs + fbclid
  document.querySelectorAll('a[href*="entrega.logzz.com.br"]').forEach(function (link) {
    link.href = appendTracking(link.href);
  });

  // Standard ViewContent event
  trackMeta('track', 'ViewContent', buildPayload(), makeEventId('vc'));

  // Checkout click tracking (Standard InitiateCheckout + Custom CliqueCheckout)
  document.querySelectorAll('a[href*="entrega.logzz.com.br"]').forEach(function (link) {
    link.addEventListener('click', function () {
      link.href = appendTracking(link.href);
      var explicitKitId = link.getAttribute('data-kit-id');
      var kit = (explicitKitId && KITS[explicitKitId]) ? KITS[explicitKitId] : selectedKit;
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

  // Custom event when user plays any product video (tracks src dynamically when tabs switch)
  var trackedVideos = {};
  document.querySelectorAll('video').forEach(function (video, idx) {
    video.addEventListener('play', function () {
      pauseAllVideos(video);
      var srcEl = video.querySelector('source');
      var srcName = srcEl ? srcEl.getAttribute('src') : 'video_' + (idx + 1);
      if (trackedVideos[srcName]) return;
      trackedVideos[srcName] = true;
      trackMeta('trackCustom', 'AssistiuVideo', {
        produto: PIXEL_CONFIG.contentName,
        video: srcName
      });
    });
  });
})();
