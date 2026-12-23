/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, Focus, RotateCcw, Zap } from 'lucide-react';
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
import {
  CLINICAL_FA,
  GAZE_PRESET_LABELS_FA,
  MUSCLES_FA,
  NERVE_LABELS_FA,
  ROLE_LABELS_FA,
  STRUCTURE_NAMES_FA,
  t,
} from '../i18n/translations';
import { CLINICAL_EXTRA_FA, STRUCTURE_SUMMARY_FA } from '../i18n/studyTranslations';

interface RightInspectorPanelProps {
  open: boolean;
  onToggleOpen: () => void;
  activeModule: ModuleId;
  selectedStructureId: StructureId | null;
  selectedNerveGroup: NerveGroupId | null;
  selectedNerveDivision: NerveId | null;
  targetGaze: GazeState;
  activeGazePresetId: GazePresetId | null;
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
  onSelectNerve,
  onSelectClinical,
}) => {
  const { lang } = useLanguage();
  const [activeMotorMuscle, setActiveMotorMuscle] = useState<MuscleId | null>(null);

  const handleMotorPull = (mid: MuscleId) => {
    if (activeMotorMuscle === mid) {
      setActiveMotorMuscle(null);
      onSelectGazePreset('primary');
      onUpdateOverlays({ showActionVector: false });
      return;
    }
    const profile = MUSCLE_MOTOR_PULLS[mid];
    setActiveMotorMuscle(mid);
    onSelectStructure(profile.structureId);
    onUpdateOverlays({ showActionVector: true });
    onChangeGazeManual(profile.state);
  };

  if (!open) {
    return (
      <div className="z-30 flex h-full shrink-0 flex-col items-center border-slate-800 bg-[#0d1422] py-3 ltr:border-l rtl:border-r">
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label={t(lang, 'inspectorBtn')}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/70 text-slate-200 hover:border-sky-500 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
        </button>
      </div>
    );
  }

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
          : t(lang, 'inspectorTitle');

  return (
    <aside
      aria-label={panelTitle}
      className="glass-panel z-40 flex h-full w-80 max-w-[calc(100vw-2rem)] shrink-0 flex-col border-slate-800/90 text-slate-200 ltr:border-l rtl:border-r max-lg:absolute max-lg:inset-y-0 max-lg:shadow-2xl max-lg:ltr:right-0 max-lg:rtl:left-0"
    >
      <div className="flex items-center justify-between border-b border-slate-800/80 px-3.5 py-2.5">
        <h2 className="text-xs font-semibold tracking-wide text-slate-100">
          {panelTitle}
        </h2>
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label={t(lang, 'close')}
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
        >
          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3.5 text-[13px] leading-relaxed">
        {/* === MOVEMENTS MODULE === */}
        {activeModule === 'movements' && (
          <div className="space-y-4">
            {/* Motorized Single-Muscle Pull Simulator */}
            <section className="rounded-xl border border-sky-500/30 bg-sky-950/20 p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200">
                  <Zap className="h-3.5 w-3.5 text-amber-400" />
                  {lang === 'fa'
                    ? 'شبیه‌ساز مولاژ موتوری (کشش تک‌عضله)'
                    : 'Motorized Single-Muscle Pull'}
                </h3>
                {activeMotorMuscle && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMotorMuscle(null);
                      onSelectGazePreset('primary');
                      onUpdateOverlays({ showActionVector: false });
                    }}
                    className="rounded px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    {lang === 'fa' ? 'رها کردن' : 'Release'}
                  </button>
                )}
              </div>
              <p className="mb-2 text-[11px] leading-snug text-slate-400">
                {lang === 'fa'
                  ? 'روی هر عضله کلیک کنید تا کشش منفرد آن و عملکرد اولیه، ثانویه و ثالثیه کره چشم را ببینید:'
                  : 'Press any muscle to fire its isolated line of pull and observe its primary, secondary & tertiary globe actions:'}
              </p>
              <div className="grid grid-cols-4 gap-1">
                {MUSCLE_ORDER.map((mid) => {
                  const isActive = activeMotorMuscle === mid;
                  return (
                    <button
                      key={mid}
                      type="button"
                      onClick={() => handleMotorPull(mid)}
                      className={`rounded-md border py-1.5 font-mono-tabular text-[11px] font-semibold transition-all ${
                        isActive
                          ? 'border-rose-400 bg-rose-500/25 text-rose-100 shadow-sm'
                          : 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-sky-400/70 hover:text-white'
                      }`}
                    >
                      {mid}
                    </button>
                  );
                })}
              </div>
              {activeMotorMuscle && (
                <div className="mt-2.5 space-y-1 rounded-lg border border-slate-800 bg-[#0d1524]/90 p-2.5 text-[11px]">
                  <div className="font-semibold text-rose-300">
                    {lang === 'fa'
                      ? MUSCLES_FA[activeMotorMuscle].name
                      : MUSCLES.find((m) => m.id === activeMotorMuscle)?.name}
                  </div>
                  <div className="flex justify-between text-slate-200">
                    <span className="text-slate-400">{lang === 'fa' ? 'عملکرد اولیه:' : 'Primary:'}</span>
                    <span className="font-medium">
                      {lang === 'fa'
                        ? MUSCLE_MOTOR_PULLS[activeMotorMuscle].primaryFa
                        : MUSCLE_MOTOR_PULLS[activeMotorMuscle].primaryEn}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-400">{lang === 'fa' ? 'ثانویه:' : 'Secondary:'}</span>
                    <span>
                      {lang === 'fa'
                        ? MUSCLE_MOTOR_PULLS[activeMotorMuscle].secondaryFa
                        : MUSCLE_MOTOR_PULLS[activeMotorMuscle].secondaryEn}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-400">{lang === 'fa' ? 'ثالثیه:' : 'Tertiary:'}</span>
                    <span>
                      {lang === 'fa'
                        ? MUSCLE_MOTOR_PULLS[activeMotorMuscle].tertiaryFa
                        : MUSCLE_MOTOR_PULLS[activeMotorMuscle].tertiaryEn}
                    </span>
                  </div>
                </div>
              )}
            </section>

            <section>
              <div className="mb-2 flex items-baseline justify-between">
                <h3 className="text-xs font-semibold text-slate-300">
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
                    const active = activeGazePresetId === preset.id;
                    const faPreset = GAZE_PRESET_LABELS_FA[preset.id];
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectGazePreset(preset.id)}
                        className={`rounded-lg border px-1.5 py-2 text-center text-[11px] leading-tight transition-colors ${
                          active
                            ? 'border-sky-400 bg-sky-500/20 font-semibold text-sky-100'
                            : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600 hover:text-white'
                        }`}
                      >
                        <div>{lang === 'fa' && faPreset ? faPreset.shortLabel : preset.shortLabel}</div>
                        <div className="mt-0.5 text-[10px] text-slate-400">
                          {lang === 'fa' && faPreset ? faPreset.clinicalField : preset.clinicalField}
                        </div>
                      </button>
                    );
                  }),
                )}
              </div>
            </section>

            <section className="border-t border-slate-800/80 pt-3">
              <h3 className="mb-2 text-xs font-semibold text-slate-300">
                {lang === 'fa'
                  ? 'حرکات اختصاصی تشخیصی و چرخشی (تورشن)'
                  : 'Specific Diagnostic & Torsional Movements'}
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {GAZE_PRESETS.filter((g) => !g.cardinalGridPos).map((g) => {
                  const active = activeGazePresetId === g.id;
                  const faPreset = GAZE_PRESET_LABELS_FA[g.id];
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onSelectGazePreset(g.id)}
                      className={`rounded-lg border px-2 py-1.5 text-start text-[11px] transition-colors ${
                        active
                          ? 'border-sky-400 bg-sky-500/20 font-medium text-sky-100'
                          : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {lang === 'fa' && faPreset ? faPreset.shortLabel : g.shortLabel}
                    </button>
                  );
                })}
              </div>
            </section>

            {activeGazePreset && (
              <div className="rounded-lg border border-slate-800 bg-[#141d2e] p-3 text-xs">
                <div className="font-semibold text-slate-100">
                  {lang === 'fa'
                    ? GAZE_PRESET_LABELS_FA[activeGazePreset.id].label
                    : activeGazePreset.label}
                </div>
                <p className="mt-1 text-slate-300">
                  {lang === 'fa'
                    ? GAZE_PRESET_LABELS_FA[activeGazePreset.id].description
                    : activeGazePreset.description}
                </p>
                {activeGazePreset.primaryMuscles.length > 0 && (
                  <div className="mt-2 text-[11px] text-slate-400">
                    {t(lang, 'agonist')}:{' '}
                    <span className="font-mono-tabular font-semibold text-rose-300">
                      {activeGazePreset.primaryMuscles.join(', ')}
                    </span>
                    {' · '}
                    {t(lang, 'antagonist')}:{' '}
                    <span className="font-mono-tabular text-slate-300">
                      {activeGazePreset.antagonistMuscles.join(', ')}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Fine Angle Controls */}
            <section className="space-y-2.5 border-t border-slate-800/80 pt-3 text-xs">
              <h3 className="text-xs font-semibold text-slate-300">
                {t(lang, 'manualControls')}
              </h3>
              <label className="block">
                <div className="mb-0.5 flex justify-between text-slate-400">
                  <span>{t(lang, 'horizontalYaw')}</span>
                  <span className="font-mono-tabular text-slate-200">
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
                  className="h-1 w-full cursor-pointer accent-sky-400"
                />
              </label>
              <label className="block">
                <div className="mb-0.5 flex justify-between text-slate-400">
                  <span>{t(lang, 'verticalPitch')}</span>
                  <span className="font-mono-tabular text-slate-200">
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
                  className="h-1 w-full cursor-pointer accent-sky-400"
                />
              </label>
              <label className="block">
                <div className="mb-0.5 flex justify-between text-slate-400">
                  <span>{t(lang, 'torsionRoll')}</span>
                  <span className="font-mono-tabular text-slate-200">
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
                  className="h-1 w-full cursor-pointer accent-sky-400"
                />
              </label>
              <label className="block">
                <div className="mb-0.5 flex justify-between text-slate-400">
                  <span>{t(lang, 'eyelidOpening')}</span>
                  <span className="font-mono-tabular text-slate-200">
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
                  className="h-1 w-full cursor-pointer accent-amber-400"
                />
              </label>
            </section>

            {/* Real-Time Educational Muscle Activation Matrix */}
            <section className="border-t border-slate-800/80 pt-3">
              <div className="mb-2 flex items-baseline justify-between">
                <h3 className="text-xs font-semibold text-slate-300">
                  {t(lang, 'liveActivations')}
                </h3>
                <span className="text-[10px] text-slate-500">
                  {lang === 'fa' ? 'مدل آموزشی' : 'Educational Model'}
                </span>
              </div>
              <div className="space-y-1.5">
                {MUSCLE_ORDER.map((mid) => {
                  const act = activations[mid];
                  const pct = Math.round(act.activation * 100);
                  const barColor =
                    act.role === 'agonist'
                      ? 'bg-rose-400'
                      : act.role === 'synergist'
                        ? 'bg-amber-400'
                        : act.role === 'eyelid'
                          ? 'bg-sky-400'
                          : 'bg-slate-600';
                  return (
                    <div key={mid} className="text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-200">
                          {mid}{' '}
                          <span className="font-normal text-slate-500">
                            · {lang === 'fa' ? ROLE_LABELS_FA[act.role] ?? act.role : act.role}
                          </span>
                        </span>
                        <span className="font-mono-tabular text-slate-300">{pct}%</span>
                      </div>
                      <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full transition-all duration-150 ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-2 text-[10px] leading-snug text-slate-500">
                {lang === 'fa'
                  ? 'نمایش آموزشی قانون عصب‌دهی متقابل شرینگتون (انقباض آگونیست هم‌زمان با مهار آنتاگونیست).'
                  : 'Visual educational approximation of Sherrington’s reciprocal innervation; not a validated physiological force solver.'}
              </p>
            </section>
          </div>
        )}

        {/* === CRANIAL NERVES MODULE === */}
        {activeModule === 'nerves' && (
          <div className="space-y-3.5">
            <p className="text-xs text-slate-400">
              {lang === 'fa' ? (
                <>
                  یک عصب مغزی یا شاخه زوج ۳ را انتخاب کنید تا مسیر آن و عضلات تحت عصب‌دهی برجسته شوند.{' '}
                  <span className="font-semibold text-slate-200">{t(lang, 'sofRule')}</span>
                </>
              ) : (
                <>
                  Select a cranial nerve or CN III division to highlight its orbital course and innervated muscles. Mnemonic:{' '}
                  <span className="font-semibold text-slate-200">LR6 SO4, rest by 3</span>.
                </>
              )}
            </p>
            <div className="grid grid-cols-4 gap-1">
              <button
                type="button"
                onClick={() => onSelectNerve(null, null)}
                className={`border py-1.5 text-[11px] ${
                  !selectedNerveGroup && !selectedNerveDivision
                    ? 'border-sky-400 bg-sky-500/20 font-medium text-sky-100'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600'
                }`}
              >
                All
              </button>
              {(['CN3', 'CN4', 'CN6'] as NerveGroupId[]).map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => onSelectNerve(grp, null)}
                  className={`border py-1.5 text-[11px] font-medium ${
                    selectedNerveGroup === grp && !selectedNerveDivision
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600'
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
                    className={`rounded-lg border p-3 transition-colors ${
                      isSelected
                        ? 'border-sky-500/70 bg-[#142034]'
                        : 'border-slate-800 bg-slate-900/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectNerve(nerve.group, nerve.id)}
                      className="flex w-full items-center justify-between text-start"
                    >
                      <span className="text-xs font-semibold text-slate-100">
                        {lang === 'fa' ? nerveFa.name : nerve.name}
                      </span>
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: nerve.colorHex }}
                        aria-hidden="true"
                      />
                    </button>
                    <div className="mt-1.5 text-[11px] text-slate-300">
                      <span className="text-slate-400">
                        {lang === 'fa' ? 'عصب‌دهی: ' : 'Innervates: '}
                      </span>
                      <span className="font-mono-tabular font-medium text-slate-100">
                        {nerve.innervates.join(', ')}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
                      {lang === 'fa' ? nerveFa.course : nerve.course}
                    </p>
                    {nerve.autonomicNote && (
                      <p className="mt-1.5 border-t border-slate-800 pt-1.5 text-[11px] leading-snug text-amber-200/90">
                        {nerve.autonomicNote}
                      </p>
                    )}
                    <p className="mt-1.5 text-[11px] leading-snug text-rose-200/90">
                      <span className="font-medium text-rose-300">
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
                            className="rounded border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-[10px] text-slate-200 hover:border-sky-400"
                          >
                            {lang === 'fa' ? `بررسی ${mid}` : `Inspect ${mid}`}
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
          <div className="space-y-3.5">
            <p className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-2 text-[11px] leading-snug text-amber-200/90">
              {lang === 'fa'
                ? 'شبیه‌سازی صرفاً جهت آموزش آناتومی و مکانیسم فلج اعصاب چشمی است و جایگزین تشخیص پزشکی نیست.'
                : 'Educational demonstration only — illustrates anatomical palsy mechanics, not clinical diagnosis or medical advice.'}
            </p>
            <div className="space-y-1.5">
              {CLINICAL_CASES.map((c) => {
                const active = clinicalCondition === c.id;
                const faCase = CLINICAL_FA[c.id];
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectClinical(c.id)}
                    className={`block w-full rounded-lg border px-3 py-2 text-start transition-colors ${
                      active
                        ? 'border-sky-400 bg-sky-500/18 text-sky-100'
                        : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-xs font-semibold">
                      {lang === 'fa' ? faCase.name : c.title}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {lang === 'fa' ? faCase.resting : c.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5 border-t border-slate-800 pt-3 text-xs">
              <div>
                <h3 className="font-semibold text-slate-100">
                  {lang === 'fa' ? CLINICAL_FA[activeClinical.id].name : activeClinical.title}
                </h3>
                <p className="mt-1 text-slate-300">
                  {lang === 'fa' ? CLINICAL_FA[activeClinical.id].summary : activeClinical.mechanism}
                </p>
                {lang === 'fa' && (
                  <p className="mt-1.5 text-[11px] text-amber-200/90">
                    <span className="font-semibold">{t(lang, 'diplopiaPattern')}: </span>
                    {CLINICAL_FA[activeClinical.id].diplopia}
                  </p>
                )}
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-400">
                  {lang === 'fa' ? 'یافته‌های کلیدی آناتومیک' : 'Key Anatomical Findings'}
                </div>
                <ul className="mt-1 list-disc space-y-1 text-[11px] text-slate-300 ltr:pl-4 rtl:pr-4">
                  {(lang === 'fa'
                    ? CLINICAL_EXTRA_FA[activeClinical.id].keyFindings
                    : activeClinical.keyFindings
                  ).map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
              {lang !== 'fa' && (
                <div>
                  <div className="text-[11px] font-semibold text-slate-400">
                    Diplopia &amp; Gaze Effect
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    {activeClinical.diplopiaNote}
                  </p>
                </div>
              )}
              <div>
                <div className="text-[11px] font-semibold text-slate-400">
                  {lang === 'fa' ? 'نکته مشاهده در آزمون H' : 'H-Test Observation Tip'}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-300">
                  {lang === 'fa'
                    ? CLINICAL_EXTRA_FA[activeClinical.id].examTip
                    : activeClinical.examinationTip}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* === DEFAULT STRUCTURE INSPECTOR === */}
        {activeModule !== 'movements' &&
          activeModule !== 'nerves' &&
          activeModule !== 'clinical' && (
            <>
              {!info ? (
                <div className="space-y-4">
                  <p className="text-xs text-slate-400">
                    {t(lang, 'selectPromptBody')}
                  </p>
                  <section>
                    <h3 className="mb-2 text-xs font-semibold text-slate-300">
                      {lang === 'fa' ? 'انتخاب سریع عضلات (۷ عضله خارج چشمی)' : 'Quick Muscle Selection (7 EOMs)'}
                    </h3>
                    <div className="space-y-1.5">
                      {MUSCLES.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSelectStructure(m.structureId)}
                          className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-2.5 py-2 text-start text-xs transition-colors hover:border-sky-500/60"
                        >
                          <div>
                            <div className="font-medium text-slate-100">
                              {lang === 'fa' ? MUSCLES_FA[m.id].name : m.name}
                            </div>
                            <div className="text-[10px] text-slate-400">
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
                          <span className="font-mono-tabular text-[11px] text-slate-400">
                            {m.abbreviation}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>

                  <section className="border-t border-slate-800 pt-3">
                    <h3 className="mb-1.5 text-xs font-semibold text-slate-300">
                      {t(lang, 'spiralTitle')}
                    </h3>
                    <table className="w-full text-[11px]">
                      <thead className="border-b border-slate-800 text-slate-400">
                        <tr>
                          <th className="py-1 text-start font-medium">
                            {lang === 'fa' ? 'عضله' : 'Muscle'}
                          </th>
                          <th className="py-1 text-end font-medium">
                            {lang === 'fa' ? 'فاصله از لیمبوس' : 'From Limbus'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-slate-200">
                        <tr><td className="py-1">{lang === 'fa' ? 'مستقیم داخلی (MR)' : 'Medial Rectus (MR)'}</td><td className="font-mono-tabular py-1 text-end">5.5 mm</td></tr>
                        <tr><td className="py-1">{lang === 'fa' ? 'مستقیم تحتانی (IR)' : 'Inferior Rectus (IR)'}</td><td className="font-mono-tabular py-1 text-end">6.5 mm</td></tr>
                        <tr><td className="py-1">{lang === 'fa' ? 'مستقیم خارجی (LR)' : 'Lateral Rectus (LR)'}</td><td className="font-mono-tabular py-1 text-end">6.9 mm</td></tr>
                        <tr><td className="py-1">{lang === 'fa' ? 'مستقیم فوقانی (SR)' : 'Superior Rectus (SR)'}</td><td className="font-mono-tabular py-1 text-end">7.7 mm</td></tr>
                      </tbody>
                    </table>
                    <p className="mt-1.5 text-[10px] text-slate-500">
                      {lang === 'fa'
                        ? 'مقادیر استاندارد مرجع (Shumway et al., 2023). در نمونه‌های جسد حدود ۰٫۵ تا ۱ میلی‌متر تنوع فردی وجود دارد.'
                        : 'Classical textbook means (Shumway et al., 2023). Modern cadaveric series show ~0.5–1.0 mm individual variation.'}
                    </p>
                  </section>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div>
                    <div className="text-[11px] text-slate-400 italic">{info.latinName}</div>
                    <h3 className="text-base font-semibold leading-snug text-white">
                      {lang === 'fa' ? STRUCTURE_NAMES_FA[info.id] ?? info.name : info.name}
                    </h3>
                  </div>

                  {/* Quick Actions: Isolate / Hide / Show All / Reset */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onIsolateStructure(info.id)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                        overlays.isolatedStructureId === info.id
                          ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                          : 'border-slate-700 bg-slate-800/70 text-slate-200 hover:border-sky-500'
                      }`}
                    >
                      <Focus className="h-3.5 w-3.5" />
                      {overlays.isolatedStructureId === info.id
                        ? t(lang, 'unisolate')
                        : t(lang, 'isolate')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onHideStructure(info.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-2 py-1.5 text-[11px] font-medium text-slate-200 hover:border-slate-500"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      {t(lang, 'hide')}
                    </button>
                    <button
                      type="button"
                      onClick={onShowAll}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/60 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {t(lang, 'showAll')}
                    </button>
                    <button
                      type="button"
                      onClick={onResetModel}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/60 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {t(lang, 'reset')}
                    </button>
                  </div>

                  {info.muscleId && (
                    <button
                      type="button"
                      onClick={() => onUpdateOverlays({ showActionVector: !overlays.showActionVector })}
                      className={`w-full rounded-lg border py-1.5 text-[11px] font-medium ${
                        overlays.showActionVector
                          ? 'border-sky-400 bg-sky-500/18 text-sky-100'
                          : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {lang === 'fa'
                        ? overlays.showActionVector
                          ? 'مخفی کردن بردار نیروی کشش'
                          : 'نمایش بردار نیروی کشش عضله'
                        : overlays.showActionVector
                          ? 'Hide Action Vector Arrow'
                          : 'Show Action Vector Arrow'}
                    </button>
                  )}

                  <p className="text-xs text-slate-300">
                    {lang === 'fa'
                      ? muscleFa?.pearl ?? STRUCTURE_SUMMARY_FA[info.id] ?? info.summary
                      : info.summary}
                  </p>

                  {/* Measurements strip if available */}
                  {(info.limbusDistanceMm || info.tendonLengthMm || info.bellyLengthMm) && (
                    <div className="grid grid-cols-3 gap-2 border-y border-slate-800 py-2 text-center">
                      {info.limbusDistanceMm && (
                        <div>
                          <div className="font-mono-tabular text-xs font-semibold text-amber-300">
                            {info.limbusDistanceMm} mm
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {lang === 'fa' ? 'فاصله لیمبوس' : 'Limbus Dist.'}
                          </div>
                        </div>
                      )}
                      {info.tendonLengthMm && (
                        <div>
                          <div className="font-mono-tabular text-xs font-semibold text-slate-100">
                            {info.tendonLengthMm} mm
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {lang === 'fa' ? 'طول تاندون' : 'Tendon'}
                          </div>
                        </div>
                      )}
                      {info.bellyLengthMm && (
                        <div>
                          <div className="font-mono-tabular text-xs font-semibold text-slate-100">
                            {info.bellyLengthMm} mm
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {lang === 'fa' ? 'شکم عضله' : 'Belly'}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <dl className="space-y-2.5 text-xs">
                    {info.origin && (
                      <div>
                        <dt className="font-semibold text-sky-300">{t(lang, 'origin')}</dt>
                        <dd className="text-slate-300">{lang === 'fa' && muscleFa ? muscleFa.origin : info.origin}</dd>
                      </div>
                    )}
                    {info.insertion && (
                      <div>
                        <dt className="font-semibold text-rose-300">{t(lang, 'insertion')}</dt>
                        <dd className="text-slate-300">{lang === 'fa' && muscleFa ? muscleFa.insertion : info.insertion}</dd>
                      </div>
                    )}
                    {info.course && (
                      <div>
                        <dt className="font-semibold text-slate-200">
                          {lang === 'fa' ? 'مسیر آناتومیک' : 'Anatomical Course'}
                        </dt>
                        <dd className="text-slate-300">{info.course}</dd>
                      </div>
                    )}
                    {info.primaryAction && (
                      <div>
                        <dt className="font-semibold text-slate-200">{t(lang, 'primaryAction')}</dt>
                        <dd className="font-medium text-slate-100">
                          {lang === 'fa' && muscleFa ? muscleFa.primaryAction : info.primaryAction}
                        </dd>
                      </div>
                    )}
                    {info.secondaryActions && info.secondaryActions.length > 0 && (
                      <div>
                        <dt className="font-semibold text-slate-200">{t(lang, 'secondaryAction')}</dt>
                        <dd className="text-slate-300">
                          {lang === 'fa' && muscleFa
                            ? `${muscleFa.secondaryAction}${muscleFa.tertiaryAction !== 'ندارد' ? ` · ${muscleFa.tertiaryAction}` : ''}`
                            : info.secondaryActions.join(' · ')}
                        </dd>
                      </div>
                    )}
                    {info.gazePositionNotes && (
                      <div>
                        <dt className="font-semibold text-amber-300">{t(lang, 'clinicalTest')}</dt>
                        <dd className="text-slate-300">
                          {lang === 'fa' && muscleFa ? muscleFa.clinicalTest : info.gazePositionNotes}
                        </dd>
                      </div>
                    )}
                    {info.innervation && (
                      <div>
                        <dt className="font-semibold text-emerald-300">{t(lang, 'innervation')}</dt>
                        <dd className="text-slate-300">
                          {lang === 'fa' && muscleFa ? muscleFa.innervation : info.innervation}
                        </dd>
                      </div>
                    )}
                    {info.bloodSupply && (
                      <div>
                        <dt className="font-semibold text-slate-200">{t(lang, 'bloodSupply')}</dt>
                        <dd className="text-slate-300">
                          {lang === 'fa' && muscleFa ? muscleFa.bloodSupply : info.bloodSupply}
                        </dd>
                      </div>
                    )}
                    {info.clinicalNote && (
                      <div className="border-t border-slate-800 pt-2">
                        <dt className="font-semibold text-slate-200">{t(lang, 'surgicalNote')}</dt>
                        <dd className="text-slate-300">
                          {lang === 'fa' && muscleFa ? muscleFa.pearl : info.clinicalNote}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {info.relatedIds.length > 0 && (
                    <div className="border-t border-slate-800 pt-2.5">
                      <div className="mb-1.5 text-[11px] font-semibold text-slate-400">
                        {lang === 'fa' ? 'ساختارهای مرتبط' : 'Related Structures'}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {info.relatedIds.map((rid) => (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => onSelectStructure(rid)}
                            className="rounded border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-[11px] text-slate-200 hover:border-sky-400"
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
                    <div className="border-t border-slate-800 pt-2.5 text-[10px] text-slate-500">
                      <div className="font-semibold text-slate-400">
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
