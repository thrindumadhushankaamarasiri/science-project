import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  FastForward,
  FileImage,
  FlipHorizontal2,
  Gauge,
  Hand,
  Menu,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Volume2,
  VolumeX,
  Wind,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import BellJarModel, {
  getBellJarPartFocusCenter,
} from '../components/3d/BellJarModel';
import {
  ASSEMBLY_STEPS,
  BELL_JAR_EXPERIMENT_EXPLANATION,
  BELL_JAR_MODE_INFO,
  BELL_JAR_PARTS,
  BELL_JAR_SECTION_TITLE,
  getBellJarPartById,
  type BellJarMode,
} from '../data/bellJarData';
import { useAppStore } from '../store/useAppStore';

type OpenMenu = 'parts' | 'tools' | 'sim' | null;

class BellJarErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: string | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(err: Error) {
    return { error: err?.message ?? 'Failed to render 3D Bell Jar Lab' };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-sm font-bold text-rose-700">3D Lab Error: {this.state.error}</p>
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

const DEFAULT_CAM_POS = new THREE.Vector3(0.32, 0.22, 4.15);
const DEFAULT_TARGET = new THREE.Vector3(0, -0.02, 0);

const BellJarCameraRig: React.FC<{
  zoomedPart: string | null;
  viewAngle: 'front' | 'side';
  isDraggingHandle: boolean;
  flightVersion: number;
}> = ({ zoomedPart, viewAngle, isDraggingHandle, flightVersion }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const goalPos = useRef(DEFAULT_CAM_POS.clone());
  const goalTarget = useRef(DEFAULT_TARGET.clone());
  const isFlying = useRef(false);

  useEffect(() => {
    if (zoomedPart) {
      const partMeta = getBellJarPartById(zoomedPart);
      const center = getBellJarPartFocusCenter(zoomedPart);
      const dist = partMeta?.zoomDistance ?? 2.2;
      goalTarget.current.copy(center);

      if (viewAngle === 'front') {
        goalPos.current.set(center.x + 0.22, center.y + 0.16, center.z + dist);
      } else {
        goalPos.current.set(center.x + dist * 0.85, center.y + 0.18, center.z + dist * 0.55);
      }
    } else {
      goalPos.current.copy(DEFAULT_CAM_POS);
      goalTarget.current.copy(DEFAULT_TARGET);
    }
    isFlying.current = true;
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
    if (!isFlying.current || !controlsRef.current || isDraggingHandle) return;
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
      enabled={!isDraggingHandle}
      enableDamping
      dampingFactor={0.08}
      minDistance={1.1}
      maxDistance={7.5}
    />
  );
};

export const BellJarPage: React.FC = () => {
  const language = useAppStore((s) => s.language);

  // Calm hands-on manual mode by default (no continuous auto-motion until user wants it)
  const [mode, setMode] = useState<BellJarMode>('manual');
  const [pullAmount, setPullAmount] = useState(0.5); // 0 = pushed UP (Exhale), 0.5 = resting, 1 = pulled DOWN (Inhale)
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [assemblyStep, setAssemblyStep] = useState(5);
  const [hasLeak, setHasLeak] = useState(false);
  const [showAirflow, setShowAirflow] = useState(true);
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [showDiagramModal, setShowDiagramModal] = useState(false);
  const [isDraggingHandle, setIsDraggingHandle] = useState(false);

  const [telemetry, setTelemetry] = useState<{
    pull: number;
    inflation: number;
    pressureKpa: number;
    flowDir: 'in' | 'out' | 'idle' | 'leak';
  }>({
    pull: 0.5,
    inflation: 0.5,
    pressureKpa: 101.3,
    flowDir: 'idle',
  });

  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [zoomedPart, setZoomedPart] = useState<string | null>(null);
  const [viewAngle, setViewAngle] = useState<'front' | 'side'>('front');
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [showModeDrawer, setShowModeDrawer] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [flightVersion, setFlightVersion] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  const modeInfo = BELL_JAR_MODE_INFO[mode];
  const activePart = getBellJarPartById(selectedPart);
  const hasActiveTools = hasLeak || !showAirflow || showAllLabels;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomedPart || selectedPart) {
          setZoomedPart(null);
          setSelectedPart(null);
          setViewAngle('front');
          setFlightVersion((v) => v + 1);
        } else if (showExplanation) {
          setShowExplanation(false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedPart, selectedPart, showExplanation]);

  useEffect(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(false);
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, [mode, language, selectedPart, showExplanation]);

  const toggleSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const exp = BELL_JAR_EXPERIMENT_EXPLANATION;
    const text = activePart
      ? `${activePart.apparatusName[language]} represents ${activePart.humanEquivalent[language]}. ${activePart.functionInExperiment[language]}`
      : showExplanation
        ? `${exp.title[language]}. ${exp.aim[language]} ${exp.pullDownObservation[language]} ${exp.pushUpObservation[language]} ${exp.conclusion[language]}`
        : `${modeInfo.title[language]}. ${modeInfo.summary[language]} ${modeInfo.physicsStep[language]}`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === 'si' ? 'si-LK' : language === 'ta' ? 'ta-LK' : 'en-US';
    u.rate = 0.96;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const handleModeSwitch = (nextMode: BellJarMode) => {
    setMode(nextMode);
    setOpenMenu(null);
    setZoomedPart(null);
    setSelectedPart(null);
    setShowExplanation(false);
    setFlightVersion((v) => v + 1);

    if (nextMode === 'manual') {
      setHasLeak(false);
      setAssemblyStep(5);
      setShowModeDrawer(false);
    } else if (nextMode === 'auto') {
      setHasLeak(false);
      setAssemblyStep(5);
      setPlaying(true);
      setShowModeDrawer(true);
    } else if (nextMode === 'assembly') {
      setHasLeak(false);
      setPullAmount(0.5);
      setAssemblyStep(0);
      setShowModeDrawer(true);
    } else if (nextMode === 'leak_test') {
      setHasLeak(true);
      setAssemblyStep(5);
      setPullAmount(0.5);
      setShowModeDrawer(true);
    }
  };

  const handleToggleZoomPart = (partId: string) => {
    setOpenMenu(null);
    setShowExplanation(false);
    if (zoomedPart === partId) {
      setZoomedPart(null);
      setSelectedPart(null);
      setViewAngle('front');
    } else {
      setSelectedPart(partId);
      setZoomedPart(partId);
      setViewAngle('front');
    }
    setFlightVersion((v) => v + 1);
  };

  const handleToggleExplanation = () => {
    setOpenMenu(null);
    if (showExplanation) {
      setShowExplanation(false);
    } else {
      if (zoomedPart) {
        setZoomedPart(null);
        setFlightVersion((v) => v + 1);
      }
      setSelectedPart(null);
      setShowModeDrawer(false);
      setShowExplanation(true);
    }
  };

  const handleResetLab = () => {
    setOpenMenu(null);
    setMode('manual');
    setPullAmount(0.5);
    setAssemblyStep(5);
    setHasLeak(false);
    setShowAirflow(true);
    setSelectedPart(null);
    setZoomedPart(null);
    setShowModeDrawer(false);
    setShowExplanation(false);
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

  const showRightDrawer = Boolean(activePart) || showModeDrawer || showExplanation;
  const fullyAssembled = mode !== 'assembly' || assemblyStep >= 5;

  // Derived human-readable chamber state
  const volumeLabel =
    telemetry.pull > 0.62 ? 'High ↑' : telemetry.pull < 0.38 ? 'Low ↓' : 'Normal';
  const balloonStatus = !fullyAssembled
    ? 'Build Apparatus First'
    : hasLeak
      ? 'Leak! Cannot Inflate'
      : telemetry.pull > 0.62
        ? 'Inflating (Inhale)'
        : telemetry.pull < 0.38
          ? 'Deflating (Exhale)'
          : 'Resting';

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden bg-[#F4F6F9]">
      {/* 100% Full-Screen Bright Clinical 3D Virtual Lab Stage */}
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

        <BellJarErrorBoundary>
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-600">
                Loading 3D Bell Jar Virtual Lab...
              </div>
            }
          >
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: [0.32, 0.22, 4.15], fov: 40, near: 0.05, far: 50 }}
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
              <ambientLight intensity={0.52} />
              <hemisphereLight args={['#fffdf9', '#94a3b8', 0.75]} />
              <directionalLight
                position={[4.0, 5.5, 5.0]}
                intensity={1.8}
                color="#fff9f2"
                castShadow
              />
              <directionalLight position={[-4.5, 2.5, -3.5]} intensity={0.95} color="#dbeafe" />
              <directionalLight position={[1.5, -2.5, 3.0]} intensity={0.45} color="#ecfdf5" />

