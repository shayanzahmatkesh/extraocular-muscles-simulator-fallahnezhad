/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';
import { DOCUMENTATION_LIBRARY } from '../anatomy/docsContent';
import { REFERENCES } from '../anatomy/data';
import { FLASHCARDS, LABELING_TARGETS, QUIZ_QUESTIONS, YOUTUBE_VIDEOS } from '../anatomy/quizData';
import type { GazePresetId, StructureId } from '../anatomy/types';
import { useLanguage } from '../i18n/LanguageContext';
import { LABELING_FA, QUIZ_FA } from '../i18n/studyTranslations';
import { ACADEMIC_CREDITS, MUSCLES_FA, t } from '../i18n/translations';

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
      return saved ? (JSON.parse(saved) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  const q = QUIZ_QUESTIONS[index];
  const qFa = QUIZ_FA[q.id];
  const chosen = answers[q.id];
  const isAnswered = chosen !== undefined;
  const isCorrect = isAnswered && chosen === q.correctIndex;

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
      // ignore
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

  return (
    <div className="z-20 flex h-full w-full flex-col border-slate-200 bg-white text-slate-800 lg:w-96 lg:shrink-0 ltr:lg:border-l rtl:lg:border-r max-lg:border-t">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-2.5">
        <div>
          <h2 className="text-xs font-bold text-slate-900 sm:text-sm">{t(lang, 'quizTitle')}</h2>
          <div className="text-[11px] text-slate-500">
            {lang === 'fa'
              ? `امتیاز: ${totalCorrect} از ${totalAnswered} پاسخ (کل: ${QUIZ_QUESTIONS.length})`
              : `Score: ${totalCorrect}/${totalAnswered} · ${QUIZ_QUESTIONS.length} questions`}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={resetQuiz}
            title={t(lang, 'reset')}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
          >
            <ChevronDown className="h-4 w-4 lg:hidden" />
            <X className="hidden h-4 w-4 lg:block" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3">
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
          <span className="rounded-full bg-sky-50 px-2 py-0.5 text-sky-700">
            {lang === 'fa' && qFa ? qFa.category : q.category}
          </span>
          <span>
            {lang === 'fa'
              ? `سؤال ${index + 1} از ${QUIZ_QUESTIONS.length}`
              : `Question ${index + 1} of ${QUIZ_QUESTIONS.length}`}
          </span>
        </div>

        <p className="mt-2.5 text-xs font-semibold leading-relaxed text-slate-900 sm:text-sm">
          {lang === 'fa' && qFa ? qFa.prompt : q.prompt}
        </p>

        <div className="mt-3 space-y-2">
          {(lang === 'fa' && qFa ? qFa.options : q.options).map((opt, oi) => {
            const picked = chosen === oi;
            const correctOpt = oi === q.correctIndex;
            let cls =
              'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-sky-400 hover:bg-sky-50/40';
            if (isAnswered) {
              if (correctOpt) {
                cls = 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-950';
              } else if (picked) {
                cls = 'border-rose-400 bg-rose-50 text-rose-950';
              } else {
                cls = 'border-slate-200/70 bg-slate-50/40 text-slate-400';
              }
            }
            return (
              <button
                key={oi}
                type="button"
                onClick={() => chooseOption(oi)}
                className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-start text-xs leading-snug transition-colors ${cls}`}
              >
                <span className="font-mono-tabular mt-0.5 text-[11px] font-bold text-slate-400">
                  {String.fromCharCode(65 + oi)}.
                </span>
                <span className="flex-1">{opt}</span>
                {isAnswered && correctOpt && <Check className="h-4 w-4 shrink-0 text-emerald-600" />}
                {isAnswered && picked && !correctOpt && <X className="h-4 w-4 shrink-0 text-rose-600" />}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed">
            <div className={`font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
              {lang === 'fa' ? (isCorrect ? 'پاسخ صحیح' : 'پاسخ نادرست') : isCorrect ? 'Correct' : 'Incorrect'}
            </div>
            <p className="mt-1 text-slate-700">
              {lang === 'fa' && qFa ? qFa.explanation : q.explanation}
            </p>
            {ref && (
              <p className="mt-1.5 text-[10px] text-slate-500">
                {lang === 'fa' ? 'منبع: ' : 'Source: '}
                {ref.citation}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/60 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          {lang === 'fa' ? 'قبلی' : 'Previous'}
        </button>
        <button
          type="button"
          onClick={() => setIndex((i) => Math.min(QUIZ_QUESTIONS.length - 1, i + 1))}
          disabled={index === QUIZ_QUESTIONS.length - 1}
          className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-40"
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
  const [order, setOrder] = useState<number[]>(() => FLASHCARDS.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [starred, setStarred] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('eom_flashcard_starred');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const idx = order[pos];
  const card = FLASHCARDS[idx];
  const shuffle = () => {
    const next = FLASHCARDS.map((_, i) => i);
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setOrder(next);
    setPos(0);
    setFlipped(false);
  };
  const toggleStar = () => {
    const next = starred.includes(card.id)
      ? starred.filter((id) => id !== card.id)
      : [...starred, card.id];
    setStarred(next);
    try {
      localStorage.setItem('eom_flashcard_starred', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const go = (nextPos: number) => {
    setFlipped(false);
    setPos(nextPos);
    const sid = MUSCLE_TO_STRUCTURE[FLASHCARDS[order[nextPos]].muscleId];
    if (sid) onSelectMuscleStructure(sid);
  };

  return (
    <div className="z-20 flex h-full w-full flex-col border-slate-200 bg-white text-slate-800 lg:w-96 lg:shrink-0 ltr:lg:border-l rtl:lg:border-r max-lg:border-t">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-2.5">
        <div>
          <h2 className="text-xs font-bold text-slate-900 sm:text-sm">{t(lang, 'flashcardsTitle')}</h2>
          <div className="text-[11px] text-slate-500">
            {lang === 'fa'
              ? `کارت ${pos + 1} از ${FLASHCARDS.length} · هر ۷ عضله خارج چشمی`
              : `Card ${pos + 1} of ${FLASHCARDS.length} · All 7 Extraocular Muscles`}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={shuffle} title={lang === 'fa' ? 'بر زدن کارت‌ها' : 'Shuffle cards'} className="rounded-lg px-2 py-1.5 text-sm text-slate-500 hover:bg-slate-200/70 hover:text-slate-900">🔀</button>
          <button type="button" onClick={toggleStar} title={lang === 'fa' ? 'نشان‌گذاری کارت' : 'Star card'} aria-pressed={starred.includes(card.id)} className="rounded-lg px-2 py-1.5 text-sm text-amber-500 hover:bg-slate-200/70">{starred.includes(card.id) ? '★' : '☆'}</button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
          >
            <ChevronDown className="h-4 w-4 lg:hidden" />
            <X className="hidden h-4 w-4 lg:block" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center overflow-y-auto px-4 py-3">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="flex min-h-[200px] w-full flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-start shadow-xs transition-all hover:border-sky-400 hover:bg-sky-50/30 sm:min-h-[250px]"
        >
          {!flipped ? (
            <>
              <div className="text-[11px] font-semibold text-sky-700">
                {lang === 'fa' ? 'روی کارت · برای مشاهده پاسخ ضربه بزنید' : 'Front · Tap to reveal details'}
              </div>
              <div className="my-auto py-3 text-center">
                <div className="inline-block rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono-tabular text-xs font-bold text-rose-700">
                  {card.muscleId}
                </div>
                <div className="mt-2 text-lg font-bold text-slate-900 sm:text-xl">
                  {lang === 'fa' ? MUSCLES_FA[card.muscleId].name : card.frontTitle}
                </div>
                <div className="mt-1 text-xs italic text-slate-500">
                  {card.frontSubtitle}
                </div>
              </div>
              <div className="text-center text-[11px] text-slate-400">
                {lang === 'fa'
                  ? 'مبدأ، اتصال، عملکرد و عصب‌دهی را مرور کنید'
                  : 'Recall origin, insertion, actions, and cranial nerve supply'}
              </div>
            </>
          ) : (
            <div className="space-y-2 text-xs leading-relaxed">
              <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                <span className="font-bold text-slate-900">
                  {lang === 'fa' ? MUSCLES_FA[card.muscleId].name : card.frontTitle}
                </span>
                <span className="text-[10px] font-semibold text-sky-700">
                  {lang === 'fa' ? 'برگرداندن' : 'Flip back'}
                </span>
              </div>
              <div>
                <span className="font-bold text-sky-700">{t(lang, 'origin')}: </span>
                <span className="text-slate-700">{lang === 'fa' ? MUSCLES_FA[card.muscleId].origin : card.origin}</span>
              </div>
              <div>
                <span className="font-bold text-rose-700">{t(lang, 'insertion')}: </span>
                <span className="text-slate-700">{lang === 'fa' ? MUSCLES_FA[card.muscleId].insertion : card.insertion}</span>
              </div>
              <div>
                <span className="font-bold text-slate-900">{t(lang, 'primaryAction')}: </span>
                <span className="text-slate-700">{lang === 'fa' ? MUSCLES_FA[card.muscleId].primaryAction : card.actions}</span>
              </div>
              <div>
                <span className="font-bold text-emerald-700">{t(lang, 'innervation')}: </span>
                <span className="text-slate-700">{lang === 'fa' ? MUSCLES_FA[card.muscleId].innervation : card.innervation}</span>
              </div>
              <div className="border-t border-slate-200 pt-1.5 font-medium text-amber-800">
                {lang === 'fa' ? MUSCLES_FA[card.muscleId].clinicalTest : card.keyFact}
              </div>
            </div>
          )}
        </button>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/60 px-4 py-2.5">
        <button
          type="button"
          onClick={() => go((pos - 1 + FLASHCARDS.length) % FLASHCARDS.length)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          {lang === 'fa' ? 'قبلی' : 'Prev'}
        </button>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
        >
          {lang === 'fa' ? (flipped ? 'روی کارت' : 'مشاهده پاسخ') : flipped ? 'Show Front' : 'Flip Card'}
        </button>
        <button
          type="button"
          onClick={() => go((pos + 1) % FLASHCARDS.length)}
          className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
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
    <div className="z-20 flex h-full w-full flex-col border-slate-200 bg-white text-slate-800 lg:w-84 lg:shrink-0 ltr:lg:border-l rtl:lg:border-r max-lg:border-t">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-2.5">
        <div>
          <h2 className="text-xs font-bold text-slate-900 sm:text-sm">{t(lang, 'labelingTitle')}</h2>
          <div className="text-[11px] text-slate-500">
            {lang === 'fa'
              ? `امتیاز: ${score} از ${LABELING_TARGETS.length} · تلاش: ${attempts}`
              : `Score: ${score}/${LABELING_TARGETS.length} · Attempts: ${attempts}`}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t(lang, 'close')}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
        >
          <ChevronDown className="h-4 w-4 lg:hidden" />
          <X className="hidden h-4 w-4 lg:block" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 text-xs">
        {finished ? (
          <div className="space-y-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
            <h3 className="text-sm font-bold text-emerald-900">
              {lang === 'fa' ? 'تمرین با موفقیت پایان یافت!' : 'Exercise Complete'}
            </h3>
            <p className="text-slate-700">
              {lang === 'fa'
                ? `امتیاز نهایی: ${score} از ${LABELING_TARGETS.length} (${attempts} کلیک)`
                : `Final Score: ${score} / ${LABELING_TARGETS.length} (${attempts} total clicks)`}
            </p>
            <button
              type="button"
              onClick={onRestart}
              className="rounded-xl bg-sky-600 px-3.5 py-1.5 font-semibold text-white hover:bg-sky-700"
            >
              {lang === 'fa' ? 'شروع مجدد تمرین' : 'Restart Exercise'}
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            <p className="text-slate-600">
              {lang === 'fa'
                ? 'مدل سه‌بعدی بالا را بچرخانید و مستقیماً روی ساختار خواسته‌شده ضربه بزنید:'
                : 'Rotate the 3D Orbit and tap/click the requested anatomical structure directly on the model:'}
            </p>
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3">
              <div className="text-[10px] font-bold text-sky-700">
                {lang === 'fa'
                  ? `هدف ${currentIndex + 1} از ${LABELING_TARGETS.length}`
                  : `Target ${currentIndex + 1} of ${LABELING_TARGETS.length}`}
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
                {lang === 'fa' && targetFa ? targetFa.prompt : target!.prompt}
              </div>
              <p className="mt-1 text-[11px] text-slate-600">
                {lang === 'fa' ? 'راهنمایی: ' : 'Hint: '}
                {lang === 'fa' && targetFa ? targetFa.hint : target!.hint}
              </p>
            </div>

            {lastFeedback && (
              <div
                className={`rounded-xl border p-2.5 text-xs font-medium ${
                  lastFeedback.correct
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-rose-300 bg-rose-50 text-rose-900'
                }`}
              >
                {lastFeedback.message}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onSkip}
                className="flex-1 rounded-lg border border-slate-300 bg-slate-50 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                {lang === 'fa' ? 'رد کردن' : 'Skip Target'}
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ==================== YOUTUBE VIDEO LECTURES ==================== */
interface VideosModuleProps {
  onClose: () => void;
}

export const VideosModule: React.FC<VideosModuleProps> = ({ onClose }) => {
  const { lang } = useLanguage();
  const [playingId, setPlayingId] = useState<string | null>(null);
  return (
    <div className="z-20 flex h-full w-full flex-col border-slate-200 bg-white text-slate-800 lg:w-96 lg:shrink-0 ltr:lg:border-l rtl:lg:border-r max-lg:border-t">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-2.5">
        <div>
          <h2 className="text-sm font-bold text-slate-900 sm:text-base">{t(lang, 'videosTitle')}</h2>
          <div className="text-xs text-slate-500">
            {lang === 'fa'
              ? `${YOUTUBE_VIDEOS.length} ویدیوی آموزشی منتخب`
              : `${YOUTUBE_VIDEOS.length} curated educational videos`}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t(lang, 'close')}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
        >
          <ChevronDown className="h-4 w-4 lg:hidden" />
          <X className="hidden h-4 w-4 lg:block" />
        </button>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {YOUTUBE_VIDEOS.map((v) => (
          <article key={v.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/80">
            {playingId === v.id ? (
              <div className="aspect-video w-full">
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1`}
                  title={lang === 'fa' ? v.titleFa : v.titleEn}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPlayingId(v.id)}
                className="relative block aspect-video w-full"
                aria-label={lang === 'fa' ? `پخش ویدیو: ${v.titleFa}` : `Play video: ${v.titleEn}`}
              >
                <img
                  src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-sky-600/90 text-xl text-white shadow-lg">▶</span>
                </span>
                <span className="absolute bottom-2 start-2 rounded-full bg-slate-900/70 px-2 py-0.5 text-xs font-semibold text-white">
                  {v.author}
                </span>
              </button>
            )}
            <div className="space-y-1.5 p-3">
              <h3 className="text-sm font-bold leading-relaxed text-slate-900">
                {lang === 'fa' ? v.titleFa : v.titleEn}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                {lang === 'fa' ? v.descFa : v.descEn}
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPlayingId(playingId === v.id ? null : v.id)}
                  className="rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  {playingId === v.id
                    ? lang === 'fa' ? 'توقف و بستن' : 'Stop & close'
                    : lang === 'fa' ? 'پخش در همین صفحه' : 'Play inline'}
                </button>
                <a
                  href={`https://www.youtube.com/watch?v=${v.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  YouTube ↗
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

/* ==================== ACADEMIC DOCUMENTATION & REFERENCES MODAL ==================== */
interface ReferencesModalProps {
  onClose: () => void;
}

function renderInlineNodes(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-mono-tabular text-[11px] text-sky-800"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic text-slate-600">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderSimpleMarkdown(md: string): React.ReactNode {
  const lines = md.split('\n');
  return lines.map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    if (trimmed.startsWith('### ')) {
      return (
        <h4 key={i} className="mt-3 text-xs font-bold text-slate-900">
          {renderInlineNodes(trimmed.slice(4))}
        </h4>
      );
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h3 key={i} className="mt-4 border-b border-slate-200 pb-1 text-sm font-bold text-slate-900">
          {renderInlineNodes(trimmed.slice(3))}
        </h3>
      );
    }
    if (trimmed.startsWith('# ')) {
      return (
        <h2 key={i} className="mt-2 text-base font-bold text-slate-900">
          {renderInlineNodes(trimmed.slice(2))}
        </h2>
      );
    }
    if (trimmed.startsWith('- ')) {
      return (
        <div key={i} className="flex gap-2 ps-2 text-xs leading-relaxed text-slate-700">
          <span className="text-sky-600">•</span>
          <span>{renderInlineNodes(trimmed.slice(2))}</span>
        </div>
      );
    }
    return (
      <p key={i} className="text-xs leading-relaxed text-slate-700">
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {t(lang, 'referencesTitle')}
            </h2>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
              {credits.bannerText}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <nav className="no-scrollbar flex w-full shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50/70 p-2 md:w-64 md:flex-col md:overflow-y-auto md:border-b-0 ltr:md:border-r rtl:md:border-l">
            {DOCUMENTATION_LIBRARY.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setDocId(item.id)}
                className={`shrink-0 rounded-xl border px-3 py-2 text-start transition-colors md:w-full ${
                  item.id === docId
                    ? 'border-sky-300 bg-sky-50 font-semibold text-sky-900'
                    : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="text-xs">{item.title}</div>
                <div className="hidden font-mono-tabular text-[10px] text-slate-400 md:block">
                  {item.filename}
                </div>
              </button>
            ))}
          </nav>

          <article className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5" dir="ltr">
            <div className="max-w-3xl">
              <div className="font-mono-tabular text-[11px] font-semibold text-sky-600">
                {doc.filename}
              </div>
              <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">{doc.title}</h2>
              <p className="mt-1 text-xs text-slate-500">{doc.summary}</p>
              <div className="mt-4 space-y-1.5 border-t border-slate-200 pt-3">
                {renderSimpleMarkdown(doc.bodyMarkdown)}
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
