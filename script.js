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
  var usingChapters = true;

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