              <Environment resolution={256}>
                <Lightformer
                  form="rect"
                  intensity={2.2}
                  position={[2, 5, 4]}
                  scale={[8, 3.5, 1]}
                  color="#ffffff"
                />
                <Lightformer
                  form="circle"
                  intensity={1.3}
                  position={[-6, 1.5, 2.5]}
                  scale={3.5}
                  color="#e0f2fe"
                />
                <Lightformer
                  form="circle"
                  intensity={1.1}
                  position={[6, 2, -2]}
                  scale={3.5}
                  color="#f0fdf4"
                />
              </Environment>

              <BellJarModel
                mode={mode}
                pullAmount={pullAmount}
                playing={playing}
                speed={speed}
                assemblyStep={assemblyStep}
                hasLeak={hasLeak}
                showAirflow={showAirflow}
                showAllLabels={showAllLabels}
                selectedPart={selectedPart}
                zoomedPart={zoomedPart}
                language={language}
                onPullChange={(next) => {
                  if (mode === 'auto') setMode('manual');
                  setPullAmount(next);
                }}
                onDragStateChange={setIsDraggingHandle}
                onTelemetryTick={setTelemetry}
                onToggleZoomPart={handleToggleZoomPart}
              />

              <ContactShadows
                position={[0, -1.41, 0]}
                opacity={0.28}
                scale={6.2}
                blur={2.4}
                far={3.5}
                color="#334155"
              />

