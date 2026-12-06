import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  Activity,
  ArrowDown,
  ArrowUpDown,
  Eye,
  FastForward,
  FileImage,
  FlipHorizontal2,
  Layers,
  ListOrdered,
  Menu,
  MoveVertical,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import PeristalsisModel, {
  getPeristalsisPartFocusCenter,
} from '../components/3d/PeristalsisModel';
import {
  getPeristalsisPartById,
  PERISTALSIS_MODE_INFO,
  PERISTALSIS_PARTS,
  PERISTALSIS_SECTION_TITLE,
  PERISTALSIS_STAGES,
  type PeristalsisMode,
} from '../data/peristalsisData';
import { useAppStore } from '../store/useAppStore';

type OpenMenu = 'parts' | 'tools' | 'sim' | null;

class PeristalsisErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: string | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(err: Error) {
    return { error: err?.message ?? 'Failed to render 3D Peristalsis scene' };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-sm font-bold text-rose-700">3D Scene Error: {this.state.error}</p>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="rounded-xl bg-[#0066CC] px-4 py-2 text-xs font-bold text-white"
          >
            Retry 3D View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const DEFAULT_CAM_POS = new THREE.Vector3(0.15, -0.12, 3.65);
const DEFAULT_TARGET = new THREE.Vector3(0, -0.15, 0);

const PeristalsisCameraRig: React.FC<{
  zoomedPart: string | null;
  viewAngle: 'front' | 'side';
  progress: number;
  explodeAmount: number;
  isInverted: boolean;
  flightVersion: number;
}> = ({ zoomedPart, viewAngle, progress, explodeAmount, isInverted, flightVersion }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const goalPos = useRef(DEFAULT_CAM_POS.clone());
  const goalTarget = useRef(DEFAULT_TARGET.clone());
  const isFlying = useRef(false);

  useEffect(() => {
    if (zoomedPart) {
      const partMeta = getPeristalsisPartById(zoomedPart);
      const center = getPeristalsisPartFocusCenter(
        zoomedPart,
        progress,
        explodeAmount,
        isInverted
      );
      const dist = partMeta?.zoomDistance ?? 1.55;
      goalTarget.current.copy(center);

      if (viewAngle === 'front') {
        goalPos.current.set(center.x + 0.14, center.y + 0.08, center.z + dist);
      } else {
        goalPos.current.set(center.x + dist * 0.85, center.y + 0.12, center.z + dist * 0.52);
      }
    } else {
      goalPos.current.copy(DEFAULT_CAM_POS);
      goalTarget.current.copy(DEFAULT_TARGET);
    }
    isFlying.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomedPart, viewAngle, flightVersion]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const stopFlight = () => {
      isFlying.current = false;
    };
    controls.addEventListener('start', stopFlight);
    return () => controls.removeEventListener('start', stopFlight);
  }, []);

  useFrame((_, delta) => {
    if (!isFlying.current || !controlsRef.current) return;
    const smooth = Math.min(1, delta * 5.8);
    camera.position.lerp(goalPos.current, smooth);
    controlsRef.current.target.lerp(goalTarget.current, smooth);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goalPos.current) < 0.012 &&
      controlsRef.current.target.distanceTo(goalTarget.current) < 0.012
    ) {
      camera.position.copy(goalPos.current);
      controlsRef.current.target.copy(goalTarget.current);
      controlsRef.current.update();
      isFlying.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={0.75}
      maxDistance={6.8}
    />
  );
};

export const PeristalsisPage: React.FC = () => {
  const language = useAppStore((s) => s.language);

  // Starts in calm static Explore mode (zero ongoing activity until student picks a simulation!)
  const [mode, setMode] = useState<PeristalsisMode>('explore');
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [manualProgress, setManualProgress] = useState<number | null>(null);
  const [liveProgress, setLiveProgress] = useState(0.36);

  const [cutaway, setCutaway] = useState(true);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [xrayMode, setXrayMode] = useState(false);
  const [showArrows, setShowArrows] = useState(true);
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [showDiagramModal, setShowDiagramModal] = useState(false);

  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [zoomedPart, setZoomedPart] = useState<string | null>(null);
  const [viewAngle, setViewAngle] = useState<'front' | 'side'>('front');
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [showSimDrawer, setShowSimDrawer] = useState(false);
  const [flightVersion, setFlightVersion] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  const modeInfo = PERISTALSIS_MODE_INFO[mode];
  const activePart = getPeristalsisPartById(selectedPart);
  const displayProgress = manualProgress !== null ? manualProgress : liveProgress;
  const hasActiveTools =
    !cutaway || explodeAmount > 0 || xrayMode || showAllLabels || !showArrows;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (zoomedPart || selectedPart)) {
        setZoomedPart(null);
        setSelectedPart(null);
        setViewAngle('front');
        setFlightVersion((v) => v + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedPart, selectedPart]);

