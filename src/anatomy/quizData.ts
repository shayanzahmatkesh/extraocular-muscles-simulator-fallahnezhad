/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { FlashcardItem, QuizQuestion, StructureId } from './types';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Origin & Insertion',
    prompt:
      'Which sequence correctly orders the classical rectus muscle insertion distances from the corneal limbus (Spiral of Tillaux), from closest to farthest?',
    options: [
      'MR (5.5 mm) → IR (6.5 mm) → LR (6.9 mm) → SR (7.7 mm)',
      'SR (5.5 mm) → MR (6.5 mm) → IR (6.9 mm) → LR (7.7 mm)',
      'MR (5.5 mm) → LR (6.5 mm) → IR (6.9 mm) → SR (7.7 mm)',
      'IR (5.5 mm) → MR (6.5 mm) → SR (6.9 mm) → LR (7.7 mm)',
    ],
    correctIndex: 0,
    explanation:
      'The classical Spiral of Tillaux spirals clockwise on the right eye (counterclockwise on the left): Medial Rectus (5.5 mm), Inferior Rectus (6.5 mm), Lateral Rectus (6.9 mm), and Superior Rectus (7.7 mm). Modern cadaveric studies note slight population variation.',
    highlightStructure: 'medial_rectus',
    referenceId: 'shumway2023',
  },
  {
    id: 'q2',
    category: 'Innervation',
    prompt:
      'Which cranial nerve division innervates the Superior Rectus and Levator Palpebrae Superioris?',
    options: [
      'Oculomotor nerve (CN III) — Superior division',
      'Oculomotor nerve (CN III) — Inferior division',
      'Trochlear nerve (CN IV)',
      'Abducens nerve (CN VI)',
    ],
    correctIndex: 0,
    explanation:
      'The superior division of CN III supplies both the Superior Rectus and Levator Palpebrae Superioris. The inferior division supplies MR, IR, and IO (plus parasympathetic fibers to the ciliary ganglion).',
    highlightStructure: 'cn3_superior',
    referenceId: 'joyce2023',
  },
  {
    id: 'q3',
    category: 'Actions & Gaze',
    prompt:
      'To isolate the Superior Oblique muscle as the primary depressor of the Right Eye (OD), which gaze position is used during clinical H-testing?',
    options: [
      'Down-left (depression in adduction)',
      'Down-right (depression in abduction)',
      'Up-left (elevation in adduction)',
      'Up-right (elevation in abduction)',
    ],
    correctIndex: 0,
    explanation:
      'In adduction (patient looking left for OD), the visual axis aligns closely with the reflected Superior Oblique tendon emerging from the trochlea, making SO the principal depressor in Down-Left gaze.',
    highlightStructure: 'superior_oblique',
    targetGaze: 'down_left',
    referenceId: 'shumway2023',
  },
  {
    id: 'q4',
    category: 'Origin & Insertion',
    prompt:
      'Which extraocular muscle is the ONLY one that does NOT originate near the orbital apex / Annulus of Zinn?',
    options: [
      'Inferior Oblique',
      'Superior Oblique',
      'Lateral Rectus',
      'Levator Palpebrae Superioris',
    ],
    correctIndex: 0,
    explanation:
      'The Inferior Oblique originates anteriorly from the orbital surface of the maxilla on the anteromedial orbital floor near the lacrimal fossa, then sweeps posterolaterally inferior to the Inferior Rectus.',
    highlightStructure: 'inferior_oblique_origin',
    referenceId: 'shumway2023',
  },
  {
    id: 'q5',
    category: 'Muscle Identification',
    prompt:
      'Which muscle courses directly ABOVE the Superior Rectus and elevates the upper eyelid rather than rotating the eyeball?',
    options: [
      'Levator Palpebrae Superioris',
      'Superior Oblique',
      'Medial Rectus',
      'Inferior Oblique',
    ],
    correctIndex: 0,
    explanation:
      'The Levator Palpebrae Superioris (LPS) runs superior to SR and attaches via the broad levator aponeurosis to the superior tarsal plate and upper eyelid skin; it does not attach to or rotate the globe.',
    highlightStructure: 'levator_palpebrae',
    referenceId: 'shumway2023',
  },
  {
    id: 'q6',
    category: 'Cranial Nerves',
    prompt:
      'Which cranial nerve enters the orbit through the superior orbital fissure OUTSIDE the Annulus of Zinn?',
    options: [
      'Trochlear nerve (CN IV)',
      'Abducens nerve (CN VI)',
      'Oculomotor nerve — Superior division (CN III)',
      'Oculomotor nerve — Inferior division (CN III)',
    ],
    correctIndex: 0,
    explanation:
      'CN IV passes OUTSIDE (superolateral to) the Annulus of Zinn to run along the orbital roof and enter the superior surface of the Superior Oblique. CN III (both divisions) and CN VI enter inside the ring.',
    highlightStructure: 'cn4_trochlear',
    referenceId: 'shumway2023',
  },
  {
    id: 'q7',
    category: 'Clinical Correlation',
    prompt:
      'A patient presents with a “down-and-out” right eye and severe upper eyelid ptosis. Which nerve is most likely impaired?',
    options: [
      'Oculomotor nerve (CN III)',
      'Trochlear nerve (CN IV)',
      'Abducens nerve (CN VI)',
      'Optic nerve (CN II)',
    ],
    correctIndex: 0,
    explanation:
      'Complete CN III palsy spares LR (CN VI) and SO (CN IV), pulling the globe laterally and inferiorly (“down and out”). Loss of LPS causes marked upper eyelid ptosis.',
    highlightStructure: 'cn3_inferior',
    referenceId: 'joyce2023',
  },
  {
    id: 'q8',
    category: 'Actions & Gaze',
    prompt:
      'Which two muscles work together to elevate the eye in straight upward gaze so their horizontal and torsional actions cancel?',
    options: [
      'Superior Rectus and Inferior Oblique',
      'Superior Rectus and Superior Oblique',
      'Inferior Rectus and Inferior Oblique',
      'Medial Rectus and Superior Rectus',
    ],
    correctIndex: 0,
    explanation:
      'SR produces elevation, intorsion, and adduction; IO produces elevation, extorsion, and abduction. Working together, their secondary torsional and horizontal actions cancel to achieve pure elevation.',
    highlightStructure: 'superior_rectus',
    targetGaze: 'elevation',
    referenceId: 'shumway2023',
  },
  {
    id: 'q9',
    category: 'Clinical Correlation',
    prompt:
      'In an isolated Abducens nerve (CN VI) palsy of the right eye, which movement is specifically lost?',
    options: [
      'Abduction (turning the right eye laterally)',
      'Adduction (turning the right eye medially)',
      'Intorsion of the globe',
      'Elevation of the upper eyelid',
    ],
    correctIndex: 0,
    explanation:
      'CN VI innervates only the Lateral Rectus, whose sole primary action is abduction. Its paralysis leaves the Medial Rectus unopposed, resulting in esotropia and horizontal diplopia on lateral gaze.',
    highlightStructure: 'lateral_rectus',
    targetGaze: 'abduction',
    referenceId: 'shumway2023',
  },
  {
    id: 'q10',
    category: 'Muscle Identification',
    prompt:
      'The reflected tendon of the Superior Oblique passes through the trochlea and travels directly ____ the Superior Rectus to insert on the posterosuperolateral sclera.',
    options: [
      'Inferior to (beneath)',
      'Superior to (above)',
      'Anterior to the corneal limbus',
      'Medial to the Medial Rectus',
    ],
    correctIndex: 0,
    explanation:
      'After passing through the cartilaginous trochlea on the superomedial orbital roof, the SO tendon turns ~51–54° posterolaterally and passes UNDER (inferior to) the Superior Rectus to reach the posterosuperolateral sclera.',
    highlightStructure: 'superior_oblique_tendon',
    referenceId: 'demer2002',
  },
];