              <BellJarCameraRig
                zoomedPart={zoomedPart}
                viewAngle={viewAngle}
                isDraggingHandle={isDraggingHandle}
                flightVersion={flightVersion}
              />
            </Canvas>
          </Suspense>
        </BellJarErrorBoundary>
      </div>

      {/* Minimal Top-Center Title Pill */}
      <div className="pointer-events-none absolute left-1/2 top-4 z-10 hidden max-w-[calc(100vw-11rem)] -translate-x-1/2 sm:block">
        <div className="clinical-dock flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-[#0A2540]">
          <span className="truncate">{BELL_JAR_SECTION_TITLE[language]}</span>
          <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />
          <span
            className={`shrink-0 font-semibold ${
              hasLeak
                ? 'text-rose-600'
                : mode === 'assembly'
                  ? 'text-amber-600'
                  : 'text-emerald-600'
            }`}
          >
            {modeInfo.badge[language]}
          </span>
        </div>
      </div>

      {/* Top-Right Clickable "Experiment Explanation" Pill (visible whenever drawer is closed!) */}
      {!showRightDrawer && (
        <div className="absolute right-4 top-4 z-20">
          <button
            type="button"
            onClick={handleToggleExplanation}
            className="clinical-dock inline-flex items-center gap-2 rounded-full border-[#0066CC]/30 bg-white/95 px-4 py-2 text-xs font-extrabold text-[#0066CC] shadow-md transition hover:bg-[#0066CC] hover:text-white"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>{BELL_JAR_EXPERIMENT_EXPLANATION.buttonLabel[language]}</span>
          </button>
        </div>
      )}

