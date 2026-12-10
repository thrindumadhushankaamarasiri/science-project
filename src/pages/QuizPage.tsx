import React, { useMemo, useState } from 'react';
import DigestiveModel, { type QuizFeedback } from '../components/3d/DigestiveModel';
import SceneCanvas from '../components/3d/SceneCanvas';
import ControlDock from '../components/ui/ControlDock';
import QuizPanel from '../components/ui/QuizPanel';
import { SYSTEMS_META } from '../data/digestiveData';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useAppStore, type BodySystemId } from '../store/useAppStore';

export const QuizPage: React.FC = () => {
  const activeSystem = useAppStore((s) => s.activeSystem);
  const language = useAppStore((s) => s.language);
  const setActiveSystem = useAppStore((s) => s.setActiveSystem);

  const questions = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => q.system === activeSystem),
    [activeSystem]
  );

  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<QuizFeedback | null>(null);
  const [completed, setCompleted] = useState(false);

  const currentQuestion = questions[questionIndex];

  const resetQuizState = () => {
    setQuestionIndex(0);
    setScore(0);
    setStreak(0);
    setHadWrongAttempt(false);
    setShowHint(false);
    setFeedback(null);
    setCompleted(false);
  };

  const handleSwitchSystem = (sys: BodySystemId) => {
    setActiveSystem(sys);
    resetQuizState();
  };

  const handleOrganClick = (organId: string) => {
    if (completed || !currentQuestion || feedback?.status === 'correct') return;

    if (organId === currentQuestion.targetOrganId) {
      setFeedback({ organId, status: 'correct' });
      if (!hadWrongAttempt) {
        setScore((s) => s + 1);
        setStreak((st) => st + 1);
      } else {
        setStreak(1);
      }
    } else {
      setHadWrongAttempt(true);
      setStreak(0);
      setFeedback({ organId, status: 'wrong' });
    }
  };

  const handleNext = () => {
    if (questionIndex + 1 >= questions.length) {
      setCompleted(true);
      setFeedback(null);
      return;
    }
    setQuestionIndex((i) => i + 1);
    setHadWrongAttempt(false);
    setShowHint(false);
    setFeedback(null);
  };

  return (
    <div className="relative flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-[#F4F6F9] lg:flex-row">
      {/* 3D Quiz Stage */}
      <div className="relative h-[55vh] flex-1 lg:h-full">
        {/* Top-Left Quiz System Selector */}
        <div className="absolute left-4 top-4 z-20 flex flex-wrap gap-2">
          {(['digestive', 'respiratory', 'urinary'] as BodySystemId[]).map((sysId) => {
            const active = activeSystem === sysId;
            return (
              <button
                key={sysId}
                type="button"
                onClick={() => handleSwitchSystem(sysId)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold shadow-sm transition-all ${
                  active
                    ? 'bg-[#0066CC] text-white shadow-[#0066CC]/30'
                    : 'border border-slate-200 bg-white/95 text-slate-700 hover:border-[#0066CC]/50 hover:text-[#0066CC]'
                }`}
              >
                {SYSTEMS_META[sysId].name[language]}
              </button>
            );
          })}
        </div>

        <SceneCanvas showViewOverlay={false}>
          <DigestiveModel
            system={activeSystem}
            quizMode
            quizFeedback={feedback}
            onOrganSelect={handleOrganClick}
          />
        </SceneCanvas>

        {/* Compact Explode & X-Ray Helper Dock */}
        <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-20 flex justify-center px-3">
          <div className="pointer-events-auto">
            <ControlDock compact />
          </div>
        </div>
      </div>

      {/* Right-Hand Quiz HUD */}
      <div className="flex h-[45vh] w-full shrink-0 items-start overflow-y-auto border-t border-slate-200 bg-[#F4F6F9] p-3 lg:h-full lg:w-[410px] lg:items-center lg:border-l lg:border-t-0 lg:p-4">
        <QuizPanel
          question={currentQuestion}
          questionIndex={questionIndex}
          totalQuestions={questions.length}
          score={score}
          streak={streak}
          showHint={showHint}
          feedback={feedback}
          completed={completed}
          onToggleHint={() => setShowHint((h) => !h)}
          onNext={handleNext}
          onRestart={resetQuizState}
        />
      </div>
    </div>
  );
};

export default QuizPage;
