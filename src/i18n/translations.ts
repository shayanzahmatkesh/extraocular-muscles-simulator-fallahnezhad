/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  CameraPresetId,
  ClinicalConditionId,
  GazePresetId,
  ModuleId,
  MuscleId,
  NerveGroupId,
  NerveId,
  StructureCategory,
  StructureId,
} from '../anatomy/types';
import type { Language } from './LanguageContext';

export const ACADEMIC_CREDITS = {
  en: {
    authorLabel: 'Prepared by',
    authorName: 'Shayan Zahmatkesh',
    supervisorLabel: 'Supervised by',
    supervisorShort: 'Dr. Somaye Fallahnezhad, Semnan University of Medical Sciences',
    bannerText:
      'Prepared by Shayan Zahmatkesh · Supervised by Dr. Somaye Fallahnezhad, Semnan University of Medical Sciences',
  },
  fa: {
    authorLabel: 'تهیه‌کننده',
    authorName: 'شایان زحمت‌کش',
    supervisorLabel: 'استاد راهنما',
    supervisorShort: 'دکتر سمیه فلاح نژاد، دانشگاه علوم پزشکی سمنان',
    bannerText:
      'تهیه‌کننده: شایان زحمت‌کش · استاد راهنما: دکتر سمیه فلاح نژاد، دانشگاه علوم پزشکی سمنان',
  },
} as const;

