/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GLOBE_RADIUS, limbusArcToGlobePoint, SPIRAL_OF_TILLAUX_MM } from './constants';
import type {
  ClinicalConditionId,
  GazeState,
  MuscleActivation,
  MuscleId,
  Quat,
  Vec3,
} from './types';

const DEG_TO_RAD = Math.PI / 180;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function normalizeVec3(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len < 1e-8) return { x: 0, y: 0, z: 1 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function dotVec3(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function crossVec3(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}

export function quatFromAxisAngle(axis: Vec3, angleRad: number): Quat {
  const half = angleRad * 0.5;
  const s = Math.sin(half);
  const n = normalizeVec3(axis);
  return { x: n.x * s, y: n.y * s, z: n.z * s, w: Math.cos(half) };
}

export function multiplyQuat(a: Quat, b: Quat): Quat {
  return {
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  };
}

export function rotateVec3ByQuat(v: Vec3, q: Quat): Vec3 {
  const ix = q.w * v.x + q.y * v.z - q.z * v.y;
  const iy = q.w * v.y + q.z * v.x - q.x * v.z;
  const iz = q.w * v.z + q.x * v.y - q.y * v.x;
  const iw = -q.x * v.x - q.y * v.y - q.z * v.z;
  return {
    x: ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y,
    y: iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z,
    z: iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x,
  };
}

/**
 * Converts Right Eye (OD) gaze angles into a globe orientation quaternion.
 *
 * Sign conventions (anterior view, +X = medial/nasal, -X = lateral/temporal,
 * +Y = superior, +Z = anterior):
 *   - yawDeg > 0 (adduction, nasal): rotate around +Y by +yawRad
 *   - yawDeg < 0 (abduction, temporal): rotate around +Y by -|yawRad|
 *   - pitchDeg > 0 (elevation, superior): rotate around +X by -pitchRad
 *   - pitchDeg < 0 (depression, inferior): rotate around +X by +|pitchRad|
 *   - torsionDeg > 0 (extorsion, 12 o'clock temporal): rotate around +Z by +torsionRad
 *   - torsionDeg < 0 (intorsion, 12 o'clock nasal): rotate around +Z by -|torsionRad|
 */
export function gazeToQuaternion(gaze: GazeState): Quat {
  const yawRad = gaze.yawDeg * DEG_TO_RAD;
  const pitchRad = -gaze.pitchDeg * DEG_TO_RAD;
  const torsionRad = gaze.torsionDeg * DEG_TO_RAD;

  const qYaw = quatFromAxisAngle({ x: 0, y: 1, z: 0 }, yawRad);
  const qPitch = quatFromAxisAngle({ x: 1, y: 0, z: 0 }, pitchRad);
  const qTorsion = quatFromAxisAngle({ x: 0, y: 0, z: 1 }, torsionRad);

  // Fick order: yaw -> pitch -> roll (torsion around local visual axis)
  return multiplyQuat(multiplyQuat(qYaw, qPitch), qTorsion);
}

/**
 * Constrained educational kinematic filter representing clinical deficits for
 * cranial nerve palsies and strabismus demonstrations.
 * Note: Educational visualization only; not a diagnostic or physiological force solver.
 */
export function applyClinicalConstraint(
  target: GazeState,
  condition: ClinicalConditionId,
): GazeState {
  switch (condition) {
    case 'normal':
      return { ...target };
    case 'cn3_palsy':
      // Unopposed LR (CN VI) + SO (CN IV) -> "down and out" + ptosis (LPS lost)
      return {
        yawDeg: Math.min(target.yawDeg, -18),
        pitchDeg: Math.min(target.pitchDeg, -14),
        torsionDeg: clamp(target.torsionDeg - 10, -25, 25),
        eyelidOpen: Math.min(target.eyelidOpen, 0.16), // severe ptosis
      };
    case 'cn4_palsy':
      // Weak SO -> mild hypertropia & extorsion; marked deficit depressing in adduction
      return {
        yawDeg: target.yawDeg,
        pitchDeg:
          target.yawDeg > 5
            ? Math.max(target.pitchDeg, 6 + target.yawDeg * 0.15)
            : target.pitchDeg + 6,
        torsionDeg: clamp(target.torsionDeg + 11, -25, 25),
        eyelidOpen: target.eyelidOpen,
      };
    case 'cn6_palsy':
      // Absent LR -> cannot abduct past midline; unopposed MR pulls eye medially (esotropia)
      return {
        yawDeg: Math.max(target.yawDeg, 12),
        pitchDeg: target.pitchDeg,
        torsionDeg: target.torsionDeg,
        eyelidOpen: target.eyelidOpen,
      };
    case 'so_dysfunction':
      // Underacting SO during depression in adduction
      return {
        yawDeg: target.yawDeg,
        pitchDeg: target.yawDeg > 10 && target.pitchDeg < 0 ? target.pitchDeg * 0.15 + 4 : target.pitchDeg,
        torsionDeg: clamp(target.torsionDeg + 8, -25, 25),
        eyelidOpen: target.eyelidOpen,
      };
    case 'strabismus_esotropia':
      return {
        ...target,
        yawDeg: clamp(target.yawDeg + 20, -35, 38),
      };
    case 'strabismus_exotropia':
      return {
        ...target,
        yawDeg: clamp(target.yawDeg - 20, -38, 35),
      };
  }
}

/**
 * Position-dependent educational muscle activation model (OD, Right Eye).
 * Reflects classical orbital geometry:
 *   - SR/IR vertical leverage peaks in abduction (~23° lateral / yawDeg < 0)
 *   - IO/SO vertical leverage peaks in adduction (~51° medial / yawDeg > 0)
 *   - SO/IO torsional contributions dominate in abduction & during roll
 *   - LPS is independent of globe rotation (eyelid elevation only)
 * Follows Sherrington's law of reciprocal innervation (agonist ↑ -> antagonist ↓).
 */
export function computeMuscleActivations(
  gaze: GazeState,
  condition: ClinicalConditionId = 'normal',
): Record<MuscleId, MuscleActivation> {
  const abd = clamp(-gaze.yawDeg / 32, 0, 1); // 0..1 abduction
  const add = clamp(gaze.yawDeg / 32, 0, 1); // 0..1 adduction
  const elev = clamp(gaze.pitchDeg / 28, 0, 1); // 0..1 elevation
  const depr = clamp(-gaze.pitchDeg / 28, 0, 1); // 0..1 depression
  const intors = clamp(-gaze.torsionDeg / 20, 0, 1); // 0..1 intorsion
  const extors = clamp(gaze.torsionDeg / 20, 0, 1); // 0..1 extorsion

  // Position-dependent vertical leverage weights (smoothly blends between SR/IR and IO/SO)
  const rectusVertWeight = 0.52 + 0.48 * abd - 0.32 * add; // highest in abduction
  const obliqueVertWeight = 0.48 + 0.52 * add - 0.32 * abd; // highest in adduction

  const baseTone = 0.2;

  let sr = baseTone + elev * 0.78 * rectusVertWeight + intors * 0.32 + add * elev * 0.08 - depr * 0.16;
  let ir = baseTone + depr * 0.78 * rectusVertWeight + extors * 0.32 + add * depr * 0.08 - elev * 0.16;
  let mr = baseTone + add * 0.78 - abd * 0.18;
  let lr = baseTone + abd * 0.78 - add * 0.18;
  let so = baseTone + depr * 0.78 * obliqueVertWeight + intors * 0.56 + abd * intors * 0.12 - elev * 0.16;
  let io = baseTone + elev * 0.78 * obliqueVertWeight + extors * 0.56 + abd * extors * 0.12 - depr * 0.16;
  let lps = clamp(0.18 + gaze.eyelidOpen * 0.82, 0, 1);

  // Zero/attenuate paretic muscles for clinical simulations
  if (condition === 'cn3_palsy') {
    sr *= 0.06;
    ir *= 0.06;
    mr *= 0.06;
    io *= 0.06;
    lps *= 0.08;
    lr = Math.max(lr, 0.82);
    so = Math.max(so, 0.68);
  } else if (condition === 'cn4_palsy' || condition === 'so_dysfunction') {
    so *= condition === 'cn4_palsy' ? 0.08 : 0.22;
  } else if (condition === 'cn6_palsy') {
    lr *= 0.08;
    mr = Math.max(mr, 0.72);
  }

  const values: Record<MuscleId, number> = {
    SR: clamp(sr, 0, 1),
    IR: clamp(ir, 0, 1),
    MR: clamp(mr, 0, 1),
    LR: clamp(lr, 0, 1),
    SO: clamp(so, 0, 1),
    IO: clamp(io, 0, 1),
    LPS: clamp(lps, 0, 1),
  };

  // Identify top agonist role labels
  const globeIds: MuscleId[] = ['SR', 'IR', 'MR', 'LR', 'SO', 'IO'];
  const sorted = [...globeIds].sort((a, b) => values[b] - values[a]);
  const maxAct = values[sorted[0]];
  const hasMovement =
    Math.abs(gaze.yawDeg) > 4 ||
    Math.abs(gaze.pitchDeg) > 4 ||
    Math.abs(gaze.torsionDeg) > 4;

  const roleFor = (id: MuscleId): MuscleActivation['role'] => {
    if (id === 'LPS') return 'eyelid';
    if (!hasMovement && condition === 'normal') return 'neutral';
    const v = values[id];
    if (v >= maxAct - 0.14 && v >= 0.42) return 'agonist';
    if (v >= 0.38) return 'synergist';
    if (v <= 0.14) return 'antagonist';
    return 'neutral';
  };

  const noteFor = (id: MuscleId): string => {
    if (id === 'LPS') {
      return gaze.eyelidOpen < 0.35
        ? 'Relaxed / Ptotic (upper lid lowered)'
        : gaze.eyelidOpen > 0.9
          ? 'Strongly elevating upper tarsal plate'
          : 'Tonic upper eyelid elevation';
    }
    const r = roleFor(id);
    if (r === 'agonist') {
      if (id === 'SR' && abd > 0.35) return 'Primary elevator in abducted gaze';
      if (id === 'IR' && abd > 0.35) return 'Primary depressor in abducted gaze';
      if (id === 'IO' && add > 0.35) return 'Primary elevator in adducted gaze';
      if (id === 'SO' && add > 0.35) return 'Primary depressor in adducted gaze';
      return 'Primary contracting agonist';
    }
    if (r === 'synergist') return 'Assisting synergist';
    if (r === 'antagonist') return 'Reciprocally relaxed antagonist';
    return 'Balanced resting tone';
  };

  return {
    SR: { id: 'SR', activation: values.SR, role: roleFor('SR'), note: noteFor('SR') },
    IR: { id: 'IR', activation: values.IR, role: roleFor('IR'), note: noteFor('IR') },
    MR: { id: 'MR', activation: values.MR, role: roleFor('MR'), note: noteFor('MR') },
    LR: { id: 'LR', activation: values.LR, role: roleFor('LR'), note: noteFor('LR') },
    SO: { id: 'SO', activation: values.SO, role: roleFor('SO'), note: noteFor('SO') },
    IO: { id: 'IO', activation: values.IO, role: roleFor('IO'), note: noteFor('IO') },
    LPS: { id: 'LPS', activation: values.LPS, role: 'eyelid', note: noteFor('LPS') },
  };
}

/**
 * Generates smooth centerline points for a muscle running from `origin` to
 * `insertion` while wrapping around the sclera (centered at 0,0,0) so the
 * muscle never clips through or disconnects from the rotating eyeball.
 */
export function buildWrappedMusclePath(
  origin: Vec3,
  insertion: Vec3,
  wrapRadius = GLOBE_RADIUS + 0.045,
  samples = 28,
): Vec3[] {
  const dirIns = normalizeVec3(insertion);
  const insDist = Math.hypot(insertion.x, insertion.y, insertion.z);
  const effectiveInsRadius = Math.max(wrapRadius, insDist);

  // Tangent point on the wrap sphere closest to origin in the origin-center-insertion plane
  const originDist = Math.hypot(origin.x, origin.y, origin.z);
  const dirOri = normalizeVec3(origin);

  const cosBetween = clamp(dotVec3(dirOri, dirIns), -0.9999, 0.9999);
  const angleOriToIns = Math.acos(cosBetween);

  // Maximum angle from origin to tangent point on sphere of radius wrapRadius
  const cosTangent = clamp(wrapRadius / Math.max(originDist, wrapRadius + 0.001), 0, 1);
  const angleOriToTangent = Math.acos(cosTangent);

  // Unit vector perpendicular to dirOri in the plane towards dirIns
  let inPlane = {
    x: dirIns.x - dirOri.x * cosBetween,
    y: dirIns.y - dirOri.y * cosBetween,
    z: dirIns.z - dirOri.z * cosBetween,
  };
  if (Math.hypot(inPlane.x, inPlane.y, inPlane.z) < 1e-6) {
    inPlane = crossVec3(dirOri, { x: 0, y: 1, z: 0 });
    if (Math.hypot(inPlane.x, inPlane.y, inPlane.z) < 1e-6) {
      inPlane = { x: 1, y: 0, z: 0 };
    }
  }
  const uPerp = normalizeVec3(inPlane);

  const hasWrap = angleOriToIns > angleOriToTangent + 0.02;
  const pts: Vec3[] = [];

  if (!hasWrap) {
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const p = lerpVec3(origin, insertion, t);
      const d = Math.hypot(p.x, p.y, p.z);
      if (d < wrapRadius) {
        const s = wrapRadius / Math.max(d, 1e-5);
        pts.push({ x: p.x * s, y: p.y * s, z: p.z * s });
      } else {
        pts.push(p);
      }
    }
    return pts;
  }

  const tanDir: Vec3 = {
    x: dirOri.x * Math.cos(angleOriToTangent) + uPerp.x * Math.sin(angleOriToTangent),
    y: dirOri.y * Math.cos(angleOriToTangent) + uPerp.y * Math.sin(angleOriToTangent),
    z: dirOri.z * Math.cos(angleOriToTangent) + uPerp.z * Math.sin(angleOriToTangent),
  };
  const tangentPoint: Vec3 = {
    x: tanDir.x * wrapRadius,
    y: tanDir.y * wrapRadius,
    z: tanDir.z * wrapRadius,
  };

  // Straight segment from origin to tangent point, then spherical arc to insertion
  const straightSamples = Math.max(8, Math.round(samples * 0.52));
  const arcSamples = Math.max(8, samples - straightSamples);

  for (let i = 0; i <= straightSamples; i++) {
    pts.push(lerpVec3(origin, tangentPoint, i / straightSamples));
  }

  for (let i = 1; i <= arcSamples; i++) {
    const f = i / arcSamples;
    const angle = angleOriToTangent + (angleOriToIns - angleOriToTangent) * f;
    const r = wrapRadius + (effectiveInsRadius - wrapRadius) * f;
    pts.push({
      x: (dirOri.x * Math.cos(angle) + uPerp.x * Math.sin(angle)) * r,
      y: (dirOri.y * Math.cos(angle) + uPerp.y * Math.sin(angle)) * r,
      z: (dirOri.z * Math.cos(angle) + uPerp.z * Math.sin(angle)) * r,
    });
  }

  return pts;
}

/**
 * Generates the clinical H-pattern eye movement examination trajectory (OD).
 * Normalized parameter t in [0, 1] cycles smoothly across all 6 diagnostic fields:
 * Center -> Right (LR) -> Up-Right (SR) -> Down-Right (IR) -> Right ->
 * Center -> Left (MR) -> Up-Left (IO) -> Down-Left (SO) -> Left -> Center.
 */
export interface HTestSample {
  state: GazeState;
  label: string;
  primaryMuscle: MuscleId | 'Balanced';
  antagonistMuscle: MuscleId | 'Balanced';
  phaseIndex: number;
}

const H_TEST_WAYPOINTS: Array<{
  state: GazeState;
  label: string;
  primaryMuscle: MuscleId | 'Balanced';
  antagonistMuscle: MuscleId | 'Balanced';
}> = [
  { state: { yawDeg: 0, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 }, label: 'Primary Position', primaryMuscle: 'Balanced', antagonistMuscle: 'Balanced' },
  { state: { yawDeg: -28, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 }, label: 'Abduction (Patient Right)', primaryMuscle: 'LR', antagonistMuscle: 'MR' },
  { state: { yawDeg: -25, pitchDeg: 25, torsionDeg: -4, eyelidOpen: 1.0 }, label: 'Up-Right (SR Field)', primaryMuscle: 'SR', antagonistMuscle: 'IR' },
  { state: { yawDeg: -25, pitchDeg: -25, torsionDeg: 4, eyelidOpen: 0.58 }, label: 'Down-Right (IR Field)', primaryMuscle: 'IR', antagonistMuscle: 'SR' },
  { state: { yawDeg: -28, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 }, label: 'Return Lateral', primaryMuscle: 'LR', antagonistMuscle: 'MR' },
  { state: { yawDeg: 0, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 }, label: 'Cross Primary Center', primaryMuscle: 'Balanced', antagonistMuscle: 'Balanced' },
  { state: { yawDeg: 30, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 }, label: 'Adduction (Patient Left)', primaryMuscle: 'MR', antagonistMuscle: 'LR' },
  { state: { yawDeg: 30, pitchDeg: 25, torsionDeg: 6, eyelidOpen: 1.0 }, label: 'Up-Left (IO Field)', primaryMuscle: 'IO', antagonistMuscle: 'SO' },
  { state: { yawDeg: 30, pitchDeg: -25, torsionDeg: -6, eyelidOpen: 0.58 }, label: 'Down-Left (SO Field)', primaryMuscle: 'SO', antagonistMuscle: 'IO' },
  { state: { yawDeg: 30, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 }, label: 'Return Medial', primaryMuscle: 'MR', antagonistMuscle: 'LR' },
  { state: { yawDeg: 0, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 }, label: 'Return Primary Position', primaryMuscle: 'Balanced', antagonistMuscle: 'Balanced' },
];

export const H_TEST_PHASE_COUNT = H_TEST_WAYPOINTS.length - 1;

function smoothstep01(x: number): number {
  const c = clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
}

export interface MuscleMotorPullProfile {
  muscleId: MuscleId;
  structureId: import('./types').StructureId;
  state: GazeState;
  primaryEn: string;
  primaryFa: string;
  secondaryEn: string;
  secondaryFa: string;
  tertiaryEn: string;
  tertiaryFa: string;
}

/**
 * Isolated physiological line-of-pull responses for Right Eye (OD) when each
 * single muscle contracts alone from primary position (simulating a motorized
 * anatomical orbit model). Angles reflect the ~23° orbital axis for SR/IR and
 * ~51–54° oblique axis for SO/IO (Shumway et al.; Leigh & Zee).
 */
export const MUSCLE_MOTOR_PULLS: Record<MuscleId, MuscleMotorPullProfile> = {
  MR: {
    muscleId: 'MR',
    structureId: 'medial_rectus',
    state: { yawDeg: 30, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 },
    primaryEn: 'Adduction (+30°)',
    primaryFa: 'اداکشن خالص (+۳۰°)',
    secondaryEn: 'None',
    secondaryFa: 'ندارد',
    tertiaryEn: 'None',
    tertiaryFa: 'ندارد',
  },
  LR: {
    muscleId: 'LR',
    structureId: 'lateral_rectus',
    state: { yawDeg: -30, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 },
    primaryEn: 'Abduction (−30°)',
    primaryFa: 'ابداکشن خالص (−۳۰°)',
    secondaryEn: 'None',
    secondaryFa: 'ندارد',
    tertiaryEn: 'None',
    tertiaryFa: 'ندارد',
  },
  SR: {
    muscleId: 'SR',
    structureId: 'superior_rectus',
    state: { yawDeg: 9, pitchDeg: 26, torsionDeg: -11, eyelidOpen: 1.0 },
    primaryEn: 'Elevation (+26°)',
    primaryFa: 'بالا بردن (+۲۶°)',
    secondaryEn: 'Intorsion (−11°)',
    secondaryFa: 'اینتورشن (−۱۱°)',
    tertiaryEn: 'Adduction (+9°)',
    tertiaryFa: 'اداکشن (+۹°)',
  },
  IR: {
    muscleId: 'IR',
    structureId: 'inferior_rectus',
    state: { yawDeg: 9, pitchDeg: -26, torsionDeg: 11, eyelidOpen: 0.56 },
    primaryEn: 'Depression (−26°)',
    primaryFa: 'پایین بردن (−۲۶°)',
    secondaryEn: 'Extorsion (+11°)',
    secondaryFa: 'اکستورشن (+۱۱°)',
    tertiaryEn: 'Adduction (+9°)',
    tertiaryFa: 'اداکشن (+۹°)',
  },
  SO: {
    muscleId: 'SO',
    structureId: 'superior_oblique',
    state: { yawDeg: -12, pitchDeg: -18, torsionDeg: -16, eyelidOpen: 0.65 },
    primaryEn: 'Intorsion (−16°)',
    primaryFa: 'اینتورشن (−۱۶°)',
    secondaryEn: 'Depression (−18°)',
    secondaryFa: 'پایین بردن (−۱۸°)',
    tertiaryEn: 'Abduction (−12°)',
    tertiaryFa: 'ابداکشن (−۱۲°)',
  },
  IO: {
    muscleId: 'IO',
    structureId: 'inferior_oblique',
    state: { yawDeg: -12, pitchDeg: 18, torsionDeg: 16, eyelidOpen: 0.96 },
    primaryEn: 'Extorsion (+16°)',
    primaryFa: 'اکستورشن (+۱۶°)',
    secondaryEn: 'Elevation (+18°)',
    secondaryFa: 'بالا بردن (+۱۸°)',
    tertiaryEn: 'Abduction (−12°)',
    tertiaryFa: 'ابداکشن (−۱۲°)',
  },
  LPS: {
    muscleId: 'LPS',
    structureId: 'levator_palpebrae',
    state: { yawDeg: 0, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 1.0 },
    primaryEn: 'Upper Eyelid Elevation (100%)',
    primaryFa: 'بالا بردن پلک فوقانی (۱۰۰٪)',
    secondaryEn: 'No globe rotation',
    secondaryFa: 'بدون چرخش کره چشم',
    tertiaryEn: 'None',
    tertiaryFa: 'ندارد',
  },
};

export function sampleHTest(progress01: number): HTestSample {
  const p = clamp(progress01, 0, 1);
  const segCount = H_TEST_WAYPOINTS.length - 1;
  const scaled = p * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = smoothstep01(scaled - idx);

  const a = H_TEST_WAYPOINTS[idx];
  const b = H_TEST_WAYPOINTS[idx + 1];

  return {
    state: {
      yawDeg: a.state.yawDeg + (b.state.yawDeg - a.state.yawDeg) * localT,
      pitchDeg: a.state.pitchDeg + (b.state.pitchDeg - a.state.pitchDeg) * localT,
      torsionDeg: a.state.torsionDeg + (b.state.torsionDeg - a.state.torsionDeg) * localT,
      eyelidOpen: a.state.eyelidOpen + (b.state.eyelidOpen - a.state.eyelidOpen) * localT,
    },
    label: localT > 0.35 ? b.label : a.label,
    primaryMuscle: localT > 0.35 ? b.primaryMuscle : a.primaryMuscle,
    antagonistMuscle: localT > 0.35 ? b.antagonistMuscle : a.antagonistMuscle,
    phaseIndex: idx,
  };
}

/**
 * Generates smooth 3D points along the Spiral of Tillaux connecting the four
 * rectus insertions in classical anatomical order: MR -> IR -> LR -> SR -> (MR dashed).
 */
export function buildSpiralOfTillauxPoints(samplesPerSegment = 18): Vec3[] {
  const anchors: Array<{ distMm: number; angle: number }> = [
    { distMm: SPIRAL_OF_TILLAUX_MM.MR, angle: 0 },
    { distMm: SPIRAL_OF_TILLAUX_MM.IR, angle: -Math.PI / 2 },
    { distMm: SPIRAL_OF_TILLAUX_MM.LR, angle: -Math.PI },
    { distMm: SPIRAL_OF_TILLAUX_MM.SR, angle: -(3 * Math.PI) / 2 },
  ];

  const pts: Vec3[] = [];
  for (let s = 0; s < anchors.length - 1; s++) {
    const a = anchors[s];
    const b = anchors[s + 1];
    for (let i = 0; i <= samplesPerSegment; i++) {
      if (s > 0 && i === 0) continue;
      const t = i / samplesPerSegment;
      const distMm = a.distMm + (b.distMm - a.distMm) * t;
      const angle = a.angle + (b.angle - a.angle) * t;
      pts.push(limbusArcToGlobePoint(distMm, angle, 0.032));
    }
  }
  return pts;
}
