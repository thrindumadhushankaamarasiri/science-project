import React, { Suspense } from 'react';
import { Play, User, Utensils } from 'lucide-react';
import DigestiveModel from '../components/3d/DigestiveModel';
import FoodJourney3D from '../components/3d/FoodJourney3D';
import SceneCanvas from '../components/3d/SceneCanvas';
import SystemMuscleLayer from '../components/3d/SystemMuscleLayer';
import ControlDock from '../components/ui/ControlDock';
import DiagramModal from '../components/ui/DiagramModal';
import InfoPanel from '../components/ui/InfoPanel';
import JourneyPanel from '../components/ui/JourneyPanel';
import JourneyPlayer from '../components/ui/JourneyPlayer';
import JourneyTelemetryHUD from '../components/ui/JourneyTelemetryHUD';
import { SYSTEMS_META } from '../data/digestiveData';
import {
  useAppStore,
  type BodySystemId,
  type MuscleLayerMode,
} from '../store/useAppStore';

export const ViewerPage: React.FC = () => {
  const activeSystem = useAppStore((s) => s.activeSystem);
  const journeyActive = useAppStore((s) => s.journeyActive);
  const muscleMode = useAppStore((s) => s.muscleMode);
  const muscleOpacity = useAppStore((s) => s.muscleOpacity);
  const language = useAppStore((s) => s.language);

  const setActiveSystem = useAppStore((s) => s.setActiveSystem);
  const selectOrgan = useAppStore((s) => s.selectOrgan);
  const startJourney = useAppStore((s) => s.startJourney);
  const stopJourney = useAppStore((s) => s.stopJourney);
  const setMuscleMode = useAppStore((s) => s.setMuscleMode);
  const setMuscleOpacity = useAppStore((s) => s.setMuscleOpacity);

  return (
    <div className="relative flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-[#F4F6F9] lg:flex-row">
      {/* Main 3D Clinical Studio Viewport */}
      <div className="relative h-[56vh] flex-1 lg:h-full">
        {/* Top-Left System Switcher + "Food Journey" Action Button */}
        <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-2">
          {(['digestive', 'respiratory'] as BodySystemId[]).map((sysId) => {
            const active = activeSystem === sysId && !journeyActive;
            return (
              <button
                key={sysId}
                type="button"
                onClick={() => setActiveSystem(sysId)}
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

          {/* Interactive Action: Step-by-Step Clinical Digestion Simulator */}
          <button
            type="button"
            onClick={() => (journeyActive ? stopJourney() : startJourney())}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold shadow-sm transition-all ${
              journeyActive
                ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                : 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-600 hover:text-white'
            }`}
          >
            {journeyActive ? (
              <>
                <Utensils className="h-3.5 w-3.5" />
                Food Journey Active
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                Food Journey (Step-by-Step)
              </>
            )}
          </button>
        </div>

        {/* Top-Right Human Muscular Body Layer Selector (Off | Cutaway | Full + Opacity Slider) */}
        {!journeyActive && (
          <div className="absolute right-4 top-4 z-20">
            <div className="clinical-dock flex flex-col gap-1.5 rounded-xl p-2">
              <div className="flex items-center gap-1">
                <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-rose-700">
                  <User className="h-3 w-3" /> Muscles
                </span>
                {(
                  [
                    { id: 'off', label: 'Off' },
                    { id: 'cutaway', label: 'Cutaway' },
                    { id: 'full', label: 'Full' },
                  ] as { id: MuscleLayerMode; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMuscleMode(opt.id)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                      muscleMode === opt.id
                        ? opt.id === 'off'
                          ? 'bg-slate-800 text-white'
                          : 'bg-rose-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {muscleMode !== 'off' && (
                <div className="flex items-center gap-2 border-t border-slate-100 pt-1.5">
                  <span className="text-[10px] font-bold text-slate-500">Opacity</span>
                  <input
                    type="range"
                    min={0.15}
                    max={1}
                    step={0.05}
                    value={muscleOpacity}
                    onChange={(e) => setMuscleOpacity(parseFloat(e.target.value))}
                    className="studio-slider w-24"
                    aria-label="Muscular layer opacity"
                  />
                  <span className="w-7 text-right font-mono text-[10px] font-bold text-rose-700">
                    {Math.round(muscleOpacity * 100)}%
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Top-Right Live Physiological Telemetry HUD (when Food Journey is active) */}
        <JourneyTelemetryHUD />

        {/* 3D Scene */}
        <SceneCanvas
          onBackgroundClick={() => {
            if (!journeyActive) selectOrgan(null);
          }}
          showViewOverlay={!journeyActive}
        >
          <DigestiveModel system={activeSystem} />
          <Suspense fallback={null}>
            <SystemMuscleLayer system={activeSystem} />
          </Suspense>
          <FoodJourney3D />
        </SceneCanvas>

        {/* Bottom Floating Control Dock OR Journey Timeline Player */}
        <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-20 flex justify-center px-3">
          <div className="pointer-events-auto">
            {journeyActive ? <JourneyPlayer /> : <ControlDock />}
          </div>
        </div>
      </div>

      {/* Right-Hand Crisp White Inspector OR Clinical Food Journey Panel */}
      <div className="h-[44vh] w-full shrink-0 border-t border-slate-200 bg-[#F4F6F9] p-3 lg:h-full lg:w-[420px] lg:border-l lg:border-t-0 lg:p-4">
        {journeyActive ? <JourneyPanel /> : <InfoPanel />}
      </div>

      {/* 2D Exam Diagram Modal */}
      <DiagramModal />
    </div>
  );
};

export default ViewerPage;
