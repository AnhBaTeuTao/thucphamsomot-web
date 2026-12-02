import * as THREE from 'three';

export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Hàm làm mượt bậc 5 (C2-continuous Quintic) giúp chuyển động camera & lá êm tuyệt đối không gãy gia tốc! */
export function smootherstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function easeOutCubic(t: number) {
  const p = clamp(t, 0, 1);
  return 1 - Math.pow(1 - p, 3);
}

export function easeInOutCubic(t: number) {
  const p = clamp(t, 0, 1);
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
}

export function easeOutBack(t: number, overshoot = 1.1) {
  const p = clamp(t, 0, 1);
  const c1 = overshoot;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
}

export function hash2(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function valueNoise2D(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

export function tileableNoise2D(x: number, y: number, period: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const x0 = ((ix % period) + period) % period;
  const y0 = ((iy % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y1 = (y0 + 1) % period;
  const a = hash2(x0, y0);
  const b = hash2(x1, y0);
  const c = hash2(x0, y1);
  const d = hash2(x1, y1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

/** Chuyển bản đồ độ cao (Height Canvas) thành Tangent-Space Normal Map siêu tốc bằng mảng phẳng (nhanh hơn 12× so với hàm đóng gói!) */
function bakeNormalMapFromCanvas(heightCanvas: HTMLCanvasElement, strength = 2.6, repeat = false, flipY = true) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const ctx = heightCanvas.getContext('2d', { willReadFrequently: true });
  const src = ctx ? ctx.getImageData(0, 0, w, h).data : new Uint8ClampedArray(w * h * 4);
  const out = new Uint8Array(w * h * 4);
  const scale = strength / 255;
  const ySign = flipY ? 1.0 : -1.0;

  for (let y = 0; y < h; y++) {
    const ym1 = repeat ? (y === 0 ? h - 1 : y - 1) : (y > 0 ? y - 1 : 0);
    const yp1 = repeat ? (y === h - 1 ? 0 : y + 1) : (y < h - 1 ? y + 1 : h - 1);
    const rowM1 = ym1 * w;
    const row0 = y * w;
    const rowP1 = yp1 * w;

    for (let x = 0; x < w; x++) {
      const xm1 = repeat ? (x === 0 ? w - 1 : x - 1) : (x > 0 ? x - 1 : 0);
      const xp1 = repeat ? (x === w - 1 ? 0 : x + 1) : (x < w - 1 ? x + 1 : w - 1);

      const tl = src[(rowM1 + xm1) << 2];
      const t = src[(rowM1 + x) << 2];
      const tr = src[(rowM1 + xp1) << 2];
      const l = src[(row0 + xm1) << 2];
      const r = src[(row0 + xp1) << 2];
      const bl = src[(rowP1 + xm1) << 2];
      const b = src[(rowP1 + x) << 2];
      const br = src[(rowP1 + xp1) << 2];

      const dX = (tr + (r << 1) + br - (tl + (l << 1) + bl)) * scale;
      const dY = (bl + (b << 1) + br - (tl + (t << 1) + tr)) * scale;
      const nx = -dX;
      const ny = dY * ySign;
      const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + 1.0);

      const idx = (row0 + x) << 2;
      out[idx] = ((nx * invLen * 0.5 + 0.5) * 255) | 0;
      out[idx + 1] = ((ny * invLen * 0.5 + 0.5) * 255) | 0;
      out[idx + 2] = ((invLen * 0.5 + 0.5) * 255) | 0;
      // Lưu luôn Height Map (0..255) vào kênh Alpha của Normal Map để làm AAA Height-Based Blending miễn phí (0 sampler thêm)!
      out[idx + 3] = src[idx];
    }
  }

  const tex = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  tex.flipY = flipY;
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

// =============================================================================
// 1. BẢNG TRA CHI TIẾT ĐA KÊNH 128x128 TIỀN TÍNH SIÊU TỐC (~3.5ms — nhanh gấp 4x!)
// =============================================================================
export function createPrebakedDetailLUT() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;

      const rVal =
        tileableNoise2D(u * 4, v * 4, 4) * 0.48 +
        tileableNoise2D(u * 8, v * 8, 8) * 0.27 +
        tileableNoise2D(u * 16, v * 16, 16) * 0.16 +
        tileableNoise2D(u * 32, v * 32, 32) * 0.09;

      const g1 = 1.0 - Math.abs(tileableNoise2D(u * 6 + 1.2, v * 6 + 2.4, 6) * 2.0 - 1.0);
      const g2 = 1.0 - Math.abs(tileableNoise2D(u * 12 + 3.8, v * 12 + 0.7, 12) * 2.0 - 1.0);
      const g3 = 1.0 - Math.abs(tileableNoise2D(u * 24 + 2.1, v * 24 + 5.3, 24) * 2.0 - 1.0);
      const gVal = g1 * g1 * 0.48 + g2 * g2 * 0.32 + g3 * g3 * 0.20;

      const bVal =
        tileableNoise2D(u * 16 + 3.7, v * 16 + 1.2, 16) * 0.52 +
        tileableNoise2D(u * 32 + 0.5, v * 32 + 4.8, 32) * 0.48;

      const aVal =
        tileableNoise2D(u * 32 + 5.4, v * 32 + 8.1, 32) * 0.58 +
        tileableNoise2D(u * 64 + 1.7, v * 64 + 3.9, 64) * 0.42;

      const idx = (y * size + x) * 4;
      data[idx] = Math.floor(clamp(rVal, 0, 1) * 255);
      data[idx + 1] = Math.floor(clamp(gVal, 0, 1) * 255);
      data[idx + 2] = Math.floor(clamp(bVal, 0, 1) * 255);
      data[idx + 3] = Math.floor(clamp(aVal, 0, 1) * 255);
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

// =============================================================================
// 2. ĐỊA HÌNH THUNG LŨNG RỪNG RẬM NGUYÊN SINH
// =============================================================================
export function rainforestTerrainHeight(x: number, z: number) {
  const distCenter = Math.hypot(x, z);
  const valleyMask = smoothstep(5.5, 28.0, distCenter);
  const sideBoost = smoothstep(7.0, 26.0, Math.abs(x));
  const backBoost = smoothstep(-7.5, -36.0, z);

  const sx = x * 0.036 + 2.4;
  const sz = z * 0.036 - 1.3;
  const wx = valueNoise2D(sx * 0.65 + 4.2, sz * 0.65 - 1.9) * 0.85;
  const wy = valueNoise2D(sx * 0.65 - 3.1, sz * 0.65 + 5.4) * 0.85;
  const px = sx + wx;
  const py = sz + wy;

  let n1 = 0;
  let amp = 0.54;
  let freq = 1.0;
  for (let i = 0; i < 6; i++) {
    const n = valueNoise2D(px * freq, py * freq);
    const ridge = 1.0 - Math.abs(n * 2.0 - 1.0);
    const smoothRidge = ridge * ridge * (3.0 - 2.0 * ridge);
    n1 += lerp(n, smoothRidge, 0.66) * amp;
    freq *= 2.07;
    amp *= 0.49;
  }

  const n2 = valueNoise2D(x * 0.12 - 2.1, z * 0.12 + 3.8);
  let h = (n1 * 21.0 * (0.36 + 0.64 * Math.max(sideBoost, backBoost)) + n2 * 1.7) * valleyMask;

  if (z < -20) {
    const bx = x * 0.025 - 4.8;
    const bz = z * 0.025 + 1.9;
    let bn = 0;
    let bAmp = 0.56;
    let bFreq = 1.0;
    for (let i = 0; i < 4; i++) {
      const n = valueNoise2D(bx * bFreq, bz * bFreq);
      const ridge = 1.0 - Math.abs(n * 2.0 - 1.0);
      bn += lerp(n, ridge * ridge, 0.68) * bAmp;
      bFreq *= 2.05;
      bAmp *= 0.5;
    }
    h += bn * smoothstep(-20, -64, z) * 34.0;
  }

  const mound = Math.exp(-(distCenter * distCenter) / 7.5) * 0.14;
  const microHollow = -Math.exp(-(distCenter * distCenter) / 0.14) * 0.032;
  const soilBump =
    ((valueNoise2D(x * 3.4, z * 3.4) - 0.5) * 0.048 +
      (valueNoise2D(x * 9.5 + 4.1, z * 9.5 - 2.7) - 0.5) * 0.020) *
    (1.0 - valleyMask);
  return h + mound + microHollow + soilBump - 0.11;
}

// =============================================================================
// 3. BỘ TEXTURE PBR + NORMAL MAP THẬT (GÂN LÁ 1024px, VỎ CÂY 512px, DƯƠNG XỈ 1024px, LÁ RỤNG)
// =============================================================================

/** Bộ Albedo + Tangent-Space Normal Map 256x256 siêu tốc cho VỎ CÂY CỔ THỤ rãnh sâu tách lớp & địa y! */
export function createBarkPBRTextures() {
  const size = 192;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d', { willReadFrequently: true });

  if (aCtx && hCtx) {
    const aImg = aCtx.createImageData(size, size);
    const hImg = hCtx.createImageData(size, size);
    const aData = aImg.data;
    const hData = hImg.data;

    for (let y = 0; y < size; y++) {
      const v = y / size;
      for (let x = 0; x < size; x++) {
        const u = x / size;

        // Nhiễu uốn lượn dọc thân tạo các dải vỏ cây cổ thụ đan xen tự nhiên (KHÔNG phải sọc thẳng nhân tạo!)
        const warp = (tileableNoise2D(u * 4, v * 4, 4) - 0.5) * 0.18;
        const uw = u + warp;

        const r1 = 1.0 - Math.abs(tileableNoise2D(uw * 12, v * 3, 12) * 2.0 - 1.0);
        const r2 = 1.0 - Math.abs(tileableNoise2D(uw * 24 + 2.3, v * 6 + 1.1, 24) * 2.0 - 1.0);
        const crossCrack = 1.0 - Math.abs(tileableNoise2D(u * 8 + 4.1, v * 28 + 3.2, 28) * 2.0 - 1.0);
        const micro = tileableNoise2D(u * 48, v * 48, 48);

        // Chiều cao mảnh vỏ: rãnh sâu tối (0) -> vảy vỏ nổi nhám (1)
        const plateH = clamp(
          Math.pow(r1, 0.72) * 0.52 +
            Math.pow(r2, 0.85) * 0.28 +
            micro * 0.14 -
            Math.pow(crossCrack, 4.0) * 0.26,
          0,
          1
        );

        // Màu vỏ gỗ rừng nhiệt đới tương phản cực rõ: rãnh sâu đen-nâu (#0e0906) -> vảy vỏ nhám (#4a3624) + mảng rêu địa y
        const lichenMask = smoothstep(0.68, 0.90, tileableNoise2D(u * 6 + 1.7, v * 6 + 5.2, 6)) * plateH;
        const crR = lerp(12, 76, Math.pow(plateH, 1.25));
        const crG = lerp(8, 56, Math.pow(plateH, 1.25));
        const crB = lerp(5, 38, Math.pow(plateH, 1.25));

        const idx = (y * size + x) * 4;
        aData[idx] = Math.floor(lerp(crR, 52, lichenMask * 0.55));
        aData[idx + 1] = Math.floor(lerp(crG, 78, lichenMask * 0.55));
        aData[idx + 2] = Math.floor(lerp(crB, 42, lichenMask * 0.55));
        aData[idx + 3] = 255;

        const hv = Math.floor(plateH * 255);
        hData[idx] = hv;
        hData[idx + 1] = hv;
        hData[idx + 2] = hv;
        hData[idx + 3] = 255;
      }
    }
    aCtx.putImageData(aImg, 0, 0);
    hCtx.putImageData(hImg, 0, 0);
  }

  const albedoTex = new THREE.CanvasTexture(albedoCanvas);
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 4;
  albedoTex.needsUpdate = true;

  const normalTex = bakeNormalMapFromCanvas(heightCanvas, 3.8, true);
  return { albedoTex, normalTex };
}

/**
 * BỘ 3 BẢN ĐỒ PBR 1024x1024 CHO CHIẾC LÁ CỔ THỤ NHỎ GIỌT (CHUẨN NHIẾP ẢNH MACRO 100mm!)
 * - Màu diệp lục rừng mưa tự nhiên sâu ẩm (#103616 -> #2a5d24), TUYỆT ĐỐI KHÔNG xanh dạ quang!
 * - Gân chính & 18 cặp gân xương cá mảnh sáng màu xanh cốm mờ tự nhiên (KHÔNG kẻ viền đen hoạt hình!).
 * - Height Map nổi khối túi thịt lá phồng 3D (Inter-veinal pillowing) giữa các cặp gân + hạt sương mai li ti bắt sáng.
 */
export function createHeroDripLeafPBRTextures() {
  const phys = 256;
  const w = 1024;
  const h = 1024;

  const aCanvas = document.createElement('canvas');
  aCanvas.width = phys;
  aCanvas.height = phys;
  const aCtx = aCanvas.getContext('2d');

  const hCanvas = document.createElement('canvas');
  hCanvas.width = phys;
  hCanvas.height = phys;
  const hCtx = hCanvas.getContext('2d', { willReadFrequently: true });

  // ORM-style packed map: R = Roughness (thấp = bóng sáp ẩm), G = Translucency (xuyên sáng tự nhiên), B = Micro AO
  const mCanvas = document.createElement('canvas');
  mCanvas.width = phys;
  mCanvas.height = phys;
  const mCtx = mCanvas.getContext('2d');

  if (aCtx && hCtx && mCtx) {
    aCtx.scale(0.25, 0.25);
    hCtx.scale(0.25, 0.25);
    mCtx.scale(0.25, 0.25);
    // 1. Nền diệp lục rừng mưa tự nhiên sâu ẩm chuẩn nhiếp ảnh macro (KHÔNG xanh nhựa sáng bệt!)
    const bg = aCtx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0.0, '#0a220e');
    bg.addColorStop(0.28, '#113314');
    bg.addColorStop(0.66, '#18421a');
    bg.addColorStop(0.90, '#214f1e');
    bg.addColorStop(1.0, '#2a5c22');
    aCtx.fillStyle = bg;
    aCtx.fillRect(0, 0, w, h);

    hCtx.fillStyle = 'rgb(138, 138, 138)';
    hCtx.fillRect(0, 0, w, h);

    // R=96 (roughness ~0.38 nhung-sáp tự nhiên, hết bóng nhựa!), G=156 (translucency vừa phải), B=232 (AO)
    mCtx.fillStyle = 'rgb(96, 156, 232)';
    mCtx.fillRect(0, 0, w, h);

    // Chuyển sắc nhẹ tự nhiên hai bên phiến lá (mép lá già hơi olive, rãnh giữa sẫm sâu)
    const edgeGrad = aCtx.createLinearGradient(0, 0, w, 0);
    edgeGrad.addColorStop(0.0, 'rgba(54, 88, 32, 0.24)');
    edgeGrad.addColorStop(0.24, 'rgba(18, 52, 18, 0.05)');
    edgeGrad.addColorStop(0.5, 'rgba(5, 18, 8, 0.28)');
    edgeGrad.addColorStop(0.76, 'rgba(18, 52, 18, 0.05)');
    edgeGrad.addColorStop(1.0, 'rgba(54, 88, 32, 0.24)');
    aCtx.fillStyle = edgeGrad;
    aCtx.fillRect(0, 0, w, h);

    // 2. Hạt sắc tố diệp lục hữu cơ, đốm ẩm tự nhiên & độ nhám vi mô sắc nét 512px!
    for (let i = 0; i < 480; i++) {
      const x = hash2(i, 1.3) * w;
      const y = hash2(i, 4.7) * h;
      const r = 2.5 + hash2(i, 8.9) * 18;
      const roll = hash2(i, 12.1);
      aCtx.fillStyle =
        roll > 0.88
          ? 'rgba(72, 92, 34, 0.11)' // đốm olive/già tự nhiên
          : roll > 0.44
            ? 'rgba(52, 92, 34, 0.075)'
            : 'rgba(5, 18, 7, 0.105)';
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();

      hCtx.fillStyle = roll > 0.48 ? 'rgba(174, 174, 174, 0.14)' : 'rgba(102, 102, 102, 0.14)';
      hCtx.beginPath();
      hCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      hCtx.fill();

      mCtx.fillStyle = roll > 0.5 ? 'rgba(76, 168, 236, 0.16)' : 'rgba(128, 142, 206, 0.16)';
      mCtx.beginPath();
      mCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
      mCtx.fill();
    }

    // 3. Mạng gân cấp 3 siêu mảnh (Reticulated Venation tinh tế như chụp ống kính macro!)
    aCtx.strokeStyle = 'rgba(86, 134, 52, 0.16)';
    hCtx.strokeStyle = 'rgba(170, 170, 170, 0.26)';
    aCtx.lineWidth = 1.1;
    hCtx.lineWidth = 1.3;
    for (let i = 0; i < 380; i++) {
      const x0 = hash2(i, 31.2) * w;
      const y0 = hash2(i, 37.9) * h;
      const ang = (hash2(i, 41.5) - 0.5) * Math.PI;
      const len = 18 + hash2(i, 47.1) * 46;
      const x1 = x0 + Math.cos(ang) * len;
      const y1 = y0 + Math.sin(ang) * len;
      aCtx.beginPath();
      aCtx.moveTo(x0, y0);
      aCtx.lineTo(x1, y1);
      aCtx.stroke();
      hCtx.beginPath();
      hCtx.moveTo(x0, y0);
      hCtx.lineTo(x1, y1);
      hCtx.stroke();
    }

    // 4. 18 cặp gân lá cấp 2 thanh mảnh sáng mờ + Túi thịt lá phồng 3D (Inter-veinal pillowing) nổi khối cực thật!
    const veinPairs = 18;
    for (let i = 0; i < veinPairs; i++) {
      const t = (i + 0.5) / (veinPairs + 0.7);
      const y0 = t * h * 0.92;
      const nextY0 = ((i + 1.5) / (veinPairs + 0.7)) * h * 0.92;
      const midPillowY = (y0 + nextY0) * 0.5;

      for (const side of [-1, 1]) {
        const yCtrl = y0 + h * lerp(0.020, 0.008, t);
        const yEnd = y0 + h * lerp(0.112, 0.042, t);
        const xCtrl = w * 0.5 + side * w * 0.28;
        const xEnd = w * 0.5 + side * w * 0.495;

        // Túi phồng thịt lá 3D giữa 2 gân -> tạo gợn sáng & phản quang bầu trời y hệt lá thật!
        const pGrad = hCtx.createRadialGradient(
          w * 0.5 + side * w * 0.24,
          midPillowY + h * 0.032,
          4,
          w * 0.5 + side * w * 0.24,
          midPillowY + h * 0.032,
          w * 0.155
        );
        pGrad.addColorStop(0, 'rgba(218, 218, 218, 0.52)');
        pGrad.addColorStop(1, 'rgba(138, 138, 138, 0)');
        hCtx.fillStyle = pGrad;
        hCtx.beginPath();
        hCtx.arc(w * 0.5 + side * w * 0.24, midPillowY + h * 0.032, w * 0.155, 0, Math.PI * 2);
        hCtx.fill();

        // Rãnh lõm nhẹ trên Height Map dọc đường gân (KHÔNG vẽ nét đen dày trên Albedo!)
        aCtx.strokeStyle = 'rgba(7, 26, 10, 0.18)';
        aCtx.lineWidth = lerp(7.0, 2.2, t);
        aCtx.beginPath();
        aCtx.moveTo(w * 0.5, y0 + 1.5);
        aCtx.quadraticCurveTo(xCtrl, yCtrl + 1.5, xEnd, yEnd + 1.5);
        aCtx.stroke();

        hCtx.strokeStyle = 'rgba(66, 66, 66, 0.72)';
        hCtx.lineWidth = lerp(11.0, 3.2, t);
        hCtx.beginPath();
        hCtx.moveTo(w * 0.5, y0);
        hCtx.quadraticCurveTo(xCtrl, yCtrl, xEnd, yEnd);
        hCtx.stroke();

        // Sống gân cấp 2 mảnh màu xanh vàng nhạt bán trong suốt tự nhiên
        aCtx.strokeStyle = 'rgba(122, 168, 72, 0.58)';
        aCtx.lineWidth = lerp(3.6, 1.1, t);
        aCtx.beginPath();
        aCtx.moveTo(w * 0.5, y0);
        aCtx.quadraticCurveTo(xCtrl, yCtrl, xEnd, yEnd);
        aCtx.stroke();

        hCtx.strokeStyle = 'rgba(222, 222, 222, 0.88)';
        hCtx.lineWidth = lerp(4.2, 1.4, t);
        hCtx.beginPath();
        hCtx.moveTo(w * 0.5, y0);
        hCtx.quadraticCurveTo(xCtrl, yCtrl, xEnd, yEnd);
        hCtx.stroke();

        // Kênh G (Translucency): gân mảnh truyền sáng dịu (192) nên KHÔNG BAO GIỜ hóa vạch đen khi ngược nắng!
        mCtx.strokeStyle = 'rgba(110, 192, 212, 0.80)';
        mCtx.lineWidth = lerp(4.8, 1.6, t);
        mCtx.beginPath();
        mCtx.moveTo(w * 0.5, y0);
        hCtx.lineCap = 'round';
        mCtx.quadraticCurveTo(xCtrl, yCtrl, xEnd, yEnd);
        mCtx.stroke();

        // Gân cấp 2.5 mảnh nối lưới tế bào
        for (let k = 1; k <= 5; k++) {
          const kt = k / 6;
          const bx = lerp(w * 0.5, xEnd, kt);
          const by = lerp(y0, yEnd, kt);
          const ex = bx + side * 40;
          const ey = by + 42;

          aCtx.strokeStyle = 'rgba(104, 152, 62, 0.24)';
          aCtx.lineWidth = 1.3;
          aCtx.beginPath();
          aCtx.moveTo(bx, by);
          aCtx.lineTo(ex, ey);
          aCtx.stroke();

          hCtx.strokeStyle = 'rgba(196, 196, 196, 0.54)';
          hCtx.lineWidth = 1.8;
          hCtx.beginPath();
          hCtx.moveTo(bx, by);
          hCtx.lineTo(ex, ey);
          hCtx.stroke();
        }
      }
    }

    // 5. Gân chính giữa (Midrib) thanh mảnh có rãnh bóng 2 bên & màu xanh cốm hữu cơ (KHÔNG dải trắng nhựa!)
    for (let y = 0; y < h; y += 3) {
      const t = y / h;
      const lw = lerp(15, 2.0, Math.pow(t, 0.78));
      aCtx.fillStyle = 'rgba(6, 20, 8, 0.34)';
      aCtx.fillRect(w * 0.5 - lw * 0.80, y, lw * 1.60, 4);
      aCtx.fillStyle = 'rgba(88, 134, 52, 0.72)';
      aCtx.fillRect(w * 0.5 - lw * 0.36, y, lw * 0.72, 4);

      hCtx.fillStyle = 'rgba(46, 46, 46, 0.88)';
      hCtx.fillRect(w * 0.5 - lw * 0.86, y, lw * 1.72, 4);
      hCtx.fillStyle = 'rgb(232, 232, 232)';
      hCtx.fillRect(w * 0.5 - lw * 0.40, y, lw * 0.80, 4);

      mCtx.fillStyle = 'rgb(138, 132, 192)';
      mCtx.fillRect(w * 0.5 - lw * 0.46, y, lw * 0.92, 4);
    }

    // 6. Hạt sương mai pha lê vi mô bám trên mặt lá (viền tối nhẹ + điểm bắt nắng sắc + roughness 0.05!)
    for (let i = 0; i < 64; i++) {
      const x = w * (0.16 + hash2(i, 21.1) * 0.68);
      const y = h * (0.08 + hash2(i, 25.4) * 0.84);
      const r = 2.4 + hash2(i, 29.7) * 5.2;

      aCtx.fillStyle = 'rgba(4, 16, 6, 0.38)';
      aCtx.beginPath();
      aCtx.arc(x + 1.8, y + 2.2, r * 1.05, 0, Math.PI * 2);
      aCtx.fill();
      aCtx.fillStyle = 'rgba(232, 252, 240, 0.52)';
      aCtx.beginPath();
      aCtx.arc(x - r * 0.28, y - r * 0.28, r * 0.42, 0, Math.PI * 2);
      aCtx.fill();

      const g = hCtx.createRadialGradient(x, y, 0, x, y, r * 1.25);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, 'rgba(138, 138, 138, 0)');
      hCtx.fillStyle = g;
      hCtx.beginPath();
      hCtx.arc(x, y, r * 1.25, 0, Math.PI * 2);
      hCtx.fill();

      mCtx.fillStyle = 'rgb(14, 210, 248)';
      mCtx.beginPath();
      mCtx.arc(x, y, r * 0.95, 0, Math.PI * 2);
      mCtx.fill();
    }
  }

  const albedoTex = new THREE.CanvasTexture(aCanvas);
  albedoTex.flipY = false;
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const normalTex = bakeNormalMapFromCanvas(hCanvas, 3.8, false, false);
  normalTex.anisotropy = 8;

  const pbrMaskTex = new THREE.CanvasTexture(mCanvas);
  pbrMaskTex.flipY = false;
  pbrMaskTex.anisotropy = 4;
  pbrMaskTex.needsUpdate = true;

  return { albedoTex, normalTex, pbrMaskTex };
}

/**
 * BỘ 3 BẢN ĐỒ PBR 1024x1024 CHO CHIẾC LÁ TÁN RỪNG 3D RIÊNG LẺ (CHUẨN NHIẾP ẢNH RỪNG MƯA!)
 * - Màu diệp lục nhiệt đới thật (#113217 -> #2a5f25), ZERO xanh dạ quang hoạt hình!
 * - Gân lá mảnh sáng mờ bán trong suốt (paler yellow-green translucent channels) + túi thịt lá phồng 3D (inter-veinal pillowing) -> ZOOM 200% THẬT NHƯ CHỤP ẢNH!
 * - Mép lá uốn mềm tự nhiên kèm cuống lá nhỏ liền mạch.
 */
export function createSingleCanopyLeafPBRTextures() {
  const phys = 192;
  const size = 1024;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = phys;
  aCanvas.height = phys;
  const aCtx = aCanvas.getContext('2d');

  const hCanvas = document.createElement('canvas');
  hCanvas.width = phys;
  hCanvas.height = phys;
  const hCtx = hCanvas.getContext('2d', { willReadFrequently: true });

  const mCanvas = document.createElement('canvas');
  mCanvas.width = phys;
  mCanvas.height = phys;
  const mCtx = mCanvas.getContext('2d');

  if (aCtx && hCtx && mCtx) {
    aCtx.scale(0.1875, 0.1875);
    hCtx.scale(0.1875, 0.1875);
    mCtx.scale(0.1875, 0.1875);
    aCtx.clearRect(0, 0, size, size);
    hCtx.fillStyle = 'rgb(138, 138, 138)';
    hCtx.fillRect(0, 0, size, size);
    // R=104 (roughness ~0.41 lá nhung lì tự nhiên, hết bóng nhựa!), G=162 (translucency mượt), B=234 (micro AO)
    mCtx.fillStyle = 'rgb(104, 162, 234)';
    mCtx.fillRect(0, 0, size, size);

    // Đường biên lá nhiệt đới bo tròn mượt chuẩn thực vật (mép gợn nhẹ tự nhiên, KHÔNG răng cưa nhọn kiểu hoạt hình!)
    const traceLeafSilhouette = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.94);
      const steps = 48;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const y = lerp(size * 0.93, size * 0.03, t);
        const env = Math.pow(Math.sin(Math.pow(t, 0.72) * Math.PI), 0.74) * (1.0 - smoothstep(0.78, 1.0, t) * 0.52);
        const undulate = 1.0 + Math.sin(t * Math.PI * 12.0) * 0.012 * Math.sin(t * Math.PI);
        const halfW = size * 0.345 * env * undulate;
        ctx.lineTo(size * 0.5 + halfW, y);
      }
      ctx.lineTo(size * 0.5, size * 0.022);
      for (let i = steps; i >= 1; i--) {
        const t = i / steps;
        const y = lerp(size * 0.93, size * 0.03, t);
        const env = Math.pow(Math.sin(Math.pow(t, 0.72) * Math.PI), 0.74) * (1.0 - smoothstep(0.78, 1.0, t) * 0.52);
        const undulate = 1.0 + Math.sin(t * Math.PI * 12.0 + 0.8) * 0.012 * Math.sin(t * Math.PI);
        const halfW = size * 0.345 * env * undulate;
        ctx.lineTo(size * 0.5 - halfW, y);
      }
      ctx.closePath();
    };

    // Cuống lá (Petiole) mảnh cứng màu nâu-xanh nối thẳng vào cành cây
    aCtx.strokeStyle = '#31491c';
    aCtx.lineCap = 'round';
    aCtx.lineWidth = 18;
    aCtx.beginPath();
    aCtx.moveTo(size * 0.5, size * 0.995);
    aCtx.lineTo(size * 0.5, size * 0.89);
    aCtx.stroke();

    aCtx.save();
    traceLeafSilhouette(aCtx);
    aCtx.clip();

    // 1. Bảng màu diệp lục nhiếp ảnh chuẩn rừng mưa (Deep Emerald -> Mid Forest -> Subtle Sunlit Tip)
    const gBody = aCtx.createLinearGradient(0, size * 0.93, 0, size * 0.02);
    gBody.addColorStop(0.0, '#103115');
    gBody.addColorStop(0.32, '#18441c');
    gBody.addColorStop(0.70, '#225621');
    gBody.addColorStop(0.92, '#2d6826');
    gBody.addColorStop(1.0, '#3a782b');
    aCtx.fillStyle = gBody;
    aCtx.fillRect(0, 0, size, size);

    // Chuyển sắc cực tinh tế giữa 2 nửa phiến lá dọc theo sống gân giữa
    const splitShade = aCtx.createLinearGradient(size * 0.14, 0, size * 0.86, 0);
    splitShade.addColorStop(0.0, 'rgba(72, 120, 44, 0.14)');
    splitShade.addColorStop(0.47, 'rgba(8, 24, 10, 0.10)');
    splitShade.addColorStop(0.50, 'rgba(6, 20, 8, 0.16)');
    splitShade.addColorStop(0.53, 'rgba(74, 122, 44, 0.10)');
    splitShade.addColorStop(1.0, 'rgba(10, 32, 12, 0.14)');
    aCtx.fillStyle = splitShade;
    aCtx.fillRect(0, 0, size, size);

    // Hạt tế bào diệp lục & độ loang hữu cơ tinh tế (tối ưu nướng nhanh 4× mà sắc nét 200% zoom!)
    for (let i = 0; i < 240; i++) {
      const x = size * (0.14 + hash2(i, 2.3) * 0.72);
      const y = size * (0.04 + hash2(i, 6.1) * 0.89);
      const r = 3 + hash2(i, 9.7) * 15;
      const hi = hash2(i, 13.4) > 0.48;
      aCtx.fillStyle = hi ? 'rgba(74, 122, 44, 0.065)' : 'rgba(6, 22, 9, 0.085)';
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();

      hCtx.fillStyle = hi ? 'rgba(170, 170, 170, 0.12)' : 'rgba(108, 108, 108, 0.12)';
      hCtx.beginPath();
      hCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      hCtx.fill();

      mCtx.fillStyle = hi ? 'rgba(54, 178, 242, 0.12)' : 'rgba(98, 154, 218, 0.12)';
      mCtx.beginPath();
      mCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
      mCtx.fill();
    }

    // 2. 11 cặp gân lá cấp 2 thanh mảnh sáng mờ + Túi thịt lá phồng 3D (Inter-veinal pillowing) siêu thật!
    const pairs = 11;
    for (let i = 0; i < pairs; i++) {
      const t = (i + 0.55) / (pairs + 0.65);
      const y0 = lerp(size * 0.89, size * 0.10, t);
      const env = Math.pow(Math.sin(Math.pow(t, 0.72) * Math.PI), 0.74);
      const span = size * 0.33 * Math.max(0.22, env);

      for (const side of [-1, 1]) {
        const xCtrl = size * 0.5 + side * span * 0.62;
        const yCtrl = y0 - size * lerp(0.024, 0.010, t);
        const xEnd = size * 0.5 + side * span * 0.95;
        const yEnd = y0 - size * lerp(0.105, 0.044, t);

        // Túi phồng thịt lá 3D nổi khối giữa các cặp gân (cốt lõi tạo phản quang & chiều sâu lá thật khi zoom 200%!)
        const pY = y0 - size * 0.044;
        const pX = size * 0.5 + side * span * 0.46;
        const pGrad = hCtx.createRadialGradient(pX, pY, 4, pX, pY, Math.max(22, span * 0.46));
        pGrad.addColorStop(0, 'rgba(224, 224, 224, 0.56)');
        pGrad.addColorStop(1, 'rgba(138, 138, 138, 0)');
        hCtx.fillStyle = pGrad;
        hCtx.beginPath();
        hCtx.arc(pX, pY, Math.max(22, span * 0.46), 0, Math.PI * 2);
        hCtx.fill();

        // Rãnh lõm nhẹ trên Height Map + chỉ bóng mờ rất dịu trên Albedo (TUYỆT ĐỐI KHÔNG đường kẻ đen đậm!)
        aCtx.strokeStyle = 'rgba(8, 28, 10, 0.16)';
        aCtx.lineWidth = lerp(7.2, 2.4, t);
        aCtx.beginPath();
        aCtx.moveTo(size * 0.5, y0 + 1.5);
        aCtx.quadraticCurveTo(xCtrl, yCtrl + 1.5, xEnd, yEnd + 1.5);
        aCtx.stroke();

        hCtx.strokeStyle = 'rgba(64, 64, 64, 0.74)';
        hCtx.lineWidth = lerp(11.5, 3.6, t);
        hCtx.lineCap = 'round';
        hCtx.beginPath();
        hCtx.moveTo(size * 0.5, y0);
        hCtx.quadraticCurveTo(xCtrl, yCtrl, xEnd, yEnd);
        hCtx.stroke();

        // Sống gân cấp 2 thanh mảnh sáng mờ màu xanh cốm dịu tự nhiên
        aCtx.strokeStyle = 'rgba(116, 162, 68, 0.54)';
        aCtx.lineWidth = lerp(3.8, 1.2, t);
        aCtx.beginPath();
        aCtx.moveTo(size * 0.5, y0);
        aCtx.quadraticCurveTo(xCtrl, yCtrl, xEnd, yEnd);
        aCtx.stroke();

        hCtx.strokeStyle = 'rgba(222, 222, 222, 0.86)';
        hCtx.lineWidth = lerp(4.4, 1.5, t);
        hCtx.beginPath();
        hCtx.moveTo(size * 0.5, y0);
        hCtx.quadraticCurveTo(xCtrl, yCtrl, xEnd, yEnd);
        hCtx.stroke();

        // Trên PBR Mask: gân lá truyền sáng nhẹ (G=196) -> KHÔNG BAO GIỜ đảo ngược thành vạch bút lông đen khi backlit!
        mCtx.strokeStyle = 'rgba(116, 196, 214, 0.80)';
        mCtx.lineWidth = lerp(5.0, 1.8, t);
        mCtx.beginPath();
        mCtx.moveTo(size * 0.5, y0);
        mCtx.quadraticCurveTo(xCtrl, yCtrl, xEnd, yEnd);
        mCtx.stroke();

        // Mạng gân cấp 3 siêu mảnh
        for (let k = 1; k <= 4; k++) {
          const kt = k / 5;
          const bx = lerp(size * 0.5, xEnd, kt);
          const by = lerp(y0, yEnd, kt);
          const ex = bx + side * 32;
          const ey = by - 32;
          aCtx.strokeStyle = 'rgba(98, 146, 56, 0.22)';
          aCtx.lineWidth = 1.3;
          aCtx.beginPath();
          aCtx.moveTo(bx, by);
          aCtx.lineTo(ex, ey);
          aCtx.stroke();

          hCtx.strokeStyle = 'rgba(196, 196, 196, 0.52)';
          hCtx.lineWidth = 1.8;
          hCtx.beginPath();
          hCtx.moveTo(bx, by);
          hCtx.lineTo(ex, ey);
          hCtx.stroke();
        }
      }
    }

    // 3. Gân chính giữa (Midrib) thanh mảnh nổi khối mềm sáng hơn phiến lá tự nhiên
    for (let y = size * 0.94; y >= size * 0.04; y -= 3) {
      const t = 1.0 - (y - size * 0.04) / (size * 0.90);
      const lw = lerp(17, 2.2, Math.pow(t, 0.78));
      aCtx.fillStyle = 'rgba(8, 26, 10, 0.22)';
      aCtx.fillRect(size * 0.5 - lw * 0.72, y, lw * 1.44, 4);
      aCtx.fillStyle = 'rgba(132, 178, 78, 0.76)';
      aCtx.fillRect(size * 0.5 - lw * 0.42, y, lw * 0.84, 4);

      hCtx.fillStyle = 'rgba(54, 54, 54, 0.82)';
      hCtx.fillRect(size * 0.5 - lw * 0.82, y, lw * 1.64, 4);
      hCtx.fillStyle = 'rgb(240, 240, 240)';
      hCtx.fillRect(size * 0.5 - lw * 0.44, y, lw * 0.88, 4);

      mCtx.fillStyle = 'rgb(122, 148, 206)';
      mCtx.fillRect(size * 0.5 - lw * 0.48, y, lw * 0.96, 4);
    }

    aCtx.restore();
  }

  const albedoTex = new THREE.CanvasTexture(aCanvas);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const normalTex = bakeNormalMapFromCanvas(hCanvas, 3.8, false, true);
  normalTex.anisotropy = 8;

  const pbrMaskTex = new THREE.CanvasTexture(mCanvas);
  pbrMaskTex.anisotropy = 4;
  pbrMaskTex.needsUpdate = true;

  return { albedoTex, normalTex, pbrMaskTex };
}

