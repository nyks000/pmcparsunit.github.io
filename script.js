/* ==========================================================================
   HELİN'E · 12 EKİM 2026 16:58'DEN BUGÜNE
   Anı & Şiir Defteri Etkileşimleri (Mevcut localStorage verilerine dokunmaz)
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. SICAK MUM IŞIĞI ZERRELERİ CANVAS (KAR DEĞİL, YUKARI SÜZÜLEN IŞIK TOZU)
     ------------------------------------------------------------------------ */
  const emberCanvas = document.getElementById('ember-canvas');
  const emberCtx = emberCanvas ? emberCanvas.getContext('2d') : null;

  const motes = [];
  const blooms = [];
  let vpW = window.innerWidth;
  let vpH = window.innerHeight;

  function resizeCanvas() {
    if (!emberCanvas || !emberCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    vpW = window.innerWidth;
    vpH = window.innerHeight;
    emberCanvas.width = Math.floor(vpW * dpr);
    emberCanvas.height = Math.floor(vpH * dpr);
    emberCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initMotes() {
    motes.length = 0;
    const count = vpW >= 768 ? 38 : 24;
    for (let i = 0; i < count; i += 1) {
      motes.push({
        x: Math.random() * vpW,
        y: Math.random() * vpH,
        r: Math.random() * 1.7 + 0.6,
        vy: -(Math.random() * 0.28 + 0.09),
        vx: (Math.random() - 0.5) * 0.18,
        alpha: Math.random() * 0.32 + 0.1,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function bloomWarmEmbers(count = 48) {
    if (!emberCtx) return;
    const palette = ['#f4d6a4', '#e2b679', '#eab2a0', '#fff4df'];
    const cx = vpW * 0.5;
    const cy = vpH * 0.52;

    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3.4 + 1.1;
      blooms.push({
        x: cx + (Math.random() - 0.5) * 90,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        r: Math.random() * 2.6 + 1.2,
        color: palette[i % palette.length],
        alpha: 0.95,
        decay: Math.random() * 0.014 + 0.01
      });
    }
  }

  function renderAmbient() {
    if (emberCtx && !document.hidden) {
      emberCtx.clearRect(0, 0, vpW, vpH);

      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        m.phase += 0.012;
        m.y += m.vy;
        m.x += m.vx + Math.sin(m.phase) * 0.15;

        if (m.y < -10) {
          m.y = vpH + 10;
          m.x = Math.random() * vpW;
        }
        if (m.x > vpW + 10) m.x = -10;
        if (m.x < -10) m.x = vpW + 10;

        const twinkle = m.alpha * (0.75 + 0.25 * Math.sin(m.phase * 1.7));
        emberCtx.beginPath();
        emberCtx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        emberCtx.fillStyle = `rgba(242, 211, 162, ${twinkle})`;
        emberCtx.fill();
      }

      for (let i = blooms.length - 1; i >= 0; i -= 1) {
        const b = blooms[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.035;
        b.vx *= 0.985;
        b.alpha -= b.decay;

        if (b.alpha <= 0) {
          blooms.splice(i, 1);
          continue;
        }

        emberCtx.save();
        emberCtx.globalAlpha = Math.max(0, b.alpha);
        emberCtx.beginPath();
        emberCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        emberCtx.fillStyle = b.color;
        emberCtx.fill();
        emberCtx.restore();
      }
    }
    requestAnimationFrame(renderAmbient);
  }

  resizeCanvas();
  initMotes();
  requestAnimationFrame(renderAmbient);
  window.addEventListener('resize', () => {
    resizeCanvas();
    initMotes();
  });

  /* ------------------------------------------------------------------------
     2. ARKA PLAN MÜZİĞİ: MÜSLÜM GÜRSES - NİLÜFER (MAKSİMUM OTOMATİK BAŞLATMA)
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById('bg-music');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicToggleLabel = document.getElementById('music-toggle-label');

  const TARGET_VOL = 0.55;
  let manuallyPaused = false;
  let unlockedAudible = false;
  let fadeInterval = null;

  const UNLOCK_EVENTS = [
    'click',
    'touchend',
    'pointerup',
    'touchstart',
    'pointerdown',
    'mousedown',
    'keydown',
    'scroll',
    'wheel'
  ];

  function isAudiblyPlaying() {
    return Boolean(bgMusic && !bgMusic.paused && !bgMusic.muted && bgMusic.volume > 0);
  }

  function updateMusicUI() {
    if (!bgMusic || !musicToggleBtn || !musicToggleLabel) return;
    const playing = isAudiblyPlaying();
    musicToggleBtn.classList.toggle('is-paused', !playing);
    musicToggleBtn.classList.toggle('is-waiting-gesture', !playing && !manuallyPaused);
    musicToggleBtn.setAttribute('aria-pressed', String(playing));

    if (playing) {
      musicToggleLabel.textContent = 'Müslüm Gürses · Nilüfer';
    } else if (manuallyPaused) {
      musicToggleLabel.textContent = 'Nilüfer’i Çal';
    } else {
      musicToggleLabel.textContent = 'Ses için ekrana dokun';
    }
  }

  function gentleFadeIn(target = TARGET_VOL) {
    if (!bgMusic) return;
    if (fadeInterval) clearInterval(fadeInterval);
    let current = Math.min(Math.max(bgMusic.volume || 0.12, 0.12), target);
    bgMusic.volume = current;
    fadeInterval = setInterval(() => {
      if (bgMusic.paused || bgMusic.muted) {
        clearInterval(fadeInterval);
        return;
      }
      current = Math.min(target, current + 0.05);
      bgMusic.volume = current;
      if (current >= target) {
        clearInterval(fadeInterval);
      }
    }, 80);
  }

  function detachUnlockListeners() {
    UNLOCK_EVENTS.forEach((evt) => {
      window.removeEventListener(evt, handleAnyInteraction, true);
    });
  }

  function attachUnlockListeners() {
    UNLOCK_EVENTS.forEach((evt) => {
      window.addEventListener(evt, handleAnyInteraction, { capture: true, passive: true });
    });
  }

  function tryAudibleAutoplay() {
    if (!bgMusic || manuallyPaused || unlockedAudible) return;

    bgMusic.muted = false;
    bgMusic.volume = 0.16;

    const promise = bgMusic.play();
    if (promise && typeof promise.then === 'function') {
      promise
        .then(() => {
          unlockedAudible = true;
          detachUnlockListeners();
          gentleFadeIn(TARGET_VOL);
          updateMusicUI();
        })
        .catch(() => {
          updateMusicUI();
        });
    }
  }

  function handleAnyInteraction(e) {
    if (manuallyPaused || unlockedAudible) return;
    if (musicToggleBtn && e && e.target && musicToggleBtn.contains(e.target)) return;
    tryAudibleAutoplay();
  }

  if (bgMusic) {
    bgMusic.addEventListener('play', updateMusicUI);
    bgMusic.addEventListener('pause', updateMusicUI);
    bgMusic.addEventListener('volumechange', updateMusicUI);

    // Sayfa açılır açılmaz ve ses verisi hazır olur olmaz doğrudan sesli başlatmayı dene
    attachUnlockListeners();
    tryAudibleAutoplay();

    bgMusic.addEventListener('canplay', () => {
      if (!unlockedAudible && !manuallyPaused) {
        tryAudibleAutoplay();
      }
    }, { once: true });

    window.addEventListener('pageshow', () => {
      if (!unlockedAudible && !manuallyPaused) {
        tryAudibleAutoplay();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !unlockedAudible && !manuallyPaused) {
        tryAudibleAutoplay();
      }
    });
  }

  if (musicToggleBtn && bgMusic) {
    musicToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isAudiblyPlaying()) {
        manuallyPaused = false;
        unlockedAudible = true;
        detachUnlockListeners();
        bgMusic.muted = false;
        bgMusic.volume = TARGET_VOL;
        bgMusic.play().then(updateMusicUI).catch(() => {
          unlockedAudible = false;
          updateMusicUI();
        });
      } else {
        manuallyPaused = true;
        if (fadeInterval) clearInterval(fadeInterval);
        bgMusic.pause();
        updateMusicUI();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. 12 EKİM 2026 · 16:58'DEN BERİ CANLI ZAMAN MÜHRÜ
     ------------------------------------------------------------------------ */
  const FIRST_MET_TS = new Date('2026-10-12T16:58:00+03:00').getTime();
  const sinceEls = {
    days: document.getElementById('since-days'),
    hours: document.getElementById('since-hours'),
    mins: document.getElementById('since-mins'),
    secs: document.getElementById('since-secs')
  };

  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, '0');
  }

  function updateSinceClock() {
    const diffSec = Math.max(0, Math.floor((Date.now() - FIRST_MET_TS) / 1000));
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;

    if (sinceEls.days) sinceEls.days.textContent = String(days);
    if (sinceEls.hours) sinceEls.hours.textContent = pad2(hours);
    if (sinceEls.mins) sinceEls.mins.textContent = pad2(mins);
    if (sinceEls.secs) sinceEls.secs.textContent = pad2(secs);
  }

  updateSinceClock();
  setInterval(updateSinceClock, 1000);

  /* ------------------------------------------------------------------------
     4. VESİKALIK KART ARKASI ÇEVİRME (DİNLENME HALİNDE SIFIR 3D = TAM NETLİK)
     ------------------------------------------------------------------------ */
  const vesikalikCard = document.getElementById('vesikalik-card');
  const vesikalikFront = document.getElementById('vesikalik-front');
  const vesikalikBack = document.getElementById('vesikalik-back');
  const flipVesikalikBtn = document.getElementById('flip-vesikalik-btn');

  let isVesikalikFlipped = false;
  let isVesikalikAnimating = false;

  function toggleVesikalikFlip() {
    if (!vesikalikCard || !vesikalikFront || !vesikalikBack || isVesikalikAnimating) return;
    isVesikalikAnimating = true;
    isVesikalikFlipped = !isVesikalikFlipped;

    vesikalikCard.setAttribute('aria-pressed', String(isVesikalikFlipped));
    if (flipVesikalikBtn) {
      flipVesikalikBtn.textContent = isVesikalikFlipped
        ? 'Fotoğrafın Ön Yüzüne Dön'
        : 'Fotoğrafın Arkasını Çevir';
    }

    // 1. Aşama: Kartı 90 derece kenara katla
    vesikalikCard.classList.add('is-turning-out');

    setTimeout(() => {
      // Yüzleri değiştir
      vesikalikFront.hidden = isVesikalikFlipped;
      vesikalikBack.hidden = !isVesikalikFlipped;

      // 2. Aşama: Karşı açıdan başlatıp tamamen düz (transform: none) konuma aç
      vesikalikCard.classList.remove('is-turning-out');
      vesikalikCard.classList.add('is-turning-in-start');
      void vesikalikCard.offsetWidth;

      vesikalikCard.classList.remove('is-turning-in-start');
      vesikalikCard.classList.add('is-turning-in-end');

      if (isVesikalikFlipped) {
        bloomWarmEmbers(30);
      }

      setTimeout(() => {
        // Dinlenme halinde hiçbir 3D sınıf/transform kalmasın -> %100 vektörel netlik
        vesikalikCard.classList.remove('is-turning-in-end');
        isVesikalikAnimating = false;
      }, 250);
    }, 190);
  }

  if (vesikalikCard) {
    vesikalikCard.addEventListener('click', toggleVesikalikFlip);
    vesikalikCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleVesikalikFlip();
      }
    });
  }

  if (flipVesikalikBtn) {
    flipVesikalikBtn.addEventListener('click', toggleVesikalikFlip);
  }

  /* ------------------------------------------------------------------------
     5. BÖLÜM 4: 6 SATIR ARASI NOTU (AÇILIR / KAPANIR)
     ------------------------------------------------------------------------ */
  const marginNotes = Array.from(document.querySelectorAll('.margin-note'));
  const toggleAllNotesBtn = document.getElementById('toggle-all-notes-btn');

  function syncToggleAllNotesLabel() {
    if (!toggleAllNotesBtn) return;
    const allOpen = marginNotes.every((n) => n.classList.contains('is-open'));
    toggleAllNotesBtn.textContent = allOpen ? 'Tümünü Kapat' : 'Tümünü Aç';
  }

  function setMarginNoteState(noteEl, open) {
    const trigger = noteEl.querySelector('.margin-note-trigger');
    const body = noteEl.querySelector('.margin-note-body');
    noteEl.classList.toggle('is-open', open);
    if (trigger) trigger.setAttribute('aria-expanded', String(open));
    if (body) body.hidden = !open;
  }

  marginNotes.forEach((noteEl) => {
    const trigger = noteEl.querySelector('.margin-note-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const willOpen = !noteEl.classList.contains('is-open');
      setMarginNoteState(noteEl, willOpen);
      syncToggleAllNotesLabel();
    });
  });

  if (toggleAllNotesBtn) {
    toggleAllNotesBtn.addEventListener('click', () => {
      const allOpen = marginNotes.every((n) => n.classList.contains('is-open'));
      marginNotes.forEach((noteEl) => setMarginNoteState(noteEl, !allOpen));
      syncToggleAllNotesLabel();
    });
  }

  /* ------------------------------------------------------------------------
     6. BÖLÜM 5: 5 SAYFALIK ŞİİR DEFTERİ (SEKME + OKLAR + DOKUNMATİK KAYDIRMA)
     ------------------------------------------------------------------------ */
  const POEMS = [
    {
      poet: 'Murathan Mungan · Nilüfer',
      title: '“Hatalarına Bir Nilüfer, Sevgisizliğine Bir Kalp Verdim”',
      verses:
        'Zamanın eli değdi bize<br />' +
        'Çoktan değişti her şey<br />' +
        'Aynı değiliz ikimiz de<br />' +
        'Zaaflarına bir gece,<br />' +
        'Hatalarına bir nilüfer,<br />' +
        'Sevgisizliğine bir kalp verdim…',
      footnote:
        'Arkada Müslüm Baba’nın sesiyle çalan bu dizeler gibi; bütün duvarlarına ve “ben aşkta yokum” deyişlerine tertemiz bir kalp verdim.'
    },
    {
      poet: 'Özdemir Asaf · Sen',
      title: '“Sen Bana Bakma”',
      verses:
        'Sen bana bakma,<br />' +
        'Ben senin baktığın yönde olurum.',
      footnote:
        'Seni hiçbir şeye zorlamadan, hiç darlamadan sevmenin edebiyattaki en kısa ve en net cümlesi.'
    },
    {
      poet: 'Turgut Uyar · Göğe Bakma Durağı',
      title: '“İkimiz Birden Sevinebiliriz”',
      verses:
        'İkimiz birden sevinebiliriz göğe bakalım<br />' +
        'Şu kaçamak ışıklardan şu şeker kamışlarından<br />' +
        'Bebe dişlerinden güneşlerden yaban otlarından<br />' +
        'Durmadan harcadığım bu gözlerimi al kurtar<br />' +
        'Şu aranıp duran korkak ellerimi tut<br />' +
        'Bu evleri atla bu evleri de bunları da<br />' +
        'Göğe bakalım',
      footnote:
        'Evden, kalabalıktan, derslerden ve içini sıkan her şeyden bunaldığın anlarda nefes alacağın sakin bir durak olsun diye.'
    },
    {
      poet: 'Nazım Hikmet · Seni Düşünmek',
      title: '“Seni Düşünmek Güzel Şey, Ümitli Şey”',
      verses:
        'Seni düşünmek güzel şey, ümitli şey,<br />' +
        'Dünyanın en güzel sesinden<br />' +
        'En güzel şarkıyı dinlemek gibi bir şey…<br />' +
        'Fakat artık ümit yetmiyor bana,<br />' +
        'Ben artık şarkı dinlemek değil,<br />' +
        'Şarkı söylemek istiyorum.',
      footnote:
        'Sen “bende umut yok” dediğinde bile, ikimizin yerine ümit etmeye yetecek kadar.'
    },
    {
      poet: 'Cemal Süreya & Sana Özel Son Sayfa',
      title: '“Onunla Daha Bir Değere Biniyor Soluk Almak”',
      verses:
        '“Senin bir havan var beni asıl saran o,<br />' +
        'Onunla daha bir değere biniyor soluk almak.”<br /><br />' +
        'Çizgiler çizsen de, yorulup içine kapansan da,<br />' +
        'Söylemeden sussan da gecenin bir yarısında,<br />' +
        'Fincandaki kalp de şahit, cüzdandaki yüzün de;<br />' +
        'Ben hep senin iyiliğinden, hep senin yanındayım.',
      footnote:
        'İlk dörtlük Cemal Süreya’dan, son dörtlük ise tüm kalbimle benden sana, Fırıldak Hanım.'
    }
  ];

  const poemStage = document.getElementById('poem-stage');
  const poemKicker = document.getElementById('poem-kicker');
  const poemTitle = document.getElementById('poem-title');
  const poemVerses = document.getElementById('poem-verses');
  const poemFootnote = document.getElementById('poem-footnote');
  const poemIndicator = document.getElementById('poem-page-indicator');
  const poemPrevBtn = document.getElementById('poem-prev-btn');
  const poemNextBtn = document.getElementById('poem-next-btn');
  const poemTabs = Array.from(document.querySelectorAll('.poem-tab'));

  let activePoemIdx = 0;
  let poemFadeTimer = null;

  function showPoem(index) {
    const nextIdx = (index + POEMS.length) % POEMS.length;
    if (nextIdx === activePoemIdx && poemKicker && poemKicker.textContent === POEMS[nextIdx].poet) {
      return;
    }
    activePoemIdx = nextIdx;
    const item = POEMS[activePoemIdx];

    poemTabs.forEach((tab, i) => {
      const isAct = i === activePoemIdx;
      tab.classList.toggle('is-active', isAct);
      tab.setAttribute('aria-selected', String(isAct));
    });

    if (poemIndicator) {
      poemIndicator.textContent = `${activePoemIdx + 1} / ${POEMS.length}`;
    }

    if (!poemStage) return;
    poemStage.classList.add('is-fading');
    if (poemFadeTimer) clearTimeout(poemFadeTimer);

    poemFadeTimer = setTimeout(() => {
      if (poemKicker) poemKicker.textContent = item.poet;
      if (poemTitle) poemTitle.textContent = item.title;
      if (poemVerses) poemVerses.innerHTML = item.verses;
      if (poemFootnote) poemFootnote.textContent = item.footnote;
      poemStage.classList.remove('is-fading');
    }, 170);
  }

  poemTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.getAttribute('data-poem') || '0');
      showPoem(idx);
    });
  });

  if (poemPrevBtn) {
    poemPrevBtn.addEventListener('click', () => showPoem(activePoemIdx - 1));
  }
  if (poemNextBtn) {
    poemNextBtn.addEventListener('click', () => showPoem(activePoemIdx + 1));
  }

  if (poemStage) {
    let touchStartX = 0;
    let touchStartY = 0;

    poemStage.addEventListener('touchstart', (e) => {
      if (!e.touches || e.touches.length === 0) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    poemStage.addEventListener('touchend', (e) => {
      if (!e.changedTouches || e.changedTouches.length === 0) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) showPoem(activePoemIdx + 1);
        else showPoem(activePoemIdx - 1);
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     7. KAPANIŞ MEKTUBU SESSİZ TEBESSÜM BUTONU
     ------------------------------------------------------------------------ */
  const gentleAckBtn = document.getElementById('gentle-ack-btn');
  const gentleAckReply = document.getElementById('gentle-ack-reply');

  if (gentleAckBtn && gentleAckReply) {
    gentleAckBtn.addEventListener('click', () => {
      gentleAckReply.hidden = false;
      gentleAckBtn.textContent = 'İyi ki varsın gülüm ✦';
      bloomWarmEmbers(65);
    });
  }

  /* ------------------------------------------------------------------------
     8. FOTOĞRAF TAM EKRAN LIGHTBOX
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('photo-lightbox');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const zoomTriggers = document.querySelectorAll('[data-lightbox-src]');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Fotoğraf önizleme';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    if (lightboxImg) lightboxImg.src = '';
  }

  zoomTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-lightbox-src');
      const caption = btn.getAttribute('data-lightbox-caption') || '';
      if (src) openLightbox(src, caption);
    });
  });

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
