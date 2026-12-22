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
const MODEL_TARGET_HEIGHT = 2.6;
// Extra yaw applied to every model if it faces away from the camera.
const MODEL_YAW = 0;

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
let shownHouseId = null;
let sim = null;                 // { renderer, scene, camera, controls, houseId, hotspotEls:[] }
let detailOpen = false;

// Quiz state (Level 3)
let quiz = null;                // { deckId, index, score, answered }
let activeHouseId = null;       // house currently being explored (AR or sim)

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

  house.hotspots.forEach((h) => {
    const obj3d = new THREE.Object3D();
    obj3d.position.fromArray(h.position);
    model.add(obj3d);

    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'hotspot-btn hidden';
    el.setAttribute('aria-label', 'Learn about ' + h.title);
    el.textContent = '+';
    hotspotLayer.appendChild(el);

    hotspots.push({ owner, houseId, data: h, obj3d, el });
  });
}

/** Opens the bottom detail sheet for a hotspot. */
function openDetail(h) {
  detailOpen = true;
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
  detailCard.classList.add('hidden');
}

// Tap delegation — works for both AR-projected and sim-projected buttons.
hotspotLayer.addEventListener('click', (e) => {
  const btn = e.target.closest('.hotspot-btn');
  if (!btn) return;
  const entry = hotspots.find((h) => h.el === btn);
  if (entry) openDetail(entry.data);
});

// ---------------------------------------------------------------------------
// Model preparation
// ---------------------------------------------------------------------------

/**
 * Normalises a procedural house model: scales it to MODEL_TARGET_HEIGHT,
 * grounds it on the marker plane, centres it on the anchor origin, and
 * applies the configurable yaw.
 */
function prepareModel(houseId) {
  const model = MODEL_FACTORIES[houseId]();
  model.rotation.y = MODEL_YAW;

  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);

  const scale = MODEL_TARGET_HEIGHT / Math.max(size.y, 0.0001);
  model.scale.setScalar(scale);

  // Recompute after scaling, then ground + centre.
  const box2 = new THREE.Box3().setFromObject(model);
  const center = new THREE.Vector3();
  box2.getCenter(center);
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box2.min.y;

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
    if (!cam || !hotspotVisible(entry)) {
      el.classList.add('hidden');
      continue;
    }

    // World position of the hotspot anchor
    _v.setFromMatrixPosition(entry.obj3d.matrixWorld);

    // Reject points behind the camera (camera looks down -Z in view space)
    _view.copy(_v).applyMatrix4(cam.matrixWorldInverse);
    if (_view.z > -0.05) {
      el.classList.add('hidden');
      continue;
    }

    _v.project(cam);
    if (_v.z > 1) {
      el.classList.add('hidden');
      continue;
    }

    const x = (_v.x * 0.5 + 0.5) * w;
    const y = (-_v.y * 0.5 + 0.5) * h;

    // Keep buttons on-screen-ish; clamp slightly so they remain tappable
    el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    el.classList.remove('hidden');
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
    filterMinCF: 0.001,
    filterBeta: 1000
  });

  const { renderer, scene, camera } = mindarThree;
  arCamera = camera;

  // MindAR creates the renderer with alpha:true; force a fully transparent
  // clear colour so the live camera feed shows cleanly behind the 3D models.
  renderer.setClearAlpha(0);
  renderer.setPixelRatio(window.devicePixelRatio || 1);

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
    const model = prepareModel(houseId);
    anchor.group.add(model);
    attachHotspots(model, houseId, { kind: 'ar', index });

    anchor.onTargetFound = () => {
      tracked.add(houseId);
      setStatus(`Locked to marker: ${HOUSES[houseId].name}`, 'status-found');
      setHint('Marker locked — tap a <strong>+</strong> hotspot or explore the <strong>' + HOUSES[houseId].name + '</strong>.');
      showHouseCard(houseId);
      shownHouseId = houseId;
      refreshActiveHouse();
    };

    anchor.onTargetLost = () => {
      tracked.delete(houseId);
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
    bootOverlay.classList.remove('boot-starting');
    btn.disabled = false;
    bootMessage.textContent = 'Allow camera access to start scanning markers.';
    setStatus(`Camera error: ${err && err.message ? err.message : err}`, 'status-idle');
    showBootError(
      'Could not access the camera. Check permission and that the page is served over HTTPS or localhost. ' +
        '(' + (err && err.message ? err.message : err) + ')'
    );
  }
}

// ---------------------------------------------------------------------------
// Main loop — projects hotspot buttons + renders the sim view
// ---------------------------------------------------------------------------

function loop() {
  requestAnimationFrame(loop);
  if (sim) {
    sim.controls.update();
    sim.renderer.render(sim.scene, sim.camera);
  }
  updateHotspots();
}

// ---------------------------------------------------------------------------
// UI wiring
// ---------------------------------------------------------------------------

document.getElementById('btn-card-close').addEventListener('click', hideHouseCard);
document.getElementById('btn-detail-close').addEventListener('click', closeDetail);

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
  setStatus(`Camera error: ${err && err.message ? err.message : err}`, 'status-idle');
  showBootError(
    'Could not start the camera. ' +
      'Serve this folder over HTTPS or localhost and allow camera permission. ' +
      '(' + (err && err.message ? err.message : err) + ')'
  );
});
