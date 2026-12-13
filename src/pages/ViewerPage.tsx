import React, { Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  Droplets,
  Eye,
  FileImage,
  FlaskConical,
  Layers,
  Menu,
  Microscope,
  MoveHorizontal,
  Palette,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Tag,
  User,
  Utensils,
  Waves,
  Wind,
  X,
  ZoomIn,
} from 'lucide-react';
import { ALVEOLI_LESSON_TITLE } from '../data/alveoliData';
import { BELL_JAR_SECTION_TITLE } from '../data/bellJarData';
import { KIDNEY_LESSON_TITLE } from '../data/kidneyData';
import { PERISTALSIS_SECTION_TITLE } from '../data/peristalsisData';
import { VILLUS_SECTION_TITLE } from '../data/villusData';
import DigestiveModel from '../components/3d/DigestiveModel';
import FoodJourney3D from '../components/3d/FoodJourney3D';
import SceneCanvas from '../components/3d/SceneCanvas';
import SystemMuscleLayer from '../components/3d/SystemMuscleLayer';
import DiagramModal from '../components/ui/DiagramModal';
import InfoPanel from '../components/ui/InfoPanel';
import JourneyPanel from '../components/ui/JourneyPanel';
import JourneyPlayer from '../components/ui/JourneyPlayer';
import JourneyTelemetryHUD from '../components/ui/JourneyTelemetryHUD';
import { ALL_ORGANS_BY_SYSTEM, SYSTEMS_META } from '../data/digestiveData';
import {
  useAppStore,
  type BodySystemId,
  type MuscleLayerMode,
} from '../store/useAppStore';

type OpenMenu = 'anatomy' | 'tools' | null;

