/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  Focus,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { MUSCLE_MOTOR_PULLS } from '../anatomy/biomechanics';
import { GAZE_PRESETS, MUSCLE_ORDER } from '../anatomy/constants';
import {
  CLINICAL_CASES,
  MUSCLES,
  NERVES,
  REFERENCES,
  STRUCTURES,
} from '../anatomy/data';
import type {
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
} from '../anatomy/types';
import { useLanguage } from '../i18n/LanguageContext';
import { CLINICAL_EXTRA_FA, STRUCTURE_SUMMARY_FA } from '../i18n/studyTranslations';
import {
  CLINICAL_FA,
  GAZE_PRESET_LABELS_FA,
  MUSCLES_FA,
  NERVE_LABELS_FA,
  ROLE_LABELS_FA,
  STRUCTURE_NAMES_FA,
  t,
} from '../i18n/translations';

interface RightInspectorPanelProps {
  open: boolean;
  onToggleOpen: () => void;
  activeModule: ModuleId;
  selectedStructureId: StructureId | null;
  selectedNerveGroup: NerveGroupId | null;
  selectedNerveDivision: NerveId | null;
  targetGaze: GazeState;
  activeGazePresetId: GazePresetId | null;
  activeMotorMuscle: MuscleId | null;
  clinicalCondition: ClinicalConditionId;
  activations: Record<MuscleId, MuscleActivation>;
  overlays: OverlayOptions;
  onSelectStructure: (id: StructureId | null) => void;
  onIsolateStructure: (id: StructureId) => void;
  onHideStructure: (id: StructureId) => void;
  onShowAll: () => void;
  onResetModel: () => void;
  onUpdateOverlays: (patch: Partial<OverlayOptions>) => void;
  onSelectGazePreset: (id: GazePresetId) => void;
  onChangeGazeManual: (patch: Partial<GazeState>) => void;
  onMotorPull: (id: MuscleId | null) => void;
  onSelectNerve: (group: NerveGroupId | null, division: NerveId | null) => void;
  onSelectClinical: (id: ClinicalConditionId) => void;
}

