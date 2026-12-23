/* ==========================================================================
   Rumah Kita — WebAR Image-Tracking Experience (MindAR + Three.js)
   Level 1: scan markers → anchor procedural 3D houses.
   Level 2 (Discover): tappable "+" hotspot buttons projected onto key parts
   of the active house; tapping opens a bottom detail card.
   Also supports "Simulate Scan" — a camera-free 3D explorer with the same
   hotspot layer, for desktop / testing.
   ========================================================================== */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MindARThree } from 'mindar-image-three';

// Expose THREE globally so the legacy IIFE assets (models/textures) can use it.
window.THREE = THREE;

const RK = window.RumahKita;
const HOUSES = RK.HOUSES;
const QUIZZES = RK.QUIZZES || {};
const HOUSE_ORDER = RK.HOUSE_ORDER || Object.keys(HOUSES);

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

// Maps each target index inside assets/targets.mind to a house id.
// If the compiled .mind stores targets in a different order than the marker
// PNGs were authored, reorder this array to match.
const TARGET_HOUSES = ['melayu', 'negeri', 'panjang'];

const MODEL_FACTORIES = {
  melayu: () => RK.Models.createRumahMelayu(),
  negeri: () => RK.Models.createRumahNegeriSembilan(),
  panjang: () => RK.Models.createRumahPanjang()
};

// Uniform size the house is scaled to inside the anchor (world units).
const MODEL_TARGET_HEIGHT = 1.1;

// Per-house placement inside the MindAR anchor group.
//   scale    — multiplier on top of the auto normalisation to MODEL_TARGET_HEIGHT
//   position — offset in anchor space ([x, y, z]; marker centre is [0,0,0])
//   rotation — Euler XYZ in radians. rotation.x = PI/2 stands a Y-up model
//              upright on the flat marker plane (base on z = 0, top toward camera).
const HOUSE_CONFIG = {
  // rotation.x = PI/2 stands the Y-up model upright on the flat marker:
  // local base y=0 -> anchor z=0 (page plane), roof -> +Z (toward camera).
  // If it appears upside-down use -PI/2; if flat, check the sign again.
  // rotation = [tiltX, yawOnPage, rollZ]. tiltX=-PI/2 stands it upright;
  // yawOnPage spins the house around the marker normal (try PI, PI/2, -PI/2).
  melayu:  { scale: 1, position: [0, 0, 0], rotation: [Math.PI / 2, 0, 0] },
  negeri:  { scale: 1, position: [0, 0, 0], rotation: [Math.PI / 2, 0, 0] },
  panjang: { scale: 0.72, position: [0, 0, 0], rotation: [Math.PI / 2, 0, 0] }
};

// Pop-up animation duration (ms) when a marker is found.
const POP_DURATION = 350;

// Level 2 — the 3 key hotspot anchors shown per house (ids from data.js).
const AR_HOTSPOT_IDS = {
  melayu:  ['melayu-roof', 'melayu-stairs', 'melayu-stilts'],
  negeri:  ['negeri-gonjong', 'negeri-anjung', 'negeri-stilts'],
  panjang: ['panjang-roof', 'panjang-ruai', 'panjang-stilts']
};

// ---------------------------------------------------------------------------
// DOM refs
// ---------------------------------------------------------------------------
const container = document.getElementById('ar-container');
const statusPill = document.getElementById('scan-status');
const hintText = document.getElementById('hint-text');
const houseCard = document.getElementById('house-card');
const bootOverlay = document.getElementById('boot-overlay');
const bootMessage = document.getElementById('boot-message');

const hotspotLayer = document.getElementById('hotspot-layer');
const detailCard = document.getElementById('detail-card');
const simView = document.getElementById('sim-view');
const simPicker = document.getElementById('sim-picker');
const simPickerList = document.getElementById('sim-picker-list');
const btnSimulate = document.getElementById('btn-simulate');
const btnExitSim = document.getElementById('btn-exit-sim');
const btnQuiz = document.getElementById('btn-quiz');
const btnCardQuiz = document.getElementById('btn-card-quiz');
const quizOverlay = document.getElementById('quiz-overlay');

// ---------------------------------------------------------------------------
// Shared state
// ---------------------------------------------------------------------------

