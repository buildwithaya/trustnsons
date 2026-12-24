/**
 * TRUST & SONS — MODERN WORKWEAR × STREETWEAR ARCHIVE
 * ATELIER SAMARINDA, KALIMANTAN TIMUR // EST. 2025
 * READY STOCK BATCH 01 SYSTEM & WEB AUDIO ENGINE
 */

document.addEventListener('DOMContentLoaded', () => {
  initClock();
  initThemeToggle();
  initAudioEngine();
  initCatalogFilters();
  initOrderModal();
  initLightbox();
  initBlueprintHotspots();
  initSmoothScroll();
  initMobileMenu();
  initCopyCoords();
});

/* ==========================================================================
   1. LIVE LOCAL CLOCK & DROP TICKER (SAMARINDA - WITA UTC+8)
   ========================================================================== */
function initClock() {
  const clockEl = document.getElementById('live-clock');
  const dayEl = document.getElementById('live-day');
  if (!clockEl && !dayEl) return;

  function update() {
    const now = new Date();
    const dayStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long'
    }).format(now);
    const timeStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    }).format(now);
    const dateStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(now);

    if (dayEl) dayEl.textContent = dayStr;
    if (clockEl) clockEl.textContent = `${timeStr} WIB · ${dateStr}`;
  }

  update();
  setInterval(update, 15000);
}

/* ==========================================================================
   2. THEME SWITCHER (NOIR DEFAULT / BLANC OPTIONAL)
   ========================================================================== */
function initThemeToggle() {
  const toggleBtns = document.querySelectorAll('.theme-toggle-trigger, #theme-toggle-btn');
  if (!toggleBtns.length) return;

  const currentTheme = localStorage.getItem('tns-theme') || 'noir';
  document.documentElement.setAttribute('data-theme', currentTheme);
  toggleBtns.forEach(btn => updateThemeButtonText(btn, currentTheme));

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const active = document.documentElement.getAttribute('data-theme');
      const next = active === 'noir' ? 'blanc' : 'noir';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('tns-theme', next);
      toggleBtns.forEach(b => updateThemeButtonText(b, next));
      showToast(`Mode warna diubah ke: ${next.toUpperCase()}`);
    });
  });
}

function updateThemeButtonText(btn, theme) {
  if (btn.id === 'theme-toggle-btn') {
    const icon = theme === 'noir' ? '●' : '○';
    const label = theme === 'noir' ? 'Mode Blanc' : 'Mode Noir';
    btn.innerHTML = `<span style="font-size:0.95rem; line-height:1;">${icon}</span><span class="dock-tooltip">${label}</span>`;
    return;
  }
  btn.innerHTML = theme === 'noir'
    ? `<span style="font-size:0.85rem">●</span> BLANC`
    : `<span style="font-size:0.85rem">○</span> NOIR`;
}

/* ==========================================================================
   3. ATELIER SOUNDSCAPE (WEB AUDIO SYNTHESIZER & TAPE AMBIENCE)
   ========================================================================== */
const TRACKS = [
  {
    title: "Satirología ( outro )",
    genre: "LO-FI TAPE",
    artist: "Trust & Sons Samarinda Atelier Soundscape // Live Synthesizer Engine",
    thumb: "assets/Heritage-5.jpeg",
    freqs: [110, 130.81, 164.81, 246.94], // A minor 9
    filterFreq: 320
  },
  {
    title: "Mahakam Monolith ( 002 )",
    genre: "HEAVY TWILL GROOVE",
    artist: "Trust & Sons Samarinda Concrete Shift // Sub-Bass Resonance",
    thumb: "assets/legalicy-2-denim.jpg",
    freqs: [73.42, 110, 146.83, 220], // D minor
    filterFreq: 240
  },
  {
    title: "Legacy in Every Thread ( 003 )",
    genre: "NIGHT SHIFT AMBIENCE",
    artist: "Trust & Sons Archival Tape // Needle & Chainstitch",
    thumb: "assets/hom.jpeg",
    freqs: [82.41, 123.47, 164.81, 196.00], // E minor 7
    filterFreq: 380
  }
];

