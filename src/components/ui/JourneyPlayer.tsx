import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FastForward,
  Pause,
  Play,
  Repeat,
  X,
} from 'lucide-react';
import { DIGESTION_JOURNEY_STEPS } from '../../data/digestionJourneyData';
import { useAppStore } from '../../store/useAppStore';

export const JourneyPlayer: React.FC = () => {
  const journeyStep = useAppStore((s) => s.journeyStep);
  const journeyPlaying = useAppStore((s) => s.journeyPlaying);
  const journeySpeed = useAppStore((s) => s.journeySpeed);
  const journeyAutoAdvance = useAppStore((s) => s.journeyAutoAdvance);
  const language = useAppStore((s) => s.language);

  const toggleJourneyPlaying = useAppStore((s) => s.toggleJourneyPlaying);
  const cycleJourneySpeed = useAppStore((s) => s.cycleJourneySpeed);
  const toggleJourneyAutoAdvance = useAppStore((s) => s.toggleJourneyAutoAdvance);
  const setJourneyStep = useAppStore((s) => s.setJourneyStep);
  const prevJourneyStep = useAppStore((s) => s.prevJourneyStep);
  const nextJourneyStep = useAppStore((s) => s.nextJourneyStep);
  const stopJourney = useAppStore((s) => s.stopJourney);

  return (
    <div className="clinical-dock flex flex-wrap items-center justify-center gap-1.5 rounded-2xl px-3 py-2 sm:rounded-full">
      {/* Play / Pause Button */}
      <button
        type="button"
        onClick={toggleJourneyPlaying}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#0066CC] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm shadow-[#0066CC]/30 transition hover:bg-[#0052A3]"
      >
        {journeyPlaying ? (
          <>
            <Pause className="h-3.5 w-3.5" /> Pause
          </>
        ) : (
          <>
            <Play className="h-3.5 w-3.5" /> Play
          </>
        )}
      </button>

      {/* Speed Selector (0.5x / 1x / 1.5x) */}
      <button
        type="button"
        onClick={cycleJourneySpeed}
        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] font-bold text-slate-700 transition hover:border-[#0066CC] hover:text-[#0066CC]"
        title="Change simulation speed (0.5x / 1x / 1.5x)"
      >
        <FastForward className="h-3 w-3" />
        {journeySpeed}x
      </button>

      {/* Auto-Next vs Loop Current Stage (Classroom Teacher Control) */}
      <button
        type="button"
        onClick={toggleJourneyAutoAdvance}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${
          journeyAutoAdvance
            ? 'bg-[#EBF4FF] text-[#0066CC]'
            : 'border border-slate-200 bg-white text-slate-600 hover:text-slate-900'
        }`}
        title={
          journeyAutoAdvance
            ? 'Auto-advancing through all 7 stages (click to loop current stage)'
            : 'Looping current stage (click to auto-advance)'
        }
      >
        <Repeat className="h-3 w-3" />
        <span className="hidden md:inline">{journeyAutoAdvance ? 'Auto' : 'Loop'}</span>
      </button>

      <div className="mx-0.5 hidden h-5 w-px bg-slate-200 sm:block" />

      {/* Step Back */}
      <button
        type="button"
        onClick={prevJourneyStep}
        className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-[#0066CC] hover:text-[#0066CC]"
        title="Previous digestion stage"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {/* 7 Clickable Organ Stage Pills */}
      <div className="flex items-center gap-1">
        {DIGESTION_JOURNEY_STEPS.map((step, idx) => {
          const isCurrent = idx === journeyStep;
          const isDone = idx < journeyStep;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setJourneyStep(idx)}
              title={`${idx + 1}. ${step.title[language]}`}
              className={`flex h-7 items-center justify-center rounded-full text-[11px] font-bold transition-all ${
                isCurrent
                  ? 'bg-[#0066CC] px-3 text-white shadow-sm'
                  : isDone
                    ? 'w-7 bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                    : 'w-7 bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isCurrent ? `${idx + 1}. ${step.title.en.split(' ')[0]}` : idx + 1}
            </button>
          );
        })}
      </div>

      {/* Step Forward */}
      <button
        type="button"
        onClick={nextJourneyStep}
        className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-[#0066CC] hover:text-[#0066CC]"
        title="Next digestion stage"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      {/* Exit Journey */}
      <button
        type="button"
        onClick={stopJourney}
        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
        title="Exit Food Journey (Esc)"
      >
        <X className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Exit</span>
      </button>
    </div>
  );
};

export default JourneyPlayer;
