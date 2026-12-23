/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw, Zap } from 'lucide-react';
import { CAMERA_PRESETS, MUSCLE_ORDER } from '../anatomy/constants';
import type { CameraPresetId, GazePresetId, MuscleId } from '../anatomy/types';
import { useLanguage } from '../i18n/LanguageContext';
import { CAMERA_LABELS, t } from '../i18n/translations';

interface BottomControlDockProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  activeCameraPreset: CameraPresetId;
  activeMotorMuscle: MuscleId | null;
  hTestPlaying: boolean;
  hTestProgress: number;
  playbackSpeed: number;
  onSelectCameraPreset: (id: CameraPresetId) => void;
  onQuickMotorPull: (id: MuscleId) => void;
  onToggleHTest: () => void;
  onReplayHTest: () => void;
  onScrubHTest: (progress01: number) => void;
  onChangeSpeed: (speed: number) => void;
  onQuickGaze: (id: GazePresetId) => void;
  onResetAll: () => void;
}

const COMPACT_CAMERAS: CameraPresetId[] = [
  'oblique',
  'anterior',
  'superior',
  'lateral',
  'medial',
  'apex',
];

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  collapsed,
  onToggleCollapsed,
  activeCameraPreset,
  activeMotorMuscle,
  hTestPlaying,
  hTestProgress,
  playbackSpeed,
  onSelectCameraPreset,
  onQuickMotorPull,
  onToggleHTest,
  onReplayHTest,
  onScrubHTest,
  onChangeSpeed,
  onQuickGaze,
  onResetAll,
}) => {
  const { lang } = useLanguage();

  return (
    <div className="pointer-events-none absolute right-0 bottom-2 left-0 z-20 flex flex-col items-center px-2">
      <button
        type="button"
        onClick={onToggleCollapsed}
        className="pointer-events-auto mb-1 inline-flex items-center gap-1 rounded-full border border-slate-300/90 bg-white/92 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs backdrop-blur-md transition-colors hover:border-sky-400 hover:text-sky-700"
        aria-expanded={!collapsed}
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3 w-3" />
            {t(lang, 'showControls')}
          </>
        ) : (
          <>
            <ChevronDown className="h-3 w-3" />
            {t(lang, 'hideControls')}
          </>
        )}
      </button>

      {!collapsed && (
        <div className="glass-panel no-scrollbar pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-300/80 px-2.5 py-1.5 shadow-lg">
          {/* 1-Tap H-Test Animation Controls */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onToggleHTest}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition-all ${
                hTestPlaying
                  ? 'border-amber-400 bg-amber-50 text-amber-800 shadow-2xs'
                  : 'border-sky-500 bg-sky-600 text-white shadow-2xs hover:bg-sky-700'
              }`}
            >
              {hTestPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  {t(lang, 'pauseHTest')}
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  {t(lang, 'playHTest')}
                </>
              )}
            </button>
            <input
              type="range"
              aria-label="H-Test timeline progress"
              min={0}
              max={1}
              step={0.01}
              value={hTestProgress}
              onChange={(e) => onScrubHTest(Number(e.target.value))}
              className="hidden h-1.5 w-20 cursor-pointer accent-sky-600 sm:block"
            />
            <select
              aria-label="Playback speed"
              value={playbackSpeed}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-1 font-mono-tabular text-[10px] font-semibold text-slate-700 focus:border-sky-500 focus:outline-none"
            >
              <option value={0.5}>0.5×</option>
              <option value={1}>1.0×</option>
              <option value={1.5}>1.5×</option>
              <option value={2}>2.0×</option>
            </select>
          </div>

          <div className="h-4 w-px shrink-0 bg-slate-200" aria-hidden="true" />

          {/* 1-Tap Single-Muscle Contraction Animation Chips */}
          <div
            className="flex shrink-0 items-center gap-1"
            role="group"
            aria-label="Quick Muscle Contraction"
          >
            <span className="hidden items-center gap-0.5 text-[10px] font-semibold text-slate-500 xl:inline-flex">
              <Zap className="h-3 w-3 text-rose-500" />
              {lang === 'fa' ? 'انقباض:' : 'Pull:'}
            </span>
            {MUSCLE_ORDER.map((mid) => {
              const active = activeMotorMuscle === mid;
              return (
                <button
                  key={mid}
                  type="button"
                  onClick={() => onQuickMotorPull(mid)}
                  title={lang === 'fa' ? `انقباض منفرد ${mid}` : `Pull ${mid} muscle`}
                  className={`rounded-lg border px-1.5 py-1 font-mono-tabular text-[10px] font-bold transition-all ${
                    active
                      ? 'border-rose-500 bg-rose-600 text-white shadow-2xs'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700'
                  }`}
                >
                  {mid}
                </button>
              );
            })}
          </div>

          <div className="h-4 w-px shrink-0 bg-slate-200" aria-hidden="true" />

          {/* Camera View Presets */}
          <div className="flex shrink-0 items-center gap-1" role="group" aria-label="Camera Views">
            {CAMERA_PRESETS.filter((c) => COMPACT_CAMERAS.includes(c.id)).map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => onSelectCameraPreset(cam.id)}
                title={cam.description}
                className={`rounded-lg border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-all ${
                  activeCameraPreset === cam.id
                    ? 'border-sky-500 bg-sky-50 font-bold text-sky-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {CAMERA_LABELS[lang][cam.id] ?? cam.shortLabel}
              </button>
            ))}
          </div>

          <div className="h-4 w-px shrink-0 bg-slate-200" aria-hidden="true" />

          {/* Quick Primary & Reset */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onQuickGaze('primary')}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              {t(lang, 'primaryGaze')}
            </button>
            <button
              type="button"
              onClick={() => {
                onReplayHTest();
              }}
              hidden
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={onResetAll}
              title={t(lang, 'reset')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-800 hover:border-sky-400 hover:bg-sky-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3 w-3" />
              <span className="hidden sm:inline">{t(lang, 'reset')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
