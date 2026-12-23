/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type {
  CameraPresetId,
  ClinicalConditionId,
  GazeState,
  MuscleActivation,
  MuscleId,
  NerveGroupId,
  NerveId,
  OverlayOptions,
  StructureId,
} from '../anatomy/types';
import { useLanguage } from '../i18n/LanguageContext';
import { H_TEST_LABELS_FA, STRUCTURE_NAMES_FA, t } from '../i18n/translations';
import {
  OrbitSceneController,
  type LabelScreenPoint,
  type OrbitSceneStateInput,
} from '../three/OrbitScene';

interface OrbitViewportProps {
  visibility: Record<StructureId, boolean>;
  selectedStructureId: StructureId | null;
  hoveredStructureId: StructureId | null;
  selectedNerveGroup: NerveGroupId | null;
  selectedNerveDivision: NerveId | null;
  targetGaze: GazeState;
  clinicalCondition: ClinicalConditionId;
  overlays: OverlayOptions;
  hTestPlaying: boolean;
  hTestProgress: number;
  playbackSpeed: number;
  hideLabelsForQuiz: boolean;
  cameraCommand: { preset: CameraPresetId; nonce: number } | null;
  activeHTestLabel?: string;
  activeHTestPrimary?: string;
  activeHTestAntagonist?: string;
  labelingPromptText?: string;
  onSelectStructure: (id: StructureId | null) => void;
  onHoverStructure: (id: StructureId | null) => void;
  onHTestTick?: (
    progress01: number,
    label: string,
    primary: string,
    antagonist: string,
  ) => void;
  onActivationsUpdate?: (acts: Record<MuscleId, MuscleActivation>) => void;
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

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const initialState: OrbitSceneStateInput = {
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
    };

    try {
      const ctrl = new OrbitSceneController(el, initialState, {
        onSelectStructure: (id) => callbacksRef.current.onSelectStructure(id),
        onHoverStructure: (id) => callbacksRef.current.onHoverStructure(id),
        onLabelsUpdate: (pts) => {
          setLabels(pts);
          if (mountRef.current) {
            setViewportSize({
              w: mountRef.current.clientWidth,
              h: mountRef.current.clientHeight,
            });
          }
        },
        onHTestTick: (p, l, pri, ant) =>
          callbacksRef.current.onHTestTick?.(p, l, pri, ant),
        onActivationsUpdate: (acts) =>
          callbacksRef.current.onActivationsUpdate?.(acts),
        onWebGLContextError: (msg) => setWebglError(msg),
      });
      controllerRef.current = ctrl;
      setViewportSize({ w: el.clientWidth, h: el.clientHeight });
    } catch (err) {
      setWebglError(
        err instanceof Error
          ? err.message
          : 'Unable to initialize 3D WebGL viewport on this device.',
      );
    }

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (mountRef.current) {
              setViewportSize({
                w: mountRef.current.clientWidth,
                h: mountRef.current.clientHeight,
              });
            }
          })
        : null;
    ro?.observe(el);

    return () => {
      ro?.disconnect();
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  useEffect(() => {
    if (!cameraCommand) return;
    controllerRef.current?.setCameraPreset(cameraCommand.preset);
  }, [cameraCommand]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#eaeff7]">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="h-full w-full touch-none select-none" />

      {/* Graceful fallback if WebGL fails */}
      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100 p-6 text-center">
          <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
            <h2 className="text-base font-bold text-slate-900">
              {t(lang, 'viewportUnavailable')}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{webglError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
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
                  stroke={lbl.isSelected ? '#0284c7' : 'rgba(71, 85, 105, 0.45)'}
                  strokeWidth={lbl.isSelected ? 1.75 : 1.1}
                />
                <circle
                  cx={lbl.anchorX}
                  cy={lbl.anchorY}
                  r={lbl.isSelected ? 3.5 : 2.5}
                  fill={lbl.isSelected ? '#0284c7' : '#475569'}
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
              className={`pointer-events-auto absolute max-w-[205px] truncate rounded-lg border px-2.5 py-1 text-[11px] leading-tight shadow-sm backdrop-blur-md transition-all ${
                lbl.isSelected
                  ? 'border-sky-500 bg-sky-50/95 font-bold text-sky-950 ring-2 ring-sky-400/30'
                  : 'border-slate-300/90 bg-white/92 font-medium text-slate-800 hover:border-sky-400 hover:bg-white hover:text-slate-950'
              }`}
            >
              <div className="truncate">
                {lang === 'fa' ? STRUCTURE_NAMES_FA[lbl.id] ?? lbl.text : lbl.text}
              </div>
              {lbl.subtext && overlays.showSpiralOfTillaux && (
                <div className="font-mono-tabular text-[10px] font-semibold text-amber-700">
                  {lang === 'fa'
                    ? lbl.subtext.replace('from limbus', 'از لیمبوس')
                    : lbl.subtext}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Minimal Top-Start Anatomical Orientation Pill (hidden when quiz banner is active) */}
      {!labelingPromptText && (
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full border border-slate-300/80 bg-white/88 px-2.5 py-1 text-[11px] shadow-xs backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-sky-500" />
          <span className="font-semibold text-slate-800">{t(lang, 'rightOrbit')}</span>
          <span className="hidden text-[10px] text-slate-500 md:inline">
            · {t(lang, 'orientationAxes')}
          </span>
        </div>
      )}

      {/* Live H-Test Readout Pill */}
      {hTestPlaying && (
        <div
          className="pointer-events-none absolute top-2.5 right-2.5 max-w-[75vw] rounded-xl border border-sky-300 bg-white/94 px-3 py-1.5 shadow-md backdrop-blur-md"
          aria-live="polite"
        >
          <div className="truncate text-[11px] font-bold text-sky-700">
            {t(lang, 'hPatternExam')} ·{' '}
            {lang === 'fa' ? H_TEST_LABELS_FA[activeHTestLabel ?? ''] ?? activeHTestLabel : activeHTestLabel}
          </div>
          <div className="mt-0.5 truncate text-[10px] text-slate-600 sm:text-[11px]">
            {t(lang, 'agonist')}:{' '}
            <span className="font-mono-tabular font-bold text-rose-600">
              {lang === 'fa' ? H_TEST_LABELS_FA[activeHTestPrimary ?? ''] ?? activeHTestPrimary : activeHTestPrimary}
            </span>
            {' · '}
            {t(lang, 'antagonist')}:{' '}
            <span className="font-mono-tabular font-medium text-slate-500">
              {lang === 'fa' ? H_TEST_LABELS_FA[activeHTestAntagonist ?? ''] ?? activeHTestAntagonist : activeHTestAntagonist}
            </span>
          </div>
        </div>
      )}

      {/* Active Labeling Exercise Banner */}
      {labelingPromptText && (
        <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 mx-auto max-w-sm rounded-xl border border-sky-400 bg-white/95 px-3.5 py-1.5 text-center shadow-md backdrop-blur-md">
          <div className="text-[10px] font-semibold text-sky-600">{t(lang, 'clickIn3D')}</div>
          <div className="truncate text-xs font-bold text-slate-900 sm:text-sm">{labelingPromptText}</div>
        </div>
      )}
    </div>
  );
};
