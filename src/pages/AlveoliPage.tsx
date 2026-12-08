import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  Activity,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Droplets,
  Eye,
  FastForward,
  FileImage,
  FlipHorizontal2,
  Layers,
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
  X,
  ZoomOut,
} from 'lucide-react';
import AlveolarClusterModel, {
  getClusterPartFocusCenter,
} from '../components/3d/AlveolarClusterModel';
import AlveolusGasExchangeModel, {
  getExchangePartFocusCenter,
} from '../components/3d/AlveolusGasExchangeModel';
import {
  ALVEOLI_EXPLANATION,
  ALVEOLI_LESSON_TITLE,
  ALVEOLI_SECTIONS,
  getAlveoliPartById,
  getAlveoliPartsBySection,
  type AlveoliSectionId,
  type AlveoliSimMode,
} from '../data/alveoliData';
import { useAppStore } from '../store/useAppStore';

type OpenMenu = 'parts' | 'tools' | 'sim' | null;

class AlveoliErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: string | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(err: Error) {
    return { error: err?.message ?? 'Failed to render 3D Alveoli Lesson' };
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

const SECTION_CAMERA_PRESETS: Record<
  AlveoliSectionId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  cluster: { pos: [0.16, 0.14, 3.65], target: [-0.06, 0.06, 0] },
  exchange: { pos: [0.14, 0.08, 3.55], target: [0.0, -0.02, 0] },
};

const AlveoliCameraRig: React.FC<{
  activeSection: AlveoliSectionId;
  zoomedPart: string | null;
  viewAngle: 'front' | 'side';
  explodeAmount: number;
  flightVersion: number;
}> = ({ activeSection, zoomedPart, viewAngle, explodeAmount, flightVersion }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const goalPos = useRef(new THREE.Vector3(...SECTION_CAMERA_PRESETS.cluster.pos));
  const goalTarget = useRef(new THREE.Vector3(...SECTION_CAMERA_PRESETS.cluster.target));
  const isFlying = useRef(false);

  useEffect(() => {
    if (zoomedPart) {
      const partMeta = getAlveoliPartById(zoomedPart);
      const center =
        activeSection === 'cluster'
          ? getClusterPartFocusCenter(zoomedPart, explodeAmount)
          : getExchangePartFocusCenter(zoomedPart, explodeAmount);
      const dist = partMeta?.zoomDistance ?? 2.0;
      goalTarget.current.copy(center);

      if (viewAngle === 'front') {
        goalPos.current.set(center.x + 0.14, center.y + 0.14, center.z + dist);
      } else {
        goalPos.current.set(center.x + dist * 0.82, center.y + 0.18, center.z + dist * 0.56);
      }
    } else {
      const preset = SECTION_CAMERA_PRESETS[activeSection];
      goalPos.current.set(...preset.pos);
      goalTarget.current.set(...preset.target);
    }
    isFlying.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection, zoomedPart, viewAngle, flightVersion]);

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
      minDistance={1.0}
      maxDistance={7.0}
    />
  );
};