export const FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc_sr',
    muscleId: 'SR',
    frontTitle: 'Superior Rectus (SR)',
    frontSubtitle: 'Musculus rectus superior',
    origin: 'Superior Annulus of Zinn & optic nerve sheath',
    insertion: 'Anterior superior sclera (~7.7 mm from limbus)',
    actions: 'Elevation · Intorsion · Adduction',
    innervation: 'CN III — Superior Division',
    keyFact: 'Farthest rectus insertion in the classical Spiral of Tillaux.',
    clinicalPearl: 'Best isolated as a pure elevator when the eye is abducted ~23° (Up-Right for OD).',
  },
  {
    id: 'fc_ir',
    muscleId: 'IR',
    frontTitle: 'Inferior Rectus (IR)',
    frontSubtitle: 'Musculus rectus inferior',
    origin: 'Inferior Annulus of Zinn',
    insertion: 'Anterior inferior sclera (~6.5 mm from limbus)',
    actions: 'Depression · Extorsion · Adduction',
    innervation: 'CN III — Inferior Division',
    keyFact: 'Bound to Inferior Oblique via Lockwood’s suspensory ligament.',
    clinicalPearl: 'Tested in Down-Right (OD) gaze; commonly enlarged in thyroid eye disease.',
  },
  {
    id: 'fc_mr',
    muscleId: 'MR',
    frontTitle: 'Medial Rectus (MR)',
    frontSubtitle: 'Musculus rectus medialis',
    origin: 'Medial Annulus of Zinn',
    insertion: 'Anterior medial sclera (~5.5 mm from limbus)',
    actions: 'Pure adduction (primary gaze)',
    innervation: 'CN III — Inferior Division',
    keyFact: 'Closest insertion to the corneal limbus and thickest rectus belly.',
    clinicalPearl: 'Unopposed MR pulls the eye inward (esotropia) in CN VI palsy.',
  },
  {
    id: 'fc_lr',
    muscleId: 'LR',
    frontTitle: 'Lateral Rectus (LR)',
    frontSubtitle: 'Musculus rectus lateralis',
    origin: 'Lateral Annulus of Zinn (two heads bridging SOF)',
    insertion: 'Anterior lateral sclera (~6.9 mm from limbus)',
    actions: 'Pure abduction (primary gaze)',
    innervation: 'CN VI — Abducens Nerve',
    keyFact: 'Mnemonic: LR6. Longest rectus tendon (~8.8 mm).',
    clinicalPearl: 'Paralysis prevents abduction past midline, causing horizontal diplopia.',
  },
  {
    id: 'fc_so',
    muscleId: 'SO',
    frontTitle: 'Superior Oblique (SO)',
    frontSubtitle: 'Musculus obliquus superior',
    origin: 'Sphenoid body superomedial to optic canal (mechanical pulley: Trochlea)',
    insertion: 'Posterosuperolateral sclera (deep to SR)',
    actions: 'Intorsion · Depression · Abduction',
    innervation: 'CN IV — Trochlear Nerve',
    keyFact: 'Mnemonic: SO4. CN IV enters orbit OUTSIDE the Annulus of Zinn.',
    clinicalPearl: 'Primary depressor in adduction (Down-Left for OD); palsy impairs descending stairs.',
  },
  {
    id: 'fc_io',
    muscleId: 'IO',
    frontTitle: 'Inferior Oblique (IO)',
    frontSubtitle: 'Musculus obliquus inferior',
    origin: 'Maxillary orbital floor (anteromedial, NOT orbital apex)',
    insertion: 'Posterolateral sclera near macula',
    actions: 'Extorsion · Elevation · Abduction',
    innervation: 'CN III — Inferior Division',
    keyFact: 'Only extraocular muscle originating anteriorly instead of the orbital apex.',
    clinicalPearl: 'Primary elevator in adduction (Up-Left for OD).',
  },
  {
    id: 'fc_lps',
    muscleId: 'LPS',
    frontTitle: 'Levator Palpebrae Superioris (LPS)',
    frontSubtitle: 'Musculus levator palpebrae superioris',
    origin: 'Lesser wing of sphenoid above Annulus of Zinn',
    insertion: 'Superior tarsal plate & upper eyelid skin (via aponeurosis)',
    actions: 'Elevates upper eyelid (does NOT rotate globe)',
    innervation: 'CN III — Superior Division',
    keyFact: 'Courses directly superior to the Superior Rectus belly.',
    clinicalPearl: 'CN III damage leads to marked upper eyelid ptosis.',
  },
];

