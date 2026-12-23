/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Eye,
  GraduationCap,
  HelpCircle,
  Languages,
  Layers,
  PanelRight,
  RotateCcw,
} from 'lucide-react';
import { applyClinicalConstraint, computeMuscleActivations, sampleHTest } from './anatomy/biomechanics';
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
} from './components/EducationalModules';
import { LeftExplorerPanel } from './components/LeftExplorerPanel';
import { OrbitViewport } from './components/OrbitViewport';
import { RightInspectorPanel } from './components/RightInspectorPanel';
import { UserGuideModal } from './components/UserGuideModal';
import { useLanguage } from './i18n/LanguageContext';
import { ACADEMIC_CREDITS, MODULE_LABELS, t } from './i18n/translations';
import { LABELING_FA } from './i18n/studyTranslations';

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
  boneOpacity: 0.16,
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

const PRIMARY_NAV_IDS: ModuleId[] = ['atlas', 'movements', 'nerves', 'clinical'];
const STUDY_NAV_IDS: ModuleId[] = ['quiz', 'flashcards', 'labeling'];

export default function App() {
  const { lang, toggleLang } = useLanguage();
  const [activeModule, setActiveModule] = useState<ModuleId>('atlas');
  // Start with Layers drawer collapsed for a clean, minimal 3D-first layout
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [studyMenuOpen, setStudyMenuOpen] = useState(false);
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

  // Labeling Exercise state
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
        setOverlays((o) => ({ ...o, showCranialNerves: true, globeOpacity: 0.72 }));
      } else if (mod === 'movements') {
        triggerCamera('anterior');
        setOverlays((o) => ({ ...o, globeOpacity: 0.96 }));
      } else if (mod === 'clinical') {
        triggerCamera('anterior');
      } else if (mod === 'labeling') {
        setSelectedStructureId(null);
        setSelectedNerveGroup(null);
        setSelectedNerveDivision(null);
      }
    },
    [triggerCamera],
  );

  const handleSelectStructure = useCallback(
    (id: StructureId | null) => {
      if (activeModule === 'labeling' && id) {
        const target = LABELING_TARGETS[labelIdx];
        if (!target) return;
        setLabelAttempts((a) => a + 1);
        const isSOAlias = target.id === 'superior_oblique' && id === 'superior_oblique_tendon';
        if (id === target.id || isSOAlias) {
          setLabelScore((s) => s + 1);
          setLabelFeedback({
            correct: true,
            message: `Correct — ${STRUCTURES[target.id].name} identified.`,
          });
          setSelectedStructureId(id);
          window.setTimeout(() => {
            setLabelIdx((i) => i + 1);
            setSelectedStructureId(null);
            setLabelFeedback(null);
          }, 850);
        } else {
          setLabelFeedback({
            correct: false,
            message: `That was ${STRUCTURES[id].name}. Try locating ${target.prompt}.`,
          });
        }
        return;
      }

      setSelectedStructureId(id);
      if (id) {
        setSelectedNerveGroup(null);
        setSelectedNerveDivision(null);
        if (activeModule === 'atlas' || activeModule === 'quiz' || activeModule === 'flashcards') {
          setRightOpen(true);
        }
      }
    },
    [activeModule, labelIdx],
  );

  const handleToggleVisibility = useCallback((id: StructureId) => {
    setVisibility((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleIsolate = useCallback((id: StructureId) => {
    setOverlays((prev) => ({
      ...prev,
      isolatedStructureId: prev.isolatedStructureId === id ? null : id,
    }));
  }, []);

  const handleHide = useCallback((id: StructureId) => {
    setVisibility((prev) => ({ ...prev, [id]: false }));
  }, []);

  const handleShowAll = useCallback(() => {
    setVisibility((prev) => {
      const next = { ...prev };
      (Object.keys(next) as StructureId[]).forEach((k) => {
        next[k] = k === 'orbital_fat' ? false : true;
      });
      return next;
    });
    setOverlays((prev) => ({ ...prev, isolatedStructureId: null }));
  }, []);

  const handleResetAll = useCallback(() => {
    setVisibility(buildInitialVisibility());
    setOverlays(DEFAULT_OVERLAYS);
    setSelectedStructureId(null);
    setSelectedNerveGroup(null);
    setSelectedNerveDivision(null);
    setClinicalCondition('normal');
    setHTestPlaying(false);
    setHTestProgress(0);
    setRawGaze(PRIMARY_GAZE);
    setActiveGazePresetId('primary');
    triggerCamera('oblique');
  }, [triggerCamera]);

  const handleSelectGazePreset = useCallback((id: GazePresetId) => {
    const preset = GAZE_PRESETS.find((g) => g.id === id);
    if (!preset) return;
    setHTestPlaying(false);
    setActiveGazePresetId(id);
    setRawGaze({ ...preset.state });
  }, []);

  const handleChangeGazeManual = useCallback((patch: Partial<GazeState>) => {
    setHTestPlaying(false);
    setActiveGazePresetId(null);
    setRawGaze((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectNerve = useCallback((group: NerveGroupId | null, division: NerveId | null) => {
    setSelectedStructureId(null);
    setSelectedNerveGroup(group);
    setSelectedNerveDivision(division);
    setOverlays((o) => ({ ...o, showCranialNerves: true, globeOpacity: 0.72 }));
  }, []);

  const handleSelectClinical = useCallback((id: ClinicalConditionId) => {
    setClinicalCondition(id);
    setHTestPlaying(false);
    const c = CLINICAL_CASES.find((item) => item.id === id);
    if (c) {
      setRawGaze({ ...c.restingGaze });
      setActiveGazePresetId(null);
    }
  }, []);

  const handleScrubHTest = useCallback((progress01: number) => {
    setHTestPlaying(false);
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

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((c) => !c);
      } else if (e.key === 'r' || e.key === 'R') {
        triggerCamera('oblique');
      } else if (e.code === 'Space' && activeModule === 'movements') {
        e.preventDefault();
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
  }, [activeModule, handleChangeGazeManual, rawGaze.pitchDeg, rawGaze.yawDeg, triggerCamera]);

  // Collapse sidebars automatically when switching to narrow/mobile viewports
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 1024) {
        setLeftOpen(false);
        setRightOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const activeLabelTarget =
    activeModule === 'labeling' && labelIdx < LABELING_TARGETS.length
      ? lang === 'fa'
        ? LABELING_FA[LABELING_TARGETS[labelIdx].id]?.prompt ?? LABELING_TARGETS[labelIdx].prompt
        : LABELING_TARGETS[labelIdx].prompt
      : undefined;

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#0b111b] text-slate-100"
      data-module={activeModule}
      data-clinical={clinicalCondition}
    >
      {/* Minimal Modern Top Bar */}
      <header className="z-30 flex min-h-13 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-[#0c1320]/95 px-3 py-1.5 backdrop-blur-md md:h-13 md:flex-nowrap md:px-4 md:py-0">
        {/* Brand */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/15 text-sky-300">
            <Eye className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="whitespace-nowrap text-xs font-semibold tracking-tight text-white sm:text-sm">
              {t(lang, 'appTitle')}
            </div>
            <div className="text-[10px] text-slate-400">
              {ACADEMIC_CREDITS[lang].bannerText}
            </div>
          </div>
        </div>

        {/* Center Navigation: 4 Core Modes + Study Tools Dropdown */}
        <nav
          aria-label="Educational Modules"
          className="order-3 flex w-full min-w-0 items-center gap-1 overflow-x-auto border-t border-slate-800/70 pt-1 md:order-2 md:w-auto md:overflow-visible md:border-t-0 md:pt-0"
        >
          <div className="flex items-center gap-1 rounded-lg border border-slate-800/80 bg-slate-900/60 p-0.5">
            {PRIMARY_NAV_IDS.map((id) => {
              const active = activeModule === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setStudyMenuOpen(false);
                    handleSelectModule(id);
                  }}
                  className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                    active
                      ? 'bg-sky-500/20 text-sky-100 shadow-sm ring-1 ring-sky-400/40'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                  }`}
                >
                  {MODULE_LABELS[lang][id]}
                </button>
              );
            })}

            {/* Study Tools Dropdown (Quiz, Flashcards, 3D Labeling) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setStudyMenuOpen((o) => !o)}
                aria-expanded={studyMenuOpen}
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                  STUDY_NAV_IDS.includes(activeModule)
                    ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/40'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                {t(lang, 'studyTools')}
                <ChevronDown className="h-3 w-3 opacity-70" />
              </button>
              {studyMenuOpen && (
                <div
                  className="absolute top-full z-50 mt-1.5 min-w-44 rounded-lg border border-slate-700/90 bg-[#0e1625] p-1 shadow-2xl ltr:right-0 rtl:left-0"
                  onMouseLeave={() => setStudyMenuOpen(false)}
                >
                  {STUDY_NAV_IDS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setStudyMenuOpen(false);
                        handleSelectModule(id);
                      }}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        activeModule === id
                          ? 'bg-sky-500/20 text-sky-100'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <span>{MODULE_LABELS[lang][id]}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* Right Utility Actions */}
        <div className="order-2 flex shrink-0 items-center gap-1.5 md:order-3">
          <button
            type="button"
            onClick={() => setLeftOpen((o) => !o)}
            title={t(lang, 'layersBtn')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              leftOpen
                ? 'border-sky-500/60 bg-sky-500/15 text-sky-100'
                : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t(lang, 'layersBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => setRightOpen((o) => !o)}
            title={t(lang, 'inspectorBtn')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors lg:hidden ${
              rightOpen
                ? 'border-sky-500/60 bg-sky-500/15 text-sky-100'
                : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white'
            }`}
          >
            <PanelRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            title={t(lang, 'guideBtn')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-sky-500/70 hover:text-white"
          >
            <HelpCircle className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden sm:inline">{t(lang, 'guideBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectModule('references')}
            title={t(lang, 'creditsBtn')}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              activeModule === 'references'
                ? 'border-sky-500/60 bg-sky-500/15 text-sky-100'
                : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">{t(lang, 'creditsBtn')}</span>
          </button>

          {/* Bilingual EN / فارسی Toggle */}
          <button
            type="button"
            onClick={toggleLang}
            title={lang === 'en' ? 'تغییر به فارسی' : 'Switch to English'}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-200 transition-colors hover:border-emerald-400 hover:bg-emerald-500/20"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{lang === 'en' ? 'فارسی' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetAll}
            title={t(lang, 'resetView')}
            aria-label={t(lang, 'resetView')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-1.5 text-slate-300 transition-colors hover:border-sky-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main 3-Column Interactive Workspace */}
      <main className="relative flex min-h-0 flex-1 overflow-hidden">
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

        <div className="relative min-w-0 flex-1">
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
            hTestPlaying={hTestPlaying}
            hTestProgress={hTestProgress}
            playbackSpeed={playbackSpeed}
            onSelectCameraPreset={triggerCamera}
            onToggleHTest={() => setHTestPlaying((p) => !p)}
            onReplayHTest={handleReplayHTest}
            onScrubHTest={handleScrubHTest}
            onChangeSpeed={setPlaybackSpeed}
            onQuickGaze={handleSelectGazePreset}
            onResetAll={handleResetAll}
          />
        </div>

        {/* Context-Sensitive Right Panel / Educational Module */}
        {activeModule === 'quiz' ? (
          <QuizModule
            onHighlightStructure={(id) => {
              setSelectedStructureId(id);
            }}
            onTriggerGaze={handleSelectGazePreset}
            onClose={() => setActiveModule('atlas')}
          />
        ) : activeModule === 'flashcards' ? (
          <FlashcardsModule
            onSelectMuscleStructure={(id) => setSelectedStructureId(id)}
            onClose={() => setActiveModule('atlas')}
          />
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
            onSelectNerve={handleSelectNerve}
            onSelectClinical={handleSelectClinical}
          />
        )}

        {/* References & Academic Documentation Overlay */}
        {activeModule === 'references' && (
          <ReferencesDrawer onClose={() => setActiveModule('atlas')} />
        )}

        {/* Interactive User Guide Modal */}
        {guideOpen && <UserGuideModal onClose={() => setGuideOpen(false)} />}
      </main>
    </div>
  );
}