// Every hotspot button instance: { owner, houseId, data, obj3d, el }
// owner.kind === 'ar'   → visible while its anchor's target is tracked
// owner.kind === 'sim'  → visible only in simulate mode for owner.houseId
const hotspots = [];

const tracked = new Set();      // houseIds currently tracked by MindAR
const arAnims = new Map();      // houseId -> { model, start } pop-up animation state
let shownHouseId = null;
let sim = null;                 // { renderer, scene, camera, controls, houseId, hotspotEls:[] }
let detailOpen = false;

// Quiz state (Level 3)
let quiz = null;                // { deckId, index, score, answered }
let activeHouseId = null;       // house currently being explored (AR or sim)
let detailHouseId = null;       // house that owns the currently open detail card

// Scratch vectors (avoid per-frame allocation)
const _v = new THREE.Vector3();
const _view = new THREE.Vector3();

// ---------------------------------------------------------------------------
// HUD / card helpers
// ---------------------------------------------------------------------------

function setStatus(text, cls) {
  statusPill.textContent = text;
  statusPill.className = 'status-pill ' + (cls || 'status-idle');
}

function showBootError(msg) {
  bootMessage.textContent = msg;
  bootOverlay.classList.add('boot-error');
}

function setHint(html) {
  hintText.innerHTML = html;
}

const AR_HINT = 'Point your camera at a <strong>Rumah Kita marker</strong> to reveal its 3D house.';
const SIM_HINT = 'Drag to orbit · scroll to zoom · tap a <strong>+</strong> hotspot to learn more.';

/** Populates and reveals the house info card. */
function showHouseCard(houseId) {
  const house = HOUSES[houseId];
  if (!house) return;

  document.getElementById('card-chapter').textContent = house.chapter + ' · ' + house.markerCode;
  document.getElementById('card-name').textContent = house.name;
  document.getElementById('card-region').textContent = house.region;
  document.getElementById('card-summary').textContent = house.summary;

  const specsEl = document.getElementById('card-specs');
  specsEl.innerHTML = '';
  house.specs.forEach((s) => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${s.label}:</strong> ${s.value}`;
    specsEl.appendChild(li);
  });

  const hsEl = document.getElementById('card-hotspots');
  hsEl.innerHTML = '';
  house.hotspots.forEach((h) => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${h.title}</strong> <span class="hs-term">${h.malayTerm}</span>`;
    hsEl.appendChild(li);
  });

  houseCard.classList.remove('hidden');
}

function hideHouseCard() {
  houseCard.classList.add('hidden');
}

/** Recomputes which house is active and toggles the Take Quiz button. */
function refreshActiveHouse() {
  activeHouseId = sim ? sim.houseId : shownHouseId;
  btnQuiz.classList.toggle('hidden', !activeHouseId || !QUIZZES[activeHouseId]);
}

// ---------------------------------------------------------------------------
// Level 2 — hotspot buttons + detail card
// ---------------------------------------------------------------------------

/**
 * Attaches invisible anchor Object3Ds for every hotspot in the house's data
 * to `model`, creates the matching "+" DOM buttons, and registers them.
 * Hotspot `position` values are in the model's local (unscaled) space, so
 * they inherit the model's scale/offset automatically.
 */
function attachHotspots(model, houseId, owner) {
  const house = HOUSES[houseId];
  if (!house) return;

  // Level 2 spec: 3 key anchors per house (roof / entrance-veranda / raised floor).
  const wanted = AR_HOTSPOT_IDS[houseId];
  const spots = wanted
    ? house.hotspots.filter((h) => wanted.includes(h.id))
    : house.hotspots;

  spots.forEach((h) => {
    // Invisible anchor point riding on the house mesh (inherits scale/rotation).
    const obj3d = new THREE.Object3D();
    obj3d.position.fromArray(h.position);
    model.add(obj3d);

    // Invisible pick sphere so taps on the 3D house part can be raycast.
    const pick = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 8, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    pick.position.copy(obj3d.position);
    model.add(pick);

    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'hotspot-btn hidden';
    el.setAttribute('aria-label', 'Learn about ' + h.title);
    el.textContent = '+';
    hotspotLayer.appendChild(el);

    hotspots.push({ owner, houseId, data: h, obj3d, pick, el });
  });
}

