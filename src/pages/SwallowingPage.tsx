import React, { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import {
  Activity,
  AlertTriangle,
  Compass,
  Eye,
  FileImage,
  FlipHorizontal2,
  Layers,
  Menu,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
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

// Closer Side-Profile Framing (Person facing LEFT — matches Textbook Figure 6.3!)
const DEFAULT_CAM_POS = new THREE.Vector3(2.2, 0.06, 0.02);
const DEFAULT_TARGET = new THREE.Vector3(0.0, 0.04, -0.06);

type OpenMenu = 'parts' | 'tools' | 'sim' | null;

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
      maxDistance={5.5}
    />
  );
};

export const SwallowingPage: React.FC = () => {
  const language = useAppStore((s) => s.language);

  const [mode, setMode] = useState<SwallowingMode>('explore');
  const [playing, setPlaying] = useState(true);
  const [liveProgress, setLiveProgress] = useState(0);
  const [manualProgress, setManualProgress] = useState<number | null>(null);

  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [zoomedPart, setZoomedPart] = useState<string | null>(null);
  const [viewAngle, setViewAngle] = useState<'side' | 'front'>('side');
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [xrayMode, setXrayMode] = useState(false);
  const [muscleMode, setMuscleMode] = useState<MuscleLayerMode>('off');
  const [muscleOpacity, setMuscleOpacity] = useState(0.85);
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [showDiagramModal, setShowDiagramModal] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [showSimDrawer, setShowSimDrawer] = useState(false);
  const [flightVersion, setFlightVersion] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  const modeInfo = SWALLOWING_MODE_INFO[mode];
  const activePart = getSwallowingPartById(selectedPart);

  const hasActiveTools =
    muscleMode !== 'off' || explodeAmount > 0 || xrayMode || showAllLabels;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (zoomedPart || selectedPart)) {
        setZoomedPart(null);
        setSelectedPart(null);
        setViewAngle('side');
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
    setOpenMenu(null);
    if (nextMode !== 'explore') {
      setZoomedPart(null);
      setSelectedPart(null);
      setExplodeAmount(0);
      setXrayMode(false);
      setViewAngle('side');
      setShowSimDrawer(true);
      setFlightVersion((v) => v + 1);
    } else {
      setShowSimDrawer(false);
    }
  };

  const handleToggleZoomPart = (partId: string) => {
    setOpenMenu(null);
    if (mode !== 'explore') {
      setMode('explore');
      setShowSimDrawer(false);
    }
    if (zoomedPart === partId) {
      setZoomedPart(null);
      setSelectedPart(null);
      setViewAngle('side');
    } else {
      setSelectedPart(partId);
      setZoomedPart(partId);
      setViewAngle('side');
    }
    setFlightVersion((v) => v + 1);
  };

  const handleResetView = () => {
    setOpenMenu(null);
    setSelectedPart(null);
    setZoomedPart(null);
    setExplodeAmount(0);
    setXrayMode(false);
    setViewAngle('side');
    setFlightVersion((v) => v + 1);
  };

  const handleMuscleModeChange = (next: MuscleLayerMode) => {
    setMuscleMode(next);
    if (next === 'full' && muscleOpacity > 0.65) {
      setMuscleOpacity(0.55);
    } else if (next === 'cutaway' && muscleOpacity < 0.7) {
      setMuscleOpacity(0.9);
    }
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

  const displayProgress = manualProgress !== null ? manualProgress : liveProgress;
  const showRightDrawer = !!activePart || (mode !== 'explore' && showSimDrawer);

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden bg-[#F4F6F9]">
      {/* 100% Full-Screen Bright Clinical 3D Stage */}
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
            camera={{ position: [2.2, 0.06, 0.02], fov: 40, near: 0.05, far: 50 }}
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
              showPins={showAllLabels}
            />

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
      </div>

      {/* Minimal Top-Center Title Badge */}
      <div className="pointer-events-none absolute left-1/2 top-4 z-10 hidden -translate-x-1/2 sm:block">
        <div className="clinical-dock flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-[#0A2540]">
          <span>
            {language === 'si'
              ? 'අපිජිහ්විකාව 6.3'
              : language === 'ta'
                ? 'மூச்சுக்குழல் மூடி 6.3'
                : 'Epiglottis & Swallowing (Fig. 6.3)'}
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <span
            className={`font-semibold ${
              mode === 'breathing'
                ? 'text-[#0066CC]'
                : mode === 'swallowing'
                  ? 'text-emerald-700'
                  : mode === 'choking'
                    ? 'text-rose-600'
                    : 'text-slate-500'
            }`}
          >
            {modeInfo.badge[language]}
          </span>
        </div>
      </div>

      {/* Slim Left Studio Icon Rail */}
      <div className="absolute left-4 top-4 z-30 flex items-start gap-2.5">
        <div className="clinical-dock flex flex-col items-center gap-1 rounded-2xl p-1.5">
          {/* 1. Structures List Menu */}
          <button
            type="button"
            onClick={() => toggleMenu('parts')}
            className={railBtn(openMenu === 'parts')}
            title="Figure 6.3 Structures List"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* 2. Muscles, Explode, X-Ray & Labels Menu */}
          <button
            type="button"
            onClick={() => toggleMenu('tools')}
            className={railBtn(openMenu === 'tools')}
            title="Muscles, Explode, X-Ray & Labels"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {hasActiveTools && openMenu !== 'tools' && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          <div className="my-0.5 h-px w-6 bg-slate-200" />

          {/* 3. Live Simulations Menu (Explore / Breathing / Swallowing / Talking Risk) */}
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
            title="Live Animations (Breathing, Swallowing, Choking)"
          >
            <Activity className="h-4 w-4" />
          </button>

          {/* 4. Fig 6.3 2D Textbook Diagram */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setShowDiagramModal(true);
            }}
            className={railBtn(false)}
            title="Figure 6.3 2D Textbook Diagram"
          >
            <FileImage className="h-4 w-4 text-amber-600" />
          </button>

          {/* 5. Reset Side View */}
          <button
            type="button"
            onClick={handleResetView}
            className={railBtn(false)}
            title="Reset to Textbook Side View"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* POPOVER 1: Figure 6.3 Structures List */}
        {openMenu === 'parts' && (
          <div className="clinical-panel flex max-h-[calc(100vh-7rem)] w-72 flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
                Figure 6.3 Parts ({SWALLOWING_PARTS.length})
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
              {SWALLOWING_PARTS.map((part) => {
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

        {/* POPOVER 2: Head & Neck Muscular Layer, Explode, X-Ray & Labels */}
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
              {/* Head & Neck Muscular Layer */}
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                  <User className="h-3.5 w-3.5" /> Head &amp; Neck Muscles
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
                      onClick={() => handleMuscleModeChange(opt.id)}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        muscleMode === opt.id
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
              {mode === 'explore' && (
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
              )}

              {/* Toggles */}
              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setXrayMode((x) => !x)}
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
                  onClick={() => setShowAllLabels((s) => !s)}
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

        {/* POPOVER 3: Choose Activity / Simulation Mode */}
        {openMenu === 'sim' && (
          <div className="clinical-panel w-64 overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
                Simulation Mode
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
                  { id: 'explore', label: 'Explore 3D (Static)', icon: Compass, activeCls: 'bg-[#0066CC] text-white' },
                  { id: 'breathing', label: '1. Breathing (Open)', icon: Wind, activeCls: 'bg-sky-600 text-white' },
                  { id: 'swallowing', label: '2. Swallowing (Closed)', icon: Utensils, activeCls: 'bg-emerald-600 text-white' },
                  { id: 'choking', label: '3. Talking Risk (Choking)', icon: AlertTriangle, activeCls: 'bg-rose-600 text-white' },
                ] as { id: SwallowingMode; label: string; icon: React.ComponentType<{ className?: string }>; activeCls: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleModeSwitch(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                    mode === item.id
                      ? item.activeCls
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Compact Playback Scrubber (ONLY visible during live Breathing/Swallowing/Choking animations!) */}
      {mode !== 'explore' && (
        <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-20 flex justify-center px-3">
          <div className="clinical-dock pointer-events-auto flex items-center gap-2 rounded-full px-3.5 py-2">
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

      {/* Bottom-Left Quick Zoom View Flip (when zoomed into a separated part) */}
      {zoomedPart && (
        <div className="absolute bottom-4 left-4 z-20">
          <div className="clinical-dock flex items-center gap-1 rounded-xl p-1">
            <button
              type="button"
              onClick={() => {
                setViewAngle((a) => (a === 'side' ? 'front' : 'side'));
                setFlightVersion((v) => v + 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#EBF4FF] px-2.5 py-1.5 text-[11px] font-bold text-[#0066CC] hover:bg-[#0066CC] hover:text-white"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              {viewAngle === 'side' ? 'Side View' : 'Front View'}
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomedPart(null);
                setSelectedPart(null);
                setViewAngle('side');
                setFlightVersion((v) => v + 1);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 hover:text-[#0066CC]"
            >
              <ZoomOut className="h-3.5 w-3.5" /> Zoom Out
            </button>
          </div>
        </div>
      )}

      {/* Slide-In Right Detail Drawer (HIDDEN until a part is clicked or an animation is active!) */}
      {showRightDrawer && (
        <div className="pointer-events-none absolute bottom-4 right-4 top-4 z-30 flex w-[370px] max-w-[calc(100vw-2rem)]">
          <aside className="clinical-panel pointer-events-auto flex h-full w-full flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                  Grade 11 • Figure 6.3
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
                      {activePart.sinhalaTextbookLabel}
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
                          <ZoomIn className="h-3.5 w-3.5" /> Separate &amp; Zoom (+)
                        </>
                      )}
                    </button>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#0066CC]">
                      During Breathing
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {activePart.roleBreathing[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      During Swallowing
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-800">
                      {activePart.roleSwallowing[language]}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-slate-700">
                    {modeInfo.summary[language]}
                  </p>
                  <ul className="space-y-2">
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
                </>
              )}
            </div>
          </aside>
        </div>
      )}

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
