/* ==========================================================================
   Rumah Kita — Main Interactive Web Application Controller
   Connects all 7 XR flow views:
   Home -> House Selection -> AR Scanning -> AR 3D Exploration + Info Popups
   -> Quiz (Idle/Correct/Incorrect) -> Results Screen -> Printable AR Book
   ========================================================================== */

(function (RK) {
  const HOUSES = RK.HOUSES;
  const HOUSE_ORDER = RK.HOUSE_ORDER;
  const QUIZZES = RK.QUIZZES;

  const state = {
    currentView: 'home',
    historyStack: [],
    selectedHouseId: 'melayu',
    homePreviewHouseId: 'melayu',

    // Hotspot tracking per house
    visitedHotspots: {
      melayu: new Set(),
      negeri: new Set(),
      panjang: new Set()
    },
    activeHotspotId: null,

    // Scanner state
    scanTimer: null,
    scanProgressTimer: null,
    scannerStream: null,
    arOverlayStream: null,

    // Quiz state
    quizDeckId: 'mixed',
    quizIndex: 0,
    quizSelectedOption: null,
    quizScore: 0,
    quizHistory: [],
    bestScores: {},

    // 3D Viewer instances
    homeViewer: null,
    exploreViewer: null
  };

  // ==================== CUSTOM ARCHITECTURAL SVG ILLUSTRATIONS ====================
  function getHouseSVG(houseId, size) {
    const w = size || 210;
    const h = Math.round(w * 0.62);

    if (houseId === 'melayu') {
      return `
        <svg width="${w}" height="${h}" viewBox="0 0 240 150" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="120" cy="136" rx="95" ry="9" fill="#D5C4AD"/>
          <!-- Rear Kitchen Wing -->
          <polygon points="22,68 54,42 86,68" fill="#3E3C40"/>
          <rect x="30" y="68" width="48" height="36" fill="#C46B30"/>
          <rect x="35" y="104" width="6" height="24" fill="#8C421A"/>
          <rect x="68" y="104" width="6" height="24" fill="#8C421A"/>
          <!-- Main Steep Roof -->
          <polygon points="62,64 132,16 202,64" fill="#3E3C40"/>
          <polyline points="62,64 132,16 202,64" stroke="#D47435" stroke-width="4" stroke-dasharray="4 2"/>
          <!-- Main Timber House & Veranda -->
          <rect x="76" y="64" width="114" height="44" fill="#C97036"/>
          <rect x="76" y="88" width="114" height="16" fill="#A6501E"/>
          <!-- Stilts & Batu Alas Footings -->
          <rect x="82" y="108" width="7" height="20" fill="#8C421A"/>
          <rect x="79" y="124" width="13" height="8" fill="#DED9CF"/>
          <rect x="132" y="108" width="7" height="20" fill="#8C421A"/>
          <rect x="129" y="124" width="13" height="8" fill="#DED9CF"/>
          <rect x="178" y="108" width="7" height="20" fill="#8C421A"/>
          <rect x="175" y="124" width="13" height="8" fill="#DED9CF"/>
          <!-- Melaka Curved White Tangga Batu -->
          <path d="M108 106 L122 106 L130 132 L100 132 Z" fill="#F2EAD9" stroke="#CFC4B1" stroke-width="2"/>
          <rect x="103" y="100" width="8" height="32" rx="1" fill="#F2EAD9"/>
          <rect x="121" y="100" width="8" height="32" rx="1" fill="#F2EAD9"/>
          <!-- Louvered Window -->
          <rect x="88" y="72" width="18" height="24" rx="1" fill="#6E3112"/>
        </svg>`;
    }

    if (houseId === 'negeri') {
      return `
        <svg width="${w}" height="${h}" viewBox="0 0 240 150" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="26" y="128" width="188" height="9" rx="2" fill="#C9C5BC"/>
          <!-- Upper Twin Horn Main Roof -->
          <path d="M68 20 Q120 50 172 20 L166 74 L74 74 Z" fill="#35332E" stroke="#F4C316" stroke-width="3.2"/>
          <!-- Left & Right Wing Horn Roofs -->
          <path d="M26 36 Q56 54 80 56 L80 76 L32 76 Z" fill="#35332E" stroke="#F4C316" stroke-width="3"/>
          <path d="M214 36 Q184 54 160 56 L160 76 L208 76 Z" fill="#35332E" stroke="#F4C316" stroke-width="3"/>
          <!-- Black Walls & Gold Horizontal Beams -->
          <rect x="34" y="76" width="172" height="28" fill="#1C1B1E"/>
          <rect x="30" y="74" width="180" height="5" fill="#F4C316"/>
          <rect x="34" y="102" width="172" height="5" fill="#F4C316"/>
          <!-- Red Stilts -->
          <rect x="36" y="76" width="5" height="52" fill="#C51D1A"/>
          <rect x="74" y="76" width="5" height="52" fill="#C51D1A"/>
          <rect x="161" y="76" width="5" height="52" fill="#C51D1A"/>
          <rect x="199" y="76" width="5" height="52" fill="#C51D1A"/>
          <!-- Ukiran Panels -->
          <rect x="49" y="81" width="14" height="19" fill="#FFFDF8" stroke="#C51D1A" stroke-width="2"/>
          <rect x="177" y="81" width="14" height="19" fill="#FFFDF8" stroke="#C51D1A" stroke-width="2"/>
          <!-- Center Projecting Anjung Horn -->
          <path d="M120 26 Q104 64 88 78 L152 78 Q136 64 120 26 Z" fill="#35332E" stroke="#F4C316" stroke-width="3.5"/>
          <polygon points="103,76 120,44 137,76" fill="#F8F6F0"/>
          <rect x="118" y="47" width="4" height="29" fill="#C51D1A"/>
          <rect x="103" y="78" width="34" height="32" fill="#1C1B1E"/>
          <rect x="100" y="106" width="40" height="5" fill="#F4C316"/>
          <rect x="101" y="78" width="4" height="52" fill="#C51D1A"/>
          <rect x="135" y="78" width="4" height="52" fill="#C51D1A"/>
          <rect x="113" y="83" width="14" height="20" fill="#FFFDF8" stroke="#F4C316" stroke-width="2"/>
          <!-- Yellow Diagonal Side Stair -->
          <line x1="100" y1="108" x2="80" y2="128" stroke="#F4C316" stroke-width="4"/>
        </svg>`;
    }

    // Rumah Panjang
    return `
      <svg width="${w}" height="${h}" viewBox="0 0 240 150" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="120" cy="134" rx="108" ry="11" fill="#8FA368"/>
        <!-- Continuous Sweeping Thatch Roof -->
        <polygon points="14,68 38,38 222,46 232,74" fill="#5B4632"/>
        <line x1="38" y1="38" x2="222" y2="46" stroke="#3F2F20" stroke-width="3"/>
        <!-- Long Shaded Timber Hall & Veranda -->
        <rect x="22" y="68" width="198" height="30" fill="#4A3A2A"/>
        <!-- Continuous Veranda Railing -->
        <rect x="22" y="83" width="198" height="14" fill="#6F5740" stroke="#3F2F20" stroke-width="1.5"/>
        <!-- Dense Belian Ironwood Stilts -->
        <g fill="#4A3828">
          <rect x="26" y="97" width="4" height="33"/>
          <rect x="44" y="97" width="4" height="33"/>
          <rect x="62" y="97" width="4" height="33"/>
          <rect x="80" y="97" width="4" height="33"/>
          <rect x="98" y="97" width="4" height="33"/>
          <rect x="116" y="97" width="4" height="33"/>
          <rect x="134" y="97" width="4" height="33"/>
          <rect x="152" y="97" width="4" height="33"/>
          <rect x="170" y="97" width="4" height="33"/>
          <rect x="188" y="97" width="4" height="33"/>
          <rect x="206" y="97" width="4" height="33"/>
        </g>
        <!-- Prominent Foreground Wooden Staircase -->
        <polygon points="48,94 64,94 78,132 58,132" fill="#7D6349" stroke="#3D2E1F" stroke-width="2"/>
        <line x1="51" y1="104" x2="67" y2="104" stroke="#3D2E1F" stroke-width="2"/>
        <line x1="54" y1="114" x2="71" y2="114" stroke="#3D2E1F" stroke-width="2"/>
        <line x1="57" y1="124" x2="75" y2="124" stroke="#3D2E1F" stroke-width="2"/>
      </svg>`;
  }

  // ==================== VIEW ROUTING & NAVIGATION ====================
  function navigateTo(viewId, opts) {
    const options = opts || {};
    const prev = state.currentView;

    if (prev && prev !== viewId && !options.skipHistory) {
      state.historyStack.push(prev);
      if (state.historyStack.length > 20) state.historyStack.shift();
    }

    // Stop camera streams or timers when leaving scanner/explore
    if (prev === 'scan' && viewId !== 'scan') {
      stopScannerTimers();
      stopScannerCamera();
    }
    if (prev === 'explore' && viewId !== 'explore') {
      stopArOverlayCamera();
      if (state.exploreViewer) state.exploreViewer.pause();
    }
    if (prev === 'home' && viewId !== 'home') {
      if (state.homeViewer) state.homeViewer.pause();
    }

    state.currentView = viewId;

    // Toggle visible view section
    document.querySelectorAll('.view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewId}`);
    });

    // Update top header nav tabs
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.nav === viewId);
    });

    // Show/hide Back button cleanly on Home screen
    const backBtn = document.getElementById('btn-back');
    if (backBtn) {
      backBtn.style.visibility = viewId === 'home' ? 'hidden' : 'visible';
    }

    // View-specific lifecycle initialization
    if (viewId === 'home') {
      initHomeViewer();
      if (state.homeViewer) {
        state.homeViewer.start();
        setTimeout(() => state.homeViewer.resize(), 40);
      }
      renderHomeChapters();
    } else if (viewId === 'select') {
      renderHouseSelection();
    } else if (viewId === 'scan') {
      if (options.houseId) state.selectedHouseId = options.houseId;
      enterScanView();
    } else if (viewId === 'explore') {
      if (options.houseId) state.selectedHouseId = options.houseId;
      enterExploreView();
    } else if (viewId === 'quiz') {
      if (options.deckId) state.quizDeckId = options.deckId;
      startQuiz(state.quizDeckId);
    } else if (viewId === 'results') {
      renderResultsScreen();
    } else if (viewId === 'book') {
      renderBookPages();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goBack() {
    if (state.historyStack.length > 0) {
      const target = state.historyStack.pop();
      navigateTo(target, { skipHistory: true });
    } else {
      navigateTo('home', { skipHistory: true });
    }
  }

  // ==================== HOME VIEW & LIVE 3D PREVIEW ====================
  function initHomeViewer() {
    if (state.homeViewer || typeof THREE === 'undefined') return;
    const container = document.getElementById('home-3d-container');
    if (!container) return;

    state.homeViewer = new RK.HouseViewer3D({
      container,
      enableHotspots: false,
      autoRotate: true
    });
    state.homeViewer.loadHouse(state.homePreviewHouseId, true);
    state.homeViewer.start();

    const loading = document.getElementById('home-3d-loading');
    if (loading) loading.classList.add('hidden');
  }

  function switchHomePreviewHouse(houseId) {
    state.homePreviewHouseId = houseId;
    const house = HOUSES[houseId];
    if (!house) return;

    document.querySelectorAll('#home-preview-tabs .mini-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.previewHouse === houseId);
    });

    const nameEl = document.getElementById('home-preview-name');
    const regEl = document.getElementById('home-preview-region');
    if (nameEl) nameEl.textContent = house.name;
    if (regEl) regEl.textContent = `${house.region} · ${house.subtitle}`;

    if (state.homeViewer) {
      state.homeViewer.loadHouse(houseId, true);
    }
  }

  function renderHomeChapters() {
    const grid = document.getElementById('home-chapters-grid');
    if (!grid) return;

    grid.innerHTML = HOUSE_ORDER.map((id) => {
      const h = HOUSES[id];
      const best = state.bestScores[id];
      return `
        <article class="house-card">
          <div class="house-card-banner ${id}">
            <span class="chapter-badge">${h.chapter}</span>
            ${best !== undefined ? `<span class="score-pill-badge">Quiz: ${best}/5</span>` : ''}
            ${getHouseSVG(id, 210)}
          </div>
          <div class="house-card-body">
            <span class="house-card-region">${h.region}</span>
            <h3 class="house-card-title">${h.name}</h3>
            <p class="house-card-desc">${h.cardHighlight}</p>
            <div class="house-feature-tags">
              ${h.tags.map((t) => `<span class="feature-tag">${t}</span>`).join('')}
            </div>
            <div class="house-card-actions">
              <button class="btn-primary btn-sm" data-action="explore" data-house="${id}">Explore 3D</button>
              <button class="btn-cream btn-sm" data-action="scan" data-house="${id}">Scan AR Page</button>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  // ==================== VIEW 2: HOUSE SELECTION ====================
  function renderHouseSelection() {
    const grid = document.getElementById('house-selection-grid');
    if (!grid) return;

    grid.innerHTML = HOUSE_ORDER.map((id) => {
      const h = HOUSES[id];
      const visitedCount = state.visitedHotspots[id].size;
      const totalHs = h.hotspots.length;
      const best = state.bestScores[id];

      return `
        <article class="house-card">
          <div class="house-card-banner ${id}">
            <span class="chapter-badge">${h.chapter} · ${h.markerCode}</span>
            ${best !== undefined ? `<span class="score-pill-badge">Best ${best}/5</span>` : ''}
            ${getHouseSVG(id, 215)}
          </div>
          <div class="house-card-body">
            <span class="house-card-region">${h.region}</span>
            <h2 class="house-card-title">${h.name}</h2>
            <p class="house-card-desc">${h.summary}</p>
            <div class="house-feature-tags">
              <span class="feature-tag">${visitedCount}/${totalHs} Hotspots Explored</span>
              ${h.tags.slice(0, 2).map((t) => `<span class="feature-tag">${t}</span>`).join('')}
            </div>
            <div class="house-card-actions">
              <button class="btn-primary btn-sm" data-action="scan" data-house="${id}">Scan Book Page</button>
              <button class="btn-outline-green btn-sm" data-action="explore" data-house="${id}">Open 3D Model</button>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  // ==================== VIEW 3: AR SCANNING SCREEN ====================
  function enterScanView() {
    renderScanTargetPills();
    startScanningSequence();
  }

  function renderScanTargetPills() {
    const container = document.getElementById('scan-target-pills');
    if (!container) return;

    container.innerHTML = HOUSE_ORDER.map((id) => {
      const h = HOUSES[id];
      return `<button class="scan-target-pill ${id === state.selectedHouseId ? 'active' : ''}" data-scan-house="${id}">${h.shortName}</button>`;
    }).join('');

    const ghost = document.getElementById('sim-page-ghost');
    if (ghost) {
      const h = HOUSES[state.selectedHouseId];
      ghost.innerHTML = `
        <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px;opacity:0.45;text-align:center;">
          ${getHouseSVG(h.id, 150)}
          <span style="font-size:11px;font-weight:800;letter-spacing:0.12em;color:#5C3922;margin-top:8px;">${h.markerCode}</span>
        </div>`;
    }
  }

  function stopScannerTimers() {
    if (state.scanTimer) {
      clearTimeout(state.scanTimer);
      state.scanTimer = null;
    }
    if (state.scanProgressTimer) {
      clearInterval(state.scanProgressTimer);
      state.scanProgressTimer = null;
    }
  }

  function startScanningSequence() {
    stopScannerTimers();

    const reticle = document.getElementById('scanner-reticle');
    const cardSearch = document.getElementById('scan-card-searching');
    const cardErr = document.getElementById('scan-card-error');
    const cardFound = document.getElementById('scan-card-found');
    const progressEl = document.getElementById('scan-progress-fill');
    const promptEl = document.getElementById('reticle-prompt');

    reticle.classList.remove('error', 'paused');
    cardSearch.classList.remove('hidden');
    cardErr.classList.add('hidden');
    cardFound.classList.add('hidden');

    const house = HOUSES[state.selectedHouseId];
    promptEl.textContent = `Align your ${house.shortName} page here`;

    let pct = 0;
    progressEl.style.width = '0%';
    state.scanProgressTimer = setInterval(() => {
      pct = Math.min(95, pct + 4);
      progressEl.style.width = `${pct}%`;
    }, 110);
  }

  function triggerScanRecognised() {
    stopScannerTimers();
    const house = HOUSES[state.selectedHouseId];

    document.getElementById('scan-progress-fill').style.width = '100%';
    document.getElementById('scan-card-searching').classList.add('hidden');
    document.getElementById('scan-card-error').classList.add('hidden');
    document.getElementById('scan-card-found').classList.remove('hidden');
    document.getElementById('scan-found-house-text').textContent =
      `Recognised ${house.name} (${house.markerCode}). Opening interactive 3D house…`;
    document.getElementById('scanner-reticle').classList.add('paused');

    state.scanTimer = setTimeout(() => {
      navigateTo('explore', { houseId: state.selectedHouseId });
    }, 850);
  }

  function triggerScanNotDetected() {
    stopScannerTimers();
    document.getElementById('scanner-reticle').classList.add('error', 'paused');
    document.getElementById('scan-card-searching').classList.add('hidden');
    document.getElementById('scan-card-found').classList.add('hidden');
    document.getElementById('scan-card-error').classList.remove('hidden');
  }

  async function toggleScannerLiveCamera() {
    const video = document.getElementById('scanner-video');
    const sim = document.getElementById('scanner-sim-marker');
    const btn = document.getElementById('btn-toggle-real-camera');
    const label = document.getElementById('scanner-mode-label');

    if (state.scannerStream) {
      stopScannerCamera();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Live camera access is unavailable in this browser context. You can continue using the interactive page scan mode.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      state.scannerStream = stream;
      video.srcObject = stream;
      video.classList.add('active');
      sim.classList.add('hidden');
      label.textContent = 'LIVE CAMERA ACTIVE';
      btn.querySelector('span').textContent = 'Stop Camera';
    } catch (err) {
      alert('Camera permission was denied or no camera was found. You can still test the AR scan using the simulated page view.');
    }
  }

  function stopScannerCamera() {
    const video = document.getElementById('scanner-video');
    const sim = document.getElementById('scanner-sim-marker');
    const btn = document.getElementById('btn-toggle-real-camera');
    const label = document.getElementById('scanner-mode-label');

    if (state.scannerStream) {
      state.scannerStream.getTracks().forEach((t) => t.stop());
      state.scannerStream = null;
    }
    if (video) {
      video.srcObject = null;
      video.classList.remove('active');
    }
    if (sim) sim.classList.remove('hidden');
    if (label) label.textContent = 'CAMERA PREVIEW';
    if (btn && btn.querySelector('span')) btn.querySelector('span').textContent = 'Enable Live Camera';
  }

  // ==================== VIEW 4: AR EXPLORATION (3D VIEWER + HOTSPOTS) ====================
  function enterExploreView() {
    if (!state.exploreViewer && typeof THREE !== 'undefined') {
      state.exploreViewer = new RK.HouseViewer3D({
        container: document.getElementById('explore-3d-canvas'),
        hotspotOverlay: document.getElementById('hotspot-overlay'),
        enableHotspots: true,
        autoRotate: false,
        onHotspotClick: (hs) => openHotspotPopup(hs.id)
      });
    }

    if (state.exploreViewer) {
      state.exploreViewer.start();
      setTimeout(() => state.exploreViewer.resize(), 40);
    }

    selectExploreHouse(state.selectedHouseId, true);
  }

  function selectExploreHouse(houseId, immediate) {
    state.selectedHouseId = houseId;
    const house = HOUSES[houseId];
    if (!house) return;

    closeHotspotPopup();

    // Update top house switcher pills
    document.querySelectorAll('#explore-house-switcher .switch-pill').forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.house === houseId);
    });

    // Update stage badge & sidebar info
    document.getElementById('explore-house-label').textContent = house.name;
    document.getElementById('sidebar-region').textContent = house.region.toUpperCase();
    document.getElementById('sidebar-house-title').textContent = house.name;
    document.getElementById('sidebar-house-summary').textContent = house.summary;
    document.getElementById('btn-explore-quiz-label').textContent = `Take ${house.shortName} Quiz`;

    document.getElementById('sidebar-specs-grid').innerHTML = house.specs
      .map((s) => `<div class="spec-chip"><span>${s.label}</span><strong>${s.value}</strong></div>`)
      .join('');

    if (state.exploreViewer) {
      state.exploreViewer.visitedHotspots = state.visitedHotspots[houseId];
      state.exploreViewer.loadHouse(houseId, !!immediate);
    }

    renderSidebarHotspots();
  }

  function renderSidebarHotspots() {
    const house = HOUSES[state.selectedHouseId];
    const visited = state.visitedHotspots[state.selectedHouseId];
    const listEl = document.getElementById('sidebar-hotspot-list');

    listEl.innerHTML = house.hotspots
      .map((hs, idx) => {
        const isVisited = visited.has(hs.id);
        const isActive = state.activeHotspotId === hs.id;
        return `
          <button class="hotspot-list-btn ${isVisited ? 'visited' : ''} ${isActive ? 'active' : ''}" data-open-hotspot="${hs.id}">
            <span class="hs-btn-left">
              <span class="hs-num-dot">${idx + 1}</span>
              <span>
                <span class="hs-btn-title">${hs.title}</span>
                <span class="hs-btn-term">${hs.malayTerm}</span>
              </span>
            </span>
            <span class="hs-check">${isVisited ? '✓' : '+'}</span>
          </button>`;
      })
      .join('');

    const pct = Math.round((visited.size / house.hotspots.length) * 100);
    document.getElementById('discovery-count').textContent = `${visited.size} / ${house.hotspots.length}`;
    document.getElementById('discovery-fill').style.width = `${pct}%`;
  }

  function openHotspotPopup(hotspotId) {
    const house = HOUSES[state.selectedHouseId];
    const hs = house.hotspots.find((h) => h.id === hotspotId);
    if (!hs) return;

    state.activeHotspotId = hs.id;
    state.visitedHotspots[state.selectedHouseId].add(hs.id);

    // Pause auto-rotate and glide camera smoothly to inspect the selected architectural detail
    if (state.exploreViewer) {
      state.exploreViewer.setAutoRotate(false);
      updateRotateButtonUI(false);
      state.exploreViewer.setActiveHotspot(hs.id, state.visitedHotspots[state.selectedHouseId]);
      state.exploreViewer.flyTo(hs.cameraPos, hs.cameraTarget, 700);
    }

    document.getElementById('popup-kicker').textContent = hs.category;
    document.getElementById('popup-term').textContent = hs.malayTerm;
    document.getElementById('popup-title').textContent = hs.title;
    document.getElementById('popup-body').textContent = hs.description;
    document.getElementById('popup-tags').innerHTML = hs.tags
      .map((t) => `<span class="popup-tag">${t}</span>`)
      .join('');

    document.getElementById('hotspot-popup').classList.remove('hidden');
    renderSidebarHotspots();
  }

  function closeHotspotPopup() {
    state.activeHotspotId = null;
    const popup = document.getElementById('hotspot-popup');
    if (popup) popup.classList.add('hidden');
    if (state.exploreViewer) {
      state.exploreViewer.setActiveHotspot(null, state.visitedHotspots[state.selectedHouseId]);
    }
    renderSidebarHotspots();
  }

  function stepHotspot(delta) {
    const list = HOUSES[state.selectedHouseId].hotspots;
    if (!list.length) return;
    const curIdx = list.findIndex((h) => h.id === state.activeHotspotId);
    const nextIdx = (curIdx + delta + list.length) % list.length;
    openHotspotPopup(list[nextIdx].id);
  }

  function updateRotateButtonUI(active) {
    const btn = document.getElementById('btn-toggle-rotate');
    if (!btn) return;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  }

  async function setExploreEnvironment(mode) {
    const stage = document.getElementById('explore-stage');
    const video = document.getElementById('ar-overlay-video');

    if (mode === 'ar') {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Live camera AR overlay requires camera support in your browser. Switching to Heritage Studio view.');
        mode = 'studio';
      } else {
        try {
          if (!state.arOverlayStream) {
            state.arOverlayStream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: { ideal: 'environment' } },
              audio: false
            });
          }
          video.srcObject = state.arOverlayStream;
          video.classList.add('active');
          stage.classList.add('ar-active');
        } catch (err) {
          alert('Could not access camera for AR overlay. Staying in Studio 3D mode.');
          mode = 'studio';
        }
      }
    } else {
      stopArOverlayCamera();
    }

    if (mode === 'sunset') {
      stage.style.background = 'linear-gradient(180deg, #F6CBA0 0%, #E7C29B 45%, #D9CDB8 100%)';
    } else if (mode === 'studio') {
      stage.style.background = 'radial-gradient(circle at 50% 30%, #F4EFE4 0%, #E1D8C6 100%)';
    } else {
      stage.style.background = '#181818';
    }

    document.getElementById('btn-env-studio').classList.toggle('active', mode === 'studio');
    document.getElementById('btn-env-sunset').classList.toggle('active', mode === 'sunset');
    document.getElementById('btn-env-ar').classList.toggle('active', mode === 'ar');

    if (state.exploreViewer) {
      state.exploreViewer.setEnvironment(mode);
    }
  }

  function stopArOverlayCamera() {
    const stage = document.getElementById('explore-stage');
    const video = document.getElementById('ar-overlay-video');
    if (state.arOverlayStream) {
      state.arOverlayStream.getTracks().forEach((t) => t.stop());
      state.arOverlayStream = null;
    }
    if (video) {
      video.srcObject = null;
      video.classList.remove('active');
    }
    if (stage) stage.classList.remove('ar-active');
  }

  // ==================== VIEW 5: QUIZ ENGINE (Mockups 5a, 5b, 5c) ====================
  function startQuiz(deckId) {
    state.quizDeckId = QUIZZES[deckId] ? deckId : 'mixed';
    state.quizIndex = 0;
    state.quizSelectedOption = null;
    state.quizScore = 0;
    state.quizHistory = [];

    document.querySelectorAll('#quiz-deck-switcher .deck-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.quiz === state.quizDeckId);
    });

    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const deck = QUIZZES[state.quizDeckId];
    const q = deck.questions[state.quizIndex];
    const total = deck.questions.length;
    const pct = Math.round(((state.quizIndex + 1) / total) * 100);

    document.getElementById('quiz-category-tag').textContent = deck.title;
    document.getElementById('quiz-q-counter').textContent = `Question ${state.quizIndex + 1} of ${total}`;
    document.getElementById('quiz-pct').textContent = `${pct}%`;
    document.getElementById('quiz-progress-fill').style.width = `${pct}%`;
    document.getElementById('quiz-question-text').textContent = q.question;

    state.quizSelectedOption = null;

    const letters = ['A', 'B', 'C', 'D'];
    const optionsList = document.getElementById('quiz-options-list');
    optionsList.innerHTML = q.options
      .map((opt, idx) => `
        <button type="button" class="quiz-option-btn" data-opt-index="${idx}">
          <span class="quiz-opt-left">
            <span class="quiz-letter-badge">${letters[idx]}</span>
            <span>
              <span class="quiz-opt-text">${opt}</span>
              <span class="quiz-opt-sub hidden"></span>
            </span>
          </span>
          <span class="quiz-radio-icon"></span>
        </button>`)
      .join('');

    // Reset feedback box to Idle state (Mockup 5a)
    const fbCard = document.getElementById('quiz-feedback-card');
    fbCard.className = 'quiz-feedback-card';
    document.getElementById('quiz-feedback-head').innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
      <strong id="quiz-feedback-title">Ready to test your knowledge?</strong>`;
    document.getElementById('quiz-feedback-body').textContent =
      'Tap one answer above. You’ll discover what makes each traditional home unique.';

    // Lock Next button until user answers
    const nextBtn = document.getElementById('btn-quiz-next');
    nextBtn.disabled = true;
    document.getElementById('quiz-next-label').textContent =
      state.quizIndex === total - 1 ? 'See Results' : 'Next';
    document.getElementById('quiz-next-icon').innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
  }

  function selectQuizAnswer(optIdx) {
    if (state.quizSelectedOption !== null) return;
    state.quizSelectedOption = optIdx;

    const deck = QUIZZES[state.quizDeckId];
    const q = deck.questions[state.quizIndex];
    const isCorrect = optIdx === q.correctIndex;
    const letters = ['A', 'B', 'C', 'D'];

    if (isCorrect) state.quizScore += 1;

    state.quizHistory.push({
      question: q.question,
      chosen: q.options[optIdx],
      correct: q.options[q.correctIndex],
      isCorrect
    });

    // Style option cards exactly matching Mockups 5b & 5c
    document.querySelectorAll('#quiz-options-list .quiz-option-btn').forEach((btn, idx) => {
      btn.disabled = true;
      const sub = btn.querySelector('.quiz-opt-sub');
      const icon = btn.querySelector('.quiz-radio-icon');

      if (idx === q.correctIndex) {
        btn.classList.add('is-correct');
        sub.classList.remove('hidden');
        sub.textContent = idx === optIdx ? 'Your answer · Correct' : 'Correct answer';
        icon.textContent = '✓';
      } else if (idx === optIdx && !isCorrect) {
        btn.classList.add('is-wrong');
        sub.classList.remove('hidden');
        sub.textContent = 'Your answer · Incorrect';
        icon.textContent = '✕';
      }
    });

    // Style feedback card
    const fbCard = document.getElementById('quiz-feedback-card');
    const fbHead = document.getElementById('quiz-feedback-head');
    const fbBody = document.getElementById('quiz-feedback-body');

    if (isCorrect) {
      fbCard.className = 'quiz-feedback-card correct';
      fbHead.innerHTML = `
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
        <strong>Correct! ${q.options[q.correctIndex]}</strong>`;
      fbBody.textContent = q.explanation;
    } else {
      fbCard.className = 'quiz-feedback-card wrong';
      fbHead.innerHTML = `
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
        <strong>Not quite — keep learning!</strong>`;
      fbBody.textContent = `${letters[q.correctIndex]} · ${q.options[q.correctIndex]} is correct. ${q.explanation}`;
    }

    // Unlock Next button
    const nextBtn = document.getElementById('btn-quiz-next');
    nextBtn.disabled = false;
    document.getElementById('quiz-next-icon').innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>`;
  }

  function advanceQuiz() {
    const deck = QUIZZES[state.quizDeckId];
    if (state.quizIndex < deck.questions.length - 1) {
      state.quizIndex += 1;
      renderQuizQuestion();
    } else {
      // Save best score
      const prevBest = state.bestScores[state.quizDeckId] || 0;
      if (state.quizScore > prevBest) {
        state.bestScores[state.quizDeckId] = state.quizScore;
      }
      navigateTo('results');
    }
  }

  // ==================== VIEW 6: RESULTS SCREEN (Mockup 6) ====================
  function renderResultsScreen() {
    const deck = QUIZZES[state.quizDeckId];
    const total = deck.questions.length;
    const score = state.quizScore;
    const ratio = score / total;

    document.getElementById('results-score-number').textContent = `${score} / ${total}`;
    document.getElementById('results-correct-count').textContent = score;
    document.getElementById('results-total-count').textContent = total;

    const medallion = document.getElementById('results-house-medallion');
    medallion.innerHTML = getHouseSVG(deck.houseId || state.selectedHouseId, 145);

    let heading = 'Great job!';
    let msg = 'You have completed the quiz. Keep exploring and learn more about Malaysia’s traditional houses!';
    if (ratio === 1) {
      heading = 'Heritage Master!';
      msg = 'A perfect score! You have mastered the architectural craftsmanship of Malaysia’s traditional dwellings.';
    } else if (ratio < 0.6) {
      heading = 'Keep exploring!';
      msg = 'Revisit the 3D hotspots to discover more architectural clues, then try the quiz again!';
    }

    document.getElementById('results-heading').textContent = heading;
    document.getElementById('results-message').textContent = msg;

    document.getElementById('results-review-list').innerHTML = state.quizHistory
      .map(
        (item, idx) => `
        <div class="review-item ${item.isCorrect ? '' : 'wrong'}">
          <strong>Q${idx + 1}.</strong> ${item.question}<br/>
          <span>${item.isCorrect ? '✓' : '✕'} Your answer: <strong>${item.chosen}</strong>${item.isCorrect ? '' : ` · Correct: <strong>${item.correct}</strong>`}</span>
        </div>`
      )
      .join('');
  }

  // ==================== VIEW 7: PRINTABLE AR BOOK PAGES ====================
  function renderBookPages() {
    const stack = document.getElementById('book-pages-stack');
    if (!stack) return;

    stack.innerHTML = HOUSE_ORDER.map((id) => {
      const h = HOUSES[id];
      return `
        <article class="book-spread">
          <div class="book-spread-left">
            <span class="book-chapter-num">${h.chapter} · ${h.region}</span>
            <h2>${h.name}</h2>
            <p>${h.summary}</p>
            <ul class="book-hotspot-bullets">
              ${h.hotspots.map((hs) => `<li><strong>${hs.title} (${hs.malayTerm}):</strong> ${hs.description}</li>`).join('')}
            </ul>
            <div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn-primary btn-sm" data-action="scan" data-house="${id}">Scan This Page in AR</button>
              <button class="btn-outline-green btn-sm" data-action="explore" data-house="${id}">Inspect 3D Model</button>
            </div>
          </div>
          <div class="book-spread-right">
            <div class="ar-marker-frame">
              ${getHouseSVG(id, 168)}
              <span class="marker-id-label">AR TARGET · ${h.markerCode}</span>
            </div>
            <p class="marker-caption">
              High-contrast printed AR marker target for <strong>${h.name}</strong>. Keep flat and well-lit when scanning.
            </p>
          </div>
        </article>`;
    }).join('');
  }

  // ==================== MODALS ====================
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    // Persistent Header Navigation
    document.getElementById('btn-back').addEventListener('click', goBack);
    document.getElementById('btn-brand-home').addEventListener('click', () => navigateTo('home'));
    document.getElementById('btn-help').addEventListener('click', () => openModal('modal-howto'));

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => navigateTo(tab.dataset.nav));
    });

    // Home Screen Actions
    document.getElementById('btn-home-start').addEventListener('click', () => navigateTo('select'));
    document.getElementById('btn-home-howto').addEventListener('click', () => openModal('modal-howto'));
    document.getElementById('btn-home-about').addEventListener('click', () => openModal('modal-about'));
    document.getElementById('btn-home-open-book').addEventListener('click', () => navigateTo('book'));
    document.getElementById('btn-home-inspect-current').addEventListener('click', () => {
      navigateTo('explore', { houseId: state.homePreviewHouseId });
    });

    document.querySelectorAll('#home-preview-tabs .mini-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchHomePreviewHouse(tab.dataset.previewHouse));
    });

    // House Selection Mixed Quiz Button
    document.getElementById('btn-start-mixed-quiz').addEventListener('click', () => {
      navigateTo('quiz', { deckId: 'mixed' });
    });

    // Delegated card actions (Home, House Selection, AR Book)
    document.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) {
        const act = actionBtn.dataset.action;
        const houseId = actionBtn.dataset.house;
        if (act === 'explore') navigateTo('explore', { houseId });
        if (act === 'scan') navigateTo('scan', { houseId });
        return;
      }

      const scanTargetBtn = e.target.closest('[data-scan-house]');
      if (scanTargetBtn) {
        state.selectedHouseId = scanTargetBtn.dataset.scanHouse;
        renderScanTargetPills();
        startScanningSequence();
        return;
      }

      const sidebarHsBtn = e.target.closest('[data-open-hotspot]');
      if (sidebarHsBtn) {
        openHotspotPopup(sidebarHsBtn.dataset.openHotspot);
        return;
      }

      const quizOpt = e.target.closest('[data-opt-index]');
      if (quizOpt) {
        selectQuizAnswer(parseInt(quizOpt.dataset.optIndex, 10));
        return;
      }

      const closeModalBtn = e.target.closest('[data-close-modal]');
      if (closeModalBtn) {
        closeModal(closeModalBtn.dataset.closeModal);
        return;
      }

      if (e.target.classList.contains('modal-backdrop')) {
        e.target.classList.add('hidden');
      }
    });

    // Scanner Controls
    document.getElementById('btn-scan-detect-now').addEventListener('click', triggerScanRecognised);
    document.getElementById('btn-scan-simulate-fail').addEventListener('click', triggerScanNotDetected);
    document.getElementById('btn-scan-retry').addEventListener('click', startScanningSequence);
    document.getElementById('btn-toggle-real-camera').addEventListener('click', toggleScannerLiveCamera);

    // Explore 3D Controls
    document.querySelectorAll('#explore-house-switcher .switch-pill').forEach((pill) => {
      pill.addEventListener('click', () => selectExploreHouse(pill.dataset.house, false));
    });

    document.getElementById('btn-toggle-rotate').addEventListener('click', () => {
      if (!state.exploreViewer) return;
      const next = !state.exploreViewer.autoRotate;
      state.exploreViewer.setAutoRotate(next);
      updateRotateButtonUI(next);
    });

    document.getElementById('btn-reset-view').addEventListener('click', () => {
      closeHotspotPopup();
      if (state.exploreViewer) state.exploreViewer.resetView();
    });

    document.getElementById('btn-toggle-hotspots').addEventListener('click', (e) => {
      if (!state.exploreViewer) return;
      const next = !state.exploreViewer.showHotspots;
      state.exploreViewer.setHotspotsVisible(next);
      const btn = e.currentTarget;
      btn.classList.toggle('active', next);
      btn.setAttribute('aria-pressed', next ? 'true' : 'false');
    });

    document.getElementById('btn-rescan-page').addEventListener('click', () => {
      navigateTo('scan', { houseId: state.selectedHouseId });
    });

    document.getElementById('btn-env-studio').addEventListener('click', () => setExploreEnvironment('studio'));
    document.getElementById('btn-env-sunset').addEventListener('click', () => setExploreEnvironment('sunset'));
    document.getElementById('btn-env-ar').addEventListener('click', () => setExploreEnvironment('ar'));

    // Hotspot Popup Navigation
    document.getElementById('btn-popup-close').addEventListener('click', closeHotspotPopup);
    document.getElementById('btn-popup-prev').addEventListener('click', () => stepHotspot(-1));
    document.getElementById('btn-popup-next').addEventListener('click', () => stepHotspot(1));

    // Take Quiz from Explore
    document.getElementById('btn-explore-take-quiz').addEventListener('click', () => {
      navigateTo('quiz', { deckId: state.selectedHouseId });
    });

    // Quiz Controls
    document.querySelectorAll('#quiz-deck-switcher .deck-pill').forEach((pill) => {
      pill.addEventListener('click', () => startQuiz(pill.dataset.quiz));
    });
    document.getElementById('btn-quiz-next').addEventListener('click', advanceQuiz);

    // Results Controls
    document.getElementById('btn-results-retry').addEventListener('click', () => {
      navigateTo('quiz', { deckId: state.quizDeckId });
    });
    document.getElementById('btn-results-explore').addEventListener('click', () => navigateTo('select'));
    document.getElementById('btn-results-home').addEventListener('click', () => navigateTo('home'));
    document.getElementById('btn-results-home-top').addEventListener('click', () => navigateTo('home'));
    document.getElementById('btn-results-back').addEventListener('click', () => navigateTo('select'));

    // Printable Book
    document.getElementById('btn-print-book').addEventListener('click', () => window.print());

    // Keyboard Escape to close modals or popup
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal('modal-howto');
        closeModal('modal-about');
        if (state.activeHotspotId) closeHotspotPopup();
      }
    });
  }

  // ==================== BOOTSTRAP ====================
  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    navigateTo('home', { skipHistory: true });
  });
})(window.RumahKita);
