/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';
import { DOCUMENTATION_LIBRARY } from '../anatomy/docsContent';
import { REFERENCES } from '../anatomy/data';
import { FLASHCARDS, LABELING_TARGETS, QUIZ_QUESTIONS } from '../anatomy/quizData';
import type { GazePresetId, StructureId } from '../anatomy/types';
import { useLanguage } from '../i18n/LanguageContext';
import { ACADEMIC_CREDITS, MUSCLES_FA, t } from '../i18n/translations';
import { LABELING_FA, QUIZ_FA } from '../i18n/studyTranslations';

/* ==================== KNOWLEDGE ASSESSMENT (QUIZ) ==================== */
interface QuizModuleProps {
  onHighlightStructure: (id: StructureId) => void;
  onTriggerGaze: (id: GazePresetId) => void;
  onClose: () => void;
}

export const QuizModule: React.FC<QuizModuleProps> = ({
  onHighlightStructure,
  onTriggerGaze,
  onClose,
}) => {
  const { lang } = useLanguage();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('eom_quiz_answers');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const q = QUIZ_QUESTIONS[index];
  const chosen = answers[q.id];
  const isAnswered = chosen !== undefined;
  const isCorrect = chosen === q.correctIndex;

  const totalAnswered = Object.keys(answers).length;
  const totalCorrect = QUIZ_QUESTIONS.filter((item) => answers[item.id] === item.correctIndex).length;
  const ref = REFERENCES.find((r) => r.id === q.referenceId);

  const chooseOption = (optIdx: number) => {
    if (isAnswered) return;
    const next = { ...answers, [q.id]: optIdx };
    setAnswers(next);
    try {
      localStorage.setItem('eom_quiz_answers', JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    if (q.highlightStructure) onHighlightStructure(q.highlightStructure);
    if (q.targetGaze) onTriggerGaze(q.targetGaze);
  };

  const resetQuiz = () => {
    setAnswers({});
    setIndex(0);
    try {
      localStorage.removeItem('eom_quiz_answers');
    } catch {
      // ignore
    }
  };

  const qFa = QUIZ_FA[q.id];

  return (
    <div className="glass-panel z-20 flex h-full w-full max-w-md shrink-0 flex-col border-slate-800 text-slate-200 ltr:border-l rtl:border-r">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-white">{t(lang, 'quizTitle')}</h2>
          <div className="text-[11px] text-slate-400">
            {lang === 'fa'
              ? `امتیاز: ${totalCorrect} از ${totalAnswered} پاسخ (کل: ${QUIZ_QUESTIONS.length})`
              : `Score: ${totalCorrect}/${totalAnswered} answered · ${QUIZ_QUESTIONS.length} total`}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={resetQuiz}
            title={t(lang, 'reset')}
            className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>{lang === 'fa' && qFa ? qFa.category : q.category}</span>
          <span>
            {lang === 'fa'
              ? `سؤال ${index + 1} از ${QUIZ_QUESTIONS.length}`
              : `Question ${index + 1} of ${QUIZ_QUESTIONS.length}`}
          </span>
        </div>

        <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-100">
          {lang === 'fa' && qFa ? qFa.prompt : q.prompt}
        </p>

        <div className="mt-4 space-y-2">
          {(lang === 'fa' && qFa ? qFa.options : q.options).map((opt, oi) => {
            const picked = chosen === oi;
            const correctOpt = oi === q.correctIndex;
            let cls =
              'border-slate-700 bg-slate-900/60 text-slate-200 hover:border-sky-500/70';
            if (isAnswered) {
              if (correctOpt) {
                cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-100';
              } else if (picked) {
                cls = 'border-rose-500 bg-rose-500/15 text-rose-100';
              } else {
                cls = 'border-slate-800 bg-slate-900/30 text-slate-500';
              }
            }
            return (
              <button
                key={oi}
                type="button"
                onClick={() => chooseOption(oi)}
                className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-start text-xs leading-snug transition-colors ${cls}`}
              >
                <span className="font-mono-tabular mt-0.5 text-[11px] opacity-75">
                  {String.fromCharCode(65 + oi)}.
                </span>
                <span className="flex-1">{opt}</span>
                {isAnswered && correctOpt && <Check className="h-4 w-4 shrink-0 text-emerald-400" />}
                {isAnswered && picked && !correctOpt && <X className="h-4 w-4 shrink-0 text-rose-400" />}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-4 rounded-lg border border-slate-700 bg-[#141f31] p-3 text-xs leading-relaxed">
            <div
              className={`font-semibold ${
                isCorrect ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {lang === 'fa' ? (isCorrect ? 'پاسخ صحیح' : 'پاسخ نادرست') : isCorrect ? 'Correct' : 'Incorrect'}
            </div>
            <p className="mt-1 text-slate-300">
              {lang === 'fa' && qFa ? qFa.explanation : q.explanation}
            </p>
            {ref && (
              <p className="mt-2 text-[10px] text-slate-500">
                {lang === 'fa' ? 'منبع: ' : 'Source: '}
                {ref.citation}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 px-4 py-3">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 disabled:opacity-35"
        >
          <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          {lang === 'fa' ? 'قبلی' : 'Previous'}
        </button>
        <button
          type="button"
          onClick={() => setIndex((i) => Math.min(QUIZ_QUESTIONS.length - 1, i + 1))}
          disabled={index === QUIZ_QUESTIONS.length - 1}
          className="inline-flex items-center gap-1 rounded-lg border border-sky-500/70 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-100 disabled:opacity-35"
        >
          {lang === 'fa' ? 'بعدی' : 'Next'}
          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};

/* ==================== FLASHCARDS MODULE ==================== */
interface FlashcardsModuleProps {
  onSelectMuscleStructure: (id: StructureId) => void;
  onClose: () => void;
}

const MUSCLE_TO_STRUCTURE: Record<string, StructureId> = {
  SR: 'superior_rectus',
  IR: 'inferior_rectus',
  MR: 'medial_rectus',
  LR: 'lateral_rectus',
  SO: 'superior_oblique',
  IO: 'inferior_oblique',
  LPS: 'levator_palpebrae',
};

export const FlashcardsModule: React.FC<FlashcardsModuleProps> = ({
  onSelectMuscleStructure,
  onClose,
}) => {
  const { lang } = useLanguage();
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = FLASHCARDS[idx];

  const go = (nextIdx: number) => {
    setFlipped(false);
    setIdx(nextIdx);
    const sid = MUSCLE_TO_STRUCTURE[FLASHCARDS[nextIdx].muscleId];
    if (sid) onSelectMuscleStructure(sid);
  };

  return (
    <div className="glass-panel z-20 flex h-full w-full max-w-md shrink-0 flex-col border-slate-800 text-slate-200 ltr:border-l rtl:border-r">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-white">{t(lang, 'flashcardsTitle')}</h2>
          <div className="text-[11px] text-slate-400">
            {lang === 'fa'
              ? `کارت ${idx + 1} از ${FLASHCARDS.length} · هر ۷ عضله خارج چشمی`
              : `Card ${idx + 1} of ${FLASHCARDS.length} · All 7 Extraocular Muscles`}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t(lang, 'close')}
          className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-center px-5 py-6">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="flex min-h-[280px] w-full flex-col justify-between rounded-xl border border-slate-700 bg-[#141f31] p-5 text-start transition-colors hover:border-sky-500/70"
        >
          {!flipped ? (
            <>
              <div className="text-[11px] text-sky-300">
                {lang === 'fa' ? 'روی کارت · برای مشاهده پاسخ کلیک کنید' : 'Front · Click to reveal details'}
              </div>
              <div className="my-auto text-center">
                <div className="font-mono-tabular text-xs text-slate-400">
                  {card.muscleId}
                </div>
                <div className="mt-2 text-2xl font-semibold text-white">
                  {lang === 'fa' ? MUSCLES_FA[card.muscleId].name : card.frontTitle}
                </div>
                <div className="mt-1 text-sm italic text-slate-400">
                  {card.frontSubtitle}
                </div>
              </div>
              <div className="text-center text-[11px] text-slate-500">
                {lang === 'fa'
                  ? 'مبدأ، اتصال، عملکرد و عصب‌دهی را به یاد بیاورید'
                  : 'Recall origin, insertion, actions, and cranial nerve supply'}
              </div>
            </>
          ) : (
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                <span className="font-semibold text-white">
                  {lang === 'fa' ? MUSCLES_FA[card.muscleId].name : card.frontTitle}
                </span>
                <span className="text-[10px] text-sky-300">
                  {lang === 'fa' ? 'برگرداندن کارت' : 'Click to flip back'}
                </span>
              </div>
              <div>
                <span className="font-semibold text-sky-300">{t(lang, 'origin')}: </span>
                {lang === 'fa' ? MUSCLES_FA[card.muscleId].origin : card.origin}
              </div>
              <div>
                <span className="font-semibold text-rose-300">{t(lang, 'insertion')}: </span>
                {lang === 'fa' ? MUSCLES_FA[card.muscleId].insertion : card.insertion}
              </div>
              <div>
                <span className="font-semibold text-slate-200">{t(lang, 'primaryAction')}: </span>
                {lang === 'fa' ? MUSCLES_FA[card.muscleId].primaryAction : card.actions}
              </div>
              <div>
                <span className="font-semibold text-emerald-300">{t(lang, 'innervation')}: </span>
                {lang === 'fa' ? MUSCLES_FA[card.muscleId].innervation : card.innervation}
              </div>
              <div className="border-t border-slate-700 pt-2 text-amber-200/90">
                {lang === 'fa' ? MUSCLES_FA[card.muscleId].clinicalTest : card.keyFact}
              </div>
              <div className="text-slate-300">
                <span className="font-semibold text-slate-200">{t(lang, 'surgicalNote')}: </span>
                {lang === 'fa' ? MUSCLES_FA[card.muscleId].pearl : card.clinicalPearl}
              </div>
            </div>
          )}
        </button>
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 px-4 py-3">
        <button
          type="button"
          onClick={() => go((idx - 1 + FLASHCARDS.length) % FLASHCARDS.length)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-slate-500"
        >
          <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          {lang === 'fa' ? 'قبلی' : 'Prev'}
        </button>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="rounded-lg border border-sky-500/60 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-100"
        >
          {lang === 'fa' ? (flipped ? 'روی کارت' : 'مشاهده پاسخ') : flipped ? 'Show Front' : 'Flip Card'}
        </button>
        <button
          type="button"
          onClick={() => go((idx + 1) % FLASHCARDS.length)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-slate-500"
        >
          {lang === 'fa' ? 'بعدی' : 'Next'}
          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};

/* ==================== 3D LABELING EXERCISE ==================== */
interface LabelingModuleProps {
  currentIndex: number;
  score: number;
  attempts: number;
  lastFeedback: { correct: boolean; message: string } | null;
  onRestart: () => void;
  onSkip: () => void;
  onClose: () => void;
}

export const LabelingModule: React.FC<LabelingModuleProps> = ({
  currentIndex,
  score,
  attempts,
  lastFeedback,
  onRestart,
  onSkip,
  onClose,
}) => {
  const { lang } = useLanguage();
  const finished = currentIndex >= LABELING_TARGETS.length;
  const target = finished ? null : LABELING_TARGETS[currentIndex];
  const targetFa = target ? LABELING_FA[target.id] : null;

  return (
    <div className="glass-panel z-20 flex h-full w-80 shrink-0 flex-col border-slate-800 text-slate-200 ltr:border-l rtl:border-r">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-white">{t(lang, 'labelingTitle')}</h2>
          <div className="text-[11px] text-slate-400">
            {lang === 'fa'
              ? `امتیاز: ${score} از ${LABELING_TARGETS.length} · تلاش: ${attempts}`
              : `Score: ${score}/${LABELING_TARGETS.length} · Attempts: ${attempts}`}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t(lang, 'close')}
          className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 text-xs">
        {finished ? (
          <div className="space-y-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4">
            <h3 className="text-sm font-semibold text-emerald-200">
              {lang === 'fa' ? 'تمرین با موفقیت پایان یافت!' : 'Exercise Complete'}
            </h3>
            <p className="text-slate-200">
              {lang === 'fa'
                ? `امتیاز نهایی: ${score} از ${LABELING_TARGETS.length} (${attempts} کلیک)`
                : `Final Score: ${score} / ${LABELING_TARGETS.length} (${attempts} total clicks)`}
            </p>
            <button
              type="button"
              onClick={onRestart}
              className="rounded-lg border border-sky-400 bg-sky-500/20 px-3 py-1.5 font-medium text-sky-100"
            >
              {lang === 'fa' ? 'شروع مجدد تمرین' : 'Restart Labeling Exercise'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-slate-400">
              {lang === 'fa'
                ? 'برچسب‌های سه‌بعدی مخفی شده‌اند. مدل را بچرخانید و مستقیماً روی ساختار خواسته‌شده کلیک کنید.'
                : 'All 3D callout labels are hidden. Rotate the Right Orbit and click the requested anatomical structure directly on the 3D model.'}
            </p>
            <div className="rounded-lg border border-sky-500/50 bg-[#142034] p-3.5">
              <div className="text-[10px] text-sky-300">
                {lang === 'fa'
                  ? `هدف ${currentIndex + 1} از ${LABELING_TARGETS.length}`
                  : `Target ${currentIndex + 1} of ${LABELING_TARGETS.length}`}
              </div>
              <div className="mt-1 text-base font-semibold text-white">
                {lang === 'fa' && targetFa ? targetFa.prompt : target!.prompt}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                {lang === 'fa' ? 'راهنمایی: ' : 'Hint: '}
                {lang === 'fa' && targetFa ? targetFa.hint : target!.hint}
              </p>
            </div>

            {lastFeedback && (
              <div
                className={`rounded-lg border p-3 text-xs ${
                  lastFeedback.correct
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-100'
                    : 'border-rose-500/60 bg-rose-500/15 text-rose-100'
                }`}
              >
                {lastFeedback.message}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onSkip}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-800/70 py-1.5 text-xs text-slate-200 hover:border-slate-500"
              >
                {lang === 'fa' ? 'رد کردن' : 'Skip Target'}
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500"
              >
                Restart
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ==================== REFERENCES & DOCUMENTATION READER ==================== */
interface ReferencesModalProps {
  onClose: () => void;
}

function renderInlineNodes(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-slate-100">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('*') && tok.endsWith('*')) {
      return (
        <em key={i} className="italic text-slate-200">
          {tok.slice(1, -1)}
        </em>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code key={i} className="bg-slate-800 px-1 py-0.5 font-mono text-[11px] text-sky-200">
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

function renderSimpleMarkdown(md: string): React.ReactNode {
  const lines = md.split('\n');
  return lines.map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    if (trimmed.startsWith('## ')) {
      return (
        <h3 key={i} className="mt-4 mb-2 text-base font-semibold text-white">
          {trimmed.slice(3)}
        </h3>
      );
    }
    if (trimmed.startsWith('### ')) {
      return (
        <h4 key={i} className="mt-3 mb-1.5 text-xs font-semibold tracking-wide text-sky-300">
          {trimmed.slice(4)}
        </h4>
      );
    }
    if (trimmed.startsWith('- ') || /^\d+\.\s/.test(trimmed)) {
      const content = trimmed.replace(/^-\s*/, '').replace(/^\d+\.\s*/, '');
      return (
        <div key={i} className="ml-4 flex gap-2 text-xs leading-relaxed text-slate-300">
          <span className="text-slate-500">•</span>
          <span>{renderInlineNodes(content)}</span>
        </div>
      );
    }
    if (trimmed.startsWith('|')) {
      return (
        <div key={i} className="font-mono-tabular text-[11px] text-slate-300">
          {trimmed}
        </div>
      );
    }
    if (trimmed.startsWith('```')) return null;
    return (
      <p key={i} className="text-xs leading-relaxed text-slate-300">
        {renderInlineNodes(trimmed)}
      </p>
    );
  });
}

export const ReferencesDrawer: React.FC<ReferencesModalProps> = ({ onClose }) => {
  const { lang } = useLanguage();
  const credits = ACADEMIC_CREDITS[lang];
  const [docId, setDocId] = useState(DOCUMENTATION_LIBRARY[0].id);
  const doc = DOCUMENTATION_LIBRARY.find((d) => d.id === docId)!;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#060a12]/80 p-4 backdrop-blur-sm">
      <div className="flex h-[84vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-[#101724] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-white">
              {t(lang, 'referencesTitle')}
            </h2>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
              {credits.bannerText}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="rounded-lg border border-slate-700 bg-slate-800/70 p-1.5 text-slate-300 hover:border-sky-500 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <nav className="w-full shrink-0 border-b border-slate-800 bg-[#0d1421] p-2 md:w-64 md:overflow-y-auto md:border-r md:border-b-0">
            {DOCUMENTATION_LIBRARY.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setDocId(item.id)}
                className={`mb-1 block w-full border px-3 py-2 text-left transition-colors ${
                  item.id === docId
                    ? 'border-sky-500/60 bg-sky-500/15 text-sky-100'
                    : 'border-transparent text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <div className="text-xs font-medium">{item.title}</div>
                <div className="font-mono-tabular text-[10px] text-slate-500">
                  {item.filename}
                </div>
              </button>
            ))}
          </nav>

          <article className="flex-1 overflow-y-auto px-6 py-5">
            <div className="max-w-3xl">
              <div className="font-mono-tabular text-[11px] text-sky-400">
                {doc.filename}
              </div>
              <h2 className="mt-1 text-xl font-semibold text-white">{doc.title}</h2>
              <p className="mt-1 text-xs text-slate-400">{doc.summary}</p>
              <div className="mt-4 space-y-1.5 border-t border-slate-800 pt-3">
                {renderSimpleMarkdown(doc.bodyMarkdown)}
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
