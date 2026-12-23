/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';
import { CAMERA_PRESETS } from '../anatomy/constants';
import type { CameraPresetId, GazePresetId } from '../anatomy/types';
import { useLanguage } from '../i18n/LanguageContext';
import { CAMERA_LABELS, t } from '../i18n/translations';

interface BottomControlDockProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  activeCameraPreset: CameraPresetId;
  hTestPlaying: boolean;
  hTestProgress: number;
  playbackSpeed: number;
  onSelectCameraPreset: (id: CameraPresetId) => void;
  onToggleHTest: () => void;
  onReplayHTest: () => void;
  onScrubHTest: (progress01: number) => void;
  onChangeSpeed: (speed: number) => void;
  onQuickGaze: (id: GazePresetId) => void;
  onResetAll: () => void;
}

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  collapsed,
  onToggleCollapsed,
  activeCameraPreset,
  hTestPlaying,
  hTestProgress,
  playbackSpeed,
  onSelectCameraPreset,
  onToggleHTest,
  onReplayHTest,
  onScrubHTest,
  onChangeSpeed,
  onQuickGaze,
  onResetAll,
}) => {
  const { lang } = useLanguage();

  return (
    <div className="pointer-events-none absolute right-0 bottom-3 left-0 z-20 flex flex-col items-center px-2 sm:px-4">
      <button
        type="button"
        onClick={onToggleCollapsed}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-[#0d1524]/90 px-3 py-0.5 text-[11px] font-medium text-slate-300 shadow-md backdrop-blur-md transition-colors hover:border-sky-500 hover:text-white"
        aria-expanded={!collapsed}
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" />
            {t(lang, 'showControls')}
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" />
            {t(lang, 'hideControls')}
          </>
        )}
      </button>

      {!collapsed && (
        <div className="glass-panel pointer-events-auto flex w-full max-w-[1020px] flex-nowrap items-center justify-start gap-2 overflow-x-auto rounded-xl border border-slate-700/70 px-3 py-2 shadow-2xl lg:flex-wrap lg:justify-between">
          {/* Camera View Presets */}
          <div className="flex shrink-0 items-center gap-1 lg:flex-wrap" role="group" aria-label="Camera Views">
            {CAMERA_PRESETS.map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => onSelectCameraPreset(cam.id)}
                title={cam.description}
                className={`rounded-md border px-2 py-1 text-[11px] whitespace-nowrap transition-all ${
                  activeCameraPreset === cam.id
                    ? 'border-sky-400/80 bg-sky-500/20 font-medium text-sky-100'
                    : 'border-slate-800/90 bg-slate-900/60 text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                {CAMERA_LABELS[lang][cam.id] ?? cam.shortLabel}
              </button>
            ))}
          </div>

          <div className="hidden h-5 w-px bg-slate-800 lg:block" aria-hidden="true" />

          {/* H-Test Timeline & Speed Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleHTest}
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                hTestPlaying
                  ? 'border-amber-400/80 bg-amber-500/20 text-amber-100'
                  : 'border-sky-500/60 bg-sky-500/15 text-sky-100 hover:bg-sky-500/25'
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
            <button
              type="button"
              onClick={onReplayHTest}
              title={t(lang, 'playHTest')}
              aria-label={t(lang, 'playHTest')}
              className="rounded-md border border-slate-800 bg-slate-900/70 p-1 text-slate-300 hover:border-slate-600 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <input
              type="range"
              aria-label="H-Test timeline progress"
              min={0}
              max={1}
              step={0.01}
              value={hTestProgress}
              onChange={(e) => onScrubHTest(Number(e.target.value))}
              className="h-1 w-20 cursor-pointer accent-sky-400 sm:w-28"
            />
            <select
              aria-label="Playback speed"
              value={playbackSpeed}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
              className="rounded-md border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono-tabular text-[11px] text-slate-200 focus:border-sky-400 focus:outline-none"
            >
              <option value={0.5}>0.5×</option>
              <option value={1}>1.0×</option>
              <option value={1.5}>1.5×</option>
              <option value={2}>2.0×</option>
            </select>
          </div>

          <div className="hidden h-5 w-px bg-slate-800 lg:block" aria-hidden="true" />

          {/* Quick Reset */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onQuickGaze('primary')}
              className="rounded-md border border-slate-800 bg-slate-900/70 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap"
            >
              {t(lang, 'primaryGaze')}
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="rounded-md border border-slate-700 bg-slate-800/70 px-2 py-1 text-[11px] text-slate-200 hover:border-sky-500 whitespace-nowrap"
            >
              {t(lang, 'reset')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