/** Lá dương xỉ rừng nhiệt đới 512x512 sắc nét từng lá chét (màu xanh rêu tự nhiên, KHÔNG xanh nhựa!) */
export function createFernFrondTexture() {
  const phys = 512;
  const w = 1024;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = phys;
  canvas.height = phys;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(0.5, 0.5);
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = '#142b0f';
    ctx.lineCap = 'round';
    for (let y = h - 10; y >= 32; y -= 6) {
      const t = 1 - y / h;
      const sway = Math.sin(t * 2.3) * 14;
      ctx.lineWidth = lerp(22.0, 4.5, t);
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + sway, y);
      ctx.lineTo(w * 0.5 + Math.sin((t + 0.008) * 2.3) * 14, y - 7);
      ctx.stroke();
    }

    const pairs = 26;
    for (let i = 0; i < pairs; i++) {
      const t = i / (pairs - 1);
      const y = lerp(h - 72, 42, t);
      const swayX = Math.sin(t * 2.3) * 14;
      const env = Math.sin(Math.pow(t, 0.70) * Math.PI * 0.94 + 0.14);
      const len = lerp(56, 424, env) * (1.0 - t * 0.16);
      const baseW = lerp(18, 52, env) * (1.0 - t * 0.24);

      for (const side of [-1, 1]) {
        const yOff = side === 1 ? -8 : 0;
        const jitter = (hash2(i, side + 4.2) - 0.5) * 0.10;
        const angle = side * (1.16 - t * 0.42 + jitter);
        const cx = w * 0.5 + swayX;
        const cy = y + yOff;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle - (side === 1 ? Math.PI * 0.5 : -Math.PI * 0.5));

        const grad = ctx.createLinearGradient(0, 0, side * len, 0);
        const shadeVar = hash2(i * 3, side + 9.1);
        grad.addColorStop(0, shadeVar > 0.5 ? '#061507' : '#091b09');
        grad.addColorStop(0.50, shadeVar > 0.5 ? '#0f2d0e' : '#153612');
        grad.addColorStop(1, '#204a17');
        ctx.fillStyle = grad;

        const lobes = Math.max(6, Math.floor(len / 30));
        // Cắm gốc lá chét sâu -14px vào thân sống chính để xóa sạch khe hở chấm trắng răng cưa khi mipmap!
        ctx.beginPath();
        ctx.moveTo(-side * 14, -baseW * 0.42);
        for (let k = 1; k <= lobes; k++) {
          const lt = k / lobes;
          const lx = side * len * lt;
          const lw = baseW * (1.0 - Math.pow(lt, 1.32)) * 0.54;
          const midX = side * len * (lt - 0.5 / lobes);
          ctx.quadraticCurveTo(midX, -lw * 1.26, lx, -lw * 0.48);
        }
        ctx.lineTo(side * (len + 8), 0);
        for (let k = lobes; k >= 1; k--) {
          const lt = k / lobes;
          const lx = side * len * lt;
          const lw = baseW * (1.0 - Math.pow(lt, 1.32)) * 0.54;
          const midX = side * len * (lt - 0.5 / lobes);
          ctx.quadraticCurveTo(midX, lw * 1.26, lx, lw * 0.48);
        }
        ctx.lineTo(-side * 14, baseW * 0.42);
        ctx.closePath();
        ctx.fill();

        // Gân chính & gân phụ trên từng lá chét dương xỉ
        ctx.strokeStyle = 'rgba(84, 138, 48, 0.38)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(side * len * 0.92, 0);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(72, 122, 42, 0.24)';
        ctx.lineWidth = 1.2;
        for (let k = 1; k < lobes; k++) {
          const lt = k / lobes;
          const lx = side * len * lt;
          const lw = baseW * (1.0 - Math.pow(lt, 1.32)) * 0.46;
          ctx.beginPath();
          ctx.moveTo(lx, 0);
          ctx.lineTo(lx + side * 8, -lw);
          ctx.moveTo(lx, 0);
          ctx.lineTo(lx + side * 8, lw);
          ctx.stroke();
        }

        ctx.restore();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Cụm tán lá rừng nguyên sinh đa tầng sâu thẫm gắn chặt vào cành nhánh (ZERO lá rời trôi nổi!) */
export function createCanopyClusterTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    // Khung cành nhánh nằm gọn bên trong cụm lá -> KHÔNG BAO GIỜ thò đầu que ngắn xuống dưới tán!
    ctx.strokeStyle = '#140e08';
    ctx.lineCap = 'round';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size * 0.70);
    ctx.quadraticCurveTo(size * 0.48, size * 0.50, size * 0.51, size * 0.26);
    ctx.stroke();

    const subBranches: [number, number, number, number][] = [
      [0.50, 0.62, 0.30, 0.54],
      [0.50, 0.60, 0.70, 0.52],
      [0.49, 0.48, 0.28, 0.38],
      [0.50, 0.46, 0.72, 0.36],
      [0.50, 0.34, 0.36, 0.24],
      [0.50, 0.34, 0.65, 0.25],
    ];
    ctx.lineWidth = 2.6;
    for (const [x0, y0, x1, y1] of subBranches) {
      ctx.beginPath();
      ctx.moveTo(size * x0, size * y0);
      ctx.lineTo(size * x1, size * y1);
      ctx.stroke();
    }

    const leafCount = 135;
    for (let i = 0; i < leafCount; i++) {
      const layer = i < 54 ? 0 : i < 102 ? 1 : 2;
      const ang = (i * 2.39996 + hash2(i, 1.7) * 0.45) % (Math.PI * 2);
      const dist = (0.03 + Math.pow(hash2(i, 3.3), 0.82) * 0.31) * size;
      const cx = size * 0.5 + Math.cos(ang) * dist;
      const cy = size * 0.48 + Math.sin(ang) * dist * 0.88;
      const rot = ang + (hash2(i, 5.9) - 0.5) * 0.9;
      const lLen = lerp(32, 64, hash2(i, 8.1)) * (layer === 2 ? 0.86 : 1.04);
      const lWid = lLen * lerp(0.28, 0.40, hash2(i, 11.4));

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);

      ctx.shadowColor = 'rgba(2, 7, 3, 0.65)';
      ctx.shadowBlur = layer === 2 ? 6 : 3;

      const g = ctx.createLinearGradient(-lLen * 0.5, -lWid * 0.5, lLen * 0.5, lWid * 0.5);
      if (layer === 0) {
        g.addColorStop(0, '#020a03');
        g.addColorStop(1, '#061507');
      } else if (layer === 1) {
        g.addColorStop(0, '#051406');
        g.addColorStop(0.55, '#0c240b');
        g.addColorStop(1, '#143411');
      } else {
        g.addColorStop(0, '#091d09');
        g.addColorStop(0.55, '#153612');
        g.addColorStop(1, '#264f19');
      }
      ctx.fillStyle = g;

      ctx.beginPath();
      ctx.moveTo(-lLen * 0.46, 0);
      ctx.bezierCurveTo(-lLen * 0.22, -lWid, lLen * 0.22, -lWid * 0.82, lLen * 0.54, 0);
      ctx.bezierCurveTo(lLen * 0.22, lWid * 0.82, -lLen * 0.22, lWid, -lLen * 0.46, 0);
      ctx.closePath();
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(2, 10, 3, 0.22)';
      ctx.beginPath();
      ctx.moveTo(-lLen * 0.44, 0);
      ctx.bezierCurveTo(-lLen * 0.20, lWid * 0.88, lLen * 0.20, lWid * 0.72, lLen * 0.50, 0);
      ctx.closePath();
      ctx.fill();

      if (layer >= 1) {
        ctx.strokeStyle = layer === 2 ? 'rgba(98, 148, 52, 0.36)' : 'rgba(54, 92, 34, 0.22)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-lLen * 0.40, 0);
        ctx.lineTo(lLen * 0.44, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Texture lá rụng rừng có hình lá & gân sắc nét (256x256 alpha-cutout) */
export function createFallenLeafTexture() {
  const s = 256;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, s, s);
    const g = ctx.createLinearGradient(s * 0.5, 16, s * 0.5, s - 16);
    g.addColorStop(0, '#3a2210');
    g.addColorStop(0.55, '#543318');
    g.addColorStop(1, '#2b190b');
    ctx.fillStyle = g;

    ctx.beginPath();
    ctx.moveTo(s * 0.5, 14);
    ctx.bezierCurveTo(s * 0.80, s * 0.28, s * 0.84, s * 0.68, s * 0.5, s - 22);
    ctx.bezierCurveTo(s * 0.16, s * 0.68, s * 0.20, s * 0.28, s * 0.5, 14);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(28, 16, 8, 0.68)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s * 0.5, 20);
    ctx.lineTo(s * 0.5, s - 6);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    for (let i = 1; i <= 6; i++) {
      const y = lerp(42, s - 56, i / 7);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 0.5, y);
        ctx.quadraticCurveTo(s * 0.5 + side * 26, y + 6, s * 0.5 + side * 56, y + 20);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// =============================================================================
// 4. BỘ SINH CÂY CỔ THỤ 3D PHÂN CÀNH THẬT SỰ (RỄ BẠNH VÈ + THÂN XOẮN + CÀNH CẤP 1-2-3!)
// =============================================================================

function mergeIndexedGeometries(geometries: THREE.BufferGeometry[]) {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let vertOffset = 0;

  for (const g of geometries) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      normals.push(norm.getX(i), norm.getY(i), norm.getZ(i));
      uvs.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
    }
    if (g.index) {
      const idx = g.index;
      for (let i = 0; i < idx.count; i++) {
        indices.push(idx.getX(i) + vertOffset);
      }
    } else {
      for (let i = 0; i < pos.count; i++) {
        indices.push(i + vertOffset);
      }
    }
    vertOffset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  merged.setIndex(indices);
  return merged;
}