      {/* Compact Live Lab Pressure & Volume Telemetry HUD (top-left beside rail, never crowds center) */}
      {!openMenu && !zoomedPart && (
        <div className="pointer-events-none absolute left-20 top-16 z-10 hidden sm:block">
          <div className="clinical-dock w-52 space-y-2 rounded-2xl p-3 text-xs">
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              <span className="inline-flex items-center gap-1 text-[#0066CC]">
                <Gauge className="h-3.5 w-3.5" /> Live Lab Readings
              </span>
              {hasLeak && (
                <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] text-rose-700">
                  LEAK
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <div className="rounded-xl bg-slate-50 p-2">
                <div className="text-[9.5px] font-semibold text-slate-400">Jar Volume</div>
                <div className="font-bold text-[#0A2540]">{volumeLabel}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-2">
                <div className="text-[9.5px] font-semibold text-slate-400">Jar Pressure</div>
                <div
                  className={`font-mono font-bold ${
                    hasLeak
                      ? 'text-rose-600'
                      : telemetry.pressureKpa < 101.0
                        ? 'text-emerald-600'
                        : telemetry.pressureKpa > 101.6
                          ? 'text-amber-600'
                          : 'text-[#0A2540]'
                  }`}
                >
                  {telemetry.pressureKpa.toFixed(1)} kPa
                </div>
              </div>
            </div>

            <div
              className={`rounded-xl px-2.5 py-1.5 text-center text-[11px] font-extrabold ${
                hasLeak
                  ? 'bg-rose-50 text-rose-700'
                  : telemetry.pull > 0.62
                    ? 'bg-emerald-50 text-emerald-700'
                    : telemetry.pull < 0.38
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-slate-100 text-slate-600'
              }`}
            >
              {balloonStatus}
            </div>
          </div>
        </div>
      )}

      {/* Slim Left Vertical Studio Icon Rail */}
      <div className="absolute left-4 top-4 z-30 flex items-start gap-2.5">
        <div className="clinical-dock flex flex-col items-center gap-1 rounded-2xl p-1.5">
          {/* 1. Apparatus <-> Human Body Mapping Menu */}
          <button
            type="button"
            onClick={() => toggleMenu('parts')}
            className={railBtn(openMenu === 'parts')}
            title="Apparatus & Human Body Equivalents"
            aria-label="Apparatus Parts"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* 2. Virtual Lab Tools (Air Leak, Airflow Particles, Labels) */}
          <button
            type="button"
            onClick={() => toggleMenu('tools')}
            className={railBtn(openMenu === 'tools')}
            title="Air Leak Test, Airflow & Labels"
            aria-label="Lab Tools"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {hasActiveTools && openMenu !== 'tools' && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          <div className="my-0.5 h-px w-6 bg-slate-200" />

          {/* 3. Virtual Experiment Modes (Try Yourself, Build It, Auto Breathing, Leak Test) */}
          <button
            type="button"
            onClick={() => toggleMenu('sim')}
            className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
              openMenu === 'sim'
                ? 'bg-[#0066CC] text-white shadow-sm'
                : mode !== 'manual'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-emerald-700 hover:bg-emerald-50'
            }`}
            title="Virtual Experiment Modes (Try, Build, Auto, Air Leak)"
            aria-label="Experiment Modes"
          >
            <Activity className="h-4 w-4" />
          </button>

          {/* 4. Experiment Explanation Drawer Toggle */}
          <button
            type="button"
            onClick={handleToggleExplanation}
            className={railBtn(showExplanation)}
            title={BELL_JAR_EXPERIMENT_EXPLANATION.buttonLabel[language]}
            aria-label="Experiment Explanation"
          >
            <BookOpen className="h-4 w-4" />
          </button>

          {/* 5. 2D Reference Diagram */}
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

          {/* 5. Reset Lab */}
          <button
            type="button"
            onClick={handleResetLab}
            className={railBtn(false)}
            title="Reset Virtual Lab"
            aria-label="Reset Lab"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* POPOVER 1: Apparatus <-> Human Body Equivalent Mapping List */}
        {openMenu === 'parts' && (
          <div className="clinical-panel flex max-h-[calc(100vh-7rem)] w-72 flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
                Model ↔ Human Body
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
              {BELL_JAR_PARTS.map((part) => {
                const isZoomedHere = zoomedPart === part.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => handleToggleZoomPart(part.id)}
                    className={`group flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                      isZoomedHere
                        ? 'border-[#0066CC] bg-[#EBF4FF] text-[#0066CC]'
                        : 'border-slate-200/80 bg-white text-slate-700 hover:border-[#0066CC]/40 hover:bg-[#F8FBFF]'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: part.color }}
                        />
                        <span className="truncate">{part.apparatusName[language]}</span>
                      </div>
                      <div className="mt-0.5 truncate pl-4 text-[10px] font-semibold text-emerald-700">
                        = {part.humanEquivalent[language]}
                      </div>
                    </div>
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

        {/* POPOVER 2: Lab Tools (Air Leak Puncture, Airflow Particles, Labels) */}
        {openMenu === 'tools' && (
          <div className="clinical-panel w-72 overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
                Virtual Lab Settings
              </span>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 p-4">
              {/* Airtight vs Punctured Jar Toggle */}
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                  <AlertTriangle className="h-3.5 w-3.5" /> Bell Jar Seal Condition
                </div>
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setHasLeak(false)}
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                      !hasLeak
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    Airtight Seal
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasLeak(true)}
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                      hasLeak
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    Puncture Leak
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAirflow((v) => !v)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                    showAirflow
                      ? 'border-[#0066CC] bg-[#0066CC] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0066CC]'
                  }`}
                >
                  <Wind className="h-3.5 w-3.5" /> Air Flow
                </button>
                <button
                  type="button"
                  onClick={() => setShowAllLabels((v) => !v)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                    showAllLabels
                      ? 'border-[#0066CC] bg-[#0066CC] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0066CC]'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" /> All Labels
                </button>
              </div>
            </div>
          </div>
        )}

        {/* POPOVER 3: Virtual Experiment Modes */}
        {openMenu === 'sim' && (
          <div className="clinical-panel w-72 overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
                Virtual Lab Modes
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
                    id: 'manual',
                    label: 'Try Yourself (Grab & Pull)',
                    sub: 'Drag rubber sheet down/up manually',
                    icon: Hand,
                    activeCls: 'bg-[#0066CC] text-white',
                  },
                  {
                    id: 'assembly',
                    label: 'Build the Apparatus (1 → 5)',
                    sub: 'Assemble all 5 school lab materials',
                    icon: Wrench,
                    activeCls: 'bg-amber-600 text-white',
                  },
                  {
                    id: 'auto',
                    label: 'Auto Breathing Cycle',
                    sub: 'Smooth inhale & exhale animation',
                    icon: Play,
                    activeCls: 'bg-emerald-600 text-white',
                  },
                  {
                    id: 'leak_test',
                    label: 'Air Leak Fault Test',
                    sub: 'What happens if the jar is punctured?',
                    icon: AlertTriangle,
                    activeCls: 'bg-rose-600 text-white',
                  },
                ] as {
                  id: BellJarMode;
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

      {/* Bottom Interactive Virtual Experiment Control Dock */}
      {!zoomedPart && (
        <div
          className={`pointer-events-none absolute bottom-4 left-4 right-4 z-20 flex justify-center ${
            showRightDrawer ? 'lg:right-[400px]' : ''
          }`}
        >
          {mode === 'assembly' && assemblyStep < 5 ? (
            /* VIRTUAL LAB MATERIALS TRAY — Click each item in order (1 -> 5) to assemble! */
            <div className="clinical-dock pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2.5">
              <span className="mr-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                Lab Tray ({assemblyStep}/5):
              </span>
              {ASSEMBLY_STEPS.map((st) => {
                const placed = assemblyStep >= st.step;
                const isNext = assemblyStep + 1 === st.step;
                return (
                  <button
                    key={st.step}
                    type="button"
                    disabled={placed || !isNext}
                    onClick={() => setAssemblyStep(st.step)}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                      placed
                        ? 'bg-emerald-100 text-emerald-800'
                        : isNext
                          ? 'animate-pulse bg-[#0066CC] text-white shadow-md hover:bg-[#0052A3]'
                          : 'cursor-not-allowed bg-slate-100 text-slate-400'
                    }`}
                  >
                    {placed && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                    {st.materialName[language]}
                  </button>
                );
              })}
            </div>
          ) : mode === 'auto' ? (
            /* AUTO BREATHING PLAYBACK BAR */
            <div className="clinical-dock pointer-events-auto flex items-center gap-2 rounded-full px-3.5 py-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0066CC] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#0052A3]"
              >
                {playing ? (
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
              >
                <FastForward className="h-3 w-3" />
                {speed}x
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('manual')}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#0066CC] hover:text-[#0066CC]"
              >
                <Hand className="h-3.5 w-3.5" /> Try Manually
              </button>
            </div>
          ) : (
            /* HANDS-ON DIAPHRAGM PULL / PUSH CONTROL BAR (Try Yourself & Air Leak Test!) */
            <div className="clinical-dock pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl px-3.5 py-2 sm:rounded-full">
              <button
                type="button"
                onClick={() => setPullAmount(0.04)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  pullAmount < 0.25
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
                title="Push rubber membrane UP (Expiration — Balloons Deflate)"
              >
                <ArrowUp className="h-3.5 w-3.5" /> Push Up (Exhale)
              </button>

              <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
                <span className="text-[11px] font-bold text-slate-600">Diaphragm</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={pullAmount}
                  onChange={(e) => setPullAmount(parseFloat(e.target.value))}
                  className="studio-slider w-24 sm:w-32"
                  aria-label="Pull or push rubber diaphragm membrane"
                />
              </div>

              <button
                type="button"
                onClick={() => setPullAmount(0.96)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  pullAmount > 0.75
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
                title="Pull rubber membrane DOWN (Inspiration — Balloons Inflate)"
              >
                <ArrowDown className="h-3.5 w-3.5" /> Pull Down (Inhale)
              </button>

              <button
                type="button"
                onClick={() => setHasLeak((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${
                  hasLeak
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-rose-300 hover:text-rose-700'
                }`}
                title="Toggle a puncture hole in the glass bell jar to test why an airtight chest is needed"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                {hasLeak ? 'Air Leak: ON' : 'Test Leak'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Bottom-Left Quick Zoom Controls (when zoomed into an apparatus piece) */}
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
              {viewAngle === 'front' ? 'Front View' : 'Side View'}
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

      {/* Slide-In Right Detail Drawer (HIDDEN by default so the 3D Virtual Lab stays 100% full-screen!) */}
      {showRightDrawer && (
        <div className="pointer-events-none absolute bottom-4 right-4 top-4 z-30 flex w-[380px] max-w-[calc(100vw-2rem)]">
          <aside className="clinical-panel pointer-events-auto flex h-full w-full flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                  Grade 11 • Virtual Lab Practical
                </div>
                <h2 className="truncate text-base font-extrabold text-[#0A2540]">
                  {activePart
                    ? activePart.apparatusName[language]
                    : showExplanation
                      ? BELL_JAR_EXPERIMENT_EXPLANATION.title[language]
                      : modeInfo.title[language]}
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
                    } else if (showExplanation) {
                      setShowExplanation(false);
                    } else {
                      setShowModeDrawer(false);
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
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      Represents in Human Body
                    </div>
                    <div className="mt-0.5 text-sm font-extrabold text-[#0A2540]">
                      {activePart.humanEquivalent[language]}
                    </div>
                    <div className="mt-0.5 text-[11px] font-semibold text-emerald-800">
                      {activePart.sinhalaApparatus} → {activePart.sinhalaBodyPart}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Role in Bell Jar Apparatus
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {activePart.functionInExperiment[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#0066CC]">
                      Human Respiratory System Parallel
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-800">
                      {activePart.bodyParallel[language]}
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
              ) : showExplanation ? (
                /* FULL STRUCTURED EXPERIMENT EXPLANATION VIEW (Aim, Materials, Procedure, Observations, Mapping, Limitation, Conclusion) */
                <>
                  {/* 1. Aim */}
                  <div className="rounded-xl border border-[#0066CC]/20 bg-[#EBF4FF] p-3.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                      {language === 'si' ? '1. අරමුණ' : language === 'ta' ? '1. நோக்கம்' : '1. Aim of the Experiment'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {BELL_JAR_EXPERIMENT_EXPLANATION.aim[language]}
                    </p>
                  </div>

                  {/* 2. Materials Required */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      {language === 'si' ? '2. අවශ්‍ය ද්‍රව්‍ය' : language === 'ta' ? '2. தேவையான பொருட்கள்' : '2. Materials Required'}
                    </div>
                    <ul className="space-y-1.5">
                      {BELL_JAR_EXPERIMENT_EXPLANATION.materials.map((mat, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 text-xs text-slate-700">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0066CC]" />
                          <span>{mat[language]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 3. Procedure */}
                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                    <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      {language === 'si' ? '3. ක්‍රමය (පියවර)' : language === 'ta' ? '3. செய்முறை' : '3. Procedure'}
                    </div>
                    <ol className="space-y-2">
                      {BELL_JAR_EXPERIMENT_EXPLANATION.procedure.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#0066CC]/15 text-[10px] font-extrabold text-[#0066CC]">
                            {idx + 1}
                          </span>
                          <span>{step[language]}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* 4. Observations & Scientific Explanation (Pull Down vs Push Up) */}
                  <div className="space-y-2.5">
                    <div className="px-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      {language === 'si'
                        ? '4. නිරීක්ෂණ සහ විද්‍යාත්මක පැහැදිලි කිරීම'
                        : language === 'ta'
                          ? '4. அவதானிப்பு & அறிவியல் விளக்கம்'
                          : '4. Observations & Scientific Explanation'}
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-800">
                        <ArrowDown className="h-3.5 w-3.5" />
                        {language === 'si'
                          ? 'පටලය පහළට ඇදීම → ආශ්වාසය (බැලූන් පිම්බේ)'
                          : language === 'ta'
                            ? 'சவ்வை கீழே இழுத்தல் → உட்சுவாசம் (பலூன்கள் விரியும்)'
                            : 'Pull Rubber Sheet DOWN → Inspiration (Inflate)'}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-emerald-950">
                        {BELL_JAR_EXPERIMENT_EXPLANATION.pullDownObservation[language]}
                      </p>
                    </div>

                    <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-900">
                        <ArrowUp className="h-3.5 w-3.5" />
                        {language === 'si'
                          ? 'පටලය ඉහළට තල්ලු කිරීම → ප්‍රශ්වාසය (බැලූන් හැකිළේ)'
                          : language === 'ta'
                            ? 'சவ்வை மேலே தள்ளுதல் → வெளிச்சுவாசம் (பலூன்கள் சுருங்கும்)'
                            : 'Push Rubber Sheet UP → Expiration (Deflate)'}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-amber-950">
                        {BELL_JAR_EXPERIMENT_EXPLANATION.pushUpObservation[language]}
                      </p>
                    </div>
                  </div>

                  {/* 5. Apparatus -> Human Respiratory System Table */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                    <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      {language === 'si'
                        ? '5. ආකෘතිය ↔ මානව ශ්වසන පද්ධතිය'
                        : language === 'ta'
                          ? '5. மாதிரி ↔ மனித சுவாசத் தொகுதி'
                          : '5. Model ↔ Human Respiratory System'}
                    </div>
                    <div className="space-y-1.5">
                      {BELL_JAR_PARTS.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px] shadow-sm"
                        >
                          <span className="font-bold text-slate-700">{p.apparatusName[language]}</span>
                          <span className="font-extrabold text-emerald-700">
                            → {p.humanEquivalent[language]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 6. O/L Exam Limitation */}
                  <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-800">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {language === 'si'
                        ? '6. ආකෘතියේ ප්‍රධාන සීමාව'
                        : language === 'ta'
                          ? '6. மாதிரியின் குறைபாடு'
                          : '6. Key Limitation of the Model'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-rose-950">
                      {BELL_JAR_EXPERIMENT_EXPLANATION.limitation[language]}
                    </p>
                  </div>

                  {/* 7. Conclusion */}
                  <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                      <Sparkles className="h-3.5 w-3.5" />
                      {language === 'si' ? '7. නිගමනය' : language === 'ta' ? '7. முடிவு' : '7. Conclusion'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-800">
                      {BELL_JAR_EXPERIMENT_EXPLANATION.conclusion[language]}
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

                  {/* Step-by-step Assembly Checklist if in Build mode */}
                  {mode === 'assembly' && (
                    <div className="space-y-2">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Assembly Steps ({assemblyStep}/5 Completed)
                      </div>
                      {ASSEMBLY_STEPS.map((st) => {
                        const done = assemblyStep >= st.step;
                        return (
                          <div
                            key={st.step}
                            className={`rounded-xl border p-2.5 text-xs ${
                              done
                                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                                : 'border-slate-200 bg-white text-slate-600'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 font-extrabold">
                              {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                              <span>{st.materialName[language]}</span>
                            </div>
                            <p className="mt-0.5 text-[11px]">{st.actionText[language]}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#0066CC]">
                      Physics &amp; Mechanism
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {modeInfo.physicsStep[language]}
                    </p>
                  </div>

                  {/* Classic O/L Exam Mapping Table */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                    <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      O/L Exam Mapping: Apparatus → Human Body
                    </div>
                    <div className="space-y-1.5">
                      {BELL_JAR_PARTS.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px] shadow-sm"
                        >
                          <span className="font-bold text-slate-700">
                            {p.apparatusName[language]}
                          </span>
                          <span className="font-extrabold text-emerald-700">
                            → {p.humanEquivalent[language]}
                          </span>
                        </div>
                      ))}
                    </div>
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
                  {BELL_JAR_SECTION_TITLE[language]}
                </h3>
                <p className="text-xs text-slate-500">
                  2D Textbook Experiment Diagram • Compare (a) Expiration &amp; (b) Inspiration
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
                src="/diagrams/bell-jar-diagram.svg"
                alt={BELL_JAR_SECTION_TITLE.en}
                className="mx-auto max-h-[70vh] w-full rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BellJarPage;
