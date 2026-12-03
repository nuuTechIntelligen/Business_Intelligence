// URL DE IMPLEMENTACIÓN WEB DE TU APPS SCRIPT (/exec):
const APPS_SCRIPT_API_URL = 'https://script.google.com/macros/s/AKfycbzZpoGOFhpsQyv-GpRw6zPYeO7TRfVqkD7gINAimk1fLp_poKpwCAYHSWnYtB-Olh2F/exec';

// ================= ESTADO GLOBAL =================
const state = {
  currentStep: 1,
  modality: '1_dia',
  includeTickets: true,
  selectedTourIds: [],
  activeDeckIndex: 0,
  adults: 2,
  children: 0,
  nationality: 'mexicano',
  clientName: '',
  travelDate: '',
  swipeInitialized: false,
  data: {
    config: {},
    tours: [],
    capacidades: []
  }
};

// ================= INICIALIZACIÓN Y CONSUMO DE API =================
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('travelDate').min = today;

  window.addEventListener('scroll', () => {
    const wrap = document.getElementById('stickySelector');
    if (wrap) {
      wrap.classList.toggle('scrolled', window.scrollY > 75);
    }
  });

  window.addEventListener('resize', adjustDeckHeight);

  initDeckSwipeEvents();
  fetchAppData();
});

async function fetchAppData() {
  const startTime = Date.now();
  try {
    if (!APPS_SCRIPT_API_URL || APPS_SCRIPT_API_URL.includes('PEGA_AQUI')) {
      throw new Error('Falta configurar la URL del API de Apps Script en app.js');
    }

    const response = await fetch(APPS_SCRIPT_API_URL);
    if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

    const json = await response.json();
    if (json.status !== 'ok') throw new Error(json.message || 'Error en la respuesta del API');

    state.data = json.data;
    applyBranding(state.data.config || {});
    renderToursDeck();
    updateCalculations();

    const elapsed = Date.now() - startTime;
    const remaining = Math.max(400, 2200 - elapsed);
    setTimeout(() => {
      document.getElementById('preloader').classList.add('hidden');
    }, remaining);
  } catch (err) {
    console.error('Error cargando datos desde Apps Script:', err);
    document.getElementById('preloader').classList.add('hidden');
    document.getElementById('toursDeck').innerHTML =
      `<div style="padding:20px; text-align:center; width:100%; color:var(--texto-muted);">
        No se pudieron cargar los tours (${err.message}).
      </div>`;
  }
}

