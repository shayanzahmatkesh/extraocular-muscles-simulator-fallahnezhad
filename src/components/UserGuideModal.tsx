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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t(lang, 'quickStartTitle')}
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/90 bg-slate-50/70 px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                {t(lang, 'quickStartTitle')}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {t(lang, 'quickStartSubtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          {/* 4-Step Interactive Walkthrough */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {steps.map((step) => (
              <div
                key={step.badge}
                className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-3.5 transition-colors hover:border-sky-300 hover:bg-sky-50/30"
              >
                <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                  <Eye className="h-3 w-3" />
                  {step.badge}
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {step.body}
                </p>
              </div>
            ))}
          </div>

          {/* Keyboard Shortcuts (Desktop) */}
          <div className="hidden rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:block">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Keyboard className="h-3.5 w-3.5 text-sky-600" />
              {lang === 'fa' ? 'میانبرهای صفحه‌کلید (کامپیوتر)' : 'Keyboard Shortcuts (Desktop)'}
            </div>
            <div className="mt-2.5 grid grid-cols-4 gap-2 text-[11px] text-slate-600">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
                <span>{lang === 'fa' ? 'جهت نگاه' : 'Gaze'}</span>
                <kbd className="font-mono-tabular font-semibold text-sky-700">↑ ↓ ← →</kbd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
                <span>{lang === 'fa' ? 'تست H' : 'H-Test'}</span>
                <kbd className="font-mono-tabular font-semibold text-sky-700">Space</kbd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
                <span>{lang === 'fa' ? 'نمای پیش‌فرض' : 'Reset Cam'}</span>
                <kbd className="font-mono-tabular font-semibold text-sky-700">R</kbd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
                <span>{lang === 'fa' ? 'نوار پایین' : 'Dock'}</span>
                <kbd className="font-mono-tabular font-semibold text-sky-700">H</kbd>
              </div>
            </div>
          </div>

          {/* Academic Credits Banner */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
              <GraduationCap className="h-4 w-4 text-emerald-600" />
              {lang === 'fa' ? 'اعتبار علمی و دانشگاهی' : 'Academic Attribution'}
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              <div>
                <div className="text-[11px] text-slate-500">{credits.authorLabel}</div>
                <div className="mt-0.5 font-bold text-slate-900">{credits.authorName}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">{credits.supervisorLabel}</div>
                <div className="mt-0.5 font-bold text-slate-900">{credits.supervisorShort}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
          <div className="hidden items-center gap-1.5 text-[11px] text-slate-500 sm:flex">
            <BookOpen className="h-3.5 w-3.5 text-slate-400" />
            {lang === 'fa'
              ? 'همیشه از دکمه «راهنما» در بالای صفحه در دسترس است'
              : 'Always accessible via the Guide button in the top bar'}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-sky-600 px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-sky-700 sm:w-auto"
          >
            {t(lang, 'dontShowAgain')}
          </button>
        </div>
      </div>
    </div>
  );
};
