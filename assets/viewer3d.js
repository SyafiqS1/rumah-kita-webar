/* ==========================================================================
   Rumah Kita — Interactive Three.js 3D & WebAR Viewer Controller
   Supports smooth OrbitControls, camera tweening, lighting presets,
   3D-to-2D hotspot projection, and transparent live WebAR camera overlay.
   ========================================================================== */

window.RumahKita = window.RumahKita || {};

(function (RK) {
  function createHouseModel(houseId) {
    if (houseId === 'melayu') return RK.Models.createRumahMelayu();
    if (houseId === 'negeri') return RK.Models.createRumahNegeriSembilan();
    if (houseId === 'panjang') return RK.Models.createRumahPanjang();
    return RK.Models.createRumahMelayu();
  }

  class HouseViewer3D {
    constructor(options) {
      this.container = options.container;
      this.hotspotOverlay = options.hotspotOverlay || null;
      this.onHotspotClick = options.onHotspotClick || null;
      this.enableHotspots = !!options.enableHotspots;

      this.currentHouseId = null;
      this.models = {};
      this.activeModel = null;
      this.hotspots = [];
      this.hotspotEls = [];
      this.activeHotspotId = null;
      this.visitedHotspots = new Set();
      this.showHotspots = true;
      this.autoRotate = !!options.autoRotate;
      this.envMode = 'studio'; // 'studio' | 'sunset' | 'ar'
      this.isRunning = false;
      this.rafId = null;

      // Smooth camera transition state
      this.tween = null;

      this._initThree();
      this._initResize();
    }

    _initThree() {
      const width = Math.max(300, this.container.clientWidth || 640);
      const height = Math.max(260, this.container.clientHeight || 460);

      this.scene = new THREE.Scene();

      this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 160);
      this.camera.position.set(11, 4.5, 11);

      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(width, height);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (THREE.sRGBEncoding) this.renderer.outputEncoding = THREE.sRGBEncoding;
      if (THREE.ACESFilmicToneMapping) {
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.08;
      }

      // Clear any previous canvas but keep hint/loading elements intact
      const existingCanvas = this.container.querySelector('canvas');
      if (existingCanvas) existingCanvas.remove();
      this.container.appendChild(this.renderer.domElement);

      // OrbitControls
      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.07;
      this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
      this.controls.minPolarAngle = 0.14;
      this.controls.minDistance = 4.2;
      this.controls.maxDistance = 32;
      this.controls.autoRotate = this.autoRotate;
      this.controls.autoRotateSpeed = 1.15;

      // Cancel camera tween if user starts dragging manually
      this.controls.addEventListener('start', () => {
        this.tween = null;
      });

      // Architectural Lighting Rig
      this.hemiLight = new THREE.HemisphereLight(0xfff9ef, 0xb8a389, 0.92);
      this.hemiLight.position.set(0, 24, 0);
      this.scene.add(this.hemiLight);

      this.keyLight = new THREE.DirectionalLight(0xfff4e0, 1.35);
      this.keyLight.position.set(13, 19, 14);
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.width = 2048;
      this.keyLight.shadow.mapSize.height = 2048;
      this.keyLight.shadow.camera.near = 2;
      this.keyLight.shadow.camera.far = 55;
      const d = 16;
      this.keyLight.shadow.camera.left = -d;
      this.keyLight.shadow.camera.right = d;
      this.keyLight.shadow.camera.top = d;
      this.keyLight.shadow.camera.bottom = -d;
      this.keyLight.shadow.bias = -0.00045;
      this.scene.add(this.keyLight);

      this.fillLight = new THREE.DirectionalLight(0xd8e8f8, 0.45);
      this.fillLight.position.set(-14, 9, -11);
      this.scene.add(this.fillLight);

      this.rimLight = new THREE.DirectionalLight(0xffdfba, 0.35);
      this.rimLight.position.set(0, 8, -16);
      this.scene.add(this.rimLight);

      this.setEnvironment('studio');
    }

    _initResize() {
      const doResize = () => {
        if (!this.container) return;
        const w = this.container.clientWidth;
        const h = this.container.clientHeight;
        if (w < 10 || h < 10) return;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
      };

      this._resizeHandler = doResize;
      window.addEventListener('resize', doResize);
      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(doResize);
        this._ro.observe(this.container);
      }
    }

    resize() {
      if (this._resizeHandler) this._resizeHandler();
    }

    loadHouse(houseId, immediate) {
      if (!RK.HOUSES[houseId]) return;

      if (this.activeModel) {
        this.scene.remove(this.activeModel);
      }

      if (!this.models[houseId]) {
        this.models[houseId] = createHouseModel(houseId);
      }

      this.currentHouseId = houseId;
      this.activeModel = this.models[houseId];
      this.scene.add(this.activeModel);

      // Update diorama visibility for AR mode
      this._applyDioramaVisibility();

      // Adjust OrbitControls bounds cleanly per house scale
      if (houseId === 'panjang') {
        this.controls.maxDistance = 36;
        this.controls.minDistance = 5.0;
      } else {
        this.controls.maxDistance = 26;
        this.controls.minDistance = 4.2;
      }

      // Build hotspot DOM markers
      this.activeHotspotId = null;
      this.hotspots = RK.HOUSES[houseId].hotspots || [];
      this._buildHotspotDOM();

      // Move camera to signature hero viewpoint matching the reference photo!
      const preset = RK.HOUSES[houseId].cameraPreset;
      if (immediate) {
        this.tween = null;
        this.camera.position.set(preset.position[0], preset.position[1], preset.position[2]);
        this.controls.target.set(preset.target[0], preset.target[1], preset.target[2]);
        this.controls.update();
      } else {
        this.flyTo(preset.position, preset.target, 700);
      }
    }

    resetView() {
      if (!this.currentHouseId) return;
      const preset = RK.HOUSES[this.currentHouseId].cameraPreset;
      this.flyTo(preset.position, preset.target, 650);
    }

    flyTo(posArr, targetArr, durationMs) {
      this.tween = {
        startTime: performance.now(),
        duration: durationMs || 650,
        fromPos: this.camera.position.clone(),
        toPos: new THREE.Vector3(posArr[0], posArr[1], posArr[2]),
        fromTarget: this.controls.target.clone(),
        toTarget: new THREE.Vector3(targetArr[0], targetArr[1], targetArr[2])
      };
    }

    setAutoRotate(enabled) {
      this.autoRotate = !!enabled;
      this.controls.autoRotate = this.autoRotate;
    }

    setHotspotsVisible(visible) {
      this.showHotspots = !!visible;
      if (this.hotspotOverlay) {
        this.hotspotOverlay.style.display = this.showHotspots ? 'block' : 'none';
      }
    }

    setActiveHotspot(hotspotId, visitedSet) {
      this.activeHotspotId = hotspotId || null;
      if (visitedSet) this.visitedHotspots = visitedSet;
      this.hotspotEls.forEach((item) => {
        item.el.classList.toggle('active', item.data.id === this.activeHotspotId);
        item.el.classList.toggle('visited', this.visitedHotspots.has(item.data.id));
      });
    }

    setEnvironment(mode) {
      this.envMode = mode;
      if (mode === 'sunset') {
        this.renderer.setClearColor(0x000000, 0);
        this.hemiLight.color.setHex(0xffd7a3);
        this.hemiLight.groundColor.setHex(0x6d563c);
        this.hemiLight.intensity = 0.85;
        this.keyLight.color.setHex(0xffb56b);
        this.keyLight.intensity = 1.65;
        this.keyLight.position.set(16, 8.5, 12);
        this.fillLight.color.setHex(0x88a8cc);
        this.fillLight.intensity = 0.42;
        this.renderer.toneMappingExposure = 1.12;
      } else if (mode === 'ar') {
        // Transparent canvas so live camera video shines cleanly behind the 3D house!
        this.renderer.setClearColor(0x000000, 0);
        this.hemiLight.color.setHex(0xffffff);
        this.hemiLight.groundColor.setHex(0x9a8c7a);
        this.hemiLight.intensity = 1.0;
        this.keyLight.color.setHex(0xfff8eb);
        this.keyLight.intensity = 1.38;
        this.keyLight.position.set(11, 18, 12);
        this.fillLight.color.setHex(0xe0ecff);
        this.fillLight.intensity = 0.48;
        this.renderer.toneMappingExposure = 1.08;
      } else {
        // Heritage Studio mode (clean light warm parchment studio)
        this.renderer.setClearColor(0x000000, 0);
        this.hemiLight.color.setHex(0xfff8ee);
        this.hemiLight.groundColor.setHex(0xa89278);
        this.hemiLight.intensity = 0.80;
        this.keyLight.color.setHex(0xfff2dc);
        this.keyLight.intensity = 1.24;
        this.keyLight.position.set(13, 19, 14);
        this.fillLight.color.setHex(0xd4e5f8);
        this.fillLight.intensity = 0.40;
        this.renderer.toneMappingExposure = 1.00;
      }
      this._applyDioramaVisibility();
    }

    _applyDioramaVisibility() {
      if (!this.activeModel) return;
      const ground = this.activeModel.getObjectByName('DioramaGround');
      if (ground) {
        ground.visible = this.envMode !== 'ar';
      }
    }

    _buildHotspotDOM() {
      if (!this.enableHotspots || !this.hotspotOverlay) return;
      this.hotspotOverlay.innerHTML = '';
      this.hotspotEls = [];

      this.hotspots.forEach((hs) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hotspot-pin';
        btn.setAttribute('aria-label', `Inspect ${hs.title}`);
        btn.innerHTML = `+<span class="pin-tooltip">${hs.title}</span>`;
        if (this.visitedHotspots.has(hs.id)) {
          btn.classList.add('visited');
        }
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.onHotspotClick) this.onHotspotClick(hs);
        });

        this.hotspotOverlay.appendChild(btn);
        this.hotspotEls.push({
          data: hs,
          vec: new THREE.Vector3(hs.position[0], hs.position[1], hs.position[2]),
          el: btn
        });
      });
    }

    _updateHotspotPositions() {
      if (!this.enableHotspots || !this.showHotspots || !this.hotspotOverlay) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      if (!w || !h) return;

      const proj = new THREE.Vector3();
      this.hotspotEls.forEach((item) => {
        proj.copy(item.vec);
        proj.project(this.camera);

        // Hide if behind camera plane
        if (proj.z > 1) {
          item.el.style.opacity = '0';
          item.el.style.pointerEvents = 'none';
          return;
        }

        const x = (proj.x * 0.5 + 0.5) * w;
        const y = (-proj.y * 0.5 + 0.5) * h;
        const inView = x > -24 && x < w + 24 && y > -24 && y < h + 24;

        item.el.style.left = `${x.toFixed(1)}px`;
        item.el.style.top = `${y.toFixed(1)}px`;
        item.el.style.opacity = inView ? '1' : '0';
        item.el.style.pointerEvents = inView ? 'auto' : 'none';
      });
    }

    start() {
      if (this.isRunning) return;
      this.isRunning = true;
      const animate = (now) => {
        if (!this.isRunning) return;
        this.rafId = requestAnimationFrame(animate);

        if (this.tween) {
          const tRaw = Math.min(1, (now - this.tween.startTime) / this.tween.duration);
          // Smooth cubic ease-out
          const ease = 1 - Math.pow(1 - tRaw, 3);
          this.camera.position.lerpVectors(this.tween.fromPos, this.tween.toPos, ease);
          this.controls.target.lerpVectors(this.tween.fromTarget, this.tween.toTarget, ease);
          if (tRaw >= 1) this.tween = null;
        }

        this.controls.update();
        this.renderer.render(this.scene, this.camera);
        this._updateHotspotPositions();
      };
      this.rafId = requestAnimationFrame(animate);
    }

    pause() {
      this.isRunning = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }
  }

  RK.HouseViewer3D = HouseViewer3D;
})(window.RumahKita);
