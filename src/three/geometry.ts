/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import type { Vec3 } from '../anatomy/types';

const _tangent = new THREE.Vector3();
const _radial = new THREE.Vector3();
const _widthDir = new THREE.Vector3();
const _pos = new THREE.Vector3();
const _fallbackUp = new THREE.Vector3(0, 1, 0);

export interface MuscleRibbonProfile {
  originWidth: number;
  bellyWidth: number;
  insertionWidth: number;
  thickness: number;
  bellyPeakT?: number;
  radialSegments?: number;
  bulgeFactor?: number;
  /** Normalized physiological contraction [0..1] for realistic belly bunching & volume conservation */
  contractionLevel?: number;
  /** Minimum spherical radius from globe center (0,0,0) to guarantee zero sclera clipping */
  globeClearanceRadius?: number;
  /** If true, width stays near originWidth→insertionWidth uniformly like a thin tendon */
  isTendonOnly?: boolean;
}

/**
 * Allocates an indexed BufferGeometry for an elliptical-cross-section anatomical
 * muscle ribbon that can be updated in-place every frame without garbage collection.
 */
export function createDynamicRibbonGeometry(
  lengthSegments: number,
  radialSegments = 12,
): THREE.BufferGeometry {
  const ringVerts = radialSegments + 1;
  const vertCount = (lengthSegments + 1) * ringVerts;
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);

  for (let i = 0; i <= lengthSegments; i++) {
    const u = i / lengthSegments;
    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const idx = i * ringVerts + j;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  const indices: number[] = [];
  for (let i = 0; i < lengthSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * ringVerts + j;
      const b = (i + 1) * ringVerts + j;
      const c = (i + 1) * ringVerts + (j + 1);
      const d = i * ringVerts + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/**
 * Updates a ribbon BufferGeometry along the provided centerline points, orienting
 * the flat ribbon face parallel to the sclera surface so muscles wrap smoothly and
 * anatomically around the eyeball instead of twisting like tubes.
 */
export function updateDynamicRibbonGeometry(
  geo: THREE.BufferGeometry,
  points: Vec3[],
  profile: MuscleRibbonProfile,
  lengthSegments: number,
  radialSegments = 12,
): void {
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const arr = posAttr.array as Float32Array;
  const ringVerts = radialSegments + 1;
  const lastIdx = points.length - 1;
  const contraction = profile.contractionLevel ?? 0.35;
  const bulge = profile.bulgeFactor ?? (0.82 + contraction * 0.58);
  // Contracting muscle belly shifts slightly posteriorly toward its orbital origin
  const peakT = (profile.bellyPeakT ?? 0.48) - (contraction - 0.35) * 0.1;
  const clearanceR = profile.globeClearanceRadius ?? 1.218;

  for (let i = 0; i <= lengthSegments; i++) {
    const t = i / lengthSegments;
    const fIdx = t * lastIdx;
    const i0 = Math.min(lastIdx, Math.floor(fIdx));
    const i1 = Math.min(lastIdx, i0 + 1);
    const localT = fIdx - i0;

    const p0 = points[i0];
    const p1 = points[i1];
    _pos.set(
      p0.x + (p1.x - p0.x) * localT,
      p0.y + (p1.y - p0.y) * localT,
      p0.z + (p1.z - p0.z) * localT,
    );

    const prev = points[Math.max(0, i0 - 1)];
    const next = points[Math.min(lastIdx, i1 + 1)];
    _tangent.set(next.x - prev.x, next.y - prev.y, next.z - prev.z);
    if (_tangent.lengthSq() < 1e-8) _tangent.set(0, 0, 1);
    _tangent.normalize();

    // Radial outward direction from globe center (0,0,0) keeps flat face tangential to sclera
    _radial.copy(_pos);
    if (_radial.lengthSq() < 0.04) _radial.copy(_fallbackUp);
    _radial.normalize();

    _widthDir.crossVectors(_radial, _tangent);
    if (_widthDir.lengthSq() < 1e-5) {
      _widthDir.crossVectors(_fallbackUp, _tangent);
    }
    _widthDir.normalize();
    // Re-orthogonalize radial normal so it points strictly outward from globe
    _radial.crossVectors(_tangent, _widthDir).normalize();
    if (_radial.dot(_pos) < 0) {
      _radial.negate();
      _widthDir.negate();
    }

    // Compute smooth anatomical width & thickness profile along length
    let halfW: number;
    let halfHOuter: number;
    let halfHInner: number;
    if (profile.isTendonOnly) {
      const fan = Math.pow(t, 1.45);
      const w = profile.originWidth + (profile.insertionWidth - profile.originWidth) * fan;
      halfW = w * 0.5;
      const h = profile.thickness * (0.55 - 0.22 * fan) * 0.5;
      halfHOuter = h;
      halfHInner = h * 0.45;
    } else {
      // Smooth bell belly + gentle insertion flare (like real rectus & oblique insertions)
      // Contracting muscle bunches with narrower sigma and stronger outward radial thickness
      const bellySigma = Math.max(0.24, 0.36 - contraction * 0.08);
      const bellyCurve = Math.exp(-Math.pow((t - peakT) / bellySigma, 2));
      const baseW = profile.originWidth + (profile.insertionWidth - profile.originWidth) * t;
      const w =
        baseW + (profile.bellyWidth - baseW) * bellyCurve * (0.72 + 0.34 * bulge);
      // Taper down thinly at distal tendon attachment (Spiral of Tillaux)
      const tendonTaper = t > 0.78 ? Math.max(0.28, 1 - (t - 0.78) * 2.4) : 1;
      const thicknessEnvelope = (0.38 + 0.72 * bellyCurve * bulge) * tendonTaper;
      halfW = w * 0.5;
      const baseHalfH = Math.max(0.014, profile.thickness * thicknessEnvelope * 0.5);
      // Outward orbital surface bulges freely during contraction; inner bulbar face hugs sclera flatly
      halfHOuter = baseHalfH * (1.0 + 0.42 * contraction * bellyCurve);
      halfHInner = baseHalfH * 0.42;
    }

    for (let j = 0; j <= radialSegments; j++) {
      const theta = (j / radialSegments) * Math.PI * 2;
      const c = Math.cos(theta);
      const s = Math.sin(theta);
      const radialOffset = s >= 0 ? s * halfHOuter : s * halfHInner;
      let vx = _pos.x + _widthDir.x * (c * halfW) + _radial.x * radialOffset;
      let vy = _pos.y + _widthDir.y * (c * halfW) + _radial.y * radialOffset;
      let vz = _pos.z + _widthDir.z * (c * halfW) + _radial.z * radialOffset;

      // Strict spherical anti-clipping: guarantee zero sclera penetration at any gaze or bulge
      const distSq = vx * vx + vy * vy + vz * vz;
      const minR = clearanceR + (s > 0 ? s * halfHOuter * 0.35 : 0);
      if (distSq < minR * minR && distSq > 1e-8) {
        const scale = minR / Math.sqrt(distSq);
        vx *= scale;
        vy *= scale;
        vz *= scale;
      }

      const idx = (i * ringVerts + j) * 3;
      arr[idx] = vx;
      arr[idx + 1] = vy;
      arr[idx + 2] = vz;
    }
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}

/**
 * Builds the broad, curved upper eyelid shell containing the superior tarsal plate.
 * Oriented strictly in front of +Z superior hemisphere so rotating around +X lifts/lowers
 * the lid cleanly across the anterior cornea.
 */
export function buildUpperEyelidGeometry(): THREE.BufferGeometry {
  const segAz = 28;
  const segEl = 12;
  const radius = 1.35;
  const azMin = -Math.PI * 0.34;
  const azMax = Math.PI * 0.34;
  const elMin = 0.24; // lower lid edge sits just above pupil in resting primary gaze
  const elMax = 0.88;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let ie = 0; ie <= segEl; ie++) {
    const te = ie / segEl;
    const el = elMin + (elMax - elMin) * te;
    const cosE = Math.cos(el);
    const sinE = Math.sin(el);
    for (let ia = 0; ia <= segAz; ia++) {
      const ta = ia / segAz;
      const az = azMin + (azMax - azMin) * ta;
      // Gentle arched contour dipping slightly at medial/lateral canthi
      const canthusDrop = Math.pow(Math.abs(ta * 2 - 1), 2) * 0.24 * (1 - te);
      const x = radius * cosE * Math.sin(az) * 1.04;
      const y = radius * (sinE - canthusDrop);
      const z = radius * cosE * Math.cos(az) * 1.03;
      positions.push(x, y, z);
      uvs.push(ta, te);
    }
  }
  for (let ie = 0; ie < segEl; ie++) {
    for (let ia = 0; ia < segAz; ia++) {
      const a = ie * (segAz + 1) + ia;
      const b = a + 1;
      const c = (ie + 1) * (segAz + 1) + ia;
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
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
 * Builds a translucent fan-shaped levator aponeurosis sheet extending anteriorly
 * from the distal LPS belly toward the superior tarsal plate.
 */
export function createLevatorAponeurosisGeometry(
  backY: number,
  backZ: number,
  frontY: number,
  frontZ: number,
): THREE.BufferGeometry {
  const segX = 18;
  const segZ = 8;
  const positions = new Float32Array((segX + 1) * (segZ + 1) * 3);
  const uvs = new Float32Array((segX + 1) * (segZ + 1) * 2);
  const indices: number[] = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const tz = iz / segZ;
    const width = 0.42 + tz * 0.82;
    const z = backZ + (frontZ - backZ) * tz;
    const yBase = backY + (frontY - backY) * tz;

    for (let ix = 0; ix <= segX; ix++) {
      const tx = ix / segX;
      const u = tx * 2 - 1;
      const x = u * width * 0.5 + (1 - tz) * 0.1;
      const arch = Math.cos(u * Math.PI * 0.48) * 0.14 - tz * 0.12;
      const idx = iz * (segX + 1) + ix;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = yBase + arch;
      positions[idx * 3 + 2] = z - u * u * 0.18 * tz;
      uvs[idx * 2] = tz;
      uvs[idx * 2 + 1] = tx;
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix;
      const b = a + 1;
      const c = (iz + 1) * (segX + 1) + ix;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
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
 * Builds an anatomical Right Orbit cutaway bone assembly:
 * - Sculpted anterior bony orbital rim (frontal, zygomatic, maxillary ridge)
 * - Converging medial wall (lamina papyracea), orbital floor, partial roof
 * - Tapered posterior orbital apex funneling around the optic canal & SOF
 */
export function buildOrbitalBonesGeometry(): {
  rim: THREE.BufferGeometry;
  walls: THREE.BufferGeometry;
  apexCone: THREE.BufferGeometry;
} {
  const rimPts: THREE.Vector3[] = [];
  const rimCount = 36;
  for (let i = 0; i < rimCount; i++) {
    const a = (i / rimCount) * Math.PI * 2;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const rx = 1.66;
    const ry = 1.48;
    const x = Math.sign(cos) * Math.pow(Math.abs(cos), 0.78) * rx + 0.08;
    const y = Math.sign(sin) * Math.pow(Math.abs(sin), 0.78) * ry + 0.05;
    const z = 0.86 + (cos > 0 ? 0.22 * cos : 0.34 * cos) - Math.pow(sin, 2) * 0.05;
    rimPts.push(new THREE.Vector3(x, y, z));
  }
  const rimCurve = new THREE.CatmullRomCurve3(rimPts, true);
  const rim = new THREE.TubeGeometry(rimCurve, 56, 0.095, 12, true);

  const wallU = 26;
  const wallV = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const aStart = -Math.PI * 0.68;
  const aEnd = Math.PI * 0.7;

  for (let iv = 0; iv <= wallV; iv++) {
    const tv = iv / wallV;
    const scale = 1 - tv * 0.72;
    const zBase = 0.84 - tv * 3.98;
    const centerX = tv * 0.78;
    const centerY = tv * 0.14;
    for (let iu = 0; iu <= wallU; iu++) {
      const tu = iu / wallU;
      const a = aStart + (aEnd - aStart) * tu;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const x = centerX + Math.sign(cos) * Math.pow(Math.abs(cos), 0.8) * 1.66 * scale;
      const y = centerY + Math.sign(sin) * Math.pow(Math.abs(sin), 0.8) * 1.48 * scale;
      const z = zBase + (1 - tv) * (cos > 0 ? 0.22 * cos : 0.3 * cos);
      positions.push(x, y, z);
      uvs.push(tu, tv);
    }
  }
  for (let iv = 0; iv < wallV; iv++) {
    for (let iu = 0; iu < wallU; iu++) {
      const a = iv * (wallU + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (wallU + 1) + iu;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }
  const walls = new THREE.BufferGeometry();
  walls.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  walls.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  walls.setIndex(indices);
  walls.computeVertexNormals();

  const apexCone = new THREE.TorusGeometry(0.44, 0.085, 14, 32);
  apexCone.scale(1.18, 0.92, 1.38);
  apexCone.translate(0.78, 0.14, -3.18);

  return { rim, walls, apexCone };
}