export const UI_STRINGS: Record<Language, Record<string, string>> = {
  en: {
    appTitle: 'Extraocular Muscles & Eye Movement',
    appSubtitle: '3D Anatomical Atlas & Biomechanical Simulator',
    resetView: 'Reset',
    guideBtn: 'Guide',
    layersBtn: 'Layers',
    inspectorBtn: 'Inspector',
    creditsBtn: 'Credits & Docs',
    showControls: 'Show Camera & H-Test Bar',
    hideControls: 'Hide Bar',
    playHTest: 'H-Test',
    pauseHTest: 'Pause H-Test',
    primaryGaze: 'Primary Gaze',
    reset: 'Reset',
    rightOrbit: 'Right Orbit (OD)',
    orientationAxes: 'Anterior: +X Medial · −X Lateral · +Y Superior',
    hPatternExam: 'H-Pattern Clinical Exam',
    agonist: 'Agonist',
    antagonist: 'Antagonist',
    clickIn3D: 'Click in 3D Model',
    spiralTitle: 'Spiral of Tillaux (Limbus Distance)',
    viewportUnavailable: '3D Viewport Unavailable',
    reloadViewport: 'Reload Viewport',
    explorerTitle: 'Anatomical Layers',
    searchStructures: 'Filter structures...',
    showAll: 'Show All',
    overlaysSection: 'Display & Overlays',
    showLabels: '3D Labels',
    showNerves: 'Cranial Nerves',
    showSpiral: 'Spiral of Tillaux',
    showActionVector: 'Pull Vector',
    showAxes: 'Fick Axes',
    showEyelid: 'Upper Eyelid',
    globeOpacity: 'Sclera Opacity',
    boneOpacity: 'Orbital Bone',
    fatOpacity: 'Orbital Fat',
    inspectorTitle: 'Anatomical Inspector',
    selectPromptTitle: 'Interactive 3D Orbit (OD)',
    selectPromptBody:
      'Click any extraocular muscle, tendon, cranial nerve, or orbital landmark directly on the 3D model to view its origin, insertion, innervation, biomechanics, and clinical testing.',
    origin: 'Origin',
    insertion: 'Insertion',
    innervation: 'Innervation',
    bloodSupply: 'Blood Supply',
    primaryAction: 'Primary Action',
    secondaryAction: 'Secondary Action',
    tertiaryAction: 'Tertiary Action',
    clinicalTest: 'Clinical Testing Field',
    surgicalNote: 'Anatomical & Clinical Pearl',
    isolate: 'Isolate',
    unisolate: 'Show All',
    hide: 'Hide',
    gazeSimulator: 'Gaze & Contraction Simulator',
    cardinalPositions: '9 Cardinal Positions of Gaze',
    manualControls: 'Manual Fick Axes',
    horizontalYaw: 'Horizontal (Adduction / Abduction)',
    verticalPitch: 'Vertical (Elevation / Depression)',
    torsionRoll: 'Torsion (Intorsion / Extorsion)',
    eyelidOpening: 'Upper Eyelid (LPS)',
    liveActivations: 'Live Muscle Contraction (Sherrington’s Law)',
    cranialNervesTitle: 'Cranial Nerve Innervation',
    sofRule: 'LR₆ SO₄ · All Others CN III (R₃)',
    clinicalPalsiesTitle: 'Clinical Palsy & Strabismus Simulator',
    restingDeviation: 'Resting Eye Position',
    diplopiaPattern: 'Diplopia & Head Posture',
    affectedMuscles: 'Impaired Muscles',
    quizTitle: 'Anatomy & Clinical Quiz',
    flashcardsTitle: 'High-Yield Flashcards',
    labelingTitle: '3D Structure Identification',
    videosTitle: 'YouTube Video Lectures',
    referencesTitle: 'Academic Credits, References & Documentation',
    close: 'Close',
    quickStartTitle: 'Quick User Guide',
    quickStartSubtitle: 'How to explore the 3D Extraocular Muscles Atlas effectively',
    dontShowAgain: 'Got it, start exploring',
    studyTools: 'Study Tools',
    exploreMode: 'Explore',
  },
  fa: {
    appTitle: 'اطلس سه‌بعدی عضلات خارج چشمی و حرکات چشم',
    appSubtitle: 'شبیه‌ساز آناتومیک و بیومکانیک چشم راست (OD)',
    resetView: 'بازنشانی',
    guideBtn: 'راهنما',
    layersBtn: 'لایه‌ها',
    inspectorBtn: 'جزئیات',
    creditsBtn: 'منابع و اعتبار',
    showControls: 'نمایش نوار دوربین و تست H',
    hideControls: 'مخفی کردن نوار',
    playHTest: 'آزمون H',
    pauseHTest: 'توقف آزمون H',
    primaryGaze: 'نگاه مستقیم',
    reset: 'بازنشانی',
    rightOrbit: 'حدقه چشم راست (OD)',
    orientationAxes: 'نمای قدامی: +X داخلی (بینی) · −X خارجی (گیجگاهی) · +Y فوقانی',
    hPatternExam: 'معاینه بالینی الگوی H',
    agonist: 'عضله منقبض‌شونده (آگونیست)',
    antagonist: 'عضله شل‌شونده (آنتاگونیست)',
    clickIn3D: 'روی مدل سه‌بعدی کلیک کنید',
    spiralTitle: 'مارپیچ تیلو (فاصله از لیمبوس قرنیه)',
    viewportUnavailable: 'نمای سه‌بعدی در دسترس نیست',
    reloadViewport: 'بارگذاری مجدد',
    explorerTitle: 'لایه‌های آناتومیک',
    searchStructures: 'جستجوی ساختار آناتومیک...',
    showAll: 'نمایش همه',
    overlaysSection: 'تنظیمات نمایش و لایه‌ها',
    showLabels: 'برچسب‌های سه‌بعدی',
    showNerves: 'اعصاب مغزی (III, IV, VI)',
    showSpiral: 'مارپیچ تیلو (Spiral of Tillaux)',
    showActionVector: 'بردار نیروی کشش عضله',
    showAxes: 'محورهای چرخش فیک (Fick)',
    showEyelid: 'پلک فوقانی',
    globeOpacity: 'شفافیت صلبیه (Sclera)',
    boneOpacity: 'شفافیت استخوان حدقه',
    fatOpacity: 'چربی حدقه',
    inspectorTitle: 'بررسی دقیق آناتومیک',
    selectPromptTitle: 'اطلس تعاملی حدقه راست (OD)',
    selectPromptBody:
      'روی هر عضله خارج چشمی، تاندون، عصب مغزی یا ساختار استخوانی در مدل سه‌بعدی کلیک کنید تا مبدا، انتها، عصب‌دهی، خون‌رسانی، مکانیسم انقباض و آزمون بالینی آن را مشاهده کنید.',
    origin: 'مبدأ (Origin)',
    insertion: 'انتها / اتصال (Insertion)',
    innervation: 'عصب‌دهی (Innervation)',
    bloodSupply: 'خون‌رسانی (Blood Supply)',
    primaryAction: 'عملکرد اصلی (Primary)',
    secondaryAction: 'عملکرد ثانویه (Secondary)',
    tertiaryAction: 'عملکرد ثالثیه (Tertiary)',
    clinicalTest: 'آزمون بالینی (Clinical Testing)',
    surgicalNote: 'نکته آناتومیک و بالینی',
    isolate: 'جداسازی (Isolate)',
    unisolate: 'نمایش همه',
    hide: 'مخفی کردن',
    gazeSimulator: 'شبیه‌ساز جهت نگاه و انقباض عضلات',
    cardinalPositions: '۹ جهت اصلی نگاه (Cardinal Positions)',
    manualControls: 'کنترل دستی محورهای فیک',
    horizontalYaw: 'حرکت افقی (اداکشن / ابداکشن)',
    verticalPitch: 'حرکت عمودی (بالا / پایین)',
    torsionRoll: 'چرخش محوری (اینتورشن / اکستورشن)',
    eyelidOpening: 'باز شدن پلک فوقانی (LPS)',
    liveActivations: 'میزان انقباض زنده عضلات (قانون شرینگتون)',
    cranialNervesTitle: 'عصب‌دهی اعصاب مغزی چشم',
    sofRule: 'فرمول طلایی: LR₆ SO₄ و بقیه با زوج ۳ (CN III)',
    clinicalPalsiesTitle: 'شبیه‌ساز فلج اعصاب و استرابیسم',
    restingDeviation: 'وضعیت انحراف چشم در استراحت',
    diplopiaPattern: 'الگوی دوبینی و وضعیت جبرانی سر',
    affectedMuscles: 'عضلات درگیر',
    quizTitle: 'آزمون آناتومی و بالینی',
    flashcardsTitle: 'فلش‌کارت‌های مرور سریع',
    labelingTitle: 'شناسایی ساختار روی مدل سه‌بعدی',
    videosTitle: 'ویدیوهای آموزشی یوتیوب',
    referencesTitle: 'اطلاعات علمی، استاد راهنما و منابع',
    close: 'بستن',
    quickStartTitle: 'راهنمای سریع استفاده از اطلس',
    quickStartSubtitle: 'چگونه از امکانات سه‌بعدی و آموزشی این وب‌سایت استفاده کنید',
    dontShowAgain: 'متوجه شدم، شروع کنیم',
    studyTools: 'ابزارهای آموزشی',
    exploreMode: 'کاوش سه‌بعدی',
  },
};

