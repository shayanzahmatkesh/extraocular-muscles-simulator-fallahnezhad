/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  HelpCircle,
  Languages,
  Layers,
  RotateCcw,
} from 'lucide-react';
import {
  applyClinicalConstraint,
  computeMuscleActivations,
  MUSCLE_MOTOR_PULLS,
  sampleHTest,
} from './anatomy/biomechanics';
import { GAZE_PRESETS } from './anatomy/constants';
import { CLINICAL_CASES, STRUCTURES } from './anatomy/data';
import { LABELING_TARGETS } from './anatomy/quizData';
import type {
  CameraPresetId,
  ClinicalConditionId,
  GazePresetId,
  GazeState,
  ModuleId,
  MuscleActivation,
  MuscleId,
  NerveGroupId,
  NerveId,
  OverlayOptions,
  StructureId,
} from './anatomy/types';
import { BottomControlDock } from './components/BottomControlDock';
import {
  FlashcardsModule,
  LabelingModule,
  QuizModule,
  ReferencesDrawer,
  VideosModule,
} from './components/EducationalModules';
import { LeftExplorerPanel } from './components/LeftExplorerPanel';
import { OrbitViewport } from './components/OrbitViewport';
import { RightInspectorPanel } from './components/RightInspectorPanel';
import { UserGuideModal } from './components/UserGuideModal';
import { useLanguage } from './i18n/LanguageContext';
import { LABELING_FA } from './i18n/studyTranslations';
import {
  ACADEMIC_CREDITS,
  MODULE_LABELS,
  STRUCTURE_NAMES_FA,
  t,
} from './i18n/translations';

function buildInitialVisibility(): Record<StructureId, boolean> {
  const map = {} as Record<StructureId, boolean>;
  (Object.keys(STRUCTURES) as StructureId[]).forEach((id) => {
    map[id] = STRUCTURES[id].defaultVisible;
  });
  return map;
}

const DEFAULT_OVERLAYS: OverlayOptions = {
  showLabels: true,
  showSpiralOfTillaux: true,
  showOriginMarkers: false,
  showInsertionMarkers: true,
  showTendons: true,
  showActionVector: false,
  showCranialNerves: true,
  boneOpacity: 0.24,
  fatOpacity: 0,
  globeOpacity: 0.98,
  isolatedStructureId: null,
};

const PRIMARY_GAZE: GazeState = {
  yawDeg: 0,
  pitchDeg: 0,
  torsionDeg: 0,
  eyelidOpen: 0.86,
};

const ALL_NAV_TABS: ModuleId[] = [
  'atlas',
  'movements',
  'nerves',
  'clinical',
  'quiz',
  'flashcards',
  'labeling',
  'videos',
];