  useEffect(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(false);
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, [mode, language, selectedPart]);

  const toggleSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = activePart
      ? `${activePart.name[language]}. ${activePart.structure[language]} ${activePart.roleInPeristalsis[language]}`
      : `${modeInfo.title[language]}. ${modeInfo.summary[language]} ${modeInfo.keyMechanism[language]}`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === 'si' ? 'si-LK' : language === 'ta' ? 'ta-LK' : 'en-US';
    u.rate = 0.96;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const handleModeSwitch = (nextMode: PeristalsisMode) => {
    setMode(nextMode);
    setOpenMenu(null);
    if (nextMode === 'explore') {
      setManualProgress(null);
      setPlaying(false);
      setShowSimDrawer(false);
    } else if (nextMode === 'step_compare') {
      setZoomedPart(null);
      setSelectedPart(null);
      setExplodeAmount(0);
      setXrayMode(false);
      setPlaying(false);
      setManualProgress(PERISTALSIS_STAGES[0].progress);
      setShowSimDrawer(true);
      setFlightVersion((v) => v + 1);
    } else {
      setZoomedPart(null);
      setSelectedPart(null);
      setExplodeAmount(0);
      setXrayMode(false);
      setManualProgress(null);
      setPlaying(true);
      setShowSimDrawer(true);
      setFlightVersion((v) => v + 1);
    }
  };

  const handleToggleZoomPart = (partId: string) => {
    setOpenMenu(null);
    if (zoomedPart === partId) {
      // Clicking minus (−) zooms back out AND closes the right description drawer cleanly
      setZoomedPart(null);
      setSelectedPart(null);
      setViewAngle('front');
    } else {
      if (mode !== 'explore' && playing) {
        setPlaying(false);
      }
      setSelectedPart(partId);
      setZoomedPart(partId);
      setViewAngle('front');
    }
    setFlightVersion((v) => v + 1);
  };

  const handleResetView = () => {
    setOpenMenu(null);
    setSelectedPart(null);
    setZoomedPart(null);
    setExplodeAmount(0);
    setXrayMode(false);
    setCutaway(true);
    setShowArrows(true);
    setViewAngle('front');
    setFlightVersion((v) => v + 1);
  };

  const cycleSpeed = () => {
    setSpeed((prev) => (prev === 0.5 ? 1 : prev === 1 ? 1.5 : 0.5));
  };

  const toggleMenu = (target: Exclude<OpenMenu, null>) => {
    setOpenMenu((prev) => (prev === target ? null : target));
  };

  const railBtn = (active: boolean) =>
    `relative flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
      active
        ? 'bg-[#0066CC] text-white shadow-sm shadow-[#0066CC]/30'
        : 'text-slate-600 hover:bg-slate-100 hover:text-[#0066CC]'
    }`;