let currentTrackIdx = 0;
let audioCtx = null;
let isPlaying = false;
let ambientNodes = [];
let ambientMasterGain = null;
let progressInterval = null;
let currentSeconds = 93;
const totalSeconds = 213;

function initAudioEngine() {
  const playBtn = document.getElementById('soundscape-play-btn');
  const nextBtn = document.getElementById('soundscape-next-btn');
  const heartBtn = document.getElementById('soundscape-heart-btn');
  const navSoundPill = document.getElementById('nav-sound-pill');
  const scrubProgress = document.getElementById('scrub-progress');
  const timeCurrent = document.getElementById('soundscape-time-current');
  const timeTotal = document.getElementById('soundscape-time-total');
  const volumeSlider = document.getElementById('volume-slider');

  if (!playBtn) return;

  function toggleAudio() {
    if (!audioCtx) {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
      } catch (e) {
        console.warn('Web Audio not supported');
        return;
      }
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    if (!isPlaying) {
      startAmbientAudio();
      isPlaying = true;
      playBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16"/>
          <rect x="14" y="4" width="4" height="16"/>
        </svg>
      `;
      if (navSoundPill) navSoundPill.innerHTML = `<span>●</span> SOUND: LIVE`;
      startTimeline();
      showToast(`Playing: ${TRACKS[currentTrackIdx].title}`);
    } else {
      stopAmbientAudio();
      isPlaying = false;
      playBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"/>
        </svg>
      `;
      if (navSoundPill) navSoundPill.innerHTML = `<span>○</span> SOUND: OFF`;
      stopTimeline();
    }
  }

  playBtn.addEventListener('click', toggleAudio);
  if (navSoundPill) navSoundPill.addEventListener('click', toggleAudio);

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentTrackIdx = (currentTrackIdx + 1) % TRACKS.length;
      updateTrackUI();
      currentSeconds = 0;
      if (scrubProgress) scrubProgress.style.width = '0%';
      if (timeCurrent) timeCurrent.textContent = formatTime(0);

      if (isPlaying) {
        stopAmbientAudio();
        startAmbientAudio();
      }
      showToast(`Now playing: ${TRACKS[currentTrackIdx].title}`);
    });
  }

  if (heartBtn) {
    heartBtn.addEventListener('click', () => {
      const isFav = heartBtn.textContent === '♥';
      heartBtn.textContent = isFav ? '♡' : '♥';
      heartBtn.style.color = isFav ? 'var(--text-primary)' : '#ff3b30';
      showToast(isFav ? 'Removed from Atelier favorites' : 'Saved to Atelier favorites ♥');
    });
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (ambientMasterGain) {
        ambientMasterGain.gain.setValueAtTime(val, audioCtx.currentTime);
      }
    });
  }

  function startTimeline() {
    progressInterval = setInterval(() => {
      currentSeconds = (currentSeconds + 1) % totalSeconds;
      const pct = (currentSeconds / totalSeconds) * 100;
      if (scrubProgress) scrubProgress.style.width = `${pct}%`;
      if (timeCurrent) timeCurrent.textContent = formatTime(currentSeconds);
    }, 1000);
  }

  function stopTimeline() {
    if (progressInterval) clearInterval(progressInterval);
  }

  const scrubBar = document.getElementById('scrub-bar');
  if (scrubBar) {
    scrubBar.addEventListener('click', (e) => {
      const rect = scrubBar.getBoundingClientRect();
      const clickPos = (e.clientX - rect.left) / rect.width;
      currentSeconds = Math.floor(clickPos * totalSeconds);
      if (scrubProgress) scrubProgress.style.width = `${clickPos * 100}%`;
      if (timeCurrent) timeCurrent.textContent = formatTime(currentSeconds);
    });
  }
}

