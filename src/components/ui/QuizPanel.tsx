import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { QuizQuestion } from '../../data/quizData';
import type { QuizFeedback } from '../3d/DigestiveModel';
import { useAppStore } from '../../store/useAppStore';

interface QuizPanelProps {
  question: QuizQuestion | undefined;
  questionIndex: number;
  totalQuestions: number;
  score: number;
  streak: number;
  showHint: boolean;
  feedback: QuizFeedback | null;
  completed: boolean;
  onToggleHint: () => void;
  onNext: () => void;
  onRestart: () => void;
}

export const QuizPanel: React.FC<QuizPanelProps> = ({
  question,
  questionIndex,
  totalQuestions,
  score,
  streak,
  showHint,
  feedback,
  completed,
  onToggleHint,
  onNext,
  onRestart,
}) => {
  const language = useAppStore((s) => s.language);

  if (completed) {
    const pct = Math.round((score / totalQuestions) * 100);
    return (
      <div className="clinical-panel w-full rounded-2xl p-6 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EBF4FF] text-[#0066CC] shadow-sm ring-1 ring-[#0066CC]/20">
          <Award className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-extrabold text-[#0A2540]">Quiz Complete!</h2>
        <p className="mt-1 text-sm text-slate-600">
          You scored <span className="font-extrabold text-[#0066CC]">{score}</span> out of{' '}
          <span className="font-bold text-[#0A2540]">{totalQuestions}</span> ({pct}%)
        </p>

        <div className="my-4 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0066CC] to-emerald-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0066CC] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0052A3]"
        >
          <RotateCcw className="h-4 w-4" />
          Try Quiz Again
        </button>
      </div>
    );
  }

  if (!question) return null;

  const isCorrect = feedback?.status === 'correct';
  const isWrong = feedback?.status === 'wrong';

  return (
    <div className="clinical-panel flex w-full flex-col gap-4 rounded-2xl p-5">
      {/* Header stats */}
      <div className="flex items-center justify-between text-xs">
        <span className="rounded-full bg-[#EBF4FF] px-3 py-1 font-bold text-[#0066CC]">
          Question {questionIndex + 1} / {totalQuestions}
        </span>
        <div className="flex items-center gap-3 font-semibold text-slate-600">
          <span>
            Score: <strong className="text-emerald-600">{score}</strong>
          </span>
          {streak > 1 && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">
              {streak}x Streak
            </span>
          )}
        </div>
      </div>

      {/* Question Prompt */}
      <div>
        <p className="text-base font-extrabold leading-snug text-[#0A2540]">
          {question.prompt[language]}
        </p>
        <p className="mt-1.5 text-xs text-slate-500">
          Click directly on the matching organ in the 3D model.
        </p>
      </div>

      {/* Hint toggle */}
      {!isCorrect && (
        <div>
          <button
            type="button"
            onClick={onToggleHint}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {showHint ? 'Hide Hint' : 'Need a Hint?'}
          </button>
          {showHint && (
            <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
              {question.hint[language]}
            </p>
          )}
        </div>
      )}

      {/* Feedback Banner */}
      {isWrong && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
          <span>Not quite that organ — rotate or use the Explode slider and try clicking again!</span>
        </div>
      )}

      {isCorrect && (
        <div className="space-y-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium leading-relaxed text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{question.explanation[language]}</span>
          </div>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0066CC] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0052A3]"
          >
            {questionIndex + 1 === totalQuestions ? 'View Results' : 'Next Question'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizPanel;
