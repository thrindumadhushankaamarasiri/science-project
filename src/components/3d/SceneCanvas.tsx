import React, { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Crosshair, FlipHorizontal2, ZoomOut } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { getOrganById } from '../../data/digestiveData';
import { DIGESTION_JOURNEY_STEPS } from '../../data/digestionJourneyData';
import { useAppStore, type CanvasBgMode } from '../../store/useAppStore';
import { getOrganFocusCenter } from './DigestiveModel';

interface SceneCanvasProps {
  children: React.ReactNode;
  onBackgroundClick?: () => void;
  showViewOverlay?: boolean;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0, 0.08, 3.15);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);

const BACKDROP_STYLES: Record<CanvasBgMode, string> = {
  light: 'radial-gradient(circle at 50% 42%, #ffffff 0%, #f1f5f9 58%, #e2e8f0 100%)',
  soft: 'radial-gradient(circle at 50% 42%, #e8eef5 0%, #d6e0ec 60%, #c2d0e0 100%)',
  dark: 'radial-gradient(circle at 50% 42%, #172744 0%, #0f172a 60%, #070c18 100%)',
};

const CameraController: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  const activeSystem = useAppStore((s) => s.activeSystem);
  const zoomedOrgan = useAppStore((s) => s.zoomedOrgan);
  const journeyActive = useAppStore((s) => s.journeyActive);
  const journeyStep = useAppStore((s) => s.journeyStep);
  const explodeAmount = useAppStore((s) => s.explodeAmount);
  const cameraViewSide = useAppStore((s) => s.cameraViewSide);
  const cameraFlightVersion = useAppStore((s) => s.cameraFlightVersion);

  const isFlyingRef = useRef(false);
  const goalCamPos = useRef(DEFAULT_CAM_POS.clone());
  const goalTarget = useRef(DEFAULT_TARGET.clone());

  // Compute exact camera target on flight start (supports Food Journey steps & BioDigital '+' organ zoom)
  useEffect(() => {
    if (journeyActive && activeSystem === 'digestive') {
      const step = DIGESTION_JOURNEY_STEPS[journeyStep];
      if (step) {
        goalTarget.current.set(...step.cameraTarget);
        goalCamPos.current.set(...step.cameraPos);
        isFlyingRef.current = true;
        return;
      }
    }

    if (zoomedOrgan) {
      const organ = getOrganById(activeSystem, zoomedOrgan);
      const separatedCenter = getOrganFocusCenter(
        activeSystem,
        zoomedOrgan,
        explodeAmount,
        true
      );

      if (organ) {
        const offset =
          cameraViewSide === 'posterior' ? organ.posteriorCameraOffset : organ.cameraOffset;
        goalTarget.current.copy(separatedCenter);
        goalCamPos.current.set(
          separatedCenter.x + offset[0],
          separatedCenter.y + offset[1],
          separatedCenter.z + offset[2]
        );
        isFlyingRef.current = true;
      }
    } else {
      goalTarget.current.copy(DEFAULT_TARGET);
      goalCamPos.current.copy(DEFAULT_CAM_POS);
      isFlyingRef.current = true;
    }
  }, [activeSystem, zoomedOrgan, journeyActive, journeyStep, cameraViewSide, cameraFlightVersion]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const stopFlight = () => {
      isFlyingRef.current = false;
    };
    controls.addEventListener('start', stopFlight);
    return () => {
      controls.removeEventListener('start', stopFlight);
    };
  }, []);

  useFrame((_, delta) => {
    if (!isFlyingRef.current || !controlsRef.current) return;

    const smooth = Math.min(1, delta * 5.8);
    camera.position.lerp(goalCamPos.current, smooth);
    controlsRef.current.target.lerp(goalTarget.current, smooth);
    controlsRef.current.update();

    const posDist = camera.position.distanceTo(goalCamPos.current);
    const tgtDist = controlsRef.current.target.distanceTo(goalTarget.current);
    if (posDist < 0.012 && tgtDist < 0.012) {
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
      minDistance={0.5}
      maxDistance={7.5}
      maxPolarAngle={Math.PI * 0.94}
      minPolarAngle={Math.PI * 0.06}
    />
  );
};

const LoadingFallback: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#0066CC]/20 border-t-[#0066CC]" />
    <p className="text-sm font-semibold text-slate-600">Loading 3D anatomical model...</p>
  </div>
);