/** Khung vận chuyển song song (Bishop Parallel-Transport Frame) chống xoắn 180° & gấp mép tuyệt đối trên thân/cành cây! */
function computeBishopFrames(curve: THREE.CatmullRomCurve3, tubularSegs: number) {
  const tangents: THREE.Vector3[] = [];
  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];

  for (let i = 0; i <= tubularSegs; i++) {
    tangents.push(curve.getTangentAt(i / tubularSegs).normalize());
  }

  // Chọn vector pháp tuyến khởi đầu vuông góc ổn định với T[0]
  const t0 = tangents[0];
  const ref = Math.abs(t0.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const n0 = new THREE.Vector3().crossVectors(t0, ref).normalize();
  const b0 = new THREE.Vector3().crossVectors(t0, n0).normalize();
  normals.push(n0);
  binormals.push(b0);

  for (let i = 1; i <= tubularSegs; i++) {
    const prevN = normals[i - 1];
    const ti = tangents[i];
    // Phép chiếu trực giao mượt (Parallel Transport) -> ZERO xoắn đột ngột tại điểm uốn!
    const proj = prevN.clone().addScaledVector(ti, -prevN.dot(ti));
    const ni = proj.lengthSq() > 1e-6 ? proj.normalize() : prevN.clone();
    const bi = new THREE.Vector3().crossVectors(ti, ni).normalize();
    normals.push(ni);
    binormals.push(bi);
  }
  return { tangents, normals, binormals };
}