// ================= BRANDING Y FOOTER DINÁMICO =================
function applyBranding(cfg) {
  if (cfg.URL_GIF_Loader) {
    const gifEl = document.getElementById('preloaderGif');
    gifEl.src = formatDriveClient(cfg.URL_GIF_Loader);
    gifEl.style.display = 'block';
    document.getElementById('preloaderFallback').style.display = 'none';
  }

  if (cfg.URL_Logo_Horizontal) {
    document.getElementById('headerBrand').innerHTML =
      `<img src="${formatDriveClient(cfg.URL_Logo_Horizontal)}" alt="Un amigo en Mérida">`;
  }

  if (cfg.URL_Logo_Circular) {
    const roundEl = document.getElementById('footerLogoRound');
    roundEl.src = formatDriveClient(cfg.URL_Logo_Circular);
    roundEl.style.display = 'block';
  }

  const socials = [
    { key: 'Facebook', label: 'Facebook', svg: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>' },
    { key: 'Instagram', label: 'Instagram', svg: '<rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>' },
    { key: 'TikTok', label: 'TikTok', svg: '<path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>' },
    { key: 'YouTube', label: 'YouTube', svg: '<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>' },
    { key: 'X', label: 'X', svg: '<path d="M4 4l11.733 16h4.267l-11.733 -16z"/><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"/>' }
  ];

  const socialContainer = document.getElementById('socialLinksContainer');
  socialContainer.innerHTML = socials
    .filter(s => cfg[s.key])
    .map(s => `
      <a href="${cfg[s.key]}" target="_blank" rel="noopener" class="social-btn" aria-label="${s.label}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${s.svg}</svg>
      </a>
    `).join('');

  if (cfg.Email || cfg.Nombre_Guia) {
    document.getElementById('footerContactText').innerHTML =
      `${cfg.Nombre_Guia ? cfg.Nombre_Guia + ' • ' : ''}${cfg.Email || 'Un amigo en Mérida'}`;
  }
}

function formatDriveClient(url) {
  if (!url) return '';
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
  return (match && match[1]) ? 'https://lh3.googleusercontent.com/d/' + match[1] : url;
}

// ================= PORTADAS DE RESPALDO CON IDENTIDAD DE MARCA =================
function buildBrandCover(tour) {
  const sitesText = (tour.sitios || []).join(' • ');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#024638"/>
          <stop offset="100%" stop-color="#004851"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#bg)"/>
      <circle cx="710" cy="80" r="140" fill="#D6EBE0" opacity="0.08"/>
      <circle cx="90" cy="390" r="120" fill="#DC4514" opacity="0.16"/>
      <rect x="44" y="42" width="190" height="32" rx="16" fill="#DC4514"/>
      <text x="139" y="63" font-family="sans-serif" font-size="14" font-weight="bold" fill="#FFFFFF" text-anchor="middle">UN AMIGO EN MÉRIDA</text>
      <text x="44" y="235" font-family="sans-serif" font-size="38" font-weight="bold" fill="#FFFFFF">${escapeXml(tour.titulo)}</text>
      <text x="44" y="280" font-family="sans-serif" font-size="20" fill="#D6EBE0">${escapeXml(sitesText)}</text>
      <text x="44" y="395" font-family="sans-serif" font-size="16" fill="#D6EBE0" opacity="0.85">Experiencia privada en Yucatán</text>
    </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ================= PASO 1: BARAJA APILADA INTERACTIVA =================
function setModality(mode) {
  state.modality = mode;
  state.activeDeckIndex = 0;
  const toggle = document.getElementById('modalityToggle');
  toggle.setAttribute('data-active', mode);
  toggle.querySelectorAll('.pill-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  renderToursDeck();
}

function toggleIncludeTickets() {
  state.includeTickets = document.getElementById('includeTicketsToggle').checked;
  document.getElementById('entradasSubtext').textContent = state.includeTickets
    ? 'Tarifa completa con accesos incluidos'
    : 'Solo transporte privado y guía (sin entradas)';
  const natGroup = document.getElementById('nationalityGroup');
  if (natGroup) {
    natGroup.style.display = state.includeTickets ? 'block' : 'none';
  }
  renderToursDeck();
  updateCalculations();
}

function renderSelectedChipsTray() {
  const tray = document.getElementById('selectedChipsTray');
  if (!tray) return;

  const selectedTours = state.data.tours.filter(t => state.selectedTourIds.includes(t.id));
  if (selectedTours.length === 0) {
    tray.style.display = 'none';
    tray.innerHTML = '';
    return;
  }

  tray.style.display = 'flex';
  tray.innerHTML = selectedTours.map(t => `
    <span class="selected-tour-chip">
      <span>✓ ${t.titulo}</span>
      <button type="button" onclick="removeTourById('${t.id}')" title="Eliminar tour" aria-label="Eliminar ${t.titulo}">✕</button>
    </span>
  `).join('');
}

function renderToursDeck() {
  const deck = document.getElementById('toursDeck');
  const counterEl = document.getElementById('deckCounter');
  const filtered = state.data.tours.filter(t => t.modalidad === state.modality);

  renderSelectedChipsTray();

  if (filtered.length === 0) {
    deck.innerHTML = `<div style="padding:24px; text-align:center; width:100%; color:var(--texto-muted);">Pronto agregaremos más rutas en esta categoría.</div>`;
    counterEl.textContent = '0 / 0';
    deck.style.height = '120px';
    return;
  }

  if (state.activeDeckIndex >= filtered.length) {
    state.activeDeckIndex = 0;
  }

  const totalPax = Math.max(1, state.adults + state.children);
  const n = filtered.length;

  deck.innerHTML = filtered.map((tour, idx) => {
    const isSelected = state.selectedTourIds.includes(tour.id);
    const calc = calculateTourCost(tour, state.adults, state.children, state.nationality, state.includeTickets);
    const perPerson = Math.round(calc.total / totalPax);
    const fallbackCover = buildBrandCover(tour);

    const rel = (idx - state.activeDeckIndex + n) % n;
    let stackPos = 'hidden';
    if (rel === 0) stackPos = '0';
    else if (rel === 1 && n > 1) stackPos = '1';
    else if (rel === 2 && n > 2) stackPos = '2';

    const sitesHtml = tour.sitios.map(s => `<span class="site-chip">📍 ${s}</span>`).join('');
    const includesHtml = tour.incluye.map(i => `<li>${i}</li>`).join('');

    return `
      <article class="tour-card ${isSelected ? 'selected' : ''}" id="card-${tour.id}" data-index="${idx}" data-stack="${stackPos}">
        <div class="card-img-box">
          <img
            src="${tour.imagenUrl || fallbackCover}"
            alt="${tour.titulo}"
            loading="lazy"
            onerror="this.onerror=null; this.src='${fallbackCover}';">
          <span class="card-badge-selected">✓ Agregado</span>
        </div>
        <div class="card-body">
          <h3 class="card-title">${tour.titulo}</h3>
          <div class="sites-chips">${sitesHtml}</div>

          <div class="price-box">
            <div class="price-row">
              <span class="price-label">Desde (${totalPax} ${totalPax === 1 ? 'persona' : 'personas'}):</span>
              <span class="price-amount">$${perPerson.toLocaleString('es-MX')} <small style="font-size:0.75rem; font-family:'Noto Sans';">p/p</small></span>
            </div>
            <div class="price-hook">💡 Viajando 4 amigos baja hasta $${Math.round(calculateTourCost(tour, 4, 0, state.nationality, state.includeTickets).total / 4).toLocaleString('es-MX')} p/p</div>
          </div>

          <button type="button" class="accordion-trigger" onclick="toggleAccordion('${tour.id}', this)">
            <span>Ver qué incluye y detalles</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          <div class="accordion-content" id="acc-${tour.id}">
            ${tour.detalleParadas ? `<div class="acc-section"><strong>Recorrido</strong><p>${tour.detalleParadas}</p></div>` : ''}
            ${includesHtml ? `<div class="acc-section"><strong>Incluye</strong><ul>${includesHtml}</ul></div>` : ''}
            ${tour.alimentos ? `<div class="acc-section"><strong>Alimentos</strong><p>${tour.alimentos}</p></div>` : ''}
          </div>

          <button type="button" class="btn-select-tour" onclick="toggleSelectTour('${tour.id}')">
            ${isSelected ? '🗑️ Quitar de mi ruta' : '+ Agregar a mi ruta'}
          </button>
        </div>
      </article>
    `;
  }).join('');

  counterEl.textContent = `${state.activeDeckIndex + 1} / ${n}`;
  adjustDeckHeight();
}

function adjustDeckHeight() {
  const deck = document.getElementById('toursDeck');
  if (!deck) return;
  const frontCard = deck.querySelector('.tour-card[data-stack="0"]');
  if (frontCard) {
    deck.style.height = (frontCard.offsetHeight + 24) + 'px';
  }
}

function updateDeckVisualPositions() {
  const deck = document.getElementById('toursDeck');
  const cards = deck.querySelectorAll('.tour-card');
  const n = cards.length;
  if (n === 0) return;

  cards.forEach((card) => {
    const idx = Number(card.dataset.index);
    const rel = (idx - state.activeDeckIndex + n) % n;
    let stackPos = 'hidden';
    if (rel === 0) stackPos = '0';
    else if (rel === 1 && n > 1) stackPos = '1';
    else if (rel === 2 && n > 2) stackPos = '2';

    card.classList.remove('dragging');
    card.style.transform = '';
    card.style.opacity = '';
    card.setAttribute('data-stack', stackPos);
  });

  document.getElementById('deckCounter').textContent = `${state.activeDeckIndex + 1} / ${n}`;
  adjustDeckHeight();
}

function cycleDeck(delta) {
  const filtered = state.data.tours.filter(t => t.modalidad === state.modality);
  const n = filtered.length;
  if (n <= 1) return;

  const deck = document.getElementById('toursDeck');
  const frontCard = deck.querySelector('.tour-card[data-stack="0"]');

  if (frontCard) {
    const dir = delta > 0 ? -1 : 1;
    frontCard.style.transform = `translate3d(${dir * 115}%, 16px, 0) rotate(${dir * 12}deg)`;
    frontCard.style.opacity = '0';
  }

  setTimeout(() => {
    state.activeDeckIndex = (state.activeDeckIndex + delta + n) % n;
    updateDeckVisualPositions();
  }, 190);
}

function initDeckSwipeEvents() {
  if (state.swipeInitialized) return;
  const deck = document.getElementById('toursDeck');
  if (!deck) return;
  state.swipeInitialized = true;

  let activeCard = null;
  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let swipeLock = null;
  let isAnimating = false;

  const handleStart = (x, y, target) => {
    if (isAnimating) return;
    if (target.closest('button') || target.closest('a')) return;
    const front = deck.querySelector('.tour-card[data-stack="0"]');
    if (!front || !front.contains(target)) return;

    activeCard = front;
    startX = x;
    startY = y;
    currentX = 0;
    swipeLock = null;
    activeCard.classList.add('dragging');
  };

  const handleMove = (x, y, e) => {
    if (!activeCard) return;
    const dx = x - startX;
    const dy = y - startY;

    if (swipeLock === null && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
      swipeLock = Math.abs(dx) >= Math.abs(dy) ? 'horizontal' : 'vertical';
    }

    if (swipeLock === 'horizontal') {
      if (e && e.cancelable) e.preventDefault();
      currentX = dx;
      const rotate = dx * 0.045;
      const liftY = Math.abs(dx) * 0.04;
      activeCard.style.transform = `translate3d(${dx}px, ${liftY}px, 0) rotate(${rotate}deg)`;
    }
  };

  const handleEnd = () => {
    if (!activeCard) return;
    const card = activeCard;
    activeCard = null;
    card.classList.remove('dragging');

    const filtered = state.data.tours.filter(t => t.modalidad === state.modality);
    const n = filtered.length;

    if (swipeLock === 'horizontal' && Math.abs(currentX) > 55 && n > 1) {
      isAnimating = true;
      const flyDir = currentX < 0 ? -1 : 1;
      const stepDelta = currentX < 0 ? 1 : -1;

      card.style.transform = `translate3d(${flyDir * 125}%, 20px, 0) rotate(${flyDir * 14}deg)`;
      card.style.opacity = '0';

      setTimeout(() => {
        state.activeDeckIndex = (state.activeDeckIndex + stepDelta + n) % n;
        updateDeckVisualPositions();
        isAnimating = false;
      }, 210);
    } else {
      card.style.transform = '';
      card.style.opacity = '';
    }
  };

  deck.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      handleStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
    }
  }, { passive: true });

  deck.addEventListener('touchmove', (e) => {
    if (e.touches.length === 1) {
      handleMove(e.touches[0].clientX, e.touches[0].clientY, e);
    }
  }, { passive: false });

  deck.addEventListener('touchend', handleEnd);
  deck.addEventListener('touchcancel', handleEnd);

  deck.addEventListener('mousedown', (e) => {
    handleStart(e.clientX, e.clientY, e.target);
  });
  window.addEventListener('mousemove', (e) => {
    handleMove(e.clientX, e.clientY, e);
  });
  window.addEventListener('mouseup', handleEnd);
}

