import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Droplets,
  Eye,
  FastForward,
  FileImage,
  Filter,
  FlipHorizontal2,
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
  ZoomOut,
} from 'lucide-react';
import KidneySectionModel, {
  getKidneyLSFocusCenter,
} from '../components/3d/KidneySectionModel';
import NephronDetailModel, {
  getNephronDetailFocusCenter,
} from '../components/3d/NephronDetailModel';
import NephronWedgeModel, {
  getNephronWedgeFocusCenter,
} from '../components/3d/NephronWedgeModel';
import {
  KIDNEY_EXPLANATION,
  KIDNEY_LESSON_TITLE,
  KIDNEY_SECTIONS,
  getKidneyPartById,
  getKidneyPartsBySection,
  type KidneySectionId,
  type KidneySimMode,
} from '../data/kidneyData';
import { useAppStore } from '../store/useAppStore';

type OpenMenu = 'parts' | 'tools' | 'sim' | null;

class KidneyErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: string | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(err: Error) {
    return { error: err?.message ?? 'Failed to render 3D Kidney Lesson' };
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
  KidneySectionId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  kidney_ls: { pos: [0.18, 0.05, 3.65], target: [0.02, -0.04, 0] },
  nephron_wedge: { pos: [0.14, 0.1, 3.55], target: [0.0, 0.02, 0] },
  nephron_detail: { pos: [0.08, 0.04, 3.65], target: [-0.06, -0.02, 0] },
};