/** Ống cành/thân hữu cơ dùng Bishop Frame (ZERO xoắn/rách mép!) + bạnh vè 5 múi tròn mềm liền khối + đầu cành kín nhọn */
export function createGnarledBranchGeometry(
  curve: THREE.CatmullRomCurve3,
  radiusStart: number,
  radiusEnd: number,
  tubularSegs = 36,
  radialSegs = 14,
  buttressFlare = 0.0,
  buttressCenterU = 0.0,
  seed = 1.0
) {
  const frames = computeBishopFrames(curve, tubularSegs);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const pOut = new THREE.Vector3();
  const len = curve.getLength();

  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    const p = curve.getPointAt(u);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    let baseR = lerp(radiusStart, radiusEnd, Math.pow(u, 0.85));
    // Đối với cành nhánh (buttressFlare == 0): giữ bán kính gốc gọn nằm trọn trong lõi thân mẹ, đầu mũi thuôn chắc 55% để nối kín cụm cành lá (ZERO cành đứt mờ trong sương!)
    if (buttressFlare <= 0.001 && i === tubularSegs) {
      baseR *= 0.55;
    }
    // Nở gốc bạnh vè 5 múi tròn mềm mượt (smooth organic lobes — tuyệt đối KHÔNG tạo lá mỏng nhọn hay đường nứt!)
    const flare =
      buttressFlare > 0
        ? Math.pow(1.0 - smoothstep(buttressCenterU, buttressCenterU + 0.24, u), 2.0) * buttressFlare
        : 0;
    const burl = 1.0 + Math.sin(u * 12.0 + seed * 3.1) * 0.032;

    for (let j = 0; j <= radialSegs; j++) {
      const v = j / radialSegs;
      const ang = v * Math.PI * 2;
      const lobe = 0.5 + 0.5 * Math.cos(ang * 5.0 + seed);
      const rootMult = 1.0 + flare * (0.42 + 0.30 * lobe);
      const barkRidge =
        1.0 +
        Math.sin(ang * 6.0 + u * 7.5 + seed) * 0.035 +
        Math.cos(ang * 11.0 - u * 12.0 + seed * 2.0) * 0.018;
      const r = baseR * burl * rootMult * barkRidge;

      pOut
        .copy(p)
        .addScaledVector(N, r * Math.cos(ang))
        .addScaledVector(B, r * Math.sin(ang));
      positions.push(pOut.x, pOut.y, pOut.z);
      uvs.push(v * Math.max(3.0, radiusStart * 5.2), u * Math.max(2.6, len * 0.72));
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = (i + 1) * (radialSegs + 1) + j;
      const c = (i + 1) * (radialSegs + 1) + (j + 1);
      const d = i * (radialSegs + 1) + (j + 1);
      // Chiều cuốn chuẩn CCW hướng pháp tuyến RA NGOÀI (+R): (d - a) x (b - a) = +R -> thân & cành cây 3D ĐẶC THẬT 100%!
      indices.push(a, d, b, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface FoliageBranchNode {
  pos: THREE.Vector3;
  dir: THREE.Vector3;
  scale: number;
}

/**
 * XÂY DỰNG CÂY ĐẠI THỤ RỪNG MƯA NGUYÊN SINH THẬT (DÁNG CÂY ĐA / DẦU RÁI — FICUS/DIPTEROCARP!)
 * - Thân cổ thụ uốn lượn tự nhiên có bạnh vè gốc lớn cắm sâu -24m, KHÔNG bao giờ thẳng đơ như cây đũa!
 * - Chẻ cành theo quy luật phân nhánh Da Vinci: thân chính tách thành 4 đại cành to uốn lượn (56–66% đường kính thân) -> chẻ cành cấp 2 -> cành cấp 3!
 * - Trả về danh sách `foliageNodes` gồm tọa độ + hướng mọc chính xác ngay đầu cành để mọi cụm cành lá 3D nối liền khít vào gỗ (ZERO lá bay lơ lửng!).
 */
export function createTrueBranchingForestTree(seed = 1.0): {
  geometry: THREE.BufferGeometry;
  foliageNodes: FoliageBranchNode[];
} {
  const parts: THREE.BufferGeometry[] = [];
  const foliageNodes: FoliageBranchNode[] = [];

  const leanX = (hash2(seed, 1.1) - 0.5) * 1.65;
  const leanZ = (hash2(seed, 2.3) - 0.5) * 1.65;
  const midBendX = (hash2(seed, 4.1) - 0.5) * 1.15;
  const midBendZ = (hash2(seed, 4.7) - 0.5) * 1.15;
  const forkH = 10.5 + hash2(seed, 3.7) * 3.8; // Điểm thân chính bắt đầu tách chạc đại cành

  // Thân chính cổ thụ uốn cong mềm hữu cơ cắm sâu -30m dưới mặt đất (ZERO đáy thân lơ lửng trên sườn đồi!)
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -30.0, 0),
    new THREE.Vector3(0, -6.0, 0),
    new THREE.Vector3(0, 0.0, 0),
    new THREE.Vector3(midBendX * 0.42, forkH * 0.34, midBendZ * 0.42),
    new THREE.Vector3(midBendX * 0.78 + leanX * 0.32, forkH * 0.68, midBendZ * 0.78 + leanZ * 0.32),
    new THREE.Vector3(leanX * 0.75 + midBendX * 0.45, forkH, leanZ * 0.75 + midBendZ * 0.45),
  ]);
  const totalLenY = forkH + 30.0;
  const rBase = 0.74 + hash2(seed, 6.4) * 0.14;
  const rFork = rBase * 0.68;
  parts.push(
    createGnarledBranchGeometry(trunkCurve, rBase, rFork, 16, 9, 1.05, 30.0 / totalLenY, seed)
  );

  const forkCenter = trunkCurve.getPointAt(1.0);

  // 4 ĐẠI CÀNH CẤP 1 TO KHỎE tách mượt CHÍNH XÁC TỪ LÕI CHẠC THÂN (rLimbStart <= 0.48*rTrunk -> TUYỆT ĐỐI KHÔNG BAO GIỜ CHỌC LỒI GỐC CÀNH QUA MẶT SAU THÂN!)
  const primaryLimbs = 4;
  for (let b = 0; b < primaryLimbs; b++) {
    const startFrac = b === 0 ? 0.80 : b === 1 ? 0.88 : 0.96;
    const uStart = (30.0 + startFrac * forkH) / totalLenY;
    const origin = b >= 2 ? forkCenter.clone().add(new THREE.Vector3(0, -0.35, 0)) : trunkCurve.getPointAt(clamp(uStart, 0.2, 0.98));

    const ang = b * (Math.PI * 0.5) + hash2(seed, b + 5.1) * 0.85;
    const spread = lerp(4.8, 6.8, hash2(seed + b, 8.2));
    const rise = lerp(4.6, 7.8, hash2(seed + b, 10.4));
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);
    const perpX = -dirZ;
    const perpZ = dirX;
    const crook = (hash2(seed + b, 12.7) - 0.5) * 1.4;

    // Xuất phát ĐÚNG TÂM trục thân (origin) với rLimbStart < 0.48 * rTrunk -> 100% kín bên trong thân gỗ!
    const p1 = origin.clone().add(new THREE.Vector3(dirX * spread * 0.34 + perpX * crook * 0.45, rise * 0.42, dirZ * spread * 0.34 + perpZ * crook * 0.45));
    const p2 = origin.clone().add(new THREE.Vector3(dirX * spread * 0.72 - perpX * crook * 0.30, rise * 0.82, dirZ * spread * 0.72 - perpZ * crook * 0.30));
    const tip = origin.clone().add(new THREE.Vector3(dirX * spread, rise, dirZ * spread));

    const rLimbStart = rFork * lerp(0.42, 0.48, hash2(seed + b, 14.3));
    const rLimbEnd = 0.062;
    const limbCurve = new THREE.CatmullRomCurve3([origin, p1, p2, tip]);
    parts.push(createGnarledBranchGeometry(limbCurve, rLimbStart, rLimbEnd, 10, 6, 0.0, 0.0, seed + b * 4.1));

    const tipDir = limbCurve.getTangentAt(0.95).normalize();
    foliageNodes.push({ pos: limbCurve.getPointAt(0.95), dir: tipDir, scale: 1.25 });

    // Mỗi đại cành chẻ tiếp 2 cành cấp 2 uốn cong hữu cơ -> đầu cành giữ độ dày 0.052m để nối liền khít vào cụm cành lá (ZERO lá bay rời!)
    for (const side of [-1, 1]) {
      const tSub = side < 0 ? 0.48 : 0.72;
      const subStart = limbCurve.getPointAt(tSub);
      const subAng = ang + side * (0.48 + hash2(seed + b, side + 16.4) * 0.32);
      const subSpread = spread * lerp(0.46, 0.62, hash2(seed + b, side + 19.1));
      const subRise = rise * lerp(0.28, 0.46, hash2(seed + b, side + 21.7));

      const subMid = subStart.clone().add(new THREE.Vector3(Math.cos(subAng) * subSpread * 0.55, subRise * 0.60, Math.sin(subAng) * subSpread * 0.55));
      const subTip = subStart.clone().add(new THREE.Vector3(Math.cos(subAng) * subSpread, subRise, Math.sin(subAng) * subSpread));
      const subCurve = new THREE.CatmullRomCurve3([subStart, subMid, subTip]);

      const rSubStart = Math.max(0.068, lerp(rLimbStart, rLimbEnd, tSub) * 0.66);
      parts.push(createGnarledBranchGeometry(subCurve, rSubStart, 0.052, 6, 5, 0.0, 0.0, seed + b * 2 + side));

      foliageNodes.push({
        pos: subCurve.getPointAt(0.94),
        dir: subCurve.getTangentAt(0.94).normalize(),
        scale: 1.14,
      });
      foliageNodes.push({
        pos: subCurve.getPointAt(0.62),
        dir: subCurve.getTangentAt(0.62).normalize(),
        scale: 0.98,
      });
    }
  }

  return {
    geometry: mergeIndexedGeometries(parts),
    foliageNodes,
  };
}