export const RightInspectorPanel: React.FC<RightInspectorPanelProps> = ({
  open,
  onToggleOpen,
  activeModule,
  selectedStructureId,
  selectedNerveGroup,
  selectedNerveDivision,
  targetGaze,
  activeGazePresetId,
  activeMotorMuscle,
  clinicalCondition,
  activations,
  overlays,
  onSelectStructure,
  onIsolateStructure,
  onHideStructure,
  onShowAll,
  onResetModel,
  onUpdateOverlays,
  onSelectGazePreset,
  onChangeGazeManual,
  onMotorPull,
  onSelectNerve,
  onSelectClinical,
}) => {
  const { lang } = useLanguage();

  const info = selectedStructureId ? STRUCTURES[selectedStructureId] : null;
  const muscleFa = info?.muscleId ? MUSCLES_FA[info.muscleId] : null;
  const activeGazePreset = activeGazePresetId
    ? GAZE_PRESETS.find((g) => g.id === activeGazePresetId)
    : null;
  const activeClinical = CLINICAL_CASES.find((c) => c.id === clinicalCondition)!;

  const panelTitle =
    activeModule === 'movements'
      ? t(lang, 'gazeSimulator')
      : activeModule === 'nerves'
        ? t(lang, 'cranialNervesTitle')
        : activeModule === 'clinical'
          ? t(lang, 'clinicalPalsiesTitle')
          : info
            ? lang === 'fa'
              ? STRUCTURE_NAMES_FA[info.id] ?? info.name
              : info.name
            : t(lang, 'inspectorTitle');

  if (!open) {
    return (
      <>
        {/* Desktop slim vertical expand rail */}
        <div className="z-20 hidden h-full shrink-0 flex-col items-center border-slate-200 bg-white py-3 lg:flex ltr:border-l rtl:border-r">
          <button
            type="button"
            onClick={onToggleOpen}
            aria-label={t(lang, 'inspectorBtn')}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-400 hover:bg-sky-50 hover:text-sky-700"
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>

        {/* Mobile collapsed bottom-sheet handle bar (zero overlap with 3D viewport!) */}
        <button
          type="button"
          onClick={onToggleOpen}
          className="z-20 flex w-full shrink-0 items-center justify-between border-t border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 lg:hidden"
        >
          <span className="truncate">{panelTitle}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
            <ChevronUp className="h-3.5 w-3.5" />
            {lang === 'fa' ? 'باز کردن پنل' : 'Expand'}
          </span>
        </button>
      </>
    );
  }

  return (
    <aside
      aria-label={panelTitle}
      className="z-20 flex h-full w-full flex-col border-slate-200 bg-white text-slate-800 lg:w-88 lg:shrink-0 ltr:lg:border-l rtl:lg:border-r max-lg:border-t"
    >
      {/* Header (with mobile bottom-sheet collapse button) */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50/80 px-3.5 py-2">
        <h2 className="truncate text-xs font-bold tracking-wide text-slate-900">
          {panelTitle}
        </h2>
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label={t(lang, 'close')}
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
        >
          <ChevronDown className="h-4 w-4 lg:hidden" />
          <ChevronRight className="hidden h-4 w-4 lg:block rtl:rotate-180" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3.5 py-3 text-[13px] leading-relaxed">
        {/* === MOVEMENTS MODULE === */}
        {activeModule === 'movements' && (
          <div className="space-y-4">
            {/* Motorized Single-Muscle Pull Simulator */}
            <section className="rounded-xl border border-rose-200 bg-rose-50/40 p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-900">
                  <Zap className="h-3.5 w-3.5 text-rose-600" />
                  {lang === 'fa'
                    ? 'شبیه‌ساز مولاژ موتوری (کشش تک‌عضله)'
                    : 'Motorized Single-Muscle Pull'}
                </h3>
                {activeMotorMuscle && (
                  <button
                    type="button"
                    onClick={() => onMotorPull(null)}
                    className="rounded-md border border-rose-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    {lang === 'fa' ? 'رها کردن' : 'Release'}
                  </button>
                )}
              </div>
              <p className="mb-2 text-[11px] leading-snug text-slate-600">
                {lang === 'fa'
                  ? 'روی هر عضله بزنید تا انقباض منفرد آن و عملکرد اولیه، ثانویه و ثالثیه کره چشم اجرا شود:'
                  : 'Tap any muscle to fire its isolated contraction and observe primary, secondary & tertiary actions:'}
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {MUSCLE_ORDER.map((mid) => {
                  const isActive = activeMotorMuscle === mid;
                  return (
                    <button
                      key={mid}
                      type="button"
                      onClick={() => onMotorPull(isActive ? null : mid)}
                      className={`rounded-lg border py-1.5 font-mono-tabular text-[11px] font-bold transition-all ${
                        isActive
                          ? 'border-rose-600 bg-rose-600 text-white shadow-xs'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800'
                      }`}
                    >
                      {mid}
                    </button>
                  );
                })}
              </div>
              {activeMotorMuscle && (
                <div className="mt-2.5 space-y-1 rounded-xl border border-rose-200/80 bg-white p-2.5 text-[11px] shadow-2xs">
                  <div className="font-bold text-rose-700">
                    {lang === 'fa'
                      ? MUSCLES_FA[activeMotorMuscle].name
                      : MUSCLES.find((m) => m.id === activeMotorMuscle)?.name}
                  </div>
                  <div className="flex justify-between text-slate-800">
                    <span className="text-slate-500">{lang === 'fa' ? 'عملکرد اولیه:' : 'Primary:'}</span>
                    <span className="font-bold">
                      {lang === 'fa'
                        ? MUSCLE_MOTOR_PULLS[activeMotorMuscle].primaryFa
                        : MUSCLE_MOTOR_PULLS[activeMotorMuscle].primaryEn}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span className="text-slate-500">{lang === 'fa' ? 'ثانویه:' : 'Secondary:'}</span>
                    <span className="font-medium">
                      {lang === 'fa'
                        ? MUSCLE_MOTOR_PULLS[activeMotorMuscle].secondaryFa
                        : MUSCLE_MOTOR_PULLS[activeMotorMuscle].secondaryEn}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span className="text-slate-500">{lang === 'fa' ? 'ثالثیه:' : 'Tertiary:'}</span>
                    <span className="font-medium">
                      {lang === 'fa'
                        ? MUSCLE_MOTOR_PULLS[activeMotorMuscle].tertiaryFa
                        : MUSCLE_MOTOR_PULLS[activeMotorMuscle].tertiaryEn}
                    </span>
                  </div>
                </div>
              )}
            </section>

            {/* 9 Cardinal Gaze Grid */}
            <section>
              <div className="mb-2 flex items-baseline justify-between">
                <h3 className="text-xs font-bold text-slate-800">
                  {t(lang, 'cardinalPositions')}
                </h3>
                <span className="text-[10px] text-slate-500">
                  {lang === 'fa' ? 'نمای قدامی' : 'Anterior View'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[0, 1, 2].map((row) =>
                  [0, 1, 2].map((col) => {
                    const preset = GAZE_PRESETS.find(
                      (g) => g.cardinalGridPos?.row === row && g.cardinalGridPos?.col === col,
                    )!;
                    const active = activeGazePresetId === preset.id && !activeMotorMuscle;
                    const faPreset = GAZE_PRESET_LABELS_FA[preset.id];
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectGazePreset(preset.id)}
                        className={`rounded-xl border px-1.5 py-2 text-center text-[11px] leading-tight transition-all ${
                          active
                            ? 'border-sky-500 bg-sky-50 font-bold text-sky-900 shadow-2xs'
                            : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-sky-300 hover:bg-white hover:text-slate-950'
                        }`}
                      >
                        <div>{lang === 'fa' && faPreset ? faPreset.shortLabel : preset.shortLabel}</div>
                        <div className="mt-0.5 text-[10px] text-slate-500">
                          {lang === 'fa' && faPreset ? faPreset.clinicalField : preset.clinicalField}
                        </div>
                      </button>
                    );
                  }),
                )}
              </div>
            </section>

            {/* Torsional & Specific Diagnostic Presets */}
            <section className="border-t border-slate-200 pt-3">
              <h3 className="mb-2 text-xs font-bold text-slate-800">
                {lang === 'fa'
                  ? 'حرکات اختصاصی تشخیصی و چرخشی (تورشن)'
                  : 'Diagnostic & Torsional Movements'}
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {GAZE_PRESETS.filter((g) => !g.cardinalGridPos).map((g) => {
                  const active = activeGazePresetId === g.id && !activeMotorMuscle;
                  const faPreset = GAZE_PRESET_LABELS_FA[g.id];
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onSelectGazePreset(g.id)}
                      className={`rounded-lg border px-2.5 py-1.5 text-start text-[11px] transition-colors ${
                        active
                          ? 'border-sky-500 bg-sky-50 font-bold text-sky-900'
                          : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      {lang === 'fa' && faPreset ? faPreset.shortLabel : g.shortLabel}
                    </button>
                  );
                })}
              </div>
            </section>

            {activeGazePreset && !activeMotorMuscle && (
              <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-3 text-xs">
                <div className="font-bold text-slate-900">
                  {lang === 'fa'
                    ? GAZE_PRESET_LABELS_FA[activeGazePreset.id].label
                    : activeGazePreset.label}
                </div>
                <p className="mt-1 text-slate-700">
                  {lang === 'fa'
                    ? GAZE_PRESET_LABELS_FA[activeGazePreset.id].description
                    : activeGazePreset.description}
                </p>
                {activeGazePreset.primaryMuscles.length > 0 && (
                  <div className="mt-2 text-[11px] text-slate-600">
                    {t(lang, 'agonist')}:{' '}
                    <span className="font-mono-tabular font-bold text-rose-700">
                      {activeGazePreset.primaryMuscles.join(', ')}
                    </span>
                    {' · '}
                    {t(lang, 'antagonist')}:{' '}
                    <span className="font-mono-tabular font-medium text-slate-600">
                      {activeGazePreset.antagonistMuscles.join(', ')}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Fine Manual Fick Axis Sliders */}
            <section className="space-y-2.5 border-t border-slate-200 pt-3 text-xs">
              <h3 className="text-xs font-bold text-slate-800">
                {t(lang, 'manualControls')}
              </h3>
              <label className="block">
                <div className="mb-0.5 flex justify-between text-slate-600">
                  <span>{t(lang, 'horizontalYaw')}</span>
                  <span className="font-mono-tabular font-semibold text-slate-900">
                    {targetGaze.yawDeg.toFixed(0)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-35}
                  max={35}
                  step={1}
                  value={targetGaze.yawDeg}
                  onChange={(e) => onChangeGazeManual({ yawDeg: Number(e.target.value) })}
                  className="h-1.5 w-full cursor-pointer accent-sky-600"
                />
              </label>
              <label className="block">
                <div className="mb-0.5 flex justify-between text-slate-600">
                  <span>{t(lang, 'verticalPitch')}</span>
                  <span className="font-mono-tabular font-semibold text-slate-900">
                    {targetGaze.pitchDeg.toFixed(0)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-30}
                  max={30}
                  step={1}
                  value={targetGaze.pitchDeg}
                  onChange={(e) => onChangeGazeManual({ pitchDeg: Number(e.target.value) })}
                  className="h-1.5 w-full cursor-pointer accent-sky-600"
                />
              </label>
              <label className="block">
                <div className="mb-0.5 flex justify-between text-slate-600">
                  <span>{t(lang, 'torsionRoll')}</span>
                  <span className="font-mono-tabular font-semibold text-slate-900">
                    {targetGaze.torsionDeg.toFixed(0)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-22}
                  max={22}
                  step={1}
                  value={targetGaze.torsionDeg}
                  onChange={(e) => onChangeGazeManual({ torsionDeg: Number(e.target.value) })}
                  className="h-1.5 w-full cursor-pointer accent-sky-600"
                />
              </label>
              <label className="block">
                <div className="mb-0.5 flex justify-between text-slate-600">
                  <span>{t(lang, 'eyelidOpening')}</span>
                  <span className="font-mono-tabular font-semibold text-slate-900">
                    {Math.round(targetGaze.eyelidOpen * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.02}
                  value={targetGaze.eyelidOpen}
                  onChange={(e) => onChangeGazeManual({ eyelidOpen: Number(e.target.value) })}
                  className="h-1.5 w-full cursor-pointer accent-amber-500"
                />
              </label>
            </section>

            {/* Live Sherrington Activation Matrix */}
            <section className="border-t border-slate-200 pt-3">
              <div className="mb-2 flex items-baseline justify-between">
                <h3 className="text-xs font-bold text-slate-800">
                  {t(lang, 'liveActivations')}
                </h3>
              </div>
              <div className="space-y-1.5">
                {MUSCLE_ORDER.map((mid) => {
                  const act = activations[mid];
                  const pct = Math.round(act.activation * 100);
                  const barColor =
                    act.role === 'agonist'
                      ? 'bg-rose-500'
                      : act.role === 'synergist'
                        ? 'bg-amber-500'
                        : act.role === 'eyelid'
                          ? 'bg-sky-500'
                          : 'bg-slate-400';
                  return (
                    <div key={mid} className="text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">
                          {mid}{' '}
                          <span className="font-normal text-slate-500">
                            · {lang === 'fa' ? ROLE_LABELS_FA[act.role] ?? act.role : act.role}
                          </span>
                        </span>
                        <span className="font-mono-tabular font-semibold text-slate-700">{pct}%</span>
                      </div>
                      <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full transition-all duration-150 ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* === CRANIAL NERVES MODULE === */}
        {activeModule === 'nerves' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-600">
              {lang === 'fa' ? (
                <>
                  یک عصب مغزی را انتخاب کنید تا مسیر سه‌بعدی و عضلات تحت عصب‌دهی آن برجسته شوند.{' '}
                  <span className="font-bold text-slate-900">{t(lang, 'sofRule')}</span>
                </>
              ) : (
                <>
                  Select a cranial nerve to highlight its orbital course and innervated muscles. Mnemonic:{' '}
                  <span className="font-bold text-slate-900">LR6 SO4, rest by 3</span>.
                </>
              )}
            </p>

            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => onSelectNerve(null, null)}
                className={`rounded-lg border py-1.5 text-[11px] font-semibold ${
                  !selectedNerveGroup && !selectedNerveDivision
                    ? 'border-sky-500 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {lang === 'fa' ? 'همه' : 'All'}
              </button>
              {(['CN3', 'CN4', 'CN6'] as NerveGroupId[]).map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => onSelectNerve(grp, null)}
                  className={`rounded-lg border py-1.5 font-mono-tabular text-[11px] font-bold ${
                    selectedNerveGroup === grp && !selectedNerveDivision
                      ? 'border-sky-500 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {grp.replace('CN', 'CN ')}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {NERVES.map((nerve) => {
                const isSelected =
                  selectedNerveDivision === nerve.id ||
                  (!selectedNerveDivision && selectedNerveGroup === nerve.group);
                const nerveFa = NERVE_LABELS_FA[nerve.id];
                return (
                  <div
                    key={nerve.id}
                    className={`rounded-xl border p-3 transition-colors ${
                      isSelected
                        ? 'border-sky-400 bg-sky-50/50 shadow-2xs'
                        : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectNerve(nerve.group, nerve.id)}
                      className="flex w-full items-center justify-between text-start"
                    >
                      <span className="text-xs font-bold text-slate-900">
                        {lang === 'fa' ? nerveFa.name : nerve.name}
                      </span>
                      <span
                        className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white"
                        style={{ backgroundColor: nerve.colorHex }}
                        aria-hidden="true"
                      />
                    </button>
                    <div className="mt-1.5 text-[11px] text-slate-700">
                      <span className="text-slate-500">
                        {lang === 'fa' ? 'عصب‌دهی: ' : 'Innervates: '}
                      </span>
                      <span className="font-mono-tabular font-bold text-slate-900">
                        {nerve.innervates.join(', ')}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-600">
                      {lang === 'fa' ? nerveFa.course : nerve.course}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-snug text-rose-800">
                      <span className="font-bold text-rose-700">
                        {lang === 'fa' ? 'نکته بالینی: ' : 'Palsy: '}
                      </span>
                      {lang === 'fa' ? nerveFa.summary : nerve.palsyFindings}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {nerve.innervates.map((mid) => {
                        const m = MUSCLES.find((mm) => mm.id === mid)!;
                        return (
                          <button
                            key={mid}
                            type="button"
                            onClick={() => onSelectStructure(m.structureId)}
                            className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:border-sky-400 hover:text-sky-800"
                          >
                            {lang === 'fa' ? `مشاهده ${mid}` : `Inspect ${mid}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* === CLINICAL CORRELATIONS MODULE === */}
        {activeModule === 'clinical' && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              {CLINICAL_CASES.map((c) => {
                const active = clinicalCondition === c.id;
                const faCase = CLINICAL_FA[c.id];
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectClinical(c.id)}
                    className={`block w-full rounded-xl border px-3 py-2 text-start transition-all ${
                      active
                        ? 'border-sky-500 bg-sky-50 text-sky-950 shadow-2xs'
                        : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="text-xs font-bold">
                      {lang === 'fa' ? faCase.name : c.title}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {lang === 'fa' ? faCase.resting : c.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
              <div>
                <h3 className="font-bold text-slate-900">
                  {lang === 'fa' ? CLINICAL_FA[activeClinical.id].name : activeClinical.title}
                </h3>
                <p className="mt-1 text-slate-700">
                  {lang === 'fa' ? CLINICAL_FA[activeClinical.id].summary : activeClinical.mechanism}
                </p>
                {lang === 'fa' && (
                  <p className="mt-1.5 text-[11px] font-medium text-amber-800">
                    <span className="font-bold">{t(lang, 'diplopiaPattern')}: </span>
                    {CLINICAL_FA[activeClinical.id].diplopia}
                  </p>
                )}
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-600">
                  {lang === 'fa' ? 'یافته‌های کلیدی آناتومیک' : 'Key Anatomical Findings'}
                </div>
                <ul className="mt-1 list-disc space-y-1 text-[11px] text-slate-700 ltr:pl-4 rtl:pr-4">
                  {(lang === 'fa'
                    ? CLINICAL_EXTRA_FA[activeClinical.id].keyFindings
                    : activeClinical.keyFindings
                  ).map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-600">
                  {lang === 'fa' ? 'نکته مشاهده در آزمون H' : 'H-Test Observation Tip'}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-700">
                  {lang === 'fa'
                    ? CLINICAL_EXTRA_FA[activeClinical.id].examTip
                    : activeClinical.examinationTip}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* === DEFAULT STRUCTURE INSPECTOR (ATLAS) === */}
        {activeModule !== 'movements' &&
          activeModule !== 'nerves' &&
          activeModule !== 'clinical' && (
            <>
              {!info ? (
                <div className="space-y-3.5">
                  <p className="text-xs text-slate-600">
                    {t(lang, 'selectPromptBody')}
                  </p>
                  <section>
                    <h3 className="mb-2 text-xs font-bold text-slate-800">
                      {lang === 'fa' ? 'انتخاب سریع عضلات (۷ عضله خارج چشمی)' : 'Quick Muscle Selection (7 EOMs)'}
                    </h3>
                    <div className="space-y-1.5">
                      {MUSCLES.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSelectStructure(m.structureId)}
                          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-start text-xs transition-all hover:border-sky-400 hover:bg-sky-50/40"
                        >
                          <div>
                            <div className="font-bold text-slate-900">
                              {lang === 'fa' ? MUSCLES_FA[m.id].name : m.name}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {m.nerveLabel} ·{' '}
                              {lang === 'fa'
                                ? m.rotatesGlobe
                                  ? 'چرخاننده کره چشم'
                                  : 'فقط پلک فوقانی'
                                : m.rotatesGlobe
                                  ? 'Rotates globe'
                                  : 'Eyelid only'}
                            </div>
                          </div>
                          <span className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono-tabular text-[11px] font-bold text-slate-700">
                            {m.abbreviation}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>

                  <section className="border-t border-slate-200 pt-3">
                    <h3 className="mb-1.5 text-xs font-bold text-slate-800">
                      {t(lang, 'spiralTitle')}
                    </h3>
                    <table className="w-full text-[11px]">
                      <thead className="border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="py-1 text-start font-semibold">
                            {lang === 'fa' ? 'عضله' : 'Muscle'}
                          </th>
                          <th className="py-1 text-end font-semibold">
                            {lang === 'fa' ? 'فاصله از لیمبوس' : 'From Limbus'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-800">
                        <tr><td className="py-1">{lang === 'fa' ? 'مستقیم داخلی (MR)' : 'Medial Rectus (MR)'}</td><td className="font-mono-tabular py-1 text-end font-semibold">5.5 mm</td></tr>
                        <tr><td className="py-1">{lang === 'fa' ? 'مستقیم تحتانی (IR)' : 'Inferior Rectus (IR)'}</td><td className="font-mono-tabular py-1 text-end font-semibold">6.5 mm</td></tr>
                        <tr><td className="py-1">{lang === 'fa' ? 'مستقیم خارجی (LR)' : 'Lateral Rectus (LR)'}</td><td className="font-mono-tabular py-1 text-end font-semibold">6.9 mm</td></tr>
                        <tr><td className="py-1">{lang === 'fa' ? 'مستقیم فوقانی (SR)' : 'Superior Rectus (SR)'}</td><td className="font-mono-tabular py-1 text-end font-semibold">7.7 mm</td></tr>
                      </tbody>
                    </table>
                  </section>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] italic text-slate-500">{info.latinName}</div>
                      <h3 className="text-sm font-bold leading-snug text-slate-900 sm:text-base">
                        {lang === 'fa' ? STRUCTURE_NAMES_FA[info.id] ?? info.name : info.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectStructure(null)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      {lang === 'fa' ? 'لیست همه' : 'All 7'}
                    </button>
                  </div>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onIsolateStructure(info.id)}
                      className={`inline-flex items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-[11px] font-semibold ${
                        overlays.isolatedStructureId === info.id
                          ? 'border-sky-500 bg-sky-50 text-sky-900'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-400'
                      }`}
                    >
                      <Focus className="h-3.5 w-3.5" />
                      <span className="truncate">
                        {overlays.isolatedStructureId === info.id
                          ? t(lang, 'unisolate')
                          : t(lang, 'isolate')}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onHideStructure(info.id)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      <span className="truncate">{t(lang, 'hide')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onShowAll}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-1.5 py-1.5 text-[11px] text-slate-600 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span className="truncate">{t(lang, 'showAll')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onResetModel}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-1.5 py-1.5 text-[11px] text-slate-600 hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span className="truncate">{t(lang, 'reset')}</span>
                    </button>
                  </div>

                  {info.muscleId && (
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onMotorPull(activeMotorMuscle === info.muscleId ? null : info.muscleId!)
                        }
                        className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-bold transition-colors ${
                          activeMotorMuscle === info.muscleId
                            ? 'border-rose-600 bg-rose-600 text-white'
                            : 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
                        }`}
                      >
                        <Zap className="h-3.5 w-3.5" />
                        {lang === 'fa'
                          ? activeMotorMuscle === info.muscleId
                            ? 'توقف انقباض'
                            : 'تست انقباض عضله'
                          : activeMotorMuscle === info.muscleId
                            ? 'Release Pull'
                            : 'Simulate Pull'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateOverlays({ showActionVector: !overlays.showActionVector })
                        }
                        className={`rounded-lg border py-1.5 text-[11px] font-semibold ${
                          overlays.showActionVector
                            ? 'border-sky-500 bg-sky-50 text-sky-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {t(lang, 'showActionVector')}
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-slate-700">
                    {lang === 'fa'
                      ? muscleFa?.pearl ?? STRUCTURE_SUMMARY_FA[info.id] ?? info.summary
                      : info.summary}
                  </p>

                  {/* Measurements strip */}
                  {(info.limbusDistanceMm || info.tendonLengthMm || info.bellyLengthMm) && (
                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2 text-center">
                      {info.limbusDistanceMm && (
                        <div>
                          <div className="font-mono-tabular text-xs font-bold text-amber-700">
                            {info.limbusDistanceMm} mm
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {lang === 'fa' ? 'فاصله لیمبوس' : 'Limbus Dist.'}
                          </div>
                        </div>
                      )}
                      {info.tendonLengthMm && (
                        <div>
                          <div className="font-mono-tabular text-xs font-bold text-slate-900">
                            {info.tendonLengthMm} mm
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {lang === 'fa' ? 'طول تاندون' : 'Tendon'}
                          </div>
                        </div>
                      )}
                      {info.bellyLengthMm && (
                        <div>
                          <div className="font-mono-tabular text-xs font-bold text-slate-900">
                            {info.bellyLengthMm} mm
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {lang === 'fa' ? 'شکم عضله' : 'Belly'}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <dl className="space-y-2 text-xs">
                    {info.origin && (
                      <div>
                        <dt className="font-bold text-sky-700">{t(lang, 'origin')}</dt>
                        <dd className="text-slate-700">
                          {lang === 'fa' && muscleFa ? muscleFa.origin : info.origin}
                        </dd>
                      </div>
                    )}
                    {info.insertion && (
                      <div>
                        <dt className="font-bold text-rose-700">{t(lang, 'insertion')}</dt>
                        <dd className="text-slate-700">
                          {lang === 'fa' && muscleFa ? muscleFa.insertion : info.insertion}
                        </dd>
                      </div>
                    )}
                    {info.primaryAction && (
                      <div>
                        <dt className="font-bold text-slate-900">{t(lang, 'primaryAction')}</dt>
                        <dd className="font-semibold text-slate-800">
                          {lang === 'fa' && muscleFa ? muscleFa.primaryAction : info.primaryAction}
                        </dd>
                      </div>
                    )}
                    {info.secondaryActions && info.secondaryActions.length > 0 && (
                      <div>
                        <dt className="font-bold text-slate-800">{t(lang, 'secondaryAction')}</dt>
                        <dd className="text-slate-700">
                          {lang === 'fa' && muscleFa
                            ? `${muscleFa.secondaryAction}${muscleFa.tertiaryAction !== 'ندارد' ? ` · ${muscleFa.tertiaryAction}` : ''}`
                            : info.secondaryActions.join(' · ')}
                        </dd>
                      </div>
                    )}
                    {info.gazePositionNotes && (
                      <div>
                        <dt className="font-bold text-amber-700">{t(lang, 'clinicalTest')}</dt>
                        <dd className="text-slate-700">
                          {lang === 'fa' && muscleFa ? muscleFa.clinicalTest : info.gazePositionNotes}
                        </dd>
                      </div>
                    )}
                    {info.innervation && (
                      <div>
                        <dt className="font-bold text-emerald-700">{t(lang, 'innervation')}</dt>
                        <dd className="text-slate-700">
                          {lang === 'fa' && muscleFa ? muscleFa.innervation : info.innervation}
                        </dd>
                      </div>
                    )}
                    {info.bloodSupply && (
                      <div>
                        <dt className="font-bold text-slate-800">{t(lang, 'bloodSupply')}</dt>
                        <dd className="text-slate-700">
                          {lang === 'fa' && muscleFa ? muscleFa.bloodSupply : info.bloodSupply}
                        </dd>
                      </div>
                    )}
                    {info.clinicalNote && (
                      <div className="border-t border-slate-200 pt-2">
                        <dt className="font-bold text-slate-800">{t(lang, 'surgicalNote')}</dt>
                        <dd className="text-slate-700">
                          {lang === 'fa' && muscleFa ? muscleFa.pearl : info.clinicalNote}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {info.relatedIds.length > 0 && (
                    <div className="border-t border-slate-200 pt-2.5">
                      <div className="mb-1.5 text-[11px] font-bold text-slate-500">
                        {lang === 'fa' ? 'ساختارهای مرتبط' : 'Related Structures'}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {info.relatedIds.map((rid) => (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => onSelectStructure(rid)}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:border-sky-400 hover:bg-sky-50 hover:text-sky-800"
                          >
                            {lang === 'fa'
                              ? STRUCTURE_NAMES_FA[rid] ?? STRUCTURES[rid].name
                              : STRUCTURES[rid].name.replace(/\s*\([^)]+\)/, '')}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {info.referenceIds.length > 0 && (
                    <div className="border-t border-slate-200 pt-2.5 text-[10px] text-slate-500">
                      <div className="font-bold text-slate-600">
                        {lang === 'fa' ? 'منابع علمی' : 'Sources'}
                      </div>
                      <ul className="mt-1 space-y-1">
                        {info.referenceIds.map((refId) => {
                          const ref = REFERENCES.find((r) => r.id === refId);
                          return ref ? <li key={refId}>{ref.citation}</li> : null;
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
      </div>
    </aside>
  );
};