function updateTrackUI() {
  const tr = TRACKS[currentTrackIdx];
  const titleEl = document.getElementById('soundscape-track-title');
  const artistEl = document.getElementById('soundscape-track-artist');
  const genreEl = document.getElementById('soundscape-genre-pill');
  const thumbEl = document.getElementById('soundscape-thumb-img');

  if (titleEl) titleEl.textContent = tr.title;
  if (artistEl) artistEl.textContent = tr.artist;
  if (genreEl) genreEl.textContent = tr.genre;
  if (thumbEl) thumbEl.src = tr.thumb;
}

function startAmbientAudio() {
  if (!audioCtx) return;

  const tr = TRACKS[currentTrackIdx];

  ambientMasterGain = audioCtx.createGain();
  ambientMasterGain.gain.setValueAtTime(0.22, audioCtx.currentTime);
  ambientMasterGain.connect(audioCtx.destination);

  tr.freqs.forEach(freq => {
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(tr.filterFreq, audioCtx.currentTime);

    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.setValueAtTime(0.12 + Math.random() * 0.08, audioCtx.currentTime);
    lfoGain.gain.setValueAtTime(1.5, audioCtx.currentTime);
    lfo.connect(osc.frequency);
    lfo.start();

    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ambientMasterGain);

    osc.start();
    ambientNodes.push(osc, lfo);
  });

  const bufferSize = audioCtx.sampleRate * 2;
  const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = (Math.random() * 2 - 1) * 0.015;
  }

  const whiteNoise = audioCtx.createBufferSource();
  whiteNoise.buffer = noiseBuffer;
  whiteNoise.loop = true;

  const noiseFilter = audioCtx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.setValueAtTime(900, audioCtx.currentTime);
  noiseFilter.Q.setValueAtTime(1.2, audioCtx.currentTime);

  const noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.15, audioCtx.currentTime);

  whiteNoise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(ambientMasterGain);

  whiteNoise.start();
  ambientNodes.push(whiteNoise);
}

function stopAmbientAudio() {
  ambientNodes.forEach(node => {
    try {
      node.stop();
      node.disconnect();
    } catch (e) {}
  });
  ambientNodes = [];
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

/* ==========================================================================
   4. CATALOG FILTERING
   ========================================================================== */
function initCatalogFilters() {
  const filterBtns = document.querySelectorAll('[data-filter]');
  const cards = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 10);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(12px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });
}

/* ==========================================================================
   5. INTERACTIVE ORDER DRAWER & INSTAGRAM DM CHECKOUT (USES products.js)
   ========================================================================== */
const PRODUCTS_DATA = window.TNS_PRODUCTS || {};

let currentOrder = {
  productId: 'legalicy',
  color: 'Washed Denim Blue',
  size: 'L',
  delivery: 'samarinda',
  qty: 1
};