const KidneyCameraRig: React.FC<{
  activeSection: KidneySectionId;
  zoomedPart: string | null;
  viewAngle: 'front' | 'side';
  explodeAmount: number;
  flightVersion: number;
}> = ({ activeSection, zoomedPart, viewAngle, explodeAmount, flightVersion }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const goalPos = useRef(new THREE.Vector3(...SECTION_CAMERA_PRESETS.kidney_ls.pos));
  const goalTarget = useRef(new THREE.Vector3(...SECTION_CAMERA_PRESETS.kidney_ls.target));
  const isFlying = useRef(false);

  useEffect(() => {
    if (zoomedPart) {
      const partMeta = getKidneyPartById(zoomedPart);
      const center =
        activeSection === 'kidney_ls'
          ? getKidneyLSFocusCenter(zoomedPart, explodeAmount)
          : activeSection === 'nephron_wedge'
            ? getNephronWedgeFocusCenter(zoomedPart, explodeAmount)
            : getNephronDetailFocusCenter(zoomedPart, explodeAmount);
      const dist = partMeta?.zoomDistance ?? 2.0;
      goalTarget.current.copy(center);

      if (viewAngle === 'front') {
        goalPos.current.set(center.x + 0.14, center.y + 0.12, center.z + dist);
      } else {
        goalPos.current.set(center.x + dist * 0.82, center.y + 0.16, center.z + dist * 0.56);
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

export const KidneyLessonPage: React.FC = () => {
  const language = useAppStore((s) => s.language);

  const [activeSection, setActiveSection] = useState<KidneySectionId>('kidney_ls');
  const [simMode, setSimMode] = useState<KidneySimMode>('explore');
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);

  const [cutaway, setCutaway] = useState(true);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [xrayMode, setXrayMode] = useState(false);
  const [showAllLabels, setShowAllLabels] = useState(false);

  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [zoomedPart, setZoomedPart] = useState<string | null>(null);
  const [viewAngle, setViewAngle] = useState<'front' | 'side'>('front');
  const [flightVersion, setFlightVersion] = useState(0);

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showDiagramModal, setShowDiagramModal] = useState(false);
  const [diagramTab, setDiagramTab] = useState<KidneySectionId>('kidney_ls');
  const [speaking, setSpeaking] = useState(false);

  const sectionInfo = KIDNEY_SECTIONS[activeSection];
  const sectionParts = useMemo(() => getKidneyPartsBySection(activeSection), [activeSection]);
  const activePart = useMemo(() => getKidneyPartById(selectedPart), [selectedPart]);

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

  const handleSwitchSection = (nextSection: KidneySectionId) => {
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
      textToRead = `${activePart.name[language]}. ${activePart.structure[language]} ${activePart.excretionRole[language]} ${activePart.examTip[language]}`;
    } else if (showExplanation) {
      const factsText = KIDNEY_EXPLANATION.keyFacts.map((f) => f[language]).join('. ');
      textToRead = `${KIDNEY_EXPLANATION.title[language]}. ${KIDNEY_EXPLANATION.longitudinalSummary[language]} ${KIDNEY_EXPLANATION.nephronArrangement[language]} ${KIDNEY_EXPLANATION.ultrafiltration[language]} ${KIDNEY_EXPLANATION.reabsorption[language]} ${factsText}`;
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

  const selectSimMode = (nextMode: KidneySimMode) => {
    setSimMode(nextMode);
    if (nextMode !== 'explore') {
      setPlaying(true);
    }
    setOpenMenu(null);
  };

  return (
    <div className="relative h-[calc(100vh-56px)] w-full overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F7F9FC] to-[#E8EFF7] select-none">
      {/* Full-Screen 3D Clinical Canvas */}
      <KidneyErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: SECTION_CAMERA_PRESETS.kidney_ls.pos, fov: 38 }}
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
            {activeSection === 'kidney_ls' ? (
              <KidneySectionModel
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
            ) : activeSection === 'nephron_wedge' ? (
              <NephronWedgeModel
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
              <NephronDetailModel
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
              position={[0, -1.34, 0]}
              opacity={0.28}
              scale={6.5}
              blur={2.4}
              far={3.5}
              color="#1e293b"
            />
          </Suspense>

          <KidneyCameraRig
            activeSection={activeSection}
            zoomedPart={zoomedPart}
            viewAngle={viewAngle}
            explodeAmount={explodeAmount}
            flightVersion={flightVersion}
          />
        </Canvas>
      </KidneyErrorBoundary>

      {/* Top Responsive Header Bar: Lesson Title | 3-Section Switcher | Explanation Button */}
      <div
        className={`pointer-events-none absolute left-4 top-3 z-20 flex flex-wrap items-center justify-between gap-2 transition-all duration-300 ${
          showRightDrawer ? 'right-4 lg:right-[404px]' : 'right-4'
        }`}
      >
        <div className="clinical-dock pointer-events-auto flex items-center gap-2 rounded-2xl px-3.5 py-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 text-white shadow-sm">
            <Droplets className="h-4 w-4" />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
              {language === 'si'
                ? '11 ශ්‍රේණිය • කොටස් 3ක පාඩම'
                : language === 'ta'
                  ? 'தரம் 11 • 3 பகுதிப் பாடம்'
                  : 'Grade 11 • 3-Section 3D Lesson'}
            </div>
            <h1 className="truncate text-xs font-extrabold text-[#0A2540] sm:text-sm">
              {KIDNEY_LESSON_TITLE[language]}
            </h1>
          </div>
        </div>

        {/* Center: Prominent 3-Section Selector Pill */}
        <div
          className="clinical-dock pointer-events-auto flex flex-wrap items-center gap-1 rounded-2xl p-1"
          role="tablist"
          aria-label="Select lesson section"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'kidney_ls'}
            onClick={() => handleSwitchSection('kidney_ls')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold transition ${
              activeSection === 'kidney_ls'
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A2540]'
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" />
            <span>{KIDNEY_SECTIONS.kidney_ls.tabLabel[language]}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'nephron_wedge'}
            onClick={() => handleSwitchSection('nephron_wedge')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold transition ${
              activeSection === 'nephron_wedge'
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A2540]'
            }`}
          >
            <Microscope className="h-3.5 w-3.5 shrink-0" />
            <span>{KIDNEY_SECTIONS.nephron_wedge.tabLabel[language]}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'nephron_detail'}
            onClick={() => handleSwitchSection('nephron_detail')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold transition ${
              activeSection === 'nephron_detail'
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A2540]'
            }`}
          >
            <Filter className="h-3.5 w-3.5 shrink-0" />
            <span>{KIDNEY_SECTIONS.nephron_detail.tabLabel[language]}</span>
          </button>
        </div>

        {/* Right: Lesson Explanation Button */}
        <button
          type="button"
          onClick={toggleExplanation}
          className={`clinical-dock pointer-events-auto inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition ${
            showExplanation
              ? 'border-[#0066CC] bg-[#0066CC] text-white shadow-md'
              : 'text-[#0A2540] hover:border-[#0066CC]/40 hover:bg-[#EBF4FF] hover:text-[#0066CC]'
          }`}
          title="Open complete O/L Kidney & Nephron study notes"
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>{KIDNEY_EXPLANATION.buttonLabel[language]}</span>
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
            title="Cutaway, Explode, X-Ray & Labels"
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
            title="Live Blood Filtration & Urine Flow Simulation"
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
            title={KIDNEY_EXPLANATION.buttonLabel[language]}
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
            title="2D Reference Diagrams (Fig. 6.13, 6.14 & 6.15)"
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
                  ? 'කොටස් සහ ව්‍යුහ'
                  : language === 'ta'
                    ? 'பகுதிகள் & அமைப்புகள்'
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

            <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
              {(['kidney_ls', 'nephron_wedge', 'nephron_detail'] as KidneySectionId[]).map(
                (secId, idx) => (
                  <button
                    key={secId}
                    type="button"
                    onClick={() => handleSwitchSection(secId)}
                    className={`rounded-lg px-1.5 py-1.5 text-[10.5px] font-bold transition ${
                      activeSection === secId
                        ? 'bg-white text-[#0066CC] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {idx === 0
                      ? '1. 6.13'
                      : idx === 1
                        ? '2. 6.14'
                        : '3. 6.15'}
                  </button>
                )
              )}
            </div>

            <div className="max-h-[55vh] space-y-1 overflow-y-auto pr-0.5">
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
                {activeSection === 'kidney_ls'
                  ? 'Kidney Longitudinal Cutaway'
                  : activeSection === 'nephron_wedge'
                    ? 'Bowman’s Capsule & Lobe Cutaway'
                    : 'Bowman’s Capsule (Fig. 6.15)'}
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
                  Closed Outer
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
                {activeSection === 'kidney_ls'
                  ? 'Separates capsule, cortex, renal pyramids, pelvis, and vessels.'
                  : activeSection === 'nephron_wedge'
                    ? 'Lifts nephrons & blood vessels clear of the cortex & medulla.'
                    : 'Peels the vascular capillary net forward away from the tubule.'}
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

        {/* Popover Panel: Live Blood Filtration & Urine Flow Simulation */}
        {openMenu === 'sim' && (
          <div className="clinical-panel w-72 space-y-2 rounded-2xl p-3.5">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                Live Filtration &amp; Urine Flow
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
                  desc: 'Calm static 3D anatomy for clean part inspection',
                  badgeColor: 'bg-slate-100 text-slate-600',
                },
                {
                  id: 'both',
                  label: 'Blood Flow + Urine Formation',
                  desc:
                    activeSection === 'kidney_ls'
                      ? 'Blood via renal vessels + urine draining down pyramids -> ureter'
                      : activeSection === 'nephron_wedge'
                        ? 'Glomerular blood + filtrate concentrating into golden urine'
                        : 'Glomerular ultrafiltration + selective reabsorption + urine flow',
                  badgeColor: 'bg-emerald-100 text-emerald-700',
                },
                {
                  id: 'blood_only',
                  label: 'Renal Blood Flow Only',
                  desc: 'Red arterial inflow -> cortex/glomeruli -> blue venous return',
                  badgeColor: 'bg-rose-100 text-rose-700',
                },
                {
                  id: 'urine_only',
                  label: 'Urine Pathway Only',
                  desc:
                    activeSection === 'kidney_ls'
                      ? 'Pyramids -> Renal Pelvis -> down the Ureter'
                      : activeSection === 'nephron_wedge'
                        ? 'Bowman’s capsule -> Loop of Henle -> Collecting Duct -> Calyx'
                        : 'Bowman’s capsule -> PCT -> Loop of Henle -> DCT -> Collecting Duct',
                  badgeColor: 'bg-amber-100 text-amber-800',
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

      {/* Bottom Center Controls */}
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
              title="Toggle open cutaway vs closed outer tissue"
            >
              {cutaway ? 'Cutaway: Open' : 'Cutaway: Closed'}
            </button>
            <button
              type="button"
              onClick={() => selectSimMode('both')}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <Play className="h-3 w-3" />
              {language === 'si'
                ? 'රුධිර හා මූත්‍ර ගමන බලන්න'
                : language === 'ta'
                  ? 'குருதி & சிறுநீர் ஓட்டம் பார்'
                  : 'Animate Filtration & Flow'}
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
                  { id: 'both', label: 'Blood + Urine', activeCls: 'bg-emerald-600 text-white' },
                  { id: 'blood_only', label: 'Blood Flow', activeCls: 'bg-rose-600 text-white' },
                  { id: 'urine_only', label: 'Urine Path', activeCls: 'bg-amber-600 text-white' },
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

      {/* Bottom-Left Quick Zoom Controls */}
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

      {/* Slide-In Right Detail Drawer */}
      {showRightDrawer && (
        <div className="pointer-events-none absolute bottom-4 right-4 top-4 z-30 flex w-[380px] max-w-[calc(100vw-2rem)]">
          <aside className="clinical-panel pointer-events-auto flex h-full w-full flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                  {activePart
                    ? activeSection === 'kidney_ls'
                      ? 'Section 1 • Kidney L.S. (Fig. 6.13)'
                      : activeSection === 'nephron_wedge'
                        ? 'Section 2 • Nephrons in Kidney (Fig. 6.14)'
                        : 'Section 3 • Nephron & Filtration (Fig. 6.15)'
                    : 'Grade 11 O/L • Complete Notes'}
                </div>
                <h2 className="truncate text-base font-extrabold text-[#0A2540]">
                  {activePart
                    ? activePart.name[language]
                    : KIDNEY_EXPLANATION.title[language]}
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
                      <Activity className="h-3.5 w-3.5" /> Role in Excretion
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-950">
                      {activePart.excretionRole[language]}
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
                  {activeSection === 'kidney_ls' &&
                    (activePart.id === 'renal_cortex' || activePart.id === 'renal_pyramids') && (
                      <button
                        type="button"
                        onClick={() => handleSwitchSection('nephron_wedge')}
                        className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-[#0066CC] to-[#0EA5E9] px-4 py-3 text-left text-xs font-extrabold text-white shadow-sm transition hover:brightness-105"
                      >
                        <span>
                          {language === 'si'
                            ? 'බාහිකය හා මජ්ජාව තුළ වෘක්කාණු බලන්න (6.14)'
                            : language === 'ta'
                              ? 'புறணி & மையவிழைய நெப்ரோன்களைக் காண்க (6.14)'
                              : 'Zoom Into Nephrons Inside Cortex & Medulla → Fig. 6.14'}
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </button>
                    )}

                  {activeSection === 'nephron_wedge' &&
                    (activePart.id === 'nephron_corpuscle' || activePart.id === 'nephron_tubule') && (
                      <button
                        type="button"
                        onClick={() => handleSwitchSection('nephron_detail')}
                        className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-[#0066CC] to-[#0EA5E9] px-4 py-3 text-left text-xs font-extrabold text-white shadow-sm transition hover:brightness-105"
                      >
                        <span>
                          {language === 'si'
                            ? 'තනි වෘක්කාණුවක ගුච්ඡිකා පෙරණය බලන්න (6.15)'
                            : language === 'ta'
                              ? 'ஒற்றை நெப்ரோன் வடிகட்டலைக் காண்க (6.15)'
                              : 'Zoom Inside a Single Nephron → Fig. 6.15'}
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </button>
                    )}

                  {activeSection === 'nephron_detail' &&
                    (activePart.id === 'fig15_bowman' || activePart.id === 'fig15_glomerulus') && (
                      <button
                        type="button"
                        onClick={() => handleSwitchSection('nephron_wedge')}
                        className="flex w-full items-center justify-between rounded-xl border border-[#0066CC]/30 bg-[#EBF4FF] px-4 py-2.5 text-left text-xs font-extrabold text-[#0066CC] transition hover:bg-[#0066CC] hover:text-white"
                      >
                        <span>
                          {language === 'si'
                            ? 'වෘක්කය තුළ වෘක්කාණු පිහිටීම බලන්න (6.14)'
                            : language === 'ta'
                              ? 'நெப்ரோன் அமைவிடத்திற்குத் திரும்புக (6.14)'
                              : 'Zoom Out to Nephrons in Pyramid → Fig. 6.14'}
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </button>
                    )}

                  {activeSection === 'nephron_wedge' &&
                    (activePart.id === 'cortex_zone' || activePart.id === 'medulla_zone') && (
                      <button
                        type="button"
                        onClick={() => handleSwitchSection('kidney_ls')}
                        className="flex w-full items-center justify-between rounded-xl border border-[#0066CC]/30 bg-[#EBF4FF] px-4 py-2.5 text-left text-xs font-extrabold text-[#0066CC] transition hover:bg-[#0066CC] hover:text-white"
                      >
                        <span>
                          {language === 'si'
                            ? 'සම්පූර්ණ වෘක්ක දික්කඩ වෙත යන්න (6.13)'
                            : language === 'ta'
                              ? 'முழு சிறுநீரக நீள்வெட்டுக்குத் திரும்புக (6.13)'
                              : 'Zoom Out to Full Kidney L.S. → Fig. 6.13'}
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </button>
                    )}
                </>
              ) : (
                <>
                  <div className="rounded-xl border border-[#0066CC]/20 bg-[#EBF4FF] p-3.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                      {language === 'si'
                        ? '1. වෘක්කයක දික්කඩ (6.13 රූපය)'
                        : language === 'ta'
                          ? '1. சிறுநீரக நீள்வெட்டு அமைப்பு (6.13)'
                          : '1. Longitudinal Structure of a Kidney (Fig. 6.13)'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {KIDNEY_EXPLANATION.longitudinalSummary[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-700">
                      <Microscope className="h-3.5 w-3.5" />
                      {language === 'si'
                        ? '2. වෘක්කය තුළ වෘක්කාණු පිහිටීම (6.14 රූපය)'
                        : language === 'ta'
                          ? '2. சிறுநீரகத்தினுள் நெப்ரோன்கள் (6.14)'
                          : '2. Arrangement of Nephrons (Fig. 6.14)'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-rose-950">
                      {KIDNEY_EXPLANATION.nephronArrangement[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-800">
                      <Droplets className="h-3.5 w-3.5" />
                      {language === 'si'
                        ? '3. අති පෙරීම (බෝමන් කෝෂය)'
                        : language === 'ta'
                          ? '3. மீவடிகட்டல் (போமனின் கொள்கலம்)'
                          : '3. Ultrafiltration in Bowman’s Capsule'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-sky-950">
                      {KIDNEY_EXPLANATION.ultrafiltration[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                      <Sparkles className="h-3.5 w-3.5" />
                      {language === 'si'
                        ? '4. වරණීය ප්‍රතිශෝෂණය හා මූත්‍ර සෑදීම'
                        : language === 'ta'
                          ? '4. தெரிவுசெய் மீளுறிஞ்சல் & சிறுநீர் உருவாக்கம்'
                          : '4. Selective Reabsorption & Urine Formation'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-amber-950">
                      {KIDNEY_EXPLANATION.reabsorption[language]}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                    <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                      {language === 'si'
                        ? '5. O/L විභාග වැදගත් කරුණු'
                        : language === 'ta'
                          ? '5. O/L தேர்வு முக்கிய குறிப்புகள்'
                          : '5. Essential O/L Exam Facts'}
                    </div>
                    <ul className="space-y-2">
                      {KIDNEY_EXPLANATION.keyFacts.map((kf, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs leading-relaxed text-emerald-950"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{kf[language]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Switch 3D View Section
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSwitchSection('kidney_ls')}
                        className={`rounded-lg px-2 py-2 text-[10.5px] font-bold transition ${
                          activeSection === 'kidney_ls'
                            ? 'bg-[#0066CC] text-white shadow-sm'
                            : 'bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        1. 6.13 L.S.
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchSection('nephron_wedge')}
                        className={`rounded-lg px-2 py-2 text-[10.5px] font-bold transition ${
                          activeSection === 'nephron_wedge'
                            ? 'bg-[#0066CC] text-white shadow-sm'
                            : 'bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        2. 6.14 Wedge
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchSection('nephron_detail')}
                        className={`rounded-lg px-2 py-2 text-[10.5px] font-bold transition ${
                          activeSection === 'nephron_detail'
                            ? 'bg-[#0066CC] text-white shadow-sm'
                            : 'bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        3. 6.15 Nephron
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* 2D Reference Diagram Modal (With Tabs for Fig. 6.13 & Fig. 6.14) */}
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
                  {KIDNEY_SECTIONS[diagramTab].fullTitle[language]}
                </h3>
                <p className="text-xs text-slate-500">
                  2D Textbook Reference Diagrams • Switch between Fig. 6.13, 6.14 &amp; 6.15
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-xl bg-slate-200/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => setDiagramTab('kidney_ls')}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      diagramTab === 'kidney_ls'
                        ? 'bg-white text-[#0066CC] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    1. 6.13 L.S.
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiagramTab('nephron_wedge')}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      diagramTab === 'nephron_wedge'
                        ? 'bg-white text-[#0066CC] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    2. 6.14 Wedge
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiagramTab('nephron_detail')}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      diagramTab === 'nephron_detail'
                        ? 'bg-white text-[#0066CC] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    3. 6.15 Nephron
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
                src={KIDNEY_SECTIONS[diagramTab].diagramPath}
                alt={KIDNEY_SECTIONS[diagramTab].fullTitle.en}
                className="mx-auto max-h-[68vh] w-full rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KidneyLessonPage;
