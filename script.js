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

  // Swipeable main gallery carousel (finger swipe, mouse drag, arrows, dots & thumbnails)
  var track = document.getElementById('galleryTrack');
  var slides = track ? Array.prototype.slice.call(track.querySelectorAll('.stage-slide')) : [];
  var thumbBtns = Array.prototype.slice.call(document.querySelectorAll('.thumb-btn'));
  var dotBtns = Array.prototype.slice.call(document.querySelectorAll('.stage-dot'));
  var prevBtn = document.getElementById('galleryPrev');
  var nextBtn = document.getElementById('galleryNext');
  var mainVid = document.getElementById('mainProductVideo');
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
    if (mainVid && currentIndex !== 3) {
      try { mainVid.pause(); } catch (_) {}
    }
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

  // Secondary samples section horizontal carousel arrows (mobile/tablet)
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
