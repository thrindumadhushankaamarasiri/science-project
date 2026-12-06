import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  Activity,
  CheckCircle2,
  Droplets,
  Eye,
  FastForward,
  FileImage,
  FlipHorizontal2,
  HeartPulse,
  Layers,
  Menu,
  Microscope,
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
import VillusModel, {
  getVillusPartFocusCenter,
} from '../components/3d/VillusModel';
import {
  getVillusPartById,
  SMALL_INTESTINE_ADAPTATIONS,
  VILLUS_MODE_INFO,
  VILLUS_PARTS,
  VILLUS_SECTION_TITLE,
  type VillusMode,
  type VillusScaleLevel,
} from '../data/villusData';
import { useAppStore } from '../store/useAppStore';

type OpenMenu = 'parts' | 'tools' | 'sim' | null;

class VillusErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: string | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(err: Error) {
    return { error: err?.message ?? 'Failed to render 3D Villus scene' };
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

const SCALE_CAMERA_PRESETS: Record<
  VillusScaleLevel,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  fold: { pos: [0.15, 0.35, 4.35], target: [0.0, -0.15, 0] },
  villus: { pos: [0.35, 0.18, 3.25], target: [0.12, -0.04, 0] },
  microvilli: { pos: [0.68, 1.34, 1.28], target: [0.44, 0.94, 0.02] },
};