function initOrderModal() {
  const modal = document.getElementById('order-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const triggerBtns = document.querySelectorAll('[data-order-trigger]');
  const confirmWABtn = document.getElementById('confirm-wa-order') || document.getElementById('confirm-ig-order');

  if (!modal) return;

  triggerBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      let pId = btn.getAttribute('data-product-id') || 'legalicy';
      // Normalize any legacy IDs to the 3 batches
      if (pId.startsWith('essence')) pId = 'essence';
      else if (pId.startsWith('heritage') || pId.startsWith('pinstripe')) pId = 'heritage';
      else if (pId.startsWith('legalicy') || pId.startsWith('utility')) pId = 'legalicy';
      openOrderModal(pId);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
  });

  const sizeBtns = modal.querySelectorAll('.size-btn');
  sizeBtns.forEach(sBtn => {
    sBtn.addEventListener('click', () => {
      sizeBtns.forEach(b => b.classList.remove('active'));
      sBtn.classList.add('active');
      currentOrder.size = sBtn.getAttribute('data-size');
      updateSizeDimensions(currentOrder.size);
    });
  });

  // Delivery method selectors (Samarinda local vs Nationwide)
  const delSMDBtn = document.getElementById('delivery-opt-smd');
  const delNasBtn = document.getElementById('delivery-opt-nasional');
  if (delSMDBtn && delNasBtn) {
    delSMDBtn.addEventListener('click', () => {
      delSMDBtn.classList.add('active');
      delNasBtn.classList.remove('active');
      currentOrder.delivery = 'samarinda';
    });
    delNasBtn.addEventListener('click', () => {
      delNasBtn.classList.add('active');
      delSMDBtn.classList.remove('active');
      currentOrder.delivery = 'nasional';
    });
  }

  if (confirmWABtn) {
    confirmWABtn.addEventListener('click', () => {
      const proceedWA = () => {
        const prod = PRODUCTS_DATA[currentOrder.productId] || PRODUCTS_DATA['legalicy'];
        const buyerName = document.getElementById('order-name').value.trim() || (window.TNSAuth && window.TNSAuth.getUser() ? window.TNSAuth.getUser().name : 'Pelanggan');
        const city = document.getElementById('order-city').value.trim() || (currentOrder.delivery === 'samarinda' ? 'Samarinda' : 'Seluruh Indonesia');
        const notes = document.getElementById('order-notes').value.trim() || '-';
        const deliveryText = currentOrder.delivery === 'samarinda'
          ? 'Lokal Samarinda (Instant Kurir GoSend / Grab / Ambil di Atelier)'
          : 'Ekspedisi Nasional (J&T, JNE, SiCepat ke Seluruh Indonesia)';

        const messageText = 
`Halo Trust & Sons, saya mau order via WhatsApp:

*JENIS:* ${prod.type || 'WORKSHIRT'}
*EDISI:* ${prod.edition || ''} — ${prod.name}
*CODE:* ${prod.code}
*WARNA:* ${currentOrder.color}
*SIZE:* ${currentOrder.size}
*HARGA:* ${prod.price}
*STATUS:* ${prod.readyStock === false ? 'SOLD OUT' : 'READY STOCK'} (Atelier Samarinda)

*Nama Pemesan:* ${buyerName}
*Metode Pengiriman:* ${deliveryText}
*Kota / Alamat Tujuan:* ${city}
*Catatan:* ${notes}

Mohon konfirmasi ketersediaan stok & petunjuk transfer ya min. Terima kasih!`;

        const waUrl = `https://wa.me/6285787666577?text=${encodeURIComponent(messageText)}`;
        showToast('Membuka WhatsApp Trust & Sons (+62 857-8766-6577)...');

        setTimeout(() => {
          window.open(waUrl, '_blank');
          modal.classList.remove('active');
        }, 400);
      };

      if (window.TNSAuth) {
        window.TNSAuth.requireAuth(proceedWA);
      } else {
        proceedWA();
      }
    });
  }
}