function toggleAccordion(tourId, btn) {
  btn.classList.toggle('open');
  const content = document.getElementById('acc-' + tourId);
  content.classList.toggle('open');
  setTimeout(adjustDeckHeight, 40);
}

function toggleSelectTour(tourId) {
  const idx = state.selectedTourIds.indexOf(tourId);
  if (idx > -1) {
    state.selectedTourIds.splice(idx, 1);
  } else {
    state.selectedTourIds.push(tourId);
  }
  renderToursDeck();
  updateCalculations();
}

function removeTourById(tourId) {
  const idx = state.selectedTourIds.indexOf(tourId);
  if (idx > -1) {
    state.selectedTourIds.splice(idx, 1);
  }
  renderToursDeck();
  updateCalculations();

  if (state.currentStep === 3) {
    if (state.selectedTourIds.length === 0) {
      goToStep(1);
    } else {
      renderSummaryStep();
    }
  }
}

// ================= MOTOR DE CÁLCULO Y GANCHO DE DESCUENTO =================
function getVehicleRule(totalPax) {
  const caps = state.data.capacidades || [];
  const found = caps.find(c => totalPax >= c.minPax && totalPax <= c.maxPax);
  return found || {
    minPax: 1, maxPax: 4, multiplicador: 1,
    tipoUnidad: 'Auto / SUV Privado',
    etiquetaGancho: totalPax > 1 ? `¡Ahorro grupal entre ${totalPax} personas!` : 'Tarifa privada individual'
  };
}