const VillusCameraRig: React.FC<{
  zoomedPart: string | null;
  scaleLevel: VillusScaleLevel;
  viewAngle: 'front' | 'side';
  explodeAmount: number;
  flightVersion: number;
}> = ({ zoomedPart, scaleLevel, viewAngle, explodeAmount, flightVersion }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const goalPos = useRef(new THREE.Vector3(...SCALE_CAMERA_PRESETS.villus.pos));
  const goalTarget = useRef(new THREE.Vector3(...SCALE_CAMERA_PRESETS.villus.target));
  const isFlying = useRef(false);

  useEffect(() => {
    if (zoomedPart) {
      const partMeta = getVillusPartById(zoomedPart);
      const center = getVillusPartFocusCenter(zoomedPart, explodeAmount);
      const dist = partMeta?.zoomDistance ?? 1.6;
      goalTarget.current.copy(center);

      if (viewAngle === 'front') {
        goalPos.current.set(center.x + 0.14, center.y + 0.18, center.z + dist);
      } else {
        goalPos.current.set(center.x + dist * 0.82, center.y + 0.2, center.z + dist * 0.56);
      }
    } else {
      const preset = SCALE_CAMERA_PRESETS[scaleLevel];
      goalPos.current.set(...preset.pos);
      goalTarget.current.set(...preset.target);
    }
    isFlying.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomedPart, scaleLevel, viewAngle, flightVersion]);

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
    const smooth = Math.min(1, delta * 5.6);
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

export const VillusPage: React.FC = () => {
  const language = useAppStore((s) => s.language);

  // Calm static Explore mode by default — zero ongoing animation until student triggers it
  const [mode, setMode] = useState<VillusMode>('explore');
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [scaleLevel, setScaleLevel] = useState<VillusScaleLevel>('villus');

  const [cutaway, setCutaway] = useState(true);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [xrayMode, setXrayMode] = useState(false);
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [showDiagramModal, setShowDiagramModal] = useState(false);

  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [zoomedPart, setZoomedPart] = useState<string | null>(null);
  const [viewAngle, setViewAngle] = useState<'front' | 'side'>('front');
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [showSimDrawer, setShowSimDrawer] = useState(false);
  const [flightVersion, setFlightVersion] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  const modeInfo = VILLUS_MODE_INFO[mode];
  const activePart = getVillusPartById(selectedPart);
  const hasActiveTools = !cutaway || explodeAmount > 0 || xrayMode || showAllLabels;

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
      ? `${activePart.name[language]}. ${activePart.structure[language]} ${activePart.absorptionRole[language]}`
      : `${modeInfo.title[language]}. ${modeInfo.summary[language]} ${modeInfo.pathwayDetail[language]}`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === 'si' ? 'si-LK' : language === 'ta' ? 'ta-LK' : 'en-US';
    u.rate = 0.96;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const handleModeSwitch = (nextMode: VillusMode) => {
    setMode(nextMode);
    setOpenMenu(null);
    if (nextMode === 'explore') {
      setPlaying(false);
      setShowSimDrawer(false);
    } else {
      setZoomedPart(null);
      setSelectedPart(null);
      setExplodeAmount(0);
      setXrayMode(false);
      setCutaway(true);
      setScaleLevel('villus');
      setPlaying(true);
      setShowSimDrawer(true);
      setFlightVersion((v) => v + 1);
    }
  };

  const handleScaleJump = (lvl: VillusScaleLevel) => {
    setScaleLevel(lvl);
    setZoomedPart(null);
    setSelectedPart(null);
    setOpenMenu(null);
    setFlightVersion((v) => v + 1);
  };

  const handleToggleZoomPart = (partId: string) => {
    setOpenMenu(null);
    if (zoomedPart === partId) {
      // Clicking minus (−) zooms back out AND immediately closes the right description panel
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

  const handleResetView = () => {
    setOpenMenu(null);
    setSelectedPart(null);
    setZoomedPart(null);
    setExplodeAmount(0);
    setXrayMode(false);
    setCutaway(true);
    setScaleLevel('villus');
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
      {/* 100% Full-Screen Clinical 3D Stage */}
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

        <VillusErrorBoundary>
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-600">
                Loading 3D small intestine villus cutaway...
              </div>
            }
          >
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: SCALE_CAMERA_PRESETS.villus.pos, fov: 40, near: 0.05, far: 50 }}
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
                position={[3.8, 5.4, 4.8]}
                intensity={1.82}
                color="#fff9f2"
                castShadow
              />
              <directionalLight position={[-4.5, 2.2, -3.2]} intensity={0.92} color="#dbeafe" />
              <directionalLight position={[1.5, -3.2, 2.6]} intensity={0.5} color="#ffe4e6" />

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

              <VillusModel
                mode={mode}
                playing={playing}
                speed={speed}
                cutaway={cutaway}
                explodeAmount={explodeAmount}
                xrayMode={xrayMode}
                showAllLabels={showAllLabels}
                selectedPart={selectedPart}
                zoomedPart={zoomedPart}
                language={language}
                onSelectPart={(id) => {
                  setOpenMenu(null);
                  setSelectedPart((prev) => (prev === id ? null : id));
                }}
                onToggleZoomPart={handleToggleZoomPart}
              />

              <ContactShadows
                position={[0, -1.55, 0]}
                opacity={0.28}
                scale={6.0}
                blur={2.4}
                far={3.5}
                color="#334155"
              />

              <VillusCameraRig
                zoomedPart={zoomedPart}
                scaleLevel={scaleLevel}
                viewAngle={viewAngle}
                explodeAmount={explodeAmount}
                flightVersion={flightVersion}
              />
            </Canvas>
          </Suspense>
        </VillusErrorBoundary>
      </div>

      {/* Subtle Minimal Top-Center Title & Mode Pill */}
      <div className="pointer-events-none absolute left-1/2 top-4 z-10 hidden max-w-[calc(100vw-11rem)] -translate-x-1/2 sm:block">
        <div className="clinical-dock flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-[#0A2540]">
          <span className="truncate">{VILLUS_SECTION_TITLE[language]}</span>
          <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />
          <span
            className={`shrink-0 font-semibold ${
              mode === 'both_pathways'
                ? 'text-emerald-600'
                : mode === 'blood_only'
                  ? 'text-rose-600'
                  : mode === 'lacteal_only'
                    ? 'text-lime-700'
                    : 'text-slate-500'
            }`}
          >
            {mode === 'explore'
              ? language === 'si'
                ? 'ඕනෑම කොටසක් ක්ලික් කර සමීපව බලන්න'
                : language === 'ta'
                  ? 'எந்தப் பகுதியையும் கிளிக் செய்து பெரிதாக்கவும்'
                  : 'Hover & click any part to zoom'
              : modeInfo.badge[language]}
          </span>
        </div>
      </div>

      {/* Slim Left Vertical Studio Icon Rail */}
      <div className="absolute left-4 top-4 z-30 flex items-start gap-2.5">
        <div className="clinical-dock flex flex-col items-center gap-1 rounded-2xl p-1.5">
          {/* 1. Villus Structures & 3-Level Scale Menu */}
          <button
            type="button"
            onClick={() => toggleMenu('parts')}
            className={railBtn(openMenu === 'parts')}
            title="Villus Parts & 3-Level Zoom"
            aria-label="Villus Structures"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* 2. Cutaway, Explode, X-Ray & Labels Menu */}
          <button
            type="button"
            onClick={() => toggleMenu('tools')}
            className={railBtn(openMenu === 'tools')}
            title="Cutaway, Explode Layers, X-Ray & Labels"
            aria-label="View Layers and Tools"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {hasActiveTools && openMenu !== 'tools' && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          <div className="my-0.5 h-px w-6 bg-slate-200" />

          {/* 3. Live Dual-Pathway Nutrient Absorption Menu */}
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
            title="Nutrient Absorption Pathways (Blood Capillaries & Lacteal)"
            aria-label="Absorption Simulations"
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

        {/* POPOVER 1: Villus Structures List + 3-Level Surface Area Zoom */}
        {openMenu === 'parts' && (
          <div className="clinical-panel flex max-h-[calc(100vh-7rem)] w-72 flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
                Villus Parts &amp; Scale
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
              {/* 3-Level Zoom Jump */}
              <div>
                <div className="mb-1.5 flex items-center gap-1 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <Microscope className="h-3 w-3" /> 3-Level Magnification
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                  {(
                    [
                      { id: 'fold', label: '1. Fold' },
                      { id: 'villus', label: '2. Villus' },
                      { id: 'microvilli', label: '3. Micro' },
                    ] as { id: VillusScaleLevel; label: string }[]
                  ).map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => handleScaleJump(sc.id)}
                      className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                        !zoomedPart && scaleLevel === sc.id
                          ? 'bg-[#0066CC] text-white shadow-sm'
                          : 'text-slate-600 hover:bg-white hover:text-slate-900'
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5 Clickable Structures */}
              <div>
                <div className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Parts ({VILLUS_PARTS.length}) — Click to Zoom
                </div>
                <div className="space-y-1.5">
                  {VILLUS_PARTS.map((part) => {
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
            </div>
          </div>
        )}

        {/* POPOVER 2: Cutaway, Explode Concentric Layers, X-Ray & Labels */}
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
              {/* Cutaway vs Intact Villus */}
              <div>
                <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0066CC]">
                  Villus Cross-Section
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
                    Full Surface
                  </button>
                </div>
              </div>

              {/* Explode Layers Slider */}
              <div className="border-t border-slate-100 pt-3">
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-[#0066CC]" /> Explode Villus Layers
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

              {/* Toggles */}
              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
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

        {/* POPOVER 3: Dual-Pathway Absorption Simulation Switcher */}
        {openMenu === 'sim' && (
          <div className="clinical-panel w-72 overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
                Nutrient Absorption Modes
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
                    id: 'both_pathways',
                    label: 'Live Dual Absorption',
                    sub: 'Blood Capillaries + Central Lacteal',
                    icon: Play,
                    activeCls: 'bg-emerald-600 text-white',
                  },
                  {
                    id: 'blood_only',
                    label: 'Blood Capillaries Only',
                    sub: 'Glucose, Amino acids, Vitamins, Minerals',
                    icon: HeartPulse,
                    activeCls: 'bg-rose-600 text-white',
                  },
                  {
                    id: 'lacteal_only',
                    label: 'Central Lacteal Only',
                    sub: 'Fatty acids & Glycerol (Lipids)',
                    icon: Droplets,
                    activeCls: 'bg-lime-600 text-white',
                  },
                ] as {
                  id: VillusMode;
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

      {/* Bottom Compact Playback Controls (ONLY when an absorption animation is active!) */}
      {mode !== 'explore' && (
        <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-20 flex justify-center lg:right-[395px]">
          <div className="clinical-dock pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl px-3.5 py-2 sm:rounded-full">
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

            {/* Quick Pathway Filter Pills */}
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'both_pathways', label: 'Both' },
                  { id: 'blood_only', label: 'Capillaries' },
                  { id: 'lacteal_only', label: 'Lacteal' },
                ] as { id: VillusMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleModeSwitch(tab.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    mode === tab.id
                      ? 'bg-[#0066CC] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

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

      {/* Slide-In Right Detail Drawer (HIDDEN until a part is clicked or an absorption animation is active!) */}
      {showRightDrawer && (
        <div className="pointer-events-none absolute bottom-4 right-4 top-4 z-30 flex w-[380px] max-w-[calc(100vw-2rem)]">
          <aside className="clinical-panel pointer-events-auto flex h-full w-full flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                  Grade 11 • Small Intestine Absorption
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
                          <ZoomOut className="h-3.5 w-3.5" /> Zoom Out
                        </>
                      ) : (
                        <>
                          <ZoomIn className="h-3.5 w-3.5" /> Zoom In
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs font-semibold text-[#0066CC]">
                    {activePart.subtitle[language]}
                  </p>

                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Structure
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {activePart.structure[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      Role in Nutrient Absorption
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-800">
                      {activePart.absorptionRole[language]}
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

                  {/* Color-coded Particle Pathway Legend */}
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-xl border border-sky-200 bg-sky-50/90 p-2.5">
                      <div className="flex items-center gap-1.5 font-extrabold text-sky-900">
                        <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                        Blood Capillaries
                      </div>
                      <div className="mt-1 text-[10.5px] leading-snug text-slate-600">
                        Glucose, Galactose, Fructose, Amino acids, Vitamins, Minerals
                      </div>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-2.5">
                      <div className="flex items-center gap-1.5 font-extrabold text-amber-900">
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                        Central Lacteal
                      </div>
                      <div className="mt-1 text-[10.5px] leading-snug text-slate-600">
                        Fatty acids &amp; Glycerol → Lymphatic system → Blood
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#0066CC]">
                      Absorption Pathways
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {modeInfo.pathwayDetail[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                      <Sparkles className="h-3.5 w-3.5" /> Liver Glycogen &amp; Large Intestine
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-amber-950">
                      {modeInfo.liverNote[language]}
                    </p>
                  </div>

                  {/* 6 Small Intestine Adaptations Checklist */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                    <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      6 O/L Adaptations for Absorption
                    </div>
                    <ul className="space-y-1.5">
                      {SMALL_INTESTINE_ADAPTATIONS.map((ad, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-700">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{ad[language]}</span>
                        </li>
                      ))}
                    </ul>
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
                  {VILLUS_SECTION_TITLE[language]}
                </h3>
                <p className="text-xs text-slate-500">
                  2D Textbook Reference Diagram • Compare all 3 magnification levels with the 3D model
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
                src="/diagrams/villus-diagram.svg"
                alt={VILLUS_SECTION_TITLE.en}
                className="mx-auto max-h-[70vh] w-full rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VillusPage;