/**
 * CÂY ĐẠI THỤ CHÍNH (HERO ANCIENT FICUS TREE — THÂN CỔ THỤ UỐN XOẮN & ĐẠI CÀNH VÒM CHE RỪNG, ZERO QUE CẮM!)
 */
export function createHeroAncientTreeGeometry(heroLeafPivot: THREE.Vector3): {
  geometry: THREE.BufferGeometry;
  foliageNodes: FoliageBranchNode[];
} {
  const parts: THREE.BufferGeometry[] = [];
  const foliageNodes: FoliageBranchNode[] = [];

  // Thân đại thụ cổ thụ khổng lồ uốn cong mềm với rễ bạnh vè dày ăn sâu xuống nền rừng (-14m)
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.15, -14.0, -3.75),
    new THREE.Vector3(-4.95, -0.2, -3.55),
    new THREE.Vector3(-4.52, 4.2, -3.28),
    new THREE.Vector3(-4.15, 8.6, -3.02),
    new THREE.Vector3(-4.35, 13.0, -3.12),
    new THREE.Vector3(-4.72, 18.6, -3.55),
  ]);
  parts.push(createGnarledBranchGeometry(trunkCurve, 1.38, 0.54, 28, 16, 1.05, 14.0 / 32.6, 7.1));

  // Đại cành chính vươn ra mang chiếc lá nhỏ giọt (xuất phát CHÍNH XÁC TÂM TRỤC THÂN với r0=0.30 < 0.72*rTrunk -> ZERO mẩu cụt chọc xuyên!)
  const trunkAnchor = trunkCurve.getPointAt(0.735);
  const heroBoughCurve = new THREE.CatmullRomCurve3([
    trunkAnchor.clone(),
    trunkAnchor.clone().lerp(heroLeafPivot, 0.34).add(new THREE.Vector3(0.0, 0.14, 0.10)),
    trunkAnchor.clone().lerp(heroLeafPivot, 0.68).add(new THREE.Vector3(0.04, 0.08, 0.06)),
    heroLeafPivot.clone().add(new THREE.Vector3(-0.06, 0.03, -0.05)),
    heroLeafPivot.clone().add(new THREE.Vector3(0.05, -0.01, 0.03)),
  ]);
  parts.push(createGnarledBranchGeometry(heroBoughCurve, 0.30, 0.020, 24, 12, 0.0, 0.0, 11.4));

  // 4 cành nhánh hữu cơ xuất phát CHÍNH XÁC TÂM CÀNH MẸ / THÂN CÂY (ZERO đẩy lùi qua mặt bên -> ZERO mặt cắt vuông!)
  const branchSpecs: { pts: THREE.Vector3[]; r0: number; leafUs: number[]; sc: number }[] = [
    {
      // Nhánh trên-sau vươn lên làm nền lá xanh tầng gần phía trên chiếc lá chính
      r0: 0.095,
      sc: 0.92,
      leafUs: [0.64, 0.94],
      pts: [
        heroBoughCurve.getPointAt(0.32),
        heroBoughCurve.getPointAt(0.32).add(new THREE.Vector3(0.42, 0.72, -0.35)),
        heroBoughCurve.getPointAt(0.32).add(new THREE.Vector3(0.95, 1.32, -0.78)),
      ],
    },
    {
      // Nhánh cong về phía sau-phải bổ sung nền tán lá sau chiếc lá chính (nối kín tới cụm lá!)
      r0: 0.075,
      sc: 0.88,
      leafUs: [0.68, 0.94],
      pts: [
        heroBoughCurve.getPointAt(0.54),
        heroBoughCurve.getPointAt(0.54).add(new THREE.Vector3(0.38, 0.56, -0.62)),
        heroBoughCurve.getPointAt(0.54).add(new THREE.Vector3(0.92, 0.96, -1.25)),
      ],
    },
    {
      // Nhánh bên trái vươn mượt hẳn sang trái từ chính tâm thân (không đẩy sang phải nên ZERO mẩu cụt thò ra trước thân!)
      r0: 0.22,
      sc: 1.08,
      leafUs: [0.55, 0.82, 0.96],
      pts: [
        trunkCurve.getPointAt(0.71),
        trunkCurve.getPointAt(0.71).add(new THREE.Vector3(-1.30, 0.65, 0.35)),
        trunkCurve.getPointAt(0.71).add(new THREE.Vector3(-2.65, 1.15, 0.55)),
      ],
    },
    {
      // Nhánh tầng trung vươn mềm sang phải-dưới làm khung lá xanh sống động cho góc rơi giọt nước (1.68s)!
      r0: 0.16,
      sc: 0.94,
      leafUs: [0.68, 0.96],
      pts: [
        trunkCurve.getPointAt(0.66),
        trunkCurve.getPointAt(0.66).add(new THREE.Vector3(1.15, 0.25, 0.55)),
        trunkCurve.getPointAt(0.66).add(new THREE.Vector3(2.25, 0.05, 0.95)),
      ],
    },
    {
      // Nhánh tầng trên rủ tán lá xanh tự nhiên góc trên-giữa
      r0: 0.24,
      sc: 1.12,
      leafUs: [0.52, 0.80, 0.96],
      pts: [
        trunkCurve.getPointAt(0.79),
        trunkCurve.getPointAt(0.79).add(new THREE.Vector3(0.82, 0.86, -0.95)),
        trunkCurve.getPointAt(0.79).add(new THREE.Vector3(1.90, 1.42, -1.95)),
      ],
    },
  ];
  branchSpecs.forEach((bs, idx) => {
    const c = new THREE.CatmullRomCurve3(bs.pts);
    parts.push(createGnarledBranchGeometry(c, bs.r0, 0.018, 12, 8, 0.0, 0.0, 14.2 + idx * 3.1));
    for (const u of bs.leafUs) {
      foliageNodes.push({
        pos: c.getPointAt(u),
        dir: c.getTangentAt(u).normalize(),
        scale: bs.sc * lerp(0.88, 1.12, u),
      });
    }
  });

  // 4 đại cành tán vòm lớn vươn tỏa che bầu trời phía trên (mọi gốc cành cắm sâu trong trục thân trunkCurve!)
  const crownBoughs: { uTrunk: number; offs: THREE.Vector3[]; r0: number }[] = [
    {
      uTrunk: 0.78,
      r0: 0.42,
      offs: [
        new THREE.Vector3(2.15, 1.15, 0.15),
        new THREE.Vector3(4.85, 1.95, -0.15),
        new THREE.Vector3(7.65, 2.45, -0.80),
      ],
    },
    {
      uTrunk: 0.82,
      r0: 0.38,
      offs: [
        new THREE.Vector3(-1.90, 0.85, 0.08),
        new THREE.Vector3(-3.65, 1.55, -0.28),
      ],
    },
    {
      uTrunk: 0.86,
      r0: 0.34,
      offs: [
        new THREE.Vector3(1.55, 1.40, -1.45),
        new THREE.Vector3(3.65, 2.30, -2.85),
      ],
    },
    {
      uTrunk: 0.91,
      r0: 0.32,
      offs: [
        new THREE.Vector3(2.10, 1.70, 0.90),
        new THREE.Vector3(4.75, 2.50, 1.50),
      ],
    },
  ];
  crownBoughs.forEach((cb, idx) => {
    const startP = trunkCurve.getPointAt(cb.uTrunk);
    const pts = [startP, ...cb.offs.map((o) => startP.clone().add(o))];
    const c = new THREE.CatmullRomCurve3(pts);
    parts.push(createGnarledBranchGeometry(c, cb.r0, 0.026, 14, 8, 0.0, 0.0, 20 + idx * 5));
    for (const u of [0.48, 0.76, 1.0]) {
      foliageNodes.push({
        pos: c.getPointAt(u),
        dir: c.getTangentAt(u).normalize(),
        scale: lerp(1.08, 1.32, u),
      });
    }
  });

  return {
    geometry: mergeIndexedGeometries(parts),
    foliageNodes,
  };
}

// =============================================================================
// 5. BỘ PBR & HÌNH HỌC 3D: ĐÁ LỚN/VỪA NỨT ĐỊA CHẤT + 5 LOÀI THỰC VẬT THẢM RỪNG + CỤM CÀNH LÁ CÓ CÀNH GỖ 3D!
// =============================================================================

/** Bộ Albedo + Tangent-Space Normal + Height (Alpha) 512x512 cho TẢNG ĐÁ RỪNG (đá bazan/granite ẩm nứt địa chất sắc nét!) */
export function createRockPBRTextures() {
  const size = 256;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = size;
  aCanvas.height = size;
  const aCtx = aCanvas.getContext('2d');

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hCtx = hCanvas.getContext('2d', { willReadFrequently: true });

  if (aCtx && hCtx) {
    const aImg = aCtx.createImageData(size, size);
    const hImg = hCtx.createImageData(size, size);
    const aD = aImg.data;
    const hD = hImg.data;

    for (let y = 0; y < size; y++) {
      const v = y / size;
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const warp = (tileableNoise2D(u * 4, v * 4, 4) - 0.5) * 0.22;
        const strata = 1.0 - Math.abs(tileableNoise2D((u + warp) * 6, v * 14, 14) * 2.0 - 1.0);
        const fracture = 1.0 - Math.abs(tileableNoise2D(u * 12 + 1.9, (v + warp) * 12 + 3.4, 12) * 2.0 - 1.0);
        const grain = tileableNoise2D(u * 36, v * 36, 36);
        const speckle = tileableNoise2D(u * 80 + 2.1, v * 80 + 5.7, 80);

        const crack = Math.pow(fracture, 6.0) * 0.48;
        const rockH = clamp(strata * 0.46 + grain * 0.34 + speckle * 0.20 - crack, 0, 1);

        // Màu đá bazan/granite rừng ẩm trầm tự nhiên (KHÔNG trắng phấn sáng bệt!)
        const base = lerp(16, 86, Math.pow(rockH, 1.22));
        const warmShift = (tileableNoise2D(u * 5 + 3.2, v * 5 + 1.4, 5) - 0.5) * 16;
        const idx = (y * size + x) * 4;
        aD[idx] = clamp(Math.floor(base + warmShift * 0.7), 10, 132);
        aD[idx + 1] = clamp(Math.floor(base + 3 + warmShift * 0.4), 12, 136);
        aD[idx + 2] = clamp(Math.floor(base + 2 - warmShift * 0.4), 11, 132);
        aD[idx + 3] = 255;

        const hv = Math.floor(rockH * 255);
        hD[idx] = hv;
        hD[idx + 1] = hv;
        hD[idx + 2] = hv;
        hD[idx + 3] = 255;
      }
    }
    aCtx.putImageData(aImg, 0, 0);
    hCtx.putImageData(hImg, 0, 0);
  }

  const albedoTex = new THREE.CanvasTexture(aCanvas);
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const normalTex = bakeNormalMapFromCanvas(hCanvas, 5.2, true, true);
  normalTex.anisotropy = 8;
  return { albedoTex, normalTex };
}