/** Opens the bottom detail sheet for a hotspot. */
function openDetail(h, houseId) {
  detailOpen = true;
  detailHouseId = houseId || null;
  document.getElementById('detail-category').textContent = h.category || '';
  document.getElementById('detail-title').textContent = h.title;
  document.getElementById('detail-term').textContent = h.malayTerm || '';
  document.getElementById('detail-desc').textContent = h.description || '';

  const tagsEl = document.getElementById('detail-tags');
  tagsEl.innerHTML = '';
  (h.tags || []).forEach((t) => {
    const chip = document.createElement('span');
    chip.className = 'tag-chip';
    chip.textContent = t;
    tagsEl.appendChild(chip);
  });

  detailCard.classList.remove('hidden');
}

function closeDetail() {
  detailOpen = false;
  detailHouseId = null;
  detailCard.classList.add('hidden');
}

// Tap delegation — works for both AR-projected and sim-projected buttons.
hotspotLayer.addEventListener('click', (e) => {
  const btn = e.target.closest('.hotspot-btn');
  if (!btn) return;
  const entry = hotspots.find((h) => h.el === btn);
  if (entry) openDetail(entry.data, entry.houseId);
});

// Level 2 — raycast taps on the 3D house itself (AR mode only).
// Invisible pick spheres at each anchor point are intersected against the
// live MindAR camera; the AR video/canvas stays visible above the card.
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();



container.addEventListener('pointerdown', (e) => {
  if (sim || !arCamera) return;

  const rect = container.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, arCamera);

  const picks = hotspots
    .filter((h) => h.owner.kind === 'ar' && tracked.has(h.houseId))
    .map((h) => h.pick);
  if (!picks.length) return;

  const hits = raycaster.intersectObjects(picks, false);
  if (!hits.length) return;
  const entry = hotspots.find((h) => h.pick === hits[0].object);
  if (entry) openDetail(entry.data, entry.houseId);
});

// ---------------------------------------------------------------------------
// Model preparation
// ---------------------------------------------------------------------------

/**
 * Normalises a procedural house model: scales it to MODEL_TARGET_HEIGHT,
 * grounds it on the marker plane, centres it on the anchor origin, and
 * applies the configurable yaw.
 */
function prepareModel(houseId, forAnchor = false) {
  const cfg = HOUSE_CONFIG[houseId] || {};
  const model = MODEL_FACTORIES[houseId]();

  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);

  const scale = (MODEL_TARGET_HEIGHT / Math.max(size.y, 0.0001)) * (cfg.scale || 1);
  model.scale.setScalar(scale);

  // Recompute after scaling, then ground + centre in the model's local space
  // (local min.y = 0 becomes anchor z = 0 once rotation.x = PI/2 is applied).
  const box2 = new THREE.Box3().setFromObject(model);
  const center = new THREE.Vector3();
  box2.getCenter(center);
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box2.min.y;

  // Anchor-space orientation/offset from HOUSE_CONFIG (AR anchors only —
  // the Simulate explorer uses its own Y-up scene and camera preset).
  if (forAnchor) {
    const rot = cfg.rotation || [0, 0, 0];
    model.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    if (cfg.position) model.position.add(new THREE.Vector3().fromArray(cfg.position));
  }

  // Models are fully static — bake each child's local matrix once and stop
  // Three.js recomposing hundreds of matrices every frame. The root `model`
  // keeps matrixAutoUpdate on because the pop animation scales it.
  model.traverse((o) => {
    if (o !== model) {
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    }
  });

  return model;
}

// ---------------------------------------------------------------------------
// Per-frame hotspot projection
// ---------------------------------------------------------------------------

function hotspotVisible(entry) {
  // Simulate mode takes over the whole screen — only its hotspots show.
  if (sim) return entry.owner.kind === 'sim' && sim.houseId === entry.houseId;
  return entry.owner.kind === 'ar' && tracked.has(entry.houseId);
}

function activeCamera() {
  if (sim) return sim.camera;
  return arCamera;
}

let arCamera = null;
let mindarThree = null;   // created up-front; camera starts on user gesture
let camStarted = false;