export interface LabelingTarget {
  id: StructureId;
  prompt: string;
  hint: string;
}

export const LABELING_TARGETS: LabelingTarget[] = [
  { id: 'superior_rectus', prompt: 'Superior Rectus (SR)', hint: 'Superior globe-rotating rectus muscle below LPS.' },
  { id: 'inferior_rectus', prompt: 'Inferior Rectus (IR)', hint: 'Inferior rectus inserting 6.5 mm from the limbus.' },
  { id: 'medial_rectus', prompt: 'Medial Rectus (MR)', hint: 'Nasal side (+X); closest insertion to limbus (5.5 mm).' },
  { id: 'lateral_rectus', prompt: 'Lateral Rectus (LR)', hint: 'Temporal side (−X); innervated by CN VI.' },
  { id: 'superior_oblique', prompt: 'Superior Oblique (SO) Belly', hint: 'Superomedial muscle belly traveling toward the trochlea.' },
  { id: 'trochlea', prompt: 'Trochlea', hint: 'Cartilaginous pulley at the anteromedial superior rim.' },
  { id: 'inferior_oblique', prompt: 'Inferior Oblique (IO)', hint: 'Originates anteromedially on orbital floor, sweeps beneath IR.' },
  { id: 'levator_palpebrae', prompt: 'Levator Palpebrae Superioris (LPS)', hint: 'Uppermost muscle above SR; elevates the upper eyelid.' },
  { id: 'annulus_of_zinn', prompt: 'Annulus of Zinn', hint: 'Fibrous common tendinous ring at the orbital apex.' },
  { id: 'optic_nerve', prompt: 'Optic Nerve (CN II)', hint: 'Posterior sensory nerve exiting slightly nasal to the pole.' },
];