export const AlveoliPage: React.FC = () => {
  const language = useAppStore((s) => s.language);

  // Unified lesson with selectable Section 1 ('cluster') or Section 2 ('exchange')
  const [activeSection, setActiveSection] = useState<AlveoliSectionId>('cluster');

  // Calm static Explore mode by default — user activates live gas diffusion on demand
  const [simMode, setSimMode] = useState<AlveoliSimMode>('explore');
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);

  // Visual inspection toggles
  const [cutaway, setCutaway] = useState(true);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [xrayMode, setXrayMode] = useState(false);
  const [showAllLabels, setShowAllLabels] = useState(false);

  // Selection, zoom & drawers (right drawer starts closed for full-screen 3D view)
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [zoomedPart, setZoomedPart] = useState<string | null>(null);
  const [viewAngle, setViewAngle] = useState<'front' | 'side'>('front');
  const [flightVersion, setFlightVersion] = useState(0);

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showDiagramModal, setShowDiagramModal] = useState(false);
  const [diagramTab, setDiagramTab] = useState<AlveoliSectionId>('cluster');
  const [speaking, setSpeaking] = useState(false);

  const sectionInfo = ALVEOLI_SECTIONS[activeSection];
  const sectionParts = useMemo(() => getAlveoliPartsBySection(activeSection), [activeSection]);
  const activePart = useMemo(() => getAlveoliPartById(selectedPart), [selectedPart]);

  const showRightDrawer = Boolean(activePart) || showExplanation;

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // ESC key cleanly closes modals, menus, explanation drawer, or zooms out
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showDiagramModal) {
        setShowDiagramModal(false);
      } else if (openMenu) {
        setOpenMenu(null);
      } else if (zoomedPart || selectedPart) {
        setZoomedPart(null);
        setSelectedPart(null);
        setViewAngle('front');
        setFlightVersion((v) => v + 1);
      } else if (showExplanation) {
        setShowExplanation(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showDiagramModal, openMenu, zoomedPart, selectedPart, showExplanation]);

  const handleSwitchSection = (nextSection: AlveoliSectionId) => {
    if (nextSection === activeSection) return;
    stopSpeech();
    setActiveSection(nextSection);
    setDiagramTab(nextSection);
    setSelectedPart(null);
    setZoomedPart(null);
    setViewAngle('front');
    setExplodeAmount(0);
    setFlightVersion((v) => v + 1);
  };

  const handleToggleZoomPart = (partId: string) => {
    stopSpeech();
    setOpenMenu(null);
    if (zoomedPart === partId) {
      setZoomedPart(null);
      setSelectedPart(null);
      setViewAngle('front');
      setFlightVersion((v) => v + 1);
    } else {
      setShowExplanation(false);
      setSelectedPart(partId);
      setZoomedPart(partId);
      setViewAngle('front');
      setFlightVersion((v) => v + 1);
    }
  };

  const handleZoomOut = () => {
    stopSpeech();
    setZoomedPart(null);
    setSelectedPart(null);
    setViewAngle('front');
    setFlightVersion((v) => v + 1);
  };

  const handleResetView = () => {
    stopSpeech();
    setZoomedPart(null);
    setSelectedPart(null);
    setViewAngle('front');
    setExplodeAmount(0);
    setXrayMode(false);
    setCutaway(true);
    setShowAllLabels(false);
    setSimMode('explore');
    setPlaying(true);
    setSpeed(1);
    setOpenMenu(null);
    setFlightVersion((v) => v + 1);
  };

  const toggleExplanation = () => {
    stopSpeech();
    setOpenMenu(null);
    if (showExplanation) {
      setShowExplanation(false);
    } else {
      setSelectedPart(null);
      if (zoomedPart) {
        setZoomedPart(null);
        setFlightVersion((v) => v + 1);
      }
      setShowExplanation(true);
    }
  };

  const toggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      stopSpeech();
      return;
    }

    let textToRead = '';
    if (activePart) {
      textToRead = `${activePart.name[language]}. ${activePart.structure[language]} ${activePart.gasExchangeRole[language]} ${activePart.examTip[language]}`;
    } else if (showExplanation) {
      const adaptationsText = ALVEOLI_EXPLANATION.adaptations
        .map((a) => a[language])
        .join('. ');
      textToRead = `${ALVEOLI_EXPLANATION.title[language]}. ${ALVEOLI_EXPLANATION.pathway[language]} ${ALVEOLI_EXPLANATION.o2Rule[language]} ${ALVEOLI_EXPLANATION.co2Rule[language]} ${ALVEOLI_EXPLANATION.respiratorySurface[language]} ${adaptationsText}`;
    } else {
      textToRead = `${sectionInfo.fullTitle[language]}. ${sectionInfo.shortDesc[language]}`;
    }

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = language === 'si' ? 'si-LK' : language === 'ta' ? 'ta-LK' : 'en-US';
    utterance.rate = 0.96;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const selectSimMode = (nextMode: AlveoliSimMode) => {
    setSimMode(nextMode);
    if (nextMode !== 'explore') {
      setPlaying(true);
    }
    setOpenMenu(null);
  };

  return (
    <div className="relative h-[calc(100vh-56px)] w-full overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F7F9FC] to-[#E8EFF7] select-none">
      {/* Full-Screen 3D Clinical Canvas */}
      <AlveoliErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: SECTION_CAMERA_PRESETS.cluster.pos, fov: 38 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
          onPointerMissed={() => {
            if (openMenu) {
              setOpenMenu(null);
            } else if (zoomedPart || selectedPart) {
              handleZoomOut();
            }
          }}
        >
          <color attach="background" args={['#F5F8FC']} />
          <ambientLight intensity={0.55} />
          <directionalLight
            position={[4.5, 6.0, 5.5]}
            intensity={1.3}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight position={[-4.5, 2.5, -3.5]} intensity={0.48} color="#dbeafe" />
          <pointLight position={[0, -2.5, 2.5]} intensity={0.28} color="#fff1f2" />

          <Environment resolution={256}>
            <Lightformer
              form="rect"
              intensity={1.6}
              position={[0, 5, 3]}
              scale={[8, 4, 1]}
              color="#ffffff"
            />
            <Lightformer
              form="circle"
              intensity={1.0}
              position={[-5, 2, 2]}
              scale={4}
              color="#e0f2fe"
            />
            <Lightformer
              form="circle"
              intensity={0.9}
              position={[5, -1, 2]}
              scale={4}
              color="#ffe4e6"
            />
          </Environment>

          <Suspense fallback={null}>
            {activeSection === 'cluster' ? (
              <AlveolarClusterModel
                simMode={simMode}
                playing={playing}
                speed={speed}
                cutaway={cutaway}
                explodeAmount={explodeAmount}
                xrayMode={xrayMode}
                showAllLabels={showAllLabels}
                selectedPart={selectedPart}
                zoomedPart={zoomedPart}
                language={language}
                onToggleZoomPart={handleToggleZoomPart}
              />
            ) : (
              <AlveolusGasExchangeModel
                simMode={simMode}
                playing={playing}
                speed={speed}
                cutaway={cutaway}
                explodeAmount={explodeAmount}
                xrayMode={xrayMode}
                showAllLabels={showAllLabels}
                selectedPart={selectedPart}
                zoomedPart={zoomedPart}
                language={language}
                onToggleZoomPart={handleToggleZoomPart}
              />
            )}

            <ContactShadows
              position={[0, -1.28, 0]}
              opacity={0.28}
              scale={6.5}
              blur={2.4}
              far={3.5}
              color="#1e293b"
            />
          </Suspense>

          <AlveoliCameraRig
            activeSection={activeSection}
            zoomedPart={zoomedPart}
            viewAngle={viewAngle}
            explodeAmount={explodeAmount}
            flightVersion={flightVersion}
          />
        </Canvas>
      </AlveoliErrorBoundary>

      {/* Top Responsive Header Bar: Lesson Title | 2-Section Switcher | Explanation Button */}
      <div
        className={`pointer-events-none absolute left-4 top-3 z-20 flex flex-wrap items-center justify-between gap-2 transition-all duration-300 ${
          showRightDrawer ? 'right-4 lg:right-[404px]' : 'right-4'
        }`}
      >
        {/* Left: Compact Lesson Badge */}
        <div className="clinical-dock pointer-events-auto flex items-center gap-2 rounded-2xl px-3.5 py-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0066CC] to-[#0EA5E9] text-white shadow-sm">
            <Wind className="h-4 w-4" />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
              {language === 'si'
                ? '11 ශ්‍රේණිය • කොටස් 2ක පාඩම'
                : language === 'ta'
                  ? 'தரம் 11 • 2 பகுதிப் பாடம்'
                  : 'Grade 11 • 2-Section 3D Lesson'}
            </div>
            <h1 className="truncate text-xs font-extrabold text-[#0A2540] sm:text-sm">
              {ALVEOLI_LESSON_TITLE[language]}
            </h1>
          </div>
        </div>

        {/* Center: Prominent 2-Section Selector Pill */}
        <div
          className="clinical-dock pointer-events-auto flex items-center gap-1 rounded-2xl p-1"
          role="tablist"
          aria-label="Select lesson section"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'cluster'}
            onClick={() => handleSwitchSection('cluster')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-extrabold transition sm:text-xs ${
              activeSection === 'cluster'
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A2540]'
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" />
            <span>{ALVEOLI_SECTIONS.cluster.tabLabel[language]}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'exchange'}
            onClick={() => handleSwitchSection('exchange')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-extrabold transition sm:text-xs ${
              activeSection === 'exchange'
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A2540]'
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
            <span>{ALVEOLI_SECTIONS.exchange.tabLabel[language]}</span>
          </button>
        </div>

        {/* Right: Clickable Lesson Explanation Button */}
        <button
          type="button"
          onClick={toggleExplanation}
          className={`clinical-dock pointer-events-auto inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition ${
            showExplanation
              ? 'border-[#0066CC] bg-[#0066CC] text-white shadow-md'
              : 'text-[#0A2540] hover:border-[#0066CC]/40 hover:bg-[#EBF4FF] hover:text-[#0066CC]'
          }`}
          title="Open complete O/L Gas Exchange lesson notes & adaptations"
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>{ALVEOLI_EXPLANATION.buttonLabel[language]}</span>
        </button>
      </div>

      {/* Slim Left Vertical Icon Rail */}
      <div className="absolute left-4 top-1/2 z-30 flex -translate-y-1/2 items-start gap-2.5">
        <div className="clinical-dock flex flex-col items-center gap-1.5 rounded-2xl p-1.5">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'parts' ? null : 'parts'))}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
              openMenu === 'parts'
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0066CC]'
            }`}
            title="Sections & Clickable Parts"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'tools' ? null : 'tools'))}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
              openMenu === 'tools' || explodeAmount > 0 || xrayMode || showAllLabels
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0066CC]'
            }`}
            title="Layers, Cutaway, Explode & X-Ray Tools"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'sim' ? null : 'sim'))}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
              openMenu === 'sim' || simMode !== 'explore'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-emerald-700'
            }`}
            title="Live O₂ / CO₂ Gas Diffusion Simulation"
          >
            <Play className="h-4 w-4" />
          </button>

          <div className="my-0.5 h-px w-6 bg-slate-200" />

          <button
            type="button"
            onClick={toggleExplanation}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
              showExplanation
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0066CC]'
            }`}
            title={ALVEOLI_EXPLANATION.buttonLabel[language]}
          >
            <BookOpen className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setDiagramTab(activeSection);
              setShowDiagramModal(true);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-[#0066CC]"
            title="2D Reference Diagrams (Both Sections)"
          >
            <FileImage className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleResetView}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-rose-600"
            title="Reset 3D View"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* Popover Panel: Sections & Parts */}
        {openMenu === 'parts' && (
          <div className="clinical-panel w-72 rounded-2xl p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                {language === 'si'
                  ? 'කොටස් සහ අවයව'
                  : language === 'ta'
                    ? 'பகுதிகள் & உறுப்புகள்'
                    : 'Sections & 3D Parts'}
              </span>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Quick Section Toggle Inside Menu */}
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              {(['cluster', 'exchange'] as AlveoliSectionId[]).map((secId, idx) => (
                <button
                  key={secId}
                  type="button"
                  onClick={() => handleSwitchSection(secId)}
                  className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition ${
                    activeSection === secId
                      ? 'bg-white text-[#0066CC] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {idx === 0
                    ? language === 'si'
                      ? '1. වාතකෝෂ'
                      : language === 'ta'
                        ? '1. கொத்துகள்'
                        : '1. Sacs Cluster'
                    : language === 'si'
                      ? '2. වායු හුවමාරුව'
                      : language === 'ta'
                        ? '2. பரிமாற்றம்'
                        : '2. Gas Exchange'}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              {sectionParts.map((part) => {
                const isActive = zoomedPart === part.id || selectedPart === part.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => handleToggleZoomPart(part.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-bold transition ${
                      isActive
                        ? 'bg-[#EBF4FF] text-[#0066CC]'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-slate-300"
                      style={{ backgroundColor: part.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{part.name[language]}</div>
                      <div className="truncate text-[10px] font-medium text-slate-400">
                        {part.sinhalaTerm}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Popover Panel: Layers, Cutaway, Explode & X-Ray Tools */}
        {openMenu === 'tools' && (
          <div className="clinical-panel w-72 space-y-3 rounded-2xl p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                3D View &amp; Layer Tools
              </span>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {activeSection === 'cluster'
                  ? 'Alveolar Sac Cutaway'
                  : 'Alveolus Cross-Section'}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setCutaway(true)}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    cutaway
                      ? 'bg-[#0066CC] text-white shadow-sm'
                      : 'bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Cutaway Open
                </button>
                <button
                  type="button"
                  onClick={() => setCutaway(false)}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    !cutaway
                      ? 'bg-[#0066CC] text-white shadow-sm'
                      : 'bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Full 360° Sac
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-[#0066CC]" />
                  Explode Layers
                </span>
                <span className="text-[#0066CC]">{Math.round(explodeAmount * 100)}%</span>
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
              <p className="mt-1 text-[10px] text-slate-500">
                {activeSection === 'cluster'
                  ? 'Peels the blood capillary mesh & sacs apart for clear inspection.'
                  : 'Separates the capillary loop below the alveolus wall.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setXrayMode((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                  xrayMode
                    ? 'border-[#0066CC] bg-[#EBF4FF] text-[#0066CC]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Eye className="h-3.5 w-3.5" /> X-Ray
              </button>

              <button
                type="button"
                onClick={() => setShowAllLabels((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                  showAllLabels
                    ? 'border-[#0066CC] bg-[#EBF4FF] text-[#0066CC]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Tag className="h-3.5 w-3.5" /> All Labels
              </button>
            </div>
          </div>
        )}

        {/* Popover Panel: Live Gas Diffusion Simulations */}
        {openMenu === 'sim' && (
          <div className="clinical-panel w-72 space-y-2 rounded-2xl p-3.5">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                Live Gas Exchange Flow
              </span>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {(
              [
                {
                  id: 'explore',
                  label: 'Explore Only (Static)',
                  desc: 'Calm static 3D model for clean part inspection',
                  badgeColor: 'bg-slate-100 text-slate-600',
                },
                {
                  id: 'both',
                  label: 'Live Gas Exchange (O₂ + CO₂/H₂O)',
                  desc:
                    activeSection === 'cluster'
                      ? 'Airflow into alveoli + O₂ / CO₂ exchange'
                      : 'RBCs shift dark blue → crimson red with live O₂ & CO₂',
                  badgeColor: 'bg-emerald-100 text-emerald-700',
                },
                {
                  id: 'o2_only',
                  label: 'O₂ Diffusion Into Blood Only',
                  desc: 'Highlight Oxygen (O₂) diffusing from alveolus → capillary',
                  badgeColor: 'bg-rose-100 text-rose-700',
                },
                {
                  id: 'co2_only',
                  label: 'CO₂ & Water Vapour Out Only',
                  desc: 'Highlight CO₂ + water vapour diffusing capillary → alveolus',
                  badgeColor: 'bg-sky-100 text-sky-700',
                },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSimMode(item.id)}
                className={`w-full rounded-xl border p-2.5 text-left transition ${
                  simMode === item.id
                    ? 'border-[#0066CC] bg-[#EBF4FF]'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#0A2540]">{item.label}</span>
                  {simMode === item.id && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.badgeColor}`}>
                      Active
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{item.desc}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Center Controls: Either Quiet Explore Pill OR Live Simulation Playback Bar */}
      <div
        className={`pointer-events-none absolute bottom-4 left-4 z-20 flex justify-center transition-all duration-300 ${
          showRightDrawer ? 'right-4 lg:right-[404px]' : 'right-4'
        }`}
      >
        {simMode === 'explore' ? (
          <div className="clinical-dock pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-full px-3.5 py-1.5">
            <span className="text-[11px] font-semibold text-slate-600">
              {language === 'si'
                ? '3D කොටසක් මත ක්ලික් කර පරීක්ෂා කරන්න'
                : language === 'ta'
                  ? 'ஆராய எந்த 3D பகுதியையும் கிளிக் செய்க'
                  : 'Click any 3D part to inspect • Drag to rotate'}
            </span>
            <span className="hidden h-3.5 w-px bg-slate-200 sm:inline-block" />
            <button
              type="button"
              onClick={() => setCutaway((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                cutaway
                  ? 'bg-[#EBF4FF] text-[#0066CC] ring-1 ring-[#0066CC]/30 hover:bg-[#0066CC] hover:text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              title="Toggle open cutaway cross-section vs full 360° sac"
            >
              {cutaway ? 'Cutaway: Open' : 'Cutaway: Closed'}
            </button>
            <button
              type="button"
              onClick={() => selectSimMode('both')}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <Play className="h-3 w-3" />
              {activeSection === 'cluster'
                ? language === 'si'
                  ? 'වායු ගමන බලන්න'
                  : language === 'ta'
                    ? 'காற்றோட்டம் பார்'
                    : 'Animate Airflow'
                : language === 'si'
                  ? 'වායු හුවමාරුව සජීවීව බලන්න'
                  : language === 'ta'
                    ? 'வாயுப் பரிமாற்றம் பார்'
                    : 'Start Live Gas Exchange'}
            </button>
          </div>
        ) : (
          <div className="clinical-dock pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl px-3.5 py-2 sm:rounded-full">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1 rounded-full bg-[#0066CC] px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#0052A3]"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Pause' : 'Resume'}
            </button>

            <div className="flex items-center gap-1 rounded-full bg-slate-100 p-0.5">
              {(
                [
                  { id: 'both', label: 'O₂ + CO₂', activeCls: 'bg-emerald-600 text-white' },
                  { id: 'o2_only', label: 'O₂ In', activeCls: 'bg-rose-600 text-white' },
                  { id: 'co2_only', label: 'CO₂ + H₂O Out', activeCls: 'bg-sky-600 text-white' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setSimMode(f.id);
                    setPlaying(true);
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    simMode === f.id ? `${f.activeCls} shadow-sm` : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600">
              <FastForward className="h-3 w-3 text-[#0066CC]" />
              {[0.5, 1, 1.5].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`rounded-full px-1.5 py-0.5 transition ${
                    speed === sp ? 'bg-white text-[#0066CC] shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSimMode('explore')}
              className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-rose-300 hover:text-rose-700"
            >
              Stop
            </button>
          </div>
        )}
      </div>

      {/* Bottom-Left Quick Zoom Controls (visible only when zoomed into a 3D part) */}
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
              onClick={handleZoomOut}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 hover:text-[#0066CC]"
            >
              <ZoomOut className="h-3.5 w-3.5" /> Zoom Out
            </button>
          </div>
        </div>
      )}

      {/* Slide-In Right Detail Drawer (HIDDEN by default — opens when clicking a 3D part OR Lesson Explanation) */}
      {showRightDrawer && (
        <div className="pointer-events-none absolute bottom-4 right-4 top-4 z-30 flex w-[380px] max-w-[calc(100vw-2rem)]">
          <aside className="clinical-panel pointer-events-auto flex h-full w-full flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                  {activePart
                    ? activeSection === 'cluster'
                      ? 'Section 1 • Alveolar Sacs & Capillaries'
                      : 'Section 2 • Gas Exchange in an Alveolus'
                    : 'Grade 11 O/L • Complete Notes'}
                </div>
                <h2 className="truncate text-base font-extrabold text-[#0A2540]">
                  {activePart
                    ? activePart.name[language]
                    : ALVEOLI_EXPLANATION.title[language]}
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
                    stopSpeech();
                    if (activePart) {
                      handleZoomOut();
                    } else {
                      setShowExplanation(false);
                    }
                  }}
                  className="rounded-lg border border-slate-200 bg-white p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  title="Close panel"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3.5 overflow-y-auto px-5 py-4">
              {activePart ? (
                <>
                  <div className="rounded-xl border border-sky-200 bg-sky-50/75 p-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-slate-300"
                        style={{ backgroundColor: activePart.color }}
                      />
                      <span className="text-xs font-extrabold text-[#0A2540]">
                        {activePart.subtitle[language]}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] font-semibold text-[#0066CC]">
                      {activePart.sinhalaTerm}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Structure &amp; Location
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {activePart.structure[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                      <Activity className="h-3.5 w-3.5" /> Role in Gas Exchange
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-950">
                      {activePart.gasExchangeRole[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                      <Sparkles className="h-3.5 w-3.5" /> O/L Exam Key Point
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-amber-950">
                      {activePart.examTip[language]}
                    </p>
                  </div>

                  {/* Seamless Section-to-Section Microscope Jump */}
                  {activeSection === 'cluster' &&
                    (activePart.id === 'alveoli' || activePart.id === 'alveolar_sacs') && (
                      <button
                        type="button"
                        onClick={() => handleSwitchSection('exchange')}
                        className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-[#0066CC] to-[#0EA5E9] px-4 py-3 text-left text-xs font-extrabold text-white shadow-sm transition hover:brightness-105"
                      >
                        <span>
                          {language === 'si'
                            ? 'තනි ගර්තයක් තුළ වායු හුවමාරුව බලන්න (කොටස 2)'
                            : language === 'ta'
                              ? 'ஒற்றை சிற்றறை வாயுப் பரிமாற்றத்திற்குச் செல்லவும் (பகுதி 2)'
                              : 'Zoom Inside a Single Alveolus → Section 2'}
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </button>
                    )}

                  {activeSection === 'exchange' && activePart.id === 'alveolar_wall' && (
                    <button
                      type="button"
                      onClick={() => handleSwitchSection('cluster')}
                      className="flex w-full items-center justify-between rounded-xl border border-[#0066CC]/30 bg-[#EBF4FF] px-4 py-2.5 text-left text-xs font-extrabold text-[#0066CC] transition hover:bg-[#0066CC] hover:text-white"
                    >
                      <span>
                        {language === 'si'
                          ? 'වාතකෝෂ සමූහය වෙත ආපසු යන්න (කොටස 1)'
                          : language === 'ta'
                            ? 'சிற்றறைக் கொத்திற்குத் திரும்புக (பகுதி 1)'
                            : 'Zoom Out to Alveolar Sacs Cluster → Section 1'}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </button>
                  )}
                </>
              ) : (
                /* COMPLETE LESSON EXPLANATION VIEW */
                <>
                  {/* 1. Airway Pathway */}
                  <div className="rounded-xl border border-[#0066CC]/20 bg-[#EBF4FF] p-3.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                      {language === 'si'
                        ? '1. වාතය ගර්ත වෙත ළඟා වන මාර්ගය'
                        : language === 'ta'
                          ? '1. காற்று சிற்றறைகளை அடையும் பாதை'
                          : '1. Pathway of Inhaled Air to Alveoli'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {ALVEOLI_EXPLANATION.pathway[language]}
                    </p>
                  </div>

                  {/* 2. O2 Diffusion Into Blood */}
                  <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-700">
                      <Wind className="h-3.5 w-3.5" />
                      {language === 'si'
                        ? '2. ඔක්සිජන් (O₂) රුධිරයට විසරණය'
                        : language === 'ta'
                          ? '2. ஒட்சிசன் (O₂) குருதிக்குள் பரவுதல்'
                          : '2. Oxygen (O₂) Diffusion Into Blood'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-rose-950">
                      {ALVEOLI_EXPLANATION.o2Rule[language]}
                    </p>
                  </div>

                  {/* 3. CO2 & Water Vapour Diffusion Out */}
                  <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-800">
                      <Droplets className="h-3.5 w-3.5" />
                      {language === 'si'
                        ? '3. CO₂ හා ජල වාෂ්ප පිටතට විසරණය'
                        : language === 'ta'
                          ? '3. CO₂ & நீராவி வெளியே பரவுதல்'
                          : '3. CO₂ & Water Vapour Diffusion Out'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-sky-950">
                      {ALVEOLI_EXPLANATION.co2Rule[language]}
                    </p>
                  </div>

                  {/* 4. Respiratory Surface Definition */}
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                      <Sparkles className="h-3.5 w-3.5" />
                      {language === 'si'
                        ? '4. ශ්වසන පෘෂ්ඨය (O/L අනිවාර්ය කරුණ)'
                        : language === 'ta'
                          ? '4. சுவாச மேற்பரப்பு (முக்கியம்)'
                          : '4. Respiratory Surface (Key O/L Definition)'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-amber-950">
                      {ALVEOLI_EXPLANATION.respiratorySurface[language]}
                    </p>
                  </div>

                  {/* 5. 4 Adaptations of Alveoli */}
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                    <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                      {language === 'si'
                        ? '5. කාර්යක්ෂම වායු හුවමාරුව සඳහා ගර්තවල අනුවර්තන'
                        : language === 'ta'
                          ? '5. சிற்றறைகளின் 4 முக்கிய தகவமைப்புகள்'
                          : '5. Four Adaptations of Alveoli for Fast Diffusion'}
                    </div>
                    <ul className="space-y-2">
                      {ALVEOLI_EXPLANATION.adaptations.map((ad, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs leading-relaxed text-emerald-950"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{ad[language]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Quick Switch Buttons Between the Two Sections */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Switch 3D View Section
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSwitchSection('cluster')}
                        className={`rounded-lg px-2.5 py-2 text-[11px] font-bold transition ${
                          activeSection === 'cluster'
                            ? 'bg-[#0066CC] text-white shadow-sm'
                            : 'bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        1. Sacs &amp; Capillaries
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchSection('exchange')}
                        className={`rounded-lg px-2.5 py-2 text-[11px] font-bold transition ${
                          activeSection === 'exchange'
                            ? 'bg-[#0066CC] text-white shadow-sm'
                            : 'bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        2. Single Alveolus
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* 2D Reference Diagram Modal (With Tabs for Both Sections!) */}
      {showDiagramModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2540]/45 p-4 backdrop-blur-sm"
          onClick={() => setShowDiagramModal(false)}
        >
          <div
            className="clinical-panel relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-extrabold text-[#0A2540]">
                  {ALVEOLI_SECTIONS[diagramTab].fullTitle[language]}
                </h3>
                <p className="text-xs text-slate-500">
                  2D Textbook Reference Diagrams • Switch between Section 1 &amp; Section 2
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-xl bg-slate-200/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => setDiagramTab('cluster')}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      diagramTab === 'cluster'
                        ? 'bg-white text-[#0066CC] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    1. Sacs &amp; Capillaries
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiagramTab('exchange')}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      diagramTab === 'exchange'
                        ? 'bg-white text-[#0066CC] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    2. Gas Exchange
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDiagramModal(false)}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="overflow-auto bg-[#F8FAFC] p-4">
              <img
                src={ALVEOLI_SECTIONS[diagramTab].diagramPath}
                alt={ALVEOLI_SECTIONS[diagramTab].fullTitle.en}
                className="mx-auto max-h-[68vh] w-full rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlveoliPage;