export const MODULE_LABELS: Record<Language, Record<ModuleId, string>> = {
  en: {
    atlas: '3D Atlas',
    movements: 'Movements',
    nerves: 'Cranial Nerves',
    clinical: 'Clinical Palsies',
    quiz: 'Quiz',
    flashcards: 'Flashcards',
    labeling: '3D Labeling',
    videos: 'Videos',
    references: 'Credits & Docs',
  },
  fa: {
    atlas: 'اطلس سه‌بعدی',
    movements: 'حرکات و انقباض',
    nerves: 'اعصاب مغزی',
    clinical: 'فلج و بالینی',
    quiz: 'آزمون',
    flashcards: 'فلش‌کارت',
    labeling: 'تمرین شناسایی',
    videos: 'ویدیوها',
    references: 'منابع و اعتبار',
  },
};

export const CAMERA_LABELS: Record<Language, Record<CameraPresetId, string>> = {
  en: {
    oblique: '3/4 Orbit',
    anterior: 'Anterior',
    superior: 'Superior',
    inferior: 'Inferior',
    medial: 'Medial',
    lateral: 'Lateral',
    posterior: 'Posterior',
    apex: 'Apex',
  },
  fa: {
    oblique: 'سه‌رخ',
    anterior: 'قدامی',
    superior: 'فوقانی',
    inferior: 'تحتانی',
    medial: 'داخلی',
    lateral: 'خارجی',
    posterior: 'خلفی',
    apex: 'رأس حدقه',
  },
};

export const CATEGORY_LABELS: Record<Language, Record<StructureCategory, string>> = {
  en: {
    rectus: 'Rectus Muscles (4)',
    oblique: 'Oblique Muscles (2)',
    eyelid: 'Eyelid & Levator',
    nerve: 'Cranial Nerves (III, IV, VI)',
    globe: 'Eyeball & Optic Nerve',
    orbital: 'Orbital Landmarks & Bone',
  },
  fa: {
    rectus: 'عضلات مستقیم (۴ عضله)',
    oblique: 'عضلات مایل (۲ عضله)',
    eyelid: 'پلک و بالا برنده پلک',
    nerve: 'اعصاب مغزی (III, IV, VI)',
    globe: 'کره چشم و عصب بینایی',
    orbital: 'استخوان و ساختارهای حدقه',
  },
};

export const STRUCTURE_NAMES_FA: Record<StructureId, string> = {
  eyeball: 'کره چشم (Eyeball)',
  sclera: 'صلبیه (Sclera)',
  cornea: 'قرنیه (Cornea)',
  iris: 'عنبیه (Iris)',
  pupil: 'مردمک (Pupil)',
  lens: 'عدسی (Lens)',
  optic_nerve: 'عصب بینایی (CN II)',
  optic_nerve_head: 'دیسک بینایی (Optic Disc)',
  orbital_apex: 'رأس حدقه (Orbital Apex)',
  annulus_of_zinn: 'حلقه تاندونی مشترک (Annulus of Zinn)',
  superior_rectus: 'عضله مستقیم فوقانی (SR)',
  inferior_rectus: 'عضله مستقیم تحتانی (IR)',
  medial_rectus: 'عضله مستقیم داخلی (MR)',
  lateral_rectus: 'عضله مستقیم خارجی (LR)',
  superior_oblique: 'عضله مایل فوقانی (SO)',
  superior_oblique_tendon: 'تاندون منعطف مایل فوقانی (SO Tendon)',
  trochlea: 'قرقره (Trochlea)',
  inferior_oblique: 'عضله مایل تحتانی (IO)',
  inferior_oblique_origin: 'مبدأ مایل تحتانی (کف حدقه)',
  levator_palpebrae: 'بالابرنده پلک فوقانی (LPS)',
  levator_aponeurosis: 'آپونوروز بالابرنده پلک',
  upper_eyelid: 'پلک فوقانی (Upper Eyelid)',
  orbital_bones: 'دیواره استخوانی حدقه',
  orbital_fat: 'چربی حدقه (Orbital Fat)',
  cn3_superior: 'شاخه فوقانی زوج ۳ (CN III Sup)',
  cn3_inferior: 'شاخه تحتانی زوج ۳ (CN III Inf)',
  cn4_trochlear: 'عصب قرقره‌ای (CN IV)',
  cn6_abducens: 'عصب ابدوسنس (CN VI)',
};

