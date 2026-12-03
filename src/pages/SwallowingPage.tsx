import React, { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import {
  AlertTriangle,
  Compass,
  Crosshair,
  Eye,
  FileImage,
  FlipHorizontal2,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Tag,
  User,
  Utensils,
  Volume2,
  VolumeX,
  Wind,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import SwallowingModel, {
  getSwallowingPartFocusCenter,
} from '../components/3d/SwallowingModel';
import SwallowingMuscleLayer, {
  type MuscleLayerMode,
} from '../components/3d/SwallowingMuscleLayer';
import {
  SWALLOWING_MODE_INFO,
  SWALLOWING_PARTS,
  getSwallowingPartById,
  type SwallowingMode,
} from '../data/swallowingData';
import { useAppStore } from '../store/useAppStore';

// Sagittal Side-Profile Camera (Person facing LEFT — matches Textbook Figure 6.3!)
const DEFAULT_CAM_POS = new THREE.Vector3(2.65, 0.08, 0.02);
const DEFAULT_TARGET = new THREE.Vector3(0.0, 0.04, -0.06);

interface SwallowingCameraRigProps {
  zoomedPart: string | null;
  viewAngle: 'side' | 'front';
  explodeAmount: number;
  flightVersion: number;
}

const SwallowingCameraRig: React.FC<SwallowingCameraRigProps> = ({
  zoomedPart,
  viewAngle,
  explodeAmount,
  flightVersion,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  const isFlyingRef = useRef(false);
  const goalCamPos = useRef(DEFAULT_CAM_POS.clone());
  const goalTarget = useRef(DEFAULT_TARGET.clone());

  useEffect(() => {
    if (zoomedPart) {
      const info = getSwallowingPartById(zoomedPart);
      const center = getSwallowingPartFocusCenter(zoomedPart, explodeAmount, true);
      if (info) {
        const off = viewAngle === 'front' ? info.frontCameraOffset : info.cameraOffset;
        goalTarget.current.copy(center);
        goalCamPos.current.set(center.x + off[0], center.y + off[1], center.z + off[2]);
        isFlyingRef.current = true;
        return;
      }
    }
    goalTarget.current.copy(DEFAULT_TARGET);
    goalCamPos.current.copy(DEFAULT_CAM_POS);
    isFlyingRef.current = true;
  }, [zoomedPart, viewAngle, flightVersion]);

  // Immediately yield back to manual mouse rotation/zoom if user grabs the canvas
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const stopFlight = () => {
      isFlyingRef.current = false;
    };
    controls.addEventListener('start', stopFlight);
    return () => controls.removeEventListener('start', stopFlight);
  }, []);

  useFrame((_, delta) => {
    if (!isFlyingRef.current || !controlsRef.current) return;
    const smooth = Math.min(1, delta * 6.0);
    camera.position.lerp(goalCamPos.current, smooth);
    controlsRef.current.target.lerp(goalTarget.current, smooth);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goalCamPos.current) < 0.012 &&
      controlsRef.current.target.distanceTo(goalTarget.current) < 0.012
    ) {
      camera.position.copy(goalCamPos.current);
      controlsRef.current.target.copy(goalTarget.current);
      controlsRef.current.update();
      isFlyingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={0.55}
      maxDistance={5.8}
    />
  );
};

export const SwallowingPage: React.FC = () => {
  const language = useAppStore((s) => s.language);

  // Default to calm static 'explore' mode — NO ongoing animation until student picks one!
  const [mode, setMode] = useState<SwallowingMode>('explore');
  const [playing, setPlaying] = useState(true);
  const [liveProgress, setLiveProgress] = useState(0);
  const [manualProgress, setManualProgress] = useState<number | null>(null);

  // Explore / BioDigital '+' Zoom & Separation state
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [zoomedPart, setZoomedPart] = useState<string | null>(null);
  const [viewAngle, setViewAngle] = useState<'side' | 'front'>('side');
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [xrayMode, setXrayMode] = useState(false);
  const [muscleMode, setMuscleMode] = useState<MuscleLayerMode>('off');
  const [muscleOpacity, setMuscleOpacity] = useState(0.85);
  const [showPins, setShowPins] = useState(true);
  const [showDiagramModal, setShowDiagramModal] = useState(false);
  const [flightVersion, setFlightVersion] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  const modeInfo = SWALLOWING_MODE_INFO[mode];
  const activePart = getSwallowingPartById(selectedPart);

  // Escape zooms cleanly back out
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && zoomedPart) {
        setZoomedPart(null);
        setViewAngle('side');
        setFlightVersion((v) => v + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedPart]);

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
      ? `${activePart.name[language]}. ${activePart.roleBreathing[language]} ${activePart.roleSwallowing[language]}`
      : `${modeInfo.title[language]}. ${modeInfo.summary[language]}`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === 'si' ? 'si-LK' : language === 'ta' ? 'ta-LK' : 'en-US';
    u.rate = 0.96;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const handleModeSwitch = (nextMode: SwallowingMode) => {
    setMode(nextMode);
    setManualProgress(null);
    setPlaying(true);
    if (nextMode !== 'explore') {
      // Clear static separation/zoom when watching a live physiological animation
      setZoomedPart(null);
      setExplodeAmount(0);
      setXrayMode(false);
      setViewAngle('side');
      setFlightVersion((v) => v + 1);
    }
  };

  const handleToggleZoomPart = (partId: string) => {
    // Clicking '+' switches cleanly into calm Explore mode so the part separates & zooms clearly!
    if (mode !== 'explore') {
      setMode('explore');
    }
    if (zoomedPart === partId) {
      setZoomedPart(null);
      setViewAngle('side');
    } else {
      setSelectedPart(partId);
      setZoomedPart(partId);
      setViewAngle('side');
    }
    setFlightVersion((v) => v + 1);
  };

  const handleResetView = () => {
    setSelectedPart(null);
    setZoomedPart(null);
    setExplodeAmount(0);
    setXrayMode(false);
    setViewAngle('side');
    setFlightVersion((v) => v + 1);
  };

  const handleMuscleModeChange = (next: MuscleLayerMode) => {
    setMuscleMode(next);
    // Give full muscular exterior a comfortable semi-transparent default so organs remain easy to spot
    if (next === 'full' && muscleOpacity > 0.65) {
      setMuscleOpacity(0.55);
    } else if (next === 'cutaway' && muscleOpacity < 0.7) {
      setMuscleOpacity(0.9);
    }
  };

  const displayProgress = manualProgress !== null ? manualProgress : liveProgress;

  return (
    <div className="relative flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-[#F4F6F9] lg:flex-row">
      {/* Main 3D Sagittal Cutaway Viewport */}
      <div className="relative h-[56vh] flex-1 lg:h-full">
        {/* Top-Left Mode Selector Pills (Explore Only + Optional Live Animations) */}
        <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleModeSwitch('explore')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-sm transition ${mode === 'explore'
                ? 'bg-[#0066CC] text-white shadow-[#0066CC]/30'
                : 'border border-slate-200 bg-white/95 text-slate-700 hover:border-[#0066CC]'
              }`}
          >
            <Compass className="h-3.5 w-3.5" />
            Explore 3D (Static)
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch('breathing')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-sm transition ${mode === 'breathing'
                ? 'bg-sky-600 text-white shadow-sky-600/30'
                : 'border border-slate-200 bg-white/95 text-slate-700 hover:border-sky-500'
              }`}
          >
            <Wind className="h-3.5 w-3.5" />
            Breathing
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch('swallowing')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-sm transition ${mode === 'swallowing'
                ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                : 'border border-slate-200 bg-white/95 text-slate-700 hover:border-emerald-500'
              }`}
          >
            <Utensils className="h-3.5 w-3.5" />
            Swallowing
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch('choking')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-sm transition ${mode === 'choking'
                ? 'bg-rose-600 text-white shadow-rose-600/30'
                : 'border border-slate-200 bg-white/95 text-slate-700 hover:border-rose-400'
              }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Talking Risk
          </button>
        </div>

        {/* Top-Right Live Status + Human Muscular Body Layer Selector */}
        <div className="absolute right-4 top-4 z-20 flex flex-col items-end gap-2">
          <div
            className={`pointer-events-none hidden rounded-xl border px-3.5 py-1.5 text-xs font-extrabold shadow-sm backdrop-blur-md sm:block ${mode === 'explore'
                ? 'border-slate-200 bg-white/95 text-[#0A2540]'
                : mode === 'breathing'
                  ? 'border-[#0066CC]/30 bg-[#EBF4FF]/95 text-[#0066CC]'
                  : mode === 'swallowing'
                    ? 'border-emerald-300 bg-emerald-50/95 text-emerald-800'
                    : 'border-rose-300 bg-rose-50/95 text-rose-700'
              }`}
          >
            {modeInfo.badge[language]}
          </div>

          {/* Muscular Body Layer Control Card (Off | Cutaway | Full + Opacity Slider) */}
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
                  onClick={() => handleMuscleModeChange(opt.id)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${muscleMode === opt.id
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

        {/* Bright Clinical Studio 3D Stage */}
        <div
          className="relative h-full w-full"
          style={{
            background: 'radial-gradient(circle at 50% 42%, #ffffff 0%, #f1f5f9 58%, #e2e8f0 100%)',
          }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage: 'radial-gradient(#94a3b8 0.75px, transparent 0.75px)',
              backgroundSize: '24px 24px',
            }}
          />

          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-600">
                Loading Figure 6.3 3D Epiglottis cutaway...
              </div>
            }
          >
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: [2.65, 0.08, 0.02], fov: 40, near: 0.05, far: 50 }}
              gl={{
                antialias: true,
                alpha: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.06,
              }}
              onPointerMissed={() => {
                if (zoomedPart) {
                  setZoomedPart(null);
                  setFlightVersion((v) => v + 1);
                }
                setSelectedPart(null);
              }}
            >
              <ambientLight intensity={0.52} />
              <hemisphereLight args={['#fffdf9', '#94a3b8', 0.72]} />
              <directionalLight position={[4, 5, 3]} intensity={1.75} color="#fff9f2" castShadow />
              <directionalLight position={[-3, 2, -4]} intensity={0.85} color="#dbeafe" />

              <Environment resolution={256}>
                <Lightformer
                  form="rect"
                  intensity={1.9}
                  position={[4, 4, 2]}
                  scale={[7, 4, 1]}
                  color="#fffcf8"
                />
                <Lightformer
                  form="circle"
                  intensity={1.1}
                  position={[-5, 2, -2]}
                  scale={3.5}
                  color="#e0f2fe"
                />
              </Environment>

              <SwallowingModel
                mode={mode}
                playing={playing}
                manualProgress={manualProgress}
                onProgressTick={setLiveProgress}
                selectedPart={selectedPart}
                zoomedPart={zoomedPart}
                viewAngle={viewAngle}
                explodeAmount={explodeAmount}
                xrayMode={xrayMode}
                onSelectPart={setSelectedPart}
                onToggleZoomPart={handleToggleZoomPart}
                showPins={showPins}
              />

              {/* Optional Head & Neck Human Muscular Layer (lazy-loaded only when enabled!) */}
              {muscleMode !== 'off' && (
                <Suspense fallback={null}>
                  <SwallowingMuscleLayer
                    layerMode={muscleMode}
                    opacity={muscleOpacity}
                    dimmed={!!zoomedPart || xrayMode}
                  />
                </Suspense>
              )}

              <ContactShadows position={[0, -1.25, 0]} opacity={0.26} scale={4.5} blur={2.4} />
              <SwallowingCameraRig
                zoomedPart={zoomedPart}
                viewAngle={viewAngle}
                explodeAmount={explodeAmount}
                flightVersion={flightVersion}
              />
            </Canvas>
          </Suspense>

          {/* Bottom-Right BioDigital Quick Camera Overlay (when zoomed into a part) */}
          {zoomedPart && (
            <div className="absolute bottom-20 right-4 z-20 flex items-center gap-1 sm:bottom-5">
              <div className="clinical-dock flex items-center gap-1 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => {
                    setViewAngle((a) => (a === 'side' ? 'front' : 'side'));
                    setFlightVersion((v) => v + 1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EBF4FF] px-2.5 py-1.5 text-[11px] font-bold text-[#0066CC] transition hover:bg-[#0066CC] hover:text-white"
                  title="Switch between Side Profile and Front View"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  {viewAngle === 'side' ? 'Side View' : 'Front View'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomedPart(null);
                    setViewAngle('side');
                    setFlightVersion((v) => v + 1);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100 hover:text-[#0066CC]"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                  Zoom Out
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Floating Control Dock (Adapts cleanly between Explore 3D & Live Animations!) */}
        <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-20 flex justify-center px-3">
          <div className="clinical-dock pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl px-3.5 py-2 sm:rounded-full">
            {mode === 'explore' ? (
              <>
                {/* Explode Slider (matches Digestive & Respiratory Viewer!) */}
                <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
                  <Layers className="h-3.5 w-3.5 text-[#0066CC]" />
                  <span className="text-xs font-bold text-slate-700">Explode</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={explodeAmount}
                    onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                    className="studio-slider w-20 sm:w-28"
                    aria-label="Explode structures"
                  />
                  <span className="w-8 text-right font-mono text-[11px] font-bold text-[#0066CC]">
                    {Math.round(explodeAmount * 100)}%
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setXrayMode((x) => !x)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${xrayMode
                      ? 'bg-[#0066CC] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#0066CC]'
                    }`}
                >
                  <Eye className="h-3.5 w-3.5" /> X-Ray
                </button>
              </>
            ) : (
              <>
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

                {mode !== 'breathing' && (
                  <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
                    <span className="text-[11px] font-bold text-slate-600">Scrub</span>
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
                      aria-label="Scrub swallowing animation"
                    />
                    <span className="w-8 text-right font-mono text-[11px] font-bold text-[#0066CC]">
                      {Math.round(displayProgress * 100)}%
                    </span>
                  </div>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => setShowPins((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${showPins
                  ? 'bg-[#EBF4FF] text-[#0066CC]'
                  : 'text-slate-600 hover:bg-slate-100'
                }`}
            >
              <Tag className="h-3.5 w-3.5" /> 3D Pins
            </button>

            <button
              type="button"
              onClick={() => setShowDiagramModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 hover:text-[#0066CC]"
            >
              <FileImage className="h-3.5 w-3.5 text-amber-600" />
              Fig 6.3 2D
            </button>

            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 transition hover:border-[#0066CC] hover:text-[#0066CC]"
              title="Reset view & reassemble"
            >
              {mode === 'explore' ? (
                <RotateCcw className="h-3.5 w-3.5" />
              ) : (
                <Crosshair className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right-Hand Textbook Figure 6.3 Study Panel */}
      <div className="h-[44vh] w-full shrink-0 border-t border-slate-200 bg-[#F4F6F9] p-3 lg:h-full lg:w-[420px] lg:border-l lg:border-t-0 lg:p-4">
        <aside className="clinical-panel flex h-full flex-col overflow-hidden rounded-2xl">
          <div className="border-b border-slate-200 bg-slate-50/90 px-5 py-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                Grade 11 • Textbook Fig. 6.3 Lab
              </span>
              <button
                type="button"
                onClick={toggleSpeech}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition ${speaking
                    ? 'bg-rose-100 text-rose-700'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-[#0066CC] hover:text-[#0066CC]'
                  }`}
              >
                {speaking ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                {speaking ? 'Stop' : 'Listen'}
              </button>
            </div>
            <h2 className="mt-1 text-base font-extrabold text-[#0A2540]">
              {modeInfo.title[language]}
            </h2>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            <p className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-slate-700">
              {modeInfo.summary[language]}
            </p>

            {/* Selected Part Detail Box with Zoom In (+) / Zoom Out (-) Button */}
            {activePart && (
              <section className="rounded-2xl border border-[#0066CC]/25 bg-[#F8FBFF] p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: activePart.color }}
                      />
                      <span className="text-sm font-extrabold text-[#0A2540]">
                        {activePart.name[language]}
                      </span>
                    </div>
                    <span className="mt-1 inline-block rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200">
                      {activePart.sinhalaTextbookLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleZoomPart(activePart.id)}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${zoomedPart === activePart.id
                        ? 'bg-[#0066CC] text-white'
                        : 'border border-[#0066CC]/30 bg-white text-[#0066CC] hover:bg-[#0066CC] hover:text-white'
                      }`}
                  >
                    {zoomedPart === activePart.id ? (
                      <>
                        <ZoomOut className="h-3 w-3" /> Zoom Out (−)
                      </>
                    ) : (
                      <>
                        <ZoomIn className="h-3 w-3" /> Separate &amp; Zoom (+)
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-2.5 grid gap-2 text-xs">
                  <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200/80">
                    <div className="text-[10px] font-bold uppercase text-[#0066CC]">
                      During Breathing
                    </div>
                    <p className="mt-0.5 leading-relaxed text-slate-700">
                      {activePart.roleBreathing[language]}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 ring-1 ring-emerald-200/80">
                    <div className="text-[10px] font-bold uppercase text-emerald-700">
                      During Swallowing
                    </div>
                    <p className="mt-0.5 leading-relaxed text-slate-700">
                      {activePart.roleSwallowing[language]}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Clickable Figure 6.3 Structures (click any to separate & zoom in!) */}
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Figure 6.3 Structures ({SWALLOWING_PARTS.length})
                </h3>
                <span className="text-[10px] font-semibold text-[#0066CC]">
                  Click to separate &amp; zoom
                </span>
              </div>
              <div className="space-y-1.5">
                {SWALLOWING_PARTS.map((part) => {
                  const isZoomedHere = zoomedPart === part.id;
                  const isSel = selectedPart === part.id;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => handleToggleZoomPart(part.id)}
                      className={`group flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${isZoomedHere
                          ? 'border-[#0066CC] bg-[#EBF4FF] text-[#0066CC]'
                          : isSel
                            ? 'border-[#0066CC]/50 bg-white text-[#0A2540]'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#0066CC]/40 hover:bg-[#F8FBFF]'
                        }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: part.color }}
                        />
                        <span>{part.name[language]}</span>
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
            </section>

            {/* Step-by-step guide */}
            <section>
              <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Key Points
              </h3>
              <ul className="space-y-1.5">
                {modeInfo.steps[language].map((s, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 rounded-lg border border-slate-100 bg-white px-3 py-2 text-xs leading-relaxed text-slate-700"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#EBF4FF] text-[10px] font-bold text-[#0066CC]">
                      {i + 1}
                    </span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </aside>
      </div>

      {/* 2D Figure 6.3 Comparison Modal */}
      {showDiagramModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
          onClick={() => setShowDiagramModal(false)}
        >
          <div
            className="clinical-panel relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div>
                <h3 className="text-base font-extrabold text-[#0A2540]">
                  Figure 6.3 — 2D Textbook Reference (Breathing vs. Swallowing)
                </h3>
                <p className="text-xs text-slate-500">
                  Compare the side-profile 3D model with the Grade 11 O/L Science textbook diagram.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDiagramModal(false)}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-white p-4">
              <img
                src="/diagrams/swallowing-diagram.svg"
                alt="Figure 6.3 Epiglottis 2D Reference Diagram"
                className="mx-auto max-h-[70vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SwallowingPage;
