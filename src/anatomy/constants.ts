/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CameraPresetConfig, GazePreset, MuscleId, Vec3 } from './types';

/**
 * Right Eye (OD) anatomical coordinate system (1 Three.js unit = 10 mm).
 * Anterior view (viewer standing in front of patient looking at OD):
 *   +X = Medial (nasal, toward nose, viewer's right)
 *   -X = Lateral (temporal, toward ear, viewer's left)
 *   +Y = Superior (up)
 *   -Y = Inferior (down)
 *   +Z = Anterior (cornea faces +Z)
 *   -Z = Posterior (orbital apex toward -Z, angled ~23° medially toward +X)
 */
export const SCALE_MM_PER_UNIT = 10;
export const GLOBE_RADIUS = 1.2; // 24 mm adult globe diameter
export const LIMBUS_RADIUS = 0.58; // ~11.6 mm horizontal corneal diameter
export const CORNEA_APEX_Z = 1.29; // Prolate anterior corneal bulge
export const ORBITAL_APEX_CENTER: Vec3 = { x: 0.78, y: 0.14, z: -3.15 };

/**
 * Classical Spiral of Tillaux distances from the corneal limbus (mm).
 * Reference: Shumway et al. (StatPearls NBK519565); classical ophthalmology benchmarks.
 * Note: Population means show individual and sex-related variation (~0.5–1.0 mm).
 */
export const SPIRAL_OF_TILLAUX_MM: Record<'MR' | 'IR' | 'LR' | 'SR', number> = {
  MR: 5.5,
  IR: 6.5,
  LR: 6.9,
  SR: 7.7,
};

/**
 * Converts a surface arc distance (mm) from the limbus into a 3D point on the
 * right eye (OD) sclera at the given meridian angle (radians around +Z,
 * where 0 = +X medial, PI/2 = +Y superior, PI = -X lateral, 3PI/2 = -Y inferior).
 */
export function limbusArcToGlobePoint(
  distanceFromLimbusMm: number,
  meridianAngleRad: number,
  radiusOffset = 0,
): Vec3 {
  const r = GLOBE_RADIUS + radiusOffset;
  const limbusPolarAngle = Math.asin(Math.min(0.99, LIMBUS_RADIUS / GLOBE_RADIUS));
  const arcAngle = distanceFromLimbusMm / SCALE_MM_PER_UNIT / GLOBE_RADIUS;
  const theta = limbusPolarAngle + arcAngle;
  const sinT = Math.sin(theta);
  return {
    x: r * sinT * Math.cos(meridianAngleRad),
    y: r * sinT * Math.sin(meridianAngleRad),
    z: r * Math.cos(theta),
  };
}

/**
 * Anatomical muscle anchor geometry in Right Eye (OD) primary gaze coordinates.
 * Rectus origins lie along the Annulus of Zinn encircling the optic canal & medial SOF.
 * SO originates superomedial to the Annulus of Zinn, passes through the fixed Trochlea
 * (anterior superomedial orbital rim), then reflects posterolaterally beneath SR.
 * IO originates anteriorly on the anteromedial orbital floor (maxilla) and courses
 * posterolaterally inferior to IR to insert on the posterolateral sclera.
 */