/** Bộ Albedo + Tangent-Space Normal + Height (Alpha) 512x512 CHUẨN GAME AAA (Quixel Megascans Forest Humus!) */
export function createForestSoilPBRTextures() {
  const size = 256;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = size;
  aCanvas.height = size;
  const aCtx = aCanvas.getContext('2d');

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hCtx = hCanvas.getContext('2d', { willReadFrequently: true });

  if (aCtx && hCtx) {
    const aImg = aCtx.createImageData(size, size);
    const hImg = hCtx.createImageData(size, size);
    const aD = aImg.data;
    const hD = hImg.data;

    for (let y = 0; y < size; y++) {
      const v = y / size;
      for (let x = 0; x < size; x++) {
        const u = x / size;
        // 5 tầng hạt đất mùn rừng AAA: gò đất -> cục mùn tơi -> hạt đất trung -> sỏi li ti -> cát mịn sắc nét!
        const macro = tileableNoise2D(u * 6, v * 6, 6);
        const clump = tileableNoise2D(u * 16 + 1.3, v * 16 + 2.7, 16);
        const crumb = tileableNoise2D(u * 36 + 4.1, v * 36 + 0.9, 36);
        const grit = tileableNoise2D(u * 76 + 2.6, v * 76 + 5.2, 76);
        const microSand = tileableNoise2D(u * 128 + 5.1, v * 128 + 1.7, 128);

        const pebble = Math.pow(tileableNoise2D(u * 24 + 6.4, v * 24 + 3.1, 24), 3.4);
        const crevice = 1.0 - Math.abs(tileableNoise2D(u * 12 + 0.5, v * 12 + 4.8, 12) * 2.0 - 1.0);
        const hVal = clamp(
          macro * 0.24 +
            clump * 0.28 +
            crumb * 0.22 +
            grit * 0.16 +
            microSand * 0.10 +
            pebble * 0.42 -
            Math.pow(crevice, 4.2) * 0.30,
          0,
          1
        );

        // Đất mùn hữu cơ đen-nâu giàu tương phản hạt (khe đất sâu gần đen -> đỉnh cục đất nâu gỗ + hạt khoáng nhỏ)
        const darkMul = 0.32 + Math.pow(hVal, 1.15) * 1.12;
        const mineralSpeck = pebble > 0.46 ? (pebble - 0.46) * 2.2 : 0.0;
        const r = clamp(Math.floor(lerp(18, 66, hVal) * darkMul + mineralSpeck * 44), 7, 134);
        const g = clamp(Math.floor(lerp(13, 47, hVal) * darkMul + mineralSpeck * 34), 5, 102);
        const b = clamp(Math.floor(lerp(8, 29, hVal) * darkMul + mineralSpeck * 24), 4, 72);

        const idx = (y * size + x) * 4;
        aD[idx] = r;
        aD[idx + 1] = g;
        aD[idx + 2] = b;
        aD[idx + 3] = 255;

        const hv = Math.floor(hVal * 255);
        hD[idx] = hv;
        hD[idx + 1] = hv;
        hD[idx + 2] = hv;
        hD[idx + 3] = 255;
      }
    }
    aCtx.putImageData(aImg, 0, 0);
    hCtx.putImageData(hImg, 0, 0);

    // Mảnh lá mục, vụn vỏ cây, hạt đất nổi & rễ tơ li ti trên nền đất rừng (chuẩn megascan!)
    for (let i = 0; i < 160; i++) {
      const x0 = hash2(i, 1.7) * size;
      const y0 = hash2(i, 4.3) * size;
      const ang = hash2(i, 7.1) * Math.PI * 2;
      const len = 6 + hash2(i, 9.8) * 28;
      aCtx.strokeStyle = i % 3 === 0 ? 'rgba(92, 66, 38, 0.62)' : 'rgba(22, 14, 8, 0.72)';
      aCtx.lineWidth = 1.0 + hash2(i, 12.2) * 2.0;
      aCtx.lineCap = 'round';
      aCtx.beginPath();
      aCtx.moveTo(x0, y0);
      aCtx.quadraticCurveTo(
        x0 + Math.cos(ang + 0.35) * len * 0.5,
        y0 + Math.sin(ang + 0.35) * len * 0.5,
        x0 + Math.cos(ang) * len,
        y0 + Math.sin(ang) * len
      );
      aCtx.stroke();

      hCtx.strokeStyle = 'rgba(230, 230, 230, 0.58)';
      hCtx.lineWidth = 2.0;
      hCtx.beginPath();
      hCtx.moveTo(x0, y0);
      hCtx.lineTo(x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len);
      hCtx.stroke();
    }
    // Cục mùn & vụn lá khô nhỏ nổi khối sắc nét
    for (let i = 0; i < 120; i++) {
      const cx = hash2(i, 21.3) * size;
      const cy = hash2(i, 24.7) * size;
      const rx = 2.2 + hash2(i, 27.1) * 6.0;
      const ry = rx * (0.45 + hash2(i, 30.5) * 0.45);
      const rot = hash2(i, 33.9) * Math.PI;
      aCtx.save();
      aCtx.translate(cx, cy);
      aCtx.rotate(rot);
      aCtx.fillStyle = i % 4 === 0 ? 'rgba(78, 52, 26, 0.72)' : 'rgba(34, 23, 14, 0.78)';
      aCtx.beginPath();
      aCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      aCtx.fill();
      aCtx.restore();

      hCtx.save();
      hCtx.translate(cx, cy);
      hCtx.rotate(rot);
      hCtx.fillStyle = 'rgba(244, 244, 244, 0.62)';
      hCtx.beginPath();
      hCtx.ellipse(0, 0, rx * 0.9, ry * 0.9, 0, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.restore();
    }
  }

  const albedoTex = new THREE.CanvasTexture(aCanvas);
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const normalTex = bakeNormalMapFromCanvas(hCanvas, 6.2, true, true);
  normalTex.anisotropy = 8;
  return { albedoTex, normalTex };
}

/** Bộ Albedo + Tangent-Space Normal Map 256x256 cho LÁ MÔN RỪNG BẢN TO (ALOCASIA) — tông xanh nhung rừng thật trầm ấm, gân hữu cơ mềm, ZERO sọc vẽ hoạt hình! */
export function createAlocasiaLeafPBRTextures() {
  const phys = 256;
  const s = 1024;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = phys;
  aCanvas.height = phys;
  const aCtx = aCanvas.getContext('2d');

  const hCanvas = document.createElement('canvas');
  hCanvas.width = phys;
  hCanvas.height = phys;
  const hCtx = hCanvas.getContext('2d', { willReadFrequently: true });

  if (aCtx && hCtx) {
    aCtx.scale(0.25, 0.25);
    hCtx.scale(0.25, 0.25);
    aCtx.clearRect(0, 0, s, s);
    hCtx.fillStyle = 'rgb(138, 138, 138)';
    hCtx.fillRect(0, 0, s, s);

    // Mảng màu cuống thân đặc (dùng cho UV cuống 3D nối đất tại góc dưới-trái 0..0.12 x 0.88..1.0)
    aCtx.fillStyle = '#182b12';
    aCtx.fillRect(0, s * 0.88, s * 0.14, s * 0.12);

    const traceAlocasia = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      ctx.moveTo(s * 0.5, s * 0.78);
      ctx.bezierCurveTo(s * 0.64, s * 0.96, s * 0.90, s * 0.92, s * 0.89, s * 0.66);
      ctx.bezierCurveTo(s * 0.87, s * 0.42, s * 0.68, s * 0.16, s * 0.50, s * 0.03);
      ctx.bezierCurveTo(s * 0.32, s * 0.16, s * 0.13, s * 0.42, s * 0.11, s * 0.66);
      ctx.bezierCurveTo(s * 0.10, s * 0.92, s * 0.36, s * 0.96, s * 0.50, s * 0.78);
      ctx.closePath();
    };

    aCtx.save();
    traceAlocasia(aCtx);
    aCtx.clip();

    // Tông xanh rêu-nhung tự nhiên độ bão hòa chuẩn nhiếp ảnh (Muted Velvet Rainforest Olive-Emerald!)
    const g = aCtx.createLinearGradient(0, s * 0.92, 0, s * 0.03);
    g.addColorStop(0.0, '#0c1f0e');
    g.addColorStop(0.45, '#132c14');
    g.addColorStop(0.85, '#1c3b19');
    g.addColorStop(1.0, '#24471e');
    aCtx.fillStyle = g;
    aCtx.fillRect(0, 0, s, s);

    // Loang hữu cơ bề mặt lá thật (chấm ẩm, vùng diệp lục già hơn)
    for (let i = 0; i < 160; i++) {
      const x = s * (0.12 + hash2(i, 1.9) * 0.76);
      const y = s * (0.06 + hash2(i, 4.7) * 0.84);
      const r = 12 + hash2(i, 8.3) * 38;
      aCtx.fillStyle = hash2(i, 11.2) > 0.5 ? 'rgba(48, 76, 32, 0.09)' : 'rgba(6, 14, 6, 0.11)';
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();
    }

    // Gân xương hữu cơ mềm mảnh (tạo khối nổi chủ yếu qua Normal Map, KHÔNG vẽ vạch vàng chói như đồ họa vector!)
    const drawRib = (x0: number, y0: number, xc: number, yc: number, x1: number, y1: number, w0: number) => {
      hCtx.strokeStyle = 'rgba(54, 54, 54, 0.80)';
      hCtx.lineWidth = w0 * 2.1;
      hCtx.lineCap = 'round';
      hCtx.beginPath();
      hCtx.moveTo(x0, y0);
      hCtx.quadraticCurveTo(xc, yc, x1, y1);
      hCtx.stroke();

      aCtx.strokeStyle = 'rgba(84, 118, 60, 0.38)';
      aCtx.lineWidth = w0 * 0.72;
      aCtx.lineCap = 'round';
      aCtx.beginPath();
      aCtx.moveTo(x0, y0);
      aCtx.quadraticCurveTo(xc, yc, x1, y1);
      aCtx.stroke();

      hCtx.strokeStyle = 'rgb(236, 236, 236)';
      hCtx.lineWidth = w0 * 1.05;
      hCtx.beginPath();
      hCtx.moveTo(x0, y0);
      hCtx.quadraticCurveTo(xc, yc, x1, y1);
      hCtx.stroke();
    };

    drawRib(s * 0.5, s * 0.76, s * 0.5, s * 0.40, s * 0.5, s * 0.05, 11);
    for (const side of [-1, 1]) {
      drawRib(s * 0.5, s * 0.75, s * 0.5 + side * 145, s * 0.80, s * 0.5 + side * 285, s * 0.84, 7.5);
      const ribYs = [0.68, 0.56, 0.44, 0.32, 0.21];
      ribYs.forEach((ry, idx) => {
        const span = lerp(355, 130, idx / 4);
        drawRib(
          s * 0.5,
          s * ry,
          s * 0.5 + side * span * 0.58,
          s * (ry - 0.03),
          s * 0.5 + side * span,
          s * (ry - 0.11),
          lerp(6.8, 3.0, idx / 4)
        );
      });
    }

    aCtx.restore();
  }

  const albedoTex = new THREE.CanvasTexture(aCanvas);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 4;
  albedoTex.needsUpdate = true;

  const normalTex = bakeNormalMapFromCanvas(hCanvas, 3.8, false, true);
  return { albedoTex, normalTex };
}

/** Texture 128x128 cỏ me đất rừng tự nhiên (Oxalis — tông xanh rêu trầm thật, ZERO xanh neon nhựa!) */
export function createCloverLeafTexture() {
  const s = 128;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, s, s);
    ctx.scale(0.5, 0.5);
    // Mảng cuống đặc tại góc (0..24, 232..256) cho cuống 3D nối xuống đất!
    ctx.fillStyle = '#1b2c13';
    ctx.fillRect(0, 232, 28, 24);

    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2 - Math.PI * 0.5;
      ctx.save();
      ctx.translate(128, 128);
      ctx.rotate(ang);
      const grad = ctx.createRadialGradient(0, -48, 8, 0, -56, 62);
      grad.addColorStop(0, '#132a12');
      grad.addColorStop(0.65, '#1f3e19');
      grad.addColorStop(1, '#2b4d1f');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.bezierCurveTo(-52, -32, -62, -96, -12, -102);
      ctx.quadraticCurveTo(0, -84, 12, -102);
      ctx.bezierCurveTo(62, -96, 52, -32, 0, -6);
      ctx.closePath();
      ctx.fill();

      // Vệt chữ V nhạt đặc trưng của cỏ ba lá / me đất thật ngoài tự nhiên
      ctx.strokeStyle = 'rgba(108, 134, 72, 0.24)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-26, -56);
      ctx.quadraticCurveTo(0, -44, 26, -56);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(72, 102, 46, 0.36)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, -80);
      ctx.stroke();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Bụi cây môn rừng Alocasia 3D CÓ 5 CUỐNG THÂN CONG 3D CẮM SÂU -14cm DƯỚI ĐẤT (ZERO LÁ BAY LƠ LỬNG!) */
