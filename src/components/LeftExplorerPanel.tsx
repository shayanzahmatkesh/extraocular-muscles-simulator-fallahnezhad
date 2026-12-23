/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, RotateCcw, Search, X } from 'lucide-react';
import { STRUCTURE_ORDER_GROUPS, STRUCTURES } from '../anatomy/data';
import type { OverlayOptions, StructureId } from '../anatomy/types';
import { useLanguage } from '../i18n/LanguageContext';
import { STRUCTURE_NAMES_FA, t } from '../i18n/translations';

interface LeftExplorerPanelProps {
  open: boolean;
  onToggleOpen: () => void;
  visibility: Record<StructureId, boolean>;
  selectedStructureId: StructureId | null;
  overlays: OverlayOptions;
  onToggleStructureVisibility: (id: StructureId) => void;
  onSelectStructure: (id: StructureId) => void;
  onUpdateOverlays: (patch: Partial<OverlayOptions>) => void;
  onShowAll: () => void;
  onResetAll: () => void;
}

const GROUP_TITLES_FA: Record<string, string> = {
  'Rectus Muscles': 'عضلات مستقیم (۴ عضله)',
  'Oblique Muscles': 'عضلات مایل (۲ عضله)',
  'Eyelid Apparatus': 'دستگاه پلک فوقانی',
  'Cranial Nerves': 'اعصاب مغزی (III, IV, VI)',
  'Globe & Optic Nerve': 'کره چشم و عصب بینایی',
  'Orbital Landmarks': 'استخوان و ساختارهای حدقه',
};