export interface YoutubeVideoItem {
  id: string;
  titleEn: string;
  titleFa: string;
  author: string;
  descEn: string;
  descFa: string;
}

/** Curated YouTube lectures (verified video IDs, checked 2026-12-31). */
export const YOUTUBE_VIDEOS: YoutubeVideoItem[] = [
  {
    id: '19mYAwB-Iqk',
    titleEn: 'Extraocular Muscles | Head & Neck Anatomy',
    titleFa: 'عضلات خارج چشمی | آناتومی سر و گردن',
    author: 'YouTube',
    descEn: 'All seven extraocular muscles: origins, insertions, actions and the LR6 SO4 R3 innervation rule.',
    descFa: 'هر هفت عضلهٔ خارج چشمی: مبدأ، اتصال، عملکرد و قاعدهٔ عصب‌دهی LR6 SO4 R3.',
  },
  {
    id: 'PpSOteaxvso',
    titleEn: '2-Minute Neuroscience: Oculomotor Nerve (Cranial Nerve III)',
    titleFa: 'عصب حرکتی چشم (زوج سوم مغزی) در دو دقیقه',
    author: 'Neuroscientifically Challenged',
    descEn: 'CN III supply to MR, SR, IR, IO and LPS, plus what a CN III lesion looks like.',
    descFa: 'عصب‌دهی زوج سوم به چهار عضله و بالا برندهٔ پلک، و نشانه‌های آسیب آن.',
  },
  {
    id: 'RTpuX4ZeXD8',
    titleEn: '2-Minute Neuroscience: Trochlear Nerve (Cranial Nerve IV)',
    titleFa: 'عصب قرقره‌ای (زوج چهارم مغزی) در دو دقیقه',
    author: 'Neuroscientifically Challenged',
    descEn: 'CN IV and the superior oblique: intorsion, depression in adduction, and palsy signs.',
    descFa: 'زوج چهارم و عضلهٔ مایل فوقانی: چرخش داخلی، پایین‌آوردن در اداکشن و نشانه‌های فلج.',
  },
  {
    id: 'jZD_--i9vBM',
    titleEn: 'Cranial Nerves: Basic Anatomy, Functions, Effects of Damage, and Clinical Tests',
    titleFa: 'اعصاب مغزی: آناتومی، عملکرد، آسیب و تست‌های بالینی',
    author: 'Alila Medical Media',
    descEn: 'Animated overview of CN III, IV and VI with their clinical tests.',
    descFa: 'مرور انیمیشنی زوج‌های سوم، چهارم و ششم همراه با تست‌های بالینی آن‌ها.',
  },
];