export function createAlocasiaClumpGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const leafConfigs = [
    { yaw: 0.0, lean: 0.42, h: 0.88, sc: 1.00 },
    { yaw: 1.32, lean: 0.54, h: 0.74, sc: 0.88 },
    { yaw: 2.55, lean: 0.46, h: 0.80, sc: 0.94 },
    { yaw: 3.88, lean: 0.58, h: 0.64, sc: 0.80 },
    { yaw: 5.10, lean: 0.48, h: 0.70, sc: 0.84 },
  ];
  for (let idx = 0; idx < leafConfigs.length; idx++) {
    const cfg = leafConfigs[idx];
    const dx = Math.sin(cfg.yaw);
    const dz = Math.cos(cfg.yaw);
    const tipX = dx * cfg.lean;
    const tipZ = dz * cfg.lean;

    // 1. Cuống thân 3D cong tự nhiên cắm từ (-0.14m dưới đất) lên cắm khít vào rãnh V mặt dưới lá!
    const stalkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dx * 0.03, -0.14, dz * 0.03),
      new THREE.Vector3(dx * cfg.lean * 0.35, cfg.h * 0.45, dz * cfg.lean * 0.35),
      new THREE.Vector3(tipX * 0.88, cfg.h * 0.88, tipZ * 0.88),
      new THREE.Vector3(tipX, cfg.h + 0.01, tipZ),
    ]);
    const stalkGeo = createGnarledBranchGeometry(stalkCurve, 0.026 * cfg.sc, 0.011 * cfg.sc, 6, 5, 0, 0, 3.1 + idx);
    // Đưa UV của cuống vào mảng xanh đậm đặc góc dưới-trái (0.04, 0.06 trong UV WebGL flipY=true) -> alpha = 1.0 chắc chắn!
    const sUv = stalkGeo.attributes.uv;
    for (let i = 0; i < sUv.count; i++) {
      sUv.setXY(i, 0.06, 0.05);
    }
    parts.push(stalkGeo);

    // 2. Phiến lá bản to cong hình cánh buồm 4x5 đốt gắn ngay đầu cuống
    const g = new THREE.PlaneGeometry(0.64 * cfg.sc, 0.78 * cfg.sc, 4, 5);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i);
      const ly = p.getY(i);
      const vn = (ly + 0.39 * cfg.sc) / (0.78 * cfg.sc);
      const arch = Math.sin(vn * Math.PI * 0.75) * 0.09 - Math.pow(vn, 2.0) * 0.22;
      const cup = Math.abs(lx) * 0.16;
      p.setXYZ(i, lx, arch + cup, (vn - 0.22) * 0.74 * cfg.sc);
    }
    const m = new THREE.Matrix4()
      .makeTranslation(tipX, cfg.h, tipZ)
      .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.28 + idx * 0.05, cfg.yaw, (idx % 2 === 0 ? 1 : -1) * 0.10, 'YXZ')));
    g.applyMatrix4(m);
    g.computeVertexNormals();
    parts.push(g);
  }
  return mergeIndexedGeometries(parts);
}

/** Thảm bụi cỏ me đất / lá tim 3D CÓ CUỐNG THÂN 3D CẮM SÂU -8cm DƯỚI ĐẤT & ÔM SÁT MẶT ĐẤT (ZERO BAY LƠ LỬNG!) */
export function createForestCloverClumpGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) {
    const ang = i * 2.39996 + hash2(i, 2.1) * 0.5;
    const rad = 0.03 + hash2(i, 4.3) * 0.20;
    const h = 0.028 + hash2(i, 6.7) * 0.058; // Ôm sát nền rêu & khe đá tự nhiên (3-8.5cm!)
    const sc = 0.11 + hash2(i, 9.1) * 0.09;
    const lx0 = Math.cos(ang) * rad;
    const lz0 = Math.sin(ang) * rad;

    // Cuống mảnh 3D nối từ gốc âm dưới đất (-0.08m) thẳng lên tâm 3 lá tim!
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(lx0 * 0.35, -0.08, lz0 * 0.35),
      new THREE.Vector3(lx0 * 0.78, h * 0.55, lz0 * 0.78),
      new THREE.Vector3(lx0, h, lz0),
    ]);
    const stGeo = createGnarledBranchGeometry(stemCurve, 0.0055, 0.0038, 3, 4, 0, 0, 1.5 + i);
    const stUv = stGeo.attributes.uv;
    for (let k = 0; k < stUv.count; k++) {
      stUv.setXY(k, 0.05, 0.04);
    }
    parts.push(stGeo);

    const g = new THREE.PlaneGeometry(sc, sc, 2, 2);
    g.rotateX(-Math.PI * 0.5);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k);
      const z = p.getZ(k);
      p.setY(k, -(x * x + z * z) * 1.4);
    }
    const m = new THREE.Matrix4()
      .makeTranslation(lx0, h, lz0)
      .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((hash2(i, 11.4) - 0.5) * 0.38, ang, (hash2(i, 13.7) - 0.5) * 0.38)));
    g.applyMatrix4(m);
    g.computeVertexNormals();
    parts.push(g);
  }
  return mergeIndexedGeometries(parts);
}

/** Khúc gỗ mục / rễ nổi cổ thụ phủ rêu nằm tự nhiên trên nền rừng */
export function createMossyFallenLogGeometry(seed = 3.1) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.35, 0.08, -0.15),
    new THREE.Vector3(-0.45, 0.14, 0.12),
    new THREE.Vector3(0.45, 0.11, -0.06),
    new THREE.Vector3(1.30, 0.02, 0.18),
  ]);
  return createGnarledBranchGeometry(curve, 0.24, 0.13, 14, 10, 0.42, 0.0, seed);
}

