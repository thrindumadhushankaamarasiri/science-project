import React, { useEffect, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  HeartPulse,
  Microscope,
  Sparkles,
  Stethoscope,
  Utensils,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import {
  DIGESTION_JOURNEY_STEPS,
  MEAL_OPTIONS,
} from '../../data/digestionJourneyData';
import { useAppStore } from '../../store/useAppStore';

type InspectorTab = 'process' | 'clinical' | 'check';

export const JourneyPanel: React.FC = () => {
  const journeyStep = useAppStore((s) => s.journeyStep);
  const selectedMeal = useAppStore((s) => s.selectedMeal);
  const language = useAppStore((s) => s.language);
  const setSelectedMeal = useAppStore((s) => s.setSelectedMeal);
  const prevJourneyStep = useAppStore((s) => s.prevJourneyStep);
  const nextJourneyStep = useAppStore((s) => s.nextJourneyStep);
  const stopJourney = useAppStore((s) => s.stopJourney);

  const [activeTab, setActiveTab] = useState<InspectorTab>('process');
  const [speaking, setSpeaking] = useState(false);
  const [answersByStep, setAnswersByStep] = useState<Record<number, number>>({});

  const step = DIGESTION_JOURNEY_STEPS[journeyStep] ?? DIGESTION_JOURNEY_STEPS[0];
  const progressPct = Math.round(((journeyStep + 1) / DIGESTION_JOURNEY_STEPS.length) * 100);

  const solvedCount = Object.entries(answersByStep).filter(([idx, ans]) => {
    const q = DIGESTION_JOURNEY_STEPS[Number(idx)]?.checkQuestion;
    return q && q.correctIndex === ans;
  }).length;

  const selectedAnswer = answersByStep[journeyStep];
  const isAnswered = selectedAnswer !== undefined;
  const isAnswerCorrect = selectedAnswer === step.checkQuestion.correctIndex;

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [journeyStep, language]);

  const toggleReadAloud = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text =
      activeTab === 'clinical'
        ? `${step.realWorldCase.title[language]}. ${step.realWorldCase.scenario[language]}`
        : `${step.title[language]}. ${step.summary[language]}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'si' ? 'si-LK' : language === 'ta' ? 'ta-LK' : 'en-US';
    utterance.rate = 0.96;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const nutrientEntries = (
    ['starch', 'protein', 'lipids'] as const
  ).filter((key) => selectedMeal === 'full' || selectedMeal === key);

  const tabClass = (tab: InspectorTab) =>
    `flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition-all ${
      activeTab === tab
        ? 'bg-white text-[#0066CC] shadow-sm ring-1 ring-slate-200'
        : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <aside className="clinical-panel flex h-full w-full flex-col overflow-hidden rounded-2xl">
      {/* Header Progress */}
      <div className="border-b border-slate-200 bg-gradient-to-r from-[#EBF4FF] via-white to-emerald-50/50 px-5 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0066CC]">
            <Utensils className="h-3.5 w-3.5" />
            <span>Clinical Digestion Lab</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleReadAloud}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                speaking
                  ? 'bg-rose-100 text-rose-700'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-[#0066CC] hover:text-[#0066CC]'
              }`}
              title="Listen to narration"
            >
              {speaking ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
              {speaking ? 'Stop' : 'Listen'}
            </button>
            <button
              type="button"
              onClick={stopJourney}
              className="rounded-lg border border-slate-200 bg-white p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              title="Exit Food Journey"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-600">
          <span>{step.stepBadge[language]}</span>
          <span className="font-mono text-[#0066CC]">
            {step.phRange} • {step.transitTime[language]}
          </span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0066CC] to-emerald-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* 3-Tab Professional Inspector Switcher */}
        <div className="mt-3 flex gap-1 rounded-xl bg-slate-100 p-1">
          <button type="button" onClick={() => setActiveTab('process')} className={tabClass('process')}>
            <FlaskConical className="h-3.5 w-3.5" />
            Process
          </button>
          <button type="button" onClick={() => setActiveTab('clinical')} className={tabClass('clinical')}>
            <Stethoscope className="h-3.5 w-3.5" />
            Real-World
          </button>
          <button type="button" onClick={() => setActiveTab('check')} className={tabClass('check')}>
            <BookOpenCheck className="h-3.5 w-3.5" />
            Check ({solvedCount}/7)
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {/* Stage Title + Food Form */}
        <div>
          <h2 className="text-lg font-extrabold leading-snug text-[#0A2540]">
            {step.title[language]}
          </h2>
          <div className="mt-1.5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-[#0A2540]">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: step.foodColor }}
            />
            {step.foodForm[language]}
          </div>
        </div>

        {/* TAB 1: PROCESS, EQUATIONS & MEAL NUTRIENT TRACKER */}
        {activeTab === 'process' && (
          <>
            {/* Key Reaction Equation Box */}
            {step.chemicalEquation && (
              <div className="rounded-xl border border-[#0066CC]/25 bg-[#EBF4FF] px-3.5 py-2.5 font-mono text-[11px] font-bold leading-relaxed text-[#0052A3]">
                {step.chemicalEquation}
              </div>
            )}

            {/* Summary */}
            <p className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-slate-700">
              {step.summary[language]}
            </p>

            {/* Meal Nutrient Selector */}
            <div>
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Track Nutrient in Your Meal
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {MEAL_OPTIONS.map((m) => {
                  const active = selectedMeal === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMeal(m.id)}
                      className={`flex flex-col items-center rounded-xl border px-1.5 py-1.5 text-center transition ${
                        active
                          ? 'border-[#0066CC] bg-[#EBF4FF] text-[#0066CC] shadow-sm'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-sm">{m.emoji}</span>
                      <span className="mt-0.5 text-[10px] font-bold leading-tight">
                        {m.label[language]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Nutrient Breakdown */}
            <section>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>What Happens Right Now</span>
              </div>
              <div className="space-y-2">
                {nutrientEntries.map((key) => {
                  const info = step.nutrients[key];
                  return (
                    <div
                      key={key}
                      className={`rounded-xl border p-3 text-xs transition ${
                        info.active
                          ? 'border-emerald-200 bg-emerald-50/75'
                          : 'border-slate-200/80 bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-bold ${
                            info.active ? 'text-emerald-800' : 'text-slate-600'
                          }`}
                        >
                          {info.label[language]}
                        </span>
                        {info.active && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                            <CheckCircle2 className="h-2.5 w-2.5" /> Active
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-1 leading-relaxed ${
                          info.active ? 'font-semibold text-[#0A2540]' : 'text-slate-500'
                        }`}
                      >
                        {info.action[language]}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Mechanism bullets */}
            <section>
              <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Physiological Mechanism
              </h3>
              <ul className="space-y-1.5">
                {step.processDetails[language].map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 rounded-lg border border-slate-100 bg-white px-3 py-2 text-xs leading-relaxed text-slate-700"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0066CC]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}

        {/* TAB 2: REAL-WORLD CLINICAL CASE & O/L SCHOOL LAB FOOD TEST */}
        {activeTab === 'clinical' && (
          <div className="space-y-4">
            {/* Real-World Clinical / Everyday Application Card */}
            <section className="rounded-2xl border border-rose-200/80 bg-gradient-to-b from-rose-50/70 to-white p-4">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-700">
                <HeartPulse className="h-3 w-3" />
                {step.realWorldCase.tag[language]}
              </div>
              <h3 className="mt-2 text-sm font-extrabold text-[#0A2540]">
                {step.realWorldCase.title[language]}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                {step.realWorldCase.scenario[language]}
              </p>
              <div className="mt-3 rounded-xl border border-[#0066CC]/20 bg-[#EBF4FF] px-3 py-2 text-xs font-semibold text-[#0052A3]">
                {step.realWorldCase.takeaway[language]}
              </div>
            </section>

            {/* School Lab Practical Connection */}
            <section className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                <Microscope className="h-4 w-4" />
                <span>O/L School Lab Practical Link</span>
              </div>
              <div className="mt-2.5 space-y-2 text-xs">
                <div className="flex justify-between gap-2 border-b border-indigo-100 pb-1.5">
                  <span className="font-semibold text-slate-500">Test:</span>
                  <span className="text-right font-bold text-[#0A2540]">
                    {step.labTest.nutrient[language]}
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-b border-indigo-100 pb-1.5">
                  <span className="font-semibold text-slate-500">Reagent:</span>
                  <span className="text-right font-bold text-indigo-800">
                    {step.labTest.reagent[language]}
                  </span>
                </div>
                <div className="pt-0.5">
                  <span className="font-semibold text-slate-500">Observation:</span>
                  <p className="mt-1 rounded-lg bg-white px-3 py-2 font-semibold text-slate-800 ring-1 ring-indigo-100">
                    {step.labTest.positiveResult[language]}
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: INTERACTIVE CLINICAL & O/L CHECKPOINT QUESTION */}
        {activeTab === 'check' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#0066CC]">
                Stage {journeyStep + 1} Concept Check • Real-World Application
              </div>
              <p className="mt-2 text-sm font-extrabold leading-snug text-[#0A2540]">
                {step.checkQuestion.question[language]}
              </p>

              <div className="mt-3.5 space-y-2">
                {step.checkQuestion.options[language].map((opt, idx) => {
                  const chosen = selectedAnswer === idx;
                  const isCorrectOpt = idx === step.checkQuestion.correctIndex;

                  let style =
                    'border-slate-200 bg-white text-slate-700 hover:border-[#0066CC] hover:bg-[#F8FBFF]';
                  if (isAnswered) {
                    if (isCorrectOpt) {
                      style = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-bold';
                    } else if (chosen) {
                      style = 'border-rose-400 bg-rose-50 text-rose-800';
                    } else {
                      style = 'border-slate-200 bg-slate-50/60 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setAnswersByStep((prev) => ({ ...prev, [journeyStep]: idx }))
                      }
                      className={`flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-relaxed transition ${style}`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`mt-3.5 flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed ${
                    isAnswerCorrect
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-rose-200 bg-rose-50 text-rose-900'
                  }`}
                >
                  {isAnswerCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                  )}
                  <span>{step.checkQuestion.explanation[language]}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Step Navigation */}
      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5">
        <button
          type="button"
          onClick={prevJourneyStep}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-white hover:text-[#0A2540]"
        >
          <ChevronLeft className="h-4 w-4" /> Prev Stage
        </button>
        <button
          type="button"
          onClick={nextJourneyStep}
          className="inline-flex items-center gap-1 rounded-lg bg-[#0066CC] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0052A3]"
        >
          Next Stage <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
};

export default JourneyPanel;
