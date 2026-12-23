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
    <>
      {/* Mobile backdrop so drawer closes cleanly with one tap outside */}
      <div
        className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-[1px] lg:hidden"
        onClick={onToggleOpen}
        aria-hidden="true"
      />
      <aside
        aria-label={t(lang, 'explorerTitle')}
        className="z-50 flex h-full w-76 max-w-[86vw] shrink-0 flex-col border-slate-200 bg-white text-slate-800 shadow-xl lg:z-30 lg:shadow-none ltr:border-r rtl:border-l max-lg:fixed max-lg:inset-y-0 max-lg:ltr:left-0 max-lg:rtl:right-0"
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
          <span className="text-xs font-bold tracking-wide text-slate-900">
            {t(lang, 'explorerTitle')}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onShowAll}
              className="rounded-md px-2 py-0.5 text-[11px] font-semibold text-sky-700 hover:bg-sky-50"
            >
              {t(lang, 'showAll')}
            </button>
            <button
              type="button"
              onClick={onResetAll}
              aria-label={t(lang, 'reset')}
              title={t(lang, 'reset')}
              className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleOpen}
              aria-label={t(lang, 'close')}
              className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search Filter */}
        <div className="border-b border-slate-200/80 px-3 py-2">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute h-3.5 w-3.5 text-slate-400 ltr:left-2.5 rtl:right-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'searchStructures')}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none ltr:pr-2.5 ltr:pl-8 rtl:pr-8 rtl:pl-2.5"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          {/* Anatomical Overlays */}
          <section className="mb-4 border-b border-slate-200 pb-3.5">
            <h3 className="mb-2 text-[11px] font-bold tracking-wide text-slate-500">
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
                    className={`truncate rounded-lg border px-2 py-1.5 text-start transition-colors ${
                      active
                        ? 'border-sky-500 bg-sky-50 font-semibold text-sky-800'
                        : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 space-y-2.5 text-[11px]">
              <label className="block">
                <div className="mb-1 flex justify-between text-slate-600">
                  <span>{t(lang, 'boneOpacity')}</span>
                  <span className="font-mono-tabular font-semibold text-slate-800">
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
                  className="h-1.5 w-full cursor-pointer accent-sky-600"
                />
              </label>
              <label className="block">
                <div className="mb-1 flex justify-between text-slate-600">
                  <span>{t(lang, 'globeOpacity')}</span>
                  <span className="font-mono-tabular font-semibold text-slate-800">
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
                  className="h-1.5 w-full cursor-pointer accent-sky-600"
                />
              </label>
              <label className="block">
                <div className="mb-1 flex justify-between text-slate-600">
                  <span>{t(lang, 'fatOpacity')}</span>
                  <span className="font-mono-tabular font-semibold text-slate-800">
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
                  className="h-1.5 w-full cursor-pointer accent-amber-500"
                />
              </label>
            </div>
          </section>

          {/* Grouped Structure Visibility Tree */}
          {filteredGroups.map((group) => (
            <section key={group.title} className="mb-3.5">
              <h3 className="mb-1.5 text-[11px] font-bold tracking-wide text-slate-500">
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
                        onClick={() => {
                          onSelectStructure(sid);
                          if (window.innerWidth < 1024) onToggleOpen();
                        }}
                        className={`flex-1 truncate rounded-lg px-2.5 py-1.5 text-start text-[12px] transition-colors ${
                          isSelected
                            ? 'bg-sky-50 font-bold text-sky-900 ring-1 ring-sky-300'
                            : vis
                              ? 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                              : 'text-slate-400 hover:bg-slate-100'
                        }`}
                      >
                        {displayName}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleStructureVisibility(sid)}
                        aria-label={`${vis ? 'Hide' : 'Show'} ${displayName}`}
                        aria-pressed={vis}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        {vis ? (
                          <Eye className="h-3.5 w-3.5 text-slate-600" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-slate-300" />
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
    </>
  );
};