export default function App() {
  const { lang, toggleLang } = useLanguage();
  const [activeModule, setActiveModule] = useState<ModuleId>('atlas');
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const [visibility, setVisibility] = useState<Record<StructureId, boolean>>(
    buildInitialVisibility,
  );
  const [selectedStructureId, setSelectedStructureId] = useState<StructureId | null>(null);
  const [hoveredStructureId, setHoveredStructureId] = useState<StructureId | null>(null);
  const [selectedNerveGroup, setSelectedNerveGroup] = useState<NerveGroupId | null>(null);
  const [selectedNerveDivision, setSelectedNerveDivision] = useState<NerveId | null>(null);

  const [rawGaze, setRawGaze] = useState<GazeState>(PRIMARY_GAZE);
  const [activeGazePresetId, setActiveGazePresetId] = useState<GazePresetId | null>('primary');
  const [activeMotorMuscle, setActiveMotorMuscle] = useState<MuscleId | null>(null);
  const [clinicalCondition, setClinicalCondition] = useState<ClinicalConditionId>('normal');
  const [overlays, setOverlays] = useState<OverlayOptions>(DEFAULT_OVERLAYS);

  const [hTestPlaying, setHTestPlaying] = useState(false);
  const [hTestProgress, setHTestProgress] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [hTestMeta, setHTestMeta] = useState({
    label: 'Primary Position',
    primary: 'Balanced',
    antagonist: 'Balanced',
  });

  const [activeCameraPreset, setActiveCameraPreset] = useState<CameraPresetId>('oblique');
  const [cameraCommand, setCameraCommand] = useState<{
    preset: CameraPresetId;
    nonce: number;
  } | null>(null);

  const [activations, setActivations] = useState<Record<MuscleId, MuscleActivation>>(() =>
    computeMuscleActivations(PRIMARY_GAZE, 'normal'),
  );

  // 3D Labeling Exercise state
  const [labelIdx, setLabelIdx] = useState(0);
  const [labelScore, setLabelScore] = useState(0);
  const [labelAttempts, setLabelAttempts] = useState(0);
  const [labelFeedback, setLabelFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const constrainedTargetGaze = useMemo(
    () => applyClinicalConstraint(rawGaze, clinicalCondition),
    [rawGaze, clinicalCondition],
  );

  const triggerCamera = useCallback((preset: CameraPresetId) => {
    setActiveCameraPreset(preset);
    setCameraCommand((prev) => ({ preset, nonce: (prev?.nonce ?? 0) + 1 }));
  }, []);

  const handleSelectModule = useCallback(
    (mod: ModuleId) => {
      setActiveModule(mod);
      if (mod !== 'references') {
        setRightOpen(true);
      }
      if (mod === 'nerves') {
        setOverlays((o) => ({ ...o, showCranialNerves: true }));
      } else if (mod === 'movements') {
        if (clinicalCondition !== 'normal') {
          setClinicalCondition('normal');
        }
      } else if (mod === 'labeling') {
        setSelectedStructureId(null);
        setSelectedNerveGroup(null);
        setSelectedNerveDivision(null);
        setLabelFeedback(null);
      }
    },
    [clinicalCondition],
  );

  const handleToggleVisibility = useCallback((id: StructureId) => {
    setVisibility((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleShowAll = useCallback(() => {
    setVisibility(buildInitialVisibility());
    setOverlays((o) => ({ ...o, isolatedStructureId: null }));
  }, []);

  const handleResetAll = useCallback(() => {
    setVisibility(buildInitialVisibility());
    setSelectedStructureId(null);
    setHoveredStructureId(null);
    setSelectedNerveGroup(null);
    setSelectedNerveDivision(null);
    setClinicalCondition('normal');
    setRawGaze(PRIMARY_GAZE);
    setActiveGazePresetId('primary');
    setActiveMotorMuscle(null);
    setHTestPlaying(false);
    setHTestProgress(0);
    setOverlays(DEFAULT_OVERLAYS);
    triggerCamera('oblique');
  }, [triggerCamera]);

  const handleSelectStructure = useCallback(
    (id: StructureId | null) => {
      if (activeModule === 'labeling' && id) {
        const target = LABELING_TARGETS[labelIdx];
        if (!target) return;
        setLabelAttempts((a) => a + 1);
        const isMatch =
          id === target.id ||
          (target.id === 'superior_oblique' && id === 'superior_oblique_tendon') ||
          (target.id === 'levator_palpebrae' && id === 'levator_aponeurosis');

        if (isMatch) {
          const targetName =
            lang === 'fa'
              ? LABELING_FA[target.id]?.prompt ?? target.prompt
              : target.prompt;
          setLabelScore((s) => s + 1);
          setLabelFeedback({
            correct: true,
            message:
              lang === 'fa'
                ? `آفرین! «${targetName}» را به‌درستی انتخاب کردید.`
                : `Correct! Identified ${targetName}.`,
          });
          setSelectedStructureId(target.id);
          setLabelIdx((i) => i + 1);
        } else {
          const clickedName =
            lang === 'fa'
              ? STRUCTURE_NAMES_FA[id] ?? STRUCTURES[id].name
              : STRUCTURES[id].name;
          setLabelFeedback({
            correct: false,
            message:
              lang === 'fa'
                ? `نادرست — شما روی «${clickedName}» کلیک کردید. دوباره امتحان کنید.`
                : `Not quite — you clicked ${clickedName}. Try again.`,
          });
        }
        return;
      }

      setSelectedNerveGroup(null);
      setSelectedNerveDivision(null);
      setSelectedStructureId(id);
      if (id) {
        setVisibility((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
        setRightOpen(true);
        if (activeModule !== 'atlas') {
          setActiveModule('atlas');
        }
      }
    },
    [activeModule, labelIdx, lang],
  );

  const handleIsolate = useCallback((id: StructureId) => {
    setOverlays((prev) => ({
      ...prev,
      isolatedStructureId: prev.isolatedStructureId === id ? null : id,
    }));
  }, []);

  const handleHide = useCallback((id: StructureId) => {
    setVisibility((prev) => ({ ...prev, [id]: false }));
    setOverlays((prev) =>
      prev.isolatedStructureId === id ? { ...prev, isolatedStructureId: null } : prev,
    );
  }, []);

  const handleSelectGazePreset = useCallback((id: GazePresetId) => {
    const preset = GAZE_PRESETS.find((g) => g.id === id);
    if (!preset) return;
    setHTestPlaying(false);
    setActiveMotorMuscle(null);
    setActiveGazePresetId(id);
    setRawGaze({ ...preset.state });
  }, []);

  const handleChangeGazeManual = useCallback((patch: Partial<GazeState>) => {
    setHTestPlaying(false);
    setActiveMotorMuscle(null);
    setActiveGazePresetId(null);
    setRawGaze((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleMotorPull = useCallback((mid: MuscleId | null) => {
    setHTestPlaying(false);
    if (!mid) {
      setActiveMotorMuscle(null);
      setActiveGazePresetId('primary');
      setRawGaze(PRIMARY_GAZE);
      setOverlays((o) => ({ ...o, showActionVector: false }));
      return;
    }
    const profile = MUSCLE_MOTOR_PULLS[mid];
    setClinicalCondition('normal');
    setActiveMotorMuscle(mid);
    setActiveGazePresetId(null);
    setSelectedNerveGroup(null);
    setSelectedNerveDivision(null);
    setSelectedStructureId(profile.structureId);
    setOverlays((o) => ({ ...o, showActionVector: true }));
    setRawGaze({ ...profile.state });
  }, []);

  const handleQuickDockMotorPull = useCallback(
    (mid: MuscleId) => {
      handleMotorPull(activeMotorMuscle === mid ? null : mid);
    },
    [activeMotorMuscle, handleMotorPull],
  );

  const handleSelectNerve = useCallback((group: NerveGroupId | null, division: NerveId | null) => {
    setSelectedStructureId(null);
    setSelectedNerveGroup(group);
    setSelectedNerveDivision(division);
    setOverlays((o) => ({ ...o, showCranialNerves: true, globeOpacity: 0.72 }));
  }, []);

  const handleSelectClinical = useCallback((id: ClinicalConditionId) => {
    setClinicalCondition(id);
    setHTestPlaying(false);
    setActiveMotorMuscle(null);
    const c = CLINICAL_CASES.find((item) => item.id === id);
    if (c) {
      setRawGaze({ ...c.restingGaze });
      setActiveGazePresetId(null);
    }
  }, []);

  const handleScrubHTest = useCallback((progress01: number) => {
    setHTestPlaying(false);
    setActiveMotorMuscle(null);
    setHTestProgress(progress01);
    const sample = sampleHTest(progress01);
    setRawGaze({ ...sample.state });
    setHTestMeta({
      label: sample.label,
      primary: sample.primaryMuscle,
      antagonist: sample.antagonistMuscle,
    });
  }, []);

  const handleReplayHTest = useCallback(() => {
    setActiveMotorMuscle(null);
    setHTestProgress(0);
    setHTestPlaying(true);
    triggerCamera('anterior');
  }, [triggerCamera]);

  const handleHTestTick = useCallback(
    (progress01: number, label: string, primary: string, antagonist: string) => {
      setHTestProgress(progress01);
      setHTestMeta({ label, primary, antagonist });
    },
    [],
  );

  // Keyboard shortcuts (Desktop)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((c) => !c);
      } else if (e.key === 'r' || e.key === 'R') {
        triggerCamera('oblique');
      } else if (e.code === 'Space') {
        e.preventDefault();
        setActiveMotorMuscle(null);
        setHTestPlaying((p) => !p);
      } else if (e.key === 'ArrowRight') {
        handleChangeGazeManual({ yawDeg: Math.max(-35, rawGaze.yawDeg - 5) });
      } else if (e.key === 'ArrowLeft') {
        handleChangeGazeManual({ yawDeg: Math.min(35, rawGaze.yawDeg + 5) });
      } else if (e.key === 'ArrowUp') {
        handleChangeGazeManual({ pitchDeg: Math.min(30, rawGaze.pitchDeg + 5) });
      } else if (e.key === 'ArrowDown') {
        handleChangeGazeManual({ pitchDeg: Math.max(-30, rawGaze.pitchDeg - 5) });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleChangeGazeManual, rawGaze.pitchDeg, rawGaze.yawDeg, triggerCamera]);

  const activeLabelTarget =
    activeModule === 'labeling' && labelIdx < LABELING_TARGETS.length
      ? lang === 'fa'
        ? LABELING_FA[LABELING_TARGETS[labelIdx].id]?.prompt ?? LABELING_TARGETS[labelIdx].prompt
        : LABELING_TARGETS[labelIdx].prompt
      : undefined;

  const isStudyModule =
    activeModule === 'quiz' ||
    activeModule === 'flashcards' ||
    activeModule === 'labeling' ||
    activeModule === 'videos';

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden bg-slate-50 text-slate-900"
      data-module={activeModule}
      data-clinical={clinicalCondition}
    >
      {/* Clean Minimal Clinical Light Header (with safe-area-inset-top for mobile notches/status bars) */}
      <header className="z-30 flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 sm:px-4">
        {/* Brand & Always-Visible Concise Academic Credits */}
        <div className="flex min-w-0 items-center gap-2">
          <img
            src="./icon.svg"
            alt=""
            className="h-7 w-7 shrink-0 rounded-lg border border-slate-200 shadow-2xs sm:h-8 sm:w-8"
          />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-xs font-bold tracking-tight text-slate-900 sm:text-sm">
              {t(lang, 'appTitle')}
            </div>
            <div className="truncate text-[10px] font-medium text-slate-500">
              {ACADEMIC_CREDITS[lang].bannerText}
            </div>
          </div>
        </div>

        {/* Desktop Center Segmented Navigation (Zero Dropdowns, Zero Clipping!) */}
        <nav
          aria-label="Educational Modules"
          className="hidden shrink-0 items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 xl:flex"
        >
          {ALL_NAV_TABS.map((id) => {
            const active = activeModule === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectModule(id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-white text-sky-700 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {MODULE_LABELS[lang][id]}
              </button>
            );
          })}
        </nav>

        {/* Right Utility Actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => setLeftOpen((o) => !o)}
            title={t(lang, 'layersBtn')}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold transition-colors ${
              leftOpen
                ? 'border-sky-500 bg-sky-50 text-sky-800'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t(lang, 'layersBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            title={t(lang, 'guideBtn')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-400 hover:bg-sky-50 hover:text-sky-800"
          >
            <HelpCircle className="h-3.5 w-3.5 text-sky-600" />
            <span className="hidden sm:inline">{t(lang, 'guideBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectModule('references')}
            title={t(lang, 'creditsBtn')}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold transition-colors ${
              activeModule === 'references'
                ? 'border-sky-500 bg-sky-50 text-sky-800'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t(lang, 'creditsBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            title={lang === 'fa' ? 'چاپ / ذخیره PDF این بخش' : 'Print / save this module as PDF'}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-400 hover:bg-sky-50 hover:text-sky-800"
          >
            <span aria-hidden="true">🖨️</span>
            <span className="hidden md:inline">{lang === 'fa' ? 'چاپ / PDF' : 'Print / PDF'}</span>
          </button>

          <a
            href="https://github.com/shayanzahmatkesh/extraocular-muscles-simulator-fallahnezhad/releases/download/offline-latest/extraocular-muscles-simulator-offline.zip"
            title={lang === 'fa' ? 'نسخهٔ آفلاین کامل سایت (ZIP)' : 'Full offline site (ZIP)'}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-400 hover:bg-sky-50 hover:text-sky-800"
          >
            <span aria-hidden="true">⬇️</span>
            <span className="hidden md:inline">{lang === 'fa' ? 'آفلاین ZIP' : 'Offline ZIP'}</span>
          </a>

          {/* Bilingual EN / فارسی Toggle (generous touch target for mobile) */}
          <button
            type="button"
            onClick={toggleLang}
            title={lang === 'en' ? 'تغییر به فارسی' : 'Switch to English'}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{lang === 'en' ? 'فارسی' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetAll}
            title={t(lang, 'resetView')}
            aria-label={t(lang, 'resetView')}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 transition-colors hover:border-sky-400 hover:bg-sky-50 hover:text-sky-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Medium-Screen Tablet Navigation Strip (lg to xl) */}
      <nav
        aria-label="Tablet Navigation"
        className="no-scrollbar hidden shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50/90 px-3 py-1 lg:flex xl:hidden"
      >
        {ALL_NAV_TABS.map((id) => {
          const active = activeModule === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectModule(id)}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-all ${
                active
                  ? 'bg-sky-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
              }`}
            >
              {MODULE_LABELS[lang][id]}
            </button>
          );
        })}
      </nav>

      {/* Main Responsive Workspace:
          - Desktop (lg+): Horizontal 3-column layout [Layers? | 3D Viewport | Inspector/Study]
          - Mobile (<lg): Vertical non-overlapping split [Top: 3D Viewport | Bottom: Collapsible Sheet] */}
      <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        <LeftExplorerPanel
          open={leftOpen}
          onToggleOpen={() => setLeftOpen((o) => !o)}
          visibility={visibility}
          selectedStructureId={selectedStructureId}
          overlays={overlays}
          onToggleStructureVisibility={handleToggleVisibility}
          onSelectStructure={handleSelectStructure}
          onUpdateOverlays={(patch) => setOverlays((o) => ({ ...o, ...patch }))}
          onShowAll={handleShowAll}
          onResetAll={handleResetAll}
        />

        {/* Hero 3D Viewport — Always unobstructed, minimum 42vh on mobile */}
        <div className="relative min-h-[38vh] min-w-0 flex-1">
          <OrbitViewport
            visibility={visibility}
            selectedStructureId={selectedStructureId}
            hoveredStructureId={hoveredStructureId}
            selectedNerveGroup={selectedNerveGroup}
            selectedNerveDivision={selectedNerveDivision}
            targetGaze={constrainedTargetGaze}
            clinicalCondition={clinicalCondition}
            overlays={overlays}
            hTestPlaying={hTestPlaying}
            hTestProgress={hTestProgress}
            playbackSpeed={playbackSpeed}
            hideLabelsForQuiz={activeModule === 'labeling'}
            cameraCommand={cameraCommand}
            activeHTestLabel={hTestMeta.label}
            activeHTestPrimary={hTestMeta.primary}
            activeHTestAntagonist={hTestMeta.antagonist}
            labelingPromptText={activeLabelTarget}
            onSelectStructure={handleSelectStructure}
            onHoverStructure={setHoveredStructureId}
            onHTestTick={handleHTestTick}
            onActivationsUpdate={setActivations}
          />

          <BottomControlDock
            collapsed={dockCollapsed}
            onToggleCollapsed={() => setDockCollapsed((c) => !c)}
            activeCameraPreset={activeCameraPreset}
            activeMotorMuscle={activeMotorMuscle}
            hTestPlaying={hTestPlaying}
            hTestProgress={hTestProgress}
            playbackSpeed={playbackSpeed}
            onSelectCameraPreset={triggerCamera}
            onQuickMotorPull={handleQuickDockMotorPull}
            onToggleHTest={() => {
              setActiveMotorMuscle(null);
              setHTestPlaying((p) => !p);
            }}
            onReplayHTest={handleReplayHTest}
            onScrubHTest={handleScrubHTest}
            onChangeSpeed={setPlaybackSpeed}
            onQuickGaze={handleSelectGazePreset}
            onResetAll={handleResetAll}
          />
        </div>

        {/* Inspector / Educational Module Container:
            - On Desktop (lg+): Full-height right sidebar
            - On Mobile (<lg): Non-overlapping bottom sheet (38vh when open, compact bar when collapsed) */}
        <div
          className={
            rightOpen || isStudyModule
              ? 'flex h-[38vh] w-full shrink-0 flex-col overflow-hidden sm:h-[40vh] lg:h-full lg:w-auto'
              : 'flex w-full shrink-0 flex-col lg:h-full lg:w-auto'
          }
        >
          {activeModule === 'quiz' ? (
            <QuizModule
              onHighlightStructure={(id) => setSelectedStructureId(id)}
              onTriggerGaze={handleSelectGazePreset}
              onClose={() => setActiveModule('atlas')}
            />
          ) : activeModule === 'flashcards' ? (
            <FlashcardsModule
              onSelectMuscleStructure={(id) => setSelectedStructureId(id)}
              onClose={() => setActiveModule('atlas')}
            />
          ) : activeModule === 'videos' ? (
            <VideosModule onClose={() => setActiveModule('atlas')} />
          ) : activeModule === 'labeling' ? (
            <LabelingModule
              currentIndex={labelIdx}
              score={labelScore}
              attempts={labelAttempts}
              lastFeedback={labelFeedback}
              onRestart={() => {
                setLabelIdx(0);
                setLabelScore(0);
                setLabelAttempts(0);
                setLabelFeedback(null);
                setSelectedStructureId(null);
              }}
              onSkip={() => {
                setLabelIdx((i) => i + 1);
                setLabelFeedback(null);
              }}
              onClose={() => setActiveModule('atlas')}
            />
          ) : (
            <RightInspectorPanel
              open={rightOpen}
              onToggleOpen={() => setRightOpen((o) => !o)}
              activeModule={activeModule}
              selectedStructureId={selectedStructureId}
              selectedNerveGroup={selectedNerveGroup}
              selectedNerveDivision={selectedNerveDivision}
              targetGaze={constrainedTargetGaze}
              activeGazePresetId={activeGazePresetId}
              activeMotorMuscle={activeMotorMuscle}
              clinicalCondition={clinicalCondition}
              activations={activations}
              overlays={overlays}
              onSelectStructure={handleSelectStructure}
              onIsolateStructure={handleIsolate}
              onHideStructure={handleHide}
              onShowAll={handleShowAll}
              onResetModel={handleResetAll}
              onUpdateOverlays={(patch) => setOverlays((o) => ({ ...o, ...patch }))}
              onSelectGazePreset={handleSelectGazePreset}
              onChangeGazeManual={handleChangeGazeManual}
              onMotorPull={handleMotorPull}
              onSelectNerve={handleSelectNerve}
              onSelectClinical={handleSelectClinical}
            />
          )}
        </div>

        {/* References & Academic Documentation Modal */}
        {activeModule === 'references' && (
          <ReferencesDrawer onClose={() => setActiveModule('atlas')} />
        )}

        {/* Interactive User Guide Modal */}
        {guideOpen && <UserGuideModal onClose={() => setGuideOpen(false)} />}
      </main>

      {/* Native-Style Mobile Bottom Tab Bar (<lg) */}
      <nav
        aria-label="Mobile Navigation"
        className="no-scrollbar z-30 flex shrink-0 items-center gap-1 overflow-x-auto border-t border-slate-200 bg-white px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        {ALL_NAV_TABS.map((id) => {
          const active = activeModule === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectModule(id)}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-bold whitespace-nowrap transition-all ${
                active
                  ? 'bg-sky-600 text-white shadow-2xs'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              {MODULE_LABELS[lang][id]}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