export const ViewerPage: React.FC = () => {
  const navigate = useNavigate();
  const activeSystem = useAppStore((s) => s.activeSystem);
  const selectedOrgan = useAppStore((s) => s.selectedOrgan);
  const journeyActive = useAppStore((s) => s.journeyActive);
  const muscleMode = useAppStore((s) => s.muscleMode);
  const muscleOpacity = useAppStore((s) => s.muscleOpacity);
  const explodeAmount = useAppStore((s) => s.explodeAmount);
  const separateSelected = useAppStore((s) => s.separateSelected);
  const xrayMode = useAppStore((s) => s.xrayMode);
  const showLabels = useAppStore((s) => s.showLabels);
  const canvasBg = useAppStore((s) => s.canvasBg);
  const language = useAppStore((s) => s.language);
  const exploredOrgans = useAppStore((s) => s.exploredOrgans[activeSystem] ?? []);

  const setActiveSystem = useAppStore((s) => s.setActiveSystem);
  const selectOrgan = useAppStore((s) => s.selectOrgan);
  const zoomToOrgan = useAppStore((s) => s.zoomToOrgan);
  const startJourney = useAppStore((s) => s.startJourney);
  const stopJourney = useAppStore((s) => s.stopJourney);
  const setMuscleMode = useAppStore((s) => s.setMuscleMode);
  const setMuscleOpacity = useAppStore((s) => s.setMuscleOpacity);
  const setExplodeAmount = useAppStore((s) => s.setExplodeAmount);
  const toggleSeparateSelected = useAppStore((s) => s.toggleSeparateSelected);
  const toggleXrayMode = useAppStore((s) => s.toggleXrayMode);
  const toggleShowLabels = useAppStore((s) => s.toggleShowLabels);
  const cycleCanvasBg = useAppStore((s) => s.cycleCanvasBg);
  const setShowDiagram = useAppStore((s) => s.setShowDiagram);
  const triggerCameraReset = useAppStore((s) => s.triggerCameraReset);

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);

  const organs = ALL_ORGANS_BY_SYSTEM[activeSystem];
  const progressPct = Math.round((exploredOrgans.length / organs.length) * 100);
  const hasActiveTools =
    muscleMode !== 'off' || explodeAmount > 0 || xrayMode || showLabels;

  const toggleMenu = (target: Exclude<OpenMenu, null>) => {
    setOpenMenu((prev) => (prev === target ? null : target));
  };

  const railBtn = (active: boolean) =>
    `relative flex h-10 w-10 items-center justify-center rounded-xl transition-all ${active
      ? 'bg-[#0066CC] text-white shadow-sm shadow-[#0066CC]/30'
      : 'text-slate-600 hover:bg-slate-100 hover:text-[#0066CC]'
    }`;

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden bg-[#F4F6F9]">
      {/* 100% Full-Screen 3D Clinical Studio Canvas */}
      <SceneCanvas
        onBackgroundClick={() => {
          setOpenMenu(null);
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

      {/* Subtle Minimal Top-Center System Pill (never crowds the 3D model) */}
      {!journeyActive && (
        <div className="pointer-events-none absolute left-1/2 top-4 z-10 hidden -translate-x-1/2 sm:block">
          <div className="clinical-dock flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-[#0A2540]">
            <span>{SYSTEMS_META[activeSystem].name[language]}</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span className="font-medium text-slate-500">
              {language === 'si'
                ? 'පරීක්ෂා කිරීමට + ක්ලික් කරන්න'
                : language === 'ta'
                  ? 'ஆராய + கிளிக் செய்க'
                  : 'Click any + to inspect'}
            </span>
          </div>
        </div>
      )}

      {/* Slim Left Studio Icon Rail (holds all menus & tools neatly out of the way) */}
      <div className="absolute left-4 top-4 z-30 flex items-start gap-2.5">
        <div className="clinical-dock flex flex-col items-center gap-1 rounded-2xl p-1.5">
          {/* 1. Systems & Anatomy Tree Menu */}
          <button
            type="button"
            onClick={() => toggleMenu('anatomy')}
            className={railBtn(openMenu === 'anatomy')}
            title="Systems & Organ List"
            aria-label="Systems and Organ List"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* 2. View Tools & Muscular Layers Menu */}
          <button
            type="button"
            onClick={() => toggleMenu('tools')}
            className={railBtn(openMenu === 'tools')}
            title="Muscles, Explode, X-Ray & Labels"
            aria-label="View Layers and Tools"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {hasActiveTools && openMenu !== 'tools' && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          <div className="my-0.5 h-px w-6 bg-slate-200" />

          {/* 3. Food Journey Simulation */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              if (journeyActive) stopJourney();
              else startJourney();
            }}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all ${journeyActive
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-emerald-700 hover:bg-emerald-50'
              }`}
            title={journeyActive ? 'Stop Food Journey' : 'Start Step-by-Step Food Journey'}
            aria-label="Food Journey Simulation"
          >
            {journeyActive ? (
              <Utensils className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 fill-current" />
            )}
          </button>

          {/* 4. 2D Exam Diagram */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setShowDiagram(true);
            }}
            className={railBtn(false)}
            title="2D O/L Exam Reference Diagram"
            aria-label="2D Diagram"
          >
            <FileImage className="h-4 w-4 text-amber-600" />
          </button>

          {/* 5. Reset View */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              triggerCameraReset();
            }}
            className={railBtn(false)}
            title="Reset Camera & Layers"
            aria-label="Reset View"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* POPOVER 1: Systems Switcher & Anatomy Organ List */}
        {openMenu === 'anatomy' && (
          <div className="clinical-panel flex max-h-[calc(100vh-7rem)] w-72 flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
                Systems &amp; Parts
              </span>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-3.5">
              {/* Body System Switcher */}
              <div className="space-y-1.5">
                <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Select Body System
                </div>
                {(['digestive', 'respiratory', 'urinary'] as BodySystemId[]).map((sysId) => {
                  const active = activeSystem === sysId;
                  return (
                    <button
                      key={sysId}
                      type="button"
                      onClick={() => {
                        setActiveSystem(sysId);
                        setOpenMenu(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition ${active
                        ? 'bg-[#0066CC] text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-[#0066CC]/50 hover:text-[#0066CC]'
                        }`}
                    >
                      <span>{SYSTEMS_META[sysId].name[language]}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Jump to Standalone 3D Mechanism Labs */}
              <div className="space-y-1.5 border-t border-slate-100 pt-3">
                <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Mechanism 3D Labs
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/swallowing');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2 text-left text-xs font-bold text-amber-900 transition hover:border-amber-400 hover:bg-amber-100/70"
                >
                  <Activity className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span className="truncate">
                    {language === 'si'
                      ? 'අපිජිහ්විකාව 6.3'
                      : language === 'ta'
                        ? 'மூச்சுக்குழல் மூடி 6.3'
                        : 'Epiglottis & Swallowing (6.3)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/peristalsis');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/60 px-3 py-2 text-left text-xs font-bold text-rose-900 transition hover:border-rose-400 hover:bg-rose-100/70"
                >
                  <Waves className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                  <span className="truncate">{PERISTALSIS_SECTION_TITLE[language]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/villus');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-left text-xs font-bold text-emerald-900 transition hover:border-emerald-400 hover:bg-emerald-100/70"
                >
                  <Microscope className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span className="truncate">{VILLUS_SECTION_TITLE[language]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/bell-jar');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-2 text-left text-xs font-bold text-sky-900 transition hover:border-sky-400 hover:bg-sky-100/70"
                >
                  <FlaskConical className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                  <span className="truncate">{BELL_JAR_SECTION_TITLE[language]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/alveoli');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/60 px-3 py-2 text-left text-xs font-bold text-indigo-900 transition hover:border-indigo-400 hover:bg-indigo-100/70"
                >
                  <Wind className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  <span className="truncate">{ALVEOLI_LESSON_TITLE[language]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/kidney');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/60 px-3 py-2 text-left text-xs font-bold text-rose-900 transition hover:border-rose-400 hover:bg-rose-100/70"
                >
                  <Droplets className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                  <span className="truncate">{KIDNEY_LESSON_TITLE[language]}</span>
                </button>
              </div>

              {/* Progress */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                <div className="flex justify-between text-[11px] font-bold text-slate-600">
                  <span>O/L Mastery</span>
                  <span className="text-[#0066CC]">
                    {exploredOrgans.length}/{organs.length} ({progressPct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-[#0066CC] transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Organ Jump List */}
              <div>
                <div className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Parts ({organs.length}) — Click to Zoom
                </div>
                <div className="space-y-1">
                  {organs.map((item) => {
                    const visited = exploredOrgans.includes(item.id);
                    const isSel = selectedOrgan === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          zoomToOrgan(item.id, 'anterior');
                          setOpenMenu(null);
                        }}
                        className={`group flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${isSel
                          ? 'border-[#0066CC] bg-[#EBF4FF] text-[#0066CC]'
                          : 'border-slate-200/80 bg-white text-slate-700 hover:border-[#0066CC]/40 hover:bg-[#F8FBFF]'
                          }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate">{item.name[language]}</span>
                        </span>
                        {visited ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        ) : (
                          <ZoomIn className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-[#0066CC]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* POPOVER 2: Muscular Body Layers, Explode, X-Ray, Labels & Theme */}
        {openMenu === 'tools' && (
          <div className="clinical-panel w-72 overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
                Layers &amp; View Tools
              </span>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-4">
              {/* Muscular Body Layer */}
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                  <User className="h-3.5 w-3.5" /> Human Muscular Layer
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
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
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${muscleMode === opt.id
                        ? opt.id === 'off'
                          ? 'bg-slate-800 text-white'
                          : 'bg-rose-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                        }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {muscleMode !== 'off' && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">Opacity</span>
                    <input
                      type="range"
                      min={0.15}
                      max={1}
                      step={0.05}
                      value={muscleOpacity}
                      onChange={(e) => setMuscleOpacity(parseFloat(e.target.value))}
                      className="studio-slider flex-1"
                    />
                    <span className="w-8 text-right font-mono text-[11px] font-bold text-rose-700">
                      {Math.round(muscleOpacity * 100)}%
                    </span>
                  </div>
                )}
              </div>

              {/* Explode Slider */}
              <div className="border-t border-slate-100 pt-3">
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-[#0066CC]" /> Explode Parts
                  </span>
                  <span className="font-mono text-[#0066CC]">
                    {Math.round(explodeAmount * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explodeAmount}
                  onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                  className="studio-slider w-full"
                />
              </div>

              {/* Clean Feature Toggles */}
              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={toggleXrayMode}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${xrayMode
                    ? 'border-[#0066CC] bg-[#0066CC] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#0066CC]'
                    }`}
                >
                  <Eye className="h-3.5 w-3.5" /> X-Ray
                </button>
                <button
                  type="button"
                  onClick={toggleShowLabels}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${showLabels
                    ? 'border-[#0066CC] bg-[#0066CC] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#0066CC]'
                    }`}
                >
                  <Tag className="h-3.5 w-3.5" /> All Labels
                </button>
                <button
                  type="button"
                  onClick={toggleSeparateSelected}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${separateSelected
                    ? 'border-[#0066CC]/40 bg-[#EBF4FF] text-[#0066CC]'
                    : 'border-slate-200 bg-white text-slate-700'
                    }`}
                >
                  <MoveHorizontal className="h-3.5 w-3.5" /> Pull Click
                </button>
                <button
                  type="button"
                  onClick={cycleCanvasBg}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 hover:border-[#0066CC] hover:text-[#0066CC]"
                >
                  <Palette className="h-3.5 w-3.5" />
                  {canvasBg === 'light' ? 'Light' : canvasBg === 'soft' ? 'Gray' : 'Dark'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live Physiological Telemetry HUD (ONLY during Food Journey) */}
      <JourneyTelemetryHUD />

      {/* Bottom Timeline Player (ONLY during Food Journey — completely clear canvas otherwise!) */}
      {journeyActive && (
        <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-20 flex justify-center px-3">
          <div className="pointer-events-auto">
            <JourneyPlayer />
          </div>
        </div>
      )}

      {/* Slide-In Right Overlay Drawer — ONLY appears when an organ is selected OR Food Journey is active */}
      {(selectedOrgan || journeyActive) && (
        <div className="pointer-events-none absolute bottom-4 right-4 top-4 z-30 flex w-[380px] max-w-[calc(100vw-2rem)]">
          <div className="pointer-events-auto h-full w-full">
            {journeyActive ? <JourneyPanel /> : <InfoPanel />}
          </div>
        </div>
      )}

      {/* 2D Exam Diagram Modal */}
      <DiagramModal />
    </div>
  );
};

export default ViewerPage;