function calculateTourCost(tour, adults, children, nationality, includeTickets) {
  const totalPax = Math.max(1, adults + children);
  const rule = getVehicleRule(totalPax);

  const transportTotal = tour.precioBase * rule.multiplicador;

  let ticketsTotal = 0;
  if (includeTickets) {
    const adultTicketPrice = nationality === 'mexicano' ? tour.entradaMexAdulto : tour.entradaExtAdulto;
    ticketsTotal = (adults * adultTicketPrice) + (children * tour.entradaNino);
  }

  const total = transportTotal + ticketsTotal;
  const soloCost = tour.precioBase + (includeTickets ? (nationality === 'mexicano' ? tour.entradaMexAdulto : tour.entradaExtAdulto) : 0);
  const perPerson = total / totalPax;
  const savingsPerPerson = Math.max(0, soloCost - perPerson);
  const savingsPercent = soloCost > 0 ? Math.round((savingsPerPerson / soloCost) * 100) : 0;

  return {
    transportTotal,
    ticketsTotal,
    total,
    perPerson,
    savingsPerPerson,
    savingsPercent,
    rule
  };
}

function updateCalculations() {
  const selectedTours = state.data.tours.filter(t => state.selectedTourIds.includes(t.id));
  const totalPax = Math.max(1, state.adults + state.children);
  const bottomBar = document.getElementById('stickyBottomBar');

  if (selectedTours.length === 0 || state.currentStep === 3) {
    bottomBar.classList.remove('visible');
  } else {
    bottomBar.classList.add('visible');
  }

  let grandTotal = 0;
  let totalSavingsGroup = 0;

  selectedTours.forEach(t => {
    const c = calculateTourCost(t, state.adults, state.children, state.nationality, state.includeTickets);
    grandTotal += c.total;
    totalSavingsGroup += (c.savingsPerPerson * totalPax);
  });

  const avgPerPerson = Math.round(grandTotal / totalPax);

  document.getElementById('bottomBarSub').textContent =
    `${selectedTours.length} ${selectedTours.length === 1 ? 'tour' : 'tours'} • ${totalPax} ${totalPax === 1 ? 'persona' : 'personas'}`;
  document.getElementById('bottomBarPrice').textContent =
    `$${avgPerPerson.toLocaleString('es-MX')} MXN / pers.`;
  document.getElementById('bottomBarBtn').textContent =
    state.currentStep === 1 ? 'Siguiente: Tu Grupo →' : 'Ver Cotización →';

  const rule = getVehicleRule(totalPax);
  const liveBanner = document.getElementById('liveSavingsBanner');
  if (totalPax === 1) {
    liveBanner.innerHTML = `💡 <strong>Tip de amigo:</strong> Si invitas a 1 acompañante más, ¡el transporte se divide a la mitad y ahorras hasta un <strong>40% por persona</strong>!`;
  } else {
    liveBanner.innerHTML = `🎉 <strong>${rule.etiquetaGancho}</strong> (${rule.tipoUnidad}). Están ahorrando aproximadamente <strong>$${Math.round(totalSavingsGroup).toLocaleString('es-MX')} MXN</strong> en total frente a viajar por separado.`;
  }
}