function updateHotspots() {
  const cam = activeCamera();
  const w = window.innerWidth;
  const h = window.innerHeight;

  for (const entry of hotspots) {
    const el = entry.el;
    let tx = null;

    if (cam && hotspotVisible(entry)) {
      // World position of the hotspot anchor
      _v.setFromMatrixPosition(entry.obj3d.matrixWorld);

      // Reject points behind the camera (camera looks down -Z in view space)
      _view.copy(_v).applyMatrix4(cam.matrixWorldInverse);
      if (_view.z <= -0.05) {
        _v.project(cam);
        if (_v.z <= 1) {
          const x = (_v.x * 0.5 + 0.5) * w;
          const y = (-_v.y * 0.5 + 0.5) * h;
          // Keep buttons on-screen-ish; clamp slightly so they remain tappable
          tx = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        }
      }
    }

    // Only touch the DOM when visibility or position actually changed —
    // avoids style recalc/layout thrash every frame.
    const visible = tx !== null;
    if (visible !== entry._vis) {
      entry._vis = visible;
      el.classList.toggle('hidden', !visible);
    }
    if (tx !== null && tx !== entry._tx) {
      entry._tx = tx;
      el.style.transform = tx;
    }
  }
}

// ---------------------------------------------------------------------------
// Level 2 — Simulate Scan mode
// ---------------------------------------------------------------------------

function buildSimPicker() {
  simPickerList.innerHTML = '';
  HOUSE_ORDER.forEach((id) => {
    const house = HOUSES[id];
    if (!house || !MODEL_FACTORIES[id]) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sim-house-btn';
    btn.innerHTML = `<strong>${house.name}</strong><span>${house.subtitle}</span>`;
    btn.addEventListener('click', () => startSim(id));
    simPickerList.appendChild(btn);
  });
}

function startSim(houseId) {
  exitSim(); // clear any previous sim session
  simPicker.classList.add('hidden');

  const width = simView.clientWidth || window.innerWidth;
  const height = simView.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a140f);

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 200);
  const preset = HOUSES[houseId].cameraPreset || { position: [10, 5, 10], target: [0, 1.5, 0] };
  camera.position.fromArray(preset.position);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  simView.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.fromArray(preset.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 + 0.15;
  controls.update();

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const key = new THREE.DirectionalLight(0xfff2e0, 1.5);
  key.position.set(6, 10, 8);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.55);
  fill.position.set(-6, 5, -4);
  scene.add(fill);

  // Subtle ground grid for spatial reference
  const grid = new THREE.GridHelper(30, 30, 0x4a3a2c, 0x2c221a);
  grid.position.y = 0.01;
  scene.add(grid);

  const model = prepareModel(houseId);
  scene.add(model);
  attachHotspots(model, houseId, { kind: 'sim', houseId });

  sim = { renderer, scene, camera, controls, houseId };

  simView.classList.remove('hidden');
  btnExitSim.classList.remove('hidden');
  btnSimulate.classList.add('hidden');
  document.getElementById('btn-reset-view').classList.add('hidden');

  setStatus(HOUSES[houseId].name + ' — Simulate', 'status-found');
  setHint(SIM_HINT);
  showHouseCard(houseId);
  refreshActiveHouse();
}

function exitSim() {
  if (!sim) {
    simView.classList.add('hidden');
    btnExitSim.classList.add('hidden');
    return;
  }
  sim.controls.dispose();
  sim.renderer.dispose();
  sim.renderer.domElement.remove();
  sim = null;

  // Remove sim hotspot buttons
  for (let i = hotspots.length - 1; i >= 0; i--) {
    if (hotspots[i].owner.kind === 'sim') {
      hotspots[i].el.remove();
      hotspots.splice(i, 1);
    }
  }

  simView.classList.add('hidden');
  btnExitSim.classList.add('hidden');
  btnSimulate.classList.remove('hidden');
  document.getElementById('btn-reset-view').classList.remove('hidden');

  closeDetail();
  hideHouseCard();
  if (!tracked.size) {
    setStatus('Scanning...', 'status-idle');
    setHint(AR_HINT);
  }
  refreshActiveHouse();
}

