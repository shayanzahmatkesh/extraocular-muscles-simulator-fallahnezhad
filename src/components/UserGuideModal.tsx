/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Eye, GraduationCap, Keyboard, Sparkles, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ACADEMIC_CREDITS, t, USER_GUIDE_STEPS } from '../i18n/translations';

interface UserGuideModalProps {
  onClose: () => void;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({ onClose }) => {
  const { lang } = useLanguage();
  const steps = USER_GUIDE_STEPS[lang];
  const credits = ACADEMIC_CREDITS[lang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t(lang, 'quickStartTitle')}
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-[#0e1523] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800/90 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/15 text-sky-300">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                {t(lang, 'quickStartTitle')}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {t(lang, 'quickStartSubtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="rounded-lg border border-slate-800 bg-slate-900/70 p-1.5 text-slate-400 transition-colors hover:border-slate-600 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* 4-Step Interactive Walkthrough */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {steps.map((step) => (
              <div
                key={step.badge}
                className="rounded-lg border border-slate-800/90 bg-slate-900/55 p-3.5 transition-colors hover:border-sky-500/40"
              >
                <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-300">
                  <Eye className="h-3 w-3" />
                  {step.badge}
                </div>
                <h3 className="mt-2 text-sm font-semibold text-slate-100">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {step.body}
                </p>
              </div>
            ))}
          </div>

          {/* Keyboard Shortcuts */}
          <div className="rounded-lg border border-slate-800/80 bg-slate-900/40 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Keyboard className="h-3.5 w-3.5 text-sky-400" />
              {lang === 'fa' ? 'میانبرهای صفحه‌کلید' : 'Keyboard Shortcuts'}
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px] text-slate-400 sm:grid-cols-4">
              <div className="flex items-center justify-between gap-2 rounded border border-slate-800/80 bg-slate-950/60 px-2 py-1">
                <span>{lang === 'fa' ? 'جهت نگاه' : 'Gaze'}</span>
                <kbd className="font-mono-tabular text-sky-300">↑ ↓ ← →</kbd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded border border-slate-800/80 bg-slate-950/60 px-2 py-1">
                <span>{lang === 'fa' ? 'تست H' : 'H-Test'}</span>
                <kbd className="font-mono-tabular text-sky-300">Space</kbd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded border border-slate-800/80 bg-slate-950/60 px-2 py-1">
                <span>{lang === 'fa' ? 'نمای پیش‌فرض' : 'Reset Cam'}</span>
                <kbd className="font-mono-tabular text-sky-300">R</kbd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded border border-slate-800/80 bg-slate-950/60 px-2 py-1">
                <span>{lang === 'fa' ? 'نوار پایین' : 'Dock'}</span>
                <kbd className="font-mono-tabular text-sky-300">H</kbd>
              </div>
            </div>
          </div>

          {/* Academic Credits Banner */}
          <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <GraduationCap className="h-4 w-4" />
              {lang === 'fa' ? 'اعتبار علمی و دانشگاهی' : 'Academic Attribution'}
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <div>
                <div className="text-[11px] text-slate-400">{credits.authorLabel}</div>
                <div className="mt-0.5 font-semibold text-white">{credits.authorName}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{credits.supervisorLabel}</div>
                <div className="mt-0.5 font-semibold text-white">{credits.supervisorShort}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800/90 bg-[#0b111b] px-5 py-3">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <BookOpen className="h-3.5 w-3.5 text-slate-500" />
            {lang === 'fa'
              ? 'هر زمان از دکمه «راهنما» در بالای صفحه در دسترس است'
              : 'Always accessible via the Guide button in the top bar'}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400"
          >
            {t(lang, 'dontShowAgain')}
          </button>
        </div>
      </div>
    </div>
  );
};