export const MUSCLE_ANCHORS = {
  SR: {
    origin: { x: 0.72, y: 0.48, z: -3.02 },
    insertion: limbusArcToGlobePoint(SPIRAL_OF_TILLAUX_MM.SR, Math.PI / 2, 0.015),
    widthAtOrigin: 0.16,
    widthAtBelly: 0.42,
    widthAtInsertion: 0.48, // ~10.6 mm width (scaled slightly for visual clarity)
    thickness: 0.12,
    tendonFraction: 0.24,
  },
  IR: {
    origin: { x: 0.72, y: -0.22, z: -3.02 },
    insertion: limbusArcToGlobePoint(SPIRAL_OF_TILLAUX_MM.IR, -Math.PI / 2, 0.015),
    widthAtOrigin: 0.16,
    widthAtBelly: 0.41,
    widthAtInsertion: 0.45, // ~9.8 mm
    thickness: 0.12,
    tendonFraction: 0.22,
  },
  MR: {
    origin: { x: 1.06, y: 0.13, z: -3.02 },
    insertion: limbusArcToGlobePoint(SPIRAL_OF_TILLAUX_MM.MR, 0, 0.015),
    widthAtOrigin: 0.17,
    widthAtBelly: 0.45,
    widthAtInsertion: 0.47, // ~10.3 mm (broadest belly)
    thickness: 0.135,
    tendonFraction: 0.18,
  },
  LR: {
    // Dual-head origin bridging the superior orbital fissure
    origin: { x: 0.34, y: 0.13, z: -3.04 },
    insertion: limbusArcToGlobePoint(SPIRAL_OF_TILLAUX_MM.LR, Math.PI, 0.015),
    widthAtOrigin: 0.19,
    widthAtBelly: 0.42,
    widthAtInsertion: 0.43, // ~9.2 mm
    thickness: 0.12,
    tendonFraction: 0.28,
  },
  SO: {
    // Lesser wing/body of sphenoid superomedial to optic canal
    origin: { x: 1.08, y: 0.56, z: -3.0 },
    trochlea: { x: 1.06, y: 1.18, z: 0.92 },
    // Posterior superior lateral sclera beneath SR
    insertion: { x: -0.34, y: 1.04, z: -0.49 },
    widthAtOrigin: 0.13,
    widthAtBelly: 0.26,
    widthAtTendon: 0.11,
    widthAtInsertion: 0.38, // Broad fan insertion on posterosuperolateral sclera
    thickness: 0.095,
  },
  IO: {
    // Orbital surface of maxilla (anteromedial floor near lacrimal fossa)
    origin: { x: 0.98, y: -1.04, z: 0.78 },
    // Inferior to globe & IR, wrapping posterolaterally near macula
    insertion: { x: -0.82, y: -0.18, z: -0.86 },
    widthAtOrigin: 0.15,
    widthAtBelly: 0.34,
    widthAtInsertion: 0.41, // ~9.0 mm
    thickness: 0.09,
  },
  LPS: {
    // Lesser wing of sphenoid just above Annulus of Zinn
    origin: { x: 0.74, y: 0.68, z: -3.0 },
    // Anterior border where muscle transitions to fan-shaped levator aponeurosis
    aponeurosisStart: { x: 0.14, y: 1.46, z: 0.66 },
    // Insertion onto superior tarsal plate / upper eyelid
    insertion: { x: 0.0, y: 0.88, z: 1.38 },
    widthAtOrigin: 0.16,
    widthAtBelly: 0.46,
    widthAtAponeurosis: 0.92,
    thickness: 0.075,
  },
} as const;

export const OPTIC_NERVE_PATH: Vec3[] = [
  { x: 0.28, y: -0.06, z: -1.16 }, // Optic nerve head (~3mm nasal, slightly inferior)
  { x: 0.38, y: -0.03, z: -1.68 }, // Slight intraorbital S-bend slack for globe rotation
  { x: 0.56, y: 0.05, z: -2.28 },
  { x: 0.76, y: 0.14, z: -3.04 }, // Enters optic canal at orbital apex
  { x: 1.06, y: 0.24, z: -3.95 }, // Intracranial continuation toward optic chiasm
];