// ---------------------------------------------------------------------------
// Level 3 — Challenge quiz
// ---------------------------------------------------------------------------

function openQuiz(houseId) {
  const deck = QUIZZES[houseId];
  if (!deck || !deck.questions || !deck.questions.length) return;

  quiz = { deckId: houseId, index: 0, score: 0, answered: false };
  quizOverlay.classList.remove('hidden');
  document.getElementById('quiz-title').textContent = deck.title || 'Quiz';
  document.getElementById('quiz-question-view').classList.remove('hidden');
  document.getElementById('quiz-results-view').classList.add('hidden');
  renderQuestion();
}

function closeQuiz() {
  quizOverlay.classList.add('hidden');
  quiz = null;
}

function renderQuestion() {
  const deck = QUIZZES[quiz.deckId];
  const q = deck.questions[quiz.index];
  const total = deck.questions.length;

  quiz.answered = false;

  document.getElementById('quiz-progress-text').textContent =
    `Question ${quiz.index + 1} of ${total}`;
  document.getElementById('quiz-progress-fill').style.width =
    `${((quiz.index) / total) * 100}%`;
  document.getElementById('quiz-score-chip').textContent = `Score: ${quiz.score}`;
  document.getElementById('quiz-question').textContent = q.question;
  document.getElementById('quiz-explanation').classList.add('hidden');
  document.getElementById('btn-quiz-next').classList.add('hidden');

  const optsEl = document.getElementById('quiz-options');
  optsEl.innerHTML = '';
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-option';
    btn.innerHTML = `<span class="quiz-option-key">${'ABCD'[i]}</span><span>${opt}</span>`;
    btn.addEventListener('click', () => selectAnswer(i));
    optsEl.appendChild(btn);
  });
}

function selectAnswer(selectedIndex) {
  if (!quiz || quiz.answered) return;
  quiz.answered = true;

  const deck = QUIZZES[quiz.deckId];
  const q = deck.questions[quiz.index];
  const correct = q.correctIndex;
  const isCorrect = selectedIndex === correct;
  if (isCorrect) quiz.score += 1;

  const opts = document.querySelectorAll('#quiz-options .quiz-option');
  opts.forEach((btn, i) => {
    btn.disabled = true;
    if (i === correct) btn.classList.add('is-correct');
    else if (i === selectedIndex) btn.classList.add('is-wrong');
    else btn.classList.add('is-dim');
  });

  const expl = document.getElementById('quiz-explanation');
  expl.textContent = (isCorrect ? 'Correct — ' : 'Not quite — ') + (q.explanation || '');
  expl.classList.toggle('explanation-correct', isCorrect);
  expl.classList.toggle('explanation-wrong', !isCorrect);
  expl.classList.remove('hidden');

  document.getElementById('quiz-score-chip').textContent = `Score: ${quiz.score}`;
  const nextBtn = document.getElementById('btn-quiz-next');
  nextBtn.textContent = quiz.index + 1 >= deck.questions.length ? 'See Results' : 'Next';
  nextBtn.classList.remove('hidden');
}

function advanceQuiz() {
  if (!quiz) return;
  const total = QUIZZES[quiz.deckId].questions.length;
  quiz.index += 1;
  if (quiz.index >= total) showQuizResults();
  else renderQuestion();
}

function showQuizResults() {
  const deck = QUIZZES[quiz.deckId];
  const total = deck.questions.length;
  const pct = quiz.score / total;

  document.getElementById('quiz-question-view').classList.add('hidden');
  document.getElementById('quiz-results-view').classList.remove('hidden');
  document.getElementById('quiz-final-score').textContent = `${quiz.score} / ${total}`;

  const msg = document.getElementById('quiz-result-msg');
  if (pct === 1) msg.textContent = 'Perfect score! You know your Malaysian houses inside out.';
  else if (pct >= 0.6) msg.textContent = 'Great job! A little more exploring and you will ace it.';
  else msg.textContent = 'Good try! Explore the hotspots again and retry the quiz.';
}

// ---------------------------------------------------------------------------
// MindAR bootstrap
// ---------------------------------------------------------------------------

