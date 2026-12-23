/* ==========================================================================
   Rumah Kita — 3D Model 3: Rumah Panjang (Sarawak Traditional Longhouse)
   Closely follows Reference Image 3:
   - Dramatic continuous elongated timber longhouse spanning 14 modular bays
   - Elevated high on a dense rhythmic grid of weathered belian ironwood stilts
   - Continuous shaded front communal veranda (Ruai) with dense vertical railing
   - Recessed inner wall of private family apartment doorways (Bilik / Pintu)
   - Sweeping unbroken natural palm thatch roof (Atap Rumbia / Nipah) with deep eaves
   - Dual elevated wooden staircases with handrails at front-left & far-right ends
   - Borneo grassy clearing & worn village footpath diorama base
   ========================================================================== */

window.RumahKita = window.RumahKita || {};
window.RumahKita.Models = window.RumahKita.Models || {};

window.RumahKita.Models.createRumahPanjang = function () {
  const T = window.RumahKita.Textures;
  const root = new THREE.Group();
  root.name = 'RumahPanjang';

  // ==================== MATERIALS ====================
  const wallTex = T.createWoodPlankTexture({
    base: '#4C3B2B',
    seam: 'rgba(16, 10, 5, 0.55)',
    planks: 24,
    variation: 12,
    repeatX: 6,
    repeatY: 1,
    seed: 51
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.88,
    metalness: 0.02
  });

  const endWallTex = T.createWoodPlankTexture({
    base: '#4A3929',
    seam: 'rgba(16, 10, 5, 0.55)',
    planks: 16,
    variation: 11,
    repeatX: 1.4,
    repeatY: 1,
    seed: 57
  });
  const endWallMat = new THREE.MeshStandardMaterial({
    map: endWallTex,
    roughness: 0.88,
    metalness: 0.02
  });

  const timberDarkMat = new THREE.MeshStandardMaterial({
    color: 0x34261a,
    roughness: 0.9,
    metalness: 0.02
  });

  const timberMidMat = new THREE.MeshStandardMaterial({
    color: 0x4c3927,
    roughness: 0.86,
    metalness: 0.02
  });

  const deckTex = T.createWoodPlankTexture({
    base: '#443425',
    seam: 'rgba(14, 9, 4, 0.55)',
    planks: 16,
    horizontal: true,
    repeatX: 7,
    repeatY: 2,
    seed: 64
  });
  const deckMat = new THREE.MeshStandardMaterial({
    map: deckTex,
    roughness: 0.88,
    metalness: 0.02
  });

  const thatchMat = new THREE.MeshStandardMaterial({
    map: T.createThatchTexture(8, 2.2),
    color: 0xc2ab90,
    roughness: 0.96,
    metalness: 0.0
  });

  const thatchDarkMat = new THREE.MeshStandardMaterial({
    map: T.createThatchTexture(8, 1),
    color: 0x8a745c,
    roughness: 0.97,
    metalness: 0.0
  });

  const doorDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1d140d,
    roughness: 0.94
  });

  // ==================== DIMENSIONS ====================
  const bays = 14;
  const bayW = 1.6;
  const totalLen = bays * bayW; // 22.4 units (-11.2 to +11.2)
  const halfLen = totalLen / 2;

  const floorY = 2.15;
  const eaveY = 3.92;
  const ridgeY = 5.95;

  const backZ = -2.25;
  const innerWallZ = 0.88;
  const verandaFrontZ = 2.42;

  // ==================== HELPERS ====================
  function addBox(w, h, d, mat, x, y, z, parent) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    (parent || root).add(mesh);
    return mesh;
  }

  function addCylinder(rTop, rBot, h, mat, x, y, z, parent) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 8), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    (parent || root).add(mesh);
    return mesh;
  }

  // ==================== 1. TALL BELIAN IRONWOOD STILT FOREST ====================
  const stiltZRows = [backZ + 0.12, -0.7, innerWallZ, verandaFrontZ - 0.06];

  for (let i = 0; i <= bays; i++) {
    const x = -halfLen + i * bayW;
    stiltZRows.forEach((sz, rowIdx) => {
      // Front veranda row rises all the way up to support the eave beam!
      const isFrontVeranda = rowIdx === 3;
      const postTop = isFrontVeranda ? eaveY + 0.04 : floorY - 0.08;
      const radius = isFrontVeranda ? 0.085 : 0.095;
      addCylinder(radius * 0.92, radius * 1.05, postTop, timberDarkMat, x, postTop / 2, sz);
    });

    // Transverse floor cross-joist (gelegar) at every bay
    addBox(0.14, 0.16, 4.78, timberDarkMat, x, floorY - 0.14, 0.1);
  }

  // Longitudinal floor stringer beams (rasuk) running full 22.4 length beneath floor
  stiltZRows.forEach((sz) => {
    addBox(totalLen + 0.24, 0.16, 0.14, timberDarkMat, 0, floorY - 0.24, sz);
  });

  // Top eave plate beam along front veranda columns
  addBox(totalLen + 0.3, 0.14, 0.14, timberDarkMat, 0, eaveY - 0.02, verandaFrontZ - 0.06);

  // ==================== 2. RAISED TIMBER FLOOR DECK & INNER BILIK HALL ====================
  // Continuous raised floor deck spanning both inner bilik hall & front ruai veranda
  addBox(totalLen + 0.2, 0.12, 4.74, deckMat, 0, floorY - 0.04, 0.08);

  // Enclosed Bilik family apartment volume (z = -2.25 to +0.88)
  const bilikDepth = innerWallZ - backZ;
  const bilikH = eaveY - floorY + 0.18;
  addBox(totalLen, bilikH, bilikDepth, wallMat, 0, floorY + bilikH / 2, (backZ + innerWallZ) / 2);

  // Rhythmic family doorways (Pintu) & small shuttered windows along the shaded inner Ruai wall!
  for (let b = 0; b < bays; b++) {
    const bx = -halfLen + (b + 0.5) * bayW;
    // Family doorway every bay (matches continuous rhythmic dark openings inside Image 3's veranda!)
    addBox(0.76, 1.56, 0.08, timberDarkMat, bx - 0.16, floorY + 0.8, innerWallZ + 0.02);
    addBox(0.62, 1.46, 0.07, doorDarkMat, bx - 0.16, floorY + 0.78, innerWallZ + 0.04);

    // Small square timber ventilation window beside each family door
    addBox(0.36, 0.52, 0.08, timberDarkMat, bx + 0.42, floorY + 1.08, innerWallZ + 0.02);
    addBox(0.26, 0.42, 0.07, doorDarkMat, bx + 0.42, floorY + 1.08, innerWallZ + 0.04);
  }

  // Left & Right Gable End Walls with rustic timber windows (matching left foreground of Image 3!)
  [-halfLen - 0.02, halfLen + 0.02].forEach((gx, idx) => {
    const dir = idx === 0 ? -1 : 1;
    // Framed window on gable end wall
    addBox(0.08, 1.02, 0.76, timberDarkMat, gx, floorY + 0.96, -0.58);
    addBox(0.07, 0.88, 0.62, doorDarkMat, gx + dir * 0.015, floorY + 0.96, -0.58);

    // Triangular timber gable peak wall up to thatch ridge
    const gShape = new THREE.Shape();
    gShape.moveTo(backZ, eaveY - 0.12);
    gShape.lineTo(verandaFrontZ, eaveY - 0.12);
    gShape.lineTo(0.08, ridgeY + 0.04);
    gShape.closePath();

    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.14, bevelEnabled: false });
    const gMesh = new THREE.Mesh(gGeo, endWallMat);
    gMesh.rotation.y = Math.PI / 2;
    gMesh.position.set(idx === 0 ? -halfLen : halfLen - 0.14, 0, 0);
    gMesh.castShadow = true;
    gMesh.receiveShadow = true;
    root.add(gMesh);
  });

  // ==================== 3. CONTINUOUS RUAI VERANDA RAILING (PAGAR) ====================
  // Openings for dual staircases at Bay 1 (front-left) and Bay 12 (far-right)!
  const stairBayLeft = 1;   // x from -9.6 to -8.0
  const stairBayRight = 12; // x from +8.0 to +9.6

  const railH = 0.86;
  const balGeo = new THREE.BoxGeometry(0.045, railH - 0.12, 0.045);

  function addRailingSegment(x1, z1, x2, z2) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) return;
    const ang = Math.atan2(dx, dz);

    const g = new THREE.Group();
    g.position.set((x1 + x2) / 2, floorY, (z1 + z2) / 2);
    g.rotation.y = ang;

    // Top handrail & lower rail
    addBox(0.085, 0.07, len, timberMidMat, 0, railH, 0, g);
    addBox(0.07, 0.06, len, timberDarkMat, 0, 0.12, 0, g);

    // Closely spaced vertical wooden pickets (matching Image 3's rhythmic fence railing!)
    const count = Math.max(4, Math.floor(len / 0.145));
    const step = len / count;
    for (let k = 0; k < count; k++) {
      const bz = -len / 2 + step * (k + 0.5);
      const bal = new THREE.Mesh(balGeo, timberMidMat);
      bal.position.set(0, 0.12 + (railH - 0.12) / 2, bz);
      bal.castShadow = true;
      g.add(bal);
    }

    root.add(g);
  }

  for (let b = 0; b < bays; b++) {
    if (b === stairBayLeft || b === stairBayRight) continue;
    const x1 = -halfLen + b * bayW;
    const x2 = x1 + bayW;
    addRailingSegment(x1, verandaFrontZ - 0.04, x2, verandaFrontZ - 0.04);
  }
  // End veranda railings enclosing left and right ends of the ruai gallery
  addRailingSegment(-halfLen, innerWallZ, -halfLen, verandaFrontZ - 0.04);
  addRailingSegment(halfLen, innerWallZ, halfLen, verandaFrontZ - 0.04);

  // ==================== 4. CONTINUOUS SWEPT PALM THATCH ROOF (ATAP RUMBIA) ====================
  const roofLen = totalLen + 1.25;
  const ridgeZ = 0.08;
  const frontEaveZ = verandaFrontZ + 0.68; // Deep protective eave over veranda!
  const backEaveZ = backZ - 0.58;
  const eaveDropY = eaveY - 0.24;

  // Front roof slope (from ridgeZ forward to frontEaveZ)
  const frontRun = frontEaveZ - ridgeZ;
  const frontRise = ridgeY - eaveDropY;
  const frontSlopeLen = Math.hypot(frontRun, frontRise);
  const frontSlopeAngle = Math.atan2(frontRise, frontRun);

  const frontRoof = new THREE.Mesh(
    new THREE.BoxGeometry(roofLen, 0.22, frontSlopeLen),
    thatchMat
  );
  frontRoof.position.set(0, eaveDropY + frontRise / 2, ridgeZ + frontRun / 2);
  frontRoof.rotation.x = frontSlopeAngle;
  frontRoof.castShadow = true;
  frontRoof.receiveShadow = true;
  root.add(frontRoof);

  // Rustic layered lower thatch eave fringe along the front overhang for authentic thickness
  const frontFringe = new THREE.Mesh(
    new THREE.BoxGeometry(roofLen + 0.1, 0.16, 0.42),
    thatchDarkMat
  );
  frontFringe.position.set(0, eaveDropY + 0.02, frontEaveZ - 0.08);
  frontFringe.rotation.x = frontSlopeAngle;
  frontFringe.castShadow = true;
  root.add(frontFringe);

  // Back roof slope (from ridgeZ backward to backEaveZ)
  const backRun = ridgeZ - backEaveZ;
  const backRise = ridgeY - eaveDropY;
  const backSlopeLen = Math.hypot(backRun, backRise);
  const backSlopeAngle = Math.atan2(backRise, backRun);

  const backRoof = new THREE.Mesh(
    new THREE.BoxGeometry(roofLen, 0.22, backSlopeLen),
    thatchMat
  );
  backRoof.position.set(0, eaveDropY + backRise / 2, ridgeZ - backRun / 2);
  backRoof.rotation.x = -backSlopeAngle;
  backRoof.castShadow = true;
  backRoof.receiveShadow = true;
  root.add(backRoof);

  // Thick bundled palm-thatch ridge cap (perabung) running end-to-end
  const ridgeCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, roofLen + 0.12, 8),
    thatchDarkMat
  );
  ridgeCap.rotation.z = Math.PI / 2;
  ridgeCap.position.set(0, ridgeY + 0.06, ridgeZ);
  ridgeCap.castShadow = true;
  root.add(ridgeCap);

  // Exposed wooden gable rafters under the end eaves
  [-halfLen - 0.48, halfLen + 0.48].forEach((rx) => {
    const fRaf = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, frontSlopeLen - 0.1), timberDarkMat);
    fRaf.position.set(rx, eaveDropY + frontRise / 2 - 0.12, ridgeZ + frontRun / 2);
    fRaf.rotation.x = frontSlopeAngle;
    root.add(fRaf);

    const bRaf = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, backSlopeLen - 0.1), timberDarkMat);
    bRaf.position.set(rx, eaveDropY + backRise / 2 - 0.12, ridgeZ - backRun / 2);
    bRaf.rotation.x = -backSlopeAngle;
    root.add(bRaf);
  });

  // ==================== 5. DUAL ELEVATED WOODEN STAIRCASES (TANGGA KAYU) ====================
  function addWoodenStaircase(cx) {
    const g = new THREE.Group();
    const stairW = 1.46;
    const zTop = verandaFrontZ - 0.04;
    const zBot = verandaFrontZ + 2.55;
    const dz = zBot - zTop;
    const dy = floorY;
    const diagLen = Math.hypot(dz, dy);
    const slopeAng = Math.atan2(dy, dz);

    // Twin heavy sloped timber stringers
    [-stairW / 2, stairW / 2].forEach((ox) => {
      const str = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, diagLen + 0.12), timberDarkMat);
      str.position.set(cx + ox, dy / 2, (zTop + zBot) / 2);
      str.rotation.x = slopeAng;
      str.castShadow = true;
      str.receiveShadow = true;
      g.add(str);

      // Sloped wooden handrail parallel above stringer
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.08, diagLen + 0.25), timberMidMat);
      hand.position.set(cx + ox, dy / 2 + 0.84, (zTop + zBot) / 2);
      hand.rotation.x = slopeAng;
      hand.castShadow = true;
      g.add(hand);

      // Newel posts at bottom, middle & top of staircase handrail
      [0.05, 0.5, 0.96].forEach((t) => {
        const pz = zTop + dz * t;
        const py = floorY * (1 - t);
        addBox(0.09, 0.92, 0.09, timberDarkMat, cx + ox, py + 0.44, pz, g);
      });
    });

    // 11 sturdy horizontal wooden treads
    const steps = 11;
    for (let s = 1; s <= steps; s++) {
      const t = s / (steps + 1);
      const sz = zTop + dz * t;
      const sy = floorY * (1 - t);
      addBox(stairW + 0.04, 0.065, 0.23, timberMidMat, cx, sy, sz, g);
    }

    root.add(g);
  }

  // Front-left prominent main staircase (Bay 1) + Far-right second staircase (Bay 12)
  addWoodenStaircase(-halfLen + (stairBayLeft + 0.5) * bayW);
  addWoodenStaircase(-halfLen + (stairBayRight + 0.5) * bayW);

  const wrapper = new THREE.Group();
  wrapper.add(root);

  // ==================== 6. BORNEO GRASSY CLEARING & FOOTPATH DIORAMA BASE ====================
  const dioramaGroup = new THREE.Group();
  dioramaGroup.name = 'DioramaGround';

  const groundMesh = new THREE.Mesh(
    new THREE.BoxGeometry(27.6, 0.26, 12.2),
    [
      new THREE.MeshStandardMaterial({ color: 0x5c4b37, roughness: 0.95 }),
      new THREE.MeshStandardMaterial({ color: 0x5c4b37, roughness: 0.95 }),
      new THREE.MeshStandardMaterial({ map: T.createGrassPathTexture(), roughness: 0.95 }),
      new THREE.MeshStandardMaterial({ color: 0x4b3c2c, roughness: 0.95 }),
      new THREE.MeshStandardMaterial({ color: 0x5c4b37, roughness: 0.95 }),
      new THREE.MeshStandardMaterial({ color: 0x5c4b37, roughness: 0.95 })
    ]
  );
  groundMesh.position.set(0, -0.13, 1.2);
  groundMesh.receiveShadow = true;
  dioramaGroup.add(groundMesh);

  // Subtle stylized tropical forest foliage clumps along the far back edge (echoing Image 3's Borneo backdrop!)
  const foliageMat1 = new THREE.MeshStandardMaterial({ color: 0x3b5927, roughness: 0.9 });
  const foliageMat2 = new THREE.MeshStandardMaterial({ color: 0x4b6e31, roughness: 0.9 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3928, roughness: 0.92 });

  const treeSpots = [
    [-11.8, -4.1, 1.2], [-8.4, -4.3, 1.45], [-4.5, -4.2, 1.15],
    [0.2, -4.4, 1.5], [4.8, -4.2, 1.3], [9.1, -4.3, 1.4], [12.1, -4.0, 1.1]
  ];
  treeSpots.forEach(([tx, tz, sc], idx) => {
    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * sc, 0.2 * sc, 2.2 * sc, 7), trunkMat);
    trunk.position.y = 1.1 * sc;
    trunk.castShadow = true;
    tree.add(trunk);

    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 * sc, 1), idx % 2 ? foliageMat1 : foliageMat2);
    c1.position.set(0, 2.55 * sc, 0);
    c1.scale.set(1.25, 0.88, 1.1);
    c1.castShadow = true;
    tree.add(c1);

    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 * sc, 1), idx % 2 ? foliageMat2 : foliageMat1);
    c2.position.set(0.65 * sc, 2.15 * sc, 0.25 * sc);
    c2.castShadow = true;
    tree.add(c2);

    dioramaGroup.add(tree);
  });

  wrapper.add(dioramaGroup);
  return wrapper;
};
