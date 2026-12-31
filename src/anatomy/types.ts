/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ModuleId =
  | 'atlas'
  | 'movements'
  | 'nerves'
  | 'clinical'
  | 'quiz'
  | 'flashcards'
  | 'labeling'
  | 'videos'
  | 'references';

export type MuscleId = 'SR' | 'IR' | 'MR' | 'LR' | 'SO' | 'IO' | 'LPS';

export type NerveId = 'CN3_SUP' | 'CN3_INF' | 'CN4' | 'CN6';

export type NerveGroupId = 'CN3' | 'CN4' | 'CN6';

export type StructureCategory =
  | 'globe'
  | 'rectus'
  | 'oblique'
  | 'eyelid'
  | 'orbital'
  | 'nerve';

export type StructureId =
  | 'eyeball'
  | 'sclera'
  | 'cornea'
  | 'iris'
  | 'pupil'
  | 'lens'
  | 'optic_nerve'
  | 'optic_nerve_head'
  | 'orbital_apex'
  | 'annulus_of_zinn'
  | 'superior_rectus'
  | 'inferior_rectus'
  | 'medial_rectus'
  | 'lateral_rectus'
  | 'superior_oblique'
  | 'superior_oblique_tendon'
  | 'trochlea'
  | 'inferior_oblique'
  | 'inferior_oblique_origin'
  | 'levator_palpebrae'
  | 'levator_aponeurosis'
  | 'upper_eyelid'
  | 'orbital_bones'
  | 'orbital_fat'
  | 'cn3_superior'
  | 'cn3_inferior'
  | 'cn4_trochlear'
  | 'cn6_abducens';

export type GazePresetId =
  | 'primary'
  | 'elevation'
  | 'depression'
  | 'abduction'
  | 'adduction'
  | 'intorsion'
  | 'extorsion'
  | 'elevation_abduction'
  | 'depression_abduction'
  | 'elevation_adduction'
  | 'depression_adduction'
  | 'up_right'
  | 'up_left'
  | 'down_right'
  | 'down_left';

export type CameraPresetId =
  | 'anterior'
  | 'posterior'
  | 'superior'
  | 'inferior'
  | 'medial'
  | 'lateral'
  | 'oblique'
  | 'apex';

export type ClinicalConditionId =
  | 'normal'
  | 'cn3_palsy'
  | 'cn4_palsy'
  | 'cn6_palsy'
  | 'so_dysfunction'
  | 'strabismus_esotropia'
  | 'strabismus_exotropia';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

/**
 * Gaze state for the Right Eye (OD) in degrees.
 * yawDeg: + = adduction (medial / patient's left), - = abduction (lateral / patient's right)
 * pitchDeg: + = elevation (up), - = depression (down)
 * torsionDeg: + = extorsion (12 o'clock tilts laterally/-X), - = intorsion (12 o'clock tilts medially/+X)
 * eyelidOpen: 0 (closed/ptosis) to 1 (fully open), driven by Levator Palpebrae Superioris
 */
export interface GazeState {
  yawDeg: number;
  pitchDeg: number;
  torsionDeg: number;
  eyelidOpen: number;
}

export interface MuscleActivation {
  id: MuscleId;
  activation: number; // 0 to 1
  role: 'agonist' | 'synergist' | 'antagonist' | 'neutral' | 'eyelid';
  note: string;
}

export interface StructureInfo {
  id: StructureId;
  name: string;
  latinName: string;
  abbreviation?: string;
  category: StructureCategory;
  muscleId?: MuscleId;
  nerveId?: NerveId;
  summary: string;
  origin?: string;
  insertion?: string;
  course?: string;
  relations?: string;
  primaryAction?: string;
  secondaryActions?: string[];
  gazePositionNotes?: string;
  innervation?: string;
  bloodSupply?: string;
  limbusDistanceMm?: number;
  tendonLengthMm?: number;
  bellyLengthMm?: number;
  widthMm?: number;
  clinicalNote?: string;
  relatedIds: StructureId[];
  referenceIds: string[];
  labelOffset?: Vec3;
  selectable: boolean;
  defaultVisible: boolean;
}

export interface MuscleData {
  id: MuscleId;
  structureId: StructureId;
  name: string;
  abbreviation: string;
  group: 'rectus' | 'oblique' | 'eyelid';
  nerveId: NerveId;
  nerveGroup: NerveGroupId;
  nerveLabel: string;
  primaryAction: string;
  secondaryAction: string;
  tertiaryAction: string;
  rotatesGlobe: boolean;
  limbusDistanceMm?: number;
  insertionAngleDeg?: number;
  colorHex: string;
  tendonColorHex: string;
}

export interface NerveInfo {
  id: NerveId;
  group: NerveGroupId;
  name: string;
  romanNumeral: string;
  division?: string;
  colorHex: string;
  originNucleus: string;
  course: string;
  innervates: MuscleId[];
  autonomicNote?: string;
  palsyFindings: string;
  referenceIds: string[];
}

export interface GazePreset {
  id: GazePresetId;
  label: string;
  shortLabel: string;
  clinicalField?: string;
  description: string;
  state: GazeState;
  cardinalGridPos?: { row: number; col: number };
  primaryMuscles: MuscleId[];
  antagonistMuscles: MuscleId[];
}

export interface ClinicalCase {
  id: ClinicalConditionId;
  title: string;
  subtitle: string;
  affectedNerves: NerveId[];
  affectedMuscles: MuscleId[];
  restingGaze: GazeState;
  diplopiaNote: string;
  keyFindings: string[];
  mechanism: string;
  examinationTip: string;
  educationalDisclaimer: string;
  referenceIds: string[];
}

export interface QuizQuestion {
  id: string;
  category:
    | 'Muscle Identification'
    | 'Origin & Insertion'
    | 'Innervation'
    | 'Actions & Gaze'
    | 'Cranial Nerves'
    | 'Clinical Correlation';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  highlightStructure?: StructureId;
  targetGaze?: GazePresetId;
  referenceId: string;
}

export interface FlashcardItem {
  id: string;
  muscleId: MuscleId;
  frontTitle: string;
  frontSubtitle: string;
  origin: string;
  insertion: string;
  actions: string;
  innervation: string;
  keyFact: string;
  clinicalPearl: string;
}

export interface ReferenceItem {
  id: string;
  citation: string;
  year: number;
  sourceType: 'Textbook' | 'Peer-Reviewed' | 'Database' | 'Open-Source';
  url?: string;
  license?: string;
  note: string;
}

export interface OverlayOptions {
  showLabels: boolean;
  showSpiralOfTillaux: boolean;
  showOriginMarkers: boolean;
  showInsertionMarkers: boolean;
  showTendons: boolean;
  showActionVector: boolean;
  showCranialNerves: boolean;
  boneOpacity: number;
  fatOpacity: number;
  globeOpacity: number;
  isolatedStructureId: StructureId | null;
}

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  shortLabel: string;
  position: Vec3;
  target: Vec3;
  description: string;
}