async function startAR() {
  mindarThree = new MindARThree({
    container,
    imageTargetSrc: 'assets/targets.mind',
    maxTrack: 3,
    uiLoading: 'no',
    uiScanning: 'no',
    uiError: 'no',
    filterMinCF: 0.0001,
    filterBeta: 0.001,
    warmupTolerance: 0 // fire onTargetFound on the first confident detection
  });

  const { renderer, scene, camera } = mindarThree;
  arCamera = camera;

  // MindAR creates the renderer with alpha:true; force a fully transparent
  // clear colour so the live camera feed shows cleanly behind the 3D models.
  renderer.setClearAlpha(0);
  // Cap pixel ratio — phones report dpr 3+, which triples fill cost for
  // little visible gain on a camera-backed AR view.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  // Soft ambient + key light so the procedural models read well outdoors.
  scene.add(new THREE.AmbientLight(0xffffff, 0.85));
  const key = new THREE.DirectionalLight(0xfff2e0, 1.4);
  key.position.set(4, 8, 6);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
  fill.position.set(-5, 4, -3);
  scene.add(fill);

  TARGET_HOUSES.forEach((houseId, index) => {
    if (!MODEL_FACTORIES[houseId]) return;

    const anchor = mindarThree.addAnchor(index);
    const model = prepareModel(houseId, true);
    anchor.group.add(model);
    attachHotspots(model, houseId, { kind: 'ar', index });

    // Pop-up animation bookkeeping: start = performance.now() timestamp,
    // -1 = idle/hidden, -2 = finished.
    model.userData.baseScale = model.scale.x;
    model.scale.setScalar(0);
    arAnims.set(houseId, { model, start: -1 });

    anchor.onTargetFound = () => {
      tracked.add(houseId);
      const anim = arAnims.get(houseId);
      if (anim) anim.start = performance.now();
      setStatus(`Locked: ${HOUSES[houseId].name}`, 'status-found');
      setHint('Marker locked — tap a <strong>+</strong> hotspot or explore the <strong>' + HOUSES[houseId].name + '</strong>.');
      showHouseCard(houseId);
      shownHouseId = houseId;
      refreshActiveHouse();
    };

    anchor.onTargetLost = () => {
      tracked.delete(houseId);
      const anim = arAnims.get(houseId);
      if (anim) {
        anim.start = -1;
        anim.model.scale.setScalar(0); // hide cleanly until re-scanned
      }
      if (shownHouseId === houseId) {
        shownHouseId = tracked.size ? [...tracked][tracked.size - 1] : null;
        if (shownHouseId) showHouseCard(shownHouseId);
        else {
          hideHouseCard();
          if (!sim) {
            setStatus('Scanning...', 'status-idle');
            setHint(AR_HINT);
          }
        }
      }
      refreshActiveHouse();
    };
  });

  // Camera is started later by the "Enable Live Cam" button (user gesture).
  setStatus('Tap "Enable Live Cam" to begin', 'status-idle');
}

/** Starts the camera + tracking loop. Called from the Enable Live Cam button. */
async function enableCamera() {
  if (!mindarThree || camStarted) return;

  const btn = document.getElementById('btn-enable-cam');
  btn.disabled = true;
  bootOverlay.classList.remove('boot-error');
  bootOverlay.classList.add('boot-starting');
  bootMessage.textContent = 'Starting camera…';

  try {
    await mindarThree.start();
    camStarted = true;
    bootOverlay.classList.add('hidden');
    setStatus('Scanning...', 'status-idle');
    setHint(AR_HINT);
  } catch (err) {
    console.error('Camera failed to start:', err);
    const msg = err && err.message ? err.message : String(err);
    bootOverlay.classList.add('hidden');
    setStatus(`Camera error: ${msg}`, 'status-idle');
    setHint('Camera unavailable — use <strong>Simulate Scan</strong> to explore without a camera.');
  }
}

// ---------------------------------------------------------------------------
// Main loop — projects hotspot buttons + renders the sim view
// ---------------------------------------------------------------------------

function loop() {
  requestAnimationFrame(loop);
  // MindAR only tracks targets — WE must render the scene every frame.
  if (camStarted && mindarThree) {
    mindarThree.renderer.render(mindarThree.scene, mindarThree.camera);
  }
  if (sim) {
    sim.controls.update();
    sim.renderer.render(sim.scene, sim.camera);
  }
  updatePopAnims();
  updateHotspots();
}

