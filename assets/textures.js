/* ==========================================================================
   Rumah Kita — Procedural Architectural Textures (CanvasTexture Generators)
   Zero external image dependencies — crisp wood, thatch, filigree & ukiran!
   ========================================================================== */

window.RumahKita = window.RumahKita || {};

(function (RK) {
  const cache = {};

  function configureTex(canvas, repeatX, repeatY, isColor) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX || 1, repeatY || 1);
    tex.anisotropy = 8;
    if (isColor !== false && THREE.sRGBEncoding) {
      tex.encoding = THREE.sRGBEncoding;
    }
    tex.needsUpdate = true;
    return tex;
  }

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function rgbStr(r, g, b, a) {
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    if (a !== undefined) return `rgba(${clamp(r)},${clamp(g)},${clamp(b)},${a})`;
    return `rgb(${clamp(r)},${clamp(g)},${clamp(b)})`;
  }

  // 1. Vertical or Horizontal Timber Planks (Malay timber, Ebony walls, Weathered Belian)
  function createWoodPlankTexture(opts) {
    const key = 'wood_' + JSON.stringify(opts);
    if (cache[key]) return cache[key];

    const w = 512;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const rand = seededRandom(opts.seed || 42);

    const base = hexToRgb(opts.base || '#C0662E');
    const planks = opts.planks || 12;
    const horizontal = !!opts.horizontal;
    const variation = opts.variation !== undefined ? opts.variation : 16;

    ctx.fillStyle = opts.base || '#C0662E';
    ctx.fillRect(0, 0, w, h);

    const step = (horizontal ? h : w) / planks;

    for (let i = 0; i < planks; i++) {
      const delta = (rand() - 0.5) * 2 * variation;
      ctx.fillStyle = rgbStr(base.r + delta, base.g + delta * 0.85, base.b + delta * 0.7);
      if (horizontal) {
        ctx.fillRect(0, i * step, w, step);
      } else {
        ctx.fillRect(i * step, 0, step, h);
      }

      // Fine organic wood grain streaks
      const streakCount = 18;
      for (let s = 0; s < streakCount; s++) {
        const alpha = 0.04 + rand() * 0.08;
        const dark = rand() > 0.35 ? -28 : 20;
        ctx.strokeStyle = rgbStr(base.r + dark, base.g + dark * 0.85, base.b + dark * 0.7, alpha);
        ctx.lineWidth = 1 + rand() * 2;
        ctx.beginPath();
        if (horizontal) {
          const y0 = i * step + rand() * step;
          ctx.moveTo(0, y0);
          ctx.bezierCurveTo(w * 0.33, y0 + (rand() - 0.5) * 6, w * 0.66, y0 + (rand() - 0.5) * 6, w, y0);
        } else {
          const x0 = i * step + rand() * step;
          ctx.moveTo(x0, 0);
          ctx.bezierCurveTo(x0 + (rand() - 0.5) * 6, h * 0.33, x0 + (rand() - 0.5) * 6, h * 0.66, x0, h);
        }
        ctx.stroke();
      }

      // Plank seam groove
      ctx.fillStyle = opts.seam || 'rgba(26, 12, 5, 0.34)';
      if (horizontal) {
        ctx.fillRect(0, i * step, w, 2);
      } else {
        ctx.fillRect(i * step, 0, 2, h);
      }
      // Subtle sunlit bevel next to seam
      ctx.fillStyle = 'rgba(255, 228, 195, 0.08)';
      if (horizontal) {
        ctx.fillRect(0, i * step + 2, w, 1.5);
      } else {
        ctx.fillRect(i * step + 2, 0, 1.5, h);
      }
    }

    const tex = configureTex(canvas, opts.repeatX || 1, opts.repeatY || 1, true);
    cache[key] = tex;
    return tex;
  }

  // 2. Dark Slate / Corrugated Shingle Roof (Rumah Melayu & Rumah Negeri Sembilan)
  function createRoofShingleTexture(opts) {
    const key = 'roof_' + JSON.stringify(opts);
    if (cache[key]) return cache[key];

    const w = 512;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const rand = seededRandom(opts.seed || 101);

    const base = hexToRgb(opts.base || '#3E3C40');
    const rows = opts.rows || 22;
    const cols = opts.cols || 18;
    const rowH = h / rows;
    const colW = w / cols;

    ctx.fillStyle = opts.base || '#3E3C40';
    ctx.fillRect(0, 0, w, h);

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const d = (rand() - 0.5) * 16;
        ctx.fillStyle = rgbStr(base.r + d, base.g + d, base.b + d);
        ctx.fillRect(c * colW + offset, r * rowH, colW - 1, rowH - 1.5);
      }
      // Horizontal shingle overlap shadow
      const grad = ctx.createLinearGradient(0, r * rowH, 0, (r + 1) * rowH);
      grad.addColorStop(0, 'rgba(255,255,255,0.06)');
      grad.addColorStop(0.75, 'rgba(0,0,0,0.02)');
      grad.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, r * rowH, w, rowH);
    }

    // Subtle fine granular roof texture
    for (let i = 0; i < 1800; i++) {
      const gx = rand() * w;
      const gy = rand() * h;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(gx, gy, 2, 2);
    }

    const tex = configureTex(canvas, opts.repeatX || 2, opts.repeatY || 2, true);
    cache[key] = tex;
    return tex;
  }

  // 3. Natural Woven Palm Thatch (Atap Rumbia / Nipah for Rumah Panjang)
  function createThatchTexture(repeatX, repeatY) {
    const key = `thatch_${repeatX}_${repeatY}`;
    if (cache[key]) return cache[key];

    const w = 512;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const rand = seededRandom(777);

    // Base weathered dark palm brown
    ctx.fillStyle = '#4B3A2B';
    ctx.fillRect(0, 0, w, h);

    // Layered horizontal thatch courses
    const tiers = 14;
    const tierH = h / tiers;
    const strawColors = ['#6D563F', '#5A4532', '#7A634A', '#433324', '#866D52', '#3B2C1F'];

    for (let t = 0; t < tiers; t++) {
      const yTop = t * tierH;
      // Shadow under overlap
      ctx.fillStyle = 'rgba(20, 13, 7, 0.35)';
      ctx.fillRect(0, yTop + tierH - 5, w, 6);

      // Dense overlapping vertical straw blades
      for (let i = 0; i < 420; i++) {
        const x = rand() * w;
        const len = tierH * (0.85 + rand() * 0.45);
        const tilt = (rand() - 0.5) * 6;
        ctx.strokeStyle = strawColors[Math.floor(rand() * strawColors.length)];
        ctx.lineWidth = 1.1 + rand() * 1.8;
        ctx.beginPath();
        ctx.moveTo(x, yTop - 3 + rand() * 6);
        ctx.lineTo(x + tilt, yTop + len);
        ctx.stroke();
      }
    }

    const tex = configureTex(canvas, repeatX || 5, repeatY || 2, true);
    cache[key] = tex;
    return tex;
  }

  // 4. Carved Malay Fascia Trim (Papan Cantik / Lebah Bergantung — Alpha Cutout!)
  function createPapanCantikTexture(repeatX) {
    const key = `papancantik_${repeatX}`;
    if (cache[key]) return cache[key];

    const w = 512;
    const h = 160;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, w, h);

    // Upper solid timber fascia band
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#BA5E28');
    grad.addColorStop(0.5, '#D47435');
    grad.addColorStop(1, '#9E481B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, 44);

    // Subtle molded bead lines on upper band
    ctx.fillStyle = 'rgba(60, 22, 6, 0.35)';
    ctx.fillRect(0, 38, w, 4);
    ctx.fillStyle = 'rgba(255, 210, 165, 0.25)';
    ctx.fillRect(0, 42, w, 2);

    // Repeating scalloped floral teardrop pendants (8 per tile)
    const count = 8;
    const unit = w / count;

    for (let i = 0; i < count; i++) {
      const cx = i * unit + unit * 0.5;
      const x0 = i * unit;

      // Outer scalloped silhouette
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x0, 44);
      ctx.lineTo(x0 + unit, 44);
      ctx.lineTo(x0 + unit, 92);
      ctx.quadraticCurveTo(x0 + unit * 0.78, 118, cx + 6, 134);
      ctx.lineTo(cx, 152); // pointed tip
      ctx.lineTo(cx - 6, 134);
      ctx.quadraticCurveTo(x0 + unit * 0.22, 118, x0, 92);
      ctx.closePath();
      ctx.fill();

      // Outline depth shading
      ctx.strokeStyle = 'rgba(72, 28, 8, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pierced diamond filigree cutouts (erase to transparent)
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';

      // Center quatrefoil / diamond cutout
      ctx.beginPath();
      ctx.moveTo(cx, 60);
      ctx.lineTo(cx + 12, 82);
      ctx.lineTo(cx, 104);
      ctx.lineTo(cx - 12, 82);
      ctx.closePath();
      ctx.fill();

      // Side arch cutouts between pendants
      ctx.beginPath();
      ctx.arc(x0, 108, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x0 + unit, 108, 11, 0, Math.PI * 2);
      ctx.fill();

      // Lower tiny eyelet
      ctx.beginPath();
      ctx.arc(cx, 122, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    const tex = configureTex(canvas, repeatX || 6, 1, true);
    tex.wrapT = THREE.ClampToEdgeWrapping;
    cache[key] = tex;
    return tex;
  }

  // 5. Traditional Minangkabau Ukiran Carved Wall Panel (Matching Image 2!)
  function createMinangkabauUkiranTexture() {
    if (cache.ukiran) return cache.ukiran;

    const w = 384;
    const h = 576;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Crisp white outer frame (matching Image 2 white window/panel frames)
    ctx.fillStyle = '#FBF9F4';
    ctx.fillRect(0, 0, w, h);

    const pad = 26;
    const iw = w - pad * 2;
    const ih = h - pad * 2;

    // Warm ivory inner recessed ground
    ctx.fillStyle = '#F7EFE0';
    ctx.fillRect(pad, pad, iw, ih);

    // Rich crimson inner border frame
    ctx.strokeStyle = '#B51D19';
    ctx.lineWidth = 8;
    ctx.strokeRect(pad + 6, pad + 6, iw - 12, ih - 12);

    ctx.strokeStyle = '#EBB91D';
    ctx.lineWidth = 4;
    ctx.strokeRect(pad + 14, pad + 14, iw - 28, ih - 28);

    const cx = w / 2;
    const cy = h / 2;

    // Helper to draw symmetrical mirrored scrollwork in all 4 quadrants
    function drawSymmetrical(drawFn) {
      const flips = [
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1]
      ];
      flips.forEach(([sx, sy]) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sx, sy);
        drawFn(ctx);
        ctx.restore();
      });
    }

    // Symmetrical Minangkabau floral arabesque / Akar Cina & Pucuk Rebung scrolls
    drawSymmetrical((c) => {
      // Deep crimson leafy arabesque vine
      c.fillStyle = '#B41E18';
      c.beginPath();
      c.moveTo(0, 26);
      c.bezierCurveTo(64, 18, 128, 72, 120, 148);
      c.bezierCurveTo(116, 194, 72, 224, 24, 226);
      c.bezierCurveTo(64, 198, 88, 166, 76, 122);
      c.bezierCurveTo(66, 86, 30, 74, 0, 76);
      c.closePath();
      c.fill();

      // Warm burnt-ochre inner spiral curls
      c.fillStyle = '#D96D1F';
      c.beginPath();
      c.moveTo(16, 42);
      c.bezierCurveTo(80, 48, 118, 118, 92, 184);
      c.bezierCurveTo(70, 212, 34, 206, 20, 178);
      c.bezierCurveTo(54, 178, 70, 150, 60, 114);
      c.bezierCurveTo(52, 86, 28, 66, 16, 42);
      c.closePath();
      c.fill();

      // Golden floral petals radiating outward
      c.fillStyle = '#F2C122';
      c.beginPath();
      c.moveTo(0, 10);
      c.bezierCurveTo(42, 38, 66, 78, 48, 118);
      c.bezierCurveTo(34, 142, 10, 126, 0, 96);
      c.closePath();
      c.fill();

      // Corner gold fan motif
      c.fillStyle = '#EBB61A';
      c.beginPath();
      c.moveTo(126, 228);
      c.quadraticCurveTo(96, 184, 128, 152);
      c.lineTo(136, 228);
      c.closePath();
      c.fill();

      // Cream-white carved relief highlights
      c.strokeStyle = '#FCF7EB';
      c.lineWidth = 4.5;
      c.beginPath();
      c.moveTo(12, 54);
      c.bezierCurveTo(58, 64, 86, 108, 74, 154);
      c.bezierCurveTo(66, 184, 42, 196, 24, 192);
      c.stroke();

      // Small dark crimson dots / berry details
      c.fillStyle = '#82120E';
      c.beginPath();
      c.arc(98, 92, 9, 0, Math.PI * 2);
      c.arc(54, 162, 8, 0, Math.PI * 2);
      c.arc(106, 196, 7, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#F6CE3B';
      c.beginPath();
      c.arc(98, 92, 4, 0, Math.PI * 2);
      c.arc(54, 162, 3.5, 0, Math.PI * 2);
      c.fill();
    });

    // Central golden diamond rosette emblem
    ctx.fillStyle = '#B41E18';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 58);
    ctx.lineTo(cx + 46, cy);
    ctx.lineTo(cx, cy + 58);
    ctx.lineTo(cx - 46, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#F3C524';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 38);
    ctx.lineTo(cx + 28, cy);
    ctx.lineTo(cx, cy + 38);
    ctx.lineTo(cx - 28, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FCF7EB';
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();

    const tex = configureTex(canvas, 1, 1, true);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    cache.ukiran = tex;
    return tex;
  }

  // 6. Traditional Malay Louvered Wooden Window Shutters (Tingkap Labuh)
  function createLouveredShutterTexture(baseHex) {
    const key = 'shutter_' + (baseHex || '#C87136');
    if (cache[key]) return cache[key];

    const w = 256;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const base = hexToRgb(baseHex || '#C87136');
    ctx.fillStyle = baseHex || '#C87136';
    ctx.fillRect(0, 0, w, h);

    // Outer frame rails
    const frame = 26;
    ctx.strokeStyle = rgbStr(base.r - 45, base.g - 32, base.b - 20);
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // Upper & lower recessed louver zones
    function drawLouverPanel(y0, ph) {
      ctx.fillStyle = rgbStr(base.r - 30, base.g - 22, base.b - 15);
      ctx.fillRect(frame, y0, w - frame * 2, ph);
      const slats = Math.floor(ph / 15);
      for (let i = 0; i < slats; i++) {
        const sy = y0 + i * 15;
        ctx.fillStyle = rgbStr(base.r + 14, base.g + 10, base.b + 6);
        ctx.fillRect(frame + 4, sy + 2, w - frame * 2 - 8, 8);
        ctx.fillStyle = 'rgba(35, 14, 4, 0.45)';
        ctx.fillRect(frame + 4, sy + 10, w - frame * 2 - 8, 4);
      }
      ctx.strokeStyle = rgbStr(base.r - 50, base.g - 35, base.b - 20);
      ctx.lineWidth = 3;
      ctx.strokeRect(frame, y0, w - frame * 2, ph);
    }

    drawLouverPanel(34, 240);
    drawLouverPanel(310, 166);

    const tex = configureTex(canvas, 1, 1, true);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    cache[key] = tex;
    return tex;
  }

  // 7. Paved Stone Courtyard Texture (Rumah Negeri Sembilan plinth)
  function createStonePaverTexture(repeatX, repeatY) {
    const key = `stone_${repeatX}_${repeatY}`;
    if (cache[key]) return cache[key];

    const w = 512;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const rand = seededRandom(303);

    ctx.fillStyle = '#B8B3AA';
    ctx.fillRect(0, 0, w, h);

    const grid = 6;
    const tile = w / grid;
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const v = 186 + (rand() - 0.5) * 28;
        ctx.fillStyle = rgbStr(v, v - 3, v - 8);
        ctx.fillRect(c * tile + 2, r * tile + 2, tile - 4, tile - 4);
      }
    }
    // Mottled stone grain
    for (let i = 0; i < 2400; i++) {
      const a = 0.04 + rand() * 0.06;
      ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(55,50,45,${a})`;
      ctx.fillRect(rand() * w, rand() * h, 3, 3);
    }

    const tex = configureTex(canvas, repeatX || 3, repeatY || 2, true);
    cache[key] = tex;
    return tex;
  }

  // 8. Lush Tropical Grass Clearing & Earthy Footpath (Rumah Panjang Diorama Base)
  function createGrassPathTexture() {
    if (cache.grassPath) return cache.grassPath;

    const w = 1024;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const rand = seededRandom(909);

    // Rich Bornean mossy grass gradient
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#586A35');
    g.addColorStop(0.55, '#687C3B');
    g.addColorStop(1, '#5D7034');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Shaded earthy ground directly under the longhouse stilts
    const under = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.62);
    under.addColorStop(0, 'rgba(66, 52, 34, 0.72)');
    under.addColorStop(0.7, 'rgba(78, 62, 39, 0.58)');
    under.addColorStop(1, 'rgba(78, 62, 39, 0)');
    ctx.fillStyle = under;
    ctx.fillRect(w * 0.06, h * 0.22, w * 0.88, h * 0.42);

    // Warm worn village dirt footpath along the front (just like Image 3!)
    ctx.save();
    ctx.strokeStyle = '#9D835C';
    ctx.lineWidth = 42;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.84);
    ctx.bezierCurveTo(w * 0.3, h * 0.88, w * 0.68, h * 0.78, w, h * 0.82);
    ctx.stroke();

    ctx.strokeStyle = '#B29870';
    ctx.lineWidth = 22;
    ctx.stroke();
    ctx.restore();

    // Organic grass blades & dappled texture
    for (let i = 0; i < 6500; i++) {
      const x = rand() * w;
      const y = rand() * h;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(130,152,72,0.18)' : 'rgba(42,56,22,0.18)';
      ctx.fillRect(x, y, 2 + rand() * 3, 4 + rand() * 5);
    }

    const tex = configureTex(canvas, 1, 1, true);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    cache.grassPath = tex;
    return tex;
  }

  RK.Textures = {
    createWoodPlankTexture,
    createRoofShingleTexture,
    createThatchTexture,
    createPapanCantikTexture,
    createMinangkabauUkiranTexture,
    createLouveredShutterTexture,
    createStonePaverTexture,
    createGrassPathTexture
  };
})(window.RumahKita);