export const GAZE_PRESET_LABELS_FA: Record<
  GazePresetId,
  { label: string; shortLabel: string; clinicalField: string; description: string }
> = {
  primary: {
    label: 'وضعیت اولیه (Primary)',
    shortLabel: 'مستقیم',
    clinicalField: 'مرکز',
    description: 'نگاه مستقیم به جلو. هر شش عضله چرخاننده کره چشم در تعادل استراحت قرار دارند.',
  },
  elevation: {
    label: 'نگاه به بالا (Elevation)',
    shortLabel: 'بالا',
    clinicalField: 'بالا خالص',
    description: 'حرکت عمودی به بالا با همکاری مستقیم فوقانی (SR) و مایل تحتانی (IO) برای خنثی کردن چرخش‌های جانبی.',
  },
  depression: {
    label: 'نگاه به پایین (Depression)',
    shortLabel: 'پایین',
    clinicalField: 'پایین خالص',
    description: 'حرکت عمودی به پایین با همکاری مستقیم تحتانی (IR) و مایل فوقانی (SO).',
  },
  abduction: {
    label: 'ابداکشن (نگاه به خارج)',
    shortLabel: 'خارج (LR)',
    clinicalField: 'میدان LR',
    description: 'چرخش کره چشم به سمت گیجگاه (راست بیمار در چشم راست) توسط عضله مستقیم خارجی (LR - زوج ۶).',
  },
  adduction: {
    label: 'اداکشن (نگاه به داخل)',
    shortLabel: 'داخل (MR)',
    clinicalField: 'میدان MR',
    description: 'چرخش کره چشم به سمت بینی (چپ بیمار در چشم راست) توسط عضله مستقیم داخلی (MR - زوج ۳).',
  },
  intorsion: {
    label: 'اینتورشن (چرخش داخلی)',
    shortLabel: 'اینتورشن',
    clinicalField: 'SO + SR',
    description: 'چرخش قطب ساعت ۱۲ قرنیه به سمت بینی؛ عمدتاً توسط مایل فوقانی (SO) و مستقیم فوقانی (SR).',
  },
  extorsion: {
    label: 'اکستورشن (چرخش خارجی)',
    shortLabel: 'اکستورشن',
    clinicalField: 'IO + IR',
    description: 'چرخش قطب ساعت ۱۲ قرنیه به سمت گیجگاه؛ عمدتاً توسط مایل تحتانی (IO) و مستقیم تحتانی (IR).',
  },
  elevation_abduction: {
    label: 'بالا و خارج (ابداکشن + بالا)',
    shortLabel: 'بالا در ابداکشن',
    clinicalField: 'میدان SR',
    description: 'میدان آزمون اختصاصی عضله مستقیم فوقانی (SR) — در ابداکشن، محور بینایی با مسیر SR هم‌راستا می‌شود.',
  },
  depression_abduction: {
    label: 'پایین و خارج (ابداکشن + پایین)',
    shortLabel: 'پایین در ابداکشن',
    clinicalField: 'میدان IR',
    description: 'میدان آزمون اختصاصی عضله مستقیم تحتانی (IR) — در ابداکشن، IR به‌عنوان پایین‌برنده خالص عمل می‌کند.',
  },
  elevation_adduction: {
    label: 'بالا و داخل (اداکشن + بالا)',
    shortLabel: 'بالا در اداکشن',
    clinicalField: 'میدان IO',
    description: 'میدان آزمون اختصاصی عضله مایل تحتانی (IO) — در اداکشن، IO بالابرنده اصلی چشم است.',
  },
  depression_adduction: {
    label: 'پایین و داخل (اداکشن + پایین)',
    shortLabel: 'پایین در اداکشن',
    clinicalField: 'میدان SO',
    description: 'میدان آزمون اختصاصی عضله مایل فوقانی (SO) — برای پایین رفتن از پله و مطالعه حیاتی است.',
  },
  up_right: {
    label: 'بالا-راست (میدان SR)',
    shortLabel: 'بالا-راست',
    clinicalField: 'میدان SR',
    description: 'نگاه به بالا و خارج در چشم راست؛ جهت اختصاصی ارزیابی عضله مستقیم فوقانی (SR).',
  },
  up_left: {
    label: 'بالا-چپ (میدان IO)',
    shortLabel: 'بالا-چپ',
    clinicalField: 'میدان IO',
    description: 'نگاه به بالا و داخل در چشم راست؛ جهت اختصاصی ارزیابی عضله مایل تحتانی (IO).',
  },
  down_right: {
    label: 'پایین-راست (میدان IR)',
    shortLabel: 'پایین-راست',
    clinicalField: 'میدان IR',
    description: 'نگاه به پایین و خارج در چشم راست؛ جهت اختصاصی ارزیابی عضله مستقیم تحتانی (IR).',
  },
  down_left: {
    label: 'پایین-چپ (میدان SO)',
    shortLabel: 'پایین-چپ',
    clinicalField: 'میدان SO',
    description: 'نگاه به پایین و داخل در چشم راست؛ جهت اختصاصی ارزیابی عضله مایل فوقانی (SO).',
  },
};

