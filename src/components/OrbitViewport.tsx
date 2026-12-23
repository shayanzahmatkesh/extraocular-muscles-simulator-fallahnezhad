/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { H_TEST_LABELS_FA, STRUCTURE_NAMES_FA, t } from '../i18n/translations';
import type {
  CameraPresetId,
  ClinicalConditionId,
  GazeState,
  MuscleActivation,
  MuscleId,
  NerveId,
  OverlayOptions,
  StructureId,
} from '../anatomy/types';
import {
  OrbitSceneController,
  type LabelScreenPoint,
  type OrbitSceneStateInput,
} from '../three/OrbitScene';

interface OrbitViewportProps {
  visibility: Record<StructureId, boolean>;
  selectedStructureId: StructureId | null;
  hoveredStructureId: StructureId | null;
  selectedNerveGroup: 'CN3' | 'CN4' | 'CN6' | null;
  selectedNerveDivision: NerveId | null;
  targetGaze: GazeState;
  clinicalCondition: ClinicalConditionId;
  overlays: OverlayOptions;
  hTestPlaying: boolean;
  hTestProgress: number;
  playbackSpeed: number;
  hideLabelsForQuiz: boolean;
  cameraCommand: { preset: CameraPresetId; nonce: number } | null;
  activeHTestLabel: string;
  activeHTestPrimary: string;
  activeHTestAntagonist: string;
  labelingPromptText?: string;
  onSelectStructure: (id: StructureId | null) => void;
  onHoverStructure: (id: StructureId | null) => void;
  onHTestTick: (progress01: number, label: string, primary: string, antagonist: string) => void;
  onActivationsUpdate: (acts: Record<MuscleId, MuscleActivation>) => void;
}