export const GAZE_PRESETS: GazePreset[] = [
  {
    id: 'primary',
    label: 'Primary Position',
    shortLabel: 'Primary',
    clinicalField: 'Center',
    description: 'Straight-ahead reference fixation. All six globe-rotating muscles hold balanced resting tone.',
    state: { yawDeg: 0, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 },
    cardinalGridPos: { row: 1, col: 1 },
    primaryMuscles: [],
    antagonistMuscles: [],
  },
  {
    id: 'elevation',
    label: 'Elevation (Supraduction)',
    shortLabel: 'Up',
    clinicalField: 'Pure Up',
    description: 'Upward vertical gaze. Driven jointly by Superior Rectus (primary) and Inferior Oblique so horizontal/torsional secondary actions cancel.',
    state: { yawDeg: 0, pitchDeg: 28, torsionDeg: 0, eyelidOpen: 1.0 },
    cardinalGridPos: { row: 0, col: 1 },
    primaryMuscles: ['SR', 'IO'],
    antagonistMuscles: ['IR', 'SO'],
  },
  {
    id: 'depression',
    label: 'Depression (Infraduction)',
    shortLabel: 'Down',
    clinicalField: 'Pure Down',
    description: 'Downward vertical gaze. Driven jointly by Inferior Rectus and Superior Oblique so torsional/horizontal components cancel.',
    state: { yawDeg: 0, pitchDeg: -28, torsionDeg: 0, eyelidOpen: 0.56 },
    cardinalGridPos: { row: 2, col: 1 },
    primaryMuscles: ['IR', 'SO'],
    antagonistMuscles: ['SR', 'IO'],
  },
  {
    id: 'abduction',
    label: 'Abduction (Patient Right)',
    shortLabel: 'Right (Abd)',
    clinicalField: 'Dextroversion (OD)',
    description: 'Lateral rotation of the right eye away from the midline (viewer’s left in anterior view). Isolated action of Lateral Rectus (CN VI).',
    state: { yawDeg: -32, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 },
    cardinalGridPos: { row: 1, col: 0 },
    primaryMuscles: ['LR'],
    antagonistMuscles: ['MR'],
  },
  {
    id: 'adduction',
    label: 'Adduction (Patient Left)',
    shortLabel: 'Left (Add)',
    clinicalField: 'Levoversion (OD)',
    description: 'Medial rotation of the right eye toward the nose (viewer’s right in anterior view). Isolated action of Medial Rectus (CN III inf.).',
    state: { yawDeg: 32, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.86 },
    cardinalGridPos: { row: 1, col: 2 },
    primaryMuscles: ['MR'],
    antagonistMuscles: ['LR'],
  },
  {
    id: 'up_right',
    label: 'Up-Right (Elev. in Abduction)',
    shortLabel: 'Up-Right',
    clinicalField: 'SR Diagnostic Field',
    description: 'When OD is abducted ~23° laterally, the visual axis aligns with the Superior Rectus muscle plane, isolating SR as the primary elevator.',
    state: { yawDeg: -24, pitchDeg: 25, torsionDeg: -4, eyelidOpen: 1.0 },
    cardinalGridPos: { row: 0, col: 0 },
    primaryMuscles: ['SR', 'LR'],
    antagonistMuscles: ['IR', 'MR'],
  },
  {
    id: 'up_left',
    label: 'Up-Left (Elev. in Adduction)',
    shortLabel: 'Up-Left',
    clinicalField: 'IO Diagnostic Field',
    description: 'When OD is adducted ~51° medially (approx. 35° shown safely), the Inferior Oblique tendon aligns with the visual axis, isolating IO as the primary elevator.',
    state: { yawDeg: 30, pitchDeg: 25, torsionDeg: 6, eyelidOpen: 1.0 },
    cardinalGridPos: { row: 0, col: 2 },
    primaryMuscles: ['IO', 'MR'],
    antagonistMuscles: ['SO', 'LR'],
  },
  {
    id: 'down_right',
    label: 'Down-Right (Depr. in Abduction)',
    shortLabel: 'Down-Right',
    clinicalField: 'IR Diagnostic Field',
    description: 'When OD is abducted ~23° laterally, the Inferior Rectus aligns with the visual axis, isolating IR as the primary depressor.',
    state: { yawDeg: -24, pitchDeg: -25, torsionDeg: 4, eyelidOpen: 0.56 },
    cardinalGridPos: { row: 2, col: 0 },
    primaryMuscles: ['IR', 'LR'],
    antagonistMuscles: ['SR', 'MR'],
  },
  {
    id: 'down_left',
    label: 'Down-Left (Depr. in Adduction)',
    shortLabel: 'Down-Left',
    clinicalField: 'SO Diagnostic Field',
    description: 'When OD is adducted medially, the reflected Superior Oblique tendon aligns with the visual axis, isolating SO as the primary depressor.',
    state: { yawDeg: 30, pitchDeg: -25, torsionDeg: -6, eyelidOpen: 0.56 },
    cardinalGridPos: { row: 2, col: 2 },
    primaryMuscles: ['SO', 'MR'],
    antagonistMuscles: ['IO', 'LR'],
  },
  {
    id: 'intorsion',
    label: 'Intorsion (Incycloduction)',
    shortLabel: 'Intorsion',
    clinicalField: 'Roll Nasal',
    description: 'The 12 o’clock corneal meridian rotates nasally/medially. Primarily produced by Superior Oblique (anterior fibers) and Superior Rectus.',
    state: { yawDeg: 0, pitchDeg: 0, torsionDeg: -20, eyelidOpen: 0.88 },
    primaryMuscles: ['SO', 'SR'],
    antagonistMuscles: ['IO', 'IR'],
  },
  {
    id: 'extorsion',
    label: 'Extorsion (Excycloduction)',
    shortLabel: 'Extorsion',
    clinicalField: 'Roll Temporal',
    description: 'The 12 o’clock corneal meridian rotates laterally/temporally. Primarily produced by Inferior Oblique and Inferior Rectus.',
    state: { yawDeg: 0, pitchDeg: 0, torsionDeg: 20, eyelidOpen: 0.88 },
    primaryMuscles: ['IO', 'IR'],
    antagonistMuscles: ['SO', 'SR'],
  },
  {
    id: 'elevation_abduction',
    label: 'Elevation in Abduction',
    shortLabel: 'Elev + Abd',
    clinicalField: 'SR Isolated Test',
    description: 'Aligns orbital muscle plane of Superior Rectus with visual axis (23° lateral), maximizing SR elevation leverage.',
    state: { yawDeg: -23, pitchDeg: 28, torsionDeg: -4, eyelidOpen: 1.0 },
    primaryMuscles: ['SR'],
    antagonistMuscles: ['IR'],
  },
  {
    id: 'depression_abduction',
    label: 'Depression in Abduction',
    shortLabel: 'Depr + Abd',
    clinicalField: 'IR Isolated Test',
    description: 'Aligns orbital muscle plane of Inferior Rectus with visual axis (23° lateral), maximizing IR depression leverage.',
    state: { yawDeg: -23, pitchDeg: -28, torsionDeg: 4, eyelidOpen: 0.56 },
    primaryMuscles: ['IR'],
    antagonistMuscles: ['SR'],
  },
  {
    id: 'elevation_adduction',
    label: 'Elevation in Adduction',
    shortLabel: 'Elev + Add',
    clinicalField: 'IO Isolated Test',
    description: 'Brings Inferior Oblique tendon closer to the visual axis, making IO the principal elevator of the adducted eye.',
    state: { yawDeg: 34, pitchDeg: 26, torsionDeg: 6, eyelidOpen: 1.0 },
    primaryMuscles: ['IO'],
    antagonistMuscles: ['SO'],
  },
  {
    id: 'depression_adduction',
    label: 'Depression in Adduction',
    shortLabel: 'Depr + Add',
    clinicalField: 'SO Isolated Test',
    description: 'Brings the reflected Superior Oblique tendon closer to the visual axis, making SO the principal depressor of the adducted eye.',
    state: { yawDeg: 34, pitchDeg: -26, torsionDeg: -6, eyelidOpen: 0.56 },
    primaryMuscles: ['SO'],
    antagonistMuscles: ['IO'],
  },
];