function openOrderModal(productId) {
  const modal = document.getElementById('order-modal');
  if (!modal) return;

  // Normalize ID
  let normalizedId = productId;
  if (!PRODUCTS_DATA[normalizedId]) {
    if (normalizedId.includes('essence')) normalizedId = 'essence';
    else if (normalizedId.includes('heritage') || normalizedId.includes('pinstripe')) normalizedId = 'heritage';
    else normalizedId = 'legalicy';
  }

  currentOrder.productId = normalizedId;
  const prod = PRODUCTS_DATA[normalizedId] || PRODUCTS_DATA['legalicy'];

  currentOrder.color = prod.defaultColor || prod.colors[0].name;

  const titleEl = document.getElementById('modal-product-title');
  const codeEl = document.getElementById('modal-product-code');
  const priceEl = document.getElementById('modal-product-price');
  const descEl = document.getElementById('modal-product-desc');
  const imgEl = document.getElementById('modal-product-img');

  if (titleEl) titleEl.textContent = prod.name;
  if (codeEl) codeEl.textContent = `CODE: ${prod.code}`;
  if (priceEl) priceEl.textContent = prod.price;
  if (descEl) descEl.textContent = prod.desc;
  if (imgEl) imgEl.src = prod.img;

  // Render Colorway Selector
  const colorSelector = document.getElementById('modal-color-selector');
  const colorNameLabel = document.getElementById('modal-selected-color-name');
  if (colorSelector) {
    colorSelector.innerHTML = '';
    if (colorNameLabel) colorNameLabel.textContent = currentOrder.color;

    prod.colors.forEach(col => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-btn ${col.name === currentOrder.color ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="color-dot" style="background:${col.hex}; width:12px; height:12px; border-radius:50%; border:1px solid rgba(255,255,255,0.4); display:inline-block;"></span>
        <span>${col.name}</span>
      `;
      btn.addEventListener('click', () => {
        colorSelector.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentOrder.color = col.name;
        if (colorNameLabel) colorNameLabel.textContent = col.name;
        if (col.img && imgEl) {
          imgEl.src = col.img;
          updateActiveThumb(col.img);
        }
      });
      colorSelector.appendChild(btn);
    });
  }

  // Render Dynamic Thumbnails Strip
  const thumbsRow = document.getElementById('modal-thumbs-row');
  if (thumbsRow) {
    thumbsRow.innerHTML = '';
    prod.gallery.forEach((gItem, idx) => {
      const thumb = document.createElement('img');
      thumb.src = gItem.src;
      thumb.alt = gItem.label || prod.name;
      thumb.className = `modal-thumb ${idx === 0 ? 'active' : ''}`;
      thumb.title = gItem.label || `Photo ${idx + 1}`;
      thumb.addEventListener('click', () => {
        if (imgEl) imgEl.src = gItem.src;
        thumbsRow.querySelectorAll('.modal-thumb').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
      thumbsRow.appendChild(thumb);
    });
  }

  updateSizeDimensions(currentOrder.size);
  modal.classList.add('active');
}

function updateActiveThumb(imgSrc) {
  const thumbsRow = document.getElementById('modal-thumbs-row');
  if (!thumbsRow) return;
  const thumbs = thumbsRow.querySelectorAll('.modal-thumb');
  thumbs.forEach(thumb => {
    if (thumb.getAttribute('src') === imgSrc) {
      thumb.classList.add('active');
    } else {
      thumb.classList.remove('active');
    }
  });
}

function updateSizeDimensions(size) {
  const chart = {
    'M': 'Lebar Dada: 58 cm | Panjang: 71 cm | Lengan: 25 cm (Boxy Fit)',
    'L': 'Lebar Dada: 61 cm | Panjang: 73 cm | Lengan: 26 cm (Boxy Fit)',
    'XL': 'Lebar Dada: 64 cm | Panjang: 75 cm | Lengan: 27 cm (Boxy Fit)',
    'XXL': 'Lebar Dada: 67 cm | Panjang: 77 cm | Lengan: 28 cm (Boxy Fit)'
  };
  const readout = document.getElementById('modal-size-readout');
  if (readout) {
    readout.textContent = chart[size] || chart['L'];
  }
}

/* ==========================================================================
   6. EDITORIAL LIGHTBOX
   ========================================================================== */
function initLightbox() {
  const lightbox = document.getElementById('lightbox-modal');
  const closeBtn = document.getElementById('lightbox-close-btn');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const triggers = document.querySelectorAll('[data-lightbox-src]');

  if (!lightbox) return;

  triggers.forEach(trig => {
    trig.addEventListener('click', () => {
      const src = trig.getAttribute('data-lightbox-src');
      const caption = trig.getAttribute('data-caption') || 'TRUST & SONS ARCHIVE (SAMARINDA)';
      lightboxImg.src = src;
      lightboxCaption.textContent = caption;
      lightbox.classList.add('active');
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => lightbox.classList.remove('active'));
  }
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === closeBtn) lightbox.classList.remove('active');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      lightbox.classList.remove('active');
    }
  });
}

/* ==========================================================================
   7. BLUEPRINT GARMENT HOTSPOTS
   ========================================================================== */
function initBlueprintHotspots() {
  const tabs = document.querySelectorAll('.blueprint-tab-btn');
  const infoTitle = document.getElementById('bp-spec-title');
  const infoDesc = document.getElementById('bp-spec-desc');
  const infoCode = document.getElementById('bp-spec-code');

  const specs = {
    'embroidery': {
      title: 'High-Density Chainstitch Embroidery',
      code: 'SPEC // 01-EMB (SAMARINDA ATELIER)',
      desc: '140,000 stitches custom chainstitch typography across the shoulder yoke. Precision lettering of "Trust & Sons" and "Essence Prestige" coat of arms crest, made-to-order in Samarinda with maximum durability.'
    },
    'pockets': {
      title: 'Dual Gusseted Mechanic Chest Pockets',
      code: 'SPEC // 02-PCK (SAMARINDA ATELIER)',
      desc: 'Double square flap pockets with interior pen slot and reinforced triangular bartack stitching at high-stress tension points. Fitted with custom matte black snap fasteners.'
    },
    'fabric': {
      title: 'Heavy Ring-Spun Twill (280 GSM)',
      code: 'SPEC // 03-FAB (SAMARINDA ATELIER)',
      desc: 'Ultra-dense woven cotton canvas twill. Pre-washed to eliminate shrinkage, offering sturdy structural drape while maintaining all-day breathability in tropical urban climates across all Indonesian regions.'
    },
    'silhouette': {
      title: 'Modern Boxy Drop-Shoulder Silhouette',
      code: 'SPEC // 04-CUT (SAMARINDA ATELIER)',
      desc: 'Tailored for relaxed streetwear drape over tees or hoodies, while retaining the sharp utilitarian camp collar of traditional mechanic workshop gear.'
    }
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const key = tab.getAttribute('data-bp-tab');
      if (specs[key] && infoTitle && infoDesc) {
        infoTitle.textContent = specs[key].title;
        infoCode.textContent = specs[key].code;
        infoDesc.textContent = specs[key].desc;
      }
    });
  });
}

/* ==========================================================================
   8. SMOOTH SCROLLING
   ========================================================================== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

/* ==========================================================================
   9. TOAST NOTIFICATION UTILITY
   ========================================================================== */
function showToast(message) {
  let toast = document.getElementById('toast-notification');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-notification';
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span style="font-size:1.1rem">✦</span> <span>${message}</span>`;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

/* ==========================================================================
   10. MOBILE MENU DRAWER
   ========================================================================== */
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const heroMenuBtn = document.getElementById('hero-brand-menu-btn');
  const drawer = document.getElementById('mobile-nav-drawer');
  const closeBtn = document.getElementById('mobile-drawer-close');
  const backdrop = document.getElementById('mobile-drawer-backdrop');
  const navLinks = document.querySelectorAll('.mobile-nav-link');

  if (!drawer) return;

  function openDrawer() {
    drawer.classList.add('open');
    if (backdrop) backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (menuBtn) menuBtn.addEventListener('click', openDrawer);
  if (heroMenuBtn) heroMenuBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  navLinks.forEach(link => {
    link.addEventListener('click', closeDrawer);
  });
}

/* ==========================================================================
   11. COPY ATELIER COORDINATES
   ========================================================================== */
function initCopyCoords() {
  const copyBtn = document.getElementById('copy-coords-btn');
  if (!copyBtn) return;

  copyBtn.addEventListener('click', () => {
    const coords = '0°30\'07.6"S 117°09\'14.2"E (Samarinda, Kalimantan Timur)';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(coords).then(() => {
        showToast('Koordinat Atelier Samarinda berhasil disalin!');
      }).catch(() => {
        showToast(coords);
      });
    } else {
      showToast(coords);
    }
  });
}