export const LeftExplorerPanel: React.FC<LeftExplorerPanelProps> = ({
  open,
  onToggleOpen,
  visibility,
  selectedStructureId,
  overlays,
  onToggleStructureVisibility,
  onSelectStructure,
  onUpdateOverlays,
  onShowAll,
  onResetAll,
}) => {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STRUCTURE_ORDER_GROUPS;
    return STRUCTURE_ORDER_GROUPS.map((group) => ({
      ...group,
      ids: group.ids.filter((sid) => {
        const enName = STRUCTURES[sid].name.toLowerCase();
        const faName = (STRUCTURE_NAMES_FA[sid] ?? '').toLowerCase();
        return enName.includes(q) || faName.includes(q);
      }),
    })).filter((g) => g.ids.length > 0);
  }, [query]);

  if (!open) {
    return null;
  }

  const overlayToggles: Array<[keyof OverlayOptions, string]> = [
    ['showLabels', t(lang, 'showLabels')],
    ['showSpiralOfTillaux', t(lang, 'showSpiral')],
    ['showCranialNerves', t(lang, 'showNerves')],
    ['showActionVector', t(lang, 'showActionVector')],
    ['showOriginMarkers', lang === 'fa' ? 'نقاط مبدأ' : 'Origins'],
    ['showInsertionMarkers', lang === 'fa' ? 'نقاط اتصال' : 'Insertions'],
    ['showTendons', lang === 'fa' ? 'تاندون‌ها' : 'Tendons'],
  ];

  return (
    <aside
      aria-label={t(lang, 'explorerTitle')}
      className="glass-panel z-40 flex h-full w-72 shrink-0 flex-col border-slate-800/90 text-slate-200 ltr:border-r rtl:border-l max-lg:absolute max-lg:inset-y-0 max-lg:shadow-2xl max-lg:ltr:left-0 max-lg:rtl:right-0"
    >
      <div className="flex items-center justify-between border-b border-slate-800/80 px-3.5 py-2.5">
        <span className="text-xs font-semibold tracking-wide text-slate-100">
          {t(lang, 'explorerTitle')}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onShowAll}
            className="rounded px-2 py-0.5 text-[11px] text-sky-300 hover:bg-slate-800"
          >
            {t(lang, 'showAll')}
          </button>
          <button
            type="button"
            onClick={onResetAll}
            aria-label={t(lang, 'reset')}
            title={t(lang, 'reset')}
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleOpen}
            aria-label={t(lang, 'close')}
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Search Filter */}
      <div className="border-b border-slate-800/70 px-3 py-2">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute h-3.5 w-3.5 text-slate-500 ltr:left-2.5 rtl:right-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'searchStructures')}
            className="w-full rounded-lg border border-slate-800 bg-slate-900/80 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:border-sky-500/70 focus:outline-none ltr:pr-2.5 ltr:pl-8 rtl:pr-8 rtl:pl-2.5"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3">
        {/* Anatomical Overlays */}
        <section className="mb-4 border-b border-slate-800/80 pb-3.5">
          <h3 className="mb-2 text-[11px] font-semibold tracking-wide text-slate-400">
            {t(lang, 'overlaysSection')}
          </h3>
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            {overlayToggles.map(([key, label]) => {
              const active = Boolean(overlays[key]);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateOverlays({ [key]: !active })}
                  aria-pressed={active}
                  className={`truncate rounded-md border px-2 py-1 text-start transition-colors ${
                    active
                      ? 'border-sky-500/60 bg-sky-500/15 font-medium text-sky-100'
                      : 'border-slate-800/90 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="mt-3 space-y-2.5 text-[11px]">
            <label className="block">
              <div className="mb-1 flex justify-between text-slate-400">
                <span>{t(lang, 'boneOpacity')}</span>
                <span className="font-mono-tabular text-slate-300">
                  {Math.round(overlays.boneOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={0.85}
                step={0.05}
                value={overlays.boneOpacity}
                onChange={(e) => onUpdateOverlays({ boneOpacity: Number(e.target.value) })}
                className="h-1 w-full cursor-pointer accent-sky-400"
              />
            </label>
            <label className="block">
              <div className="mb-1 flex justify-between text-slate-400">
                <span>{t(lang, 'globeOpacity')}</span>
                <span className="font-mono-tabular text-slate-300">
                  {Math.round(overlays.globeOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.25}
                max={1}
                step={0.05}
                value={overlays.globeOpacity}
                onChange={(e) => onUpdateOverlays({ globeOpacity: Number(e.target.value) })}
                className="h-1 w-full cursor-pointer accent-sky-400"
              />
            </label>
            <label className="block">
              <div className="mb-1 flex justify-between text-slate-400">
                <span>{t(lang, 'fatOpacity')}</span>
                <span className="font-mono-tabular text-slate-300">
                  {Math.round(overlays.fatOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={0.65}
                step={0.05}
                value={overlays.fatOpacity}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onUpdateOverlays({ fatOpacity: val });
                  if (val > 0 && !visibility.orbital_fat) {
                    onToggleStructureVisibility('orbital_fat');
                  }
                }}
                className="h-1 w-full cursor-pointer accent-amber-400"
              />
            </label>
          </div>
        </section>

        {/* Grouped Structure Visibility Tree */}
        {filteredGroups.map((group) => (
          <section key={group.title} className="mb-3.5">
            <h3 className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
              {lang === 'fa' ? GROUP_TITLES_FA[group.title] ?? group.title : group.title}
            </h3>
            <ul className="space-y-0.5">
              {group.ids.map((sid) => {
                const info = STRUCTURES[sid];
                const vis = visibility[sid] ?? true;
                const isSelected = selectedStructureId === sid;
                const displayName = lang === 'fa' ? STRUCTURE_NAMES_FA[sid] ?? info.name : info.name;
                return (
                  <li key={sid} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSelectStructure(sid)}
                      className={`flex-1 truncate rounded-md px-2 py-1 text-start text-[12px] transition-colors ${
                        isSelected
                          ? 'bg-sky-500/20 font-medium text-sky-100'
                          : vis
                            ? 'text-slate-200 hover:bg-slate-800/80'
                            : 'text-slate-500 hover:bg-slate-800/60'
                      }`}
                    >
                      {displayName}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleStructureVisibility(sid)}
                      aria-label={`${vis ? 'Hide' : 'Show'} ${displayName}`}
                      aria-pressed={vis}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                    >
                      {vis ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-slate-600" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </aside>
  );
};