export const CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'oblique',
    label: 'Oblique 3/4 View',
    shortLabel: 'Oblique',
    position: { x: -5.4, y: 2.55, z: 6.4 },
    target: { x: 0.32, y: 0.02, z: -0.9 },
    description: 'Balanced three-quarter anatomical perspective showing globe, insertions, rectus cone, and orbital apex.',
  },
  {
    id: 'anterior',
    label: 'Anterior View',
    shortLabel: 'Anterior',
    position: { x: 0.05, y: 0.08, z: 6.6 },
    target: { x: 0.08, y: 0.02, z: 0.0 },
    description: 'Standard frontal clinical view of the right eye (OD) matching the examiner’s perspective during H-testing.',
  },
  {
    id: 'superior',
    label: 'Superior View',
    shortLabel: 'Superior',
    position: { x: 0.22, y: 9.2, z: -0.9 },
    target: { x: 0.28, y: 0.0, z: -0.95 },
    description: 'Dorsal orbital view illustrating LPS above SR, the trochlea pulley, and SO tendon passing under SR.',
  },
  {
    id: 'inferior',
    label: 'Inferior View',
    shortLabel: 'Inferior',
    position: { x: 0.22, y: -9.2, z: -0.75 },
    target: { x: 0.24, y: 0.0, z: -0.88 },
    description: 'Ventral orbital view revealing the Inferior Oblique arising anteromedially and crossing below IR.',
  },
  {
    id: 'medial',
    label: 'Medial View',
    shortLabel: 'Medial',
    position: { x: 7.6, y: 0.45, z: -0.75 },
    target: { x: 0.25, y: 0.04, z: -0.95 },
    description: 'Nasal perspective highlighting Medial Rectus, Superior Oblique belly, trochlea, and IO origin.',
  },
  {
    id: 'lateral',
    label: 'Lateral View',
    shortLabel: 'Lateral',
    position: { x: -7.6, y: 0.45, z: -0.75 },
    target: { x: 0.22, y: 0.04, z: -0.95 },
    description: 'Temporal perspective displaying Lateral Rectus, posterior oblique insertions, and optic nerve course.',
  },
  {
    id: 'posterior',
    label: 'Posterior View',
    shortLabel: 'Posterior',
    position: { x: 1.8, y: 0.85, z: -7.8 },
    target: { x: 0.32, y: 0.04, z: -0.95 },
    description: 'View from behind the orbital apex emphasizing the Annulus of Zinn, optic canal, and muscle cone.',
  },
  {
    id: 'apex',
    label: 'Orbital Apex Close-Up',
    shortLabel: 'Apex',
    position: { x: -1.9, y: 1.25, z: -1.0 },
    target: { x: 0.72, y: 0.16, z: -3.02 },
    description: 'Close-up inspection of the Annulus of Zinn, rectus origins, optic nerve exit, and cranial nerve entry.',
  },
];

export const MUSCLE_ORDER: MuscleId[] = ['SR', 'IR', 'MR', 'LR', 'SO', 'IO', 'LPS'];