export const ROLE_LABELS_FA: Record<string, string> = {
  agonist: 'آگونیست (منقبض)',
  synergist: 'هم‌یار (سینرژیست)',
  antagonist: 'آنتاگونیست (شل)',
  resting: 'تونوس استراحت',
  eyelid: 'پلک فوقانی',
};

export const H_TEST_LABELS_FA: Record<string, string> = {
  'Primary Position': 'وضعیت اولیه (مستقیم)',
  'Abduction (Patient Right)': 'ابداکشن (نگاه به خارج)',
  'Up-Right (SR Field)': 'بالا و خارج (میدان SR)',
  'Down-Right (IR Field)': 'پایین و خارج (میدان IR)',
  'Return Lateral': 'بازگشت به خارج',
  'Cross Primary Center': 'عبور از مرکز',
  'Adduction (Patient Left)': 'اداکشن (نگاه به داخل)',
  'Up-Left (IO Field)': 'بالا و داخل (میدان IO)',
  'Down-Left (SO Field)': 'پایین و داخل (میدان SO)',
  'Return Medial': 'بازگشت به داخل',
  'Return Primary Position': 'بازگشت به وضعیت اولیه',
  Balanced: 'متعادل',
};

export interface MuscleTranslationFa {
  name: string;
  origin: string;
  insertion: string;
  innervation: string;
  bloodSupply: string;
  primaryAction: string;
  secondaryAction: string;
  tertiaryAction: string;
  clinicalTest: string;
  pearl: string;
}