  const showRightDrawer = Boolean(activePart) || (mode !== 'explore' && showSimDrawer);

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden bg-[#F4F6F9]">
      {/* 100% Full-Screen Bright Clinical 3D Studio Canvas */}
      <div
        className="relative h-full w-full"
        style={{
          background: 'radial-gradient(circle at 50% 44%, #ffffff 0%, #f1f5f9 58%, #e2e8f0 100%)',
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(#94a3b8 0.75px, transparent 0.75px)',
            backgroundSize: '24px 24px',
          }}
        />

        <PeristalsisErrorBoundary>
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-600">
                Loading 3D oesophagus peristalsis model...
              </div>
            }
          >
            <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0.15, -0.12, 3.65], fov: 40, near: 0.05, far: 50 }}
            gl={{
              antialias: true,
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.06,
            }}
            onPointerMissed={() => {
              setOpenMenu(null);
              if (zoomedPart) {
                setZoomedPart(null);
                setFlightVersion((v) => v + 1);
              }
              setSelectedPart(null);
            }}
          >
            <ambientLight intensity={0.48} />
            <hemisphereLight args={['#fffdf9', '#94a3b8', 0.72]} />
            <directionalLight
              position={[3.8, 5.2, 4.8]}
              intensity={1.8}
              color="#fff9f2"
              castShadow
            />
            <directionalLight position={[-4.2, 2.0, -3.5]} intensity={0.9} color="#dbeafe" />
            <directionalLight position={[1.2, -3.4, 2.4]} intensity={0.5} color="#ffe4e6" />

            <Environment resolution={256}>
              <Lightformer
                form="rect"
                intensity={2.0}
                position={[1, 5, 4.5]}
                scale={[8, 3.5, 1]}
                color="#fffcf8"
              />
              <Lightformer
                form="circle"
                intensity={1.2}
                position={[-6, 1.5, 2.5]}
                scale={3.5}
                color="#e0f2fe"
              />
              <Lightformer
                form="circle"
                intensity={1.05}
                position={[6, 2, -2]}
                scale={3.5}
                color="#ffedd5"
              />
            </Environment>

            <PeristalsisModel
              mode={mode}
              playing={playing}
              speed={speed}
              manualProgress={manualProgress}
              cutaway={cutaway}
              explodeAmount={explodeAmount}
              xrayMode={xrayMode}
              showArrows={showArrows}
              showAllLabels={showAllLabels}
              selectedPart={selectedPart}
              zoomedPart={zoomedPart}
              language={language}
              onSelectPart={(id) => {
                setOpenMenu(null);
                setSelectedPart((prev) => (prev === id ? null : id));
              }}
              onToggleZoomPart={handleToggleZoomPart}
              onProgressUpdate={setLiveProgress}
            />

            <ContactShadows
              position={[0, -1.95, 0]}
              opacity={0.28}
              scale={5.5}
              blur={2.5}
              far={3.5}
              color="#334155"
            />

            <PeristalsisCameraRig
              zoomedPart={zoomedPart}
              viewAngle={viewAngle}
              progress={displayProgress}
              explodeAmount={explodeAmount}
              isInverted={mode === 'antigravity'}
              flightVersion={flightVersion}
            />
          </Canvas>
          </Suspense>
        </PeristalsisErrorBoundary>
      </div>

      {/* Minimal Top-Center Title & Mode Pill */}
      <div className="pointer-events-none absolute left-1/2 top-4 z-10 hidden max-w-[calc(100vw-11rem)] -translate-x-1/2 sm:block">
        <div className="clinical-dock flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-[#0A2540]">
          <span className="truncate">{PERISTALSIS_SECTION_TITLE[language]}</span>
          <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />
          <span
            className={`shrink-0 font-semibold ${
              mode === 'peristalsis'
                ? 'text-emerald-600'
                : mode === 'step_compare'
                  ? 'text-[#0066CC]'
                  : mode === 'antigravity'
                    ? 'text-indigo-600'
                    : 'text-slate-500'
            }`}
          >
            {modeInfo.badge[language]}
          </span>
        </div>
      </div>

      {/* Live Gravity Reference Badge (ONLY during Upside-Down Antigravity Test) */}
      {mode === 'antigravity' && (
        <div className="pointer-events-none absolute left-20 top-16 z-10 hidden sm:block">
          <div className="clinical-dock flex items-center gap-2 rounded-xl border-indigo-200 bg-indigo-50/95 px-3 py-2 text-xs font-bold text-indigo-800">
            <ArrowDown className="h-4 w-4 text-indigo-600" />
            <div>
              <div>Gravity pulls DOWN</div>
              <div className="text-[10px] font-semibold text-emerald-700">
                Peristalsis pushes UPWARD to stomach!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slim Left Vertical Studio Icon Rail */}
      <div className="absolute left-4 top-4 z-30 flex items-start gap-2.5">
        <div className="clinical-dock flex flex-col items-center gap-1 rounded-2xl p-1.5">
          {/* 1. Oesophagus Layers & Parts Menu */}
          <button
            type="button"
            onClick={() => toggleMenu('parts')}
            className={railBtn(openMenu === 'parts')}
            title="Oesophagus Structures & Parts"
            aria-label="Oesophagus Structures"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* 2. Cutaway, Explode, X-Ray, Force Arrows & Labels Menu */}
          <button
            type="button"
            onClick={() => toggleMenu('tools')}
            className={railBtn(openMenu === 'tools')}
            title="Cutaway, Explode, X-Ray, Arrows & Labels"
            aria-label="Layers and View Tools"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {hasActiveTools && openMenu !== 'tools' && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          <div className="my-0.5 h-px w-6 bg-slate-200" />

          {/* 3. Live Peristalsis Animations Menu */}
          <button
            type="button"
            onClick={() => toggleMenu('sim')}
            className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
              openMenu === 'sim'
                ? 'bg-[#0066CC] text-white shadow-sm'
                : mode !== 'explore'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-emerald-700 hover:bg-emerald-50'
            }`}
            title="Peristalsis Simulations (Live Wave, Stages, Gravity Test)"
            aria-label="Simulation Modes"
          >
            <Activity className="h-4 w-4" />
          </button>

          {/* 4. 2D Reference Diagram */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setShowDiagramModal(true);
            }}
            className={railBtn(false)}
            title="2D Reference Diagram"
            aria-label="2D Diagram"
          >
            <FileImage className="h-4 w-4 text-amber-600" />
          </button>

          {/* 5. Reset View */}
          <button
            type="button"
            onClick={handleResetView}
            className={railBtn(false)}
            title="Reset Camera & Layers"
            aria-label="Reset View"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* POPOVER 1: Clickable Anatomical Structures List */}
        {openMenu === 'parts' && (
          <div className="clinical-panel flex max-h-[calc(100vh-7rem)] w-72 flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
                Oesophagus Parts ({PERISTALSIS_PARTS.length})
              </span>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5 overflow-y-auto p-3.5">
              {PERISTALSIS_PARTS.map((part) => {
                const isZoomedHere = zoomedPart === part.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => handleToggleZoomPart(part.id)}
                    className={`group flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                      isZoomedHere
                        ? 'border-[#0066CC] bg-[#EBF4FF] text-[#0066CC]'
                        : 'border-slate-200/80 bg-white text-slate-700 hover:border-[#0066CC]/40 hover:bg-[#F8FBFF]'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: part.color }}
                      />
                      <span className="truncate">{part.name[language]}</span>
                    </span>
                    {isZoomedHere ? (
                      <ZoomOut className="h-3.5 w-3.5 shrink-0 text-[#0066CC]" />
                    ) : (
                      <ZoomIn className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-[#0066CC]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* POPOVER 2: Cutaway/Full Tube, Explode Layers, X-Ray, Arrows & Labels */}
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
              {/* Cutaway vs Full Tube View */}
              <div>
                <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0066CC]">
                  Oesophagus Cross-Section
                </div>
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setCutaway(true)}
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                      cutaway
                        ? 'bg-[#0066CC] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    Cutaway Open
                  </button>
                  <button
                    type="button"
                    onClick={() => setCutaway(false)}
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                      !cutaway
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    Full 360° Tube
                  </button>
                </div>
              </div>

              {/* Explode Concentric Muscle Layers Slider */}
              <div className="border-t border-slate-100 pt-3">
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-[#0066CC]" /> Explode Wall Layers
                  </span>
                  <span className="font-mono text-[#0066CC]">
                    {Math.round(explodeAmount * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={explodeAmount}
                  onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                  className="studio-slider w-full"
                />
              </div>

              {/* Feature Toggles */}
              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowArrows((v) => !v)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                    showArrows
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0066CC]'
                  }`}
                >
                  <MoveVertical className="h-3.5 w-3.5" /> Force Arrows
                </button>
                <button
                  type="button"
                  onClick={() => setXrayMode((v) => !v)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                    xrayMode
                      ? 'border-[#0066CC] bg-[#0066CC] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0066CC]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" /> X-Ray
                </button>
                <button
                  type="button"
                  onClick={() => setShowAllLabels((v) => !v)}
                  className={`col-span-2 flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                    showAllLabels
                      ? 'border-[#0066CC] bg-[#0066CC] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0066CC]'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" /> Show All 3D Labels
                </button>
              </div>
            </div>
          </div>
        )}

        {/* POPOVER 3: Peristalsis Simulation Mode Switcher */}
        {openMenu === 'sim' && (
          <div className="clinical-panel w-72 overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
                Peristalsis Simulations
              </span>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5 p-3">
              {(
                [
                  {
                    id: 'explore',
                    label: 'Explore Only (Static)',
                    sub: 'No ongoing motion',
                    icon: Eye,
                    activeCls: 'bg-slate-800 text-white',
                  },
                  {
                    id: 'peristalsis',
                    label: 'Live Peristalsis Wave',
                    sub: 'Continuous contraction & bolus push',
                    icon: Play,
                    activeCls: 'bg-emerald-600 text-white',
                  },
                  {
                    id: 'step_compare',
                    label: 'Step-by-Step Stages',
                    sub: 'Compare Upper → Mid → Stomach',
                    icon: ListOrdered,
                    activeCls: 'bg-[#0066CC] text-white',
                  },
                  {
                    id: 'antigravity',
                    label: 'Upside-Down Gravity Test',
                    sub: 'Proves muscles work against gravity',
                    icon: ArrowUpDown,
                    activeCls: 'bg-indigo-600 text-white',
                  },
                ] as {
                  id: PeristalsisMode;
                  label: string;
                  sub: string;
                  icon: React.ComponentType<{ className?: string }>;
                  activeCls: string;
                }[]
              ).map((item) => {
                const isActive = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleModeSwitch(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${
                      isActive
                        ? `${item.activeCls} shadow-sm`
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-[#0066CC]/40 hover:bg-slate-50'
                    }`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold leading-tight">{item.label}</div>
                      <div
                        className={`text-[10px] ${
                          isActive ? 'text-white/80' : 'text-slate-500'
                        }`}
                      >
                        {item.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Compact Playback Scrubber (ONLY visible during live simulation modes — centered left of drawer!) */}
      {mode !== 'explore' && (
        <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-20 flex justify-center lg:right-[390px]">
          <div className="clinical-dock pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl px-3.5 py-2 sm:rounded-full">
            <button
              type="button"
              onClick={() => {
                if (manualProgress !== null) setManualProgress(null);
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0066CC] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#0052A3]"
            >
              {playing && manualProgress === null ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Play
                </>
              )}
            </button>

            <button
              type="button"
              onClick={cycleSpeed}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] font-bold text-slate-700 hover:border-[#0066CC] hover:text-[#0066CC]"
              title="Change animation speed"
            >
              <FastForward className="h-3 w-3" />
              {speed}x
            </button>

            {mode === 'step_compare' ? (
              <div className="flex items-center gap-1">
                {PERISTALSIS_STAGES.map((st, idx) => {
                  const active = Math.abs(displayProgress - st.progress) < 0.14;
                  return (
                    <button
                      key={st.progress}
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setManualProgress(st.progress);
                      }}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                        active
                          ? 'bg-[#0066CC] text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Stage {idx + 1}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
                <span className="text-[11px] font-bold text-slate-600">Wave</span>
                <input
                  type="range"
                  min={0}
                  max={0.99}
                  step={0.01}
                  value={displayProgress}
                  onChange={(e) => {
                    setPlaying(false);
                    setManualProgress(parseFloat(e.target.value));
                  }}
                  className="studio-slider w-24 sm:w-32"
                />
                <span className="w-8 text-right font-mono text-[11px] font-bold text-[#0066CC]">
                  {Math.round(displayProgress * 100)}%
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => handleModeSwitch('explore')}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
            >
              <X className="h-3.5 w-3.5" /> Stop
            </button>
          </div>
        </div>
      )}

      {/* Bottom-Left Quick Zoom View Flip (when zoomed into a specific part) */}
      {zoomedPart && (
        <div className="absolute bottom-4 left-4 z-20">
          <div className="clinical-dock flex items-center gap-1 rounded-xl p-1">
            <button
              type="button"
              onClick={() => {
                setViewAngle((a) => (a === 'front' ? 'side' : 'front'));
                setFlightVersion((v) => v + 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#EBF4FF] px-2.5 py-1.5 text-[11px] font-bold text-[#0066CC] hover:bg-[#0066CC] hover:text-white"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              {viewAngle === 'front' ? 'Front Cutaway' : 'Side Angle'}
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomedPart(null);
                setSelectedPart(null);
                setViewAngle('front');
                setFlightVersion((v) => v + 1);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 hover:text-[#0066CC]"
            >
              <ZoomOut className="h-3.5 w-3.5" /> Zoom Out
            </button>
          </div>
        </div>
      )}

      {/* Slide-In Right Detail Drawer (HIDDEN until a part is clicked or a simulation is active!) */}
      {showRightDrawer && (
        <div className="pointer-events-none absolute bottom-4 right-4 top-4 z-30 flex w-[375px] max-w-[calc(100vw-2rem)]">
          <aside className="clinical-panel pointer-events-auto flex h-full w-full flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                  Grade 11 • Oesophagus Peristalsis
                </div>
                <h2 className="truncate text-base font-extrabold text-[#0A2540]">
                  {activePart ? activePart.name[language] : modeInfo.title[language]}
                </h2>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleSpeech}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                    speaking
                      ? 'bg-rose-100 text-rose-700'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-[#0066CC] hover:text-[#0066CC]'
                  }`}
                >
                  {speaking ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                  {speaking ? 'Stop' : 'Listen'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (activePart) {
                      setSelectedPart(null);
                      if (zoomedPart) {
                        setZoomedPart(null);
                        setFlightVersion((v) => v + 1);
                      }
                    } else {
                      setShowSimDrawer(false);
                    }
                  }}
                  className="rounded-lg border border-slate-200 bg-white p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  title="Close panel for full 3D view"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {activePart ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: activePart.color }}
                      />
                      {activePart.sinhalaTerm}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleToggleZoomPart(activePart.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
                        zoomedPart === activePart.id
                          ? 'bg-[#0066CC] text-white'
                          : 'border border-[#0066CC]/30 bg-[#EBF4FF] text-[#0066CC] hover:bg-[#0066CC] hover:text-white'
                      }`}
                    >
                      {zoomedPart === activePart.id ? (
                        <>
                          <ZoomOut className="h-3.5 w-3.5" /> Zoom Out (−)
                        </>
                      ) : (
                        <>
                          <ZoomIn className="h-3.5 w-3.5" /> Zoom In (+)
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs font-semibold text-[#0066CC]">
                    {activePart.subtitle[language]}
                  </p>

                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Anatomical Structure
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {activePart.structure[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      Role in Peristalsis
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-800">
                      {activePart.roleInPeristalsis[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                      <Sparkles className="h-3.5 w-3.5" /> O/L Exam Key Point
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-amber-950">
                      {activePart.examTip[language]}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-xl border border-[#0066CC]/20 bg-[#EBF4FF] p-3.5">
                    <p className="text-xs leading-relaxed text-slate-700">
                      {modeInfo.summary[language]}
                    </p>
                  </div>

                  {/* Color-coded Force Legend */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[10.5px] font-bold">
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-700">
                      <span className="mx-auto mb-1 block h-2.5 w-2.5 rounded-full bg-rose-600" />
                      Contraction
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-emerald-700">
                      <span className="mx-auto mb-1 block h-2.5 w-2.5 rounded-full bg-emerald-600" />
                      Relaxation
                    </div>
                    <div className="rounded-xl border border-sky-200 bg-sky-50 p-2 text-[#0066CC]">
                      <span className="mx-auto mb-1 block h-2.5 w-2.5 rounded-full bg-[#0066CC]" />
                      Push Force
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#0066CC]">
                      How the Wave Works
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {modeInfo.keyMechanism[language]}
                    </p>
                  </div>

                  {/* Step-by-Step Interactive Jump Cards */}
                  {mode === 'step_compare' && (
                    <div className="space-y-2">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Click a Stage to Compare
                      </div>
                      {PERISTALSIS_STAGES.map((st) => {
                        const active = Math.abs(displayProgress - st.progress) < 0.14;
                        return (
                          <button
                            key={st.progress}
                            type="button"
                            onClick={() => {
                              setPlaying(false);
                              setManualProgress(st.progress);
                            }}
                            className={`w-full rounded-xl border p-3 text-left transition ${
                              active
                                ? 'border-[#0066CC] bg-[#EBF4FF]'
                                : 'border-slate-200 bg-white hover:border-[#0066CC]/40'
                            }`}
                          >
                            <div className="text-xs font-extrabold text-[#0A2540]">
                              {st.label[language]}
                            </div>
                            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                              {st.caption[language]}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                      <Sparkles className="h-3.5 w-3.5" /> Real-World Connection
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-amber-950">
                      {modeInfo.realWorldNote[language]}
                    </p>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* 2D Reference Diagram Modal */}
      {showDiagramModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2540]/45 p-4 backdrop-blur-sm"
          onClick={() => setShowDiagramModal(false)}
        >
          <div
            className="clinical-panel relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-extrabold text-[#0A2540]">
                  {PERISTALSIS_SECTION_TITLE[language]}
                </h3>
                <p className="text-xs text-slate-500">
                  2D Textbook Reference Diagram • Compare directly with the 3D Cutaway
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDiagramModal(false)}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-auto bg-[#F8FAFC] p-4">
              <img
                src="/diagrams/peristalsis-diagram.svg"
                alt={PERISTALSIS_SECTION_TITLE.en}
                className="mx-auto max-h-[70vh] w-full rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PeristalsisPage;