export const OrbitViewport: React.FC<OrbitViewportProps> = ({
  visibility,
  selectedStructureId,
  hoveredStructureId,
  selectedNerveGroup,
  selectedNerveDivision,
  targetGaze,
  clinicalCondition,
  overlays,
  hTestPlaying,
  hTestProgress,
  playbackSpeed,
  hideLabelsForQuiz,
  cameraCommand,
  activeHTestLabel,
  activeHTestPrimary,
  activeHTestAntagonist,
  labelingPromptText,
  onSelectStructure,
  onHoverStructure,
  onHTestTick,
  onActivationsUpdate,
}) => {
  const { lang } = useLanguage();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<OrbitSceneController | null>(null);
  const [labels, setLabels] = useState<LabelScreenPoint[]>([]);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [viewportSize, setViewportSize] = useState({ w: 800, h: 600 });

  const callbacksRef = useRef({
    onSelectStructure,
    onHoverStructure,
    onHTestTick,
    onActivationsUpdate,
  });
  callbacksRef.current = {
    onSelectStructure,
    onHoverStructure,
    onHTestTick,
    onActivationsUpdate,
  };

  const initialStateRef = useRef<OrbitSceneStateInput>({
    visibility,
    selectedStructureId,
    hoveredStructureId,
    selectedNerveGroup,
    selectedNerveDivision,
    targetGaze,
    clinicalCondition,
    overlays,
    hTestPlaying,
    hTestProgress,
    playbackSpeed,
    hideLabelsForQuiz,
  });

  // Mount WebGL scene once
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const updateSize = () => {
      setViewportSize({ w: el.clientWidth || 800, h: el.clientHeight || 600 });
    };
    updateSize();

    try {
      const ctrl = new OrbitSceneController(el, initialStateRef.current, {
        onSelectStructure: (id) => callbacksRef.current.onSelectStructure(id),
        onHoverStructure: (id) => callbacksRef.current.onHoverStructure(id),
        onLabelsUpdate: (next) => setLabels(next),
        onHTestTick: (p, lbl, pri, ant) =>
          callbacksRef.current.onHTestTick(p, lbl, pri, ant),
        onActivationsUpdate: (acts) => callbacksRef.current.onActivationsUpdate(acts),
        onWebGLContextError: (msg) => setWebglError(msg),
      });
      controllerRef.current = ctrl;
    } catch (err) {
      setWebglError(
        err instanceof Error
          ? err.message
          : 'WebGL is unavailable in this browser environment.',
      );
    }

    const ro = new ResizeObserver(updateSize);
    ro.observe(el);

    return () => {
      ro.disconnect();
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Sync React state to imperative Three.js controller without tearing down canvas
  useEffect(() => {
    controllerRef.current?.updateState({
      visibility,
      selectedStructureId,
      hoveredStructureId,
      selectedNerveGroup,
      selectedNerveDivision,
      targetGaze,
      clinicalCondition,
      overlays,
      hTestPlaying,
      hTestProgress,
      playbackSpeed,
      hideLabelsForQuiz,
    });
  }, [
    visibility,
    selectedStructureId,
    hoveredStructureId,
    selectedNerveGroup,
    selectedNerveDivision,
    targetGaze,
    clinicalCondition,
    overlays,
    hTestPlaying,
    hTestProgress,
    playbackSpeed,
    hideLabelsForQuiz,
  ]);

  // Execute smooth camera preset transitions
  useEffect(() => {
    if (!cameraCommand) return;
    controllerRef.current?.setCameraPreset(cameraCommand.preset);
  }, [cameraCommand]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0b111b]">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="h-full w-full touch-none select-none" />

      {/* Graceful fallback if WebGL fails */}
      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0b111b] p-6 text-center">
          <div className="max-w-md rounded-xl border border-slate-700 bg-[#101724] p-6">
            <h2 className="text-base font-semibold text-slate-100">
              {t(lang, 'viewportUnavailable')}
            </h2>
            <p className="mt-2 text-sm text-slate-400">{webglError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-sky-500/50 bg-sky-500/15 px-4 py-2 text-sm font-medium text-sky-200 hover:bg-sky-500/25"
            >
              <RotateCcw className="h-4 w-4" />
              {t(lang, 'reloadViewport')}
            </button>
          </div>
        </div>
      )}

      {/* Anti-overlapping SVG leader lines & clickable anatomical labels */}
      {labels.length > 0 && !webglError && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" dir="ltr">
          <svg
            width={viewportSize.w}
            height={viewportSize.h}
            className="absolute inset-0"
            aria-hidden="true"
          >
            {labels.map((lbl) => (
              <g key={lbl.id}>
                <line
                  x1={lbl.anchorX}
                  y1={lbl.anchorY}
                  x2={lbl.labelX}
                  y2={lbl.labelY}
                  stroke={lbl.isSelected ? '#38bdf8' : 'rgba(148, 163, 184, 0.48)'}
                  strokeWidth={lbl.isSelected ? 1.5 : 1}
                />
                <circle
                  cx={lbl.anchorX}
                  cy={lbl.anchorY}
                  r={lbl.isSelected ? 3.5 : 2.5}
                  fill={lbl.isSelected ? '#38bdf8' : '#cbd5e1'}
                />
              </g>
            ))}
          </svg>
          {labels.map((lbl) => (
            <button
              key={lbl.id}
              type="button"
              dir={lang === 'fa' ? 'rtl' : 'ltr'}
              onClick={() => onSelectStructure(lbl.id)}
              style={{
                left: lbl.labelX,
                top: lbl.labelY,
                transform:
                  lbl.side === 'left'
                    ? 'translate(-100%, -50%)'
                    : 'translate(0%, -50%)',
              }}
              className={`pointer-events-auto absolute whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] leading-tight shadow-md backdrop-blur-sm transition-colors ${
                lbl.isSelected
                  ? 'border-sky-400 bg-[#0d1d30]/95 font-semibold text-sky-100'
                  : 'border-slate-700/75 bg-[#0d1422]/85 text-slate-200 hover:border-sky-500/70 hover:text-white'
              }`}
            >
              <div>{lang === 'fa' ? STRUCTURE_NAMES_FA[lbl.id] ?? lbl.text : lbl.text}</div>
              {lbl.subtext && overlays.showSpiralOfTillaux && (
                <div className="font-mono-tabular text-[10px] text-amber-300/90">
                  {lang === 'fa'
                    ? lbl.subtext.replace('from limbus', 'از لیمبوس')
                    : lbl.subtext}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Minimal Top-Left Anatomical Orientation Context */}
      <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-0.5 rounded-lg border border-slate-800/70 bg-[#0d1422]/70 px-2.5 py-1.5 text-[11px] text-slate-300 backdrop-blur-sm">
        <div className="font-medium tracking-wide text-slate-100">
          {t(lang, 'rightOrbit')}
        </div>
        <div className="text-[10px] text-slate-400">
          {t(lang, 'orientationAxes')}
        </div>
      </div>

      {/* Live H-Test Readout Overlay */}
      {hTestPlaying && (
        <div
          className="pointer-events-none absolute top-3 right-3 rounded-lg border border-slate-700/80 bg-[#0e1624]/90 px-3 py-2 shadow-lg backdrop-blur-md"
          aria-live="polite"
        >
          <div className="text-[11px] font-medium text-sky-300">
            {t(lang, 'hPatternExam')} ·{' '}
            {lang === 'fa' ? H_TEST_LABELS_FA[activeHTestLabel] ?? activeHTestLabel : activeHTestLabel}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-300">
            {t(lang, 'agonist')}:{' '}
            <span className="font-mono-tabular font-semibold text-rose-300">
              {lang === 'fa' ? H_TEST_LABELS_FA[activeHTestPrimary] ?? activeHTestPrimary : activeHTestPrimary}
            </span>
            {' · '}
            {t(lang, 'antagonist')}:{' '}
            <span className="font-mono-tabular text-slate-400">
              {lang === 'fa' ? H_TEST_LABELS_FA[activeHTestAntagonist] ?? activeHTestAntagonist : activeHTestAntagonist}
            </span>
          </div>
        </div>
      )}

      {/* Active Labeling Exercise Banner */}
      {labelingPromptText && (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-lg border border-sky-500/60 bg-[#0e1c2f]/95 px-4 py-1.5 text-center shadow-lg backdrop-blur-md">
          <div className="text-[11px] text-sky-300">{t(lang, 'clickIn3D')}</div>
          <div className="text-sm font-semibold text-slate-100">{labelingPromptText}</div>
        </div>
      )}

      {/* Spiral of Tillaux subtle legend when toggled on */}
      {overlays.showSpiralOfTillaux && !labelingPromptText && (
        <div className="pointer-events-none absolute bottom-20 left-3 rounded-lg border border-amber-500/35 bg-[#101724]/85 px-3 py-2 text-[11px] backdrop-blur-sm">
          <div className="font-medium text-amber-300">{t(lang, 'spiralTitle')}</div>
          <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-0.5 font-mono-tabular text-slate-300">
            <span>MR: 5.5 mm</span>
            <span>LR: 6.9 mm</span>
            <span>IR: 6.5 mm</span>
            <span>SR: 7.7 mm</span>
          </div>
        </div>
      )}
    </div>
  );
};