export const MUSCLES_FA: Record<MuscleId, MuscleTranslationFa> = {
  SR: {
    name: 'عضله مستقیم فوقانی (Superior Rectus)',
    origin: 'بخش فوقانی حلقه تاندونی مشترک (Annulus of Zinn) در رأس حدقه',
    insertion: 'صلبیه فوقانی، ۷٫۷ میلی‌متر خلف لیمبوس قرنیه (دورترین در مارپیچ تیلو)',
    innervation: 'شاخه فوقانی عصب زوج ۳ (Oculomotor CN III)',
    bloodSupply: 'شاخه عضلانی فوقانی شریان افتالمیک (۲ شریان مژگانی قدامی)',
    primaryAction: 'بالا بردن چشم (Elevation / Supraduction) — حداکثر در ابداکشن ۲۳ درجه',
    secondaryAction: 'اینتورشن (چرخش داخلی قطب فوقانی)',
    tertiaryAction: 'اداکشن (چرخش جزئی به سمت بینی)',
    clinicalTest: 'از بیمار بخواهید به خارج (ابداکشن) و سپس به بالا نگاه کند.',
    pearl: 'تاندون مایل فوقانی دقیقاً از زیر عضله مستقیم فوقانی عبور می‌کند. محور عضله ۲۳ درجه نسبت به محور بینایی زاویه دارد.',
  },
  IR: {
    name: 'عضله مستقیم تحتانی (Inferior Rectus)',
    origin: 'بخش تحتانی حلقه تاندونی مشترک (Annulus of Zinn)',
    insertion: 'صلبیه تحتانی، ۶٫۵ میلی‌متر خلف لیمبوس قرنیه',
    innervation: 'شاخه تحتانی عصب زوج ۳ (Oculomotor CN III)',
    bloodSupply: 'شاخه عضلانی تحتانی شریان افتالمیک و شریان اینفرااوربیتال',
    primaryAction: 'پایین بردن چشم (Depression / Infraduction) — حداکثر در ابداکشن ۲۳ درجه',
    secondaryAction: 'اکستورشن (چرخش خارجی)',
    tertiaryAction: 'اداکشن (چرخش جزئی به داخل)',
    clinicalTest: 'از بیمار بخواهید به خارج (ابداکشن) و سپس به پایین نگاه کند.',
    pearl: 'شایع‌ترین عضله‌ای که در شکستگی کف حدقه (Blowout Fracture) گیر می‌افتد و باعث محدودیت نگاه به بالا می‌شود.',
  },
  MR: {
    name: 'عضله مستقیم داخلی (Medial Rectus)',
    origin: 'بخش داخلی حلقه تاندونی مشترک (Annulus of Zinn)',
    insertion: 'صلبیه داخلی، ۵٫۵ میلی‌متر خلف لیمبوس قرنیه (نزدیک‌ترین در مارپیچ تیلو)',
    innervation: 'شاخه تحتانی عصب زوج ۳ (Oculomotor CN III)',
    bloodSupply: 'شاخه عضلانی تحتانی شریان افتالمیک (۲ شریان مژگانی قدامی)',
    primaryAction: 'اداکشن خالص (چرخش کره چشم به سمت بینی)',
    secondaryAction: 'ندارد (حرکت افقی خالص در وضعیت اولیه)',
    tertiaryAction: 'ندارد',
    clinicalTest: 'از بیمار بخواهید مستقیماً به سمت بینی (داخل) نگاه کند.',
    pearl: 'بزرگ‌ترین، قوی‌ترین و نزدیک‌ترین عضله مستقیم به لیمبوس قرنیه است. در همگرایی (Convergence) هنگام مطالعه نقش اصلی دارد.',
  },
  LR: {
    name: 'عضله مستقیم خارجی (Lateral Rectus)',
    origin: 'بخش خارجی حلقه تاندونی مشترک (دو سر در اطراف شکاف حدقه‌ای فوقانی)',
    insertion: 'صلبیه خارجی، ۶٫۹ میلی‌متر خلف لیمبوس قرنیه',
    innervation: 'عصب ابدوسنس (زوج ۶ — CN VI)',
    bloodSupply: 'شریان لاکریمال و شاخه عضلانی تحتانی (فقط ۱ شریان مژگانی قدامی)',
    primaryAction: 'ابداکشن خالص (چرخش کره چشم به سمت گیجگاه)',
    secondaryAction: 'ندارد',
    tertiaryAction: 'ندارد',
    clinicalTest: 'از بیمار بخواهید مستقیماً به سمت خارج (گوش) نگاه کند.',
    pearl: 'تنها عضله مستقیم است که تنها ۱ شریان مژگانی قدامی دارد و توسط زوج ۶ عصب‌دهی می‌شود (LR₆).',
  },
  SO: {
    name: 'عضله مایل فوقانی (Superior Oblique)',
    origin: 'تنه استخوان اسفنوئید، فوقانی-داخلی کانال اپتیک (خارج از حلقه زین)',
    insertion: 'پس از عبور از قرقره (Trochlea)، از زیر SR گذشته و به ربع خلفی-فوقانی-خارجی صلبیه متصل می‌شود',
    innervation: 'عصب قرقره‌ای (زوج ۴ — Trochlear CN IV)',
    bloodSupply: 'شاخه عضلانی فوقانی شریان افتالمیک',
    primaryAction: 'اینتورشن (چرخش داخلی ساعت ۱۲ قرنیه به سمت بینی)',
    secondaryAction: 'پایین بردن چشم (Depression) — حداکثر در حالت اداکشن',
    tertiaryAction: 'ابداکشن',
    clinicalTest: 'از بیمار بخواهید به داخل (سمت بینی) و سپس به پایین نگاه کند.',
    pearl: 'طولانی‌ترین و نازک‌ترین تاندون را دارد. قرقره (Trochlea) مبدأ عملکردی آن است. در فلج زوج ۴، بیمار سر را به سمت مقابل کج می‌کند.',
  },
  IO: {
    name: 'عضله مایل تحتانی (Inferior Oblique)',
    origin: 'کف قدامی-داخلی حدقه (استخوان ماگزیلا، کنار حفره اشکی) — تنها عضله بدون مبدأ در رأس حدقه!',
    insertion: 'از زیر عضله IR عبور کرده و به ربع خلفی-تحتانی-خارجی صلبیه (نزدیک ماکولا) متصل می‌شود',
    innervation: 'شاخه تحتانی عصب زوج ۳ (Oculomotor CN III)',
    bloodSupply: 'شریان اینفرااوربیتال و شاخه عضلانی تحتانی افتالمیک',
    primaryAction: 'اکستورشن (چرخش خارجی ساعت ۱۲ قرنیه)',
    secondaryAction: 'بالا بردن چشم (Elevation) — حداکثر در حالت اداکشن',
    tertiaryAction: 'ابداکشن',
    clinicalTest: 'از بیمار بخواهید به داخل (سمت بینی) و سپس به بالا نگاه کند.',
    pearl: 'تنها عضله خارج چشمی است که از قدام حدقه منشأ می‌گیرد و به دلیل نزدیکی محل اتصال به ماکولا، در جراحی استرابیسم حساسیت بالایی دارد.',
  },
  LPS: {
    name: 'عضله بالابرنده پلک فوقانی (Levator Palpebrae Superioris)',
    origin: 'بال کوچک استخوان اسفنوئید، دقیقاً بالای حلقه زین و کانال اپتیک',
    insertion: 'توسط آپونوروز پهن به صفحه تارسال فوقانی و پوست پلک فوقانی (به کره چشم متصل نمی‌شود)',
    innervation: 'شاخه فوقانی عصب زوج ۳ (CN III)؛ عضله مولر مجاور آن عصب‌دهی سمپاتیک دارد',
    bloodSupply: 'شاخه عضلانی فوقانی و سوپرااوربیتال شریان افتالمیک',
    primaryAction: 'بالا بردن و باز نگه داشتن پلک فوقانی',
    secondaryAction: 'هماهنگی با مستقیم فوقانی هنگام نگاه به بالا',
    tertiaryAction: 'ندارد (کره چشم را نمی‌چرخاند)',
    clinicalTest: 'ارزیابی ارتفاع شکاف پلکی و وجود پتوز (افتادگی پلک).',
    pearl: 'در فلج کامل زوج ۳ باعث پتوز شدید و کامل می‌شود، در حالی که در سندرم هورنر (آسیب سمپاتیک به عضله مولر) پتوز خفیف است.',
  },
};