// ================= PASO 2 CONTROLES =================
function updatePax(type, delta) {
  if (type === 'adults') {
    state.adults = Math.max(1, Math.min(14, state.adults + delta));
    document.getElementById('adultsCount').textContent = state.adults;
  } else {
    state.children = Math.max(0, Math.min(10, state.children + delta));
    document.getElementById('childrenCount').textContent = state.children;
  }
  renderToursDeck();
  updateCalculations();
}

function setNationality(nat) {
  state.nationality = nat;
  document.getElementById('natMex').classList.toggle('active', nat === 'mexicano');
  document.getElementById('natExt').classList.toggle('active', nat === 'extranjero');
  renderToursDeck();
  updateCalculations();
}

// ================= NAVEGACIÓN ENTRE PASOS =================
function handleBottomBarNext() {
  if (state.currentStep === 1) {
    goToStep(2);
  } else if (state.currentStep === 2) {
    goToStep(3);
  }
}

function goToStep(step) {
  if (step > 1 && state.selectedTourIds.length === 0) {
    alert('Por favor selecciona al menos un tour para continuar.');
    return;
  }

  if (step === 3) {
    const nameInput = document.getElementById('clientName').value.trim();
    const dateInput = document.getElementById('travelDate').value;
    if (!nameInput) {
      alert('Por favor escribe tu nombre para personalizar tu cotización.');
      document.getElementById('clientName').focus();
      return;
    }
    if (!dateInput) {
      alert('Por favor selecciona una fecha estimada para tu tour.');
      document.getElementById('travelDate').focus();
      return;
    }
    state.clientName = nameInput;
    state.travelDate = dateInput;
    renderSummaryStep();
  }

  state.currentStep = step;

  const captions = {
    1: 'Paso 1 de 3 • Elige tus rutas',
    2: 'Paso 2 de 3 • Configura tu grupo',
    3: 'Paso 3 de 3 • Tu cotización lista'
  };
  document.getElementById('stepCaptionText').textContent = captions[step];
  document.getElementById('deckCounter').style.visibility = step === 1 ? 'visible' : 'hidden';

  [1, 2, 3].forEach(n => {
    document.getElementById('panelStep' + n).classList.toggle('active', n === step);
    const bar = document.getElementById('stepBar' + n);
    bar.classList.toggle('active', n === step);
    bar.classList.toggle('completed', n < step);
  });

  if (step === 1) {
    setTimeout(adjustDeckHeight, 50);
  }

  updateCalculations();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ================= PASO 3: RENDER RESUMEN Y WHATSAPP =================
function renderSummaryStep() {
  const selectedTours = state.data.tours.filter(t => state.selectedTourIds.includes(t.id));
  const totalPax = state.adults + state.children;
  const natLabel = state.nationality === 'mexicano' ? 'Mexicanos' : 'Extranjeros';

  document.getElementById('sumClientName').textContent = `¡Listo, ${state.clientName}!`;
  document.getElementById('sumMetaInfo').textContent =
    `📅 ${state.travelDate} • 👥 ${state.adults} Adulto(s)${state.children > 0 ? ', ' + state.children + ' Niño(s)' : ''} (${natLabel})`;

  let grandTotal = 0;
  let totalSavingsGroup = 0;

  const listHtml = selectedTours.map(tour => {
    const c = calculateTourCost(tour, state.adults, state.children, state.nationality, state.includeTickets);
    grandTotal += c.total;
    totalSavingsGroup += (c.savingsPerPerson * totalPax);

    return `
      <div class="summary-item">
        <div>
          <strong style="color:var(--azul-petroleo); font-size:0.95rem;">${tour.titulo}</strong>
          <div style="font-size:0.76rem; color:var(--texto-muted);">
            ${tour.sitios.join(' • ')}<br>
            ${state.includeTickets ? '✓ Incluye transporte privado y entradas' : '✓ Solo transporte privado y guía'}
          </div>
          <button type="button" class="btn-remove-summary" onclick="removeTourById('${tour.id}')">🗑️ Quitar tour</button>
        </div>
        <div style="text-align:right; white-space:nowrap;">
          <strong style="color:var(--texto-oscuro); font-size:0.95rem;">$${Math.round(c.total).toLocaleString('es-MX')}</strong>
          <div style="font-size:0.72rem; color:var(--verde-selva);">$${Math.round(c.perPerson).toLocaleString('es-MX')} p/p</div>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('summaryItemsList').innerHTML = listHtml;

  const discountBox = document.getElementById('summaryDiscountBox');
  if (totalPax > 1 && totalSavingsGroup > 0) {
    discountBox.style.display = 'block';
    document.getElementById('summaryDiscountDetail').textContent =
      `Al viajar ${totalPax} personas juntas, ahorran $${Math.round(totalSavingsGroup).toLocaleString('es-MX')} MXN en total comparado con tarifa individual.`;
  } else {
    discountBox.style.display = 'none';
  }

  document.getElementById('sumPerPerson').textContent =
    `$${Math.round(grandTotal / totalPax).toLocaleString('es-MX')} MXN`;
  document.getElementById('sumGrandTotal').textContent =
    `$${Math.round(grandTotal).toLocaleString('es-MX')} MXN`;
}

function sendToWhatsApp() {
  const selectedTours = state.data.tours.filter(t => state.selectedTourIds.includes(t.id));
  const totalPax = state.adults + state.children;
  const phone = (state.data.config.WhatsApp || '525560040025').replace(/\D/g, '');

  let grandTotal = 0;
  const toursLines = selectedTours.map((t, i) => {
    const c = calculateTourCost(t, state.adults, state.children, state.nationality, state.includeTickets);
    grandTotal += c.total;
    return `${i + 1}. *${t.titulo}* (${t.sitios.join(', ')}) — $${Math.round(c.total).toLocaleString('es-MX')} MXN`;
  }).join('\n');

  const msg = [
    `¡Hola *Un amigo en Mérida*! 👋 Quiero confirmar disponibilidad para esta cotización:`,
    ``,
    `👤 *Nombre:* ${state.clientName}`,
    `📅 *Fecha:* ${state.travelDate}`,
    `👥 *Grupo:* ${state.adults} Adulto(s)${state.children > 0 ? `, ${state.children} Niño(s)` : ''} (${state.nationality === 'mexicano' ? 'Mexicanos' : 'Extranjeros'})`,
    `🎟️ *Modalidad:* ${state.includeTickets ? 'Con entradas incluidas' : 'Solo transporte privado y guía'}`,
    ``,
    `🗺️ *Tours seleccionados:*`,
    toursLines,
    ``,
    `💰 *Costo por persona:* $${Math.round(grandTotal / totalPax).toLocaleString('es-MX')} MXN`,
    `✨ *Total estimado:* $${Math.round(grandTotal).toLocaleString('es-MX')} MXN`
  ].join('\n');

  const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}
