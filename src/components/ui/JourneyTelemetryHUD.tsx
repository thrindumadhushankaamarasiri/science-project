import React from 'react';
import { Activity, Clock, Gauge } from 'lucide-react';
import { DIGESTION_JOURNEY_STEPS } from '../../data/digestionJourneyData';
import { useAppStore } from '../../store/useAppStore';

export const JourneyTelemetryHUD: React.FC = () => {
  const journeyActive = useAppStore((s) => s.journeyActive);
  const journeyStep = useAppStore((s) => s.journeyStep);
  const language = useAppStore((s) => s.language);

  if (!journeyActive) return null;

  const step = DIGESTION_JOURNEY_STEPS[journeyStep] ?? DIGESTION_JOURNEY_STEPS[0];

  // Position pH needle across 1–14 scale
  const phPercent = Math.max(4, Math.min(96, ((step.phValue - 1) / 13) * 100));

  const mediumBadge =
    step.phMedium === 'acidic'
      ? 'bg-rose-100 text-rose-700 ring-rose-200'
      : step.phMedium === 'alkaline'
        ? 'bg-indigo-100 text-indigo-700 ring-indigo-200'
        : 'bg-emerald-100 text-emerald-700 ring-emerald-200';

  const mediumLabel =
    step.phMedium === 'acidic'
      ? 'Acidic'
      : step.phMedium === 'alkaline'
        ? 'Alkaline'
        : 'Neutral';

  return (
    <div className="pointer-events-none absolute right-4 top-4 z-20 hidden w-64 flex-col gap-2 md:flex">
      <div className="clinical-panel pointer-events-auto rounded-xl p-3">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <span className="inline-flex items-center gap-1 text-[#0066CC]">
            <Activity className="h-3 w-3" /> Live Physiology
          </span>
          <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ring-1 ${mediumBadge}`}>
            {mediumLabel}
          </span>
        </div>

        {/* Animated pH 1-14 Bar */}
        <div className="mt-2">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-semibold text-slate-500">Environment pH</span>
            <span className="font-mono text-xs font-extrabold text-[#0A2540]">{step.phRange}</span>
          </div>
          <div className="relative mt-1.5 h-2 w-full rounded-full bg-gradient-to-r from-rose-500 via-emerald-400 to-indigo-600">
            <div
              className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#0A2540] shadow-md transition-all duration-500"
              style={{ left: `${phPercent}%` }}
            />
          </div>
          <div className="mt-0.5 flex justify-between text-[9px] font-semibold text-slate-400">
            <span>1 Acid</span>
            <span>7 Neutral</span>
            <span>14 Base</span>
          </div>
        </div>

        {/* Transit Time & Digestion Breakdown % */}
        <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-2.5">
          <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
            <div className="flex items-center gap-1 text-[9px] font-bold uppercase text-slate-400">
              <Clock className="h-2.5 w-2.5" /> Transit
            </div>
            <div className="mt-0.5 text-xs font-extrabold text-[#0A2540]">
              {step.transitTime[language]}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
            <div className="flex items-center gap-1 text-[9px] font-bold uppercase text-slate-400">
              <Gauge className="h-2.5 w-2.5" /> Progress
            </div>
            <div className="mt-0.5 text-xs font-extrabold text-[#0066CC]">
              {step.digestionProgress}% Complete
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JourneyTelemetryHUD;
