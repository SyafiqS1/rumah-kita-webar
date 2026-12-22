/* ==========================================================================
   Rumah Kita — 3D Model 1: Rumah Melayu (Traditional Melaka / Malay House)
   Closely follows Reference Image 1:
   - Twin-gable linked timber compound (Main Rumah Ibu + Rear-Left Rumah Dapur)
   - Front projecting gabled Anjung porch + long right-flank Serambi veranda
   - Dark charcoal shingled steep roofs with ornate carved Papan Cantik fascia
   - Raised on timber stilts over square concrete Batu Alas footings
   - Iconic cream plastered Melaka curved Tangga Batu front staircase + white side steps
   ========================================================================== */

window.RumahKita = window.RumahKita || {};
window.RumahKita.Models = window.RumahKita.Models || {};

window.RumahKita.Models.createRumahMelayu = function () {
  const T = window.RumahKita.Textures;
  const root = new THREE.Group();
  root.name = 'RumahMelayu';

  // ==================== MATERIALS ====================
  const wallTex = T.createWoodPlankTexture({
    base: '#C86D33',
    seam: 'rgba(65, 24, 6, 0.36)',
    planks: 16,
    variation: 14,
    repeatX: 2,
    repeatY: 1,
    seed: 12
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.72,
    metalness: 0.04
  });

  const postTex = T.createWoodPlankTexture({
    base: '#A44E1E',
    seam: 'rgba(42, 16, 4, 0.42)',
    planks: 6,
    variation: 10,
    repeatX: 1,
    repeatY: 1,
    seed: 23
  });
  const timberDarkMat = new THREE.MeshStandardMaterial({
    map: postTex,
    roughness: 0.68,
    metalness: 0.05
  });

  const timberWarmMat = new THREE.MeshStandardMaterial({
    color: 0xc96c31,
    roughness: 0.66,
    metalness: 0.04
  });

  const deckTex = T.createWoodPlankTexture({
    base: '#9D4A1D',
    seam: 'rgba(35, 14, 4, 0.45)',
    planks: 18,
    horizontal: true,
    repeatX: 2,
    repeatY: 3,
    seed: 31
  });
  const deckMat = new THREE.MeshStandardMaterial({
    map: deckTex,
    roughness: 0.74,
    metalness: 0.04
  });

  const roofTex = T.createRoofShingleTexture({
    base: '#3D3B3F',
    rows: 26,
    cols: 20,
    repeatX: 3.5,
    repeatY: 2.2,
    seed: 44
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofTex,
    roughness: 0.76,
    metalness: 0.12
  });

  const ridgeMat = new THREE.MeshStandardMaterial({
    color: 0x2f2d31,
    roughness: 0.68,
    metalness: 0.16
  });

  const shutterMat = new THREE.MeshStandardMaterial({
    map: T.createLouveredShutterTexture('#D0773B'),
    roughness: 0.68,
    metalness: 0.04
  });

  const shutterDarkMat = new THREE.MeshStandardMaterial({
    map: T.createLouveredShutterTexture('#B45B26'),
    roughness: 0.7,
    metalness: 0.04
  });

  const footingMat = new THREE.MeshStandardMaterial({
    color: 0xd8d4cc,
    roughness: 0.88,
    metalness: 0.02
  });

  const plasterMat = new THREE.MeshStandardMaterial({
    color: 0xf1e8d8,
    roughness: 0.84,
    metalness: 0.02
  });

  const stepTreadMat = new THREE.MeshStandardMaterial({
    color: 0xd4cfc6,
    roughness: 0.86,
    metalness: 0.03
  });

  const interiorDarkMat = new THREE.MeshStandardMaterial({
    color: 0x3a1c0c,
    roughness: 0.92
  });

  function makeFasciaMat(repeatX) {
    return new THREE.MeshStandardMaterial({
      map: T.createPapanCantikTexture(repeatX),
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.65,
      metalness: 0.04
    });
  }

  // ==================== HELPERS ====================
  function addBox(w, h, d, mat, x, y, z, parent) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    (parent || root).add(mesh);
    return mesh;
  }

  // Stilt post standing on square concrete footing block (batu alas)
  function addStilt(x, z, topY, thickness) {
    const t = thickness || 0.16;
    const footH = 0.34;
    const footW = t + 0.2;
    addBox(footW, footH, footW, footingMat, x, footH / 2, z);
    // Slight cap collar
    addBox(footW + 0.03, 0.04, footW + 0.03, footingMat, x, footH + 0.02, z);
    const postH = topY - footH;
    addBox(t, postH, t, timberDarkMat, x, footH + postH / 2, z);
  }

  // Carved Malay balustrade railing segment (kekisi) between (x1,z1) and (x2,z2)
  function addBalustrade(x1, z1, x2, z2, baseY) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.15) return;
    const angle = Math.atan2(dx, dz);

    const g = new THREE.Group();
    g.position.set((x1 + x2) / 2, baseY, (z1 + z2) / 2);
    g.rotation.y = angle;

    const railH = 0.78;
    // Top & bottom molded rails
    addBox(0.11, 0.075, len, timberDarkMat, 0, railH, 0, g);
    addBox(0.09, 0.06, len, timberDarkMat, 0, 0.11, 0, g);
    // Decorative lower apron frieze
    addBox(0.05, 0.12, len, timberWarmMat, 0, 0.03, 0, g);

    // Carved vertical balusters with central diamond bead
    const count = Math.max(3, Math.floor(len / 0.155));
    const step = len / count;
    for (let i = 0; i < count; i++) {
      const bz = -len / 2 + step * (i + 0.5);
      addBox(0.045, railH - 0.14, 0.055, timberWarmMat, 0, 0.11 + (railH - 0.14) / 2, bz, g);
      // Carved center diamond accent on each baluster
      const bead = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.13, 0.09), timberDarkMat);
      bead.position.set(0, 0.45, bz);
      bead.rotation.x = Math.PI / 4;
      bead.castShadow = true;
      g.add(bead);
    }

    root.add(g);
  }

  // Builds a pitched gable roof prism (ridge along Z) with overhang, ridge cap, gable infill & papan cantik trim
  function addGableRoof(cfg) {
    const {
      cx, cz, width, length, eaveY, ridgeY, overhangX, overhangZ,
      gableFront, gableBack, fasciaRepeatSlope, fasciaRepeatEave
    } = cfg;

    const halfW = width / 2 + overhangX;
    const totalL = length + overhangZ * 2;
    const rise = ridgeY - eaveY;
    const slopeLen = Math.hypot(halfW, rise);
    const slopeAngle = Math.atan2(rise, halfW);
    const thick = 0.11;

    // Right roof slope
    const rSlope = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, thick, totalL), roofMat);
    rSlope.position.set(cx + halfW / 2, eaveY + rise / 2, cz);
    rSlope.rotation.z = -slopeAngle;
    rSlope.castShadow = true;
    rSlope.receiveShadow = true;
    root.add(rSlope);

    // Left roof slope
    const lSlope = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, thick, totalL), roofMat);
    lSlope.position.set(cx - halfW / 2, eaveY + rise / 2, cz);
    lSlope.rotation.z = slopeAngle;
    lSlope.castShadow = true;
    lSlope.receiveShadow = true;
    root.add(lSlope);

    // Ridge beam cap (perabung)
    addBox(0.24, 0.18, totalL + 0.06, ridgeMat, cx, ridgeY + 0.06, cz);

    // Triangular timber gable infill (tebar layar)
    function makeGableWall(zPos) {
      const shape = new THREE.Shape();
      shape.moveTo(-width / 2, 0);
      shape.lineTo(width / 2, 0);
      shape.lineTo(0, rise + 0.05);
      shape.closePath();

      const extrude = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
      const mesh = new THREE.Mesh(extrude, wallMat);
      mesh.position.set(cx, eaveY, zPos - 0.07);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);

      // Signature recessed horizontal timber ledge halfway up gable (from Image 1!)
      const midW = width * 0.56;
      addBox(midW, 0.09, 0.24, timberDarkMat, cx, eaveY + rise * 0.44, zPos);
      // Base tie beam
      addBox(width + 0.12, 0.12, 0.22, timberDarkMat, cx, eaveY, zPos);
    }

    if (gableFront !== false) makeGableWall(cz + length / 2);
    if (gableBack !== false) makeGableWall(cz - length / 2);

    // Ornate carved Papan Cantik verge boards on front & back gable slopes
    const vergeMat = makeFasciaMat(fasciaRepeatSlope || 4.5);
    const fH = 0.34;

    function addGableVerge(zEdge) {
      // Right verge
      const rv = new THREE.Mesh(new THREE.PlaneGeometry(slopeLen + 0.1, fH), vergeMat);
      rv.position.set(cx + halfW / 2, eaveY + rise / 2 - 0.14, zEdge);
      rv.rotation.z = -slopeAngle;
      root.add(rv);

      // Left verge
      const lv = new THREE.Mesh(new THREE.PlaneGeometry(slopeLen + 0.1, fH), vergeMat);
      lv.position.set(cx - halfW / 2, eaveY + rise / 2 - 0.14, zEdge);
      lv.rotation.z = slopeAngle;
      root.add(lv);
    }

    addGableVerge(cz + totalL / 2 + 0.02);
    addGableVerge(cz - totalL / 2 - 0.02);

    // Optional scalloped fascia along left eave
    if (fasciaRepeatEave) {
      const eaveMat = makeFasciaMat(fasciaRepeatEave);
      const le = new THREE.Mesh(new THREE.PlaneGeometry(totalL, 0.30), eaveMat);
      le.position.set(cx - halfW - 0.02, eaveY - 0.14, cz);
      le.rotation.y = -Math.PI / 2;
      root.add(le);
    }
  }

  // Louvered Malay window assembly (tingkap labuh)
  function addWindow(x, y, z, rotY, openRight) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY || 0;

    // Frame
    addBox(1.18, 1.85, 0.12, timberDarkMat, 0, 0, 0, g);
    // Dark recessed interior behind window
    addBox(1.0, 1.68, 0.08, interiorDarkMat, 0, 0, -0.02, g);
    // Horizontal inner sill balustrade bars (kekisi tingkap)
    addBox(1.02, 0.06, 0.08, timberWarmMat, 0, -0.45, 0.02, g);
    for (let i = -3; i <= 3; i++) {
      addBox(0.035, 0.36, 0.04, timberWarmMat, i * 0.13, -0.66, 0.02, g);
    }

    // Left shutter (slightly open or flush)
    const lShutter = new THREE.Mesh(new THREE.BoxGeometry(0.49, 1.66, 0.05), shutterDarkMat);
    lShutter.position.set(-0.26, 0, 0.06);
    lShutter.castShadow = true;
    g.add(lShutter);

    // Right shutter (hinged open if openRight is true, just like Image 1!)
    const rPivot = new THREE.Group();
    rPivot.position.set(0.51, 0, 0.07);
    const rShutter = new THREE.Mesh(new THREE.BoxGeometry(0.49, 1.66, 0.05), shutterMat);
    rShutter.position.set(-0.245, 0, 0);
    rShutter.castShadow = true;
    rPivot.add(rShutter);
    if (openRight) {
      rPivot.rotation.y = 2.05; // Swung nicely open
    }
    g.add(rPivot);

    root.add(g);
  }

  // ==================== 1. MAIN HOUSE (RUMAH IBU) ====================
  const floorY = 1.16;
  const wallH = 2.55;
  const mainCx = -0.35;
  const mainCz = -0.35;
  const mainW = 4.3;  // x: -2.50 to +1.80
  const mainL = 6.2;  // z: -3.45 to +2.75

  // Main raised floor deck (extending under front porch & right veranda)
  addBox(6.35, 0.14, 7.9, deckMat, 0.62, floorY - 0.07, 0.45);

  // Under-floor structural timber joists & longitudinal beams (rasuk & gelegar)
  [-2.35, -0.95, 0.45, 1.75, 3.62].forEach((bx) => {
    addBox(0.16, 0.18, 7.8, timberDarkMat, bx, floorY - 0.22, 0.45);
  });
  [-3.3, -1.75, -0.2, 1.35, 2.75, 4.25].forEach((bz) => {
    addBox(6.2, 0.14, 0.14, timberDarkMat, 0.62, floorY - 0.18, bz);
  });

  // Main House enclosed timber walls (Rumah Ibu)
  addBox(mainW, wallH, mainL, wallMat, mainCx, floorY + wallH / 2, mainCz);

  // Corner & mid timber wall pilasters on main house
  [-2.48, 1.78].forEach((px) => {
    [-3.42, -1.35, 0.72, 2.72].forEach((pz) => {
      addBox(0.16, wallH + 0.06, 0.16, timberDarkMat, px, floorY + wallH / 2, pz);
    });
  });

  // Main House stilts along left & center grid
  [-2.38, -0.95, 0.45, 1.75].forEach((sx) => {
    [-3.32, -1.75, -0.2, 1.35, 2.75].forEach((sz) => {
      addStilt(sx, sz, floorY - 0.12, 0.16);
    });
  });

  // Main Steep Gable Roof (Bumbung Panjang)
  addGableRoof({
    cx: mainCx,
    cz: mainCz,
    width: mainW,
    length: mainL,
    eaveY: floorY + wallH - 0.08,
    ridgeY: 6.25,
    overhangX: 0.48,
    overhangZ: 0.52,
    fasciaRepeatSlope: 4.5,
    fasciaRepeatEave: 8
  });

  // ==================== 2. FRONT GABLED PORCH (ANJUNG) ====================
  // Projects forward on front-left of main house (x: -2.50 to +0.25, z: +2.75 to +4.35)
  const porchCx = -1.12;
  const porchW = 2.75;
  const porchFrontZ = 4.32;
  const porchEaveY = 3.22;

  // Tall porch front corner stilts rising up to porch eave!
  addStilt(-2.42, porchFrontZ, porchEaveY + 0.1, 0.17);
  addStilt(0.18, porchFrontZ, porchEaveY + 0.1, 0.17);

  // Porch header tie-beams & ceiling rafters
  addBox(porchW + 0.15, 0.14, 0.14, timberDarkMat, porchCx, porchEaveY, porchFrontZ);
  addBox(0.14, 0.14, 1.65, timberDarkMat, -2.42, porchEaveY, 3.55);
  addBox(0.14, 0.14, 1.65, timberDarkMat, 0.18, porchEaveY, 3.55);

  // Underside dark wooden porch ceiling rafters
  for (let i = 0; i < 6; i++) {
    addBox(porchW, 0.06, 0.07, timberDarkMat, porchCx, porchEaveY + 0.08, 2.95 + i * 0.28);
  }

  // Porch front gable roof projecting forward (matching Image 1's iconic front porch gable!)
  addGableRoof({
    cx: porchCx,
    cz: 3.62,
    width: porchW,
    length: 1.55,
    eaveY: porchEaveY + 0.06,
    ridgeY: 4.18,
    overhangX: 0.36,
    overhangZ: 0.36,
    gableFront: true,
    gableBack: false,
    fasciaRepeatSlope: 2.8,
    fasciaRepeatEave: 2.5
  });

  // Porch carved wooden railings (front bay + left return bay)
  addBalustrade(-2.42, porchFrontZ, 0.18, porchFrontZ, floorY);
  addBalustrade(-2.42, 2.75, -2.42, porchFrontZ, floorY);

  // Front wall window inside porch (left side, shutter open just like Image 1!)
  addWindow(-1.12, floorY + 1.25, 2.76, 0, true);

  // Main House shadowed entry doorway behind staircase (x = +1.05, z = +2.76)
  addBox(1.22, 2.15, 0.16, timberDarkMat, 1.05, floorY + 1.08, 2.76);
  addBox(0.98, 1.98, 0.12, interiorDarkMat, 1.05, floorY + 1.04, 2.78);
  // Decorative carved inner half-door / threshold screen visible inside doorway
  addBox(0.86, 0.72, 0.06, timberWarmMat, 1.05, floorY + 0.44, 2.74);

  // ==================== 3. LONG RIGHT-FLANK COVERED VERANDA (SERAMBI) ====================
  // Spans x = +1.80 to +3.65, z = -3.45 to +4.32 (continuous lean-to veranda roof & railing!)
  const verOuterX = 3.65;
  const verEaveY = 3.04;
  const verZPosts = [4.32, 2.75, 1.2, -0.35, -1.9, -3.42];

  verZPosts.forEach((vz) => {
    addStilt(verOuterX, vz, verEaveY + 0.08, 0.16);
  });

  // Top veranda plate beam
  addBox(0.15, 0.15, 7.9, timberDarkMat, verOuterX, verEaveY, 0.45);
  // Front-right cross beam from porch post (x=0.18) across stair opening to veranda corner (x=3.65)
  addBox(3.55, 0.15, 0.15, timberDarkMat, 1.92, verEaveY + 0.1, porchFrontZ);

  // Sloped lean-to veranda roof extending seamlessly from main roof down over right veranda & front stair landing
  const leanRun = 2.48;
  const leanRise = 0.88;
  const leanLen = Math.hypot(leanRun, leanRise);
  const leanAngle = Math.atan2(leanRise, leanRun);
  const verandaRoofZLen = 8.48;

  const verandaRoof = new THREE.Mesh(
    new THREE.BoxGeometry(leanLen, 0.1, verandaRoofZLen),
    roofMat
  );
  verandaRoof.position.set(1.62 + leanRun / 2, verEaveY + leanRise / 2 + 0.02, 0.44);
  verandaRoof.rotation.z = -leanAngle;
  verandaRoof.castShadow = true;
  verandaRoof.receiveShadow = true;
  root.add(verandaRoof);

  // Connecting porch-to-veranda front overhang over staircase (flush with veranda roof slope)
  const entryRoof = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.09, 1.85), roofMat);
  entryRoof.position.set(1.05, 3.24, 3.62);
  entryRoof.rotation.z = -leanAngle * 0.45;
  entryRoof.castShadow = true;
  root.add(entryRoof);

  // Continuous carved Papan Cantik fascia along the ENTIRE right veranda eave & front stair eave!
  const verFasciaRight = new THREE.Mesh(
    new THREE.PlaneGeometry(verandaRoofZLen, 0.34),
    makeFasciaMat(11)
  );
  verFasciaRight.position.set(verOuterX + 0.43, verEaveY - 0.14, 0.44);
  verFasciaRight.rotation.y = Math.PI / 2;
  root.add(verFasciaRight);

  const verFasciaFront = new THREE.Mesh(
    new THREE.PlaneGeometry(3.85, 0.34),
    makeFasciaMat(5)
  );
  verFasciaFront.position.set(2.15, verEaveY + 0.08, porchFrontZ + 0.36);
  root.add(verFasciaFront);

  // Veranda underside timber rafters
  for (let z = -3.3; z <= 4.2; z += 0.62) {
    const raf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.06), timberDarkMat);
    raf.position.set(2.75, verEaveY + 0.35, z);
    raf.rotation.z = -leanAngle;
    root.add(raf);
  }

  // Carved Balustrades (Kekisi) along entire right veranda + rear return + right-front wing next to staircase
  for (let i = 0; i < verZPosts.length - 1; i++) {
    addBalustrade(verOuterX, verZPosts[i], verOuterX, verZPosts[i + 1], floorY);
  }
  // Back-right veranda railing
  addBalustrade(1.8, -3.42, verOuterX, -3.42, floorY);
  // Front-right railing section right of the staircase opening
  addBalustrade(2.22, porchFrontZ, verOuterX, porchFrontZ, floorY);

  // Side windows along right wall of Rumah Ibu (visible inside veranda)
  addWindow(1.81, floorY + 1.25, 0.55, Math.PI / 2, false);
  addWindow(1.81, floorY + 1.25, -1.65, Math.PI / 2, false);

  // ==================== 4. ICONIC MELAKA CURVED MASONRY STAIRCASE (TANGGA BATU) ====================
  const stairGroup = new THREE.Group();
  const stairCx = 1.20;
  const stairTopZ = 4.38;
  const stairW = 1.72;

  // Twin square cream plastered top newel pillars with molded caps
  [-stairW / 2 - 0.16, stairW / 2 + 0.16].forEach((ox) => {
    addBox(0.38, 1.62, 0.42, plasterMat, stairCx + ox, 0.81, stairTopZ + 0.18, stairGroup);
    addBox(0.46, 0.09, 0.50, plasterMat, stairCx + ox, 1.66, stairTopZ + 0.18, stairGroup);
    addBox(0.32, 0.07, 0.36, plasterMat, stairCx + ox, 1.73, stairTopZ + 0.18, stairGroup);
  });

  // Sweeping S-curved plastered wing balustrades (left & right of steps)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.lineTo(1.75, 0);
  wingShape.lineTo(1.75, 0.52);
  wingShape.bezierCurveTo(1.38, 0.55, 0.92, 1.22, 0.0, 1.32);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2
  });

  [-stairW / 2 - 0.12, stairW / 2 + 0.12].forEach((ox) => {
    const wing = new THREE.Mesh(wingGeo, plasterMat);
    // Rotate so +X of shape runs forward along +Z
    wing.rotation.y = -Math.PI / 2;
    wing.position.set(stairCx + ox + 0.12, 0, stairTopZ + 0.34);
    wing.castShadow = true;
    wing.receiveShadow = true;
    stairGroup.add(wing);

    // Front stepped pedestal pier at foot of curved wing wall
    addBox(0.34, 0.56, 0.36, plasterMat, stairCx + ox, 0.28, stairTopZ + 2.02, stairGroup);
  });

  // 6 Cascading masonry steps with gentle outward curved flare on lower treads
  const stepCount = 6;
  const stepRise = floorY / stepCount;
  const stepRun = 0.28;
  for (let i = 0; i < stepCount; i++) {
    const h = floorY - i * stepRise;
    const zPos = stairTopZ + 0.26 + i * stepRun;
    const w = stairW + (i === stepCount - 1 ? 0.12 : 0.0);
    // Solid masonry riser block
    addBox(w, h, stepRun + 0.06, plasterMat, stairCx, h / 2, zPos, stairGroup);
    // Stone tread slab
    addBox(w + 0.04, 0.045, stepRun + 0.09, stepTreadMat, stairCx, h + 0.015, zPos + 0.02, stairGroup);
  }
  // Curved bottom apron landing step (matching Image 1's rounded bottom step!)
  const apronGeo = new THREE.CylinderGeometry(stairW * 0.56, stairW * 0.58, 0.14, 24, 1, false, -Math.PI / 2, Math.PI);
  const apron = new THREE.Mesh(apronGeo, stepTreadMat);
  apron.scale.set(1.0, 1.0, 0.42);
  apron.position.set(stairCx, 0.07, stairTopZ + 0.26 + stepCount * stepRun - 0.05);
  apron.receiveShadow = true;
  stairGroup.add(apron);

  root.add(stairGroup);

  // ==================== 5. CONNECTED LEFT/REAR WING (SELANG & RUMAH DAPUR) ====================
  // Connector (Selang): x = -4.15 to -2.50, z = -2.35 to +1.05
  const selangCx = -3.32;
  const selangCz = -0.65;
  addBox(1.7, 0.14, 3.55, deckMat, selangCx, floorY - 0.07, selangCz);
  addBox(1.65, 2.2, 3.35, wallMat, selangCx, floorY + 1.1, selangCz);

  // Double wooden entry door on front of Selang (visible between the two wings in Image 1!)
  addBox(0.95, 1.88, 0.14, timberDarkMat, selangCx, floorY + 0.94, 1.04);
  addBox(0.41, 1.76, 0.08, timberWarmMat, selangCx - 0.22, floorY + 0.94, 1.08);
  addBox(0.41, 1.76, 0.08, timberWarmMat, selangCx + 0.22, floorY + 0.94, 1.08);

  // Connector pitched roof slope bridging main house & kitchen wing
  const selangRoof = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 3.9), roofMat);
  selangRoof.position.set(selangCx, floorY + 2.38, selangCz);
  selangRoof.rotation.z = 0.25;
  selangRoof.castShadow = true;
  root.add(selangRoof);

  // Carved trim on connector front eave
  const selangFascia = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.28), makeFasciaMat(3));
  selangFascia.position.set(selangCx, floorY + 2.18, 1.32);
  root.add(selangFascia);

  // White stepped masonry side staircase leading to Selang door (exact match to Image 1 left stairs!)
  const sideSteps = 5;
  const sideStepRise = floorY / sideSteps;
  for (let s = 0; s < sideSteps; s++) {
    const sh = floorY - s * sideStepRise;
    addBox(1.18, sh, 0.26, plasterMat, selangCx, sh / 2, 1.2 + s * 0.25);
    addBox(1.22, 0.035, 0.28, stepTreadMat, selangCx, sh + 0.015, 1.21 + s * 0.25);
  }

  // Secondary Rear/Left Gable Wing (Rumah Dapur): x = -6.55 to -4.15, z = -3.15 to +1.95
  const dapCx = -5.35;
  const dapCz = -0.6;
  const dapW = 2.45;
  const dapL = 5.1;
  const dapWallH = 2.35;

  addBox(dapW + 0.16, 0.14, dapL + 0.16, deckMat, dapCx, floorY - 0.07, dapCz);
  addBox(dapW, dapWallH, dapL, wallMat, dapCx, floorY + dapWallH / 2, dapCz);

  // Stilts under Selang & Rumah Dapur
  [-6.45, -5.35, -4.22, -3.32].forEach((sx) => {
    [-3.0, -1.2, 0.45, 1.82].forEach((sz) => {
      if (sx === -3.32 && sz > 1.0) return;
      addStilt(sx, sz, floorY - 0.1, 0.15);
    });
  });

  // Under-floor beams for kitchen wing
  addBox(0.14, 0.16, dapL, timberDarkMat, -6.45, floorY - 0.2, dapCz);
  addBox(0.14, 0.16, dapL, timberDarkMat, -4.22, floorY - 0.2, dapCz);

  // Secondary Steep Pitched Gable Roof (parallel to Main House!)
  addGableRoof({
    cx: dapCx,
    cz: dapCz,
    width: dapW,
    length: dapL,
    eaveY: floorY + dapWallH - 0.06,
    ridgeY: 5.28,
    overhangX: 0.42,
    overhangZ: 0.46,
    fasciaRepeatSlope: 3.4,
    fasciaRepeatEave: 6
  });

  // Tall wooden louvered window on front-left facade of Rumah Dapur (visible on far left of Image 1!)
  addWindow(dapCx, floorY + 1.18, dapCz + dapL / 2 + 0.01, 0, false);
  // Side & rear windows for 360-degree completeness
  addWindow(dapCx - dapW / 2 - 0.01, floorY + 1.18, dapCz - 0.5, -Math.PI / 2, false);
  addWindow(mainCx, floorY + 1.25, mainCz - mainL / 2 - 0.01, Math.PI, false);

  // Center compound gracefully near origin for balanced turntable orbit
  root.position.set(1.2, 0, -0.4);

  const wrapper = new THREE.Group();
  wrapper.add(root);

  // Subtle architectural base pad (toggled off during AR Camera mode)
  const basePad = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.5, 0.14, 48),
    new THREE.MeshStandardMaterial({ color: 0xd8cebe, roughness: 0.94 })
  );
  basePad.position.set(0, -0.07, 0);
  basePad.receiveShadow = true;
  basePad.name = 'DioramaGround';
  wrapper.add(basePad);

  return wrapper;
};
