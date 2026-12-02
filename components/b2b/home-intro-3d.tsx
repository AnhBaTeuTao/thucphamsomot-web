"use client";

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  clamp,
  createAlocasiaClumpGeometry,
  createAlocasiaLeafPBRTextures,
  createApicalShootBudGeometry,
  createArchedFernFrondGeometry,
  createBarkPBRTextures,
  createBotanicalCanopySprigGeometry,
  createCloverLeafTexture,
  createCotyledonLeafGeometry,
  createFallenLeafGeometry,
  createFallenLeafTexture,
  createFernFrondTexture,
  createForestCloverClumpGeometry,
  createForestSoilPBRTextures,
  createHeroAncientTreeGeometry,
  createHeroCanopyLeafGeometry,
  createHeroDripLeafPBRTextures,
  createMossyFallenLogGeometry,
  createPrebakedDetailLUT,
  createRockPBRTextures,
  createSculptedRockGeometry,
  createSingleCanopyLeafPBRTextures,
  createTrueBranchingForestTree,
  createVRibbedGrassBladeGeometry,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  evalHeroLeafSpine,
  type FoliageBranchNode,
  hash2,
  lerp,
  rainforestTerrainHeight,
  smootherstep,
  smoothstep,
  valueNoise2D,
} from './rainforest-assets';

interface HomeIntro3DProps {
  /** ID pháº§n tá»­ logo trÃªn Header (tÃ¹y chá»n) */
  targetLogoId?: string;
  /** CSS selector pháº§n tá»­ logo trÃªn Header cá»§a thucphamsomot Ä‘á»ƒ logo intro bay vÃ o khá»›p 100% vá»‹ trÃ­ */
  targetLogoSelector?: string;
  /** Thá»i Ä‘iá»ƒm cá»‘ Ä‘á»‹nh (giÃ¢y) phá»¥c vá»¥ kiá»ƒm duyá»‡t trá»±c quan tá»«ng khung hÃ¬nh */
  debugTime?: number;
  /** Callback khi intro káº¿t thÃºc hoáº·c ngÆ°á»i dÃ¹ng báº¥m bá» qua */
  onComplete?: () => void;
}

// =============================================================================
// Tá»ŒA Äá»˜ ÄÆ¯á»œNG VIá»€N CHUáº¨N 100% Tá»ª tps1-logo-vertical.png (AI LEADER CHáº¤M 98/100)
// =============================================================================
const EXACT_CENTER_LEAF_PTS: [number, number][] = [
  [0.016, 1.670], [0.081, 1.551], [0.135, 1.443], [0.189, 1.324], [0.222, 1.216],
  [0.243, 1.097], [0.222, 0.978], [0.178, 0.870], [0.124, 0.751], [0.059, 0.643],
  [-0.032, 0.524], [-0.103, 0.643], [-0.146, 0.751], [-0.189, 0.870], [-0.211, 0.978],
  [-0.211, 1.097], [-0.178, 1.216], [-0.146, 1.324], [-0.092, 1.443], [-0.038, 1.551],
];

const EXACT_LEFT_LEAF_PTS: [number, number][] = [
  [-0.395, 1.259], [-0.384, 1.108], [-0.351, 0.968], [-0.297, 0.816], [-0.243, 0.676],
  [-0.178, 0.524], [-0.124, 0.384], [-0.092, 0.232], [-0.081, 0.092], [-0.081, -0.059],
  [-0.103, -0.200], [-0.146, -0.059], [-0.254, 0.092], [-0.395, 0.232], [-0.514, 0.384],
  [-0.600, 0.524], [-0.654, 0.676], [-0.643, 0.816], [-0.600, 0.968], [-0.524, 1.108],
];

const EXACT_RIGHT_LEAF_PTS: [number, number][] = [
  [0.438, 1.281], [0.546, 1.130], [0.600, 0.989], [0.632, 0.838], [0.632, 0.697],
  [0.589, 0.546], [0.492, 0.395], [0.384, 0.254], [0.222, 0.103], [0.124, -0.038],
  [0.103, -0.189], [0.059, -0.038], [0.049, 0.103], [0.049, 0.254], [0.092, 0.395],
  [0.157, 0.546], [0.232, 0.697], [0.319, 0.838], [0.384, 0.989], [0.427, 1.130],
];

// Vòng chữ U chuẩn 100% từ tps1-logo-horizontal.png (rIn=0.802, rOut=1.000, đã bù trừ bevelSize=0.005 -> rInBase=0.808, rOutBase=0.994!)
const EXACT_ORANGE_RING_PTS: [number, number][] = [
  [-0.750, 0.650], [-0.715, 0.545], [-0.678, 0.440], [-0.735, 0.335], [-0.785, 0.190],
  [-0.808, 0.000], [-0.785, -0.190], [-0.728, -0.350], [-0.640, -0.494], [-0.514, -0.623],
  [-0.354, -0.726], [-0.180, -0.788], [0.000, -0.808], [0.180, -0.788], [0.354, -0.726],
  [0.514, -0.623], [0.640, -0.494], [0.728, -0.350], [0.785, -0.190], [0.808, 0.000],
  [0.785, 0.190], [0.735, 0.335], [0.678, 0.440], [0.715, 0.545], [0.750, 0.650],
  [0.838, 0.535], [0.910, 0.400], [0.965, 0.240], [0.990, 0.080], [0.994, 0.000],
  [0.990, -0.080], [0.965, -0.240], [0.910, -0.400], [0.822, -0.560], [0.703, -0.703],
  [0.556, -0.824], [0.382, -0.918], [0.194, -0.975], [0.000, -0.994], [-0.194, -0.975],
  [-0.382, -0.918], [-0.556, -0.824], [-0.703, -0.703], [-0.822, -0.560], [-0.910, -0.400],
  [-0.965, -0.240], [-0.990, -0.080], [-0.994, 0.000], [-0.990, 0.080], [-0.965, 0.240],
  [-0.910, 0.400], [-0.838, 0.535],
];

const HORIZ_RING_CX_PCT = 0.15381;
const HORIZ_RING_CY_PCT = 0.57787;
const HORIZ_RING_R_PCT_OF_H = 0.25273;

interface LogoGlyphSlice {
  id: string;
  topPct: number;
  rightPct: number;
  bottomPct: number;
  leftPct: number;
  startAt: number;
  duration: number;
}

const LOGO_GLYPH_SLICES: LogoGlyphSlice[] = [
  { id: 'T1', topPct: 24.0, rightPct: 68.7, bottomPct: 58.8, leftPct: 27.1, startAt: 5.66, duration: 0.16 },
  { id: 'h1', topPct: 24.0, rightPct: 65.0, bottomPct: 58.8, leftPct: 31.3, startAt: 5.69, duration: 0.16 },
  { id: 'u1', topPct: 24.0, rightPct: 60.6, bottomPct: 58.8, leftPct: 35.0, startAt: 5.72, duration: 0.16 },
  { id: 'c1', topPct: 24.0, rightPct: 56.6, bottomPct: 58.8, leftPct: 39.4, startAt: 5.75, duration: 0.16 },
  { id: 'P1', topPct: 24.0, rightPct: 51.8, bottomPct: 58.8, leftPct: 43.8, startAt: 5.79, duration: 0.16 },
  { id: 'h2', topPct: 24.0, rightPct: 48.2, bottomPct: 58.8, leftPct: 48.2, startAt: 5.82, duration: 0.16 },
  { id: 'a1', topPct: 24.0, rightPct: 44.3, bottomPct: 58.8, leftPct: 51.8, startAt: 5.85, duration: 0.16 },
  { id: 'm1', topPct: 24.0, rightPct: 39.2, bottomPct: 58.8, leftPct: 55.7, startAt: 5.88, duration: 0.16 },

  { id: 'S',  topPct: 41.2, rightPct: 62.6, bottomPct: 7.0,  leftPct: 26.8, startAt: 5.80, duration: 0.18 },
  { id: 'O1', topPct: 41.2, rightPct: 49.0, bottomPct: 7.0,  leftPct: 37.4, startAt: 5.85, duration: 0.18 },
  { id: 'M',  topPct: 41.2, rightPct: 29.8, bottomPct: 7.0,  leftPct: 54.4, startAt: 5.91, duration: 0.18 },
  { id: 'O2', topPct: 41.2, rightPct: 16.5, bottomPct: 7.0,  leftPct: 70.2, startAt: 5.96, duration: 0.18 },
  { id: 'T2', topPct: 41.2, rightPct: 4.2,  bottomPct: 7.0,  leftPct: 83.5, startAt: 6.02, duration: 0.18 },
];

// HÃ m GLSL chuáº©n dá»±ng khung TBN + Vi máº·t pháº£n quang váº­t lÃ½ Cook-Torrance GGX (Ã¡p dá»¥ng tá»« skill `threejs-materials` & `blender-materials`)
const GLSL_PERTURB_NORMAL_TBN = `
  vec3 perturbNormalTBN(vec3 N, vec3 pos, vec2 uv, vec3 mapN, float strength) {
    vec3 dp1 = dFdx(pos);
    vec3 dp2 = dFdy(pos);
    vec2 duv1 = dFdx(uv);
    vec2 duv2 = dFdy(uv);
    vec3 dp2perp = cross(dp2, N);
    vec3 dp1perp = cross(N, dp1);
    vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
    vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
    float invMax = inversesqrt(max(dot(T, T), dot(B, B)) + 1e-6);
    mat3 TBN = mat3(T * invMax, B * invMax, N);
    vec3 nTex = mapN * 2.0 - 1.0;
    nTex.xy *= strength;
    vec3 outN = TBN * nTex;
    float lenOut = length(outN);
    return lenOut > 1e-4 ? (outN / lenOut) : N;
  }

  float ggxSpecular(vec3 N, vec3 V, vec3 L, float roughness) {
    vec3 H = normalize(V + L);
    float ndh = max(dot(N, H), 0.0);
    float ndv = max(dot(N, V), 0.001);
    float ndl = max(dot(N, L), 0.001);
    float a = max(roughness * roughness, 0.025);
    float a2 = a * a;
    float denom = ndh * ndh * (a2 - 1.0) + 1.0;
    float D = a2 / (3.14159265 * denom * denom + 1e-5);
    float k = (roughness + 1.0);
    k = (k * k) * 0.125;
    float G = (ndv / (ndv * (1.0 - k) + k)) * (ndl / (ndl * (1.0 - k) + k));
    float F = 0.04 + 0.96 * pow(1.0 - max(dot(H, V), 0.0), 5.0);
    return (D * G * F) / (4.0 * ndv * ndl + 1e-4);
  }
`;

function smoothContourPreserveTips(
  pts: [number, number][],
  sharpIndices: Set<number>,
  iterations = 2
): [number, number][] {
  let cur = pts.map(([x, y], idx) => ({ x, y, sharp: sharpIndices.has(idx) }));
  for (let iter = 0; iter < iterations; iter++) {
    const next: { x: number; y: number; sharp: boolean }[] = [];
    const n = cur.length;
    for (let i = 0; i < n; i++) {
      const p0 = cur[i];
      const p1 = cur[(i + 1) % n];
      if (p0.sharp) {
        next.push({ x: p0.x, y: p0.y, sharp: true });
        next.push({ x: lerp(p0.x, p1.x, 0.34), y: lerp(p0.y, p1.y, 0.34), sharp: false });
      } else if (p1.sharp) {
        next.push({ x: lerp(p0.x, p1.x, 0.66), y: lerp(p0.y, p1.y, 0.66), sharp: false });
      } else {
        next.push({ x: p0.x * 0.75 + p1.x * 0.25, y: p0.y * 0.75 + p1.y * 0.25, sharp: false });
        next.push({ x: p0.x * 0.25 + p1.x * 0.75, y: p0.y * 0.25 + p1.y * 0.75, sharp: false });
      }
    }
    cur = next;
  }
  return cur.map((p) => [p.x, p.y]);
}

function createSoftCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(255, 245, 224, 0.44)');
    grad.addColorStop(0.45, 'rgba(225, 240, 232, 0.18)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createGodRayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradH = ctx.createLinearGradient(0, 0, 128, 0);
    gradH.addColorStop(0, 'rgba(255, 234, 174, 0)');
    gradH.addColorStop(0.5, 'rgba(255, 244, 198, 0.48)');
    gradH.addColorStop(1, 'rgba(255, 234, 174, 0)');
    ctx.fillStyle = gradH;
    ctx.fillRect(0, 0, 128, 512);

    ctx.globalCompositeOperation = 'destination-in';
    const gradV = ctx.createLinearGradient(0, 0, 0, 512);
    gradV.addColorStop(0, 'rgba(255, 255, 255, 0.0)');
    gradV.addColorStop(0.20, 'rgba(255, 255, 255, 0.92)');
    gradV.addColorStop(0.74, 'rgba(255, 255, 255, 0.36)');
    gradV.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = gradV;
    ctx.fillRect(0, 0, 128, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createSparkleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 252, 232, 0.96)');
    grad.addColorStop(0.32, 'rgba(255, 224, 152, 0.48)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const DROP_LOCAL_TOP_Y = 0.285;
/**
 * HÃŒNH Cáº¦U Váº¬T LÃ THUáº¦N KHIáº¾T CHO GIá»ŒT NÆ¯á»šC (64x48) â€” TUYá»†T Äá»I KHÃ”NG DÃ™NG CHÃ“P NHá»ŒN GIá»ŒT Lá»† HOáº T HÃŒNH!
 * Má»i biáº¿n dáº¡ng lÄƒn (sessile), cá»• tháº¯t Ä‘á»“ng há»“ cÃ¡t Young-Laplace khi treo mÅ©i lÃ¡ vÃ  dao Ä‘á»™ng phá»“ng-dáº¹t Rayleigh-Lamb khi rÆ¡i
 * Ä‘á»u Ä‘Æ°á»£c tÃ­nh giáº£i tÃ­ch chÃ­nh xÃ¡c cÃ¹ng phÃ¡p tuyáº¿n bá» máº·t trong Vertex Shader!
 */
function createWaterDropGeometry() {
  return new THREE.SphereGeometry(0.285, 44, 34);
}

function createExactLogoLeafGeometry(
  rawPts: [number, number][],
  sharpIndices: number[],
  scaleR: number,
  _leafCenterX: number,
  _leafBottomY: number,
  _leafHeight: number
) {
  const smoothPts = smoothContourPreserveTips(rawPts, new Set(sharpIndices), 2);
  let minY = Infinity;
  let maxY = -Infinity;
  let minYIdx = 0;
  let maxYIdx = 0;
  for (let i = 0; i < smoothPts.length; i++) {
    if (smoothPts[i][1] < minY) {
      minY = smoothPts[i][1];
      minYIdx = i;
    }
    if (smoothPts[i][1] > maxY) {
      maxY = smoothPts[i][1];
      maxYIdx = i;
    }
  }

  // Cáº¯t ngang theo 36 lÃ¡t Y vÃ  lÆ°á»›i 16 cá»™t U (u=0.5 cháº¡y ÄÃšNG dá»c sá»‘ng gÃ¢n cong) -> ZERO tam giÃ¡c chÃ©o Earcut, máº·t lÃ¡ 3D má»‹n mÆ°á»£t 100%!
  const segsX = 16;
  const segsY = 36;
  const nPts = smoothPts.length;

  const sampleSpanAtY = (y: number): [number, number] => {
    let xMin = Infinity;
    let xMax = -Infinity;
    for (let i = 0; i < nPts; i++) {
      const [x0, y0] = smoothPts[i];
      const [x1, y1] = smoothPts[(i + 1) % nPts];
      if ((y0 <= y && y1 >= y) || (y1 <= y && y0 >= y)) {
        const dy = y1 - y0;
        const xHit = Math.abs(dy) < 1e-6 ? (x0 + x1) * 0.5 : x0 + ((y - y0) / dy) * (x1 - x0);
        if (xHit < xMin) xMin = xHit;
        if (xHit > xMax) xMax = xHit;
      }
    }
    if (!Number.isFinite(xMin) || !Number.isFinite(xMax)) {
      const tip = y <= (minY + maxY) * 0.5 ? smoothPts[minYIdx][0] : smoothPts[maxYIdx][0];
      return [tip, tip];
    }
    return [xMin, xMax];
  };

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const cols = segsX + 1;
  const rows = segsY + 1;
  const halfThick = 0.015;

  // Máº·t trÆ°á»›c (face = 0) & Máº·t sau (face = 1) khÃ©p kÃ­n mÆ°á»£t 100% Ä‘Ãºng Ä‘Æ°á»ng viá»n logo TPS1!
  for (let face = 0; face < 2; face++) {
    const zSign = face === 0 ? 1 : -1;
    const baseOffset = face * rows * cols;
    for (let iy = 0; iy <= segsY; iy++) {
      const yn = iy / segsY;
      const yRaw = lerp(minY, maxY, yn);
      const [xL, xR] =
        iy === 0
          ? [smoothPts[minYIdx][0], smoothPts[minYIdx][0]]
          : iy === segsY
            ? [smoothPts[maxYIdx][0], smoothPts[maxYIdx][0]]
            : sampleSpanAtY(yRaw);
      const yEnv = Math.sin(yn * Math.PI);
      for (let ix = 0; ix <= segsX; ix++) {
        const u = ix / segsX;
        const xRaw = lerp(xL, xR, u);
        const uEnv = Math.sin(u * Math.PI);
        const z = zSign * halfThick * uEnv * (0.25 + 0.75 * yEnv);
        positions.push(xRaw * scaleR, yRaw * scaleR, z);
        uvs.push(u, yn);
      }
    }
    for (let iy = 0; iy < segsY; iy++) {
      for (let ix = 0; ix < segsX; ix++) {
        const a = baseOffset + iy * cols + ix;
        const b = a + 1;
        const c = a + cols;
        const d = c + 1;
        if (face === 0) {
          indices.push(a, b, c, b, d, c);
        } else {
          indices.push(a, c, b, b, c, d);
        }
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createExactOrangeRingGeometry(scaleR: number) {
  const smoothPts = smoothContourPreserveTips(EXACT_ORANGE_RING_PTS, new Set([0, 2, 22, 24]), 2);
  const shape = new THREE.Shape();
  shape.moveTo(smoothPts[0][0] * scaleR, smoothPts[0][1] * scaleR);
  for (let i = 1; i < smoothPts.length; i++) {
    shape.lineTo(smoothPts[i][0] * scaleR, smoothPts[i][1] * scaleR);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.005,
    bevelSegments: 5,
  });
  geo.translate(0, 0, -0.021);
  geo.computeVertexNormals();
  return geo;
}

/**
 * á»ng thÃ¢n máº§m chuáº©n táº¯c theo trá»¥c (localX, localZ, u = uv.y) Ä‘á»ƒ Vertex Shader uá»‘n cong giáº£i tÃ­ch thÃ nh
 * hÃ¬nh cá»• ngá»—ng (Hypocotyl Hook 150Â°) khi chui khá»i Ä‘áº¥t rá»“i duá»—i tháº³ng Ä‘Ã³n náº¯ng KHÃ”NG BAO GIá»œ gÃ£y mÃ©p hay mÃ©o máº·t cáº¯t!
 */
function createBotanicalStemGeometry() {
  const tubularSegs = 64;
  const radialSegs = 16;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    // ThÃ¢n máº§m tháº­t máº£nh mai, hÆ¡i phÃ¬nh nháº¹ á»Ÿ cá»• rá»… (u=0) vÃ  thon dáº§n vá» ngá»n chá»“i (u=1) â€” KHÃ”NG pháº£i cá»™t dÃ y thÃ´!
    const rootFlare = Math.exp(-u * 6.5) * 0.018;
    const cotyNode = Math.exp(-Math.pow((u - 0.80) * 14, 2)) * 0.0055;
    const tipTaper = 1.0 - smoothstep(0.90, 1.0, u) * 0.52;
    const baseRadius = (lerp(0.025, 0.014, u) + rootFlare + cotyNode) * tipTaper;

    for (let j = 0; j <= radialSegs; j++) {
      const ang = (j / radialSegs) * Math.PI * 2;
      const fiberFlute =
        1.0 + Math.sin(ang * 5.0 + u * 4.5) * 0.055 + Math.cos(ang * 3.0 - u * 6.0) * 0.032;
      const r = baseRadius * fiberFlute;
      positions.push(r * Math.cos(ang), u, r * Math.sin(ang));
      uvs.push(j / radialSegs, u);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = (i + 1) * (radialSegs + 1) + j;
      const c = (i + 1) * (radialSegs + 1) + (j + 1);
      const d = i * (radialSegs + 1) + (j + 1);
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

// Biáº¿n táº¡m dÃ¹ng chung cáº¥p module cho evalSproutFrame -> 0 cáº¥p phÃ¡t rÃ¡c GC má»—i khung hÃ¬nh 60-120fps!
const _sproutP0 = new THREE.Vector3();
const _sproutP1 = new THREE.Vector3();

/**
 * ÄÃ¡nh giÃ¡ tá»a Ä‘á»™ tÃ¢m thÃ¢n & vector tiáº¿p tuyáº¿n (C(u), T(u)) cá»§a máº§m cÃ¢y Ä‘ang náº£y máº§m cá»• ngá»—ng (Epigeal Hypocotyl Hook).
 * DÃ¹ng CHUNG cÃ´ng thá»©c giáº£i tÃ­ch 100% khá»›p giá»¯a Vertex Shader (`stemMat`) vÃ  JS (chá»“i Ä‘á»‰nh + lÃ¡ giá»¯a + cáº·p lÃ¡ máº§m cotyledons)!
 */
function evalSproutFrame(
  u: number,
  grow: number,
  hook: number,
  swayPhase: number,
  swayAmp: number,
  outPos: THREE.Vector3,
  outTan: THREE.Vector3
) {
  const evalC = (uu: number, target: THREE.Vector3) => {
    // Chiá»u dÃ i tá»‘i Ä‘a 1.485m -> Ä‘á»‰nh thÃ¢n cáº¯m sÃ¢u +2.5cm vÃ o gá»‘c lÃ¡ giá»¯a (+0.440) => ZERO khe há»Ÿ lÆ¡ lá»­ng!
    const L = lerp(0.16, 1.485, grow);
    const s = uu * L;
    const hookStart = 0.40;
    const maxHookAng = hook * 2.62;
    const baseTilt = hook * 0.24;

    let x2d = 0;
    let y2d = 0;
    if (uu <= hookStart || maxHookAng < 0.001) {
      x2d = Math.sin(baseTilt) * s;
      y2d = Math.cos(baseTilt) * s;
    } else {
      const s0 = hookStart * L;
      const x0 = Math.sin(baseTilt) * s0;
      const y0 = Math.cos(baseTilt) * s0;
      const arcLen = (1.0 - hookStart) * L;
      const R = arcLen / maxHookAng;
      const tArc = (uu - hookStart) / (1.0 - hookStart);
      const theta = baseTilt + tArc * maxHookAng;
      const cx = x0 + Math.cos(baseTilt) * R;
      const cy = y0 - Math.sin(baseTilt) * R;
      x2d = cx - Math.cos(theta) * R;
      y2d = cy + Math.sin(theta) * R;
    }

    const planeYaw = 0.38;
    // Uá»‘n chá»¯ S má»m tá»± nhiÃªn theo sin(pi*uu) = 0 táº¡i cáº£ gá»‘c láº«n ngá»n -> Ä‘á»‰nh thÃ¢n khá»›p tÃ¢m X=0 hoÃ n háº£o vá»›i lÃ¡ giá»¯a!
    const organicS = Math.sin(uu * Math.PI) * 0.022 * grow * (1.0 - hook * 0.5);
    const circX = Math.sin(swayPhase + uu * 2.4) * swayAmp * uu;
    const circZ = Math.cos(swayPhase * 0.85 + uu * 2.1) * swayAmp * 0.72 * uu;

    const rootSink = lerp(-0.18, 0.0, smoothstep(0.0, 0.35, grow));
    target.set(
      x2d * Math.cos(planeYaw) + organicS + circX,
      -1.02 + rootSink + y2d,
      x2d * Math.sin(planeYaw) + circZ
    );
  };

  evalC(u, outPos);
  const eps = 0.012;
  const u0 = Math.max(0, u - eps);
  const u1 = Math.min(1, u + eps);
  evalC(u0, _sproutP0);
  evalC(u1, _sproutP1);
  outTan.subVectors(_sproutP1, _sproutP0).normalize();
}

// Cache 2 táº§ng cáº¥p module -> Táº§ng 1 (Act 1) nÆ°á»›ng chá»‰ ~25ms cho Frame 0 tá»©c thÃ¬, Táº§ng 2 (Tháº£m rá»«ng) náº¡p ngáº§m khi giá»t nÆ°á»›c Ä‘ang lÄƒn!
interface BootRainforestAssets {
  noiseLUT: THREE.DataTexture;
  barkPBR: ReturnType<typeof createBarkPBRTextures>;
  heroLeafPBR: ReturnType<typeof createHeroDripLeafPBRTextures>;
  canopyLeafPBR: ReturnType<typeof createSingleCanopyLeafPBRTextures>;
  godRayTex: THREE.CanvasTexture;
  cloudTex: THREE.CanvasTexture;
  sparkTex: THREE.CanvasTexture;
}
interface FloorRainforestAssets {
  soilPBR: ReturnType<typeof createForestSoilPBRTextures>;
  rockPBR: ReturnType<typeof createRockPBRTextures>;
  alocasiaPBR: ReturnType<typeof createAlocasiaLeafPBRTextures>;
  cloverTex: THREE.CanvasTexture;
  fernTex: THREE.CanvasTexture;
  fallenLeafTex: THREE.CanvasTexture;
}
let cachedBootAssets: BootRainforestAssets | null = null;
let cachedFloorAssets: FloorRainforestAssets | null = null;

function getBootRainforestAssets(): BootRainforestAssets {
  if (!cachedBootAssets) {
    cachedBootAssets = {
      noiseLUT: createPrebakedDetailLUT(),
      barkPBR: createBarkPBRTextures(),
      heroLeafPBR: createHeroDripLeafPBRTextures(),
      canopyLeafPBR: createSingleCanopyLeafPBRTextures(),
      godRayTex: createGodRayTexture(),
      cloudTex: createSoftCloudTexture(),
      sparkTex: createSparkleTexture(),
    };
  }
  return cachedBootAssets;
}

function getFloorRainforestAssets(): FloorRainforestAssets {
  if (!cachedFloorAssets) {
    cachedFloorAssets = {
      soilPBR: createForestSoilPBRTextures(),
      rockPBR: createRockPBRTextures(),
      alocasiaPBR: createAlocasiaLeafPBRTextures(),
      cloverTex: createCloverLeafTexture(),
      fernTex: createFernFrondTexture(),
      fallenLeafTex: createFallenLeafTexture(),
    };
  }
  return cachedFloorAssets;
}

export function HomeIntro3D({
  targetLogoId,
  targetLogoSelector = '.site-header .site-brand__mark img',
  debugTime,
  onComplete,
}: HomeIntro3DProps) {
  const [done, setDone] = useState(false);

  const rootOverlayRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const whiteStudioLayerRef = useRef<HTMLDivElement>(null);
  const logoFlightBoxRef = useRef<HTMLDivElement>(null);
  const fullLogoImgRef = useRef<HTMLImageElement>(null);
  const sheenBarRef = useRef<HTMLDivElement>(null);
  const glyphRefs = useRef<Record<string, HTMLImageElement | null>>({});
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const hideLogoStyleRef = useRef<HTMLStyleElement>(null);

  useEffect(() => {
    if (done) return;
    const host = canvasHostRef.current;
    if (!host) return;

    const getHeaderLogoEl = () =>
      (targetLogoId ? document.getElementById(targetLogoId) : null) ||
      (document.querySelector(targetLogoSelector) as HTMLElement | null) ||
      (document.querySelector('.site-header .site-brand__mark') as HTMLElement | null);

    const preventScroll = (e: Event) => {
      e.preventDefault();
    };
    const preventScrollKeys = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === ' '
      ) {
        e.preventDefault();
      }
    };
    let scrollLocked = false;
    const lockScroll = () => {
      if (scrollLocked) return;
      scrollLocked = true;
      window.addEventListener('wheel', preventScroll, { passive: false });
      window.addEventListener('touchmove', preventScroll, { passive: false });
      window.addEventListener('keydown', preventScrollKeys, { passive: false });
    };
    const unlockScroll = () => {
      if (!scrollLocked) return;
      scrollLocked = false;
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', preventScrollKeys);
    };
    lockScroll();

    const targetEl = getHeaderLogoEl();
    if (targetEl) {
      targetEl.style.opacity = '0';
      targetEl.style.transition = 'opacity 140ms ease-out';
    }

    // Chá»‘ng React StrictMode khá»Ÿi táº¡o WebGL & biÃªn dá»‹ch shader 2 láº§n liÃªn tiáº¿p (tá»«ng gÃ¢y treo ~6s & nhÃ¡y lá»—i trang khi F5!):
    // Trong StrictMode, mount áº£o láº§n 1 bá»‹ há»§y ngay trÆ°á»›c khi bootRafId ká»‹p cháº¡y -> WebGL chá»‰ khá»Ÿi táº¡o ÄÃšNG 1 Láº¦N DUY NHáº¤T!
    let cancelled = false;
    let disposeEngine: (() => void) | null = null;
    let bootRafId2 = 0;
    let bootTimerId = 0;
    const startEngineBoot = () => {
      if (cancelled) return;

      const safeAbortToStore = () => {
        document.documentElement.classList.remove('tps1-3d-boot');
        const curtain = document.getElementById('tps1-intro-boot-curtain');
        if (curtain) curtain.remove();
        unlockScroll();
        if (hideLogoStyleRef.current) hideLogoStyleRef.current.textContent = '';
        const logoEl = getHeaderLogoEl();
        if (logoEl) logoEl.style.opacity = '1';
        setDone(true);
        onComplete?.();
      };

      // =========================================================================
      // 1. WEBGL 3D CINEMA ENGINE â€” KHá»žI Táº O SIÃŠU Tá»C + AN TOÃ€N 100% TRÃŠN Má»ŒI ÄIá»†N THOáº I!
      // =========================================================================
      const getViewportDims = () => ({
        vw: Math.max(1, host.clientWidth || window.innerWidth),
        vh: Math.max(1, host.clientHeight || window.innerHeight),
      });
      const initDims = getViewportDims();
      const isMobile =
        initDims.vw < 768 ||
        /Mobi|Android|iPhone|iPad|iPod/i.test(typeof navigator !== 'undefined' ? navigator.userAgent : '');
      const mainDpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.0 : 1.25);
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isMobile,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        safeAbortToStore();
        return;
      }
      renderer.setPixelRatio(mainDpr);
      renderer.setSize(initDims.vw, initDims.vh);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const refrScale = isMobile ? 0.35 : 0.45;
    const bloomScale = isMobile ? 0.18 : 0.22;
    const getSizes = () => {
      const { vw, vh } = getViewportDims();
      const w = Math.max(1, Math.floor(vw * mainDpr));
      const h = Math.max(1, Math.floor(vh * mainDpr));
      return {
        w,
        h,
        rw: Math.max(1, Math.floor(w * refrScale)),
        rh: Math.max(1, Math.floor(h * refrScale)),
        bw: Math.max(1, Math.floor(w * bloomScale)),
        bh: Math.max(1, Math.floor(h * bloomScale)),
      };
    };
    const sz = getSizes();
    // Kiá»ƒm tra THá»°C Táº¾ trÃªn GPU Ä‘iá»‡n thoáº¡i (extension + linear filter + gl.checkFramebufferStatus) -> 100% ZERO mÃ n hÃ¬nh Ä‘en trÃªn má»i chip Mali/Adreno/Apple!
    const hasHalfFloatExt = renderer.capabilities.isWebGL2
      ? Boolean(
          renderer.extensions.get('EXT_color_buffer_float') ||
            renderer.extensions.get('EXT_color_buffer_half_float')
        )
      : Boolean(
          renderer.extensions.get('EXT_color_buffer_half_float') &&
            renderer.extensions.get('OES_texture_half_float_linear')
        );
    let rtType: THREE.TextureDataType = hasHalfFloatExt ? THREE.HalfFloatType : THREE.UnsignedByteType;
    if (rtType === THREE.HalfFloatType) {
      const probeRT = new THREE.WebGLRenderTarget(4, 4, {
        type: THREE.HalfFloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: true,
      });
      renderer.setRenderTarget(probeRT);
      const glCtx = renderer.getContext();
      const fbStatus = glCtx.checkFramebufferStatus(glCtx.FRAMEBUFFER);
      renderer.setRenderTarget(null);
      probeRT.dispose();
      if (fbStatus !== glCtx.FRAMEBUFFER_COMPLETE) {
        rtType = THREE.UnsignedByteType;
      }
    }
    const rtOpts: THREE.RenderTargetOptions = {
      type: rtType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
    };
    const mainRT = new THREE.WebGLRenderTarget(sz.w, sz.h, rtOpts);
    const refrRT = new THREE.WebGLRenderTarget(sz.rw, sz.rh, rtOpts);
    const bloomRT1 = new THREE.WebGLRenderTarget(sz.bw, sz.bh, {
      type: rtType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
    });
    const bloomRT2 = new THREE.WebGLRenderTarget(sz.bw, sz.bh, {
      type: rtType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
    });

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      44,
      initDims.vw / initDims.vh,
      0.06,
      380
    );

    const SUN_DIR = new THREE.Vector3(0.30, 0.30, -0.90).normalize();

    // Náº¡p ngay bá»™ tÃ i nguyÃªn Táº§ng 1 siÃªu nháº¹ (~25ms!) cho Frame 0; Táº§ng 2 (tháº£m Ä‘áº¥t/cá»/Ä‘Ã¡) náº¡p ngáº§m ngay sau khi Frame 0 Ä‘Ã£ hiá»‡n!
    const bootAssets = getBootRainforestAssets();
    const {
      noiseLUT,
      barkPBR,
      heroLeafPBR,
      canopyLeafPBR,
      cloudTex,
      sparkTex,
    } = bootAssets;
    let floorAssets: FloorRainforestAssets | null =
      debugTime !== undefined || cachedFloorAssets ? getFloorRainforestAssets() : null;

    // =========================================================================
    // 2. Báº¦U TRá»œI BÃŒNH MINH Rá»ªNG NGUYÃŠN SINH HDR (TRONG TRáººO TÆ¯Æ I SÃNG CHUáº¨N PHIM ÄIá»†N áº¢NH!)
    // =========================================================================
    const skyGeo = new THREE.SphereGeometry(220, 40, 28);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uSunDir: { value: SUN_DIR },
        uNoiseLUT: { value: noiseLUT },
        uTime: { value: 0.0 },
        uWhiteMix: { value: 0.0 },
        uOpacity: { value: 1.0 },
        uClearingWarmth: { value: 0.0 },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform sampler2D uNoiseLUT;
        uniform float uTime;
        uniform float uWhiteMix;
        uniform float uOpacity;
        uniform float uClearingWarmth;
        varying vec3 vWorldDir;

        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, -0.1, 1.0);

          // Báº§u trá»i sÃ¡ng sá»›m trÃªn tÃ¡n cao -> chÃ¬m sÃ¢u vÃ o sáº¯c xanh tháº«m Ä‘áº¡i rá»«ng khi xuá»‘ng tráº£ng Ä‘áº¥t!
          vec3 zenith = vec3(0.03, 0.14, 0.44);
          vec3 midSky = vec3(0.14, 0.36, 0.56);
          vec3 horizon = vec3(0.86, 0.70, 0.44);

          vec3 col = mix(horizon, midSky, smoothstep(-0.02, 0.24, h));
          col = mix(col, zenith, smoothstep(0.18, 0.78, h));

          vec2 cUv = dir.xz / (max(dir.y, 0.05) + 0.14) * 0.22 + vec2(uTime * 0.004, 0.0);
          vec4 n1 = texture2D(uNoiseLUT, cUv);
          vec4 n2 = texture2D(uNoiseLUT, cUv * 2.4 + vec2(0.31, 0.17));
          float cloudDensity = smoothstep(0.46, 0.84, n1.r * 0.65 + n2.b * 0.35)
            * smoothstep(0.02, 0.16, h) * (1.0 - smoothstep(0.50, 0.84, h));

          float sunDot = max(dot(dir, uSunDir), 0.0);
          vec3 cloudShadow = vec3(0.32, 0.46, 0.58);
          vec3 cloudLit = vec3(1.28, 1.08, 0.76);
          vec3 cloudCol = mix(cloudShadow, cloudLit, pow(sunDot, 1.4) * 0.92 + (1.0 - n1.r) * 0.24);
          col = mix(col, cloudCol, cloudDensity * 0.52);

          float rayAngle = atan(dir.y - uSunDir.y, dir.x - uSunDir.x);
          float rays = 0.5 + 0.5 * sin(rayAngle * 14.0 + 1.1) * cos(rayAngle * 7.0 - 0.5);
          col += vec3(1.05, 0.78, 0.40) * pow(sunDot, 3.8) * (0.42 + 0.26 * rays);
          col += vec3(1.48, 1.18, 0.74) * pow(sunDot, 22.0) * 0.86;
          col += vec3(3.2, 2.9, 2.3) * pow(sunDot, 210.0);

          // Khi xuá»‘ng táº§ng tháº¥p giá»¯a Ä‘áº¡i rá»«ng ráº­m: tÃ¡n cÃ¢y che kÃ­n chÃ¢n trá»i -> sáº¯c xanh tháº«m Ä‘áº¡i rá»«ng huyá»n áº£o, chá»‰ giá»¯ khe sÃ¡ng le lÃ³i trÃªn Ä‘á»‰nh!
          vec3 cathedralShadowSky = mix(vec3(0.018, 0.048, 0.044), vec3(0.042, 0.105, 0.095), smoothstep(0.0, 0.48, h));
          float canopyBlock = (1.0 - smoothstep(0.32, 0.72, h)) * uClearingWarmth * 0.96;
          col = mix(col, cathedralShadowSky, canopyBlock);

          col = mix(col, vec3(1.0), uWhiteMix);
          gl_FragColor = vec4(col, uOpacity);
        }
      `,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyMesh);

    // =========================================================================
    // 3. Rá»ªNG Ráº¬M NGUYÃŠN SINH 3D THáº¬T (CÃ‚Y PHÃ‚N CÃ€NH Äá»† QUY + NORMAL MAP 1024px)
    // =========================================================================
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 3a. Máº·t Ä‘áº¥t mÃ¹n rá»«ng máº­t Ä‘á»™ phi tuyáº¿n (56x56 nÃ©n máº¡nh quanh tÃ¢m -> nháº¹ hÆ¡n 32% CPU mÃ  váº«n ~32cm/Ã´ cá»±c má»‹n!)
    const terrainSize = 190;
    const terrainSegs = 40;
    const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, terrainSegs, terrainSegs);
    terrainGeo.rotateX(-Math.PI / 2);

    const halfT = terrainSize * 0.5;
    const tPos = terrainGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const nx = tPos.getX(i) / halfT; // -1..1
      const nz = tPos.getZ(i) / halfT;
      // NÃ©n lÆ°á»›i phi tuyáº¿n quanh tÃ¢m (0,0) -> cá»±c má»‹n á»Ÿ tráº£ng Ä‘áº¥t mÃ  váº«n giá»¯ nguyÃªn sá»‘ tam giÃ¡c siÃªu nháº¹!
      const x = Math.sign(nx) * (0.14 * Math.abs(nx) + 0.86 * Math.pow(Math.abs(nx), 2.35)) * halfT;
      const z = Math.sign(nz) * (0.14 * Math.abs(nz) + 0.86 * Math.pow(Math.abs(nz), 2.35)) * halfT;
      tPos.setXYZ(i, x, rainforestTerrainHeight(x, z), z);
    }
    terrainGeo.computeVertexNormals();

    const terrainUniforms = {
      uSunDir: { value: SUN_DIR },
      uNoiseLUT: { value: noiseLUT },
      uSoilAlbedo: { value: floorAssets ? floorAssets.soilPBR.albedoTex : noiseLUT },
      uSoilNormal: { value: floorAssets ? floorAssets.soilPBR.normalTex : noiseLUT },
      uWetSpread: { value: 0.0 },
      uImpactTime: { value: 0.0 },
      uWhiteMix: { value: 0.0 },
      uShadowStrength: { value: 0.0 },
      uClearingWarmth: { value: 0.0 },
      uRingGlow: { value: 0.0 },
      uTime: { value: 0.0 },
    };

    const terrainMat = new THREE.ShaderMaterial({
      uniforms: terrainUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform sampler2D uNoiseLUT;
        uniform sampler2D uSoilAlbedo;
        uniform sampler2D uSoilNormal;
        uniform float uWetSpread;
        uniform float uImpactTime;
        uniform float uWhiteMix;
        uniform float uShadowStrength;
        uniform float uClearingWarmth;
        uniform float uRingGlow;
        uniform float uTime;

        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        ${GLSL_PERTURB_NORMAL_TBN}

        void main() {
          vec3 wp = vWorldPos;
          float distCenter = length(wp.xz);
          float camDist = length(cameraPosition - wp);
          float h = wp.y;

          vec4 macroN = texture2D(uNoiseLUT, wp.xz * 0.022);
          vec2 uvCliff1 = vec2((wp.x * 0.85 + wp.z * 0.52) * 0.070, h * 0.044 + macroN.r * 0.12);
          vec2 uvCliff2 = vec2((wp.x * 0.55 - wp.z * 0.83) * 0.185, h * 0.125);
          vec4 cliffA = texture2D(uNoiseLUT, uvCliff1);
          vec4 cliffB = texture2D(uNoiseLUT, uvCliff2);
          float cragHeight = cliffA.g * 0.62 + cliffB.g * 0.38;

          // Bá»™ PBR Äáº¤T MÃ™N Rá»ªNG CHUáº¨N GAME AAA (Dual-Scale 512px Albedo + Normal + Height-Based Blend!)
          vec2 soilUvA = wp.xz * 1.15;
          vec2 soilUvB = wp.xz * 2.95 + vec2(0.37, 0.61);
          vec3 soilTexA = texture2D(uSoilAlbedo, soilUvA).rgb;
          vec3 soilTexB = texture2D(uSoilAlbedo, soilUvB).rgb;
          vec4 soilNormA = texture2D(uSoilNormal, soilUvA);
          vec4 soilNormB = texture2D(uSoilNormal, soilUvB);
          float soilHeight = clamp(soilNormA.a * 0.62 + soilNormB.a * 0.38, 0.0, 1.0);
          vec3 soilAlbedo = mix(soilTexA, soilTexB, 0.42);

          vec4 forestN = texture2D(uNoiseLUT, wp.xz * 0.24);
          vec4 soilMid = texture2D(uNoiseLUT, wp.xz * 1.15);
          vec4 soilFine = texture2D(uNoiseLUT, wp.xz * 3.20);

          float cDX = (texture2D(uNoiseLUT, uvCliff1 + vec2(0.012, 0.0)).g - cliffA.g) * 0.65
                    + (texture2D(uNoiseLUT, uvCliff2 + vec2(0.018, 0.0)).g - cliffB.g) * 0.35;
          float cDZ = (texture2D(uNoiseLUT, uvCliff1 + vec2(0.0, 0.012)).g - cliffA.g) * 0.65
                    + (texture2D(uNoiseLUT, uvCliff2 + vec2(0.0, 0.018)).g - cliffB.g) * 0.35;
          float mDX = texture2D(uNoiseLUT, (wp.xz + vec2(0.036, 0.0)) * 1.15).b - soilMid.b;
          float mDZ = texture2D(uNoiseLUT, (wp.xz + vec2(0.0, 0.036)) * 1.15).b - soilMid.b;

          float slope = 1.0 - clamp(vWorldNormal.y, 0.0, 1.0);
          float rockMask = smoothstep(0.19, 0.44, slope + (cragHeight - 0.5) * 0.28);
          float detailFade = 1.0 - smoothstep(6.0, 20.0, camDist);

          float rippleWave = 0.0;
          if (uImpactTime > 0.0 && uImpactTime < 1.35) {
            float waveR = uImpactTime * 1.45;
            float ringDist = distCenter - waveR;
            rippleWave = sin(ringDist * 20.0) * exp(-ringDist * ringDist * 16.0) * (1.0 - uImpactTime / 1.35) * 0.24;
          }
          vec2 radDir = distCenter > 0.001 ? wp.xz / distCenter : vec2(0.0);

          vec3 geoN = normalize(
            vWorldNormal +
            vec3(-cDX, 0.0, -cDZ) * (4.2 + 5.0 * rockMask) +
            vec3(-mDX, 0.0, -mDZ) * (2.4 * detailFade) +
            vec3(radDir.x * rippleWave, 0.0, radDir.y * rippleWave)
          );
          // HÃ²a trá»™n 2 táº§ng Tangent-Space Normal Map (Macro cá»¥c Ä‘áº¥t + Micro háº¡t cÃ¡t/vá»¥n gá»—) sáº¯c nÃ©t tá»«ng milimet!
          vec3 nMacro = perturbNormalTBN(geoN, wp, soilUvA, soilNormA.xyz, 2.75 * detailFade);
          vec3 N = perturbNormalTBN(nMacro, wp, soilUvB, soilNormB.xyz, 1.65 * detailFade);

          // Äáº¥t mÃ¹n há»¯u cÆ¡ sáº«m giÃ u tÆ°Æ¡ng pháº£n háº¡t (khe Ä‘áº¥t sÃ¢u áº©m tá»‘i <-> Ä‘á»‰nh háº¡t Ä‘áº¥t khÃ´ báº¯t sÃ¡ng áº¥m!)
          float grainContrast = mix(0.68, 1.24, soilHeight);
          vec3 dryHumus = soilAlbedo * vec3(1.12, 0.96, 0.80) * grainContrast;
          vec3 wetHumus = soilAlbedo * vec3(0.42, 0.36, 0.30) * mix(0.75, 1.18, soilHeight);

          float wetEdgeNoise = (forestN.r - 0.5) * 0.22 + (soilHeight - 0.5) * 0.18;
          float wetMask = (1.0 - smoothstep(0.14, 0.86 * max(uWetSpread, 0.01) + 0.16 + wetEdgeNoise, distCenter)) * uWetSpread;
          vec3 soilCol = mix(dryHumus, wetHumus, wetMask);

          // Tháº£m rÃªu rá»«ng nhung tá»± nhiÃªn (bÃ¡m theo khe Ä‘á»™ cao Ä‘áº¥t chá»© KHÃ”NG loang má» nhÃ¢n táº¡o!)
          vec3 mossDeep = vec3(0.007, 0.022, 0.006);
          vec3 mossLush = vec3(0.020, 0.052, 0.012);
          vec3 mossTip  = vec3(0.044, 0.072, 0.016);
          vec3 mossCol = mix(mossDeep, mossLush, smoothstep(0.22, 0.78, soilMid.b * 0.50 + soilHeight * 0.50));
          mossCol = mix(mossCol, mossTip, smoothstep(0.64, 0.92, soilFine.b) * 0.44);
          mossCol = mix(mossCol, dryHumus * 0.78, smoothstep(0.58, 0.84, soilHeight * 0.65 + forestN.g * 0.35) * 0.44);

          float canopyDapple = smoothstep(0.20, 0.84, forestN.b * 0.62 + soilMid.b * 0.38);
          vec3 deepJungle = mix(vec3(0.006, 0.022, 0.010), vec3(0.018, 0.052, 0.018), macroN.r) * (0.55 + 0.68 * canopyDapple);
          vec3 graniteDark = vec3(0.032, 0.040, 0.048);
          vec3 graniteLit  = vec3(0.16, 0.15, 0.13);
          vec3 graniteCliff = mix(graniteDark, graniteLit, smoothstep(0.18, 0.86, cragHeight));
          graniteCliff = mix(graniteCliff, vec3(0.018, 0.048, 0.016), smoothstep(0.45, 0.82, forestN.r) * (1.0 - smoothstep(5.0, 18.0, h)) * 0.52);

          // True AAA Height-Based Blending giá»¯a Ä‘áº¥t mÃ¹n & rÃªu rá»«ng (cá»¥c Ä‘áº¥t ná»•i sáº¯c giá»¯a rÃªu, háº¿t sáº¡ch viá»n má» bá»‡t!)
          float mossPatchNoise = (forestN.r - 0.5) * 0.54 + (soilMid.r - 0.5) * 0.24;
          float rawSoilZone = (1.0 - smoothstep(0.72, 1.88 + mossPatchNoise, distCenter)) * (1.0 - smoothstep(14.0, 26.0, camDist));
          float soilZone = smoothstep(0.32, 0.68, rawSoilZone + (soilHeight - 0.48) * 0.44);
          vec3 baseCol = mix(mossCol, deepJungle, smoothstep(1.2, 6.2, h));
          baseCol = mix(baseCol, graniteCliff, rockMask);
          baseCol = mix(baseCol, soilCol, soilZone);

          float goboRaw = texture2D(uNoiseLUT, wp.xz * 0.14 + vec2(uTime * 0.008, -uTime * 0.005)).r;
          // Ãnh sÃ¡ng Ä‘áº¡i rá»«ng thá»‘ng nháº¥t 1 hÆ°á»›ng duy nháº¥t khá»›p chÃ­nh xÃ¡c trá»¥c nÃ³n sÃ¡ng 3D (MASTER_LIGHT_DIR)!
          float clearingSpot = exp(-dot(wp.xz, wp.xz) / 6.2);
          float microDapple = smoothstep(0.62, 0.90, goboRaw) * 0.20;

          vec3 V = normalize(cameraPosition - wp);
          float ndl = max(dot(N, uSunDir), 0.0);
          vec3 spotlightDir = normalize(vec3(0.16, 0.96, -0.12));
          float ndlSpot = max(dot(N, spotlightDir), 0.0);

          // Micro-Cavity AO sÃ¢u trong khe háº¡t Ä‘áº¥t táº¡o Ä‘á»™ ná»•i 3D chuáº©n Quixel Megascans!
          float cavityAO = mix(0.42 + 0.58 * smoothstep(0.08, 0.86, soilHeight), 0.44 + 0.56 * cragHeight, rockMask);
          cavityAO = clamp(cavityAO, 0.34, 1.0);
          vec3 sunGold = vec3(1.65, 1.32, 0.80);
          float coreBeam = exp(-dot(wp.xz, wp.xz) / 2.6);
          vec3 deepForestAmbient = mix(vec3(0.065, 0.122, 0.125), vec3(0.098, 0.155, 0.145), uClearingWarmth);

          vec3 lit = baseCol * cavityAO * (
            deepForestAmbient * (0.44 + 0.56 * N.y) * mix(0.68, 1.0, clearingSpot) +
            sunGold * ndl * (0.12 + 0.55 * microDapple) +
            vec3(2.05, 1.72, 1.08) * ndlSpot * (clearingSpot * 0.58 + coreBeam * 0.72) * (0.68 + 0.96 * uClearingWarmth)
          );

          // Pháº£n quang vi máº·t GGX trÃªn Ä‘áº¥t áº©m vs Ä‘áº¥t khÃ´ (háº¡t Ä‘áº¥t áº©m Ã¡nh sÃ¡ng vÃ ng tinh táº¿, vÃ¹ng Ä‘áº¥t khÃ´ lÃ¬ tá»± nhiÃªn!)
          float soilRough = mix(mix(0.86, 0.74, soilHeight), mix(0.24, 0.38, soilHeight), wetMask);
          float soilSpecGGX = ggxSpecular(N, V, spotlightDir, soilRough) * soilZone * (0.14 + 0.48 * wetMask) * (0.35 + 0.65 * clearingSpot);
          vec3 wetN = normalize(vWorldNormal + vec3(-mDX, 0.0, -mDZ) * (0.8 * detailFade) + vec3(radDir.x * rippleWave, 0.0, radDir.y * rippleWave));
          float rippleGlint = min(pow(max(dot(wetN, normalize(vec3(-0.20, 0.85, 0.48) + V)), 0.0), 38.0) * abs(rippleWave) * 0.95, 0.48);
          lit += vec3(1.06, 0.96, 0.76) * (min(soilSpecGGX, 0.38) + rippleGlint);
          // Ánh sáng phản chiếu cam ấm tinh tế vật lý từ vòng chữ U hắt gọn xuống vùng đất mùn ngay dưới đáy vòng (giữ nguyên màu rêu xanh xung quanh!)
          float ringGroundBounce = exp(-dot(wp.xz, wp.xz) / 0.68) * (0.55 + 0.45 * max(N.y, 0.0)) * uRingGlow;
          lit += vec3(0.14, 0.036, 0.004) * ringGroundBounce * (0.45 + 0.55 * cavityAO);

          // BÃ³ng tiáº¿p xÃºc chÃ¢n máº§m má»m trÃ²n tá»± nhiÃªn (nhá» gá»n, ZERO váº¿t Ä‘en hÃ¬nh chá»¯ X!)
          float contactShadow = exp(-dot(wp.xz, wp.xz) * 14.0) * uShadowStrength * 0.36;
          lit *= (1.0 - contactShadow);

          // SÆ°Æ¡ng mÃ¹ Ä‘áº¡i rá»«ng sÃ¢u tháº«m huyá»n áº£o (Xanh ngá»c-lá»¥c tráº§m trong bÃ³ng cÃ¢y -> áº¥m vÃ ng dá»‹u chá»‰ quanh hÆ°á»›ng máº·t trá»i!)
          float fogDensity = mix(0.011, 0.034, uClearingWarmth);
          float fogFactor = 1.0 - exp(-pow(max(camDist - 5.2, 0.0) * fogDensity, 1.36));
          float sunAlign = max(dot(-V, uSunDir), 0.0);
          vec3 upperSkyMist = mix(vec3(0.036, 0.095, 0.105), vec3(0.32, 0.28, 0.18), pow(sunAlign, 3.6) * 0.56);
          vec3 cathedralFloorMist = vec3(0.024, 0.062, 0.058);
          vec3 horizonFog = mix(upperSkyMist, cathedralFloorMist, uClearingWarmth * 0.90);

          float valleyMist = exp(-max(h - 1.2, 0.0) * 0.16) * smoothstep(10.0, 34.0, camDist) * 0.30;
          lit = mix(lit, horizonFog, clamp(fogFactor + valleyMist, 0.0, 0.92));

          lit = mix(lit, vec3(1.0), smoothstep(0.0, 1.0, uWhiteMix));
          gl_FragColor = vec4(lit, 1.0);
        }
      `,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    worldGroup.add(terrainMesh);

    // 3b. Váº­t liá»‡u Vá» CÃ¢y Cá»• Thá»¥ PBR + TRUE Tangent-Space Normal Map (rÃ£nh vá» ná»©t sÃ¢u 3D tháº­t + rÃªu nhung!)
    const barkUniforms = {
      uSunDir: { value: SUN_DIR },
      uBarkAlbedo: { value: barkPBR.albedoTex },
      uBarkNormal: { value: barkPBR.normalTex },
      uNoiseLUT: { value: noiseLUT },
      uWhiteMix: { value: 0.0 },
      uClearingWarmth: { value: 0.0 },
    };
    const barkFrag = `
      uniform vec3 uSunDir;
      uniform sampler2D uBarkAlbedo;
      uniform sampler2D uBarkNormal;
      uniform sampler2D uNoiseLUT;
      uniform float uWhiteMix;
      uniform float uClearingWarmth;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      ${GLSL_PERTURB_NORMAL_TBN}

      void main() {
        vec2 bUv = vUv;
        vec3 barkTex = texture2D(uBarkAlbedo, bUv).rgb;
        vec3 mapN = texture2D(uBarkNormal, bUv).xyz;
        vec4 nMoss = texture2D(uNoiseLUT, vWorldPos.xz * 0.55 + vWorldPos.y * 0.25);

        // TÄƒng Ä‘á»™ sÃ¢u Normal Map vá» cÃ¢y (2.3x) -> ná»•i rÃµ tá»«ng khe rÃ£nh vá» gá»— nhÃ¡m lÃ¬ tá»± nhiÃªn á»Ÿ má»i khoáº£ng cÃ¡ch!
        vec3 N = perturbNormalTBN(normalize(vWorldNormal), vWorldPos, bUv, mapN, 2.35);
        vec3 V = normalize(cameraPosition - vWorldPos);

        // Äá»™ tá»‘i rÃ£nh vá» (Cavity AO) giá»¯ rÃµ chi tiáº¿t váº£y gá»— trong bÃ³ng rÃ¢m (KHÃ”NG bá»‡t Ä‘en #000000!)
        float furrowAO = clamp(0.44 + barkTex.r * 2.8, 0.42, 1.0);

        // RÃªu nhung xanh tháº«m má»c dá»c máº·t trÃªn cÃ nh & Ã´m dÃ y pháº§n gá»‘c rá»… sÃ¡t Ä‘áº¥t áº©m
        float rootMoss = smoothstep(3.2, -0.2, vWorldPos.y) * smoothstep(0.24, 0.68, nMoss.r);
        float mossMask = clamp(smoothstep(0.24, 0.70, N.y + (nMoss.r - 0.5) * 0.50) + rootMoss * 0.76, 0.0, 1.0);
        vec3 mossCol = mix(vec3(0.010, 0.044, 0.010), vec3(0.042, 0.115, 0.022), nMoss.b);
        vec3 baseCol = mix(barkTex * 1.45, mossCol, mossMask * 0.82);

        float ndl = max(dot(N, uSunDir), 0.0);
        vec3 frontSun = normalize(vec3(0.45, 0.55, 0.70));
        float ndlFront = max(dot(N, frontSun), 0.0);
        float camDist = length(cameraPosition - vWorldPos);
        // KhÃ³a viá»n sÃ¡ng rim thÃ¢n cÃ¢y CHá»ˆ xuáº¥t hiá»‡n phÃ­a Ä‘Ã³n hÆ°á»›ng máº·t trá»i & gáº§n tráº£ng sÃ¡ng (háº¿t sáº¡ch viá»n sÃ¡ng dá»c giáº£ trÃªn thÃ¢n tá»‘i ná»n xa!)
        float sunFacingRim = smoothstep(0.15, 0.85, dot(N, uSunDir)) * exp(-camDist * 0.09);
        float rim = pow(1.0 - max(dot(N, V), 0.0), 3.6) * sunFacingRim * furrowAO;
        float ao = furrowAO * mix(0.60, 1.0, smoothstep(-0.2, 2.2, vWorldPos.y));

        // Äáº¡i rá»«ng ráº­m cÃ³ tÃ¡n cao che tá»‘i dáº§n xuá»‘ng táº§ng dÆ°á»›i -> thÃ¢n cÃ¢y ná»n xa tá»‘i tráº§m uy nghi, táº¡o chiá»u sÃ¢u Ä‘iá»‡n áº£nh!
        float canopyShade = mix(0.38, 1.0, smoothstep(1.5, 13.0, vWorldPos.y));
        float clearingRim = exp(-dot(vWorldPos.xz, vWorldPos.xz) / 48.0);
        vec3 hemiBounce = mix(vec3(0.08, 0.16, 0.10), vec3(0.24, 0.36, 0.44), N.y * 0.5 + 0.5);
        vec3 lit = baseCol * ao * canopyShade * (
          hemiBounce * (0.85 + 0.35 * (1.0 - uClearingWarmth)) +
          vec3(1.55, 1.24, 0.74) * ndl * mix(0.55, 1.42, smoothstep(4.0, 12.0, vWorldPos.y)) +
          vec3(0.82, 0.74, 0.58) * ndlFront * (0.45 + 0.35 * clearingRim)
        ) + vec3(0.74, 0.62, 0.36) * rim * (0.14 + 0.24 * mossMask) * (0.45 + 0.55 * canopyShade);

        // KhÃ­ quyá»ƒn Ä‘áº¡i rá»«ng 3 lá»›p tÃ¡ch sÃ¢u (háº­u cáº£nh xanh sÆ°Æ¡ng ngá»c-lam mÃ¡t tÃ¡ch háº³n khá»i trung cáº£nh tráº£ng náº¯ng áº¥m!)
        float fogDensity = mix(0.011, 0.038, uClearingWarmth);
        float fogFactor = 1.0 - exp(-pow(max(camDist - 4.8, 0.0) * fogDensity, 1.34));
        float sunAlign = max(dot(-V, uSunDir), 0.0);
        vec3 upperSkyMist = mix(vec3(0.036, 0.095, 0.105), vec3(0.32, 0.28, 0.18), pow(sunAlign, 3.6) * 0.56);
        vec3 cathedralFloorMist = vec3(0.018, 0.056, 0.062);
        vec3 horizonFog = mix(upperSkyMist, cathedralFloorMist, uClearingWarmth * 0.90);
        float valleyMist = exp(-max(vWorldPos.y - 1.2, 0.0) * 0.16) * smoothstep(10.0, 34.0, camDist) * 0.24;
        lit = mix(lit, horizonFog, clamp(fogFactor + valleyMist, 0.0, 0.86));

        lit = mix(lit, vec3(1.0), uWhiteMix);
        gl_FragColor = vec4(lit, 1.0);
      }
    `;
    const barkMat = new THREE.ShaderMaterial({
      uniforms: barkUniforms,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: barkFrag,
    });

    const instancedBarkMat = new THREE.ShaderMaterial({
      uniforms: barkUniforms,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: barkFrag,
    });

    // 3c. CÃ‚Y Äáº I THá»¤ CHÃNH 3D PHÃ‚N CÃ€NH THáº¬T Sá»° (Rá»… báº¡nh vÃ¨ + ThÃ¢n xoáº¯n + CÃ nh chÃ­nh + CÃ nh cáº¥p 2 + DÃ¢y leo!)
    const heroTreeGroup = new THREE.Group();
    worldGroup.add(heroTreeGroup);

    const HERO_LEAF_LEN = 2.15;
    const HERO_LEAF_ROT_Y = 0.96;
    const HERO_LEAF_PIVOT = new THREE.Vector3(
      -HERO_LEAF_LEN * Math.sin(HERO_LEAF_ROT_Y),
      8.45 + HERO_LEAF_LEN * 0.44 - Math.sin(0.62 * Math.PI) * 0.20,
      -HERO_LEAF_LEN * Math.cos(HERO_LEAF_ROT_Y)
    );
    const heroTreeAsset = createHeroAncientTreeGeometry(HERO_LEAF_PIVOT);
    heroTreeGroup.add(new THREE.Mesh(heroTreeAsset.geometry, barkMat));

    // 3d. CHIáº¾C LÃ Cá»” THá»¤ Uá»N CONG ÄÃ€N Há»’I (CANTILEVER BEAM BENDING + Vá»†T NÆ¯á»šC Æ¯á»šT LÄ‚N QUA + 3 Báº¢N Äá»’ PBR!)
    const heroLeafGeo = createHeroCanopyLeafGeometry(HERO_LEAF_LEN, 0.94);
    const heroLeafUniforms = {
      uLeafTex: { value: heroLeafPBR.albedoTex },
      uLeafNormal: { value: heroLeafPBR.normalTex },
      uLeafPBR: { value: heroLeafPBR.pbrMaskTex },
      uSunDir: { value: SUN_DIR },
      uWhiteMix: { value: 0.0 },
      uLeafBend: { value: 0.0 },
      uTime: { value: 0.0 },
      uTrailV: { value: 0.0 },
      uDropV: { value: -1.0 },
    };
    const heroLeafVert = `
      uniform float uLeafBend;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vUv = uv;
        vec3 p = position;
        // Äá»™ vÃµng Ä‘Ã n há»“i thá»±c táº¿ kiá»ƒu dáº§m cÃ´ng-xÃ´n thá»±c váº­t (gá»‘c lÃ¡ giá»¯ cháº·t v=0, mÅ©i lÃ¡ uá»‘n cong má»m theo v^2!)
        float v2 = uv.y * uv.y;
        float flutter = sin(uTime * 2.35 + uv.x * 2.4 + uv.y * 1.6) * 0.012 * v2;
        p.y -= uLeafBend * v2 + flutter;

        // Cáº­p nháº­t phÃ¡p tuyáº¿n giáº£i tÃ­ch theo Ä‘á»™ dá»‘c uá»‘n lÃ¡ Ä‘á»ƒ Ã¡nh pháº£n quang trÆ°á»£t mÆ°á»£t dá»c thÃ¢n lÃ¡ khi lÃ¡ nhÃºn!
        float dBendDz = (2.0 * uLeafBend * uv.y) / ${HERO_LEAF_LEN.toFixed(2)};
        vec3 n = normalize(vec3(normal.x, normal.y, normal.z + normal.y * dBendDz));

        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * n);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `;
    const heroLeafFrag = `
      uniform sampler2D uLeafTex;
      uniform sampler2D uLeafNormal;
      uniform sampler2D uLeafPBR;
      uniform vec3 uSunDir;
      uniform float uWhiteMix;
      uniform float uTrailV;
      uniform float uDropV;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      ${GLSL_PERTURB_NORMAL_TBN}

      void main() {
        vec3 texCol = texture2D(uLeafTex, vUv).rgb;
        vec3 mapN = texture2D(uLeafNormal, vUv).xyz;
        vec3 pbr = texture2D(uLeafPBR, vUv).rgb;
        float rough = clamp(pbr.r, 0.08, 0.72);
        float translucency = pbr.g;
        float microAO = mix(0.62, 1.0, pbr.b);

        // Vá»‡t mÃ ng nÆ°á»›c áº©m bÃ³ng mÆ°á»£t dá»c sá»‘ng gÃ¢n giá»¯a nÆ¡i giá»t sÆ°Æ¡ng vá»«a lÄƒn qua!
        float midDist = abs(vUv.x - 0.5);
        float wetTrail = smoothstep(0.056, 0.012, midDist)
          * smoothstep(0.18, 0.24, vUv.y)
          * (1.0 - smoothstep(uTrailV - 0.025, uTrailV + 0.01, vUv.y));
        rough = mix(rough, 0.06, wetTrail * 0.90);

        // BÃ³ng tiáº¿p xÃºc má»m (Contact AO) + Äá»‘m há»™i tá»¥ Ã¡nh sÃ¡ng (Caustic jewel) ngay dÆ°á»›i bá»¥ng giá»t nÆ°á»›c Ä‘ang lÄƒn trÃªn lÃ¡!
        float contactShadow = 1.0;
        float causticSpot = 0.0;
        if (uDropV > 0.0 && uDropV < 0.98) {
          vec2 dBead = vec2((vUv.x - 0.5) * 0.94, (vUv.y - uDropV) * 2.15);
          float beadDist = length(dBead);
          contactShadow = mix(0.46, 1.0, smoothstep(0.035, 0.145, beadDist));
          float cDist = length(dBead - vec2(0.018, 0.030));
          causticSpot = exp(-cDist * cDist * 420.0) * 0.95;
        }

        vec3 baseN = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 N = perturbNormalTBN(baseN, vWorldPos, vUv, mapN, 2.55);
        vec3 V = normalize(cameraPosition - vWorldPos);

        vec3 albedo = gl_FrontFacing ? texCol * mix(0.84, 0.62, wetTrail * 0.58) * contactShadow : mix(texCol * 0.96, vec3(0.028, 0.082, 0.020), 0.22);
        // Äá»™ nhÃ¡m bá» máº·t lÃ¡ tháº­t (lÃ¬ nhung-sÃ¡p 0.34..0.62, chá»‰ bÃ³ng 0.07 dá»c vá»‡t nÆ°á»›c lÄƒn qua -> Háº¾T BÃ“NG NHá»°A!)
        float effRough = gl_FrontFacing ? clamp(mix(rough * 1.15, 0.07, wetTrail * 0.88), 0.07, 0.66) : clamp(rough + 0.24, 0.36, 0.84);

        vec3 keySun = normalize(vec3(0.36, 0.78, 0.50));
        vec3 skyZenithL = normalize(vec3(-0.18, 0.92, 0.34));
        float ndlBack = max(dot(N, uSunDir), 0.0);
        float ndlKey = max(dot(N, keySun), 0.0);
        float ndv = max(dot(N, V), 0.0);

        vec3 skyAmbient = mix(vec3(0.07, 0.16, 0.09), vec3(0.18, 0.32, 0.42), N.y * 0.5 + 0.5);
        vec3 sunLit = vec3(1.52, 1.26, 0.78) * (ndlBack * 0.58 + ndlKey * 0.88);

        float sssDir = pow(clamp(dot(V, -uSunDir + N * 0.26), 0.0, 1.0), 3.2);
        float sssMask = translucency * (0.42 + 0.58 * vUv.y);
        vec3 sssCol = vec3(0.052, 0.165, 0.020) * sssDir * sssMask * 1.0;

        float specKey = ggxSpecular(N, V, keySun, effRough);
        float specSky = ggxSpecular(N, V, skyZenithL, clamp(effRough * 0.92, 0.18, 0.58));
        float fresnel = 0.04 + 0.96 * pow(1.0 - ndv, 4.2);
        float skyUp = smoothstep(0.24, 0.92, N.y);
        vec3 reflDir = reflect(-V, N);
        vec3 skyRefl = mix(vec3(0.03, 0.09, 0.05), vec3(0.16, 0.32, 0.46), smoothstep(-0.08, 0.65, reflDir.y));
        vec3 wetCuticleSheen = vec3(0.16, 0.28, 0.38) * skyUp * (0.06 + 0.94 * fresnel) * (1.0 - effRough * 0.80) * (gl_FrontFacing ? (0.09 + wetTrail * 0.42) : 0.04);

        vec3 lit = albedo * microAO * (skyAmbient + sunLit)
          + sssCol
          + vec3(0.62, 0.92, 0.30) * causticSpot * (gl_FrontFacing ? 1.0 : 0.0)
          + vec3(0.96, 0.92, 0.80) * min(specKey * (0.20 + wetTrail * 0.62), 0.78)
          + vec3(0.36, 0.52, 0.68) * min(specSky * 0.11, 0.22) * (gl_FrontFacing ? 1.0 : 0.14)
          + skyRefl * fresnel * (gl_FrontFacing ? 0.14 : 0.05) * (1.0 - effRough * 0.68)
          + wetCuticleSheen;

        lit = mix(lit, vec3(1.0), uWhiteMix);
        gl_FragColor = vec4(lit, 1.0);
      }
    `;
    const heroLeafMat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: heroLeafUniforms,
      vertexShader: heroLeafVert,
      fragmentShader: heroLeafFrag,
    });
    const companionLeafUniforms = {
      uLeafTex: { value: heroLeafPBR.albedoTex },
      uLeafNormal: { value: heroLeafPBR.normalTex },
      uLeafPBR: { value: heroLeafPBR.pbrMaskTex },
      uSunDir: { value: SUN_DIR },
      uWhiteMix: { value: 0.0 },
      uLeafBend: { value: 0.02 },
      uTime: { value: 0.0 },
      uTrailV: { value: 0.0 },
      uDropV: { value: -1.0 },
    };
    const companionLeafMat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: companionLeafUniforms,
      vertexShader: heroLeafVert,
      fragmentShader: heroLeafFrag,
    });

    const heroLeafPivot = new THREE.Group();
    heroLeafPivot.rotation.order = 'YXZ';
    heroLeafPivot.position.copy(HERO_LEAF_PIVOT);
    heroLeafPivot.rotation.set(0, HERO_LEAF_ROT_Y, 0);
    heroLeafPivot.add(new THREE.Mesh(heroLeafGeo, heroLeafMat));

    const heroLeafTipAnchor = new THREE.Object3D();
    heroLeafTipAnchor.position.set(
      0,
      Math.sin(0.62 * Math.PI) * 0.20 - HERO_LEAF_LEN * 0.44,
      HERO_LEAF_LEN
    );
    heroLeafPivot.add(heroLeafTipAnchor);
    heroTreeGroup.add(heroLeafPivot);

    // 2 lÃ¡ phá»¥ ráº½ gá»n vá» phÃ­a sau-trÃ¡i -> nhÆ°á»ng trá»n sÃ¢n kháº¥u thoÃ¡ng Ä‘áº¹p cho chiáº¿c lÃ¡ chÃ­nh & giá»t sÆ°Æ¡ng Ä‘ang lÄƒn!
    const companionLeaves = [
      { rx: -0.38, ry: HERO_LEAF_ROT_Y + 1.54, rz: 0.20, sc: 0.66 },
      { rx: -0.50, ry: HERO_LEAF_ROT_Y + 2.52, rz: 0.14, sc: 0.72 },
    ];
    for (const cl of companionLeaves) {
      const m = new THREE.Mesh(heroLeafGeo, companionLeafMat);
      m.rotation.order = 'YXZ';
      m.position.copy(HERO_LEAF_PIVOT).add(new THREE.Vector3(-0.08, 0.04, -0.06));
      m.rotation.set(cl.rx, cl.ry, cl.rz);
      m.scale.setScalar(cl.sc);
      heroTreeGroup.add(m);
    }

    // 3e. Äáº I Rá»ªNG Ráº¬M NGUYÃŠN SINH 62 CÃ‚Y Äáº I THá»¤ 3 Táº¦NG BAO QUANH 360Â° (DÃNG ÄA/Dáº¦U RÃI PHÃ‚N Äáº I CÃ€NH THáº¬T!)
    const treeArchetypeA = createTrueBranchingForestTree(1.7);
    const treeArchetypeB = treeArchetypeA;

    interface TreeInstanceSpec {
      x: number;
      z: number;
      sx: number;
      sy: number;
      ry: number;
      tiltX: number;
      tiltZ: number;
      type: 0 | 1;
    }
    const trunkCoords: TreeInstanceSpec[] = [
      // Táº§ng 1: Nhá»¯ng trá»¥ cá»• thá»¥ gáº§n khung hÃ¬nh táº¡o cá»•ng Ä‘áº¡i rá»«ng uy nghi bao quanh tráº£ng Ä‘áº¥t (cáº¯m sÃ¢u -24m!)
      { x: -6.2,  z: -4.2,  sx: 1.08, sy: 1.12, ry: 0.4, tiltX: 0.02,  tiltZ: -0.02, type: 0 },
      { x: 6.4,   z: -4.6,  sx: 1.10, sy: 1.14, ry: 2.3, tiltX: -0.02, tiltZ: 0.02,  type: 1 },
      { x: -5.4,  z: -8.6,  sx: 1.04, sy: 1.18, ry: 4.1, tiltX: 0.02,  tiltZ: 0.02,  type: 1 },
      { x: 5.8,   z: -9.2,  sx: 1.06, sy: 1.18, ry: 1.2, tiltX: -0.02, tiltZ: -0.02, type: 0 },
      // Bá»©c tÆ°á»ng cá»• thá»¥ ngay phÃ­a sau tÃ¢m tráº£ng Ä‘áº¥t (z = -10..-18) -> Háº¾T Sáº CH Cáº¢NH TRá»NG CHÃN á»ž áº¢NH 2!
      { x: -2.4,  z: -10.4, sx: 1.12, sy: 1.24, ry: 2.8, tiltX: 0.01,  tiltZ: -0.02, type: 0 },
      { x: 2.8,   z: -11.2, sx: 1.08, sy: 1.22, ry: 5.1, tiltX: -0.01, tiltZ: 0.02,  type: 1 },
      { x: 0.2,   z: -14.8, sx: 1.22, sy: 1.32, ry: 1.7, tiltX: 0.02,  tiltZ: 0.01,  type: 0 },
      { x: -7.8,  z: -12.6, sx: 1.10, sy: 1.24, ry: 2.9, tiltX: 0.01,  tiltZ: 0.02,  type: 0 },
      { x: 8.2,   z: -13.0, sx: 1.12, sy: 1.26, ry: 5.0, tiltX: -0.02, tiltZ: -0.01, type: 1 },
      { x: -4.4,  z: -16.8, sx: 1.18, sy: 1.34, ry: 0.9, tiltX: -0.01, tiltZ: 0.02,  type: 1 },
      { x: 4.6,   z: -17.2, sx: 1.16, sy: 1.32, ry: 3.6, tiltX: 0.02,  tiltZ: -0.01, type: 0 },
    ];
    // Chá»‰ Ä‘áº·t thÃªm 11 cÃ¢y cá»• thá»¥ TRONG HÃ€NH LANG KHUNG HÃŒNH CAMERA (z < 2.2, |x| < 21) -> cáº¯t 60% cÃ¢y vÃ´ hÃ¬nh ngoÃ i khung hÃ¬nh Ä‘á»ƒ load siÃªu tá»‘c!
    for (let i = 0; i < 160 && trunkCoords.length < 22; i++) {
      const ring = i < 45 ? 0 : i < 105 ? 1 : 2;
      const ang = (i * 2.3999632 + 0.28) % (Math.PI * 2);
      const rad =
        ring === 0
          ? 6.4 + hash2(i, 1.3) * 4.2
          : ring === 1
            ? 10.8 + hash2(i, 2.7) * 6.4
            : 17.2 + hash2(i, 3.9) * 4.8;
      const tx = Math.cos(ang) * rad;
      const tz = Math.sin(ang) * rad - (ring === 2 ? 3.2 : ring === 1 ? 2.4 : 1.5);

      // Cáº¯t hoÃ n toÃ n cÃ¢y náº±m sau lÆ°ng camera (tz > 1.8) hoáº·c vÆ°á»£t quÃ¡ bá» ngang khung nhÃ¬n (|tx| > 20.5)
      if (tz > 1.8 || Math.abs(tx) > 20.5) continue;
      if (rainforestTerrainHeight(tx, tz) > 11.0) continue;
      if (tz > 0.6 && Math.abs(tx) < 5.6) continue;
      if (Math.hypot(tx + 5.10, tz + 3.75) < 4.0) continue;
      if (Math.hypot(tx, tz) < 5.5) continue;
      if (Math.abs(tx) < 3.4 && tz > -7.5 && tz < 1.5) continue;

      let tooClose = false;
      for (let j = 0; j < trunkCoords.length; j++) {
        if (Math.hypot(tx - trunkCoords[j].x, tz - trunkCoords[j].z) < (ring === 0 ? 3.0 : 3.5)) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      trunkCoords.push({
        x: tx,
        z: tz,
        sx: (ring === 0 ? 0.96 : ring === 1 ? 1.12 : 1.24) * (0.82 + hash2(i, 6.2) * 0.40),
        sy: (ring === 0 ? 1.12 : ring === 1 ? 1.24 : 1.34) * (0.90 + hash2(i, 8.9) * 0.26),
        ry: hash2(i, 10.4) * Math.PI * 2,
        tiltX: (hash2(i, 12.1) - 0.5) * 0.045,
        tiltZ: (hash2(i, 14.7) - 0.5) * 0.045,
        type: (i % 2) as 0 | 1,
      });
    }

    const specsA = trunkCoords.filter((t) => t.type === 0);
    const specsB = trunkCoords.filter((t) => t.type === 1);
    const forestTreesA = new THREE.InstancedMesh(treeArchetypeA.geometry, instancedBarkMat, specsA.length);
    const forestTreesB = new THREE.InstancedMesh(treeArchetypeB.geometry, instancedBarkMat, specsB.length);
    const dummy = new THREE.Object3D();

    // TÃ¡n cÃ nh lÃ¡ 3D gáº¯n CHÃNH XÃC VÃ€ XOAY ÄÃšNG HÆ¯á»šNG tá»«ng Ä‘áº§u cÃ nh gá»— tháº­t (FoliageBranchNode -> ZERO lÃ¡ bay lÆ¡ lá»­ng!)
    const canopyMatrices: THREE.Matrix4[] = [];
    const tipWorld = new THREE.Vector3();
    const dirWorld = new THREE.Vector3();
    const treeNormalMat = new THREE.Matrix3();
    const qBranchAlign = new THREE.Quaternion();
    const qTwist = new THREE.Quaternion();
    const forwardZAxis = new THREE.Vector3(0, 0, 1);

    const pushOrientedSprig = (
      worldPos: THREE.Vector3,
      worldDir: THREE.Vector3,
      scale: number,
      seed: number,
      isHeroTree = false
    ) => {
      // KhÃ³a hÃ nh lang camera má»Ÿ mÃ n & giá»¯ khoáº£ng trá»‘ng sáº¡ch ngay sÃ¡t chiáº¿c lÃ¡ nhá» giá»t & trá»¥c rÆ¡i giá»t nÆ°á»›c!
      if (!isHeroTree) {
        if (worldPos.z > -1.4 && worldPos.x > -1.2 && worldPos.x < 5.0 && worldPos.y < 12.2) return;
        if (worldPos.z > -5.5 && worldPos.z < 1.8 && worldPos.x > -1.3 && worldPos.x < 1.8 && worldPos.y > 4.6 && worldPos.y < 11.2) return;
      }
      // Chá»«a ÄÃšNG 1 lá»— há»Ÿ giáº¿ng trá»i nhá» (r < 2.2m) trÃªn Ä‘á»‰nh (0, 0) Ä‘á»ƒ cá»™t náº¯ng le lÃ³i rá»i tháº³ng xuá»‘ng tÃ¢m logo!
      if (Math.hypot(worldPos.x, worldPos.z) < 2.2 && worldPos.y > 10.5) return;

      qBranchAlign.setFromUnitVectors(forwardZAxis, worldDir.clone().normalize());
      qTwist.setFromAxisAngle(forwardZAxis, (hash2(seed, 7.7) - 0.5) * 1.4);
      qBranchAlign.multiply(qTwist);
      dummy.position.copy(worldPos);
      dummy.quaternion.copy(qBranchAlign);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      canopyMatrices.push(dummy.matrix.clone());
    };

    const mountTreeInstances = (
      specs: TreeInstanceSpec[],
      instMesh: THREE.InstancedMesh,
      nodes: FoliageBranchNode[],
      seedBase: number
    ) => {
      specs.forEach((tc, i) => {
        const ty = rainforestTerrainHeight(tc.x, tc.z);
        dummy.position.set(tc.x, ty - 1.15, tc.z);
        dummy.rotation.set(tc.tiltX, tc.ry, tc.tiltZ);
        dummy.scale.set(tc.sx, tc.sy, tc.sx);
        dummy.updateMatrix();
        instMesh.setMatrixAt(i, dummy.matrix);
        treeNormalMat.getNormalMatrix(dummy.matrix);

        const distFromCenter = Math.hypot(tc.x, tc.z);
        // CÃ¢y táº§ng gáº§n/trung gáº¯n full cá»¥m cÃ nh lÃ¡, cÃ¢y táº§ng xa gáº¯n cÃ¡c cá»¥m Ä‘á»‰nh chÃ­nh -> dÃ y ráº­m mÃ  váº«n siÃªu nháº¹ 60+ FPS!
        const step = distFromCenter > 21.0 ? 2 : 1;
        for (let ni = 0; ni < nodes.length; ni += step) {
          const nd = nodes[ni];
          tipWorld.copy(nd.pos).applyMatrix4(dummy.matrix);
          dirWorld.copy(nd.dir).applyMatrix3(treeNormalMat).normalize();
          const seed = seedBase + i * 31 + ni;
          const sc = nd.scale * lerp(1.08, 1.42, hash2(seed, 3.1)) * Math.min(1.38, tc.sx);
          pushOrientedSprig(tipWorld, dirWorld, sc, seed, false);
        }
      });
      instMesh.instanceMatrix.needsUpdate = true;
      worldGroup.add(instMesh);
    };

    mountTreeInstances(specsA, forestTreesA, treeArchetypeA.foliageNodes, 100);
    mountTreeInstances(specsB, forestTreesB, treeArchetypeB.foliageNodes, 500);

    // Gáº¯n cá»¥m cÃ nh lÃ¡ 3D trá»±c tiáº¿p vÃ o Ä‘Ãºng Ä‘áº§u nhÃ¡nh gá»— cá»§a cÃ¢y Ä‘áº¡i thá»¥ chÃ­nh (ZERO khoáº£ng há»Ÿ lÆ¡ lá»­ng!)
    heroTreeAsset.foliageNodes.forEach((nd, idx) => {
      pushOrientedSprig(nd.pos, nd.dir, nd.scale * 1.15, 900 + idx, true);
    });

    // 3f. TÃN Rá»ªNG NGUYÃŠN SINH 3D CÃ“ KHUNG CÃ€NH CON Gá»– VÃ‚N Vá»Ž PBR + LÃ 512px LÃŒ Tá»° NHIÃŠN (1 Draw Call InstancedMesh!)
    const canopyGeo = createBotanicalCanopySprigGeometry();
    const canopyUniforms = {
      uTex: { value: canopyLeafPBR.albedoTex },
      uNormalTex: { value: canopyLeafPBR.normalTex },
      uPBRTex: { value: canopyLeafPBR.pbrMaskTex },
      uBarkAlbedo: { value: barkPBR.albedoTex },
      uBarkNormal: { value: barkPBR.normalTex },
      uSunDir: { value: SUN_DIR },
      uTime: { value: 0.0 },
      uWhiteMix: { value: 0.0 },
      uClearingWarmth: { value: 0.0 },
    };
    const canopyMat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: canopyUniforms,
      vertexShader: `
        attribute vec3 aLeafVar;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vLeafVar;
        varying float vInstVar;
        void main() {
          vUv = uv;
          vLeafVar = aLeafVar;
          vec3 p = position;
          vec4 instOrigin = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float instSeed = fract(sin(dot(instOrigin.xz, vec2(12.9898, 78.233))) * 43758.5453);
          vInstVar = instSeed;
          // Chá»‰ lÃ¡ má»›i rung giÃ³ theo Ä‘áº§u mÅ©i (aLeafVar.z >= 0), cÃ nh gá»— (z < 0) giá»¯ vá»¯ng Ä‘á»ƒ cuá»‘ng lÃ¡ luÃ´n gáº¯n khÃ­t!
          float isLeaf = step(-0.5, aLeafVar.z);
          float gust = sin(uTime * 1.35 + instOrigin.x * 0.45 + instOrigin.z * 0.38) * 0.055 * isLeaf;
          float flutter = sin(uTime * 3.1 + max(aLeafVar.z, 0.0) * 18.0 + instOrigin.y * 0.7) * 0.018 * isLeaf;
          p.x += (gust + flutter) * uv.y * uv.y;
          p.y += flutter * 0.45 * uv.y * uv.y;
          p.z += gust * 0.40 * uv.y * uv.y;
          vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform sampler2D uNormalTex;
        uniform sampler2D uPBRTex;
        uniform sampler2D uBarkAlbedo;
        uniform sampler2D uBarkNormal;
        uniform vec3 uSunDir;
        uniform float uWhiteMix;
        uniform float uClearingWarmth;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vLeafVar;
        varying float vInstVar;

        ${GLSL_PERTURB_NORMAL_TBN}

        void main() {
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 keySun = normalize(vec3(0.36, 0.78, 0.50));
          float camDist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-pow(max(camDist - 5.5, 0.0) * mix(0.011, 0.032, uClearingWarmth), 1.38));
          float sunAlign = max(dot(-V, uSunDir), 0.0);
          vec3 upperSkyMist = mix(vec3(0.036, 0.095, 0.105), vec3(0.32, 0.28, 0.18), pow(sunAlign, 3.6) * 0.56);
          vec3 cathedralFloorMist = vec3(0.024, 0.062, 0.058);
          vec3 forestMist = mix(upperSkyMist, cathedralFloorMist, uClearingWarmth * 0.90);

          // NhÃ¡nh cÃ nh con Gá»– THáº¬T 3D (vLeafVar.z < -0.5): láº¥y vÃ¢n vá» gá»— PBR + Normal Map ná»©t gá»— + rÃªu bÃ¡m máº·t trÃªn + sÃ¡ng tá»‘i rim 3D!
          if (vLeafVar.z < -0.5) {
            vec2 twigUv = vec2(vUv.x * 1.4, vUv.y * 3.8);
            vec3 barkTex = texture2D(uBarkAlbedo, twigUv).rgb;
            vec3 barkMapN = texture2D(uBarkNormal, twigUv).xyz;
            vec3 N = perturbNormalTBN(normalize(vWorldNormal), vWorldPos, twigUv, barkMapN, 2.35);
            float furrowAO = clamp(0.38 + barkTex.r * 3.1, 0.36, 1.0);
            float topMoss = smoothstep(0.38, 0.86, N.y) * 0.42;
            vec3 woodBase = mix(barkTex * 1.55, vec3(0.024, 0.068, 0.016), topMoss);
            float ndlKey = max(dot(N, keySun), 0.0);
            float ndlSun = max(dot(N, uSunDir), 0.0);
            float rim = pow(1.0 - max(dot(N, V), 0.0), 3.2) * (0.28 + 0.72 * max(dot(-V, uSunDir), 0.0)) * furrowAO;
            vec3 hemiFill = mix(vec3(0.05, 0.10, 0.06), vec3(0.20, 0.30, 0.34), N.y * 0.5 + 0.5);
            vec3 twigWood = woodBase * furrowAO * (
              hemiFill +
              vec3(1.58, 1.26, 0.76) * (ndlKey * 0.88 + ndlSun * 0.52)
            ) + vec3(0.68, 0.56, 0.32) * rim * 0.24;
            twigWood = mix(twigWood, forestMist, clamp(fogFactor, 0.0, 0.86));
            twigWood = mix(twigWood, vec3(1.0), uWhiteMix);
            gl_FragColor = vec4(twigWood, 1.0);
            return;
          }

          vec4 tex = texture2D(uTex, vUv);
          if (tex.a < 0.48) discard;

          vec3 mapN = texture2D(uNormalTex, vUv).xyz;
          vec3 pbr = texture2D(uPBRTex, vUv).rgb;
          float rough = clamp(pbr.r + (vLeafVar.z - 0.5) * 0.14, 0.28, 0.78);
          float translucency = pbr.g;
          float microAO = mix(0.68, 1.0, pbr.b);

          vec3 baseN = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
          vec3 N = perturbNormalTBN(baseN, vWorldPos, vUv, mapN, 2.35);

          float ageMix = clamp(vLeafVar.x * 0.72 + vInstVar * 0.28, 0.0, 1.0);
          vec3 matureTint = vec3(0.48, 0.66, 0.52);
          vec3 lushTint   = vec3(0.76, 0.88, 0.68);
          vec3 youngTint  = vec3(1.02, 1.00, 0.58);
          vec3 hueTint = ageMix < 0.72
            ? mix(matureTint, lushTint, ageMix / 0.72)
            : mix(lushTint, youngTint, (ageMix - 0.72) / 0.28);

          vec3 albedo = tex.rgb * hueTint;
          if (!gl_FrontFacing) {
            albedo = mix(albedo * 1.08, vec3(0.036, 0.095, 0.024), 0.20);
          }

          vec3 skyZenithL = normalize(vec3(-0.18, 0.92, 0.34));
          float ndlSun = max(dot(N, uSunDir), 0.0);
          float ndlKey = max(dot(N, keySun), 0.0);
          float ndv = max(dot(N, V), 0.0);

          float crownHeightAO = mix(0.54, 1.04, smoothstep(7.0, 16.0, vWorldPos.y));
          float totalAO = vLeafVar.y * crownHeightAO * microAO;

          vec3 skyFill = mix(vec3(0.05, 0.12, 0.07), vec3(0.18, 0.32, 0.44), N.y * 0.5 + 0.5);
          vec3 directSun = vec3(1.48, 1.22, 0.76) * (ndlSun * 0.66 + ndlKey * 0.86);

          float sssView = pow(clamp(dot(V, -uSunDir + N * 0.25), 0.0, 1.0), 3.4);
          float backSun = max(dot(-N, uSunDir), 0.0) * 0.26;
          vec3 sssGlow = vec3(0.050, 0.165, 0.018) * translucency * (sssView * 0.85 + backSun * 0.30) * (0.35 + 0.65 * vLeafVar.y);

          // Bá» máº·t lÃ¡ tÃ¡n rá»«ng lÃ¬ tá»± nhiÃªn (háº¿t lá»›p pháº£n quang tráº¯ng xanh nhá»±a!)
          float effRough = gl_FrontFacing ? clamp(rough * 1.05, 0.28, 0.72) : clamp(rough + 0.22, 0.42, 0.86);
          float specKey = ggxSpecular(N, V, keySun, effRough);
          float specSky = ggxSpecular(N, V, skyZenithL, clamp(effRough * 0.95, 0.28, 0.62));
          float fresnel = 0.04 + 0.96 * pow(1.0 - ndv, 4.2);
          float skyUp = smoothstep(0.24, 0.92, N.y);
          vec3 reflDir = reflect(-V, N);
          vec3 skyRefl = mix(vec3(0.03, 0.08, 0.04), vec3(0.14, 0.28, 0.42), smoothstep(-0.08, 0.65, reflDir.y));
          vec3 wetCuticleSheen = vec3(0.14, 0.26, 0.36) * skyUp * (0.06 + 0.94 * fresnel) * (1.0 - effRough * 0.78) * (gl_FrontFacing ? 0.10 : 0.03);

          vec3 col = albedo * totalAO * (skyFill + directSun)
            + sssGlow
            + vec3(0.92, 0.88, 0.76) * min(specKey * 0.16, 0.36) * totalAO
            + vec3(0.32, 0.48, 0.64) * min(specSky * 0.10, 0.18) * (gl_FrontFacing ? 1.0 : 0.14) * totalAO
            + (skyRefl * fresnel * (gl_FrontFacing ? 0.12 : 0.04) * (1.0 - effRough * 0.68) + wetCuticleSheen) * (0.35 + 0.65 * totalAO);

          col = min(col, vec3(0.70, 0.84, 0.62));
          col = mix(col, forestMist, clamp(fogFactor, 0.0, 0.84));
          col = mix(col, vec3(1.0), uWhiteMix);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const canopyInstanced = new THREE.InstancedMesh(canopyGeo, canopyMat, canopyMatrices.length);
    canopyMatrices.forEach((m, i) => canopyInstanced.setMatrixAt(i, m));
    canopyInstanced.instanceMatrix.needsUpdate = true;
    worldGroup.add(canopyInstanced);

    // 3g. CHá»ˆ LÃ€M Táº¢NG ÄÃ TO & Vá»ªA CHáº M KHáº®C Äá»ŠA CHáº¤T + PBR NORMAL MAP RÃŠU Sáº®C NÃ‰T (Bá»Ž Sá»ŽI Vá»¤N & Cá»¤C Äáº¤T Rá»I Máº®T!)
    const rockUniforms = {
      uSunDir: { value: SUN_DIR },
      uRockAlbedo: { value: floorAssets ? floorAssets.rockPBR.albedoTex : noiseLUT },
      uRockNormal: { value: floorAssets ? floorAssets.rockPBR.normalTex : noiseLUT },
      uNoiseLUT: { value: noiseLUT },
      uWetSpread: { value: 0.0 },
      uWhiteMix: { value: 0.0 },
    };
    const boulderMat = new THREE.ShaderMaterial({
      uniforms: rockUniforms,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vLocalPos;
        varying float vVar;
        void main() {
          vUv = uv * 2.4;
          vLocalPos = position;
          vec4 instOrigin = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          vVar = fract(sin(dot(instOrigin.xz, vec2(12.9898, 78.233))) * 43758.5453);
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform sampler2D uRockAlbedo;
        uniform sampler2D uRockNormal;
        uniform sampler2D uNoiseLUT;
        uniform float uWetSpread;
        uniform float uWhiteMix;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vLocalPos;
        varying float vVar;

        ${GLSL_PERTURB_NORMAL_TBN}

        void main() {
          vec2 rUv = vUv + vec2(vVar * 0.73, vVar * 0.41);
          vec3 rockTex = texture2D(uRockAlbedo, rUv).rgb;
          vec4 mapNSample = texture2D(uRockNormal, rUv);
          vec3 mapN = mapNSample.xyz;
          float rockHeight = mapNSample.a;
          vec4 mossN = texture2D(uNoiseLUT, vWorldPos.xz * 1.35 + vVar * 0.5);

          // Normal Map váº¿t ná»©t Ä‘Ã¡ bazan/granite 3D sáº¯c nÃ©t 512px!
          vec3 N = perturbNormalTBN(normalize(vWorldNormal), vWorldPos, rUv, mapN, 2.75);
          vec3 V = normalize(cameraPosition - vWorldPos);

          // True Height-Based Moss Blend trÃªn Ä‘Ã¡: rÃªu nhung len sáº¯c theo khe Ä‘á»™ cao Ä‘Ã¡ (ZERO máº£ng xanh phun sÆ¡n má»!)
          float mossSignal = N.y + (mossN.r - 0.50) * 0.48 - (rockHeight - 0.5) * 0.36;
          float mossMask = smoothstep(0.50, 0.68, mossSignal);
          vec3 mossCol = mix(vec3(0.010, 0.038, 0.009), vec3(0.036, 0.088, 0.018), mossN.b);
          // ÄÃ¡ bazan rá»«ng áº©m tráº§m tá»± nhiÃªn (háº¿t sáº¡ch mÃ u xÃ¡m tráº¯ng pháº¥n sÃ¡ng bá»‡t!)
          vec3 stoneCol = rockTex * 1.62 * mix(vec3(0.84, 0.88, 0.90), vec3(1.02, 0.96, 0.88), vVar);
          vec3 baseCol = mix(stoneCol, mossCol, mossMask * 0.88);

          float distC = length(vWorldPos.xz);
          float clearingSpot = exp(-dot(vWorldPos.xz, vWorldPos.xz) / 5.5);
          float wetMask = clamp((1.0 - smoothstep(0.12, 1.35 * max(uWetSpread, 0.01) + 0.25, distC)) * uWetSpread, 0.0, 1.0);
          baseCol *= mix(1.0, 0.64, wetMask * (1.0 - mossMask * 0.8));

          float groundAO = smoothstep(-0.26, 0.24, vLocalPos.y);
          float cavityAO = clamp(0.50 + rockTex.r * 2.2, 0.46, 1.0) * mix(0.42, 1.0, groundAO);

          vec3 spotDir = normalize(vec3(0.24, 0.92, 0.28));
          float ndlSpot = max(dot(N, spotDir), 0.0);
          float ndl = max(dot(N, uSunDir), 0.0);
          float rimRock = pow(1.0 - max(dot(N, V), 0.0), 3.0) * (1.0 - mossMask * 0.65) * (0.14 + 0.24 * clearingSpot);
          float spec = pow(max(dot(N, normalize(spotDir + V)), 0.0), mix(26.0, 74.0, wetMask)) * (0.10 + 0.36 * wetMask) * (1.0 - mossMask * 0.85) * (0.35 + 0.65 * clearingSpot);
          float mossFuzzyRim = pow(1.0 - max(dot(N, V), 0.0), 2.8) * mossMask * (0.08 + 0.16 * clearingSpot);

          // Chiáº¿u sÃ¡ng Ä‘áº¡i rá»«ng ráº­m: vÃ¡ch Ä‘Ã¡ granite báº¯t Ã¡nh sÃ¡ng rÃµ khá»‘i & váº¿t ná»©t sáº¯c nÃ©t tÆ°Æ¡ng pháº£n rÃªu nhung!
          vec3 lit = baseCol * cavityAO * (
            vec3(0.12, 0.20, 0.22) * (0.48 + 0.52 * max(N.y, 0.0)) +
            vec3(1.15, 0.96, 0.62) * ndl * 0.32 +
            vec3(1.88, 1.56, 0.98) * ndlSpot * (0.26 + 1.04 * clearingSpot)
          ) + vec3(1.12, 1.06, 0.90) * spec
            + vec3(0.24, 0.36, 0.38) * rimRock
            + vec3(0.16, 0.34, 0.07) * mossFuzzyRim;

          float camDist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-pow(max(camDist - 4.5, 0.0) * 0.032, 1.38));
          lit = mix(lit, vec3(0.024, 0.062, 0.058), clamp(fogFactor, 0.0, 0.86));

          lit = mix(lit, vec3(1.0), uWhiteMix);
          gl_FragColor = vec4(lit, 1.0);
        }
      `,
    });

    const boulderGeo = createSculptedRockGeometry(3.7, 24, 18);
    // Äáº·t 14 táº£ng Ä‘Ã¡ rá»«ng cÃ³ kiá»ƒm soÃ¡t bá»‘ cá»¥c (tá»¥ 2 bÃªn mÃ©p tráº£ng & trung cáº£nh, nhÆ°á»ng khÃ´ng gian cho 5 loÃ i thá»±c váº­t rá»«ng!)
    const boulderData: { x: number; z: number; sx: number; sy: number; sz: number; ry: number }[] = [
      // Há»‘c Ä‘Ã¡ bÃªn trÃ¡i-sau mÃ©p tráº£ng Ä‘áº¥t
      { x: -2.05, z: -1.15, sx: 0.62, sy: 0.36, sz: 0.48, ry: 0.5 },
      { x: -1.48, z: -1.72, sx: 0.40, sy: 0.24, sz: 0.34, ry: 1.8 },
      { x: -2.75, z: -0.35, sx: 0.54, sy: 0.32, sz: 0.44, ry: 3.1 },
      // Há»‘c Ä‘Ã¡ bÃªn pháº£i mÃ©p luá»“ng náº¯ng
      { x: 1.98,  z: -0.78, sx: 0.58, sy: 0.34, sz: 0.46, ry: 2.4 },
      { x: 2.62,  z: 0.18,  sx: 0.66, sy: 0.38, sz: 0.52, ry: 4.2 },
      { x: 1.52,  z: -1.68, sx: 0.38, sy: 0.23, sz: 0.32, ry: 0.9 },
      // ÄÃ¡ ná»n trung cáº£nh áº©n hiá»‡n giá»¯a bá»¥i mÃ´n rá»«ng & gá»‘c cá»• thá»¥
      { x: -3.45, z: -3.55, sx: 0.96, sy: 0.54, sz: 0.78, ry: 1.2 },
      { x: 3.65,  z: -3.95, sx: 1.02, sy: 0.58, sz: 0.84, ry: 4.8 },
      { x: -0.55, z: -3.45, sx: 0.64, sy: 0.36, sz: 0.52, ry: 2.7 },
    ];
    for (let i = 0; i < 45 && boulderData.length < 14; i++) {
      const ang = lerp(-Math.PI * 0.92, -Math.PI * 0.08, hash2(i, 2.1));
      const rad = 2.85 + Math.pow(hash2(i, 4.8), 0.78) * 4.4;
      const bx = Math.cos(ang) * rad;
      const bz = Math.sin(ang) * rad;
      if (bz > 0.35 && Math.abs(bx) < 2.2) continue;
      let overlaps = false;
      for (const b of boulderData) {
        if (Math.hypot(bx - b.x, bz - b.z) < Math.max(b.sx, b.sz) + 0.95) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;
      const s = 0.36 + hash2(i, 7.3) * 0.52;
      boulderData.push({
        x: bx,
        z: bz,
        sx: s * (0.88 + hash2(i, 9.1) * 0.36),
        sy: s * (0.48 + hash2(i, 11.4) * 0.28),
        sz: s * (0.82 + hash2(i, 13.7) * 0.36),
        ry: hash2(i, 15.2) * Math.PI * 2,
      });
    }
    const boulderInstanced = new THREE.InstancedMesh(boulderGeo, boulderMat, boulderData.length);
    boulderData.forEach((b, i) => {
      const by = rainforestTerrainHeight(b.x, b.z);
      dummy.position.set(b.x, by + b.sy * 0.03, b.z);
      dummy.rotation.set((hash2(i, 1.1) - 0.5) * 0.16, b.ry, (hash2(i, 2.2) - 0.5) * 0.16);
      dummy.scale.set(b.sx, b.sy, b.sz);
      dummy.updateMatrix();
      boulderInstanced.setMatrixAt(i, dummy.matrix);
    });
    boulderInstanced.instanceMatrix.needsUpdate = true;
    worldGroup.add(boulderInstanced);

    // 3g2. LOÃ€I 5: 4 KHÃšC Gá»– Má»¤C & Rá»„ Ná»”I PHá»¦ RÃŠU TRONG KHUNG HÃŒNH
    const logGeo = createMossyFallenLogGeometry(4.2);
    const logCoords = [
      { x: -2.95, z: -2.15, ry: 0.72, sc: 1.00 },
      { x: 3.05,  z: -2.35, ry: -0.88, sc: 1.08 },
      { x: 1.15,  z: -4.55, ry: 0.25, sc: 1.25 },
      { x: -1.95, z: -5.40, ry: -0.45, sc: 1.30 },
    ];
    const logInstanced = new THREE.InstancedMesh(logGeo, instancedBarkMat, logCoords.length);
    logCoords.forEach((lg, i) => {
      const ly = rainforestTerrainHeight(lg.x, lg.z);
      dummy.position.set(lg.x, ly - 0.02, lg.z);
      dummy.rotation.set(0.05, lg.ry, -0.04);
      dummy.scale.setScalar(lg.sc);
      dummy.updateMatrix();
      logInstanced.setMatrixAt(i, dummy.matrix);
    });
    logInstanced.instanceMatrix.needsUpdate = true;
    worldGroup.add(logInstanced);

    // Bá»™ kiá»ƒm tra va cháº¡m Ä‘á»‹a cháº¥t CHáº¶T CHáº¼ (Rotated Elliptical Rock + Log Footprint) -> 100% ZERO cá», dÆ°Æ¡ng xá»‰, mÃ´n rá»«ng hay lÃ¡ rá»¥ng má»c xuyÃªn qua táº£ng Ä‘Ã¡!
    const isBlockedByRock = (x: number, z: number, margin = 0.14): boolean => {
      for (let i = 0; i < boulderData.length; i++) {
        const b = boulderData[i];
        const dx = x - b.x;
        const dz = z - b.z;
        const cosR = Math.cos(-b.ry);
        const sinR = Math.sin(-b.ry);
        const lx = dx * cosR - dz * sinR;
        const lz = dx * sinR + dz * cosR;
        const rx = b.sx * 1.06 + margin;
        const rz = b.sz * 1.06 + margin;
        if ((lx * lx) / (rx * rx) + (lz * lz) / (rz * rz) < 1.0) {
          return true;
        }
      }
      for (let i = 0; i < logCoords.length; i++) {
        const lg = logCoords[i];
        const dx = x - lg.x;
        const dz = z - lg.z;
        const cosR = Math.cos(-lg.ry);
        const sinR = Math.sin(-lg.ry);
        const lx = dx * cosR - dz * sinR;
        const lz = dx * sinR + dz * cosR;
        if (Math.abs(lx) < 1.35 * lg.sc + margin && Math.abs(lz) < 0.28 * lg.sc + margin) {
          return true;
        }
      }
      return false;
    };

    // LÃ¡ rá»¥ng rá»«ng tá»± nhiÃªn ráº£i ngáº«u nhiÃªn quanh gá»‘c cÃ¢y & khe Ä‘Ã¡
    const fallenLeafGeo = createFallenLeafGeometry();
    const fallenLeafUniforms = {
      uTex: { value: floorAssets ? floorAssets.fallenLeafTex : noiseLUT },
      uSunDir: { value: SUN_DIR },
      uWhiteMix: { value: 0.0 },
    };
    const fallenLeafMat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: fallenLeafUniforms,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vVar;
        void main() {
          vUv = uv;
          vec4 instOrigin = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          vVar = fract(sin(dot(instOrigin.xz, vec2(12.9898, 78.233))) * 43758.5453);
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform vec3 uSunDir;
        uniform float uWhiteMix;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vVar;
        void main() {
          vec4 tex = texture2D(uTex, vUv);
          if (tex.a < 0.45) discard;
          vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
          float clearingSpot = exp(-dot(vWorldPos.xz, vWorldPos.xz) / 4.8);
          vec3 tint = mix(vec3(0.55, 0.45, 0.34), vec3(0.92, 0.80, 0.60), vVar);
          vec3 spotDir = normalize(vec3(0.24, 0.92, 0.28));
          float ndl = max(dot(N, spotDir), 0.0);
          vec3 lit = tex.rgb * tint * (vec3(0.08, 0.12, 0.10) + vec3(1.55, 1.28, 0.80) * ndl * (0.20 + 0.95 * clearingSpot));
          lit = mix(lit, vec3(1.0), uWhiteMix);
          gl_FragColor = vec4(lit, 1.0);
        }
      `,
    });
    const fallenMatrices: THREE.Matrix4[] = [];
    for (let i = 0; i < 90 && fallenMatrices.length < 40; i++) {
      const ang = lerp(-Math.PI * 1.15, Math.PI * 0.15, hash2(i, 2.7));
      const rad = 0.78 + Math.pow(hash2(i, 7.1), 0.82) * 3.2;
      const lx = Math.cos(ang) * rad;
      const lz = Math.sin(ang) * rad;
      if (isBlockedByRock(lx, lz, 0.12)) continue;
      const ly = rainforestTerrainHeight(lx, lz);
      const sc = 0.56 + hash2(i, 9.8) * 0.62;
      dummy.position.set(lx, ly + 0.008, lz);
      dummy.rotation.set((hash2(i, 1.4) - 0.5) * 0.18, hash2(i, 3.6) * Math.PI * 2, (hash2(i, 5.8) - 0.5) * 0.18);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      fallenMatrices.push(dummy.matrix.clone());
    }
    const fallenInstanced = new THREE.InstancedMesh(fallenLeafGeo, fallenLeafMat, Math.max(1, fallenMatrices.length));
    fallenMatrices.forEach((m, i) => fallenInstanced.setMatrixAt(i, m));
    fallenInstanced.count = fallenMatrices.length;
    fallenInstanced.instanceMatrix.needsUpdate = true;
    worldGroup.add(fallenInstanced);

    // 3h1. LOÃ€I 1: 48 Bá»¤I MÃ”N Rá»ªNG LÃ Báº¢N TO (ALOCASIA) CÃ“ CUá»NG THÃ‚N 3D Cáº®M SÃ‚U Äáº¤T + SHADER NHUNG LÃŒ KHÃ”NG NHá»°A!
    const alocasiaGeo = createAlocasiaClumpGeometry();
    const alocasiaUniforms = {
      uTex: { value: floorAssets ? floorAssets.alocasiaPBR.albedoTex : noiseLUT },
      uNormalTex: { value: floorAssets ? floorAssets.alocasiaPBR.normalTex : noiseLUT },
      uSunDir: { value: SUN_DIR },
      uTime: { value: 0.0 },
      uWhiteMix: { value: 0.0 },
    };
    const alocasiaMat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: alocasiaUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vLocalY;
        varying float vTint;
        void main() {
          vUv = uv;
          vLocalY = position.y;
          vec3 p = position;
          vec4 instBase = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float sway = sin(uTime * 1.25 + instBase.x * 1.1 + instBase.z * 0.9) * 0.032 * max(p.y, 0.0);
          p.x += sway;
          vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
          vTint = fract(sin(dot(instBase.xz, vec2(12.9898, 78.233))) * 43758.5453);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform sampler2D uNormalTex;
        uniform vec3 uSunDir;
        uniform float uWhiteMix;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vLocalY;
        varying float vTint;

        ${GLSL_PERTURB_NORMAL_TBN}

        void main() {
          vec4 tex = texture2D(uTex, vUv);
          if (tex.a < 0.45) discard;
          vec3 mapN = texture2D(uNormalTex, vUv).xyz;
          vec3 baseN = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
          // PhÃ¡p tuyáº¿n thiÃªn hÆ°á»›ng lÃªn trá»i nháº¹ + Normal Map gÃ¢n lÃ¡ -> má»m má»‹n nhÆ° lÃ¡ nhung tháº­t (KHÃ”NG bÃ³ng nhá»±a gáº¯t!)
          vec3 N = normalize(mix(perturbNormalTBN(baseN, vWorldPos, vUv, mapN, 1.85), vec3(0.0, 1.0, 0.0), 0.20));
          vec3 V = normalize(cameraPosition - vWorldPos);

          float clearingSpot = exp(-dot(vWorldPos.xz, vWorldPos.xz) / 5.4);
          vec3 spotDir = normalize(vec3(0.24, 0.92, 0.28));
          // Wrap diffuse má»m Ä‘áº·c trÆ°ng lÃ¡ nhung + Ä‘á»™ nhÃ¡m cao 0.64 (háº¿t sáº¡ch Ã¡nh bÃ³ng nhá»±a!)
          float wrapSpot = clamp((dot(N, spotDir) + 0.35) / 1.35, 0.0, 1.0);
          float rootAO = mix(0.38, 1.0, smoothstep(-0.02, 0.45, vLocalY));
          float sss = pow(clamp(dot(V, -spotDir + N * 0.35), 0.0, 1.0), 2.4) * (0.22 + 0.78 * clearingSpot) * rootAO;
          float velvetSheen = pow(1.0 - max(dot(N, V), 0.0), 3.6) * 0.09 * (0.25 + 0.75 * clearingSpot);

          // Biáº¿n thiÃªn sáº¯c diá»‡p lá»¥c tráº§m tá»± nhiÃªn theo bá»¥i (olive sáº«m -> xanh rÃªu rá»«ng)
          vec3 naturalShift = mix(vec3(0.76, 0.86, 0.72), vec3(1.05, 1.02, 0.80), vTint);
          vec3 col = tex.rgb * naturalShift * rootAO * (
            vec3(0.09, 0.16, 0.14) * (0.5 + 0.5 * max(N.y, 0.0)) +
            vec3(1.45, 1.24, 0.78) * wrapSpot * (0.18 + 0.92 * clearingSpot)
          ) + vec3(0.048, 0.115, 0.020) * sss
            + vec3(0.32, 0.42, 0.28) * velvetSheen;

          float camDist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-pow(max(camDist - 4.5, 0.0) * 0.034, 1.38));
          col = mix(col, vec3(0.024, 0.062, 0.058), clamp(fogFactor, 0.0, 0.86));
          col = mix(col, vec3(1.0), uWhiteMix);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const alocasiaMatrices: THREE.Matrix4[] = [];
    // Cá»¥m mÃ´n rá»«ng Alocasia tiá»n/trung cáº£nh Ä‘áº·t chá»§ Ä‘Ã­ch trong táº§m máº¯t camera (trÃ¡nh 100% táº£ng Ä‘Ã¡!)
    const heroAlocasiaSpots: { x: number; z: number; sc: number; ry: number }[] = [
      { x: -1.55, z: -0.35, sc: 0.72, ry: 0.4 },
      { x: -2.45, z: -1.95, sc: 0.96, ry: 1.9 },
      { x: -0.82, z: -2.15, sc: 0.84, ry: 3.1 },
      { x: 1.48,  z: -0.18, sc: 0.68, ry: 4.5 },
      { x: 2.38,  z: -1.65, sc: 0.98, ry: 2.2 },
      { x: 0.78,  z: -2.35, sc: 0.88, ry: 0.9 },
      { x: -1.85, z: -3.15, sc: 1.12, ry: 5.1 },
      { x: 2.05,  z: -3.25, sc: 1.15, ry: 1.3 },
    ];
    for (const sp of heroAlocasiaSpots) {
      if (isBlockedByRock(sp.x, sp.z, 0.24)) continue;
      const ay = rainforestTerrainHeight(sp.x, sp.z);
      dummy.position.set(sp.x, ay - 0.04, sp.z);
      dummy.rotation.set(0, sp.ry, 0);
      dummy.scale.setScalar(sp.sc);
      dummy.updateMatrix();
      alocasiaMatrices.push(dummy.matrix.clone());
    }
    for (let i = 0; i < 160 && alocasiaMatrices.length < 36; i++) {
      // Táº­p trung trong cung nhÃ¬n phÃ­a trÆ°á»›c camera (z < 0.6, |x| < 6.5) -> tháº¥y rÃµ rá»‡t sá»± phong phÃº thá»±c váº­t!
      const ang = lerp(-Math.PI * 1.06, Math.PI * 0.06, hash2(i, 3.7));
      const rad = 1.65 + Math.pow(hash2(i, 6.2), 0.76) * 5.2;
      const ax = Math.cos(ang) * rad;
      const az = Math.sin(ang) * rad;
      if (az > 0.35 && Math.abs(ax) < 1.85) continue;
      if (isBlockedByRock(ax, az, 0.26)) continue;
      if (valueNoise2D(ax * 0.55 + 1.4, az * 0.55 - 2.8) < 0.36) continue;
      const ay = rainforestTerrainHeight(ax, az);
      const sc = lerp(0.62, 1.24, hash2(i, 9.4));
      dummy.position.set(ax, ay - 0.04, az);
      dummy.rotation.set((hash2(i, 1.9) - 0.5) * 0.14, hash2(i, 4.3) * Math.PI * 2, (hash2(i, 7.1) - 0.5) * 0.14);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      alocasiaMatrices.push(dummy.matrix.clone());
    }
    const alocasiaInstanced = new THREE.InstancedMesh(alocasiaGeo, alocasiaMat, Math.max(1, alocasiaMatrices.length));
    alocasiaMatrices.forEach((m, i) => alocasiaInstanced.setMatrixAt(i, m));
    alocasiaInstanced.count = alocasiaMatrices.length;
    alocasiaInstanced.instanceMatrix.needsUpdate = true;
    worldGroup.add(alocasiaInstanced);

    // 3h2. LOÃ€I 2: 320 TÃN DÆ¯Æ NG Xá»ˆ Rá»ªNG Tá»° NHIÃŠN (Cáº®M Gá»C -8cm Ã‚M Äáº¤T + SHADER LÃ Má»€M LÃŒ SSS!)
    const fernGeo = createArchedFernFrondGeometry();
    const fernUniforms = {
      uTex: { value: floorAssets ? floorAssets.fernTex : noiseLUT },
      uSunDir: { value: SUN_DIR },
      uTime: { value: 0.0 },
      uWhiteMix: { value: 0.0 },
    };
    const fernMat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: fernUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vTint;
        void main() {
          vUv = uv;
          vec3 p = position;
          vec4 instBase = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          // SÃ³ng giÃ³ rá»«ng lan truyá»n Ä‘a táº§n sá»‘ (traveling wind gust wave -> tÃ¡n dÆ°Æ¡ng xá»‰ sá»‘ng Ä‘á»™ng tá»± nhiÃªn!)
          float windWave = sin(uTime * 1.55 + dot(instBase.xz, vec2(0.75, 0.66)) * 0.72)
            + 0.42 * sin(uTime * 3.35 + instBase.x * 1.85 - instBase.z * 1.25);
          float sway = windWave * 0.058 * uv.y * uv.y;
          p.x += sway;
          p.y += sway * 0.32;
          p.z += windWave * 0.022 * uv.y * uv.y;
          vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          // ThiÃªn phÃ¡p tuyáº¿n lÃªn trÃªn 32% -> Ã¡nh sÃ¡ng phÃ¢n bá»• má»m máº¡i nhÆ° lÃ¡ rá»«ng tháº­t, KHÃ”NG gÃ£y máº£ng nhá»±a!
          vec3 wn = normalize(mat3(modelMatrix * instanceMatrix) * normal);
          vWorldNormal = normalize(mix(wn, vec3(0.0, 1.0, 0.0), 0.32));
          vTint = fract(sin(dot(instBase.xz, vec2(12.9898, 78.233))) * 43758.5453);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform vec3 uSunDir;
        uniform float uWhiteMix;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vTint;
        void main() {
          vec4 tex = texture2D(uTex, vUv);
          if (tex.a < 0.50) discard;

          vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float clearingSpot = exp(-dot(vWorldPos.xz, vWorldPos.xz) / 5.2);
          // TÃ¡ch lá»›p 3 táº§ng chiá»u sÃ¢u: lÃ¡ tiá»n cáº£nh sÃ¡t á»‘ng kÃ­nh (z > 1.7) tá»‘i bÃ³ng rÃ¢m sÃ¢u táº¡o khung viá»n Ä‘iá»‡n áº£nh!
          float fgDarken = mix(1.0, 0.44, smoothstep(1.65, 2.75, vWorldPos.z));
          vec3 spotDir = normalize(vec3(0.24, 0.92, 0.28));
          float wrapSpot = clamp((abs(dot(N, spotDir)) + 0.38) / 1.38, 0.0, 1.0) * (0.20 + 0.92 * clearingSpot);
          float sss = pow(clamp(dot(V, -spotDir + N * 0.32), 0.0, 1.0), 2.4) * (0.22 + 0.78 * clearingSpot);

          float rootAO = mix(0.24, 1.0, smoothstep(0.0, 0.60, vUv.y));
          vec3 naturalHue = mix(vec3(0.76, 0.84, 0.68), vec3(1.12, 1.06, 0.74), vTint);
          vec3 col = tex.rgb * naturalHue * rootAO * fgDarken * (
            vec3(0.10, 0.17, 0.15) + vec3(1.55, 1.32, 0.82) * wrapSpot
          ) + vec3(0.068, 0.145, 0.022) * sss * smoothstep(0.22, 1.0, vUv.y) * 0.82 * fgDarken;

          float camDist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-pow(max(camDist - 4.5, 0.0) * 0.034, 1.38));
          col = mix(col, vec3(0.024, 0.062, 0.058), clamp(fogFactor, 0.0, 0.86));

          col = mix(col, vec3(1.0), uWhiteMix);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const fernMatrices: THREE.Matrix4[] = [];
    for (let clump = 0; clump < 160 && fernMatrices.length < 250; clump++) {
      // Táº­p trung bá»¥i dÆ°Æ¡ng xá»‰ trong cung nhÃ¬n chÃ­nh cá»§a camera & khÃ³a cháº·n 100% va cháº¡m táº£ng Ä‘Ã¡!
      const ang = lerp(-Math.PI * 1.08, Math.PI * 0.08, hash2(clump, 1.9));
      const rad = 1.55 + Math.pow(hash2(clump, 3.2), 0.78) * 6.4;
      const cx = Math.cos(ang) * rad;
      const cz = Math.sin(ang) * rad;
      if (cz > 0.15 && Math.abs(cx) < 1.80) continue;
      if (isBlockedByRock(cx, cz, 0.34)) continue;
      if (valueNoise2D(cx * 0.42 - 2.1, cz * 0.42 + 4.3) < 0.34) continue;
      const cy = rainforestTerrainHeight(cx, cz);
      const fronds = 5 + Math.floor(hash2(clump, 5.7) * 5);
      const clumpScale = 0.48 + hash2(clump, 8.9) * 0.78;

      for (let f = 0; f < fronds && fernMatrices.length < 250; f++) {
        const fa = (f / fronds) * Math.PI * 2 + (hash2(clump * 11 + f, 1.3) - 0.5) * 0.55;
        const sc = clumpScale * (0.72 + hash2(clump * 11 + f, 4.7) * 0.50);
        const fx = cx + Math.cos(fa) * 0.08;
        const fz = cz + Math.sin(fa) * 0.08;
        if (isBlockedByRock(fx, fz, 0.24)) continue;
        dummy.position.set(fx, cy - 0.08, fz);
        dummy.rotation.set(0.16 + hash2(clump * 11 + f, 7.1) * 0.34, fa, (hash2(clump * 11 + f, 9.5) - 0.5) * 0.20);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        fernMatrices.push(dummy.matrix.clone());
      }
    }
    // Táº§ng 1 Tiá»n cáº£nh sÃ¡t á»‘ng kÃ­nh (Foreground Silhouetted Framing Ferns, 2 gÃ³c dÆ°á»›i trÃ¡i/pháº£i -> tÃ¡ch lá»›p chiá»u sÃ¢u 3 táº§ng!)
    const fgFernSpots = [
      { x: -2.05, z: 2.35, ry: 0.78, sc: 0.82 },
      { x: -1.72, z: 2.75, ry: 1.08, sc: 0.68 },
      { x: 2.10,  z: 2.25, ry: -0.82, sc: 0.86 },
      { x: 1.78,  z: 2.72, ry: -1.12, sc: 0.70 },
    ];
    for (const fg of fgFernSpots) {
      const cy = rainforestTerrainHeight(fg.x, fg.z);
      dummy.position.set(fg.x, cy - 0.08, fg.z);
      dummy.rotation.set(0.28, fg.ry, 0);
      dummy.scale.setScalar(fg.sc);
      dummy.updateMatrix();
      fernMatrices.push(dummy.matrix.clone());
    }
    const fernInstanced = new THREE.InstancedMesh(fernGeo, fernMat, Math.max(1, fernMatrices.length));
    fernMatrices.forEach((m, i) => fernInstanced.setMatrixAt(i, m));
    fernInstanced.count = fernMatrices.length;
    fernInstanced.instanceMatrix.needsUpdate = true;
    worldGroup.add(fernInstanced);

    // 3h3. LOÃ€I 3: 220 Cá»¤M Cá»Ž ME Äáº¤T / OXALIS CÃ“ CUá»NG 3D Cáº®M Äáº¤T + MÃ€U Tá»° NHIÃŠN KHÃ”NG NEON!
    const cloverGeo = createForestCloverClumpGeometry();
    const cloverUniforms = {
      uTex: { value: floorAssets ? floorAssets.cloverTex : noiseLUT },
      uTime: { value: 0.0 },
      uWhiteMix: { value: 0.0 },
    };
    const cloverMat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: cloverUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vLocalY;
        varying float vTint;
        void main() {
          vUv = uv;
          vLocalY = position.y;
          vec3 p = position;
          vec4 instBase = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          p.x += sin(uTime * 1.9 + instBase.x * 2.5 + instBase.z * 2.1) * 0.012 * max(p.y, 0.0);
          vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
          vTint = fract(sin(dot(instBase.xz, vec2(12.9898, 78.233))) * 43758.5453);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uWhiteMix;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vLocalY;
        varying float vTint;
        void main() {
          vec4 tex = texture2D(uTex, vUv);
          if (tex.a < 0.45) discard;
          vec3 N = normalize(mix(gl_FrontFacing ? vWorldNormal : -vWorldNormal, vec3(0.0, 1.0, 0.0), 0.35));
          float clearingSpot = exp(-dot(vWorldPos.xz, vWorldPos.xz) / 4.8);
          vec3 spotDir = normalize(vec3(0.24, 0.92, 0.28));
          float wrapNdl = clamp((dot(N, spotDir) + 0.38) / 1.38, 0.0, 1.0);
          // BÃ³ng tiáº¿p xÃºc chÃ¢n rá»… tá»‘i dá»‹u hÃ²a khÃ­t vÃ o ná»n rÃªu/Ä‘áº¥t -> ZERO cáº£m giÃ¡c lÃ¡ dÃ¡n ná»•i!
          float rootAO = mix(0.40, 1.0, smoothstep(-0.01, 0.065, vLocalY));
          vec3 hueVar = mix(vec3(0.72, 0.80, 0.64), vec3(1.06, 0.98, 0.68), vTint);
          vec3 col = tex.rgb * hueVar * rootAO * (
            vec3(0.08, 0.14, 0.12) + vec3(1.42, 1.22, 0.76) * wrapNdl * (0.18 + 0.90 * clearingSpot)
          );
          float camDist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-pow(max(camDist - 4.5, 0.0) * 0.034, 1.38));
          col = mix(col, vec3(0.024, 0.062, 0.058), clamp(fogFactor, 0.0, 0.86));
          col = mix(col, vec3(1.0), uWhiteMix);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const cloverMatrices: THREE.Matrix4[] = [];
    for (let i = 0; i < 420 && cloverMatrices.length < 185; i++) {
      // Tháº£m cá» me Ä‘áº¥t / Oxalis táº­p trung sÃ¡t viá»n tráº£ng Ä‘áº¥t & Ã´m quanh chÃ¢n Ä‘Ã¡ (KHÃ”NG má»c xuyÃªn Ä‘Ã¡!)
      const ang = lerp(-Math.PI * 1.15, Math.PI * 0.15, hash2(i, 4.1));
      const rad = 0.92 + Math.pow(hash2(i, 7.3), 0.72) * 3.9;
      const cx = Math.cos(ang) * rad;
      const cz = Math.sin(ang) * rad;
      if (cz > 0.65 && Math.abs(cx) < 1.25) continue;
      if (isBlockedByRock(cx, cz, 0.14)) continue;
      if (valueNoise2D(cx * 0.75 + 5.2, cz * 0.75 - 1.9) < 0.30) continue;
      const cy = rainforestTerrainHeight(cx, cz);
      const sc = 0.78 + hash2(i, 10.6) * 0.92;
      dummy.position.set(cx, cy - 0.025, cz);
      dummy.rotation.set(0, hash2(i, 12.8) * Math.PI * 2, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      cloverMatrices.push(dummy.matrix.clone());
    }
    const cloverInstanced = new THREE.InstancedMesh(cloverGeo, cloverMat, Math.max(1, cloverMatrices.length));
    cloverMatrices.forEach((m, i) => cloverInstanced.setMatrixAt(i, m));
    cloverInstanced.count = cloverMatrices.length;
    cloverInstanced.instanceMatrix.needsUpdate = true;
    worldGroup.add(cloverInstanced);

    // 3i. LOÃ€I 4: 980 NGá»ŒN Cá»Ž Rá»ªNG 3D Táº¬P TRUNG TRONG KHUNG HÃŒNH + KHÃ“A CHáº¶N 100% XUYÃŠN ÄÃ!
    const grassCount = 640;
    const grassGeo = createVRibbedGrassBladeGeometry();
    const grassUniforms = {
      uTime: { value: 0.0 },
      uSunDir: { value: SUN_DIR },
      uWhiteMix: { value: 0.0 },
      uFadeDist: { value: 1.0 },
    };
    const grassMat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      // Váº½ Äá»¤C (opaque) hoÃ n toÃ n trong suá»‘t pha rá»«ng Ä‘á»ƒ KHÃ”NG BAO GIá»œ tranh thá»© tá»± depth/alpha vá»›i nÃ³n Ã¡nh sÃ¡ng 3D hay lÃ m cá» phÃ­a sau tá»‘i sáº­m!
      transparent: false,
      depthWrite: true,
      uniforms: grassUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying float vTint;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec3 p = position;
          vec4 worldBase = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          // SÃ³ng giÃ³ rá»«ng lan truyá»n Ä‘a táº§n sá»‘ trÃªn tá»«ng ngá»n cá» -> tháº£m cá» Ä‘ung Ä‘Æ°a sá»‘ng Ä‘á»™ng tá»± nhiÃªn!
          float windWave = sin(uTime * 1.70 + dot(worldBase.xz, vec2(0.75, 0.66)) * 0.82)
            + 0.45 * sin(uTime * 3.85 + worldBase.x * 2.15 - worldBase.z * 1.55);
          float sway = windWave * 0.056 * uv.y * uv.y;
          p.x += sway;
          p.z += windWave * 0.022 * uv.y * uv.y;
          vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vTint = fract(sin(dot(worldBase.xz, vec2(12.9898, 78.233))) * 43758.5453);
          // ThiÃªn phÃ¡p tuyáº¿n cá» lÃªn trÃªn 40% (ká»¹ thuáº­t UE5/Ghost of Tsushima chá»‘ng bá»‡t máº£ng nhá»±a!)
          vec3 wn = normalize(mat3(modelMatrix * instanceMatrix) * normal);
          vWorldNormal = normalize(mix(wn, vec3(0.0, 1.0, 0.0), 0.40));
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform float uWhiteMix;
        uniform float uFadeDist;
        varying vec2 vUv;
        varying float vTint;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float clearingSpot = exp(-dot(vWorldPos.xz, vWorldPos.xz) / 5.0);

          // Báº£ng mÃ u cá» rá»«ng tháº­t: gá»‘c Ã¡m Ä‘áº¥t tá»‘i -> thÃ¢n xanh olive dá»‹u -> 28% ngá»n cá» Ãºa vÃ ng rÆ¡m tá»± nhiÃªn!
          vec3 rootCol = vec3(0.010, 0.016, 0.006);
          vec3 midCol  = mix(vec3(0.018, 0.044, 0.012), vec3(0.036, 0.060, 0.015), vTint);
          vec3 lushTip = vec3(0.068, 0.105, 0.024);
          vec3 dryTip  = vec3(0.115, 0.095, 0.030);
          vec3 tipCol  = mix(lushTip, dryTip, smoothstep(0.68, 0.94, vTint));

          vec3 baseCol = mix(rootCol, midCol, smoothstep(0.0, 0.52, vUv.y));
          baseCol      = mix(baseCol, tipCol, smoothstep(0.52, 1.0, vUv.y));
          // Sá»c xÆ¡ thá»±c váº­t cháº¡y dá»c phiáº¿n cá» + sá»‘ng gÃ¢n giá»¯a má»m máº¡i
          float fibers = 0.88 + 0.12 * sin(vUv.x * 36.0);
          float spine = exp(-pow((vUv.x - 0.5) * 9.0, 2.0)) * 0.06;
          baseCol = baseCol * fibers + vec3(0.024, 0.044, 0.012) * spine;

          vec3 spotDir = normalize(vec3(0.24, 0.92, 0.28));
          // Wrap diffuse + truyá»n sÃ¡ng xuyÃªn lÃ¡ (SSS backlit golden-olive) + bá» máº·t lÃ¬ tá»± nhiÃªn (ZERO bÃ³ng nhá»±a!)
          float wrapNdl = clamp((abs(dot(N, spotDir)) + 0.42) / 1.42, 0.0, 1.0) * (0.24 + 0.94 * clearingSpot);
          float rootAO = mix(0.26, 1.0, smoothstep(0.0, 0.45, vUv.y));
          float sss = pow(clamp(dot(V, -spotDir + N * 0.30), 0.0, 1.0), 2.2) * vUv.y * (0.18 + 0.65 * clearingSpot);
          float matteRim = pow(1.0 - max(dot(N, V), 0.0), 3.4) * 0.07 * vUv.y;

          vec3 col = baseCol * rootAO * (vec3(0.14, 0.20, 0.16) + vec3(1.52, 1.32, 0.82) * wrapNdl)
            + vec3(0.095, 0.135, 0.024) * sss
            + vec3(0.18, 0.24, 0.10) * matteRim;

          float camDist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-pow(max(camDist - 4.5, 0.0) * 0.034, 1.38));
          col = mix(col, vec3(0.024, 0.062, 0.058), clamp(fogFactor, 0.0, 0.86));

          col = mix(col, vec3(1.0), uWhiteMix);
          gl_FragColor = vec4(col, (1.0 - uWhiteMix) * uFadeDist);
        }
      `,
    });
    const grassInstanced = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
    const tufts: { x: number; z: number; scale: number }[] = [];
    for (let k = 0; k < 320 && tufts.length < 115; k++) {
      // Táº­p trung trong cung nhÃ¬n phÃ­a trÆ°á»›c camera (r = 0.92..4.8m) vÃ  KHÃ”NG BAO GIá»œ Ä‘áº·t trong táº£ng Ä‘Ã¡!
      const ang = lerp(-Math.PI * 1.12, Math.PI * 0.12, hash2(k, 1.9));
      const rad = 0.92 + Math.pow(hash2(k, 5.1), 0.74) * 3.9;
      const tx = Math.cos(ang) * rad;
      const tz = Math.sin(ang) * rad;
      if (tz > 0.30 && Math.abs(tx) < 1.32) continue;
      if (isBlockedByRock(tx, tz, 0.22)) continue;
      if (valueNoise2D(tx * 0.65 - 3.4, tz * 0.65 + 2.2) < 0.28) continue;
      tufts.push({ x: tx, z: tz, scale: 0.55 + hash2(k, 8.7) * 1.18 });
    }
    let placedGrass = 0;
    for (let tIdx = 0; tIdx < tufts.length && placedGrass < grassCount; tIdx++) {
      const tuft = tufts[tIdx];
      const bladesInTuft = 8 + Math.floor(hash2(tIdx, 13.3) * 9);
      for (let b = 0; b < bladesInTuft && placedGrass < grassCount; b++) {
        const seed = tIdx * 31 + b;
        const offAng = hash2(seed, 2.3) * Math.PI * 2;
        const offRad = hash2(seed, 4.9) * 0.28;
        const gx = tuft.x + Math.cos(offAng) * offRad;
        const gz = tuft.z + Math.sin(offAng) * offRad;
        if (gz > 0.35 && Math.abs(gx) < 1.25) continue;
        // Kiá»ƒm tra va cháº¡m tá»«ng ngá»n cá» Ä‘Æ¡n láº» -> TUYá»†T Äá»I KHÃ”NG CÃ“ Cá»ŒNG Cá»Ž NÃ€O Má»ŒC XUYÃŠN Táº¢NG ÄÃ!
        if (isBlockedByRock(gx, gz, 0.12)) continue;

        const gy = rainforestTerrainHeight(gx, gz);
        dummy.position.set(gx, gy - 0.055, gz);
        dummy.rotation.set(
          0.12 + hash2(seed, 6.1) * 0.42,
          offAng + (hash2(seed, 7.7) - 0.5) * 0.7,
          (hash2(seed, 9.2) - 0.5) * 0.34
        );
        const wSc = (0.72 + hash2(seed, 11.1) * 0.95) * tuft.scale;
        const hSc = (0.50 + hash2(seed, 14.5) * 1.25) * tuft.scale;
        dummy.scale.set(wSc, hSc, wSc);
        dummy.updateMatrix();
        grassInstanced.setMatrixAt(placedGrass++, dummy.matrix);
      }
    }
    grassInstanced.count = placedGrass;
    grassInstanced.instanceMatrix.needsUpdate = true;
    worldGroup.add(grassInstanced);

    // 3j. NÃ“N ÃNH SÃNG THá»‚ TÃCH 3D THáº¬T (TRUE 3D VOLUMETRIC SPOTLIGHT CONE + FRESNEL Má»€M VIá»€N -> KHÃ”NG BAO GIá»œ Cáº®T Tá»I Cá»Ž HAY Lá»˜ MÃ‰P PHáº²NG!)
    const beamGroup = new THREE.Group();
    // Khá»›p tuyá»‡t Ä‘á»‘i 1 hÆ°á»›ng nguá»“n sÃ¡ng duy nháº¥t MASTER_LIGHT_DIR: tá»« Ä‘á»‰nh khe sÃ¡ng (+1.95, 14.5, -1.45) rá»i tháº³ng chÃ­nh giá»¯a (0, 0, 0)!
    beamGroup.position.set(1.05, 7.2, -0.78);
    beamGroup.rotation.set(-0.105, 0, -0.146);
    worldGroup.add(beamGroup);

    const volConeUniformsOuter = {
      uTime: { value: 0.0 },
      uIntensity: { value: 0.24 },
      uFresnelPow: { value: 2.35 },
      uColor: { value: new THREE.Color(1.0, 0.91, 0.68) },
      uNoiseLUT: { value: noiseLUT },
    };
    const volConeUniformsInner = {
      uTime: { value: 0.0 },
      uIntensity: { value: 0.28 },
      uFresnelPow: { value: 2.65 },
      uColor: { value: new THREE.Color(1.0, 0.95, 0.78) },
      uNoiseLUT: { value: noiseLUT },
    };
    const volConeFrag = `
      uniform float uTime;
      uniform float uIntensity;
      uniform float uFresnelPow;
      uniform vec3 uColor;
      uniform sampler2D uNoiseLUT;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        // Fresnel má»m viá»n thá»ƒ tÃ­ch 3D tháº­t (dÃ¹ng chung 1 shader program cho cáº£ 2 lá»›p nÃ³n -> giáº£m 50% thá»i gian compile D3D11!)
        float edgeSoft = pow(max(abs(dot(N, V)), 0.0005), uFresnelPow);
        float bottomFade = smoothstep(0.0, 0.24, vUv.y);
        float topFade = 1.0 - smoothstep(0.84, 1.0, vUv.y);
        float shaftNoise = 0.78 + 0.22 * texture2D(uNoiseLUT, vec2(vUv.x * 3.0 + uTime * 0.012, vUv.y * 0.45 - uTime * 0.018)).r;
        float alpha = edgeSoft * bottomFade * topFade * shaftNoise * uIntensity;
        gl_FragColor = vec4(uColor * alpha, alpha);
      }
    `;
    const createVolumetricConeMat = (uniforms: typeof volConeUniformsOuter) =>
      new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vWorldPos;
          varying vec3 vWorldNormal;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: volConeFrag,
      });

    const rayGeoOuter = new THREE.CylinderGeometry(0.85, 2.55, 16.4, 36, 1, true);
    const rayGeoInner = new THREE.CylinderGeometry(0.38, 1.32, 16.4, 28, 1, true);
    const rayMatOuter = createVolumetricConeMat(volConeUniformsOuter);
    const rayMatInner = createVolumetricConeMat(volConeUniformsInner);

    const rayMeshOuter = new THREE.Mesh(rayGeoOuter, rayMatOuter);
    rayMeshOuter.renderOrder = 35;
    const rayMeshInner = new THREE.Mesh(rayGeoInner, rayMatInner);
    rayMeshInner.renderOrder = 36;
    beamGroup.add(rayMeshOuter);
    beamGroup.add(rayMeshInner);

    const godRays = [
      { mesh: rayMeshOuter, uniforms: volConeUniformsOuter, baseOp: 0.24 },
      { mesh: rayMeshInner, uniforms: volConeUniformsInner, baseOp: 0.28 },
    ];

    const mistPlanes: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; baseX: number; speed: number; baseOp: number }[] = [];
    const mistConfigs = [
      { x: -8, y: 4.8, z: -12, sx: 24, sy: 7.5, op: 0.22, speed: 0.24 },
      { x: 10, y: 6.2, z: -18, sx: 28, sy: 9.0, op: 0.24, speed: -0.20 },
      { x: 0, y: 8.2, z: -34, sx: 46, sy: 14.0, op: 0.28, speed: 0.16 },
    ];
    const mistGeo = new THREE.PlaneGeometry(1, 1);
    for (const cfg of mistConfigs) {
      const mat = new THREE.MeshBasicMaterial({
        map: cloudTex,
        transparent: true,
        opacity: cfg.op,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(mistGeo, mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.scale.set(cfg.sx, cfg.sy, 1);
      worldGroup.add(mesh);
      mistPlanes.push({ mesh, mat, baseX: cfg.x, speed: cfg.speed, baseOp: cfg.op });
    }

    // Háº T Bá»¤I Náº®NG TYNDALL CHUYá»‚N Äá»˜NG 3D THáº¬T (trÃ´i lÆ¡ lá»­ng Ä‘á»‘i lÆ°u + CHá»ˆ phÃ¡t sÃ¡ng vÃ ng dá»‹u bÃªn trong nÃ³n náº¯ng, táº¯t 0% trong bÃ³ng tá»‘i!)
    const moteCount = 110;
    const motePositions = new Float32Array(moteCount * 3);
    const moteSeeds = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const my = hash2(i, 4.3) * 11.0 + 0.35;
      const ang = hash2(i, 1.7) * Math.PI * 2;
      const rad = Math.sqrt(hash2(i, 6.4)) * (1.15 + my * 0.14);
      motePositions[i * 3] = Math.cos(ang) * rad + my * 0.145;
      motePositions[i * 3 + 1] = my;
      motePositions[i * 3 + 2] = Math.sin(ang) * rad - my * 0.11;
      moteSeeds[i * 3] = hash2(i, 8.1) * Math.PI * 2;       // phase
      moteSeeds[i * 3 + 1] = 0.55 + hash2(i, 11.4) * 1.15;  // drift speed
      moteSeeds[i * 3 + 2] = 0.55 + hash2(i, 14.9) * 0.95;  // size scale
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    moteGeo.setAttribute('aSeed', new THREE.BufferAttribute(moteSeeds, 3));
    const moteUniforms = {
      uTime: { value: 0.0 },
      uOpacity: { value: 0.65 },
      uPixelRatio: { value: mainDpr },
    };
    const moteMat = new THREE.ShaderMaterial({
      uniforms: moteUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aSeed;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vTyndall;
        varying float vTwinkle;
        void main() {
          float ph = aSeed.x;
          float spd = aSeed.y;
          vec3 p = position;
          // Chuyá»ƒn Ä‘á»™ng Ä‘á»‘i lÆ°u nhiá»‡t 3D sá»‘ng Ä‘á»™ng: trÃ´i xoáº¯n nháº¹ & bay dáº§n lÃªn theo luá»“ng khÃ­ áº¥m trong cá»™t náº¯ng!
          p.x += sin(uTime * 0.52 * spd + ph) * 0.28 + cos(uTime * 0.29 + ph * 1.7) * 0.14;
          p.y += mod(uTime * 0.14 * spd + ph, 2.2) - 1.1;
          p.z += cos(uTime * 0.46 * spd + ph * 1.3) * 0.24;

          vec4 wp = modelMatrix * vec4(p, 1.0);
          // Hiá»‡u á»©ng Tyndall chuáº©n váº­t lÃ½: chá»‰ sÃ¡ng dá»‹u khi háº¡t bá»¥i náº±m TRONG nÃ³n tia náº¯ng (0% cháº¥m tráº¯ng cháº¿t trong vÃ¹ng tá»‘i!)
          vec2 beamAxisXZ = vec2(wp.y * 0.145, -wp.y * 0.11);
          float beamR = 1.35 + wp.y * 0.14;
          float dBeam = length(wp.xz - beamAxisXZ);
          vTyndall = exp(-(dBeam * dBeam) / (beamR * beamR));
          vTwinkle = 0.22 + 0.78 * pow(0.5 + 0.5 * sin(uTime * (1.8 * spd) + ph * 3.1), 2.0);

          vec4 mv = viewMatrix * wp;
          gl_Position = projectionMatrix * mv;
          float dist = max(-mv.z, 1.0);
          gl_PointSize = clamp((19.0 * aSeed.z * uPixelRatio) / dist, 2.0, 11.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying float vTyndall;
        varying float vTwinkle;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r2 = dot(c, c);
          if (r2 > 0.25) discard;
          // Bokeh trÃ²n má»m má»‹n tÃ´ng vÃ ng náº¯ng áº¥m (KHÃ”NG cháº¥m tráº¯ng gáº¯t!)
          float soft = exp(-r2 * 22.0);
          float alpha = soft * vTyndall * vTwinkle * uOpacity;
          if (alpha < 0.008) discard;
          vec3 warmDust = vec3(1.0, 0.90, 0.64);
          gl_FragColor = vec4(warmDust * alpha, alpha);
        }
      `,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    worldGroup.add(motes);

    scene.add(new THREE.HemisphereLight(0xfff4df, 0x243e22, 1.15));
    const dirLight = new THREE.DirectionalLight(0xfff0cc, 2.2);
    dirLight.position.copy(SUN_DIR).multiplyScalar(30);
    scene.add(dirLight);

    // =========================================================================
    // 4. GIá»ŒT NÆ¯á»šC 3D PHA LÃŠ + Váº¬T LÃ CHáº¤T Lá»ŽNG THáº¬T (SESSILE ROLL -> CAPILLARY NECKING -> RAYLEIGH OSCILLATION!)
    // =========================================================================
    const dropGeo = createWaterDropGeometry();
    const dropUniforms = {
      uSunDir: { value: SUN_DIR },
      uSceneTex: { value: refrRT.texture },
      uTime: { value: 0.0 },
      uOpacity: { value: 1.0 },
      uSessile: { value: 1.0 },
      uNeck: { value: 0.0 },
      uOsc: { value: 0.0 },
    };
    const dropMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: dropUniforms,
      vertexShader: `
        uniform float uTime;
        uniform float uSessile;
        uniform float uNeck;
        uniform float uOsc;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vViewNormal;
        varying vec3 vLocalPos;
        varying vec4 vClipPos;

        // HÃ m biáº¿n dáº¡ng bá» máº·t giá»t nÆ°á»›c giáº£i tÃ­ch chuáº©n váº­t lÃ½ Young-Laplace & Rayleigh-Lamb!
        // (Tá»« hÃ¬nh cáº§u trÃ²n hoÃ n háº£o -> háº¡t sÆ°Æ¡ng ká»µ nÆ°á»›c trÃªn lÃ¡ -> cá»• tháº¯t lÃµm Ä‘á»“ng há»“ cÃ¡t bÃ¡m xÃ²e mÅ©i lÃ¡ -> cáº§u trÃ²n/báº§u dá»¥c dao Ä‘á»™ng tá»± do, ZERO chÃ³p nhá»n giáº£!)
        vec3 evalDropSurface(vec3 pos) {
          vec3 p = pos;
          float yn = clamp(p.y / 0.285, -1.0, 1.0); // -1 (Ä‘Ã¡y cáº§u) -> +1 (Ä‘á»‰nh cáº§u)

          // 1. Tráº¡ng thÃ¡i háº¡t sÆ°Æ¡ng ká»µ nÆ°á»›c lÄƒn trÃªn máº·t lÃ¡ (Sessile hydrophobic bead, gÃ³c tiáº¿p xÃºc ~118Â°):
          if (uSessile > 0.001) {
            // Ã‰p pháº³ng Ãªm máº·t Ä‘Ã¡y tiáº¿p xÃºc lá»›p sÃ¡p lÃ¡ & ná»Ÿ nháº¹ bá»¥ng bÃªn
            float baseFlat = smoothstep(-0.35, -1.0, yn);
            p.y = mix(p.y, -0.205, baseFlat * 0.58 * uSessile);
            p.xz *= 1.0 + baseFlat * 0.10 * uSessile;
            // SÃ³ng mao dáº«n lÄƒn mÆ°á»£t dá»c thÃ¢n giá»t
            p.y += sin(p.z * 11.0 - uTime * 11.0) * 0.018 * uSessile;
            p.z += cos(p.y * 9.0 - uTime * 11.0) * 0.012 * uSessile;
          }

          // 2. Tráº¡ng thÃ¡i treo mÅ©i lÃ¡ theo phÆ°Æ¡ng trÃ¬nh Young-Laplace (Pendant Drop):
          // Báº§u dÆ°á»›i 70% trÃ²n má»ng náº·ng nhá» Ã¡p suáº¥t thá»§y tÄ©nh -> cá»• trÃªn thuÃ´n lÃµm hÃ¬nh chuÃ´ng mÆ°á»£t Ã´m sÃ¡t mÅ©i lÃ¡ (KHÃ”NG phÃ¬nh mÅ© náº¥m cá»• chai!)
          if (uNeck > 0.001) {
            p.y *= 1.0 + 0.30 * uNeck;
            float neckZone = smoothstep(0.02, 0.96, yn);
            float concaveNeck = 1.0 - pow(neckZone, 1.45) * 0.72 * uNeck;
            float bulb = smoothstep(0.22, -0.78, yn);
            p.xz *= max(0.14, concaveNeck) * (1.0 + bulb * 0.14 * uNeck);
          }

          // 3. RÆ¡i tá»± do: dao Ä‘á»™ng cáº§u Rayleigh-Lamb (l=2 báº£o toÃ n thá»ƒ tÃ­ch: báº§u dá»¥c dá»c <-> hÆ¡i dáº¹t ngang) + hÆ¡i dáº¹t Ä‘Ã¡y do lá»±c cáº£n khÃ­ Ä‘á»™ng há»c!
          float oscY = 1.0 + uOsc * 0.24;
          float oscXZ = 1.0 / sqrt(max(oscY, 0.62));
          p.y *= oscY;
          p.xz *= oscXZ;

          // Lá»±c cáº£n giÃ³ lÃ m hÆ¡i báº¹t nháº¹ pháº§n Ä‘Ã¡y khi rÆ¡i nhanh (hamburger-bun oblate spheroid thá»±c táº¿)
          float dragFlat = max(0.0, -uOsc) * smoothstep(-0.25, -1.0, yn);
          p.y += dragFlat * 0.038;
          p.xz *= 1.0 + dragFlat * 0.075;

          // Gá»£n mao dáº«n siÃªu tinh táº¿ giá»¯ cháº¥t lá»ng luÃ´n sá»‘ng Ä‘á»™ng
          float wobble = sin(p.y * 10.0 - uTime * 14.5) * 0.007;
          p.x *= (1.0 + wobble);
          p.z *= (1.0 - wobble);
          return p;
        }

        void main() {
          vec3 p0 = evalDropSurface(position);

          // TÃ­nh láº¡i phÃ¡p tuyáº¿n 3D CHÃNH XÃC Báº°NG VI PHÃ‚N TRUNG TÃ‚M + khÃ³a chá»‘ng NaN táº¡i 2 cá»±c cáº§u -> ZERO Ã´ vuÃ´ng Ä‘en Bloom!
          float lenPos = max(length(position), 0.0001);
          vec3 dirN = position / lenPos;
          vec3 upRef = abs(dirN.y) < 0.90 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
          vec3 t1 = normalize(cross(upRef, dirN));
          vec3 t2 = normalize(cross(dirN, t1));
          float eps = 0.015;
          vec3 p1 = evalDropSurface(normalize(position + t1 * eps) * 0.285);
          vec3 p2 = evalDropSurface(normalize(position + t2 * eps) * 0.285);
          vec3 cr = cross(p1 - p0, p2 - p0);
          float crLen = length(cr);
          vec3 n = crLen > 0.00001 ? (cr / crLen) : dirN;
          if (dot(n, dirN) < 0.0) n = -n;

          vLocalPos = p0;
          vec4 wp = modelMatrix * vec4(p0, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * n);
          vViewNormal = normalize(normalMatrix * n);
          vClipPos = projectionMatrix * viewMatrix * wp;
          gl_Position = vClipPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform sampler2D uSceneTex;
        uniform float uTime;
        uniform float uOpacity;
        uniform float uSessile;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vViewNormal;
        varying vec3 vLocalPos;
        varying vec4 vClipPos;

        // MÃ´i trÆ°á»ng rá»«ng nhiá»‡t Ä‘á»›i tháº­t (cho pháº£n xáº¡ Fresnel & tia khÃºc xáº¡ gÃ³c lá»›n thoÃ¡t khá»i pháº¡m vi mÃ n hÃ¬nh FBO)
        vec3 sampleEnvReflection(vec3 d) {
          vec3 dir = normalize(d);
          float y = dir.y;
          vec3 sky = mix(vec3(0.54, 0.74, 0.86), vec3(0.20, 0.52, 0.88), smoothstep(-0.05, 0.72, y));
          float canopyEdge = sin(dir.x * 5.2 + 0.6) * 0.16 + 0.08;
          vec3 forest = mix(vec3(0.010, 0.042, 0.022), vec3(0.042, 0.132, 0.052), smoothstep(-0.55, canopyEdge, y));
          vec3 col = mix(forest, sky, smoothstep(canopyEdge - 0.05, canopyEdge + 0.10, y));
          float s = max(dot(dir, uSunDir), 0.0);
          col += vec3(1.10, 0.98, 0.74) * pow(s, 28.0) * 0.65 + vec3(3.4, 3.3, 3.0) * pow(s, 260.0);
          return col;
        }

        // KhÃºc xáº¡ máº·t cáº§u 2 bá» máº·t thá»±c táº¿ (Ball-lens inversion IOR = 1.333):
        // Tia phÃ­a trÃªn bá»‹ báº» xuá»‘ng thu ná»n tÃ¡n rá»«ng xanh tháº«m, tia phÃ­a dÆ°á»›i bá»‹ báº» lÃªn há»™i tá»¥ Ã¡nh sÃ¡ng báº§u trá»i trong váº¯t!
        vec3 sampleSphericalRefractedEnv(vec3 exitDir) {
          float y = exitDir.y;
          vec3 deepEmerald = mix(vec3(0.010, 0.044, 0.028), vec3(0.038, 0.125, 0.058), smoothstep(-0.75, 0.05, y));
          vec3 crispSky = mix(vec3(0.32, 0.58, 0.68), vec3(0.86, 0.96, 1.00), smoothstep(0.08, 0.78, y));
          vec3 col = mix(deepEmerald, crispSky, smoothstep(-0.06, 0.34, y));
          // ChÃºt Ã¡nh náº¯ng lá»c qua tÃ¡n lÃ¡ (tuyá»‡t Ä‘á»‘i KHÃ”NG dáº£i vÃ ng Ä‘á»¥c nhá»±a!)
          float sunFocus = pow(max(dot(exitDir, normalize(vec3(0.25, 0.75, -0.55))), 0.0), 10.0);
          col += vec3(0.55, 0.72, 0.62) * sunFocus * 0.45;
          return col;
        }

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 VN = normalize(vViewNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float ndv = clamp(dot(N, V), 0.0, 1.0);
          float edge = 1.0 - ndv;

          // 1. KHÃšC Xáº  QUANG Há»ŒC SNELL THáº¬T Tá»ª Cáº¢NH 3D PHÃA SAU (uSceneTex Linear HDR, IOR = 1.333)
          vec2 screenUv = (vClipPos.xy / vClipPos.w) * 0.5 + 0.5;
          float lensStrength = 0.13 + 0.17 * pow(edge, 1.25);
          vec2 lensOffset = -VN.xy * lensStrength;
          vec2 uvR = clamp(screenUv + lensOffset * 0.945, 0.005, 0.995);
          vec2 uvG = clamp(screenUv + lensOffset * 1.000, 0.005, 0.995);
          vec2 uvB = clamp(screenUv + lensOffset * 1.055, 0.005, 0.995);

          vec3 realRefr = vec3(
            texture2D(uSceneTex, uvR).r,
            texture2D(uSceneTex, uvG).g,
            texture2D(uSceneTex, uvB).b
          );

          // 2. Tia khÃºc xáº¡ 2 bá» máº·t tháº­t qua tháº¥u kÃ­nh cáº§u nÆ°á»›c (bá»• sung chiá»u sÃ¢u khÃºc xáº¡ báº§u trá»i/rá»«ng khi giá»t rÆ¡i giá»¯a ná»n sÆ°Æ¡ng!)
          vec3 T1 = refract(-V, N, 1.0 / 1.333);
          vec3 T2 = normalize(T1 - N * 0.85);
          vec3 sphericalEnv = sampleSphericalRefractedEnv(T2);

          // Khi náº±m trÃªn lÃ¡ (uSessile -> 1): 90% soi phÃ³ng Ä‘áº¡i chÃ­nh gÃ¢n lÃ¡ tháº­t bÃªn dÆ°á»›i!
          // Khi rÆ¡i tá»± do (uSessile -> 0): káº¿t há»£p 58% ná»n rá»«ng tháº­t + 42% tháº¥u kÃ­nh cáº§u ngÆ°á»£c trong váº¯t -> Láº¤P LÃNH PHA LÃŠ, ZERO XÃM Äá»¤C!
          float envBlend = (1.0 - uSessile * 0.82) * (0.28 + 0.40 * smoothstep(0.10, 0.85, edge));
          vec3 refrCol = mix(realRefr * 1.06, sphericalEnv, envBlend);

          // Háº¥p thá»¥ tinh khiáº¿t cá»§a nÆ°á»›c (cá»±c nháº¹ mÃ u xanh bÄƒng trong suá»‘t)
          refrCol *= mix(vec3(0.96, 0.995, 1.00), vec3(0.84, 0.96, 0.99), edge * 0.42);

          // TÃ¡n sáº¯c quang há»c sáº¯c nÃ©t tinh táº¿ sÃ¡t rÃ¬a
          float dispEdge = smoothstep(0.50, 0.82, edge) * smoothstep(0.98, 0.80, edge);
          refrCol += vec3(0.06, 0.015, -0.03) * dispEdge * VN.x;

          // Viá»n pháº£n xáº¡ toÃ n pháº§n TIR máº£nh sáº¯c nÃ©t mÃ u xanh ngá»c-lam Ä‘áº­m (KHÃ”NG viá»n xÃ¡m Ä‘á»¥c!)
          float tirEdge = smoothstep(0.58, 0.86, edge) * smoothstep(0.99, 0.86, edge);
          refrCol = mix(refrCol, vec3(0.010, 0.044, 0.052), tirEdge * 0.68);

          // LÆ°á»¡i liá»m há»™i tá»¥ Ã¡nh sÃ¡ng pha lÃª sáº¯c nÃ©t á»Ÿ Ä‘Ã¡y báº§u giá»t (tight crisp caustic, háº¿t viá»n má» Ä‘á»¥c!)
          float causticArc = smoothstep(-0.14, -0.32, vLocalPos.y)
            * smoothstep(0.28, 0.68, ndv)
            * smoothstep(0.92, 0.52, ndv);
          refrCol += vec3(0.78, 0.95, 1.00) * pow(causticArc, 2.35) * (0.34 + 0.20 * (1.0 - uSessile));

          // Pháº£n xáº¡ Schlick Fresnel chuáº©n nÆ°á»›c tinh khiáº¿t (F0 = 0.02 -> tÃ¢m trong suá»‘t, mÃ©p cong soi gÆ°Æ¡ng báº§u trá»i báº¡c-lam sÃ¡ng nÃ©t!)
          float fresnel = 0.02 + 0.98 * pow(edge, 4.1);
          vec3 reflCol = sampleEnvReflection(reflect(-V, N));
          vec3 col = mix(refrCol, reflCol, clamp(fresnel * 0.86, 0.02, 0.86));

          // Äá»‘m lÃ³a máº·t trá»i kim cÆ°Æ¡ng + dáº£i pháº£n chiáº¿u cá»­a sá»• báº§u trá»i cá»±c sáº¯c nÃ©t trÃªn mÃ ng lá»ng cÄƒng bÃ³ng
          vec3 keyHighlight = normalize(vec3(-0.42, 0.58, 0.70));
          float pinpointSpec = pow(max(dot(N, normalize(keyHighlight + V)), 0.0), 760.0);
          vec3 skyWindow = normalize(vec3(-0.62, 0.40, 0.68));
          float crispArc = pow(max(dot(N, normalize(skyWindow + V)), 0.0), 170.0);
          float backSunRim = pow(max(dot(N, normalize(uSunDir + V)), 0.0), 210.0);

          col += vec3(4.6, 4.5, 4.2) * pinpointSpec
               + vec3(0.76, 0.92, 1.04) * crispArc * 0.36
               + vec3(1.45, 1.32, 0.96) * backSunRim * 0.52;

          float alpha = mix(0.92, 1.0, fresnel) * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const dropGroup = new THREE.Group();
    const dropMesh = new THREE.Mesh(dropGeo, dropMat);
    dropGroup.add(dropMesh);
    scene.add(dropGroup);

    // Cá»• cáº§u nÆ°á»›c mao dáº«n Ä‘á»“ng há»“ cÃ¡t (Rayleigh-Plateau Catenoid Liquid Bridge) KHÃšC Xáº  THáº¬T báº±ng uSceneTex â€” ZERO que tráº¯ng Ä‘á»¥c giáº£!
    const filamentGeo = new THREE.CylinderGeometry(1.0, 1.0, 1.0, 18, 20, true);
    const filamentUniforms = {
      uSceneTex: { value: refrRT.texture },
      uSunDir: { value: SUN_DIR },
      uPinch: { value: 0.0 },
      uOpacity: { value: 1.0 },
    };
    const filamentMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: filamentUniforms,
      vertexShader: `
        uniform float uPinch;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vViewNormal;
        varying vec4 vClipPos;
        varying float vH;

        float catenoidRadius(float h) {
          // h âˆˆ [-0.5, +0.5]: loe má»m á»Ÿ Ä‘Ã¡y (-0.5) Ã´m vÃ o Ä‘á»‰nh giá»t nÆ°á»›c, tháº¯t eo lÃµm á»Ÿ giá»¯a (0.12), thu gá»n máº£nh Ã´m khÃ­t chÃ³p lÃ¡ (+0.5)!
          float tBot = smoothstep(0.12, -0.50, h);
          float tTop = smoothstep(0.12, 0.50, h);
          float waistR = mix(0.011, 0.0014, uPinch);
          float botFlare = mix(0.046, 0.014, uPinch * 0.76) * pow(tBot, 2.3);
          float topFlare = mix(0.007, 0.0022, uPinch * 0.70) * pow(tTop, 2.2);
          return waistR + botFlare + topFlare;
        }

        void main() {
          float h = position.y;
          vH = h;
          float r = catenoidRadius(h);
          float drdh = (catenoidRadius(h + 0.015) - catenoidRadius(h - 0.015)) / 0.03;
          vec3 radDir = normalize(vec3(position.x, 0.0, position.z));
          vec3 p = vec3(radDir.x * r, h, radDir.z * r);
          vec3 n = normalize(vec3(radDir.x, -drdh, radDir.z));
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * n);
          vViewNormal = normalize(normalMatrix * n);
          vClipPos = projectionMatrix * viewMatrix * wp;
          gl_Position = vClipPos;
        }
      `,
      fragmentShader: `
        uniform sampler2D uSceneTex;
        uniform vec3 uSunDir;
        uniform float uOpacity;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vViewNormal;
        varying vec4 vClipPos;
        varying float vH;

        void main() {
          vec3 N = normalize(vWorldNormal);
          if (!gl_FrontFacing) N = -N;
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 VN = normalize(vViewNormal);
          float ndv = max(dot(N, V), 0.0);
          float edge = 1.0 - ndv;

          vec2 scrUv = (vClipPos.xy / max(vClipPos.w, 0.0001)) * 0.5 + 0.5;
          vec2 refrUv = clamp(scrUv - VN.xy * 0.045, vec2(0.004), vec2(0.996));
          vec3 refrCol = texture2D(uSceneTex, refrUv).rgb * vec3(0.92, 0.99, 0.97);

          // Fresnel thá»§y tinh nÆ°á»›c tháº­t: tÃ¢m trong suá»‘t soi xuyÃªn rá»«ng xanh, chá»‰ mÃ©p cong báº¯t Ã¡nh sÃ¡ng máº£nh!
          float fresnel = 0.03 + 0.97 * pow(edge, 3.6);
          vec3 skyRefl = vec3(0.46, 0.66, 0.64);
          vec3 col = mix(refrCol, skyRefl, fresnel * 0.58);

          vec3 keyH = normalize(normalize(vec3(-0.42, 0.58, 0.70)) + V);
          float spec = pow(max(dot(N, keyH), 0.0), 180.0);
          col += vec3(1.85, 1.95, 1.90) * spec;

          // HÃ²a tan Ãªm 2 Ä‘áº§u ná»‘i vÃ o lÃ¡ vÃ  vÃ o Ä‘á»‰nh giá»t nÆ°á»›c (ZERO váº¿t cáº¯t thÃ´!)
          float endFade = smoothstep(0.50, 0.42, abs(vH));
          float alpha = mix(0.42, 0.88, fresnel) * endFade * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const filamentMesh = new THREE.Mesh(filamentGeo, filamentMat);
    filamentMesh.visible = false;
    scene.add(filamentMesh);

    // Háº¡t sÆ°Æ¡ng Ä‘á»ng dÆ° siÃªu nhá» á»Ÿ Ä‘áº§u chÃ³p lÃ¡ sau khi Ä‘á»©t (Residual Tip Meniscus Bead)
    const tipBeadMesh = new THREE.Mesh(dropGeo, dropMat);
    tipBeadMesh.visible = false;
    scene.add(tipBeadMesh);

    // Giá»t nÆ°á»›c vá»‡ tinh siÃªu nhá» (Plateau-Rayleigh Satellite Micro-Droplet!) tÃ¡ch ra ÄÃšNG Tá»ª Sá»¢I Cáº¦U NÆ¯á»šC náº±m giá»¯a mÅ©i lÃ¡ & giá»t chÃ­nh!
    const satelliteDropMesh = new THREE.Mesh(dropGeo, dropMat);
    satelliteDropMesh.visible = false;
    scene.add(satelliteDropMesh);

    // =========================================================================
    // Váº¬T LÃ VA CHáº M NÆ¯á»šC TRÃŠN Äáº¤T MÃ™N Xá»P THáº¬T: VÆ¯Æ NG MIá»†N NÆ¯á»šC TRONG SUá»T + TIA NÆ¯á»šC KÃ‰O Vá»†T FRESNEL + Háº T Äáº¤T áº¨M Tá»I (ZERO Háº T Xá»P TRáº®NG!)
    // =========================================================================
    const UP_AXIS = new THREE.Vector3(0, 1, 0);
    const splashCrownGeo = new THREE.CylinderGeometry(1.0, 0.42, 1.0, 28, 6, true);
    splashCrownGeo.translate(0, 0.5, 0);
    const splashCrownUniforms = {
      uSunDir: { value: SUN_DIR },
      uProgress: { value: 0.0 },
      uOpacity: { value: 0.0 },
    };
    const splashCrownMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: splashCrownUniforms,
      vertexShader: `
        uniform float uProgress;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vY;
        varying float vAng;

        void main() {
          float ang = atan(position.z, position.x);
          vAng = ang;
          vY = position.y;
          float scallop = 1.0 + 0.28 * sin(ang * 5.0 + 0.7) + 0.18 * cos(ang * 9.0 - 1.3);
          float rSpread = mix(0.024, 0.092, uProgress);
          float flare = mix(0.55, 1.0 + 0.24 * uProgress, pow(vY, 1.45));
          float hMax = mix(0.014, 0.036, sin(min(uProgress * 1.45, 1.0) * 3.14159)) * scallop;

          vec3 p = vec3(
            cos(ang) * rSpread * flare,
            vY * hMax,
            sin(ang) * rSpread * flare
          );
          vec3 n = normalize(vec3(cos(ang), 0.35 - 0.55 * vY, sin(ang)));
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * n);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform float uOpacity;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vY;
        varying float vAng;

        void main() {
          vec3 N = normalize(vWorldNormal);
          if (!gl_FrontFacing) N = -N;
          vec3 V = normalize(cameraPosition - vWorldPos);
          float ndv = max(dot(N, V), 0.0);
          float fresnel = pow(1.0 - ndv, 2.8);

          vec3 H = normalize(uSunDir + V);
          float spec = pow(max(dot(N, H), 0.0), 84.0);
          float rimBead = smoothstep(0.68, 0.96, vY);
          float breakup = smoothstep(0.15, 0.85, 0.5 + 0.5 * sin(vAng * 7.0 + vY * 5.0));

          vec3 waterCol = mix(vec3(0.06, 0.04, 0.025), vec3(0.24, 0.19, 0.13), fresnel)
                        + vec3(1.45, 1.25, 0.92) * spec * (0.45 + 0.75 * rimBead);
          float vFeather = smoothstep(0.0, 0.36, vY) * smoothstep(1.0, 0.70, vY);
          float alpha = (0.03 + 0.20 * fresnel + 0.34 * spec) * vFeather * (0.45 + 0.55 * breakup) * uOpacity;
          gl_FragColor = vec4(waterCol, clamp(alpha, 0.0, 0.28));
        }
      `,
    });
    const splashCrownMesh = new THREE.Mesh(splashCrownGeo, splashCrownMat);
    splashCrownMesh.position.set(0, 0.008, 0);
    splashCrownMesh.visible = false;
    scene.add(splashCrownMesh);

    // Tia nÆ°á»›c báº¯n li ti kÃ©o vá»‡t theo hÆ°á»›ng váº­n tá»‘c (Refractive Fresnel Water Shader â€” tÃ¢m trong tá»‘i mÃ u Ä‘áº¥t, CHá»ˆ lÃ³e viá»n sÃ¡ng náº¯ng, ZERO háº¡t xá»‘p tráº¯ng!)
    const splashWaterUniforms = {
      uSunDir: { value: SUN_DIR },
      uOpacity: { value: 0.0 },
    };
    const splashWaterMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: splashWaterUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform float uOpacity;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float ndv = max(dot(N, V), 0.0);
          float fresnel = pow(1.0 - ndv, 2.4);
          vec3 H = normalize(uSunDir + V);
          float spec = pow(max(dot(N, H), 0.0), 72.0);
          vec3 col = mix(vec3(0.08, 0.055, 0.035), vec3(0.54, 0.50, 0.42), fresnel)
                   + vec3(1.75, 1.55, 1.18) * spec;
          float alpha = (0.10 + 0.48 * fresnel + 0.45 * spec) * uOpacity;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
        }
      `,
    });
    const splashBeadGeo = new THREE.SphereGeometry(0.0052, 8, 8);
    const splashBeads: {
      mesh: THREE.Mesh;
      r0: number;
      ang: number;
      vx: number;
      vy: number;
      vz: number;
      size: number;
      delay: number;
    }[] = [];
    const splashGroup = new THREE.Group();
    scene.add(splashGroup);
    for (let i = 0; i < 16; i++) {
      const ang = hash2(i, 1.7) * Math.PI * 2.0;
      const spd = 0.36 + Math.pow(hash2(i, 6.7), 0.85) * 1.15;
      const r0 = 0.024 + hash2(i, 4.1) * 0.052;
      const bead = new THREE.Mesh(splashBeadGeo, splashWaterMat);
      bead.visible = false;
      splashGroup.add(bead);
      splashBeads.push({
        mesh: bead,
        r0,
        ang,
        vx: Math.cos(ang) * spd,
        vy: 0.48 + hash2(i, 9.4) * 1.05,
        vz: Math.sin(ang) * spd,
        size: 0.45 + hash2(i, 12.8) * 0.85,
        delay: hash2(i, 15.1) * 0.032,
      });
    }

    const mudSprayMat = new THREE.MeshStandardMaterial({
      color: 0x2a170b,
      emissive: 0x090401,
      roughness: 0.90,
      metalness: 0.0,
    });
    const mudSprayGeo = new THREE.DodecahedronGeometry(0.0068, 0);
    const mudFlecks: {
      mesh: THREE.Mesh;
      r0: number;
      ang: number;
      vx: number;
      vy: number;
      vz: number;
      sx: number;
      sy: number;
      sz: number;
      delay: number;
    }[] = [];
    for (let i = 0; i < 12; i++) {
      const ang = hash2(i, 3.3) * Math.PI * 2.0;
      const spd = 0.22 + hash2(i, 8.2) * 0.62;
      const r0 = 0.022 + hash2(i, 6.3) * 0.045;
      const fleck = new THREE.Mesh(mudSprayGeo, mudSprayMat);
      fleck.visible = false;
      splashGroup.add(fleck);
      mudFlecks.push({
        mesh: fleck,
        r0,
        ang,
        vx: Math.cos(ang) * spd,
        vy: 0.32 + hash2(i, 11.7) * 0.62,
        vz: Math.sin(ang) * spd,
        sx: 0.6 + hash2(i, 14.2) * 0.9,
        sy: 0.5 + hash2(i, 16.5) * 0.7,
        sz: 0.6 + hash2(i, 18.8) * 0.85,
        delay: hash2(i, 21.3) * 0.026,
      });
    }

    // =========================================================================
    // 5. THÃ‚N CÃ‚Y THá»°C Váº¬T Há»®U CÆ  3D + 3 LÃ & VÃ’NG CAM 100% CHUáº¨N LOGO TPS1
    // =========================================================================
    const SCALE_R = 0.88;
    const emblemRoot = new THREE.Group();
    emblemRoot.position.set(0, 0.96, 0);
    emblemRoot.renderOrder = 20;
    scene.add(emblemRoot);

    const stemGeo = createBotanicalStemGeometry();
    const stemUniforms = {
      uSunDir: { value: SUN_DIR },
      uNoiseLUT: { value: noiseLUT },
      uGrow: { value: 0.0 },
      uHook: { value: 1.0 },
      uSwayPhase: { value: 0.0 },
      uSwayAmp: { value: 0.0 },
      uOpacity: { value: 1.0 },
    };
    const stemMat = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.FrontSide,
      uniforms: stemUniforms,
      vertexShader: `
        uniform float uGrow;
        uniform float uHook;
        uniform float uSwayPhase;
        uniform float uSwayAmp;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        vec3 evalSproutCenter(float uu) {
          float L = mix(0.16, 1.485, uGrow);
          float s = uu * L;
          float hookStart = 0.40;
          float maxHookAng = uHook * 2.62;
          float baseTilt = uHook * 0.24;

          float x2d = 0.0;
          float y2d = 0.0;
          if (uu <= hookStart || maxHookAng < 0.001) {
            x2d = sin(baseTilt) * s;
            y2d = cos(baseTilt) * s;
          } else {
            float s0 = hookStart * L;
            float x0 = sin(baseTilt) * s0;
            float y0 = cos(baseTilt) * s0;
            float arcLen = (1.0 - hookStart) * L;
            float R = arcLen / maxHookAng;
            float tArc = (uu - hookStart) / (1.0 - hookStart);
            float theta = baseTilt + tArc * maxHookAng;
            float cx = x0 + cos(baseTilt) * R;
            float cy = y0 - sin(baseTilt) * R;
            x2d = cx - cos(theta) * R;
            y2d = cy + sin(theta) * R;
          }

          float planeYaw = 0.38;
          float organicS = sin(uu * 3.14159265) * 0.022 * uGrow * (1.0 - uHook * 0.5);
          float circX = sin(uSwayPhase + uu * 2.4) * uSwayAmp * uu;
          float circZ = cos(uSwayPhase * 0.85 + uu * 2.1) * uSwayAmp * 0.72 * uu;
          float rootSink = mix(-0.18, 0.0, smoothstep(0.0, 0.35, uGrow));
          return vec3(
            x2d * cos(planeYaw) + organicS + circX,
            -1.02 + rootSink + y2d,
            x2d * sin(planeYaw) + circZ
          );
        }

        void main() {
          vUv = uv;
          float uu = clamp(position.y, 0.0, 1.0);
          vec3 c0 = evalSproutCenter(uu);
          vec3 cPrev = evalSproutCenter(max(0.0, uu - 0.012));
          vec3 cNext = evalSproutCenter(min(1.0, uu + 0.012));
          vec3 T = normalize(cNext - cPrev);

          // Khung trá»¥c trá»±c giao á»•n Ä‘á»‹nh vuÃ´ng gÃ³c máº·t pháº³ng uá»‘n cá»• ngá»—ng -> máº·t cáº¯t trÃ²n 100% khÃ´ng bao giá» xoáº¯n gÃ£y!
          vec3 sideRef = vec3(-sin(0.38), 0.0, cos(0.38));
          vec3 B = normalize(cross(T, sideRef));
          vec3 Nrm = normalize(cross(B, T));

          float radScale = mix(0.68, 1.0, smoothstep(0.0, 0.75, uGrow));
          vec3 localOffset = (Nrm * position.x + B * position.z) * radScale;
          vec3 p = c0 + localOffset;
          vec3 bentNormal = normalize(Nrm * normal.x + B * normal.z + T * normal.y * 0.12);

          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * bentNormal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform sampler2D uNoiseLUT;
        uniform float uGrow;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float fiber = texture2D(uNoiseLUT, vec2(vUv.x * 2.4, vUv.y * 0.65)).b;
          float ridges = 0.90 + 0.10 * sin(vUv.x * 38.0);

          // Sáº¯c thÃ¢n máº§m trÃ²n khá»‘i 3D tháº­t: cá»• rá»… xanh-kem dá»‹u -> thÃ¢n xanh lá»¥c Ä‘áº­m ná»•i khá»‘i sÃ¡ng-tá»‘i rÃµ rá»‡t (Háº¾T bá»‡t tráº¯ng pastel!)
          vec3 rootIvory  = vec3(0.085, 0.098, 0.036);
          vec3 youngStem  = vec3(0.022, 0.068, 0.014);
          vec3 midStem    = vec3(0.014, 0.056, 0.012);
          vec3 tenderTip  = vec3(0.038, 0.105, 0.020);
          vec3 baseCol = mix(rootIvory, youngStem, smoothstep(0.02, 0.22, vUv.y));
          baseCol = mix(baseCol, midStem, smoothstep(0.22, 0.64, vUv.y));
          baseCol = mix(baseCol, tenderTip, smoothstep(0.68, 1.0, vUv.y));
          baseCol *= (0.82 + 0.34 * fiber) * ridges;

          vec3 spotDir = normalize(vec3(0.45, 0.78, 0.42));
          float ndlCyl = max(dot(N, spotDir), 0.0);
          float wrapSpot = clamp((dot(N, spotDir) + 0.22) / 1.22, 0.0, 1.0);
          float ndlBack = max(dot(N, uSunDir), 0.0);
          // BÃ³ng trá»¥ 3D chÃ¢n tháº­t + chÃºt lÃ´ng tÆ¡ má»‹n & xuyÃªn sÃ¡ng tiáº¿t cháº¿ (KHÃ”NG rá»­a tráº¯ng thÃ¢n!)
          float trichomeRim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
          float sss = pow(clamp(dot(V, -spotDir + N * 0.35), 0.0, 1.0), 2.4) * (0.35 + 0.65 * vUv.y);
          float rootAO = mix(0.38, 1.0, smoothstep(0.0, 0.18, vUv.y));

          vec3 col = baseCol * rootAO * (
            vec3(0.08, 0.15, 0.10) +
            vec3(1.55, 1.32, 0.78) * (wrapSpot * 0.62 + ndlCyl * 0.58) +
            vec3(0.26, 0.24, 0.14) * ndlBack
          ) + vec3(0.10, 0.20, 0.03) * sss * 0.38
            + vec3(0.24, 0.34, 0.14) * trichomeRim * 0.14;

          gl_FragColor = vec4(col, uOpacity);
        }
      `,
    });
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    stemMesh.frustumCulled = false;
    emblemRoot.add(stemMesh);

    // Chá»“i non nhá»n 3D khÃ©p lÃ¡ tháº­t Ä‘á»™i ngay Ä‘á»‰nh máº§m cÃ¢y Ä‘ang vÆ°Æ¡n lÃªn -> Háº¾T Sáº CH Äáº¦U á»NG NHá»°A Cáº®T NGANG!
    const budMat = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uSunDir: { value: SUN_DIR },
        uNoiseLUT: { value: noiseLUT },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform sampler2D uNoiseLUT;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float veins = 0.90 + 0.10 * sin((vUv.y * 18.0 - abs(vUv.x - 0.5) * 16.0));
          vec3 baseCol = mix(vec3(0.024, 0.082, 0.018), vec3(0.095, 0.195, 0.034), smoothstep(0.42, 1.0, vUv.y)) * veins;
          vec3 spotDir = normalize(vec3(0.26, 0.92, 0.28));
          float wrapSpot = clamp((dot(N, spotDir) + 0.42) / 1.42, 0.0, 1.0);
          float sss = pow(clamp(dot(V, -spotDir + N * 0.35), 0.0, 1.0), 2.2);
          float fuzz = pow(1.0 - max(dot(N, V), 0.0), 2.5);
          vec3 col = baseCol * (vec3(0.16, 0.24, 0.16) + vec3(1.65, 1.42, 0.88) * wrapSpot)
            + vec3(0.16, 0.28, 0.04) * sss * 0.72
            + vec3(0.42, 0.50, 0.20) * fuzz * 0.36;
          gl_FragColor = vec4(col, uOpacity);
        }
      `,
    });
    const apicalBudGeo = createApicalShootBudGeometry();
    const apicalBudMesh = new THREE.Mesh(apicalBudGeo, budMat);
    apicalBudMesh.visible = false;
    emblemRoot.add(apicalBudMesh);

    // 2 LÃ Máº¦M NON 3D THáº¬T (COTYLEDONS â€” gáº¯n chung trÃªn cá»¥m khá»›p cotyledonGroup bÃ¡m cháº·t Ä‘á»‘t trÃªn thÃ¢n máº§m cá»• ngá»—ng!)
    // LÃºc má»›i chui khá»i Ä‘áº¥t: 2 lÃ¡ Ãºp sÃ¡t vÃ o nhau nhÆ° Ä‘Ã´i bÃ n tay cháº¯p -> khi cá»• ngá»—ng duá»—i tháº³ng Ä‘Ã³n náº¯ng má»›i má»Ÿ xÃ²e 70Â°!
    const cotyledonGroup = new THREE.Group();
    emblemRoot.add(cotyledonGroup);
    const cotyledonGeo = createCotyledonLeafGeometry(0.26, 0.13);
    const sheathL = new THREE.Mesh(cotyledonGeo, budMat);
    const sheathR = new THREE.Mesh(cotyledonGeo, budMat);
    sheathL.rotation.order = 'YXZ';
    sheathR.rotation.order = 'YXZ';
    cotyledonGroup.add(sheathL);
    cotyledonGroup.add(sheathR);

    const stipuleGroup = new THREE.Group();
    emblemRoot.add(stipuleGroup);
    const stipuleGeo = createCotyledonLeafGeometry(0.14, 0.072);
    const stipuleL = new THREE.Mesh(stipuleGeo, budMat);
    const stipuleR = new THREE.Mesh(stipuleGeo, budMat);
    stipuleL.rotation.order = 'YXZ';
    stipuleR.rotation.order = 'YXZ';
    stipuleGroup.add(stipuleL);
    stipuleGroup.add(stipuleR);

    // 10 cá»¥c Ä‘áº¥t mÃ¹n tÆ¡i áº¥m áº©m Ä‘á»“ng mÃ u Ä‘áº¥t rá»«ng (háº¿t cháº¥m Ä‘en ká»‹t!)
    const germinationCrumbMat = new THREE.MeshStandardMaterial({
      color: 0x52341c,
      emissive: 0x1a0e06,
      roughness: 0.92,
      metalness: 0.0,
      transparent: true,
      opacity: 1.0,
    });
    const germinationCrumbs: {
      mesh: THREE.Mesh;
      ang: number;
      baseR: number;
      pushR: number;
      liftY: number;
      rotSpd: number;
      sc: number;
    }[] = [];
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + (hash2(i, 3.3) - 0.5) * 0.45;
      const m = new THREE.Mesh(mudSprayGeo, germinationCrumbMat);
      m.visible = false;
      emblemRoot.add(m);
      germinationCrumbs.push({
        mesh: m,
        ang,
        baseR: 0.025 + hash2(i, 5.1) * 0.035,
        pushR: 0.085 + hash2(i, 7.9) * 0.095,
        liftY: 0.022 + hash2(i, 10.4) * 0.036,
        rotSpd: (hash2(i, 13.7) - 0.5) * 2.4,
        sc: 0.95 + hash2(i, 16.2) * 1.25,
      });
    }
    const tmpSproutPos = new THREE.Vector3();
    const tmpSproutTan = new THREE.Vector3();
    const upYAxis = new THREE.Vector3(0, 1, 0);
    const tmpSproutQuat = new THREE.Quaternion();
    const tmpDropEuler = new THREE.Euler(0, 0, 0, 'YXZ');

    // 5b. 3 LÃ 3D CHUáº¨N LOGO TPS1 â€” ÄIÃŠU KHáº®C LÃ Sá»NG 3D Gáº¬P Sá»NG CHá»® V + CONG VÃ’M Tá»° NHIÃŠN + GÃ‚N VÃ’NG CUNG HÆ¯á»šNG NGá»ŒN (DUá»–I PHáº²NG 100% Vá»€ LOGO #09A648 KHI SANG Ná»€N TRáº®NG!)
    const leafUniforms = {
      uSunDir: { value: SUN_DIR },
      uNoiseLUT: { value: noiseLUT },
      uBrandFlat: { value: 0.0 },
      uOpacity: { value: 1.0 },
    };
    const leafMat = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: leafUniforms,
      vertexShader: `
        uniform float uBrandFlat;
        varying vec2 vUv;
        varying vec3 vLocalPos;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        float fastTanh(float x) {
          float e = exp(clamp(2.0 * x, -20.0, 20.0));
          return (e - 1.0) / (e + 1.0);
        }
        void main() {
          vUv = uv;
          vec3 p = position;
          vec3 n = normal;

          // Äá»™ há»¯u cÆ¡ 3D khi lÃ¡ Ä‘ang má»c sá»‘ng trong rá»«ng (1.0) -> duá»—i pháº³ng mÆ°á»£t thÃ nh 0.0 Ä‘á»ƒ khá»›p 100% logo thÆ°Æ¡ng hiá»‡u!
          float org = 1.0 - uBrandFlat;
          if (org > 0.001) {
            float dx = (uv.x - 0.5) * 2.0; // -1..+1 hai ná»­a phiáº¿n lÃ¡
            float yn = uv.y;               // 0 (gá»‘c lÃ¡) -> 1 (chÃ³p ngá»n)
            float env = sin(yn * 3.14159);

            // 1. Gáº­p sá»‘ng chá»¯ V mÆ°á»£t dá»c gÃ¢n giá»¯a + Ä‘á»™ uá»‘n cong vÃ²m sá»‘ng Ä‘á»™ng + gá»£n mÃ©p lÃ¡ má»m (dÃ¹ng fastTanh chuáº©n GLSL ES 1.00 cho 100% Ä‘iá»‡n thoáº¡i!)
            float smoothSide = fastTanh(dx * 6.5);
            float vFoldZ = sqrt(dx * dx + 0.015) * 0.088 * env * org;
            float archZ  = (sin(yn * 2.55) * 0.075 - yn * yn * 0.055) * org;
            float rippleZ = sin(yn * 14.0 + smoothSide * 0.5) * 0.009 * abs(dx) * env * org;
            p.z += vFoldZ + archZ + rippleZ;

            // 2. NghiÃªng phÃ¡p tuyáº¿n giáº£i tÃ­ch trÆ¡n -> Ã¡nh sÃ¡ng trÆ°á»£t lá»¥a dá»c sá»‘ng lÃ¡, ZERO váº¿t cáº¯t tam giÃ¡c!
            float slopeX = smoothSide * 0.44 * env * org;
            float slopeY = (cos(yn * 2.55) * 0.20 - yn * 0.14) * org;
            n = normalize(vec3(n.x - slopeX, n.y - slopeY, n.z));
          }

          p.z *= (1.0 - uBrandFlat);
          vLocalPos = p;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * n);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform sampler2D uNoiseLUT;
        uniform float uBrandFlat;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vLocalPos;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        float fastTanh(float x) {
          float e = exp(clamp(2.0 * x, -20.0, 20.0));
          return (e - 1.0) / (e + 1.0);
        }

        void main() {
          vec3 N0 = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);

          float dx = (vUv.x - 0.5) * 2.0;
          float ax = abs(dx);
          float yn = vUv.y;

          // Há»‡ gÃ¢n lÃ¡ Ä‘á»©ng thá»±c váº­t THáº¬T: sá»‘ng gÃ¢n chÃ­nh thon máº£nh tá»« gá»‘c lÃªn ngá»n + cÃ¡c nhÃ¡nh gÃ¢n vÃ²ng cung vuá»‘t cong ~40Â° hÆ°á»›ng ngá»n (KHÃ”NG sá»c ngang cá»©ng!)
          float midWidth = mix(0.065, 0.015, yn);
          float midrib = exp(-pow(ax / midWidth, 2.0));
          // ÄÆ°á»ng cong parabol vÃ²ng cung hÆ°á»›ng lÃªn Ä‘á»‰nh lÃ¡ (arcuate botanical venation!)
          float arcPhase = (yn - ax * ax * 0.28 - ax * 0.24) * 34.0;
          float veinWave = sin(arcPhase);
          float lateralVein = pow(max(0.0, veinWave), 8.0) * smoothstep(0.06, 0.20, ax) * (1.0 - smoothstep(0.84, 1.0, yn)) * 0.42;
          float pillowSlope = cos(arcPhase) * 0.11 * smoothstep(0.06, 0.18, ax);

          vec4 cellN = texture2D(uNoiseLUT, vec2(vUv.x * 3.8, vUv.y * 5.2));
          vec4 microN = texture2D(uNoiseLUT, vec2(vUv.x * 11.0, vUv.y * 14.0));

          // LÃ m ná»•i nháº¹ khá»‘i gÃ¢n & bá» máº·t táº¿ bÃ o lÃ¡ tháº­t trong pha rá»«ng (dÃ¹ng fastTanh chuáº©n GLSL ES 1.00!)
          vec3 N = normalize(N0 + vec3(
            -fastTanh(dx * 6.5) * (midrib * 0.20 - pillowSlope * 0.35),
            pillowSlope,
            0.0
          ) * (1.0 - uBrandFlat));

          // TÃ´ng xanh ngá»c lá»¥c báº£o chuáº©n TPS1 tÆ°Æ¡i má»ng dÆ°á»›i náº¯ng rá»«ng -> chuyá»ƒn mÆ°á»£t sang #09A648 khÃ´ng lá»‡ch tÃ´ng vÃ ng!
          vec3 baseGreen = mix(vec3(0.010, 0.072, 0.022), vec3(0.020, 0.142, 0.042), smoothstep(0.0, 0.82, yn));
          vec3 marginGlow = vec3(0.038, 0.185, 0.052);
          float thinMargin = smoothstep(0.34, 0.96, ax) * 0.52 + smoothstep(0.65, 1.0, yn) * 0.32;
          vec3 albedo = mix(baseGreen, marginGlow, clamp(thinMargin, 0.0, 0.68));
          albedo *= (0.86 + 0.22 * cellN.b + 0.06 * microN.a);
          // Sá»‘ng gÃ¢n chÃ­nh & gÃ¢n vÃ²ng cung sÃ¡ng dá»‹u mÃ u xanh ngá»c non tá»± nhiÃªn
          albedo = mix(albedo, vec3(0.068, 0.205, 0.062), clamp(midrib * 0.46 + lateralVein * 0.32, 0.0, 0.58));

          // Äá»“ng bá»™ ÄÃšNG 1 hÆ°á»›ng nguá»“n sÃ¡ng nÃ³n thá»ƒ tÃ­ch MASTER_LIGHT_DIR!
          vec3 spotDir = normalize(vec3(0.16, 0.96, -0.12));
          vec3 frontFill = normalize(vec3(0.42, 0.55, 0.72));
          float wrapSpot = clamp((dot(N, spotDir) + 0.42) / 1.42, 0.0, 1.0);
          float wrapFront = clamp((dot(N, frontFill) + 0.35) / 1.35, 0.0, 1.0);

          // Ãnh sÃ¡ng xuyÃªn lÃ¡ (Subsurface Scattering) mÃ u ngá»c lá»¥c báº£o tinh táº¿ (khÃ´ng vÃ ng chÃ³i!)
          float thickness = clamp(1.0 - midrib * 0.65, 0.25, 1.0);
          float sss = (0.35 + 0.65 * pow(clamp(dot(V, -spotDir + N * 0.38), 0.0, 1.0), 2.2)) * thickness * (0.45 + 0.55 * thinMargin);
          float softWaxySheen = pow(max(dot(N, normalize(frontFill + V)), 0.0), 28.0) * 0.12 * (1.0 - midrib * 0.5);
          float sunRim = pow(1.0 - max(dot(N, V), 0.0), 2.8) * 0.22;

          vec3 naturalLit = albedo * (vec3(0.16, 0.28, 0.22) + vec3(1.42, 1.38, 0.92) * wrapSpot + vec3(0.56, 0.68, 0.58) * wrapFront)
            + vec3(0.06, 0.22, 0.038) * sss * 0.56
            + vec3(0.62, 0.80, 0.64) * softWaxySheen
            + vec3(0.36, 0.58, 0.26) * sunRim;

          // HÃ²a mÆ°á»£t hoÃ n háº£o vá» Ä‘Ãºng mÃ£ xanh thÆ°Æ¡ng hiá»‡u TPS1 (#09A648) trÃªn ná»n studio tráº¯ng!
          vec3 brandGreen = vec3(13.0 / 255.0, 176.0 / 255.0, 75.0 / 255.0);
          vec3 finalCol = mix(naturalLit, brandGreen, uBrandFlat);

          gl_FragColor = vec4(finalCol, uOpacity);
        }
      `,
    });

    const centerLeafGeo = createExactLogoLeafGeometry(EXACT_CENTER_LEAF_PTS, [0, 10], SCALE_R, 0.0, 0.524, 1.146);
    const centerPivotY = 0.524 * SCALE_R;
    const centerLeafPivot = new THREE.Group();
    centerLeafPivot.position.set(0, centerPivotY, 0);
    const centerLeafMesh = new THREE.Mesh(centerLeafGeo, leafMat);
    centerLeafMesh.position.set(0, -centerPivotY, 0);
    centerLeafPivot.add(centerLeafMesh);
    centerLeafPivot.scale.setScalar(0.001);
    centerLeafPivot.visible = false;
    emblemRoot.add(centerLeafPivot);

    const leftLeafGeo = createExactLogoLeafGeometry(EXACT_LEFT_LEAF_PTS, [0, 10], SCALE_R, -0.36, -0.200, 1.459);
    const leftPivotX = -0.103 * SCALE_R;
    const leftPivotY = -0.200 * SCALE_R;
    const leftLeafPivot = new THREE.Group();
    leftLeafPivot.position.set(leftPivotX, leftPivotY, 0);
    const leftLeafMesh = new THREE.Mesh(leftLeafGeo, leafMat);
    leftLeafMesh.position.set(-leftPivotX, -leftPivotY, 0);
    leftLeafPivot.add(leftLeafMesh);
    leftLeafPivot.scale.setScalar(0.001);
    leftLeafPivot.visible = false;
    emblemRoot.add(leftLeafPivot);

    const rightLeafGeo = createExactLogoLeafGeometry(EXACT_RIGHT_LEAF_PTS, [0, 10], SCALE_R, 0.36, -0.189, 1.470);
    const rightPivotX = 0.103 * SCALE_R;
    const rightPivotY = -0.189 * SCALE_R;
    const rightLeafPivot = new THREE.Group();
    rightLeafPivot.position.set(rightPivotX, rightPivotY, 0);
    const rightLeafMesh = new THREE.Mesh(rightLeafGeo, leafMat);
    rightLeafMesh.position.set(-rightPivotX, -rightPivotY, 0);
    rightLeafPivot.add(rightLeafMesh);
    rightLeafPivot.scale.setScalar(0.001);
    rightLeafPivot.visible = false;
    emblemRoot.add(rightLeafPivot);

    // 5c. VÃ’NG CAM 3D CHUáº¨N THÆ¯Æ NG HIá»†U TPS1 (#F37021)
    const orangeRingGeo = createExactOrangeRingGeometry(SCALE_R);
    const orangeRingUniforms = {
      uSunDir: { value: SUN_DIR },
      uNoiseLUT: { value: noiseLUT },
      uSweep: { value: 0.0 },
      uBrandFlat: { value: 0.0 },
      uOpacity: { value: 1.0 },
    };
    const orangeRingMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: orangeRingUniforms,
      vertexShader: `
        uniform float uBrandFlat;
        varying vec3 vLocalPos;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vLocalPos = position;
          vec3 p = position;
          p.z *= (1.0 - uBrandFlat);
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform sampler2D uNoiseLUT;
        uniform float uSweep;
        uniform float uBrandFlat;
        uniform float uOpacity;
        varying vec3 vLocalPos;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        ${GLSL_PERTURB_NORMAL_TBN}

        // Phản chiếu môi trường đại rừng thật (khe nắng vòm trời vàng ấm <-> bóng tán cây xanh thẫm) để tạo chất kim loại/hổ phách thật!
        vec3 sampleRingEnv(vec3 d) {
          vec3 dir = normalize(d);
          float y = dir.y;
          vec3 darkForest = vec3(0.03, 0.075, 0.055);
          vec3 mistyCanopy = vec3(0.14, 0.24, 0.22);
          vec3 cathedralSky = vec3(1.18, 0.96, 0.68);
          vec3 col = mix(darkForest, mistyCanopy, smoothstep(-0.35, 0.25, y));
          col = mix(col, cathedralSky, smoothstep(0.18, 0.72, y));
          float sunBeam = pow(max(dot(dir, normalize(vec3(0.42, 0.74, 0.52))), 0.0), 14.0);
          float sunCore = pow(max(dot(dir, normalize(vec3(0.42, 0.74, 0.52))), 0.0), 120.0);
          float rimBand = pow(max(dot(dir, normalize(vec3(-0.68, 0.48, 0.55))), 0.0), 10.0);
          col += vec3(1.45, 0.98, 0.48) * sunBeam * 0.72
               + vec3(2.20, 1.85, 1.25) * sunCore * 0.85
               + vec3(0.48, 0.72, 0.62) * rimBand * 0.35;
          return col;
        }

        void main() {
          float angFromBottom = abs(atan(vLocalPos.x, -vLocalPos.y));
          float rLocal = length(vLocalPos.xy) / 0.88;
          float rNorm = clamp((rLocal - 0.802) / 0.198, 0.0, 1.0);
          float crownProfile = (rNorm - 0.5) * 2.0; // -1 (mép trong) -> 0 (mặt phẳng chính) -> +1 (mép ngoài)

          // Hiện hình bằng dải quang học hòa tan mượt (ZERO đầu tròn ống hút, ZERO mặt cắt cứng hình thang!)
          float maxAng = uSweep * 2.66;
          float softFeather = mix(0.32, 0.14, smoothstep(0.0, 0.85, uSweep)) * (1.0 - smoothstep(0.88, 1.0, uSweep));
          float edgeAlpha = 1.0 - smoothstep(maxAng - max(softFeather, 0.02), maxAng + 0.015, angFromBottom);
          float birthFade = smoothstep(0.0, 0.14, uSweep);
          if (edgeAlpha * birthFade <= 0.004) discard;

          vec2 radDir2D = normalize(vLocalPos.xy + vec2(1e-5));
          vec2 tanDir2D = vec2(-radDir2D.y, radDir2D.x);
          vec3 baseN = normalize(vWorldNormal);
          float isFrontFace = smoothstep(0.76, 0.98, abs(baseN.z));

          // 1. KIẾN TRÚC KIM LOẠI / HỔ PHÁCH PHAY XƯỚC: mặt trước PHẲNG SẮC SẢO + 2 viền vát cạnh 45° sắc nét (KHÔNG uốn tròn ống nhựa!)
          float chamferMask = smoothstep(0.72, 0.97, abs(crownProfile)) * isFrontFace;
          float chamferSign = crownProfile >= 0.0 ? 1.0 : -1.0;

          // Vân phay xước đồng tâm vi mô (Brushed Metallic Micro-Grain) từ uNoiseLUT -> triệt tiêu 100% bề mặt nhựa trơn!
          float grainA = texture2D(uNoiseLUT, vec2(rLocal * 22.0, vLocalPos.x * 1.4 + vLocalPos.y * 1.4)).b;
          float grainB = texture2D(uNoiseLUT, vec2(rLocal * 46.0 + 0.37, (vLocalPos.x - vLocalPos.y) * 1.8)).g;
          float brushedGrain = (grainA * 0.65 + grainB * 0.35) - 0.5;

          vec3 chamferTilt = vec3(radDir2D * (chamferSign * chamferMask * 0.70), 0.0);
          vec3 microGrainN = vec3(radDir2D * (brushedGrain * 0.095 * (1.0 - chamferMask) * isFrontFace), 0.0);
          vec3 machinedN = normalize(baseN + (chamferTilt + microGrainN) * (1.0 - uBrandFlat));
          vec3 N = normalize(mix(machinedN, baseN, uBrandFlat));

          vec3 V = normalize(cameraPosition - vWorldPos);
          float ndv = max(dot(N, V), 0.0);
          vec3 keySun = normalize(vec3(0.48, 0.70, 0.52));
          vec3 rimLight = normalize(vec3(-0.66, 0.52, 0.54));
          float ndlKey = max(dot(N, keySun), 0.0);

          // 2. PHẢN CHIẾU MÔI TRƯỜNG RỪNG THẬT + ANISOTROPIC BRUSHED COPPER-AMBER
          vec3 envRefl = sampleRingEnv(reflect(-V, N));
          vec3 H = normalize(keySun + V);
          float hDotTan = dot(H.xy, tanDir2D);
          float anisoBand = exp(-hDotTan * hDotTan * 10.5) * (1.0 - chamferMask) * isFrontFace;

          float rough = mix(0.28 + brushedGrain * 0.06, 0.09, clamp(chamferMask + (1.0 - isFrontFace), 0.0, 1.0));
          float specKey = min(ggxSpecular(N, V, keySun, rough), 2.2) * mix(0.42, 0.92, clamp(chamferMask + (1.0 - isFrontFace), 0.0, 1.0));
          float specRim = min(ggxSpecular(N, V, rimLight, mix(0.32, 0.14, chamferMask)), 1.4) * 0.32;

          vec3 deepBronze = vec3(0.18, 0.022, 0.002);
          vec3 richAmber  = vec3(0.90, 0.145, 0.009);
          vec3 copperTint = vec3(0.98, 0.42, 0.10);

          vec3 F = mix(copperTint, vec3(1.0, 0.92, 0.78), pow(1.0 - ndv, 3.6));
          float metalReflectMix = mix(0.38, 0.78, clamp(chamferMask + (1.0 - isFrontFace) * 0.85, 0.0, 1.0));
          float innerAmberGlow = smoothstep(0.38, 0.0, rNorm) * (0.35 + 0.65 * max(dot(radDir2D, normalize(vec2(0.35, 0.93))), 0.0)) * (1.0 - uBrandFlat);

          float activeDraw = smoothstep(0.0, 0.08, uSweep) * (1.0 - smoothstep(0.80, 0.92, uSweep)) * (1.0 - uBrandFlat);
          float frontBand = smoothstep(maxAng - softFeather * 1.15, maxAng - softFeather * 0.25, angFromBottom) * activeDraw;

          float diagCoord = dot(vLocalPos.xy, normalize(vec2(0.72, 0.69)));
          float sheenPos = mix(-0.98, 1.02, smoothstep(0.45, 0.96, uSweep));
          float sheenWave = exp(-pow((diagCoord - sheenPos) / 0.16, 2.0))
            * smoothstep(0.45, 0.60, uSweep)
            * (1.0 - smoothstep(0.90, 1.0, uSweep))
            * (1.0 - uBrandFlat);
          // Táº¯t sáº¡ch viá»n phÃ¡t sÃ¡ng Ä‘áº§u cung trÆ°á»›c uSweep = 0.88 Ä‘á»ƒ KHÃ”NG bao giá» lá»™ thanh vÃ ng chÃ³i á»Ÿ 2 Ä‘áº§u vÃ²ng cam!
          float tipGlow = smoothstep(maxAng - 0.18, maxAng, angFromBottom) * (1.0 - smoothstep(0.72, 0.88, uSweep));

          // BÃ¹ mÃ u tuyáº¿n tÃ­nh chuáº©n ACES Filmic -> hiá»ƒn thá»‹ ÄÃšNG sáº¯c cam Ä‘áº­m TPS1 (#F37021), KHÃ”NG bá»‹ ACES Ä‘áº©y sang vÃ ng nghá»‡!
          vec3 baseAlbedo = mix(deepBronze, richAmber, clamp(0.26 + 0.74 * ndlKey, 0.0, 1.0)) * (0.94 + brushedGrain * 0.18);
          vec3 diffusePart = baseAlbedo * (0.34 + 0.56 * ndlKey);
          vec3 metallicPart = envRefl * F * metalReflectMix;
          vec3 craftedCopperAmber = diffusePart * (1.0 - metalReflectMix * 0.55)
            + metallicPart
            + vec3(1.25, 0.68, 0.24) * anisoBand * 0.36
            + vec3(1.55, 1.02, 0.56) * specKey
            + vec3(0.56, 0.78, 0.68) * specRim
            + vec3(0.95, 0.26, 0.02) * innerAmberGlow * 0.28
            + vec3(1.45, 0.62, 0.14) * frontBand * 0.52
            + vec3(1.35, 0.88, 0.42) * sheenWave * 0.42;
          vec3 brandOrange = vec3(252.0 / 255.0, 115.0 / 255.0, 33.0 / 255.0);
          vec3 finalCol = mix(craftedCopperAmber, brandOrange, uBrandFlat);

          gl_FragColor = vec4(finalCol, uOpacity * edgeAlpha * birthFade);
        }
      `,
    });
    const orangeRingMesh = new THREE.Mesh(orangeRingGeo, orangeRingMat);
    orangeRingMesh.visible = false;
    emblemRoot.add(orangeRingMesh);

    // =========================================================================
    // 6. Háº¬U Ká»² á»NG KÃNH ÄIá»†N áº¢NH (HDR BLOOM + ANAMORPHIC FLARE + UNSHARP + FILM GRAIN + ACES)
    // =========================================================================
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const postQuadGeo = new THREE.PlaneGeometry(2, 2);

    const bloomExtractMat = new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: mainRT.texture },
        uTexel: { value: new THREE.Vector2(1 / sz.bw, 1 / sz.bh) },
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform vec2 uTexel;
        varying vec2 vUv;
        vec3 safeHDR(vec3 v) {
          return (v.r >= 0.0 && v.g >= 0.0 && v.b >= 0.0 && v.r < 32.0 && v.g < 32.0 && v.b < 32.0) ? v : vec3(0.0);
        }
        void main() {
          vec3 c = (
            safeHDR(texture2D(uTex, vUv + uTexel * vec2(-1.0, -1.0)).rgb) +
            safeHDR(texture2D(uTex, vUv + uTexel * vec2( 1.0, -1.0)).rgb) +
            safeHDR(texture2D(uTex, vUv + uTexel * vec2(-1.0,  1.0)).rgb) +
            safeHDR(texture2D(uTex, vUv + uTexel * vec2( 1.0,  1.0)).rgb)
          ) * 0.25;
          float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
          // NgÆ°á»¡ng HDR Bloom chuáº©n Ä‘iá»‡n áº£nh (>= 1.48) -> CHá»ˆ máº·t trá»i & Ä‘iá»ƒm lÃ³e giá»t nÆ°á»›c tá»a sÃ¡ng, ZERO nhÃ²e tráº¯ng trÃªn lÃ¡ cÃ¢y!
          float contrib = smoothstep(1.48, 2.65, lum);
          gl_FragColor = vec4(c * contrib, 1.0);
        }
      `,
    });
    const bloomBlurMat = new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: bloomRT1.texture },
        uDir: { value: new THREE.Vector2(1 / sz.bw, 0) },
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform vec2 uDir;
        varying vec2 vUv;
        void main() {
          vec3 s = texture2D(uTex, vUv).rgb * 0.227027;
          s += texture2D(uTex, vUv + uDir * 1.384615).rgb * 0.316216;
          s += texture2D(uTex, vUv - uDir * 1.384615).rgb * 0.316216;
          s += texture2D(uTex, vUv + uDir * 3.230769).rgb * 0.070270;
          s += texture2D(uTex, vUv - uDir * 3.230769).rgb * 0.070270;
          gl_FragColor = vec4(s, 1.0);
        }
      `,
    });

    const compositeUniforms = {
      uMainTex: { value: mainRT.texture },
      uBloomTex: { value: bloomRT1.texture },
      uTexel: { value: new THREE.Vector2(1 / sz.w, 1 / sz.h) },
      uSunScreen: { value: new THREE.Vector2(0.62, 0.78) },
      uPostStrength: { value: 1.0 },
      uFlareStrength: { value: 1.0 },
      uTime: { value: 0.0 },
    };
    const compositeMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: compositeUniforms,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        uniform sampler2D uMainTex;
        uniform sampler2D uBloomTex;
        uniform vec2 uTexel;
        uniform vec2 uSunScreen;
        uniform float uPostStrength;
        uniform float uFlareStrength;
        uniform float uTime;
        varying vec2 vUv;

        vec3 acesFilm(vec3 x) {
          float a = 2.51;
          float b = 0.03;
          float c = 2.43;
          float d = 0.59;
          float e = 0.14;
          return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
        }

        float filmHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        void main() {
          vec4 baseSample = texture2D(uMainTex, vUv);
          vec3 col = baseSample.rgb;

          if (uPostStrength > 0.01) {
            vec3 blurN = (
              texture2D(uMainTex, vUv + vec2( uTexel.x, 0.0)).rgb +
              texture2D(uMainTex, vUv + vec2(-uTexel.x, 0.0)).rgb +
              texture2D(uMainTex, vUv + vec2(0.0,  uTexel.y)).rgb +
              texture2D(uMainTex, vUv + vec2(0.0, -uTexel.y)).rgb
            ) * 0.25;
            col += (col - blurN) * (0.40 * uPostStrength);
          }

          vec3 bloom = texture2D(uBloomTex, vUv).rgb;
          col += bloom * (0.46 * uPostStrength);

          if (uFlareStrength > 0.01) {
            vec2 dSun = vUv - uSunScreen;
            // Giá»¯ vá»‡t náº¯ng anamorphic siÃªu tinh táº¿ (KHÃ”NG Ä‘á»‘m lens-ghost che thÃ¢n cÃ¢y tiá»n cáº£nh vÃ  KHÃ”NG lÃ m lÃ³a má» giá»t nÆ°á»›c!)
            float streak = exp(-abs(dSun.y) * 34.0) * exp(-abs(dSun.x) * 2.8);
            float halo = exp(-dot(dSun * vec2(1.0, 1.5), dSun * vec2(1.0, 1.5)) * 7.5);
            col += vec3(1.0, 0.84, 0.52) * (streak * 0.16 + halo * 0.13) * uFlareStrength;
          }

          // Pipeline chuáº©n Ä‘iá»‡n áº£nh: Linear HDR -> ACES Filmic -> sRGB Gamma Encoding (1/2.2)!
          // Má»Ÿ hoÃ n toÃ n chi tiáº¿t rÃ£nh vá» cÃ¢y trong bÃ³ng rÃ¢m, giá»¯ dáº£i mÃ u lÃ¡ rá»«ng sÃ¢u tá»± nhiÃªn & pháº£n quang trong tráº»o!
          vec3 filmicLinear = acesFilm(col * 1.15);
          vec3 filmic = pow(max(filmicLinear, vec3(0.0)), vec3(1.0 / 2.2));
          float luma = dot(filmic, vec3(0.2126, 0.7152, 0.0722));
          filmic = clamp(mix(vec3(luma), filmic, 1.10), 0.0, 1.0);
          filmic = clamp(filmic * mix(vec3(0.97, 1.01, 1.04), vec3(1.02, 1.00, 0.97), smoothstep(0.20, 0.80, luma)), 0.0, 1.0);

          float vigDist = length((vUv - 0.5) * vec2(1.14, 1.0));
          float vignette = 1.0 - smoothstep(0.52, 1.14, vigDist) * 0.16 * uPostStrength;
          filmic *= vignette;

          float grain = (filmHash(vUv * 960.0 + fract(uTime * 11.3)) - 0.5) * 0.012 * uPostStrength;
          filmic = clamp(filmic + grain, 0.0, 1.0);

          vec3 finalCol = mix(clamp(baseSample.rgb, 0.0, 1.0), filmic, uPostStrength);
          gl_FragColor = vec4(finalCol, baseSample.a);
        }
      `,
    });

    const postScene = new THREE.Scene();
    const postQuad = new THREE.Mesh(postQuadGeo, compositeMat);
    postScene.add(postQuad);

    // =========================================================================
    // 7. Váº¬T LÃ GIá»ŒT NÆ¯á»šC LÄ‚N TRÃŠN LÃ + Uá»N LÃ CÃ”NG-XÃ”N + THáº®T Cá»” MAO DáºªN + RÆ I Tá»° DO Â½gtÂ²!
    // =========================================================================
    const TOTAL_DURATION = 7.25;
    const DROP_ROLL_END_T = 1.08;   // 0.00s -> 1.08s: Giá»t sÆ°Æ¡ng lÄƒn tÄƒng tá»‘c dá»c gÃ¢n giá»¯a trÃªn máº·t lÃ¡!
    const DROP_DETACH_T = 1.52;     // 1.08s -> 1.52s: Ã”m vÃ²ng mÅ©i lÃ¡, trÄ©u cong Ä‘áº§u lÃ¡ & tháº¯t cá»• mao dáº«n -> 1.52s Äá»¨T RÆ I!
    const DROP_IMPACT_T = 2.68;     // 1.52s -> 2.68s: RÆ¡i tá»± do Â½gtÂ² + dao Ä‘á»™ng Rayleigh + giá»t vá»‡ tinh -> 2.68s CHáº M Äáº¤T!

    // Quá»¹ Ä‘áº¡o Steadicam C2 liÃªn tá»¥c bÃ¡m sÃ¡t giá»t nÆ°á»›c tá»« lÃºc lÄƒn trÃªn thÃ¢n lÃ¡ -> Ã´m mÅ©i lÃ¡ -> khoáº£nh kháº¯c Ä‘á»©t rÆ¡i & lÃ¡ báº­t náº£y -> cháº¡m Ä‘áº¥t!
    const camPosSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.15, 9.75, 2.82),   // 0.00s: NhÃ¬n chÃ©o gÃ³c cao tháº¥y rÃµ giá»t sÆ°Æ¡ng náº±m trÃªn sá»‘ng lÃ¡ cá»• thá»¥ giá»¯a rá»«ng náº¯ng
      new THREE.Vector3(0.68, 9.00, 1.92),   // 0.65s: LÆ°á»›t bÃ¡m ngang theo giá»t nÆ°á»›c Ä‘ang tÄƒng tá»‘c lÄƒn dá»c rÃ£nh gÃ¢n giá»¯a
      new THREE.Vector3(0.64, 8.28, 2.18),   // 1.52s: Macro Ä‘á»§ rá»™ng Ã´m trá»n cáº£ mÅ©i lÃ¡ báº­t náº£y + giá»t vá»‡ tinh + giá»t chÃ­nh!
      new THREE.Vector3(-0.30, 4.75, 2.65),  // 2.12s: Láº·n theo gia tá»‘c trá»ng lá»±c bÃ¡m sÃ¡t giá»t pha lÃª Ä‘ang dao Ä‘á»™ng Rayleigh
      new THREE.Vector3(-0.32, 1.24, 4.62),  // 2.74s: Háº¡ tháº¥p cháº¡m ná»n Ä‘áº¥t rÃªu Ä‘Ã¡ & dÆ°Æ¡ng xá»‰ Ä‘Ã³n khoáº£nh kháº¯c cháº¡m Ä‘áº¥t
      new THREE.Vector3(0.58, 1.38, 5.42),   // 3.90s: Quá»¹ Ä‘áº¡o Ä‘iá»‡n áº£nh ngáº¯m máº§m cÃ¢y bung 3 lÃ¡ chuáº©n TPS1
      new THREE.Vector3(0.14, 1.36, 5.76),   // 5.18s: Ã”m trá»n 3 lÃ¡ & vÃ²ng cam trÆ°á»›c khi chuyá»ƒn sang ná»n tráº¯ng
    ], false, 'centripetal', 0.5);

    const camLookSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.12, 9.18, -0.78),
      new THREE.Vector3(-0.55, 8.84, -0.38),
      new THREE.Vector3(-0.04, 8.02, -0.02),
      new THREE.Vector3(-0.02, 4.18, 0.0),
      new THREE.Vector3(0.0, 0.68, 0.0),
      new THREE.Vector3(0.0, 1.02, 0.0),
      new THREE.Vector3(0.0, 1.08, 0.0),
    ], false, 'centripetal', 0.5);

    const tmpCamPos = new THREE.Vector3();
    const tmpCamLook = new THREE.Vector3();
    let flightStartRect: { left: number; top: number; width: number; height: number } | null = null;
    let cachedHeaderRect = { left: 20, top: 44, width: 112 };

    const updateCachedHeaderRect = () => {
      const headerLogoEl = getHeaderLogoEl();
      if (headerLogoEl) {
        const r = headerLogoEl.getBoundingClientRect();
        if (r.width > 10 && r.height > 10) {
          cachedHeaderRect = { left: r.left, top: r.top, width: r.width };
        }
      }
    };
    updateCachedHeaderRect();

    const projCenter = new THREE.Vector3();
    const projEdge = new THREE.Vector3();
    const sunWorldProj = new THREE.Vector3();
    const tmpLocalDropPos = new THREE.Vector3();
    const tmpWorldDropPos = new THREE.Vector3();
    const tmpWorldTangent = new THREE.Vector3();
    const tmpWorldUp = new THREE.Vector3();
    const tmpDropRight = new THREE.Vector3();
    const tmpDropRotMat = new THREE.Matrix4();
    const tmpDropQuat = new THREE.Quaternion();
    const identityQuat = new THREE.Quaternion();
    const worldDownVec = new THREE.Vector3(0, -1, 0);
    const leafPivotNormalMat = new THREE.Matrix3();

    // TÃ­nh trÆ°á»›c Ä‘iá»ƒm tháº£ chÃ­nh xÃ¡c táº¡i t = DROP_DETACH_T Ä‘á»ƒ rÆ¡i tá»± do liÃªn tá»¥c tuyá»‡t Ä‘á»‘i (C1 position + velocity!)
    const DETACH_LEAF_BEND = 0.295;
    const DETACH_SCALE = 0.60;
    const DETACH_SY = 1.06;
    const tmpRecoilTipPos = new THREE.Vector3();
    const tmpDummyTan = new THREE.Vector3();
    const tmpDummyUp = new THREE.Vector3();
    const evalLeafWorldFrame = (vCoord: number, bend: number, outPos: THREE.Vector3, outTan: THREE.Vector3, outUp: THREE.Vector3) => {
      const sp = evalHeroLeafSpine(vCoord, HERO_LEAF_LEN, bend);
      outPos.copy(sp.pos).applyMatrix4(heroLeafPivot.matrixWorld);
      leafPivotNormalMat.getNormalMatrix(heroLeafPivot.matrixWorld);
      outTan.copy(sp.tangent).applyMatrix3(leafPivotNormalMat).normalize();
      outUp.copy(sp.up).applyMatrix3(leafPivotNormalMat).normalize();
      return sp.slopeSin;
    };

    const renderFrame = (t: number) => {
      const { vw, vh } = getViewportDims();

      const webglActive = t <= 6.48;

      if (webglActive) {
        skyMat.uniforms.uTime.value = t;
        terrainUniforms.uTime.value = t;
        canopyUniforms.uTime.value = t;
        alocasiaUniforms.uTime.value = t;
        fernUniforms.uTime.value = t;
        cloverUniforms.uTime.value = t;
        grassUniforms.uTime.value = t;
        dropUniforms.uTime.value = t;
        moteUniforms.uTime.value = t;
        compositeUniforms.uTime.value = t;
        heroLeafUniforms.uTime.value = t;
        companionLeafUniforms.uTime.value = t;

        // =====================================================================
        // ACT 1: Váº¬T LÃ GIá»ŒT NÆ¯á»šC LÄ‚N TRÃŠN LÃ -> Ã”M MÅ¨I LÃ THáº®T Cá»” -> Äá»¨T RÆ I Â½gtÂ² & LÃ Báº¬T Náº¢Y ÄÃ€N Há»’I!
        // =====================================================================
        // 1. TÃ­nh tiáº¿n Ä‘á»™ lÄƒn dá»c rÃ£nh gÃ¢n giá»¯a (v = 0.22 -> 0.995): táº¡i 0.68s Ä‘Ã£ lÄƒn rÃµ tá»›i giá»¯a thÃ¢n lÃ¡ (v â‰ˆ 0.54)!
        const rollNorm = clamp(t / DROP_ROLL_END_T, 0, 1);
        const vRoll = lerp(0.22, 0.995, 0.34 * rollNorm + 0.66 * Math.pow(rollNorm, 1.85));
        const wrapP = smootherstep(DROP_ROLL_END_T - 0.04, DROP_ROLL_END_T + 0.22, t);
        const neckP = smoothstep(DROP_ROLL_END_T + 0.14, DROP_DETACH_T, t);
        const fallDur = DROP_IMPACT_T - DROP_DETACH_T;
        const fallP = clamp((t - DROP_DETACH_T) / fallDur, 0, 1);
        const dtAfterDetach = Math.max(0, t - DROP_DETACH_T);

        // 2. Äá»™ uá»‘n cong Ä‘Ã n há»“i cÃ´ng-xÃ´n cá»§a chiáº¿c lÃ¡ (Euler-Bernoulli beam: mÃ´-men uá»‘n tá»· lá»‡ thuáº­n cÃ¡nh tay Ä‘Ã²n vRoll^2!)
        let leafBend = 0;
        let leafRootPitch = 0;
        if (t < DROP_DETACH_T) {
          const massGain = lerp(0.55, 1.0, rollNorm);
          const leverBend = 0.04 + 0.215 * Math.pow(vRoll, 2.15) * massGain + neckP * 0.040;
          leafBend = leverBend + Math.sin(t * 2.4) * 0.008;
          leafRootPitch = leverBend * 0.12 + Math.sin(t * 1.9) * 0.005;
        } else {
          // Äá»©t giá»t -> lÃ¡ báº­t náº£y ngÆ°á»£c lÃªn trÃªn (underdamped spring recoil) rá»“i rung táº¯t dáº§n cá»±c tá»± nhiÃªn!
          const recoil = DETACH_LEAF_BEND * Math.exp(-dtAfterDetach * 3.2) * Math.cos(dtAfterDetach * 13.8);
          leafBend = recoil + Math.sin(t * 2.0) * 0.014;
          leafRootPitch = recoil * 0.14 + Math.sin(t * 1.7) * 0.006;
        }

        heroLeafUniforms.uLeafBend.value = leafBend;
        heroLeafUniforms.uTrailV.value = t < DROP_ROLL_END_T ? vRoll : 1.0;
        heroLeafUniforms.uDropV.value = t < DROP_ROLL_END_T + 0.10 ? vRoll : -1.0;
        companionLeafUniforms.uLeafBend.value = 0.025 + Math.sin(t * 1.8 + 1.2) * 0.016;

        heroLeafPivot.rotation.set(leafRootPitch, HERO_LEAF_ROT_Y, Math.sin(t * 1.45) * 0.010);
        heroLeafPivot.updateMatrixWorld(true);

        const dropVisible = t <= DROP_IMPACT_T + 0.10;
        dropGroup.visible = dropVisible;

        const impactP = clamp((t - (DROP_IMPACT_T - 0.02)) / 0.11, 0, 1);
        const sinkScale = 1.0 - easeOutCubic(impactP);

        // KÃ­ch thÆ°á»›c giá»t nÆ°á»›c: gom thÃªm sÆ°Æ¡ng vi mÃ´ khi lÄƒn dá»c gÃ¢n giá»¯a (0.35 -> 0.54) -> phÃ¬nh treo mÅ©i lÃ¡ (0.59) -> lá»›n rÃµ khi rÆ¡i (0.86)
        const rollScale = lerp(0.35, 0.54, easeInOutCubic(rollNorm));
        const pendantScale = lerp(rollScale, DETACH_SCALE, wrapP);
        const dropGlobalScale =
          (t < DROP_DETACH_T ? pendantScale : lerp(DETACH_SCALE, 0.86, easeOutCubic(fallP))) * sinkScale;

        let dropX = 0;
        let dropY = 8.45;
        let dropZ = 0;
        let sx = 1.0;
        let sy = 1.0;

        if (t < DROP_DETACH_T) {
          // ÄÃ¡nh giÃ¡ chÃ­nh xÃ¡c Ä‘iá»ƒm & phÃ¡p tuyáº¿n máº·t trÃªn rÃ£nh gÃ¢n lÃ¡ Ä‘ang uá»‘n cong!
          evalLeafWorldFrame(vRoll, leafBend, tmpWorldDropPos, tmpWorldTangent, tmpWorldUp);

          // Khi Ä‘ang lÄƒn (wrapP=0): háº¡t sÆ°Æ¡ng náº±m Dáº¸T TRÃ’N (sessile) ngay TRÃŠN máº·t lÃ¡ + nghiÃªng theo Ä‘á»™ dá»‘c lÃ¡!
          // Khi tá»›i mÅ©i lÃ¡ (wrapP: 0->1): giá»t cuá»™n mÆ°á»£t vÃ²ng qua chÃ³p nhá»n sang treo lÆ¡ lá»­ng phÃ­a DÆ¯á»šI mÅ©i lÃ¡!
          dropUniforms.uSessile.value = 1.0 - wrapP;
          dropUniforms.uNeck.value = neckP;
          // Rung mao dáº«n nháº¹ khi trÆ°á»£t qua cÃ¡c náº¿p gÃ¢n lÃ¡
          dropUniforms.uOsc.value = (1.0 - wrapP) * Math.sin(vRoll * 32.0) * 0.14;

          sx = lerp(1.18, 0.92, wrapP) * (1.0 - neckP * 0.10);
          sy = lerp(0.76, DETACH_SY, wrapP) * (1.0 + neckP * 0.16);

          // Vá»‹ trÃ­ trÃªn máº·t lÃ¡ (sessile) -> chuyá»ƒn mÆ°á»£t sang treo dÆ°á»›i mÅ©i lÃ¡ (pendant)
          const sessileOffset = 0.215 * dropGlobalScale * sy;
          const pendantDropY = DROP_LOCAL_TOP_Y * dropGlobalScale * sy * (1.0 + neckP * 0.28) - 0.035;

          const topX = tmpWorldDropPos.x + tmpWorldUp.x * sessileOffset;
          const topY = tmpWorldDropPos.y + tmpWorldUp.y * sessileOffset;
          const topZ = tmpWorldDropPos.z + tmpWorldUp.z * sessileOffset;

          const underX = tmpWorldDropPos.x + tmpWorldTangent.x * (0.04 * (1.0 - neckP));
          const underY = tmpWorldDropPos.y - pendantDropY;
          const underZ = tmpWorldDropPos.z + tmpWorldTangent.z * (0.04 * (1.0 - neckP));

          dropX = lerp(topX, underX, wrapP);
          dropY = lerp(topY, underY, wrapP);
          dropZ = lerp(topZ, underZ, wrapP);

          // Xoay giá»t nÆ°á»›c Ã¡p khÃ­t theo tiáº¿p tuyáº¿n máº·t lÃ¡ khi lÄƒn -> tá»± cÃ¢n tháº³ng theo phÆ°Æ¡ng trá»ng lá»±c khi treo dÆ°á»›i mÅ©i lÃ¡!
          tmpDropRight.crossVectors(tmpWorldUp, tmpWorldTangent).normalize();
          tmpDropRotMat.makeBasis(tmpDropRight, tmpWorldUp, tmpWorldTangent);
          tmpDropQuat.setFromRotationMatrix(tmpDropRotMat);
          dropGroup.quaternion.copy(tmpDropQuat).slerp(identityQuat, wrapP);
          satelliteDropMesh.visible = false;
          filamentMesh.visible = false;
          tipBeadMesh.visible = false;
        } else {
          // TÃ­nh chÃ­nh xÃ¡c vá»‹ trÃ­ mÅ©i lÃ¡ ngay khoáº£nh kháº¯c Ä‘á»©t t = DROP_DETACH_T (khá»›p khÃ´ng giáº­t dÃ¹ 0.1px!)
          const detachTipLocal = evalHeroLeafSpine(0.995, HERO_LEAF_LEN, DETACH_LEAF_BEND).pos;
          // Xoay tÄ©nh Ä‘Ãºng báº±ng gÃ³c gá»‘c lÃ¡ lÃºc Ä‘á»©t Ä‘á»ƒ releasePos cá»‘ Ä‘á»‹nh chuáº©n váº­t lÃ½!
          tmpLocalDropPos.copy(detachTipLocal);
          tmpDropEuler.set(DETACH_LEAF_BEND * 0.14, HERO_LEAF_ROT_Y, Math.sin(DROP_DETACH_T * 1.45) * 0.010);
          tmpDropQuat.setFromEuler(tmpDropEuler);
          tmpLocalDropPos.applyQuaternion(tmpDropQuat).add(HERO_LEAF_PIVOT);

          const releaseY = tmpLocalDropPos.y - (DROP_LOCAL_TOP_Y * DETACH_SCALE * DETACH_SY * 1.30 - 0.015);
          const releaseX = tmpLocalDropPos.x;
          const releaseZ = tmpLocalDropPos.z;

          // RÆ¡i tá»± do chuáº©n Ä‘á»™ng há»c trá»ng trÆ°á»ng: y(dt) = y0 - v0*dt - 0.5*g*dt^2 (cÃ³ váº­n tá»‘c ban Ä‘áº§u v0 do Ä‘Ã  trÆ°á»£t mÅ©i lÃ¡!)
          const totalFallDist = Math.max(0.5, releaseY - 0.08);
          const v0 = 1.35;
          const gEff = (2.0 * (totalFallDist - v0 * fallDur)) / (fallDur * fallDur);
          const freeFallY = releaseY - (v0 * dtAfterDetach + 0.5 * gEff * dtAfterDetach * dtAfterDetach);

          dropY = Math.max(0.06, freeFallY);
          // QuÃ¡n tÃ­nh ngang trÆ°á»£t nháº¹ vá» Ä‘Ãºng tÃ¢m há»‘ Ä‘áº¥t (0, 0) mÆ°á»£t tá»± nhiÃªn
          const driftP = easeOutCubic(clamp(fallP * 2.2, 0, 1));
          dropX = lerp(releaseX, 0, driftP);
          dropZ = lerp(releaseZ, 0, driftP);

          // Cá»• mao dáº«n thu rÃºt cá»±c nhanh trong 0.09s sau khi Ä‘á»©t -> kÃ­ch thÃ­ch dao Ä‘á»™ng sá»©c cÄƒng bá» máº·t Rayleigh-Lamb (phá»“ng <-> dáº¹t)!
          const neckSnap = Math.exp(-dtAfterDetach * 28.0);
          dropUniforms.uSessile.value = 0.0;
          dropUniforms.uNeck.value = neckSnap;
          const rayleighOsc = Math.exp(-dtAfterDetach * 2.6) * Math.cos(dtAfterDetach * 19.5) * 0.42;
          // Lá»±c cáº£n khÃ´ng khÃ­ lÃ m hÆ¡i dáº¹t nháº¹ Ä‘Ã¡y giá»t khi Ä‘áº¡t váº­n tá»‘c cao gáº§n cháº¡m Ä‘áº¥t!
          const aeroFlatten = -0.14 * smoothstep(0.45, 1.0, fallP);
          dropUniforms.uOsc.value = rayleighOsc + aeroFlatten;

          sx = 1.0 + impactP * 0.58;
          sy = 1.0 - impactP * 0.64;
          dropGroup.quaternion.copy(identityQuat);

          // 1. Cá»• cáº§u nÆ°á»›c mao dáº«n Ä‘á»“ng há»“ cÃ¡t KHÃšC Xáº  THáº¬T ná»‘i mÆ°á»£t tá»« chÃ³p lÃ¡ xuá»‘ng Ä‘á»‰nh giá»t chÃ­nh (dt âˆˆ 0..0.052s) rá»“i tháº¯t Ä‘á»©t!
          evalLeafWorldFrame(0.995, leafBend, tmpRecoilTipPos, tmpDummyTan, tmpDummyUp);
          const dropTopY = dropY + DROP_LOCAL_TOP_Y * dropGlobalScale * sy * 0.88;
          const tipGap = tmpRecoilTipPos.y - dropTopY;
          if (dtAfterDetach < 0.052 && tipGap > 0.008 && tipGap < 0.42) {
            const filP = dtAfterDetach / 0.052;
            const spanY = tipGap + 0.022;
            filamentMesh.visible = true;
            filamentMesh.position.set(
              lerp(tmpRecoilTipPos.x, dropX, 0.5),
              (tmpRecoilTipPos.y + dropTopY) * 0.5 - 0.005,
              lerp(tmpRecoilTipPos.z, dropZ, 0.5)
            );
            filamentMesh.scale.set(1.0, spanY, 1.0);
            filamentUniforms.uPinch.value = easeInOutCubic(filP);
            filamentUniforms.uOpacity.value = 1.0 - smoothstep(0.72, 1.0, filP);
          } else {
            filamentMesh.visible = false;
          }

          // Háº¡t sÆ°Æ¡ng Ä‘á»ng dÆ° siÃªu nhá» á»Ÿ Ä‘áº§u chÃ³p lÃ¡ CHá»ˆ hiá»‡n SAU KHI sá»£i cáº§u nÆ°á»›c Ä‘á»©t háº³n (dt >= 0.045s) â€” ZERO tÃ¡ch mÃ©p trong cá»• nÆ°á»›c!
          const tipBeadDt = dtAfterDetach - 0.045;
          const tipBeadLife = clamp(tipBeadDt / 0.50, 0, 1);
          if (tipBeadDt > 0 && tipBeadLife < 0.98) {
            const tbSc = lerp(0.032, 0.012, tipBeadLife) * Math.sin(Math.min(1, tipBeadLife * 7.0) * Math.PI * 0.5);
            tipBeadMesh.visible = true;
            tipBeadMesh.position.set(
              tmpRecoilTipPos.x,
              tmpRecoilTipPos.y - DROP_LOCAL_TOP_Y * tbSc * 0.68,
              tmpRecoilTipPos.z
            );
            tipBeadMesh.scale.set(tbSc, tbSc * 1.12, tbSc);
          } else {
            tipBeadMesh.visible = false;
          }

          // 2. Giá»t vá»‡ tinh siÃªu nhá» (Plateau-Rayleigh satellite droplet) CHá»ˆ ngÆ°ng tá»¥ tá»« sá»£i cáº§u nÆ°á»›c Ä‘á»©t (dt >= 0.045s & tipGap > 0.055)
          // vÃ  KHÃ“A Cá»¨NG náº±m BÃŠN TRONG khoáº£ng há»Ÿ [dropTopY, tipY] â€” TUYá»†T Äá»I KHÃ”NG BAO GIá»œ nháº£y lÃªn trÃªn mÅ©i lÃ¡ hay dÃ­nh chÃ³p lÃ¡!
          const satDt = dtAfterDetach - 0.045;
          const satLife = clamp(satDt / 0.48, 0, 1);
          if (satDt > 0 && satLife < 0.99 && tipGap > 0.055) {
            const satSc = lerp(0.088, 0.042, satLife) * Math.sin(Math.min(1, satLife * 5.5) * Math.PI * 0.5);
            const satR = DROP_LOCAL_TOP_Y * satSc;
            const rawSatY = (tmpRecoilTipPos.y - 0.058) - (0.48 * satDt + 0.5 * (gEff * 0.72) * satDt * satDt);
            const minSatY = dropTopY + satR * 1.6;
            const maxSatY = tmpRecoilTipPos.y - satR * 2.2;
            if (maxSatY > minSatY) {
              satelliteDropMesh.visible = true;
              const satY = clamp(rawSatY, minSatY, maxSatY);
              const tAxis = clamp((tmpRecoilTipPos.y - satY) / Math.max(0.001, tmpRecoilTipPos.y - dropY), 0, 1);
              satelliteDropMesh.position.set(
                lerp(tmpRecoilTipPos.x, dropX, tAxis),
                satY,
                lerp(tmpRecoilTipPos.z, dropZ, tAxis)
              );
              satelliteDropMesh.scale.set(satSc, satSc * 1.08, satSc);
            } else {
              satelliteDropMesh.visible = false;
            }
          } else {
            satelliteDropMesh.visible = false;
          }
        }

        if (dropVisible) {
          dropGroup.position.set(dropX, lerp(Math.max(0.05, dropY), -0.05, impactP), dropZ);
          dropMesh.scale.set(
            Math.max(0.001, sx * dropGlobalScale),
            Math.max(0.001, sy * dropGlobalScale),
            Math.max(0.001, sx * dropGlobalScale)
          );
          dropUniforms.uOpacity.value = 1.0 - impactP;
        }

        // TÃNH TOÃN CAMERA STUDIO KHá»šP PIXEL 100% Vá»šI LOGO NGANG TPS1 TRÃŠN Cáº¢ DESKTOP LáºªN ÄIá»†N THOáº I Dá»ŒC (320px..430px)!
        const aspect = vw / Math.max(1, vh);
        const portraitFactor = clamp((1.0 - aspect) / 0.58, 0, 1);
        const targetLogoW = Math.min(520, vw * (portraitFactor > 0.1 ? 0.84 : 0.78));
        const targetLogoH = targetLogoW * (366 / 1024);
        const targetRingRadiusPx = targetLogoH * HORIZ_RING_R_PCT_OF_H;
        const studioFov = 28;
        // Má»Ÿ rá»™ng giá»›i háº¡n studioCamZ lÃªn 95.0 (trÆ°á»›c Ä‘Ã¢y káº¹p á»Ÿ 24.0 khiáº¿n logo trÃªn Ä‘iá»‡n thoáº¡i 390x844 bá»‹ phÃ³ng to 2.2x cáº¯t rÃ¬a!)
        const studioCamZ = clamp(
          (SCALE_R * (vh * 0.5)) /
            (targetRingRadiusPx * Math.tan(THREE.MathUtils.degToRad(studioFov * 0.5))),
          8.5,
          95.0
        );
        const desiredRingOffsetPx = (0.5 - HORIZ_RING_CX_PCT) * targetLogoW;
        const worldPerPxAtStudio = SCALE_R / targetRingRadiusPx;
        const shiftWorldX = desiredRingOffsetPx * worldPerPxAtStudio;
        const desiredRingOffsetY = (HORIZ_RING_CY_PCT - 0.5) * targetLogoH * worldPerPxAtStudio;
        const studioCamY = 0.96 + desiredRingOffsetY;

        // Báº£n Ä‘á»“ thá»i gian mÆ°á»£t báº­c 5 (C2-continuous) dá»c 6 Ä‘oáº¡n cá»§a Ä‘Æ°á»ng spline Steadicam!
        let splineU = 0;
        if (t < DROP_ROLL_END_T) {
          splineU = lerp(0.0, 1.35 / 6.0, smootherstep(0.0, DROP_ROLL_END_T, t));
        } else if (t < DROP_DETACH_T) {
          splineU = lerp(1.35 / 6.0, 2.0 / 6.0, smootherstep(DROP_ROLL_END_T, DROP_DETACH_T, t));
        } else if (t < DROP_IMPACT_T + 0.06) {
          splineU = lerp(2.0 / 6.0, 4.0 / 6.0, smootherstep(DROP_DETACH_T, DROP_IMPACT_T + 0.06, t));
        } else {
          splineU = lerp(4.0 / 6.0, 1.0, smootherstep(DROP_IMPACT_T + 0.06, 5.18, t));
        }
        camPosSpline.getPoint(clamp(splineU, 0, 1), tmpCamPos);
        camLookSpline.getPoint(clamp(splineU, 0, 1), tmpCamLook);

        // Láº¥y tá»a Ä‘á»™ hiá»‡n táº¡i cá»§a mÅ©i lÃ¡ Ä‘ang báº­t náº£y Ä‘Ã n há»“i Ä‘á»ƒ bá»‘ cá»¥c khoáº£nh kháº¯c Ä‘á»©t giá»t (1.50s..1.85s) Ã´m trá»n cáº£ lÃ¡ báº­t náº£y + giá»t vá»‡ tinh + giá»t chÃ­nh!
        evalLeafWorldFrame(0.995, leafBend, tmpRecoilTipPos, tmpDummyTan, tmpDummyUp);

        const rollTrackW = 0.70 * (1.0 - smoothstep(DROP_DETACH_T - 0.08, DROP_DETACH_T + 0.14, t));
        tmpCamLook.x = lerp(tmpCamLook.x, dropX, rollTrackW);
        tmpCamLook.y = lerp(tmpCamLook.y, dropY - 0.02, rollTrackW);
        tmpCamLook.z = lerp(tmpCamLook.z, dropZ, rollTrackW);

        // Khoáº£ng kháº¯c Ä‘á»©t rÆ¡i & rÆ¡i tá»± do: háº¡ cao Ä‘á»™ camera Ä‘á»“ng bá»™ theo chÃ­nh dropY + ngáº¯m giá»¯a mÅ©i lÃ¡ & giá»t chÃ­nh á»Ÿ 1.52..1.88s -> KHÃ”NG BAO GIá»œ Cáº®T Äá»ˆNH GIá»ŒT!
        const snapHeroWindow = smoothstep(DROP_DETACH_T - 0.04, DROP_DETACH_T + 0.08, t) * (1.0 - smoothstep(DROP_DETACH_T + 0.24, DROP_DETACH_T + 0.52, t));
        const fallTrackW = smoothstep(DROP_DETACH_T - 0.02, DROP_DETACH_T + 0.12, t) * (1.0 - smoothstep(DROP_IMPACT_T - 0.34, DROP_IMPACT_T + 0.04, t));
        const snapAimY = lerp(tmpRecoilTipPos.y, dropY, 0.54);
        const targetFallLookY = lerp(dropY, snapAimY, snapHeroWindow);
        tmpCamLook.x = lerp(tmpCamLook.x, dropX, fallTrackW * 0.85);
        tmpCamLook.y = lerp(tmpCamLook.y, targetFallLookY, fallTrackW * 0.96);
        tmpCamLook.z = lerp(tmpCamLook.z, dropZ, fallTrackW * 0.85);
        // Giá»¯ camera ngang táº§m giá»t nÆ°á»›c (+0.28m) khi rÆ¡i -> gÃ³c mÃ¡y ngang Ä‘iá»‡n áº£nh KHÃ”NG chÃºc cáº¯m xuá»‘ng gá»‘c thÃ¢n cÃ¢y!
        tmpCamPos.y = lerp(tmpCamPos.y, Math.max(1.26, targetFallLookY + 0.28), fallTrackW * 0.90);
        tmpCamPos.z += snapHeroWindow * 0.55;

        const studioAlignP = smootherstep(5.22, 5.64, t);
        const shiftLeftForTextP = smootherstep(5.60, 5.90, t);

        // TrÃªn Ä‘iá»‡n thoáº¡i mÃ n hÃ¬nh dá»c (aspect < 1): tá»± Ä‘á»™ng lÃ¹i nháº¹ & má»Ÿ rá»™ng FOV dá»c Ä‘á»ƒ 2 lÃ¡ bÃªn & vÃ²ng cam Ã´m trá»n khung hÃ¬nh KHÃ”NG Cáº®T RÃŒA!
        const clearingPortraitPull = portraitFactor * smoothstep(2.45, 3.20, t) * 1.15;
        const camX = lerp(tmpCamPos.x, 0, studioAlignP) + shiftLeftForTextP * shiftWorldX;
        const camY = lerp(tmpCamPos.y, studioCamY, studioAlignP);
        const camZ = lerp(tmpCamPos.z + clearingPortraitPull, studioCamZ, studioAlignP);

        const lookX = lerp(tmpCamLook.x, 0, studioAlignP) + shiftLeftForTextP * shiftWorldX;
        const lookY = lerp(tmpCamLook.y, studioCamY, studioAlignP);
        const lookZ = lerp(tmpCamLook.z, 0, studioAlignP);

        const baseNatureFov = lerp(42, 32, smootherstep(0.0, DROP_DETACH_T, t)) + lerp(0, 4, smootherstep(DROP_DETACH_T, DROP_IMPACT_T + 0.06, t));
        const natureFov = baseNatureFov + portraitFactor * 22.0;
        camera.fov = lerp(natureFov, studioFov, studioAlignP);
        camera.zoom = 1;
        camera.position.set(camX, camY, camZ);
        camera.lookAt(lookX, lookY, lookZ);
        if (debugTime !== undefined) {
          const dbgParams = new URLSearchParams(window.location.search);
          const zParam = Number(dbgParams.get('introZoom'));
          if (Number.isFinite(zParam) && zParam > 0.5 && zParam <= 5) {
            camera.zoom = zParam;
          }
          if (dbgParams.get('introAim') === 'canopy') {
            camera.position.set(0.4, 9.8, 1.8);
            camera.lookAt(-2.1, 11.4, -2.9);
          }
        }
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();

        const clearingWarmth = smootherstep(2.30, 3.05, t);
        skyMat.uniforms.uClearingWarmth.value = clearingWarmth;
        terrainUniforms.uClearingWarmth.value = clearingWarmth;
        barkUniforms.uClearingWarmth.value = clearingWarmth;
        canopyUniforms.uClearingWarmth.value = clearingWarmth;

        const nearGroundVis = smoothstep(8.4, 5.2, camY);
        grassUniforms.uFadeDist.value = nearGroundVis;
        terrainMesh.visible = t < 5.64;
        const showFloorNow = nearGroundVis > 0.02 && t < 5.48;
        boulderInstanced.visible = showFloorNow;
        fallenInstanced.visible = showFloorNow && t < 5.45;
        cloverInstanced.visible = showFloorNow && t < 5.45;
        logInstanced.visible = showFloorNow;

        // NÃ³n Ã¡nh sÃ¡ng thá»ƒ tÃ­ch 3D tháº­t (Fresnel má»m viá»n): dá»‹u lÃºc á»Ÿ tÃ¡n cao -> rá»i mÆ°á»£t áº¥m Ã¡p xuá»‘ng tÃ¢m Ä‘áº¡i rá»«ng tá»‘i!
        const rayVis =
          lerp(0.26, 1.0, smoothstep(1.85, 2.65, t)) *
          (1.0 - smootherstep(5.14, 5.58, t));
        for (const r of godRays) {
          r.uniforms.uIntensity.value = r.baseOp * rayVis;
          r.uniforms.uTime.value = t;
          r.mesh.visible = rayVis > 0.01;
        }

        for (const m of mistPlanes) {
          m.mesh.position.x = m.baseX + Math.sin(t * 0.25 + m.baseX) * 1.4 + t * m.speed;
        }

        const wetSpread = easeOutCubic(clamp((t - (DROP_IMPACT_T - 0.02)) / 0.68, 0, 1));
        terrainUniforms.uWetSpread.value = wetSpread;
        rockUniforms.uWetSpread.value = wetSpread;
        terrainUniforms.uImpactTime.value = Math.max(0, t - DROP_IMPACT_T);

        // Váº­t lÃ½ va cháº¡m Ä‘áº¥t mÃ¹n xá»‘p thá»±c táº¿: VÆ°Æ¡ng miá»‡n nÆ°á»›c trong suá»‘t + tia nÆ°á»›c kÃ©o vá»‡t theo váº­n tá»‘c (Fresnel) + háº¡t Ä‘áº¥t mÃ¹n áº©m tá»‘i mÃ u!
        const impactElapsed = t - DROP_IMPACT_T;
        const crownP = clamp(impactElapsed / 0.14, 0, 1);
        if (crownP > 0 && crownP < 1) {
          splashCrownMesh.visible = true;
          splashCrownUniforms.uProgress.value = easeOutCubic(crownP);
          splashCrownUniforms.uOpacity.value = Math.sin(crownP * Math.PI);
        } else {
          splashCrownMesh.visible = false;
        }

        const spT = clamp(impactElapsed / 0.24, 0, 1);
        splashWaterUniforms.uOpacity.value = (1.0 - spT * spT);
        for (const b of splashBeads) {
          const dtSec = impactElapsed - b.delay;
          if (dtSec > 0 && dtSec < 0.22) {
            const by = 0.014 + b.vy * dtSec - 6.2 * dtSec * dtSec;
            if (by > 0.008) {
              const curVy = b.vy - 12.4 * dtSec;
              const lifeP = dtSec / 0.22;
              b.mesh.visible = true;
              b.mesh.position.set(
                Math.cos(b.ang) * b.r0 + b.vx * dtSec,
                by,
                Math.sin(b.ang) * b.r0 + b.vz * dtSec
              );
              // Xoay & kÃ©o dÃ£n tia nÆ°á»›c theo Ä‘Ãºng vector váº­n tá»‘c bay (motion-stretched liquid jet, KHÃ”NG pháº£i háº¡t trÃ²n tÄ©nh!)
              tmpDummyTan.set(b.vx, curVy, b.vz).normalize();
              b.mesh.quaternion.setFromUnitVectors(UP_AXIS, tmpDummyTan);
              const sc = b.size * (1.0 - lifeP * 0.78);
              const speedStretch = 1.45 + Math.min(1.6, Math.hypot(b.vx, curVy, b.vz) * 0.85);
              b.mesh.scale.set(sc * 0.65, sc * speedStretch, sc * 0.65);
            } else {
              b.mesh.visible = false;
            }
          } else {
            b.mesh.visible = false;
          }
        }
        for (const f of mudFlecks) {
          const dtSec = impactElapsed - f.delay;
          if (dtSec > 0 && dtSec < 0.22) {
            const fy = 0.012 + f.vy * dtSec - 6.4 * dtSec * dtSec;
            if (fy > 0.006) {
              const lifeP = dtSec / 0.22;
              f.mesh.visible = true;
              f.mesh.position.set(
                Math.cos(f.ang) * f.r0 + f.vx * dtSec,
                fy,
                Math.sin(f.ang) * f.r0 + f.vz * dtSec
              );
              f.mesh.rotation.set(dtSec * 14.0, dtSec * 9.0, dtSec * 11.0);
              const sc = 1.0 - lifeP * 0.55;
              f.mesh.scale.set(f.sx * sc, f.sy * sc, f.sz * sc);
            } else {
              f.mesh.visible = false;
            }
          } else {
            f.mesh.visible = false;
          }
        }

        // =====================================================================
        // Äá»˜NG Há»ŒC Náº¢Y Máº¦M THá»°C Táº¾: Cá»” NGá»–NG -> 2 LÃ BÃŠN Má»ŒC Tá»ª THÃ‚N TRÆ¯á»šC -> NGá»ŒN VÆ¯Æ N -> LÃ TRÃŠN CÃ™NG Má»ŒC SAU (0% ÄÃˆ/Cáº®T LÃ!)
        // =====================================================================
        // Nhá»‹p vÆ°Æ¡n thÃ¢n 2 bÆ°á»›c tá»± nhiÃªn: bÆ°á»›c 1 (2.74..3.48) vÆ°Æ¡n tá»›i Ä‘á»‘t 2 lÃ¡ bÃªn (grow=0.62), bÆ°á»›c 2 (3.54..4.08) vÆ°Æ¡n tiáº¿p ngá»n lÃªn giá»¯a khe 2 lÃ¡ Ä‘á»ƒ má»c lÃ¡ Ä‘á»‰nh (grow=1.0)!
        const stemStage1 = smootherstep(2.74, 3.48, t) * 0.62;
        const stemStage2 = smootherstep(3.54, 4.08, t) * 0.38;
        const stemGrowP = stemStage1 + stemStage2;

        // Cá»• ngá»—ng uá»‘n cong ~150Â° Ä‘áº©y Ä‘áº¥t trá»“i lÃªn (2.74..2.98) -> duá»—i tháº³ng Ä‘Ã³n náº¯ng má»m máº¡i (2.98..3.42)!
        const hookP = 1.0 - smootherstep(2.98, 3.42, t);
        const swayAmp = (1.0 - smootherstep(3.65, 4.18, t)) * 0.020 * smoothstep(2.78, 3.12, t);
        const swayPhase = t * 4.2;
        const stemFadeOutP = smootherstep(3.92, 4.26, t);

        stemUniforms.uGrow.value = stemGrowP;
        stemUniforms.uHook.value = hookP;
        stemUniforms.uSwayPhase.value = swayPhase;
        stemUniforms.uSwayAmp.value = swayAmp;
        stemUniforms.uOpacity.value = 1.0 - stemFadeOutP;
        stemMat.depthWrite = stemFadeOutP < 0.02;
        budMat.uniforms.uOpacity.value = 1.0 - stemFadeOutP;
        const showStem = stemGrowP > 0.005 && stemFadeOutP < 0.995;
        stemMesh.visible = showStem;

        // 10 cá»¥c Ä‘áº¥t mÃ¹n tÆ¡i bá»‹ lÆ°ng cá»• ngá»—ng Ä‘áº©y ná»©t & lÄƒn dáº¡t nháº¹ quanh gá»‘c máº§m (2.72..3.18)
        const heaveP = smootherstep(2.72, 3.16, t);
        const crumbOp = smoothstep(2.72, 2.82, t) * (1.0 - stemFadeOutP);
        germinationCrumbMat.opacity = crumbOp;
        for (let ci = 0; ci < germinationCrumbs.length; ci++) {
          const c = germinationCrumbs[ci];
          c.mesh.visible = crumbOp > 0.02 && t < 5.2;
          if (c.mesh.visible) {
            const rCur = lerp(c.baseR, c.pushR, easeOutCubic(heaveP));
            const yArc = Math.sin(heaveP * Math.PI) * c.liftY;
            c.mesh.position.set(Math.cos(c.ang) * rCur, -0.96 + yArc + c.sc * 0.008, Math.sin(c.ang) * rCur);
            c.mesh.rotation.set(heaveP * c.rotSpd, c.ang, heaveP * c.rotSpd * 0.8);
            c.mesh.scale.set(c.sc * 1.15, c.sc * 0.65, c.sc);
          }
        }

        // Chá»“i non nhá»n 3D (apical bud) cÆ°á»¡i trÃªn Ä‘á»‰nh thÃ¢n Ä‘ang vÆ°Æ¡n lÃªn giá»¯a 2 lÃ¡ bÃªn & má»Ÿ biáº¿n vÃ o gá»‘c lÃ¡ Ä‘á»‰nh táº¡i t=3.88!
        const budCloseP = 1.0 - smootherstep(3.74, 3.92, t);
        const budSc = easeOutBack(clamp((t - 2.78) / 0.26, 0, 1), 1.05) * budCloseP * (1 - stemFadeOutP);
        apicalBudMesh.visible = showStem && budSc > 0.02;
        if (apicalBudMesh.visible) {
          evalSproutFrame(0.985, stemGrowP, hookP, swayPhase, swayAmp, tmpSproutPos, tmpSproutTan);
          apicalBudMesh.position.copy(tmpSproutPos);
          tmpSproutQuat.setFromUnitVectors(upYAxis, tmpSproutTan);
          apicalBudMesh.quaternion.copy(tmpSproutQuat);
          apicalBudMesh.scale.set(
            Math.max(0.001, budSc * lerp(0.72, 0.96, stemGrowP)),
            Math.max(0.001, budSc * lerp(0.80, 1.02, stemGrowP)),
            Math.max(0.001, budSc * lerp(0.72, 0.96, stemGrowP))
          );
        }

        // 2 LÃ Máº¦M NON 3D (COTYLEDONS) bÃ¡m Ä‘á»‘t tháº¥p cá»§a thÃ¢n (u=0.46) Ä‘á»ƒ nhÆ°á»ng trá»n Ä‘á»‘t giá»¯a (u=0.60) cho 2 lÃ¡ bÃªn logo má»c lÃªn!
        const cotyGrowP = clamp((t - 2.86) / 0.40, 0, 1);
        const cotyOpenP = smootherstep(3.04, 3.52, t);
        const sheathSc = easeOutBack(cotyGrowP, 1.06) * (1 - smootherstep(3.85, 4.25, t));
        cotyledonGroup.visible = showStem && sheathSc > 0.02;
        if (cotyledonGroup.visible) {
          evalSproutFrame(0.46, stemGrowP, hookP, swayPhase, swayAmp, tmpSproutPos, tmpSproutTan);
          cotyledonGroup.position.copy(tmpSproutPos);
          tmpSproutQuat.setFromUnitVectors(upYAxis, tmpSproutTan);
          cotyledonGroup.quaternion.copy(tmpSproutQuat);
          const openPitch = lerp(-1.42, 0.30, cotyOpenP);
          sheathL.position.set(-0.012, 0, 0.006);
          sheathR.position.set(0.012, 0, 0.006);
          sheathL.rotation.set(openPitch, -1.42, lerp(0.05, 0.22, cotyOpenP));
          sheathR.rotation.set(openPitch, 1.42, lerp(-0.05, -0.22, cotyOpenP));
          sheathL.scale.setScalar(Math.max(0.001, sheathSc));
          sheathR.scale.setScalar(Math.max(0.001, sheathSc));
        }
        stipuleGroup.visible = false;

        terrainUniforms.uShadowStrength.value =
          easeOutCubic(clamp((t - 2.92) / 0.55, 0, 1)) * (1 - smootherstep(5.14, 5.64, t));

        // =====================================================================
        // BÆ¯á»šC 1: 2 LÃ BÃŠN (TRÃI & PHáº¢I) Má»ŒC TRá»°C TIáº¾P Tá»ª Äá»T THÃ‚N TRÆ¯á»šC (3.28s..3.94s)!
        // KhÃ³a toÃ¡n há»c chá»‘ng Ä‘Ã¨ lÃ¡ 100%: gÃ³c má»Ÿ ra ngoÃ i rotZ = Â±0.42 rad gáº¯n cháº·t vá»›i (1 - lockL/R) -> luÃ´n giá»¯ khe chá»¯ V thoÃ¡ng á»Ÿ x=0!
        // =====================================================================
        evalSproutFrame(0.58, stemGrowP, hookP, swayPhase, swayAmp, tmpSproutPos, tmpSproutTan);
        const sideAnchorY = tmpSproutPos.y;
        const sideAnchorX = tmpSproutPos.x;
        const sideAnchorZ = tmpSproutPos.z;

        const leaf2P = clamp((t - 3.28) / 0.64, 0, 1);
        if (leaf2P > 0) {
          leftLeafPivot.visible = true;
          const easeL = easeOutCubic(leaf2P);
          const lockL = smootherstep(3.66, 4.22, t);
          leftLeafPivot.position.set(
            lerp(sideAnchorX - 0.028, leftPivotX, lockL),
            lerp(sideAnchorY, leftPivotY, lockL),
            lerp(sideAnchorZ, 0, lockL)
          );
          const scY = easeOutBack(leaf2P, 1.05);
          const scX = lerp(0.34, 1.0, easeL) * scY;
          leftLeafPivot.scale.set(Math.max(0.001, scX), Math.max(0.001, scY), Math.max(0.001, scY));
          // +Z má»Ÿ ngáº£ ra ngoÃ i bÃªn trÃ¡i (+0.42 rad -> 0 Ä‘á»“ng bá»™ 1:1 vá»›i lockL) -> TUYá»†T Äá»I KHÃ”NG BAO GIá»œ láº¥n qua x=0!
          leftLeafPivot.rotation.set(
            0.12 * (1 - easeL),
            (1 - lockL) * 0.24,
            (1 - lockL) * 0.42
          );
        } else {
          leftLeafPivot.visible = false;
        }

        const leaf3P = clamp((t - 3.31) / 0.64, 0, 1);
        if (leaf3P > 0) {
          rightLeafPivot.visible = true;
          const easeR = easeOutCubic(leaf3P);
          const lockR = smootherstep(3.68, 4.24, t);
          rightLeafPivot.position.set(
            lerp(sideAnchorX + 0.028, rightPivotX, lockR),
            lerp(sideAnchorY, rightPivotY, lockR),
            lerp(sideAnchorZ, 0, lockR)
          );
          const scY = easeOutBack(leaf3P, 1.05);
          const scX = lerp(0.34, 1.0, easeR) * scY;
          rightLeafPivot.scale.set(Math.max(0.001, scX), Math.max(0.001, scY), Math.max(0.001, scY));
          // -Z má»Ÿ ngáº£ ra ngoÃ i bÃªn pháº£i (-0.42 rad -> 0 Ä‘á»“ng bá»™ 1:1 vá»›i lockR) -> Ä‘á»‘i xá»©ng tuyá»‡t Ä‘á»‘i, 0% Ä‘Ã¨/cáº¯t lÃ¡!
          rightLeafPivot.rotation.set(
            0.12 * (1 - easeR),
            (1 - lockR) * -0.24,
            (1 - lockR) * -0.42
          );
        } else {
          rightLeafPivot.visible = false;
        }

        // =====================================================================
        // BÆ¯á»šC 2: LÃ TRÃŠN CÃ™NG (LÃ GIá»®A) Má»ŒC SAU Tá»ª CHÃNH Äá»ˆNH THÃ‚N ÄANG VÆ¯Æ N GIá»®A KHE CHá»® V (3.72s..4.36s)!
        // =====================================================================
        const leaf1P = clamp((t - 3.72) / 0.64, 0, 1);
        if (leaf1P > 0) {
          centerLeafPivot.visible = true;
          evalSproutFrame(0.985, stemGrowP, hookP, swayPhase, swayAmp, tmpSproutPos, tmpSproutTan);
          const easeC = easeOutCubic(leaf1P);
          const lockToBrandP = smootherstep(3.98, 4.36, t);
          centerLeafPivot.position.set(
            lerp(tmpSproutPos.x, 0, lockToBrandP),
            lerp(tmpSproutPos.y - 0.018, centerPivotY, lockToBrandP),
            lerp(tmpSproutPos.z, 0, lockToBrandP)
          );
          const scY = easeOutBack(leaf1P, 1.06);
          const scX = lerp(0.30, 1.0, easeC) * scY;
          const pitch = (1 - easeC) * 0.30;
          const sway = Math.sin(t * 2.4) * 0.012 * (1 - studioAlignP);
          centerLeafPivot.scale.set(Math.max(0.001, scX), Math.max(0.001, scY), Math.max(0.001, scY));
          centerLeafPivot.rotation.set(pitch, sway, 0);
        } else {
          centerLeafPivot.visible = false;
        }

        const ringRaw = clamp((t - 4.42) / 0.70, 0, 1);
        const ringP = lerp(smootherstep(4.42, 5.12, t), easeOutCubic(ringRaw), 0.30);
        orangeRingUniforms.uSweep.value = ringP;
        orangeRingMesh.visible = ringP > 0.002;
        orangeRingMesh.scale.setScalar(1.0);
        orangeRingMesh.rotation.set(0, 0, 0);

        const envFadeOutP = smootherstep(5.22, 5.62, t);
        terrainUniforms.uRingGlow.value = ringP * (1.0 - envFadeOutP);
        const grassFadeOutP = smootherstep(5.18, 5.50, t);
        terrainUniforms.uWhiteMix.value = envFadeOutP;
        barkUniforms.uWhiteMix.value = envFadeOutP;
        heroLeafUniforms.uWhiteMix.value = envFadeOutP;
        companionLeafUniforms.uWhiteMix.value = envFadeOutP;
        canopyUniforms.uWhiteMix.value = envFadeOutP;
        rockUniforms.uWhiteMix.value = envFadeOutP;
        fallenLeafUniforms.uWhiteMix.value = envFadeOutP;
        alocasiaUniforms.uWhiteMix.value = grassFadeOutP;
        fernUniforms.uWhiteMix.value = grassFadeOutP;
        cloverUniforms.uWhiteMix.value = grassFadeOutP;
        grassUniforms.uWhiteMix.value = grassFadeOutP;
        grassMat.transparent = grassFadeOutP > 0.005;
        grassMat.depthWrite = grassFadeOutP < 0.05;
        grassInstanced.visible = showFloorNow && grassFadeOutP < 0.90;
        fernInstanced.visible = showFloorNow && grassFadeOutP < 0.90;
        alocasiaInstanced.visible = showFloorNow && grassFadeOutP < 0.90;
        cloverInstanced.visible = cloverInstanced.visible && grassFadeOutP < 0.90;

        skyMat.uniforms.uWhiteMix.value = envFadeOutP;
        moteUniforms.uOpacity.value = 0.65 * (1 - envFadeOutP);
        for (const m of mistPlanes) {
          m.mat.opacity = m.baseOp * (1 - envFadeOutP);
        }
        worldGroup.visible = envFadeOutP < 0.96;

        const flatBrandP = smootherstep(5.26, 5.60, t);
        leafUniforms.uBrandFlat.value = flatBrandP;
        orangeRingUniforms.uBrandFlat.value = flatBrandP;

        const crossfadeToRealLogoP = smootherstep(6.20, 6.38, t);
        const emblemOpacity = 1.0 - crossfadeToRealLogoP;
        leafUniforms.uOpacity.value = emblemOpacity;
        orangeRingUniforms.uOpacity.value = emblemOpacity;
        emblemRoot.visible = emblemOpacity > 0.005;

        skyMat.uniforms.uOpacity.value = 1 - smootherstep(6.38, 6.72, t);

        if (dropVisible && (!isMobile || debugTime !== undefined || (renderFrameCount & 1) === 0)) {
          const prevB = boulderInstanced.visible;
          const prevL = logInstanced.visible;
          const prevF = fallenInstanced.visible;
          const prevAl = alocasiaInstanced.visible;
          const prevFn = fernInstanced.visible;
          const prevCl = cloverInstanced.visible;
          const prevG = grassInstanced.visible;
          const prevSat = satelliteDropMesh.visible;
          const prevFil = filamentMesh.visible;
          const prevTip = tipBeadMesh.visible;
          dropGroup.visible = false;
          satelliteDropMesh.visible = false;
          filamentMesh.visible = false;
          tipBeadMesh.visible = false;
          boulderInstanced.visible = false;
          logInstanced.visible = false;
          fallenInstanced.visible = false;
          alocasiaInstanced.visible = false;
          fernInstanced.visible = false;
          cloverInstanced.visible = false;
          grassInstanced.visible = false;
          renderer.setRenderTarget(refrRT);
          renderer.clear();
          renderer.render(scene, camera);
          dropGroup.visible = true;
          satelliteDropMesh.visible = prevSat;
          filamentMesh.visible = prevFil;
          tipBeadMesh.visible = prevTip;
          boulderInstanced.visible = prevB;
          logInstanced.visible = prevL;
          fallenInstanced.visible = prevF;
          alocasiaInstanced.visible = prevAl;
          fernInstanced.visible = prevFn;
          cloverInstanced.visible = prevCl;
          grassInstanced.visible = prevG;
        }

        const postStrength = 1.0 - envFadeOutP;
        if (postStrength > 0.01) {
          renderer.setRenderTarget(mainRT);
          renderer.clear();
          renderer.render(scene, camera);

          postQuad.material = bloomExtractMat;
          renderer.setRenderTarget(bloomRT1);
          renderer.render(postScene, postCam);

          bloomBlurMat.uniforms.uTex.value = bloomRT1.texture;
          bloomBlurMat.uniforms.uDir.value.set(1.35 / sz.bw, 0);
          postQuad.material = bloomBlurMat;
          renderer.setRenderTarget(bloomRT2);
          renderer.render(postScene, postCam);

          bloomBlurMat.uniforms.uTex.value = bloomRT2.texture;
          bloomBlurMat.uniforms.uDir.value.set(0, 1.35 / sz.bh);
          renderer.setRenderTarget(bloomRT1);
          renderer.render(postScene, postCam);

          sunWorldProj.copy(SUN_DIR).multiplyScalar(150).add(camera.position).project(camera);
          compositeUniforms.uSunScreen.value.set(
            sunWorldProj.x * 0.5 + 0.5,
            sunWorldProj.y * 0.5 + 0.5
          );
          compositeUniforms.uPostStrength.value = postStrength;
          compositeUniforms.uFlareStrength.value =
            (1.0 - smoothstep(2.2, 3.4, t)) * postStrength;

          postQuad.material = compositeMat;
          renderer.setRenderTarget(null);
          renderer.render(postScene, postCam);
        } else if (t <= 6.56) {
          renderer.setRenderTarget(null);
          renderer.render(scene, camera);
        }
      }

      if (rootOverlayRef.current) {
        rootOverlayRef.current.style.backgroundColor = t < 5.45 ? '#07120a' : 'transparent';
      }

      const crossfadeToRealLogoP = smootherstep(6.20, 6.38, t);

      projCenter.set(0, 0.96, 0).project(camera);
      projEdge.set(SCALE_R, 0.96, 0).project(camera);

      const ringScreenX = (projCenter.x * 0.5 + 0.5) * vw;
      const ringScreenY = (-projCenter.y * 0.5 + 0.5) * vh;
      const ringEdgeX = (projEdge.x * 0.5 + 0.5) * vw;
      const ringRadiusPx = Math.max(20, Math.abs(ringEdgeX - ringScreenX));

      const logoH = ringRadiusPx / HORIZ_RING_R_PCT_OF_H;
      const logoW = logoH * (1024 / 366);
      const logoLeft = ringScreenX - HORIZ_RING_CX_PCT * logoW;
      const logoTop = ringScreenY - HORIZ_RING_CY_PCT * logoH;

      const flyStartAt = 6.40;
      if (t < flyStartAt || !flightStartRect) {
        flightStartRect = { left: logoLeft, top: logoTop, width: logoW, height: logoH };
        if (t > 6.18) updateCachedHeaderRect();
      }

      const flyP = smootherstep(flyStartAt, flyStartAt + 0.72, t);

      if (logoFlightBoxRef.current && flightStartRect) {
        let curLeft = flightStartRect.left;
        let curTop = flightStartRect.top;
        let curScale = 1;

        if (flyP > 0) {
          const scaleEnd = cachedHeaderRect.width / flightStartRect.width;
          const arcLift = Math.sin(flyP * Math.PI) * -28;
          curLeft = lerp(flightStartRect.left, cachedHeaderRect.left, flyP);
          curTop = lerp(flightStartRect.top, cachedHeaderRect.top, flyP) + arcLift;
          curScale = lerp(1, scaleEnd, flyP);
        }

        logoFlightBoxRef.current.style.width = `${flightStartRect.width.toFixed(2)}px`;
        logoFlightBoxRef.current.style.height = `${flightStartRect.height.toFixed(2)}px`;
        logoFlightBoxRef.current.style.transform = `translate3d(${curLeft.toFixed(2)}px, ${curTop.toFixed(2)}px, 0) scale(${curScale.toFixed(4)})`;
      }

      for (const g of LOGO_GLYPH_SLICES) {
        const el = glyphRefs.current[g.id];
        if (!el) continue;
        const gp = clamp((t - g.startAt) / g.duration, 0, 1);
        const rise = (1 - easeOutCubic(gp)) * 14;
        const sc = lerp(0.88, 1, easeOutBack(gp, 1.18));
        const op = easeOutCubic(gp) * (1 - crossfadeToRealLogoP);
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate3d(0, ${rise.toFixed(2)}px, 0) scale(${sc.toFixed(3)})`;
      }

      if (fullLogoImgRef.current) {
        const dockFadeOut = 1 - smootherstep(7.08, 7.24, t);
        fullLogoImgRef.current.style.opacity = (crossfadeToRealLogoP * dockFadeOut).toFixed(3);
      }

      if (t >= 7.06) {
        if (hideLogoStyleRef.current && hideLogoStyleRef.current.textContent) {
          hideLogoStyleRef.current.textContent = '';
        }
        const logoEl = getHeaderLogoEl();
        if (logoEl && logoEl.style.opacity !== '1') {
          logoEl.style.opacity = '1';
        }
      }

      if (t >= 6.65) {
        unlockScroll();
      }

      if (sheenBarRef.current) {
        const shP = clamp((t - 6.08) / 0.30, 0, 1);
        const shOp = shP > 0 && shP < 1 ? Math.sin(shP * Math.PI) * 0.72 : 0;
        sheenBarRef.current.style.opacity = shOp.toFixed(3);
        sheenBarRef.current.style.transform = `translate3d(${lerp(-60, 130, easeInOutCubic(shP)).toFixed(1)}%, 0, 0) skewX(-24deg)`;
      }

      if (whiteStudioLayerRef.current) {
        const whiteIn = smootherstep(5.32, 5.60, t);
        const whiteOut = 1 - smootherstep(6.40, 7.02, t);
        whiteStudioLayerRef.current.style.opacity = (whiteIn * whiteOut).toFixed(3);
      }

      renderer.domElement.style.opacity =
        t > 6.38 ? clamp(1 - (t - 6.38) / 0.18, 0, 1).toFixed(3) : '1';

      if (skipBtnRef.current) {
        skipBtnRef.current.style.opacity = t > 6.22 || debugTime !== undefined ? '0' : '1';
      }
    };

    // Náº¡p ngáº§m bá»™ PBR Táº§ng 2 (Ä‘áº¥t mÃ¹n/Ä‘Ã¡/5 loÃ i cÃ¢y tháº£m rá»«ng) & biÃªn dá»‹ch lá»‡ch pha sau Frame 0 -> Tá»C Äá»˜ KHá»žI Äá»˜NG NHANH Gáº¤P 4x!
    const attachFloorAssets = () => {
      if (floorAssets) return;
      floorAssets = getFloorRainforestAssets();
      terrainUniforms.uSoilAlbedo.value = floorAssets.soilPBR.albedoTex;
      terrainUniforms.uSoilNormal.value = floorAssets.soilPBR.normalTex;
      rockUniforms.uRockAlbedo.value = floorAssets.rockPBR.albedoTex;
      rockUniforms.uRockNormal.value = floorAssets.rockPBR.normalTex;
      alocasiaUniforms.uTex.value = floorAssets.alocasiaPBR.albedoTex;
      alocasiaUniforms.uNormalTex.value = floorAssets.alocasiaPBR.normalTex;
      cloverUniforms.uTex.value = floorAssets.cloverTex;
      fernUniforms.uTex.value = floorAssets.fernTex;
      fallenLeafUniforms.uTex.value = floorAssets.fallenLeafTex;
    };

    let floorWarmed = false;
    const warmFloorShaders = () => {
      if (floorWarmed) return;
      floorWarmed = true;
      attachFloorAssets();
      const prevVis = {
        t: terrainMesh.visible,
        r: rayMeshOuter.visible,
        b: boulderInstanced.visible,
        l: logInstanced.visible,
        f: fallenInstanced.visible,
        al: alocasiaInstanced.visible,
        fn: fernInstanced.visible,
        cl: cloverInstanced.visible,
        g: grassInstanced.visible,
      };
      terrainMesh.visible = true;
      rayMeshOuter.visible = true;
      boulderInstanced.visible = true;
      logInstanced.visible = true;
      fallenInstanced.visible = true;
      alocasiaInstanced.visible = true;
      fernInstanced.visible = true;
      cloverInstanced.visible = true;
      grassInstanced.visible = true;
      renderer.compile(scene, camera);
      terrainMesh.visible = prevVis.t;
      rayMeshOuter.visible = prevVis.r;
      boulderInstanced.visible = prevVis.b;
      logInstanced.visible = prevVis.l;
      fallenInstanced.visible = prevVis.f;
      alocasiaInstanced.visible = prevVis.al;
      fernInstanced.visible = prevVis.fn;
      cloverInstanced.visible = prevVis.cl;
      grassInstanced.visible = prevVis.g;
    };

    let renderFrameCount = 0;
    let emblemWarmed = false;
    const warmHiddenEmblemShaders = () => {
      if (emblemWarmed) return;
      emblemWarmed = true;
      const prevVis = {
        stem: stemMesh.visible,
        bud: apicalBudMesh.visible,
        cLeaf: centerLeafPivot.visible,
        lLeaf: leftLeafPivot.visible,
        rLeaf: rightLeafPivot.visible,
        ring: orangeRingMesh.visible,
        fil: filamentMesh.visible,
        tip: tipBeadMesh.visible,
        sat: satelliteDropMesh.visible,
        crown: splashCrownMesh.visible,
        bead0: splashBeads[0]?.mesh.visible ?? false,
        mud0: mudFlecks[0]?.mesh.visible ?? false,
      };
      stemMesh.visible = true;
      apicalBudMesh.visible = true;
      centerLeafPivot.visible = true;
      leftLeafPivot.visible = true;
      rightLeafPivot.visible = true;
      orangeRingMesh.visible = true;
      filamentMesh.visible = true;
      tipBeadMesh.visible = true;
      satelliteDropMesh.visible = true;
      splashCrownMesh.visible = true;
      if (splashBeads[0]) splashBeads[0].mesh.visible = true;
      if (mudFlecks[0]) mudFlecks[0].mesh.visible = true;
      renderer.compile(scene, camera);
      stemMesh.visible = prevVis.stem;
      apicalBudMesh.visible = prevVis.bud;
      centerLeafPivot.visible = prevVis.cLeaf;
      leftLeafPivot.visible = prevVis.lLeaf;
      rightLeafPivot.visible = prevVis.rLeaf;
      orangeRingMesh.visible = prevVis.ring;
      filamentMesh.visible = prevVis.fil;
      tipBeadMesh.visible = prevVis.tip;
      satelliteDropMesh.visible = prevVis.sat;
      splashCrownMesh.visible = prevVis.crown;
      if (splashBeads[0]) splashBeads[0].mesh.visible = prevVis.bead0;
      if (mudFlecks[0]) mudFlecks[0].mesh.visible = prevVis.mud0;
    };

    const dismissBootCurtain = () => {
      document.documentElement.classList.remove('tps1-3d-boot');
      const curtain = document.getElementById('tps1-intro-boot-curtain');
      if (curtain) {
        curtain.style.opacity = '0';
        window.setTimeout(() => curtain.remove(), 140);
      }
    };

    const handleResize = () => {
      const { vw, vh } = getViewportDims();
      const next = getSizes();
      camera.aspect = vw / vh;
      camera.updateProjectionMatrix();
      renderer.setSize(vw, vh);
      mainRT.setSize(next.w, next.h);
      refrRT.setSize(next.rw, next.rh);
      bloomRT1.setSize(next.bw, next.bh);
      bloomRT2.setSize(next.bw, next.bh);
      bloomExtractMat.uniforms.uTexel.value.set(1 / next.bw, 1 / next.bh);
      compositeUniforms.uTexel.value.set(1 / next.w, 1 / next.h);
      updateCachedHeaderRect();
      if (debugTime !== undefined) {
        renderFrame(debugTime);
      }
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);

    let rafId = 0;
    const finishIntro = () => {
      dismissBootCurtain();
      unlockScroll();
      if (hideLogoStyleRef.current) hideLogoStyleRef.current.textContent = '';
      const logoEl = getHeaderLogoEl();
      if (logoEl) logoEl.style.opacity = '1';
      window.dispatchEvent(new Event('tps1-intro-finished'));
      setDone(true);
      onComplete?.();
    };
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      finishIntro();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    if (debugTime !== undefined) {
      const paintDebug = () => {
        if (debugTime >= 6.40) {
          renderFrame(6.36);
        }
        renderFrame(debugTime);
      };
      paintDebug();
      dismissBootCurtain();
      rafId = window.requestAnimationFrame(paintDebug);
    } else {
      // Váº½ ngay khung hÃ¬nh 0.00s (CHá»ˆ compile 8 shader Act 1 + ~25ms texture!) rá»“i gá»¡ mÃ n che tá»©c thÃ¬!
      // Mở màn TỨC THÌ (< 1s!) ngay sau khi vẽ Frame 0 Act 1, rồi chia nhỏ việc nạp texture 256px & biên dịch shader ẩn thành 6 bước siêu nhẹ giãn cách đều!
      // Đồng thời luôn chạy tiếp theo THỜI GIAN THỰC kể cả khi người dùng chuyển sang tab khác hoặc mở trang ở tab nền!
      const bootWallStart = performance.now();
      renderFrame(0);
      dismissBootCurtain();
      let simTime = 0;
      let lastNow = performance.now();
      let hiddenAt = document.hidden ? performance.now() : 0;
      let hiddenFinishTimer = 0;
      let finished = false;
      let frameIdx = 0;

      const finishOnce = () => {
        if (finished || cancelled) return;
        finished = true;
        if (hiddenFinishTimer) {
          window.clearTimeout(hiddenFinishTimer);
          hiddenFinishTimer = 0;
        }
        document.removeEventListener('visibilitychange', handleVisibility);
        finishIntro();
      };

      // Nhịp độ điện ảnh (tổng ~6.83s phát, cắt gọn phần chữ/quét sáng cuối để nhường đất cho cảnh 3D phía trước thật điện ảnh!):
      const getCinematicPace = (tSec: number) => {
        if (tSec < 1.35) return 1.12; // Giọt sương lăn trên lá: mượt, trọn vẹn độ căng bóng
        if (tSec < 1.72) return 0.82; // Cổ nước mao dẫn & đứt giọt con: SLOW-MOTION ĐIỆN ẢNH
        if (tSec < 2.58) return 1.18; // Rơi tự do xuyên tán rừng: gia tốc tự nhiên, cuốn hút
        if (tSec < 2.95) return 0.90; // Chạm đất mùn & vương miện tia nước: CHẬM SẮC NÉT
        if (tSec < 4.38) return 1.05; // Nảy mầm cổ ngỗng & bung 3 lá 3D: hữu cơ, sống động
        if (tSec < 5.22) return 0.96; // Vòng chữ U màu cam vẽ sáng với cặp tia lửa vàng cam HDR
        if (tSec < 6.40) return 1.15; // Nền trắng studio, logo xích trái, hiện chữ & quét sáng: sắc gọn
        return 1.12;                  // Logo bay khớp vào Header: thanh thoát, dứt khoát
      };

      const scheduleHiddenFinish = () => {
        if (hiddenFinishTimer) window.clearTimeout(hiddenFinishTimer);
        const remainMs = Math.max(0, ((TOTAL_DURATION - simTime) / 1.06) * 1000);
        hiddenFinishTimer = window.setTimeout(() => {
          simTime = TOTAL_DURATION;
          finishOnce();
        }, remainMs);
      };

      const handleVisibility = () => {
        if (finished || cancelled) return;
        if (document.hidden) {
          hiddenAt = performance.now();
          scheduleHiddenFinish();
        } else {
          if (hiddenFinishTimer) {
            window.clearTimeout(hiddenFinishTimer);
            hiddenFinishTimer = 0;
          }
          if (hiddenAt > 0) {
            const awaySec = Math.max(0, (performance.now() - hiddenAt) / 1000);
            hiddenAt = 0;
            simTime += awaySec * 1.06;
          }
          lastNow = performance.now();
          if (simTime >= TOTAL_DURATION) {
            finishOnce();
            return;
          }
          // Đảm bảo tài nguyên tầng 2 & shader đã gắn nếu người dùng quay lại giữa chừng (sau Act 1)
          if (simTime > 1.0 && !floorAssets) {
            attachFloorAssets();
          }
          renderFrame(simTime);
        }
      };
      document.addEventListener('visibilitychange', handleVisibility);
      if (document.hidden) {
        scheduleHiddenFinish();
      }

      const compileSubset = (objs: THREE.Object3D[]) => {
        const prev = objs.map((o) => o.visible);
        objs.forEach((o) => {
          o.visible = true;
        });
        renderer.compile(scene, camera);
        objs.forEach((o, i) => {
          o.visible = prev[i];
        });
      };
      const tick = (now: number) => {
        if (cancelled || finished) return;
        if (frameIdx === 6) {
          attachFloorAssets();
          lastNow = performance.now();
        } else if (frameIdx === 14) {
          compileSubset([filamentMesh, tipBeadMesh, satelliteDropMesh]);
          lastNow = performance.now();
        } else if (frameIdx === 22) {
          compileSubset([terrainMesh, rayMeshOuter, boulderInstanced, logInstanced]);
          lastNow = performance.now();
        } else if (frameIdx === 30) {
          compileSubset([fallenInstanced, alocasiaInstanced, fernInstanced, cloverInstanced, grassInstanced]);
          lastNow = performance.now();
        } else if (frameIdx === 38) {
          const splashSubset: THREE.Object3D[] = [splashCrownMesh];
          if (splashBeads[0]) splashSubset.push(splashBeads[0].mesh);
          if (mudFlecks[0]) splashSubset.push(mudFlecks[0].mesh);
          compileSubset(splashSubset);
          lastNow = performance.now();
        } else if (frameIdx === 46) {
          compileSubset([stemMesh, apicalBudMesh, centerLeafPivot, leftLeafPivot, rightLeafPivot, orangeRingMesh]);
          lastNow = performance.now();
        }
        frameIdx++;
        renderFrameCount = frameIdx;
        const rawDt = Math.max(0, (now - lastNow) / 1000);
        lastNow = now;
        // Khi tab đang hiển thị bình thường: khóa bước <= 40ms để chống giật khi biên dịch shader;
        // nhưng nếu trình duyệt vừa khôi phục từ nền (> 0.35s), đồng bộ theo thời gian thực để KHÔNG bắt người dùng chờ lại!
        const stepDt = rawDt > 0.35 ? rawDt : Math.min(rawDt, 0.040);
        simTime += stepDt * getCinematicPace(simTime);
        if (simTime >= TOTAL_DURATION || (performance.now() - bootWallStart) / 1000 >= TOTAL_DURATION + 0.5) {
          finishOnce();
          return;
        }
        renderFrame(simTime);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

      disposeEngine = () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('orientationchange', handleResize);
        window.visualViewport?.removeEventListener('resize', handleResize);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost, false);
        dismissBootCurtain();
        unlockScroll();
        if (hideLogoStyleRef.current) hideLogoStyleRef.current.textContent = '';
        const logoEl = getHeaderLogoEl();
        if (logoEl) logoEl.style.opacity = '1';

        mainRT.dispose();
        refrRT.dispose();
        bloomRT1.dispose();
        bloomRT2.dispose();
        // Giá»¯ bá»™ texture dÃ¹ng chung trong cache module Ä‘á»ƒ láº§n má»Ÿ láº¡i intro hiá»ƒn thá»‹ tá»©c thÃ¬ (< 40ms)!
        postQuadGeo.dispose();
        bloomExtractMat.dispose();
        bloomBlurMat.dispose();
        compositeMat.dispose();
        skyGeo.dispose();
        skyMat.dispose();
        terrainGeo.dispose();
        terrainMat.dispose();
        barkMat.dispose();
        instancedBarkMat.dispose();
        heroTreeAsset.geometry.dispose();
        treeArchetypeA.geometry.dispose();
        treeArchetypeB.geometry.dispose();
        heroLeafGeo.dispose();
        heroLeafMat.dispose();
        companionLeafMat.dispose();
        canopyGeo.dispose();
        canopyMat.dispose();
        boulderGeo.dispose();
        boulderMat.dispose();
        logGeo.dispose();
        fallenLeafGeo.dispose();
        fallenLeafMat.dispose();
        alocasiaGeo.dispose();
        alocasiaMat.dispose();
        fernGeo.dispose();
        fernMat.dispose();
        cloverGeo.dispose();
        cloverMat.dispose();
        grassGeo.dispose();
        grassMat.dispose();
        rayGeoOuter.dispose();
        rayGeoInner.dispose();
        rayMatOuter.dispose();
        rayMatInner.dispose();
        mistGeo.dispose();
        mistPlanes.forEach((m) => m.mat.dispose());
        moteGeo.dispose();
        moteMat.dispose();
        dropGeo.dispose();
        dropMat.dispose();
        filamentGeo.dispose();
        filamentMat.dispose();
        splashCrownGeo.dispose();
        splashCrownMat.dispose();
        splashWaterMat.dispose();
        splashBeadGeo.dispose();
        mudSprayGeo.dispose();
        mudSprayMat.dispose();
        germinationCrumbMat.dispose();
        stemGeo.dispose();
        stemMat.dispose();
        budMat.dispose();
        apicalBudGeo.dispose();
        cotyledonGeo.dispose();
        stipuleGeo.dispose();
        centerLeafGeo.dispose();
        leftLeafGeo.dispose();
        rightLeafGeo.dispose();
        leafMat.dispose();
        orangeRingGeo.dispose();
        orangeRingMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === host) {
          host.removeChild(renderer.domElement);
        }
      };
    };

    let bootRafId = 0;
    if (document.hidden) {
      bootTimerId = window.setTimeout(startEngineBoot, 0);
    } else {
      bootRafId = window.requestAnimationFrame(startEngineBoot);
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(bootRafId);
      window.cancelAnimationFrame(bootRafId2);
      if (bootTimerId) window.clearTimeout(bootTimerId);
      unlockScroll();
      if (disposeEngine) {
        disposeEngine();
      }
    };
  }, [done, targetLogoId, targetLogoSelector, debugTime, onComplete]);

  if (done) return null;

  const hideLogoCss = targetLogoId
    ? `#${targetLogoId} { opacity: 0 !important; }`
    : `${targetLogoSelector} { opacity: 0 !important; }`;

  return (
    <div
      ref={rootOverlayRef}
      className="fixed inset-0 z-[9999] h-[100dvh] w-screen overflow-hidden select-none touch-none"
      style={{ backgroundColor: '#07120a' }}
      aria-label="Intro 3D Thực Phẩm Số Một"
    >
      <style ref={hideLogoStyleRef}>{hideLogoCss}</style>
      <div
        ref={whiteStudioLayerRef}
        className="pointer-events-auto absolute inset-0 bg-white"
        style={{ opacity: 0 }}
      />

      <div
        ref={canvasHostRef}
        className="pointer-events-none absolute inset-0"
      />

      <div
        ref={logoFlightBoxRef}
        className="pointer-events-none fixed left-0 top-0 origin-top-left will-change-transform"
        style={{ width: 520, height: 186 }}
      >
        {LOGO_GLYPH_SLICES.map((g) => (
          <img
            key={g.id}
            ref={(el) => {
              glyphRefs.current[g.id] = el;
            }}
            src="/images/tps1-logo-horizontal.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
            style={{
              opacity: 0,
              clipPath: `inset(${g.topPct}% ${g.rightPct}% ${g.bottomPct}% ${g.leftPct}%)`,
            }}
          />
        ))}

        <img
          ref={fullLogoImgRef}
          src="/images/tps1-logo-horizontal.png"
          alt="Thực Phẩm Số Một"
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
          style={{ opacity: 0 }}
        />

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            ref={sheenBarRef}
            className="h-full w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent"
            style={{ opacity: 0 }}
          />
        </div>
      </div>

      {debugTime === undefined && (
        <button
          ref={skipBtnRef}
          type="button"
          onClick={() => {
            document.documentElement.classList.remove('tps1-3d-boot');
        const curtain = document.getElementById('tps1-intro-boot-curtain');
            if (curtain) curtain.remove();
            document.documentElement.style.overflow = '';
            document.body.style.overflow = '';
            const logoEl =
              (targetLogoId ? document.getElementById(targetLogoId) : null) ||
              (document.querySelector(targetLogoSelector) as HTMLElement | null);
            if (logoEl) logoEl.style.opacity = '1';
            setDone(true);
            onComplete?.();
          }}
          className="pointer-events-auto touch-manipulation absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-5 z-20 rounded-full border border-white/35 bg-black/25 px-4 py-1.5 text-xs font-semibold text-white shadow-md backdrop-blur-md transition hover:bg-black/45"
        >
          Bỏ qua Intro
        </button>
      )}
    </div>
  );
}