/** Drives the 0 → 1 easeOutBack pop-up scale for tracked AR models. */
function updatePopAnims() {
  const now = performance.now();
  arAnims.forEach((anim, houseId) => {
    if (anim.start < 0 || !tracked.has(houseId)) return;
    const k = Math.min(1, (now - anim.start) / POP_DURATION);
    // easeOutBack — slight overshoot for a playful "pop" onto the marker
    const c1 = 1.0; // softer overshoot so it doesn't look oversized at first
    const c3 = c1 + 1;
    const e = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
    anim.model.scale.setScalar(anim.model.userData.baseScale * e);
    if (k >= 1) anim.start = -2; // finished — leave final scale in place
  });
}

// ---------------------------------------------------------------------------
// UI wiring
// ---------------------------------------------------------------------------

document.getElementById('btn-card-close').addEventListener('click', hideHouseCard);
document.getElementById('btn-detail-close').addEventListener('click', closeDetail);
document.getElementById('btn-detail-quiz').addEventListener('click', () => {
  const id = detailHouseId;
  closeDetail();
  if (id) openQuiz(id);
});

// Level 3 — quiz wiring
function launchQuiz() {
  if (activeHouseId) openQuiz(activeHouseId);
}
btnQuiz.addEventListener('click', launchQuiz);
btnCardQuiz.addEventListener('click', launchQuiz);
document.getElementById('btn-card-explore').addEventListener('click', () => {
  if (activeHouseId) startSim(activeHouseId); // opens the full 3D model page
});
document.getElementById('btn-quiz-close').addEventListener('click', closeQuiz);
document.getElementById('btn-quiz-next').addEventListener('click', advanceQuiz);
document.getElementById('btn-quiz-retry').addEventListener('click', () => {
  if (quiz) openQuiz(quiz.deckId);
});
document.getElementById('btn-quiz-other').addEventListener('click', () => {
  const wasSim = !!sim;
  closeQuiz();
  if (wasSim) {
    exitSim();
    buildSimPicker();
    simPicker.classList.remove('hidden');
  } else {
    setHint('Scan a different marker to explore another house, or press <strong>Simulate Scan</strong>.');
  }
});
document.getElementById('btn-quiz-home').addEventListener('click', () => {
  closeQuiz();
  if (sim) exitSim();
  hideHouseCard();
  closeDetail();
  setStatus('Scanning...', 'status-idle');
  setHint(AR_HINT);
});

btnSimulate.addEventListener('click', () => {
  buildSimPicker();
  simPicker.classList.remove('hidden');
});
document.getElementById('btn-sim-cancel').addEventListener('click', () => {
  simPicker.classList.add('hidden');
});
btnExitSim.addEventListener('click', exitSim);

document.getElementById('btn-reset-view').addEventListener('click', () => {
  hideHouseCard();
  closeDetail();
  if (!sim) {
    setStatus('Scanning...', 'status-idle');
    setHint(AR_HINT);
  }
});

// Handle window resizes for the sim renderer
window.addEventListener('resize', () => {
  if (!sim) return;
  const w = simView.clientWidth || window.innerWidth;
  const h = simView.clientHeight || window.innerHeight;
  sim.camera.aspect = w / h;
  sim.camera.updateProjectionMatrix();
  sim.renderer.setSize(w, h);
});

// "No camera?" escape hatch — lets users into Simulate Scan without AR.
document.getElementById('btn-skip-cam').addEventListener('click', () => {
  bootOverlay.classList.add('hidden');
  setStatus('Simulate mode — pick a house below', 'status-idle');
  setHint('Press <strong>Simulate Scan</strong> to explore a house in 3D without a camera.');
});

document.getElementById('btn-enable-cam').addEventListener('click', enableCamera);

loop();
buildSimPicker();
startAR().catch((err) => {
  console.error('MindAR failed to start:', err);
  const msg = err && err.message ? err.message : String(err);
  bootOverlay.classList.add('hidden');
  setStatus(`Camera error: ${msg}`, 'status-idle');
  setHint('AR engine failed to load — use <strong>Simulate Scan</strong> instead.');
});