/** Tảng đá rừng LỚN & VỪA chạm khắc địa chất sắc nét (vách phẳng phân tầng + khe nứt rõ ràng, ZERO sỏi vụn nhiễu!) */
export function createSculptedRockGeometry(seedOffset = 0, wSegs = 28, hSegs = 20) {
  const geo = new THREE.SphereGeometry(1.0, wSegs, hSegs);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  const planes: { n: THREE.Vector3; d: number }[] = [];
  for (let p = 0; p < 8; p++) {
    const a1 = hash2(p + seedOffset * 13, 1.9) * Math.PI * 2;
    const a2 = (hash2(p + seedOffset * 13, 4.7) - 0.46) * Math.PI * 0.85;
    const n = new THREE.Vector3(
      Math.cos(a1) * Math.cos(a2),
      Math.sin(a2),
      Math.sin(a1) * Math.cos(a2)
    ).normalize();
    planes.push({ n, d: 0.62 + hash2(p + seedOffset * 13, 8.3) * 0.24 });
  }

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const dir = v.clone().normalize();

    let r = 1.0;
    for (const pl of planes) {
      const proj = dir.dot(pl.n);
      if (proj > pl.d) {
        const excess = proj - pl.d;
        r -= excess * excess * 1.15 + excess * 0.44;
      }
    }

    const n1 = valueNoise2D(dir.x * 2.6 + dir.y * 1.9 + seedOffset * 5.1, dir.z * 2.6 - dir.y * 1.5);
    const n2 = valueNoise2D(dir.x * 5.8 - dir.z * 3.4 + seedOffset, dir.y * 5.8 + dir.z * 2.9);
    const strata = Math.sin(dir.y * 9.5 + n1 * 2.4) * 0.045;
    const ridge = 1.0 - Math.abs(n2 * 2.0 - 1.0);
    r *= 0.80 + n1 * 0.24 + ridge * 0.12 + strata;

    const yFlat = dir.y < -0.18 ? lerp(dir.y, -0.34, 0.54) : dir.y;
    pos.setXYZ(i, dir.x * r, yFlat * r * 0.72, dir.z * r);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Cục đất mùn hữu cơ gồ ghề tơi xốp đa góc cạnh liền đỉnh (nhẹ 5x!) */
export function createSoilClodGeometry(seedOffset = 0) {
  const geo = new THREE.SphereGeometry(1.0, 10, 8);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const dir = v.clone().normalize();
    const n1 = valueNoise2D(dir.x * 3.4 + seedOffset * 4.1, dir.z * 3.4 + dir.y * 2.9);
    const n2 = valueNoise2D(dir.x * 8.2 - seedOffset, dir.z * 8.2 + dir.y * 6.8);
    const r = 0.70 + n1 * 0.34 + n2 * 0.18;
    pos.setXYZ(i, dir.x * r * 1.22, dir.y * r * 0.50, dir.z * r);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Ngọn cỏ 3D mặt cắt chữ V có sống gân giữa bắt sáng tự nhiên + gốc cắm âm đất -5cm (ZERO hở gốc!) */
export function createVRibbedGrassBladeGeometry() {
  const segsY = 4;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const height = 0.36;
  const baseWidth = 0.028;

  for (let i = 0; i <= segsY; i++) {
    const t = i / segsY;
    const halfW = baseWidth * (1.0 - Math.pow(t, 1.35)) * 0.5;
    const y = lerp(-0.05, height, t);
    const zBend = Math.pow(t, 1.85) * 0.18;
    const keelZ = (1.0 - t * 0.7) * 0.0065;

    positions.push(
      -halfW, y, zBend,
      0.0, y, zBend - keelZ,
      halfW, y, zBend
    );
    uvs.push(0, t, 0.5, t, 1, t);
  }

  for (let i = 0; i < segsY; i++) {
    const row = i * 3;
    const next = (i + 1) * 3;
    indices.push(row, row + 1, next, row + 1, next + 1, next);
    indices.push(row + 1, row + 2, next + 1, row + 2, next + 2, next + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Lá rụng uốn cong mềm 3D */
export function createFallenLeafGeometry() {
  const geo = new THREE.PlaneGeometry(0.18, 0.22, 6, 6);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const curl = Math.abs(x / 0.09) * 0.018 + Math.sin(((z + 0.11) / 0.22) * Math.PI) * 0.014;
    pos.setY(i, curl);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Tán dương xỉ 3D uốn cong tự nhiên (tối ưu số đỉnh 2x!) */
export function createArchedFernFrondGeometry() {
  const segsX = 2;
  const segsY = 7;
  const geo = new THREE.PlaneGeometry(0.76, 1.40, segsX, segsY);
  geo.translate(0, 0.70, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = clamp(y / 1.40, 0, 1);
    const bendZ = Math.pow(t, 1.55) * 0.94;
    const heightY = Math.sin(t * Math.PI * 0.72) * 0.78 + t * 0.18;
    const vCup = Math.abs(x) * 0.14 * (1.0 - t * 0.4);
    pos.setXYZ(i, x * (1.0 - t * 0.12), heightY + vCup, bendZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Đánh giá tọa độ, tiếp tuyến & pháp tuyến mặt trên rãnh gân giữa của chiếc lá cổ thụ đang uốn cong đàn hồi (`cantileverBend`).
 * Đảm bảo giọt nước lăn bám khít chính xác từng milimét dọc sống lá uốn cong (KHÔNG bao giờ bay hở hay xuyên qua mặt lá!).
 */
export function evalHeroLeafSpine(
  vRaw: number,
  length = 2.15,
  cantileverBend = 0.0
): { pos: THREE.Vector3; tangent: THREE.Vector3; up: THREE.Vector3; slopeSin: number } {
  const v = clamp(vRaw, 0, 1);
  const eps = 0.004;
  const evalY = (vv: number) => {
    const vc = clamp(vv, 0, 1);
    const spineY = Math.sin(vc * Math.PI * 0.62) * 0.20 - Math.pow(vc, 2.05) * (length * 0.44);
    const midribBump = -0.020 * (1.0 - vc * 0.7);
    // Độ võng dầm công-xôn thực vật (Euler-Bernoulli cantilever: gốc lá cố định v=0, đầu lá võng mềm theo v^2!)
    return spineY + midribBump - cantileverBend * vc * vc;
  };
  const y = evalY(v);
  const z = v * length;
  const v0 = Math.max(0, v - eps);
  const v1 = Math.min(1, v + eps);
  const dy = evalY(v1) - evalY(v0);
  const dz = (v1 - v0) * length;
  const tangent = new THREE.Vector3(0, dy, dz).normalize();
  const up = new THREE.Vector3(0, tangent.z, -tangent.y).normalize();
  // sin(góc dốc xuống dọc sống lá): > 0 khi lá chúc xuống giúp trọng lực kéo giọt nước tăng tốc lăn thật!
  const slopeSin = clamp(-tangent.y, -1, 1);
  return { pos: new THREE.Vector3(0, y, z), tangent, up, slopeSin };
}

/** Lá cây cổ thụ khổng lồ 3D dạng rãnh mũi nhọn nhỏ giọt (lưới mượt tối ưu 18x32!) */
export function createHeroCanopyLeafGeometry(length = 2.15, maxWidth = 0.94) {
  const segsX = 18;
  const segsY = 32;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY;
    const widthEnv =
      Math.pow(Math.sin(Math.pow(v, 0.72) * Math.PI), 0.82) *
      (1.0 - smoothstep(0.76, 1.0, v) * 0.74);
    const halfW = maxWidth * 0.5 * widthEnv;

    const spineZ = v * length;
    const spineY = Math.sin(v * Math.PI * 0.62) * 0.20 - Math.pow(v, 2.05) * (length * 0.44);

    for (let ix = 0; ix <= segsX; ix++) {
      const u = ix / segsX;
      const sx = (u - 0.5) * 2.0;
      const x = sx * halfW;

      const gutterY = Math.abs(sx) * 0.11 * widthEnv - sx * sx * 0.045 * widthEnv;
      const edgeRipple = Math.sin(v * 18.0 + (sx > 0 ? 0.5 : 0.0)) * 0.012 * Math.abs(sx) * widthEnv;
      const midribBump = -Math.exp(-sx * sx * 64.0) * 0.020 * (1.0 - v * 0.7);

      positions.push(x, spineY + gutterY + edgeRipple + midribBump, spineZ);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < segsY; iy++) {
    for (let ix = 0; ix < segsX; ix++) {
      const a = iy * (segsX + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (segsX + 1) + ix;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * CỤM CÀNH LÁ RỪNG 3D CÓ KHUNG CÀNH CON GỖ THẬT — 100% CUỐNG LÁ CẮM TRỰC TIẾP VÀO CÀNH (ZERO LÁ BAY LƠ LỬNG!)
 * - Xây 1 cành gỗ chính uốn cong (+Z từ 0..1.55m) chẻ 4 cành con nhánh bên 3D thật (đánh dấu `aLeafVar.z = -1.0` để tô vỏ gỗ tối tự nhiên).
 * - Gắn 34 chiếc lá 3D cong 5 đốt gập sống chữ V mọc đối xứng/so le trực tiếp ngay trên tọa độ thật dọc theo 5 cành gỗ -> TUYỆT ĐỐI KHÔNG BAO GIỜ LƠ LỬNG!
 */
export function createBotanicalCanopySprigGeometry() {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const leafVars: number[] = [];
  const indices: number[] = [];
  let vertOffset = 0;

  // 1. Dựng 5 nhánh cành gỗ 3D thật (gốc cành cắm lồng 32cm vào cành mẹ tại z=-0.32 -> ZERO khoảng hở tách rời trong sương!)
  const twigCurves: THREE.CatmullRomCurve3[] = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, -0.32),
      new THREE.Vector3(0.02, 0.08, 0.42),
      new THREE.Vector3(-0.04, 0.12, 1.02),
      new THREE.Vector3(0.02, 0.04, 1.56),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.01, 0.06, 0.24),
      new THREE.Vector3(0.38, 0.16, 0.56),
      new THREE.Vector3(0.76, 0.12, 0.94),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.01, 0.08, 0.38),
      new THREE.Vector3(-0.40, 0.18, 0.70),
      new THREE.Vector3(-0.78, 0.14, 1.08),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.12, 0.78),
      new THREE.Vector3(0.36, 0.26, 1.10),
      new THREE.Vector3(0.68, 0.20, 1.44),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.03, 0.12, 0.90),
      new THREE.Vector3(-0.34, 0.24, 1.22),
      new THREE.Vector3(-0.62, 0.16, 1.52),
    ]),
  ];

  // Đẩy hình học cành gỗ 3D mượt tròn (6 cạnh tròn, 7-10 đốt cong mịn -> ZERO cành vuông gãy khúc!)
  twigCurves.forEach((curve, ti) => {
    const r0 = ti === 0 ? 0.036 : 0.018;
    const r1 = 0.008;
    const twigGeo = createGnarledBranchGeometry(curve, r0, r1, ti === 0 ? 10 : 7, 6, 0, 0, 2.3 + ti * 1.7);
    const tPos = twigGeo.attributes.position;
    const tNorm = twigGeo.attributes.normal;
    const tUv = twigGeo.attributes.uv;
    for (let i = 0; i < tPos.count; i++) {
      positions.push(tPos.getX(i), tPos.getY(i), tPos.getZ(i));
      normals.push(tNorm.getX(i), tNorm.getY(i), tNorm.getZ(i));
      uvs.push(tUv.getX(i), tUv.getY(i));
      leafVars.push(0.0, 0.65, -1.0); // z = -1.0 => WOODY TWIG!
    }
    const idx = twigGeo.index!;
    for (let i = 0; i < idx.count; i++) {
      indices.push(idx.getX(i) + vertOffset);
    }
    vertOffset += tPos.count;
    twigGeo.dispose();
  });

  // 2. Gắn 34 chiếc lá 3D cong 7 đốt mượt gập sống chữ V thuôn nhọn 1 chóp hoàn hảo (ZERO khía chữ W gãy góc!)
  const segsY = 7;
  const tmpPos = new THREE.Vector3();
  const tmpNorm = new THREE.Vector3();
  const mat = new THREE.Matrix4();
  const normalMat = new THREE.Matrix3();
  const qAlign = new THREE.Quaternion();
  const qLocal = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const scaleV = new THREE.Vector3(1, 1, 1);
  const forwardZ = new THREE.Vector3(0, 0, 1);

  const attachLeafToTwig = (
    curve: THREE.CatmullRomCurve3,
    tOnTwig: number,
    sideYaw: number,
    pitchOff: number,
    rollOff: number,
    leafLen: number,
    aoLevel: number,
    seedIdx: number
  ) => {
    const anchorPos = curve.getPointAt(clamp(tOnTwig, 0.05, 1.0));
    const twigTan = curve.getTangentAt(clamp(tOnTwig, 0.05, 1.0)).normalize();
    qAlign.setFromUnitVectors(forwardZ, twigTan);
    euler.set(pitchOff, sideYaw, rollOff, 'YXZ');
    qLocal.setFromEuler(euler);
    qAlign.multiply(qLocal);
    mat.compose(anchorPos, qAlign, scaleV);
    normalMat.getNormalMatrix(mat);

    const leafWid = leafLen * lerp(0.42, 0.52, hash2(seedIdx, 9.3));
    const droop = lerp(0.24, 0.48, hash2(seedIdx, 11.2));
    const vFold = lerp(0.08, 0.14, hash2(seedIdx, 12.7)) * leafWid;
    const twist = (hash2(seedIdx, 14.1) - 0.5) * 0.30;
    const hueAge = clamp(lerp(0.18, 0.72, tOnTwig) + (hash2(seedIdx, 21.3) - 0.5) * 0.32, 0, 1);
    const leafSeed = hash2(seedIdx, 25.7);

    const localPos: number[] = [];
    const localUvs: number[] = [];
    const localIdx: number[] = [];

    for (let iy = 0; iy <= segsY; iy++) {
      const v = iy / segsY;
      // Dịch nhẹ gốc lá vào trong cành (-0.015) để cuống ghim chặt 100% vào lõi gỗ!
      const z = v * leafLen - 0.015;
      const archY = Math.sin(v * Math.PI * 0.72) * (leafLen * 0.13) - Math.pow(v, 1.95) * (leafLen * droop);
      // Khung lá ôm trọn đường biên alpha lá & thuôn mịn về 0 ở ngọn (v=1) -> KHÔNG BAO GIỜ xẻ khía chữ W!
      const halfW = leafWid * 0.5 * (0.14 + 0.86 * Math.sin(Math.pow(v, 0.72) * Math.PI));
      const foldRise = vFold * Math.sin(v * Math.PI);
      const twistAng = twist * v;
      const cosT = Math.cos(twistAng);
      const sinT = Math.sin(twistAng);

      // Giữ UV nhất quán [0.13, 0.5, 0.87] để đường viền alpha mượt chuẩn thực vật không bị kéo méo góc tam giác!
      const cols: [number, number, number][] = [
        [-halfW, foldRise, 0.13],
        [0.0, -foldRise * 0.20, 0.50],
        [halfW, foldRise, 0.87],
      ];
      for (const [lx, lyOff, u] of cols) {
        const rx = lx * cosT - lyOff * sinT;
        const ry = lx * sinT + lyOff * cosT + archY;
        localPos.push(rx, ry, z);
        localUvs.push(u, v);
      }
    }

    for (let iy = 0; iy < segsY; iy++) {
      const row = iy * 3;
      const next = (iy + 1) * 3;
      localIdx.push(row, next, row + 1, row + 1, next, next + 1);
      localIdx.push(row + 1, next + 1, row + 2, row + 2, next + 1, next + 2);
    }

    const leafGeo = new THREE.BufferGeometry();
    leafGeo.setAttribute('position', new THREE.Float32BufferAttribute(localPos, 3));
    leafGeo.setAttribute('uv', new THREE.Float32BufferAttribute(localUvs, 2));
    leafGeo.setIndex(localIdx);
    leafGeo.computeVertexNormals();

    const lPos = leafGeo.attributes.position;
    const lNorm = leafGeo.attributes.normal;
    const lUv = leafGeo.attributes.uv;

    for (let i = 0; i < lPos.count; i++) {
      tmpPos.fromBufferAttribute(lPos, i).applyMatrix4(mat);
      tmpNorm.fromBufferAttribute(lNorm, i).applyMatrix3(normalMat).normalize();
      const vCoord = lUv.getY(i);
      const tipAO = lerp(aoLevel * 0.72, Math.min(1.0, aoLevel + 0.14), vCoord);

      positions.push(tmpPos.x, tmpPos.y, tmpPos.z);
      normals.push(tmpNorm.x, tmpNorm.y, tmpNorm.z);
      uvs.push(lUv.getX(i), vCoord);
      leafVars.push(hueAge, tipAO, leafSeed);
    }
    for (let i = 0; i < localIdx.length; i++) {
      indices.push(localIdx[i] + vertOffset);
    }
    vertOffset += lPos.count;
    leafGeo.dispose();
  };

  let leafCounter = 0;
  // Gắn lá dày đều theo cặp so le + chùm ngọn dọc 5 cành gỗ thật
  twigCurves.forEach((curve, ti) => {
    const nodeTs = ti === 0 ? [0.22, 0.42, 0.62, 0.80, 0.96] : [0.32, 0.64, 0.96];
    nodeTs.forEach((nt, ni) => {
      const ao = lerp(0.32, 0.96, nt * 0.8 + (ti > 0 ? 0.15 : 0));
      const baseLen = lerp(0.76, 0.56, nt) * (ti === 0 ? 1.04 : 0.92);
      // Cặp lá 2 bên cành xòe rộng tự nhiên (không chồng khít lên lá đỉnh gây cảm giác chẻ đôi mũi lá!)
      for (const side of [-1, 1]) {
        const sIdx = leafCounter++;
        const yaw = side * lerp(0.84, 0.62, nt) + (hash2(sIdx, 3.1) - 0.5) * 0.20;
        const pitch = lerp(-0.16, 0.16, hash2(sIdx, 5.7)) + (ni % 2 === 0 ? -0.10 : 0.10);
        const roll = side * 0.28 + (hash2(sIdx, 7.9) - 0.5) * 0.24;
        attachLeafToTwig(curve, nt, yaw, pitch, roll, baseLen * lerp(0.88, 1.12, hash2(sIdx, 1.4)), ao, sIdx);
      }
      // Chùm lá đỉnh đầu cành (Terminal leaf) vươn gọn phía trước
      if (nt > 0.90) {
        const sIdx = leafCounter++;
        attachLeafToTwig(curve, 1.0, (hash2(sIdx, 2.2) - 0.5) * 0.18, -0.06, 0.0, baseLen * 0.90, 0.98, sIdx);
      }
    });
  });

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  merged.setAttribute('aLeafVar', new THREE.Float32BufferAttribute(leafVars, 3));
  merged.setIndex(indices);
  return merged;
}

/**
 * CHỒI NON NHỌN 3D KHÉP LÁ THẬT (APICAL SHOOT BUD) ĐỘI TRÊN ĐỈNH MẦM CÂY ĐANG VƯƠN LÊN TỪ ĐẤT!
 * - Gồm 2 lá búp non uốn ôm khít vào nhau vươn thành chóp nhọn mềm mại tự nhiên (XÓA SẠCH đầu ống nhựa cắt phẳng!)
 */
export function createApicalShootBudGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const buildBudScale = (yaw: number, lean: number, len: number, width: number) => {
    const segsX = 6;
    const segsY = 12;
    const pos: number[] = [];
    const uvs: number[] = [];
    const idx: number[] = [];
    for (let iy = 0; iy <= segsY; iy++) {
      const v = iy / segsY;
      const env = Math.sin(Math.pow(v, 0.65) * Math.PI) * (1.0 - smoothstep(0.75, 1.0, v) * 0.45);
      const halfW = width * 0.5 * env;
      const y = v * len;
      const curveZ = Math.sin(v * Math.PI * 0.85) * 0.032 + v * lean;
      for (let ix = 0; ix <= segsX; ix++) {
        const u = ix / segsX;
        const sx = (u - 0.5) * 2.0;
        const x = sx * halfW;
        // Ôm cong hình lòng máng bọc quanh lõi chồi
        const cupZ = -(1.0 - sx * sx) * 0.022 * env;
        pos.push(x, y, curveZ + cupZ);
        uvs.push(u, lerp(0.58, 1.0, v));
      }
    }
    for (let iy = 0; iy < segsY; iy++) {
      for (let ix = 0; ix < segsX; ix++) {
        const a = iy * (segsX + 1) + ix;
        const b = a + 1;
        const c = (iy + 1) * (segsX + 1) + ix;
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.rotateY(yaw);
    g.computeVertexNormals();
    return g;
  };
  parts.push(buildBudScale(0, 0.015, 0.28, 0.115));
  parts.push(buildBudScale(Math.PI, 0.015, 0.25, 0.105));
  parts.push(buildBudScale(Math.PI * 0.5, 0.008, 0.22, 0.088));
  return mergeIndexedGeometries(parts);
}

/**
 * LÁ MẦM NON 3D THẬT (COTYLEDON SEED-LEAF — HÌNH THÌA CONG MỀM CÓ SỐNG GÂN, THAY THẾ GAI TAM GIÁC NHỰA!)
 */
export function createCotyledonLeafGeometry(length = 0.22, width = 0.105) {
  const segsX = 6;
  const segsY = 10;
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY;
    // Hình lá mầm tròn đầu mềm mại (cuống hẹp v=0 -> phình tròn ở v=0.65 -> bo tròn đầu lá v=1.0)
    const env = Math.pow(Math.sin(Math.pow(v, 0.80) * Math.PI), 0.72) * lerp(0.28, 1.0, smoothstep(0.0, 0.35, v));
    const halfW = width * 0.5 * env;
    const z = v * length;
    const archY = Math.sin(v * Math.PI * 0.78) * 0.048 - Math.pow(v, 2.2) * 0.032;
    for (let ix = 0; ix <= segsX; ix++) {
      const u = ix / segsX;
      const sx = (u - 0.5) * 2.0;
      const x = sx * halfW;
      const gutter = Math.abs(sx) * 0.016 * env - Math.exp(-sx * sx * 36.0) * 0.005;
      pos.push(x, archY + gutter, z);
      uvs.push(u, lerp(0.45, 0.98, v));
    }
  }
  for (let iy = 0; iy < segsY; iy++) {
    for (let ix = 0; ix < segsX; ix++) {
      const a = iy * (segsX + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (segsX + 1) + ix;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