export const NERVE_LABELS_FA: Record<NerveId, { name: string; course: string; summary: string }> = {
  CN3_SUP: {
    name: 'شاخه فوقانی زوج ۳ (CN III Superior)',
    course: 'از داخل حلقه زین وارد حدقه شده و بالای عصب بینایی به SR و LPS می‌رود.',
    summary: 'عصب‌دهی عضله مستقیم فوقانی (SR) و بالابرنده پلک فوقانی (LPS).',
  },
  CN3_INF: {
    name: 'شاخه تحتانی زوج ۳ (CN III Inferior)',
    course: 'از داخل حلقه زین عبور کرده و به MR، IR، IO و گانگلیون مژگانی (پاراسمپاتیک مردمک) شاخه می‌دهد.',
    summary: 'عصب‌دهی مستقیم داخلی، مستقیم تحتانی، مایل تحتانی و فیبرهای پاراسمپاتیک تنگ‌کننده مردمک.',
  },
  CN4: {
    name: 'عصب قرقره‌ای (Trochlear — CN IV)',
    course: 'از خارج و بالای حلقه زین وارد شکاف حدقه‌ای فوقانی می‌شود و سطح فوقانی SO را عصب می‌دهد.',
    summary: 'تنها عضله مایل فوقانی (SO) را عصب می‌دهد. تنها عصب مغزی که از سطح خلفی ساقه مغز خارج می‌شود.',
  },
  CN6: {
    name: 'عصب ابدوسنس (Abducens — CN VI)',
    course: 'از داخل حلقه زین عبور کرده و وارد سطح داخلی (عمقی) عضله مستقیم خارجی می‌شود.',
    summary: 'تنها عضله مستقیم خارجی (LR) را عصب می‌دهد و مسئول ابداکشن چشم است.',
  },
};

export const NERVE_GROUP_LABELS_FA: Record<NerveGroupId, string> = {
  CN3: 'عصب حرکتی چشم (زوج ۳)',
  CN4: 'عصب قرقره‌ای (زوج ۴)',
  CN6: 'عصب ابدوسنس (زوج ۶)',
};

export const CLINICAL_FA: Record<
  ClinicalConditionId,
  { name: string; resting: string; diplopia: string; summary: string }
> = {
  normal: {
    name: 'عملکرد طبیعی (Normal)',
    resting: 'چشم در وضعیت مستقیم متعادل و پلک کاملاً باز است.',
    diplopia: 'بدون دوبینی (تطابق کامل حرکات هر دو چشم).',
    summary: 'تمام اعصاب مغزی III، IV و VI سالم هستند و قوانین شرینگتون و هرینگ به‌درستی عمل می‌کنند.',
  },
  cn3_palsy: {
    name: 'فلج عصب زوج ۳ (CN III Palsy)',
    resting: 'انحراف چشم به «پایین و خارج» (Down and Out) + افتادگی شدید پلک (پتوز).',
    diplopia: 'دوبینی شدید در تمام جهات (در صورت بالا نگه داشتن پلک).',
    summary: 'به دلیل از کار افتادن MR، SR، IR، IO و LPS، کشش بدون رقیب LR (خارج) و SO (پایین و اینتورشن) چشم را به پایین و خارج می‌کشد.',
  },
  cn4_palsy: {
    name: 'فلج عصب زوج ۴ (CN IV Palsy)',
    resting: 'انحراف خفیف به بالا (هیپرتروپی) و اکستورشن چشم درگیر.',
    diplopia: 'دوبینی عمودی هنگام نگاه به پایین و داخل (پایین رفتن از پله یا مطالعه). بیمار سر را به سمت مقابل کج می‌کند.',
    summary: 'فلج عضله مایل فوقانی (SO) موجب ضعف اینتورشن و پایین بردن چشم در حالت اداکشن می‌شود.',
  },
  cn6_palsy: {
    name: 'فلج عصب زوج ۶ (CN VI Palsy)',
    resting: 'انحراف چشم به سمت داخل (ازوتروپی) در نگاه مستقیم.',
    diplopia: 'دوبینی افقی که با نگاه به سمت چشم درگیر (تلاش برای ابداکشن) بدتر می‌شود.',
    summary: 'فلج عضله مستقیم خارجی (LR) مانع از ابداکشن چشم شده و کشش MR چشم را به داخل می‌کشد.',
  },
  so_dysfunction: {
    name: 'اختلال قرقره / سندرم براون (SO / Trochlea)',
    resting: 'در نگاه مستقیم معمولاً طبیعی، اما در نگاه به بالا-داخل گیرکردگی تاندون رخ می‌دهد.',
    diplopia: 'محدودیت بالا بردن چشم در حالت اداکشن (شبیه فلج کاذب مایل تحتانی).',
    summary: 'محدودیت مکانیکی حرکت تاندون مایل فوقانی درون قرقره (Trochlea) مانع از آزاد شدن تاندون هنگام بالا بردن چشم می‌شود.',
  },
  strabismus_esotropia: {
    name: 'استرابیسم همگرا (Esotropia)',
    resting: 'انحراف دائمی کره چشم به سمت بینی (داخل).',
    diplopia: 'دوبینی افقی (در بزرگسالان) یا سرکوب تصویر چشم منحرف (در کودکان).',
    summary: 'غلبه تونوس عضله مستقیم داخلی (MR) نسبت به مستقیم خارجی (LR).',
  },
  strabismus_exotropia: {
    name: 'استرابیسم واگرا (Exotropia)',
    resting: 'انحراف دائمی کره چشم به سمت گیجگاه (خارج).',
    diplopia: 'دوبینی افقی متقاطع و کاهش دید عمقی.',
    summary: 'غلبه تونوس عضله مستقیم خارجی (LR) نسبت به مستقیم داخلی (MR).',
  },
};

