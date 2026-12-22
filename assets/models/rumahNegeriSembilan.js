/* ==========================================================================
   Rumah Kita — 3D Model 2: Rumah Negeri Sembilan (Minangkabau Rumah Gadang)
   Closely follows Reference Image 2:
   - Iconic 5-spire sweeping curved buffalo-horn roofs (Bumbung Gonjong)
   - Bold golden-yellow curved ridge/edge trim & thick eave/floor fascia beams
   - Matte ebony-black timber walls + vivid crimson red structural stilts
   - Projecting central Anjung pavilion with red-and-white arched gable slats
   - 5 symmetrical white-framed carved Minangkabau ukiran panels across facade
   - Light grey stone-paved courtyard plinth & diagonal yellow-stringer staircase
   ========================================================================== */

window.RumahKita = window.RumahKita || {};
window.RumahKita.Models = window.RumahKita.Models || {};

window.RumahKita.Models.createRumahNegeriSembilan = function () {
  const T = window.RumahKita.Textures;
  const root = new THREE.Group();
  root.name = 'RumahNegeriSembilan';

  // ==================== MATERIALS ====================
  const roofMat = new THREE.MeshStandardMaterial({
    map: T.createRoofShingleTexture({
      base: '#373530',
      rows: 34,
      cols: 28,
      repeatX: 2.5,
      repeatY: 2.5,
      seed: 61
    }),
    roughness: 0.78,
    metalness: 0.1,
    side: THREE.DoubleSide
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe8ad06,
    roughness: 0.34,
    metalness: 0.22
  });

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xa6100e,
    roughness: 0.46,
    metalness: 0.06
  });

  const blackWallMat = new THREE.MeshStandardMaterial({
    map: T.createWoodPlankTexture({
      base: '#1B1A1D',
      seam: 'rgba(0, 0, 0, 0.55)',
      planks: 18,
      variation: 5,
      repeatX: 2,
      repeatY: 1,
      seed: 88
    }),
    roughness: 0.74,
    metalness: 0.05
  });

  const whiteSlatMat = new THREE.MeshStandardMaterial({
    map: T.createWoodPlankTexture({
      base: '#F5F3EE',
      seam: 'rgba(130, 125, 118, 0.45)',
      planks: 24,
      variation: 4,
      repeatX: 1,
      repeatY: 1,
      seed: 95
    }),
    roughness: 0.72,
    metalness: 0.02
  });

  const ukiranMat = new THREE.MeshStandardMaterial({
    map: T.createMinangkabauUkiranTexture(),
    roughness: 0.55,
    metalness: 0.05
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: T.createStonePaverTexture(5, 3),
    roughness: 0.88,
    metalness: 0.02
  });

  const stoneEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xbcb8af,
    roughness: 0.9
  });

  const darkPlinthMat = new THREE.MeshStandardMaterial({
    color: 0x262320,
    roughness: 0.8
  });

  // ==================== HELPERS ====================
  function addBox(w, h, d, mat, x, y, z, parent) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    (parent || root).add(mesh);
    return mesh;
  }

  function addTubeAlongPoints(points, radius, mat) {
    const curve = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(curve, Math.max(20, points.length * 2), radius, 8, false);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    root.add(mesh);
    return mesh;
  }

  // Builds a smooth parametric curved saddle/gonjong roof section (running along X)
  // Supports both symmetric central roof AND asymmetric left/right sweeping wing roofs!
  function buildSweptSaddleRoof(cfg) {
    const {
      xStartEave, xEndEave,
      xStartPeak, xEndPeak,
      yEave,
      yPeakStart, yPeakMid, yPeakEnd,
      halfDepthEave,
      halfDepthRidge,
      zCenter,
      concavity,
      closeLeftGable,
      closeRightGable,
      goldLeftEdge,
      goldRightEdge,
      goldRidge
    } = cfg;

    const segU = 28;
    const segV = 14;
    const zc = zCenter || 0;
    const conc = concavity !== undefined ? concavity : 0.42;

    function evalRidge(u) {
      // Quadratic interpolation through (0, yPeakStart), (0.5, yPeakMid), (1, yPeakEnd)
      // Lagrange quadratic basis for u in [0, 1]
      const b0 = (1 - u) * (1 - 2 * u);
      const b1 = 4 * u * (1 - u);
      const b2 = u * (2 * u - 1);
      const x = xStartPeak + (xEndPeak - xStartPeak) * u;
      const y = b0 * yPeakStart + b1 * yPeakMid + b2 * yPeakEnd;
      return { x, y };
    }

    function evalEave(u) {
      const x = xStartEave + (xEndEave - xStartEave) * u;
      return { x, y: yEave };
    }

    // Build front (side = +1) and back (side = -1) curved roof planes
    [1, -1].forEach((side) => {
      const positions = [];
      const uvs = [];
      const indices = [];

      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const r = evalRidge(u);
        const e = evalEave(u);

        for (let iv = 0; iv <= segV; iv++) {
          const v = iv / segV; // 0 at ridge, 1 at eave
          // Graceful concave sag along roof slope
          const sag = Math.sin(v * Math.PI) * conc * (1 + 0.25 * Math.abs(u - 0.5));
          const px = r.x + (e.x - r.x) * v;
          const py = r.y + (e.y - r.y) * v - sag;
          const pz = zc + side * (halfDepthRidge + (halfDepthEave - halfDepthRidge) * Math.pow(v, 0.92));

          positions.push(px, py, pz);
          uvs.push(u * 2.4, v * 2.0);
        }
      }

      for (let iu = 0; iu < segU; iu++) {
        for (let iv = 0; iv < segV; iv++) {
          const a = iu * (segV + 1) + iv;
          const b = (iu + 1) * (segV + 1) + iv;
          const c = (iu + 1) * (segV + 1) + (iv + 1);
          const d = iu * (segV + 1) + (iv + 1);
          if (side === 1) {
            indices.push(a, d, b, b, d, c);
          } else {
            indices.push(a, b, d, b, c, d);
          }
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, roofMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);

      // Gold trim along curved left & right gable verges!
      if (goldLeftEdge) {
        const pts = [];
        const r0 = evalRidge(0);
        const e0 = evalEave(0);
        for (let iv = 0; iv <= segV; iv++) {
          const v = iv / segV;
          const sag = Math.sin(v * Math.PI) * conc * 1.125;
          pts.push(new THREE.Vector3(
            r0.x + (e0.x - r0.x) * v,
            r0.y + (e0.y - r0.y) * v - sag,
            zc + side * (halfDepthRidge + (halfDepthEave - halfDepthRidge) * Math.pow(v, 0.92))
          ));
        }
        addTubeAlongPoints(pts, 0.068, goldMat);
      }

      if (goldRightEdge) {
        const pts = [];
        const r1 = evalRidge(1);
        const e1 = evalEave(1);
        for (let iv = 0; iv <= segV; iv++) {
          const v = iv / segV;
          const sag = Math.sin(v * Math.PI) * conc * 1.125;
          pts.push(new THREE.Vector3(
            r1.x + (e1.x - r1.x) * v,
            r1.y + (e1.y - r1.y) * v - sag,
            zc + side * (halfDepthRidge + (halfDepthEave - halfDepthRidge) * Math.pow(v, 0.92))
          ));
        }
        addTubeAlongPoints(pts, 0.068, goldMat);
      }
    });

    // Gold curved ridge spine
    if (goldRidge !== false) {
      const rPts = [];
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const r = evalRidge(u);
        rPts.push(new THREE.Vector3(r.x, r.y + 0.03, zc));
      }
      addTubeAlongPoints(rPts, 0.06, goldMat);
    }

    // Close curved triangular gable end walls (left u=0, right u=1) so roof is completely solid from side views!
    function closeEnd(uVal, mat) {
      const r = evalRidge(uVal);
      const e = evalEave(uVal);
      const positions = [];
      const indices = [];

      // Vertex 0: center bottom
      positions.push(e.x, yEave, zc);
      // Front curve vertices 1..segV+1
      for (let iv = 0; iv <= segV; iv++) {
        const v = iv / segV;
        const sag = Math.sin(v * Math.PI) * conc * 1.125;
        positions.push(
          r.x + (e.x - r.x) * v,
          r.y + (e.y - r.y) * v - sag,
          zc + (halfDepthRidge + (halfDepthEave - halfDepthRidge) * Math.pow(v, 0.92))
        );
      }
      // Back curve vertices segV+2 .. 2*segV+2
      for (let iv = 0; iv <= segV; iv++) {
        const v = iv / segV;
        const sag = Math.sin(v * Math.PI) * conc * 1.125;
        positions.push(
          r.x + (e.x - r.x) * v,
          r.y + (e.y - r.y) * v - sag,
          zc - (halfDepthRidge + (halfDepthEave - halfDepthRidge) * Math.pow(v, 0.92))
        );
      }

      for (let iv = 0; iv < segV; iv++) {
        const f1 = 1 + iv;
        const f2 = 1 + iv + 1;
        const b1 = segV + 2 + iv;
        const b2 = segV + 2 + iv + 1;
        indices.push(0, f2, f1);
        indices.push(0, b1, b2);
      }
      // Ridge seam triangle
      indices.push(0, 1, segV + 2);

      const gGeo = new THREE.BufferGeometry();
      gGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      gGeo.setIndex(indices);
      gGeo.computeVertexNormals();
      const gMesh = new THREE.Mesh(gGeo, mat);
      gMesh.castShadow = true;
      root.add(gMesh);
    }

    if (closeLeftGable) closeEnd(0, blackWallMat);
    if (closeRightGable) closeEnd(1, blackWallMat);
  }

  // ==================== 1. STONE-PAVED COURTYARD PLINTH (TAPAK BATU) ====================
  const plinthH = 0.14;
  // Main stone courtyard rectangle
  addBox(11.3, plinthH, 4.3, stoneMat, 0, plinthH / 2, -0.05);
  // Subtle trim curb around stone pad
  addBox(11.42, 0.06, 4.42, stoneEdgeMat, 0, 0.03, -0.05);
  // Projecting front courtyard pad right under the central entrance pavilion
  addBox(2.95, plinthH, 2.0, stoneMat, 0, plinthH / 2, 2.55);
  addBox(3.05, 0.06, 2.08, stoneEdgeMat, 0, 0.03, 2.55);

  // ==================== 2. CRIMSON RED STILTS (TIANG MERAH) ====================
  const floorY = 1.62;
  const eaveY = 3.74;
  const mainWallH = eaveY - floorY;

  function addRedPillar(x, z, topY, size) {
    const s = size || 0.17;
    // Small dark base shoe + gold collar sitting on stone plinth
    addBox(s + 0.09, 0.07, s + 0.09, darkPlinthMat, x, plinthH + 0.035, z);
    addBox(s + 0.05, 0.04, s + 0.05, goldMat, x, plinthH + 0.085, z);
    // Tall crimson pillar
    const pH = topY - (plinthH + 0.09);
    addBox(s, pH, s, redMat, x, plinthH + 0.09 + pH / 2, z);
  }

  // Front & back main wall crimson pillars (6 bays across width matching Image 2!)
  const pillarXs = [-5.05, -2.92, -1.05, 1.05, 2.92, 5.05];
  pillarXs.forEach((px) => {
    addRedPillar(px, 1.56, eaveY, 0.18);
    addRedPillar(px, -1.56, eaveY, 0.18);
  });

  // Interior undercroft supporting red stilts (visible underneath just like Image 2!)
  pillarXs.forEach((px) => {
    addRedPillar(px, 0.0, floorY, 0.16);
  });

  // Front projecting entrance pavilion corner red pillars (4 corners)
  [-1.08, 1.08].forEach((px) => {
    addRedPillar(px, 2.96, eaveY, 0.18);
  });

  // ==================== 3. EBONY WALLS & BOLD GOLD HORIZONTAL BEAMS ====================
  // Main elevated hall body (black plank walls)
  addBox(10.05, mainWallH, 3.05, blackWallMat, 0, floorY + mainWallH / 2, 0);

  // Continuous bright golden-yellow horizontal floor skirt beam (wrapping around main hall!)
  addBox(10.35, 0.24, 3.30, goldMat, 0, floorY + 0.08, 0);

  // Projecting Central Entrance Pavilion (Anjung Tengah)
  const anjungFloorY = 1.46;
  const anjungH = eaveY - anjungFloorY;
  addBox(2.12, anjungH, 1.55, blackWallMat, 0, anjungFloorY + anjungH / 2, 2.24);
  // Bold golden-yellow floor beam wrapping around the projecting front pavilion!
  addBox(2.38, 0.26, 1.66, goldMat, 0, anjungFloorY + 0.09, 2.28);
  // Subtle crimson trim framing the top of the entrance pavilion walls
  addBox(2.28, 0.10, 1.64, redMat, 0, eaveY - 0.04, 2.26);

  // Bold continuous golden-yellow horizontal roof eave fascia beam (exact match to Image 2!)
  addBox(11.15, 0.26, 0.22, goldMat, 0, eaveY + 0.08, 1.98);
  addBox(11.15, 0.26, 0.22, goldMat, 0, eaveY + 0.08, -1.98);
  // Side return gold eave beams
  addBox(0.22, 0.26, 4.18, goldMat, -5.54, eaveY + 0.08, 0);
  addBox(0.22, 0.26, 4.18, goldMat, 5.54, eaveY + 0.08, 0);

  // ==================== 4. CARVED MINANGKABAU UKIRAN PANELS ====================
  function addUkiranPanel(x, y, z, w, h, rotY) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY || 0;
    // Slight wooden frame relief backing
    const panel = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), ukiranMat);
    panel.castShadow = true;
    panel.receiveShadow = true;
    g.add(panel);
    root.add(g);
  }

  // Exact 5 front facade panels from Image 2!
  const panelY = floorY + mainWallH * 0.54;
  addUkiranPanel(-3.98, panelY, 1.55, 0.78, 1.24, 0); // Far left bay
  addUkiranPanel(-1.98, panelY, 1.55, 0.78, 1.24, 0); // Mid left bay
  addUkiranPanel(0.0, anjungFloorY + anjungH * 0.54, 3.04, 0.88, 1.42, 0); // Large central pavilion panel!
  addUkiranPanel(1.98, panelY, 1.55, 0.78, 1.24, 0);  // Mid right bay
  addUkiranPanel(3.98, panelY, 1.55, 0.78, 1.24, 0);  // Far right bay

  // Matching carved panels on back & side walls for full 360-degree beauty
  [-3.98, -1.98, 0.0, 1.98, 3.98].forEach((bx) => {
    addUkiranPanel(bx, panelY, -1.55, 0.78, 1.24, Math.PI);
  });
  addUkiranPanel(-5.05, panelY, 0.0, 0.82, 1.24, -Math.PI / 2);
  addUkiranPanel(5.05, panelY, 0.0, 0.82, 1.24, Math.PI / 2);

  // ==================== 5. ICONIC 5-HORN CURVED GONJONG ROOFS ====================
  const roofBaseY = eaveY + 0.14;

  // (A) Upper Towering Center Main Roof (2 soaring central horns!)
  buildSweptSaddleRoof({
    xStartEave: -2.92,
    xEndEave: 2.92,
    xStartPeak: -3.18,
    xEndPeak: 3.18,
    yEave: roofBaseY + 0.12,
    yPeakStart: 8.35,
    yPeakMid: 6.55,
    yPeakEnd: 8.35,
    halfDepthEave: 1.95,
    halfDepthRidge: 0.06,
    zCenter: -0.04,
    concavity: 0.45,
    closeLeftGable: true,
    closeRightGable: true,
    goldLeftEdge: true,
    goldRightEdge: true,
    goldRidge: true
  });

  // (B) Left Sweeping Wing Horn Roof (flaring gracefully upward & outward to far left!)
  buildSweptSaddleRoof({
    xStartEave: -5.58,
    xEndEave: -2.45,
    xStartPeak: -5.92,
    xEndPeak: -2.55,
    yEave: roofBaseY,
    yPeakStart: 6.95,
    yPeakMid: 5.58,
    yPeakEnd: 5.38,
    halfDepthEave: 1.98,
    halfDepthRidge: 0.05,
    zCenter: 0,
    concavity: 0.36,
    closeLeftGable: true,
    closeRightGable: false,
    goldLeftEdge: true,
    goldRightEdge: false,
    goldRidge: true
  });

  // (C) Right Sweeping Wing Horn Roof (mirror symmetric flaring upward & outward to far right!)
  buildSweptSaddleRoof({
    xStartEave: 2.45,
    xEndEave: 5.58,
    xStartPeak: 2.55,
    xEndPeak: 5.92,
    yEave: roofBaseY,
    yPeakStart: 5.38,
    yPeakMid: 5.58,
    yPeakEnd: 6.95,
    halfDepthEave: 1.98,
    halfDepthRidge: 0.05,
    zCenter: 0,
    concavity: 0.36,
    closeLeftGable: false,
    closeRightGable: true,
    goldLeftEdge: false,
    goldRightEdge: true,
    goldRidge: true
  });

  // (D) Prominent Central Projecting Front Entrance Pavilion Horn Roof (Anjung Gonjong!)
  // Ridge runs along Z from main roof (z = +0.55) forward to sharp tall horn spire at (z = +3.35, y = 7.42)
  (function buildFrontAnjungHorn() {
    const segZ = 18;
    const segV = 16;
    const zBack = 0.65;
    const zFront = 3.25;
    const yPeakBack = 5.45;
    const yPeakFront = 7.45;
    const yEaveFront = eaveY + 0.02;
    const halfSpanEave = 1.96;

    // Build Left (-1) and Right (+1) concave sweeping slopes of the front horn
    [1, -1].forEach((side) => {
      const positions = [];
      const uvs = [];
      const indices = [];

      for (let iz = 0; iz <= segZ; iz++) {
        const uz = iz / segZ; // 0 = back junction, 1 = dramatic front spire
        const pz = zBack + (zFront - zBack) * uz;
        // Upward concave horn rise toward the front peak
        const rY = yPeakBack + (yPeakFront - yPeakBack) * Math.pow(uz, 1.75);
        // Eave widens smoothly toward front flared wings
        const eX = side * (1.28 + (halfSpanEave - 1.28) * Math.pow(uz, 0.85));

        for (let iv = 0; iv <= segV; iv++) {
          const v = iv / segV; // 0 at ridge, 1 at outer flared eave tip
          // Dramatic concave arch curve matching Image 2's front central spire!
          const px = eX * Math.pow(v, 0.88);
          const py = rY - (rY - yEaveFront) * Math.pow(v, 0.62);
          positions.push(px, py, pz);
          uvs.push(uz * 1.5, v * 1.8);
        }
      }

      for (let iz = 0; iz < segZ; iz++) {
        for (let iv = 0; iv < segV; iv++) {
          const a = iz * (segV + 1) + iv;
          const b = (iz + 1) * (segV + 1) + iv;
          const c = (iz + 1) * (segV + 1) + (iv + 1);
          const d = iz * (segV + 1) + (iv + 1);
          if (side === 1) {
            indices.push(a, b, d, b, c, d);
          } else {
            indices.push(a, d, b, b, d, c);
          }
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, roofMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);

      // Bold golden-yellow sweeping curved fascia bargeboard along the front concave edges!
      const edgePts = [];
      for (let iv = 0; iv <= segV; iv++) {
        const v = iv / segV;
        edgePts.push(new THREE.Vector3(
          side * halfSpanEave * Math.pow(v, 0.88),
          yPeakFront - (yPeakFront - yEaveFront) * Math.pow(v, 0.62),
          zFront + 0.03
        ));
      }
      addTubeAlongPoints(edgePts, 0.095, goldMat);
    });

    // Gold ridge along front horn crest
    const ridgePts = [];
    for (let iz = 0; iz <= segZ; iz++) {
      const uz = iz / segZ;
      ridgePts.push(new THREE.Vector3(
        0,
        yPeakBack + (yPeakFront - yPeakBack) * Math.pow(uz, 1.75) + 0.03,
        zBack + (zFront - zBack) * uz
      ));
    }
    addTubeAlongPoints(ridgePts, 0.07, goldMat);

    // Front Horn Gable Wall Infill: Deep crimson upper triangular framing + crisp white vertical arched panels (exact match to Image 2!)
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-1.26, yEaveFront);
    for (let iv = segV; iv >= 0; iv--) {
      const v = iv / segV;
      const gx = -halfSpanEave * Math.pow(v, 0.88);
      const gy = yPeakFront - (yPeakFront - yEaveFront) * Math.pow(v, 0.62);
      if (Math.abs(gx) <= 1.28) gableShape.lineTo(gx, gy - 0.1);
    }
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const gx = halfSpanEave * Math.pow(v, 0.88);
      const gy = yPeakFront - (yPeakFront - yEaveFront) * Math.pow(v, 0.62);
      if (Math.abs(gx) <= 1.28) gableShape.lineTo(gx, gy - 0.1);
    }
    gableShape.lineTo(1.26, yEaveFront);
    gableShape.closePath();

    const gableExtrude = new THREE.ExtrudeGeometry(gableShape, { depth: 0.12, bevelEnabled: false });
    const gableWall = new THREE.Mesh(gableExtrude, redMat);
    gableWall.position.set(0, 0, zFront - 0.34);
    gableWall.castShadow = true;
    root.add(gableWall);

    // Twin crisp white lower arched slatted panels (matching Image 2!)
    [-0.56, 0.56].forEach((ax) => {
      const archPanel = new THREE.Shape();
      archPanel.moveTo(-0.46, 0);
      archPanel.lineTo(-0.46, 0.56);
      archPanel.absarc(0, 0.56, 0.46, Math.PI, 0, true);
      archPanel.lineTo(0.46, 0);
      archPanel.closePath();
      const aGeo = new THREE.ExtrudeGeometry(archPanel, { depth: 0.06, bevelEnabled: false });
      const aMesh = new THREE.Mesh(aGeo, whiteSlatMat);
      aMesh.position.set(ax, yEaveFront + 0.02, zFront - 0.25);
      root.add(aMesh);
    });

    // Twin small upper white recessed triangular slots inside the red horn gable peak
    [-0.24, 0.24].forEach((sx) => {
      addBox(0.28, 0.56, 0.05, whiteSlatMat, sx, yEaveFront + 1.56, zFront - 0.23);
    });

    // Crimson red structural cross-beams & vertical divider post in front of slats
    addBox(0.16, 2.75, 0.12, redMat, 0, yEaveFront + 1.4, zFront - 0.21);
    addBox(1.56, 0.22, 0.12, redMat, 0, yEaveFront + 1.14, zFront - 0.21);
  })();

  // ==================== 6. DIAGONAL YELLOW-TRIMMED SIDE STAIRCASE (TANGGA SISI) ====================
  // Matches Image 2: angled wooden ladder/stairs descending from left of front pavilion to courtyard!
  (function buildSideStaircase() {
    const startX = -1.16;
    const startY = anjungFloorY + 0.06;
    const endX = -2.85;
    const endY = plinthH + 0.02;
    const stairZ = 2.42;

    const dx = endX - startX;
    const dy = endY - startY;
    const len = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    const stairGroup = new THREE.Group();
    stairGroup.position.set((startX + endX) / 2, (startY + endY) / 2, stairZ);

    // Twin vivid yellow angled stringer rails
    [-0.22, 0.22].forEach((oz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.07), goldMat);
      rail.rotation.z = angle;
      rail.position.set(0, 0, oz);
      rail.castShadow = true;
      stairGroup.add(rail);
    });

    // 7 crisp horizontal wooden treads climbing smoothly up the angled stringers
    const treads = 7;
    for (let i = 1; i <= treads; i++) {
      const t = i / (treads + 1);
      const tx = startX + dx * t - (startX + endX) / 2;
      const ty = startY + dy * t - (startY + endY) / 2;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.44), goldMat);
      tread.position.set(tx, ty + 0.02, 0);
      tread.castShadow = true;
      stairGroup.add(tread);
    }

    root.add(stairGroup);
  })();

  const wrapper = new THREE.Group();
  wrapper.add(root);

  // Subtle architectural base pad (hidden in AR camera mode)
  const basePad = new THREE.Mesh(
    new THREE.CylinderGeometry(7.6, 7.9, 0.14, 48),
    new THREE.MeshStandardMaterial({ color: 0xe3dcd0, roughness: 0.92 })
  );
  basePad.position.set(0, -0.07, 0.4);
  basePad.receiveShadow = true;
  basePad.name = 'DioramaGround';
  wrapper.add(basePad);

  return wrapper;
};