export const SceneCanvas: React.FC<SceneCanvasProps> = ({
  children,
  onBackgroundClick,
  showViewOverlay = true,
}) => {
  const canvasBg = useAppStore((s) => s.canvasBg);
  const selectedOrgan = useAppStore((s) => s.selectedOrgan);
  const zoomedOrgan = useAppStore((s) => s.zoomedOrgan);
  const journeyActive = useAppStore((s) => s.journeyActive);
  const cameraViewSide = useAppStore((s) => s.cameraViewSide);
  const exitOrganZoom = useAppStore((s) => s.exitOrganZoom);
  const stopJourney = useAppStore((s) => s.stopJourney);
  const toggleCameraViewSide = useAppStore((s) => s.toggleCameraViewSide);
  const triggerCameraReset = useAppStore((s) => s.triggerCameraReset);

  const isDark = canvasBg === 'dark';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (journeyActive) stopJourney();
        else if (zoomedOrgan || selectedOrgan) exitOrganZoom();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedOrgan, selectedOrgan, journeyActive, exitOrganZoom, stopJourney]);

  return (
    <div className="relative h-full w-full overflow-hidden transition-colors duration-300">
      {/* Clinical Studio Radial Backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: BACKDROP_STYLES[canvasBg] }}
      />

      {!isDark && (
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(#94a3b8 0.75px, transparent 0.75px)',
            backgroundSize: '24px 24px',
          }}
        />
      )}

      <Suspense fallback={<LoadingFallback />}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.08, 3.15], fov: 42, near: 0.05, far: 50 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
          onPointerMissed={() => onBackgroundClick?.()}
        >
          {/* Balanced warm/cool clinical lighting for realistic wet tissue highlights & depth */}
          <ambientLight intensity={isDark ? 0.35 : 0.48} />
          <hemisphereLight args={['#fffdf9', '#94a3b8', isDark ? 0.55 : 0.68]} />
          <directionalLight
            position={[3.8, 5.5, 5.2]}
            intensity={1.85}
            color="#fff9f2"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0004}
          />
          <directionalLight position={[-4.8, 2.2, -3.5]} intensity={0.95} color="#dbeafe" />
          <directionalLight position={[1.5, -3.5, 2.5]} intensity={0.5} color="#ffe4e6" />

          {/* Procedural studio softboxes for crisp realistic organ clearcoat reflections */}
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
              intensity={1.25}
              position={[-6, 1.5, 2.5]}
              scale={3.5}
              color="#e0f2fe"
            />
            <Lightformer
              form="circle"
              intensity={1.1}
              position={[6, 2, -2]}
              scale={3.5}
              color="#ffedd5"
            />
          </Environment>

          {children}

          <ContactShadows
            position={[0, -1.55, 0]}
            opacity={isDark ? 0.45 : 0.28}
            scale={6}
            blur={2.6}
            far={3.5}
            color={isDark ? '#020617' : '#334155'}
          />

          <CameraController />
        </Canvas>
      </Suspense>

      {/* BioDigital-style Bottom-Right Quick View Controls */}
      {showViewOverlay && (
        <div className="absolute bottom-20 right-4 z-20 flex flex-col items-end gap-2 sm:bottom-5">
          {zoomedOrgan && (
            <div className="clinical-dock flex items-center gap-1 rounded-xl p-1">
              <button
                type="button"
                onClick={toggleCameraViewSide}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#EBF4FF] px-2.5 py-1.5 text-[11px] font-bold text-[#0066CC] transition hover:bg-[#0066CC] hover:text-white"
                title="Switch between Anterior (front) and Posterior (back) close-up view"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                {cameraViewSide === 'anterior' ? 'Anterior View' : 'Posterior View'}
              </button>
              <button
                type="button"
                onClick={exitOrganZoom}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100 hover:text-[#0066CC]"
                title="Return organ & zoom back out (Esc)"
              >
                <ZoomOut className="h-3.5 w-3.5" />
                Zoom Out
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={triggerCameraReset}
            className="clinical-dock flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 transition hover:border-[#0066CC] hover:text-[#0066CC]"
            title="Recenter camera"
            aria-label="Recenter camera"
          >
            <Crosshair className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default SceneCanvas;