export interface GuideStep {
  title: string;
  body: string;
  badge: string;
}

export const USER_GUIDE_STEPS: Record<Language, GuideStep[]> = {
  en: [
    {
      badge: '1 · 3D Navigation',
      title: 'Rotate, Zoom & Inspect Any Structure',
      body: 'Drag anywhere on the 3D scene to orbit around the Right Eye (OD), scroll to zoom, and click directly on any muscle, tendon, nerve, or bone to inspect its full anatomy.',
    },
    {
      badge: '2 · Movements & Contraction',
      title: 'Watch Real-Time Muscle Biomechanics',
      body: 'Open the "Movements" tab or click "H-Test" in the bottom dock to see agonist muscles contract and bulge radially while antagonist muscles elongate smoothly over the sclera.',
    },
    {
      badge: '3 · Cranial Nerves & Palsies',
      title: 'Simulate CN III, IV & VI Lesions',
      body: 'Switch to "Cranial Nerves" to trace CN III, IV, and VI relative to the Annulus of Zinn, or use "Clinical Palsies" to observe classic Down-and-Out (CN III), head-tilt (CN IV), and abduction deficit (CN VI).',
    },
    {
      badge: '4 · Clean Workspace & Bilingual',
      title: 'Customize Layers & Switch EN / فارسی',
      body: 'Use the top-bar buttons to toggle side panels for a distraction-free 3D view, adjust sclera/bone opacity in Layers, or switch instantly between English and Persian (فارسی).',
    },
  ],
  fa: [
    {
      badge: '۱ · ناوبری سه‌بعدی',
      title: 'چرخش، زوم و انتخاب مستقیم ساختارها',
      body: 'با کشیدن ماوس (Drag) روی صحنه سه‌بعدی، اطراف حدقه چشم راست بچرخید، با اسکرول بزرگ‌نمایی کنید و روی هر عضله، تاندون یا عصب کلیک کنید تا مشخصات کامل آناتومیک آن باز شود.',
    },
    {
      badge: '۲ · حرکات چشم و انقباض زنده',
      title: 'مشاهده بیومکانیک واقعی عضلات',
      body: 'وارد بخش «حرکات و انقباض» شوید یا دکمه «آزمون H» را در نوار پایین بزنید تا انقباض عضله آگونیست (کوتاه و حجیم شدن شکم عضله) و شل شدن عضله آنتاگونیست را به‌صورت زنده ببینید.',
    },
    {
      badge: '۳ · اعصاب مغزی و فلج‌های بالینی',
      title: 'شبیه‌سازی فلج زوج‌های ۳، ۴ و ۶',
      body: 'در بخش «اعصاب مغزی» مسیر اعصاب نسبت به حلقه زین را ببینید و در بخش «فلج و بالینی» وضعیت کلاسیک Down-and-Out در فلج زوج ۳، انحراف عمودی زوج ۴ و اختلال ابداکشن زوج ۶ را تجربه کنید.',
    },
    {
      badge: '۴ · فضای خلوت و دوزبانه',
      title: 'مدیریت پنل‌ها و تغییر زبان فارسی / انگلیسی',
      body: 'برای تمرکز روی مدل سه‌بعدی می‌توانید پنل‌های کناری («لایه‌ها» و «جزئیات») را باز و بسته کنید، شفافیت صلبیه و استخوان را تغییر دهید و با دکمه بالای صفحه بین فارسی و انگلیسی جابه‌جا شوید.',
    },
  ],
};

export function t(lang: Language, key: string): string {
  return UI_STRINGS[lang][key] ?? UI_STRINGS.en[key] ?? key;
}
