/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface ProceduralTextureSet {
  scleraMap: THREE.CanvasTexture;
  scleraBump: THREE.CanvasTexture;
  irisMap: THREE.CanvasTexture;
  muscleMap: THREE.CanvasTexture;
  muscleBump: THREE.CanvasTexture;
  tendonMap: THREE.CanvasTexture;
  boneMap: THREE.CanvasTexture;
  boneBump: THREE.CanvasTexture;
  nerveMap: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, anisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // 1. Sclera (ivory white with subtle episcleral vessels and posterior tint)
  const scleraCanvas = document.createElement('canvas');
  scleraCanvas.width = 512;
  scleraCanvas.height = 512;
  const sCtx = scleraCanvas.getContext('2d')!;
  sCtx.fillStyle = '#ece8e1';
  sCtx.fillRect(0, 0, 512, 512);
  const sRand = seededRand(101);
  // Subtle organic mottling
  for (let i = 0; i < 650; i++) {
    const x = sRand() * 512;
    const y = sRand() * 512;
    const r = 4 + sRand() * 24;
    const g = sCtx.createRadialGradient(x, y, 0, x, y, r);
    const warm = sRand() > 0.5 ? 'rgba(220, 206, 194, 0.14)' : 'rgba(255, 252, 248, 0.18)';
    g.addColorStop(0, warm);
    g.addColorStop(1, 'rgba(236, 232, 225, 0)');
    sCtx.fillStyle = g;
    sCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Delicate branching episcleral capillaries
  for (let v = 0; v < 46; v++) {
    let x = sRand() * 512;
    let y = sRand() * 512;
    let angle = sRand() * Math.PI * 2;
    sCtx.beginPath();
    sCtx.moveTo(x, y);
    sCtx.strokeStyle = `rgba(178, 72, 72, ${0.14 + sRand() * 0.14})`;
    sCtx.lineWidth = 0.6 + sRand() * 0.9;
    const steps = 10 + Math.floor(sRand() * 14);
    for (let st = 0; st < steps; st++) {
      angle += (sRand() - 0.5) * 0.6;
      x += Math.cos(angle) * (6 + sRand() * 7);
      y += Math.sin(angle) * (6 + sRand() * 7);
      sCtx.lineTo(x, y);
    }
    sCtx.stroke();
  }
  const scleraMap = finalizeTexture(scleraCanvas, true, aniso, 1, 1);

  const scleraBumpCanvas = document.createElement('canvas');
  scleraBumpCanvas.width = 256;
  scleraBumpCanvas.height = 256;
  const sbCtx = scleraBumpCanvas.getContext('2d')!;
  sbCtx.fillStyle = '#808080';
  sbCtx.fillRect(0, 0, 256, 256);
  const sbRand = seededRand(102);
  for (let i = 0; i < 400; i++) {
    sbCtx.fillStyle = `rgba(${110 + Math.floor(sbRand() * 40)},${110 + Math.floor(sbRand() * 40)},${110 + Math.floor(sbRand() * 40)},0.18)`;
    sbCtx.beginPath();
    sbCtx.arc(sbRand() * 256, sbRand() * 256, 1 + sbRand() * 4, 0, Math.PI * 2);
    sbCtx.fill();
  }
  const scleraBump = finalizeTexture(scleraBumpCanvas, false, aniso, 2, 2);

  // 2. Iris (radial stroma fibers, collarette, dark limbal ring)
  const irisCanvas = document.createElement('canvas');
  irisCanvas.width = 512;
  irisCanvas.height = 512;
  const iCtx = irisCanvas.getContext('2d')!;
  const cx = 256;
  const cy = 256;
  const baseGrad = iCtx.createRadialGradient(cx, cy, 42, cx, cy, 254);
  baseGrad.addColorStop(0.0, '#101419');
  baseGrad.addColorStop(0.29, '#121820');
  baseGrad.addColorStop(0.32, '#8c6943'); // warm inner pupillary ruff/collarette
  baseGrad.addColorStop(0.42, '#4c758c'); // mid slate-blue stroma
  baseGrad.addColorStop(0.76, '#294c66'); // outer iris
  baseGrad.addColorStop(0.92, '#142433'); // dark limbal ring
  baseGrad.addColorStop(1.0, '#0d1822');
  iCtx.fillStyle = baseGrad;
  iCtx.fillRect(0, 0, 512, 512);

  const iRand = seededRand(202);
  // Radial iris crypts and stromal strands
  for (let i = 0; i < 320; i++) {
    const a = (i / 320) * Math.PI * 2 + (iRand() - 0.5) * 0.03;
    const r0 = 84 + iRand() * 14;
    const r1 = 215 + iRand() * 34;
    const wob = (iRand() - 0.5) * 0.08;
    iCtx.beginPath();
    iCtx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    iCtx.quadraticCurveTo(
      cx + Math.cos(a + wob) * ((r0 + r1) * 0.5),
      cy + Math.sin(a + wob) * ((r0 + r1) * 0.5),
      cx + Math.cos(a) * r1,
      cy + Math.sin(a) * r1,
    );
    const bright = iRand();
    iCtx.strokeStyle =
      bright > 0.72
        ? `rgba(176, 206, 224, ${0.14 + iRand() * 0.16})`
        : bright > 0.45
          ? `rgba(162, 128, 86, ${0.12 + iRand() * 0.18})`
          : `rgba(18, 36, 52, ${0.22 + iRand() * 0.25})`;
    iCtx.lineWidth = 0.9 + iRand() * 1.8;
    iCtx.stroke();
  }
  // Subtle dark pupil center
  const pupGrad = iCtx.createRadialGradient(cx, cy, 0, cx, cy, 86);
  pupGrad.addColorStop(0.0, '#04060a');
  pupGrad.addColorStop(0.88, '#05080e');
  pupGrad.addColorStop(1.0, 'rgba(5, 8, 14, 0)');
  iCtx.fillStyle = pupGrad;
  iCtx.beginPath();
  iCtx.arc(cx, cy, 86, 0, Math.PI * 2);
  iCtx.fill();
  const irisMap = finalizeTexture(irisCanvas, true, aniso, 1, 1);

  // 3. Striated skeletal muscle fibers (longitudinal U = length, V = width)
  const mCanvas = document.createElement('canvas');
  mCanvas.width = 512;
  mCanvas.height = 256;
  const mCtx = mCanvas.getContext('2d')!;
  const mGrad = mCtx.createLinearGradient(0, 0, 512, 0);
  mGrad.addColorStop(0.0, '#d8cbb7'); // fibrous origin
  mGrad.addColorStop(0.07, '#872426');
  mGrad.addColorStop(0.42, '#a32e30');
  mGrad.addColorStop(0.74, '#8f2628');
  mGrad.addColorStop(0.84, '#d9cfc0'); // transition to tendon
  mGrad.addColorStop(1.0, '#ede7dc'); // glistening white tendon
  mCtx.fillStyle = mGrad;
  mCtx.fillRect(0, 0, 512, 256);

  const mRand = seededRand(303);
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 256;
    const isLight = mRand() > 0.45;
    mCtx.strokeStyle = isLight
      ? `rgba(244, 198, 190, ${0.06 + mRand() * 0.14})`
      : `rgba(74, 18, 18, ${0.08 + mRand() * 0.18})`;
    mCtx.lineWidth = 0.8 + mRand() * 1.9;
    mCtx.beginPath();
    mCtx.moveTo(0, y);
    for (let x = 32; x <= 512; x += 32) {
      mCtx.lineTo(x, y + (mRand() - 0.5) * 1.6);
    }
    mCtx.stroke();
  }
  const muscleMap = finalizeTexture(mCanvas, true, aniso, 1, 1);
  muscleMap.wrapS = THREE.ClampToEdgeWrapping;

  const mbCanvas = document.createElement('canvas');
  mbCanvas.width = 512;
  mbCanvas.height = 256;
  const mbCtx = mbCanvas.getContext('2d')!;
  mbCtx.fillStyle = '#808080';
  mbCtx.fillRect(0, 0, 512, 256);
  const mbRand = seededRand(304);
  for (let i = 0; i < 200; i++) {
    const y = (i / 200) * 256;
    const v = 90 + Math.floor(mbRand() * 80);
    mbCtx.strokeStyle = `rgb(${v},${v},${v})`;
    mbCtx.lineWidth = 0.9 + mbRand() * 1.5;
    mbCtx.beginPath();
    mbCtx.moveTo(0, y);
    mbCtx.lineTo(512, y);
    mbCtx.stroke();
  }
  const muscleBump = finalizeTexture(mbCanvas, false, aniso, 1, 1);
  muscleBump.wrapS = THREE.ClampToEdgeWrapping;

  // 4. Pearlescent fibrous tendon / aponeurosis
  const tCanvas = document.createElement('canvas');
  tCanvas.width = 256;
  tCanvas.height = 128;
  const tCtx = tCanvas.getContext('2d')!;
  tCtx.fillStyle = '#ebe4d6';
  tCtx.fillRect(0, 0, 256, 128);
  const tRand = seededRand(404);
  for (let i = 0; i < 90; i++) {
    const y = (i / 90) * 128;
    const shade = 205 + Math.floor(tRand() * 42);
    tCtx.strokeStyle = `rgb(${shade}, ${shade - 6}, ${shade - 16})`;
    tCtx.lineWidth = 0.8 + tRand() * 1.4;
    tCtx.beginPath();
    tCtx.moveTo(0, y);
    tCtx.lineTo(256, y + (tRand() - 0.5) * 1.5);
    tCtx.stroke();
  }
  const tendonMap = finalizeTexture(tCanvas, true, aniso, 1, 1);

  // 5. Orbital cortical bone
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 256;
  bCanvas.height = 256;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = '#cfc5b1';
  bCtx.fillRect(0, 0, 256, 256);
  const bRand = seededRand(505);
  for (let i = 0; i < 420; i++) {
    const x = bRand() * 256;
    const y = bRand() * 256;
    const r = 3 + bRand() * 14;
    const tone = bRand() > 0.5 ? 'rgba(232,223,204,0.16)' : 'rgba(138,124,102,0.12)';
    bCtx.fillStyle = tone;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }
  const boneMap = finalizeTexture(bCanvas, true, aniso, 2, 2);

  const bbCanvas = document.createElement('canvas');
  bbCanvas.width = 256;
  bbCanvas.height = 256;
  const bbCtx = bbCanvas.getContext('2d')!;
  bbCtx.fillStyle = '#808080';
  bbCtx.fillRect(0, 0, 256, 256);
  const bbRand = seededRand(506);
  for (let i = 0; i < 550; i++) {
    const v = 100 + Math.floor(bbRand() * 55);
    bbCtx.fillStyle = `rgba(${v},${v},${v},0.22)`;
    bbCtx.beginPath();
    bbCtx.arc(bbRand() * 256, bbRand() * 256, 1 + bbRand() * 3.5, 0, Math.PI * 2);
    bbCtx.fill();
  }
  const boneBump = finalizeTexture(bbCanvas, false, aniso, 3, 3);

  // 6. Myelinated nerve sheath
  const nCanvas = document.createElement('canvas');
  nCanvas.width = 256;
  nCanvas.height = 64;
  const nCtx = nCanvas.getContext('2d')!;
  nCtx.fillStyle = '#e6d6a8';
  nCtx.fillRect(0, 0, 256, 64);
  const nRand = seededRand(606);
  for (let i = 0; i < 36; i++) {
    const y = (i / 36) * 64;
    nCtx.strokeStyle = nRand() > 0.5 ? 'rgba(255,248,225,0.28)' : 'rgba(176,154,102,0.24)';
    nCtx.lineWidth = 1;
    nCtx.beginPath();
    nCtx.moveTo(0, y);
    nCtx.lineTo(256, y);
    nCtx.stroke();
  }
  const nerveMap = finalizeTexture(nCanvas, true, aniso, 2, 1);

  return {
    scleraMap,
    scleraBump,
    irisMap,
    muscleMap,
    muscleBump,
    tendonMap,
    boneMap,
    boneBump,
    nerveMap,
    dispose: () => {
      scleraMap.dispose();
      scleraBump.dispose();
      irisMap.dispose();
      muscleMap.dispose();
      muscleBump.dispose();
      tendonMap.dispose();
      boneMap.dispose();
      boneBump.dispose();
      nerveMap.dispose();
    },
  };
}
