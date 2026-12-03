import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { Html, useGLTF } from '@react-three/drei';
import { ALL_ORGANS_BY_SYSTEM, SYSTEMS_META, getOrganById } from '../../data/digestiveData';
import { DIGESTION_JOURNEY_STEPS } from '../../data/digestionJourneyData';
import { useAppStore, type BodySystemId } from '../../store/useAppStore';
import { createRealisticOrganMaterial, ensureGeometryUVs } from './organMaterials';

export interface QuizFeedback {
  organId: string;
  status: 'correct' | 'wrong';
}

/** Static anatomical rest centers read directly from loaded GLB files */
export const baseOrganPositions = new Map<string, THREE.Vector3>();

/**
 * Deterministic target center of an organ given current explode & zoom state,
 * so CameraController always flies cleanly to the separated organ's exact new position.
 */
export function getOrganFocusCenter(
  system: BodySystemId,
  organId: string,
  explodeAmount: number,
  isZoomed: boolean
): THREE.Vector3 {
  const base = baseOrganPositions.get(`${system}:${organId}`)?.clone() ?? new THREE.Vector3();
  const info = getOrganById(system, organId);
  if (!info) return base;

  const [ex, ey, ez] = info.explodeOffset;
  const [px, py, pz] = info.pullOffset;

  // When zoomed in via '+', pull the organ clearly forward/outward so nothing overlaps it
  const zoomPullMultiplier = isZoomed ? 1.45 : 0;

  return new THREE.Vector3(
    base.x + ex * explodeAmount + px * zoomPullMultiplier,
    base.y + ey * explodeAmount + py * zoomPullMultiplier,
    base.z + ez * explodeAmount + pz * zoomPullMultiplier
  );
}

interface DigestiveModelProps {
  system?: BodySystemId;
  quizMode?: boolean;
  quizFeedback?: QuizFeedback | null;
  onOrganSelect?: (organId: string) => void;
}

interface OrganMeshEntry {
  id: string;
  geometry: THREE.BufferGeometry;
  basePosition: THREE.Vector3;
  baseMaterial: THREE.MeshPhysicalMaterial;
}

export const DigestiveModel: React.FC<DigestiveModelProps> = ({
  system: propSystem,
  quizMode = false,
  quizFeedback = null,
  onOrganSelect,
}) => {
  const storeSystem = useAppStore((s) => s.activeSystem);
  const activeSystem = propSystem ?? storeSystem;

  const selectedOrgan = useAppStore((s) => s.selectedOrgan);
  const zoomedOrgan = useAppStore((s) => s.zoomedOrgan);
  const journeyActive = useAppStore((s) => s.journeyActive);
  const journeyStep = useAppStore((s) => s.journeyStep);
  const cameraViewSide = useAppStore((s) => s.cameraViewSide);
  const hoveredOrgan = useAppStore((s) => s.hoveredOrgan);
  const explodeAmount = useAppStore((s) => s.explodeAmount);
  const separateSelected = useAppStore((s) => s.separateSelected);
  const xrayMode = useAppStore((s) => s.xrayMode);
  const showLabels = useAppStore((s) => s.showLabels);
  const language = useAppStore((s) => s.language);

  const selectOrgan = useAppStore((s) => s.selectOrgan);
  const zoomToOrgan = useAppStore((s) => s.zoomToOrgan);
  const exitOrganZoom = useAppStore((s) => s.exitOrganZoom);
  const setHoveredOrgan = useAppStore((s) => s.setHoveredOrgan);

  const meta = SYSTEMS_META[activeSystem];
  const organsList = ALL_ORGANS_BY_SYSTEM[activeSystem];
  const organMap = useMemo(
    () => new Map(organsList.map((organ) => [organ.id, organ])),
    [organsList]
  );

  const gltf = useGLTF(meta.modelPath);

  const entries = useMemo<OrganMeshEntry[]>(() => {
    const result: OrganMeshEntry[] = [];
    const clonedScene = gltf.scene.clone(true);

    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const id = mesh.name;
        const geometry = mesh.geometry.clone();
        ensureGeometryUVs(geometry);

        const fallbackColor = organMap.get(id)?.color ?? '#c9686f';
        const realisticMat = createRealisticOrganMaterial(id, fallbackColor);

        baseOrganPositions.set(`${activeSystem}:${id}`, mesh.position.clone());

        result.push({
          id,
          geometry,
          basePosition: mesh.position.clone(),
          baseMaterial: realisticMat,
        });
      }
    });

    return result;
  }, [gltf.scene, organMap, activeSystem]);

  const isJourneyMode = !quizMode && journeyActive && activeSystem === 'digestive';
  const activeJourneyOrgans = useMemo(() => {
    if (!isJourneyMode) return new Set<string>();
    const step = DIGESTION_JOURNEY_STEPS[journeyStep];
    return new Set(step?.organIds ?? []);
  }, [isJourneyMode, journeyStep]);

  const groupRefs = useRef<Record<string, THREE.Group | null>>({});

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  useFrame((state, delta) => {
    const smooth = Math.min(1, delta * 7.0);
    const pulse = 0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 4.5);

    for (const entry of entries) {
      const grp = groupRefs.current[entry.id];
      const info = organMap.get(entry.id);
      if (!grp || !info) continue;

      const isSelected = !quizMode && selectedOrgan === entry.id;
      const isZoomed = !quizMode && zoomedOrgan === entry.id;
      const isOtherWhileZoomed = !quizMode && !!zoomedOrgan && !isZoomed;
      const isHovered = hoveredOrgan === entry.id;
      const isQuizHit = quizFeedback?.organId === entry.id;

      const [ex, ey, ez] = info.explodeOffset;
      const [px, py, pz] = info.pullOffset;

      let targetX = entry.basePosition.x + ex * explodeAmount;
      let targetY = entry.basePosition.y + ey * explodeAmount;
      let targetZ = entry.basePosition.z + ez * explodeAmount;

      if (isZoomed) {
        // Pull zoomed organ cleanly forward & outward away from neighbors so it is 100% unobstructed
        targetX += px * 1.45;
        targetY += py * 1.45;
        targetZ += pz * 1.45;
      } else if (isOtherWhileZoomed) {
        // Gently spread surrounding organs away and push them slightly back to clear full space
        targetX += ex * 0.35;
        targetY += ey * 0.35;
        targetZ += ez * 0.15 - 0.22;
      } else if (isSelected && separateSelected) {
        targetX += px;
        targetY += py;
        targetZ += pz;
      }

      grp.position.x = THREE.MathUtils.lerp(grp.position.x, targetX, smooth);
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, smooth);
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, targetZ, smooth);

      const targetScale = isZoomed ? 1.05 : isSelected ? 1.05 : isHovered ? 1.025 : 1.0;
      const nextScale = THREE.MathUtils.lerp(grp.scale.x, targetScale, smooth);
      grp.scale.setScalar(nextScale);

      // Opacity: In Journey mode, keep active organs glass-translucent so the food & enzyme droplets inside are crystal clear
      let targetOpacity = 1.0;
      if (isJourneyMode) {
        targetOpacity = activeJourneyOrgans.has(entry.id) ? 0.42 : 0.12;
      } else if (xrayMode) {
        if (isSelected || isHovered || isQuizHit) {
          targetOpacity = 1.0;
        } else if (
          activeSystem === 'respiratory' &&
          (entry.id === 'bronchi' || entry.id === 'trachea')
        ) {
          targetOpacity = 0.95;
        } else if (
          activeSystem === 'digestive' &&
          !selectedOrgan &&
          (entry.id === 'gallbladder' || entry.id === 'pancreas')
        ) {
          targetOpacity = 0.95;
        } else {
          targetOpacity = 0.14;
        }
      } else if (isOtherWhileZoomed) {
        // Soft subtle ghost context so surrounding items NEVER block or overlap the separated organ
        targetOpacity = 0.15;
      } else if (!quizMode && selectedOrgan && !isSelected) {
        targetOpacity = 0.55;
      }

      const mat = entry.baseMaterial;
      const nextOpacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, smooth);
      mat.opacity = Math.abs(nextOpacity - targetOpacity) < 0.005 ? targetOpacity : nextOpacity;
      const shouldBeTransparent = mat.opacity < 0.99;
      if (mat.transparent !== shouldBeTransparent) {
        mat.transparent = shouldBeTransparent;
        mat.needsUpdate = true;
      }
      mat.depthWrite = !shouldBeTransparent;

      if (isQuizHit && quizFeedback?.status === 'correct') {
        mat.emissive.set('#10b981');
        mat.emissiveIntensity = 0.42 + pulse * 0.22;
      } else if (isQuizHit && quizFeedback?.status === 'wrong') {
        mat.emissive.set('#ef4444');
        mat.emissiveIntensity = 0.5;
      } else if (isHovered && !isZoomed) {
        // Subtle natural warmth on hover without washing out realistic organ colors
        mat.emissive.set('#ffffff');
        mat.emissiveIntensity = 0.07;
      } else {
        // 100% authentic realistic tissue color when zoomed in or selected
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0, smooth);
      }
    }
  });

  const handleMeshClick = (organId: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (onOrganSelect) {
      onOrganSelect(organId);
    } else if (zoomedOrgan === organId) {
      exitOrganZoom();
    } else {
      selectOrgan(selectedOrgan === organId ? null : organId);
    }
  };

  const handlePinToggle = (organId: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    if (zoomedOrgan === organId) {
      exitOrganZoom();
    } else {
      zoomToOrgan(organId, 'anterior');
    }
  };

  const handlePointerOver = (organId: string) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoveredOrgan(organId);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (organId: string) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (hoveredOrgan === organId) {
      setHoveredOrgan(null);
      document.body.style.cursor = 'auto';
    }
  };

  return (
    <group name={`system_${activeSystem}`}>
      {entries.map((entry) => {
        const info = organMap.get(entry.id);
        const isZoomed = !quizMode && zoomedOrgan === entry.id;
        const isSelected = !quizMode && selectedOrgan === entry.id;
        const isHovered = hoveredOrgan === entry.id;

        const shouldShowPin =
          !quizMode &&
          !isJourneyMode &&
          !!info &&
          (zoomedOrgan ? isZoomed : showLabels || isHovered || isSelected);

        const isLeft = info?.calloutSide === 'left';

        return (
          <group
            key={`${activeSystem}_${entry.id}`}
            ref={(el) => {
              groupRefs.current[entry.id] = el;
            }}
            position={entry.basePosition}
          >
            <mesh
              geometry={entry.geometry}
              material={entry.baseMaterial}
              castShadow
              receiveShadow
              onClick={handleMeshClick(entry.id)}
              onPointerOver={handlePointerOver(entry.id)}
              onPointerOut={handlePointerOut(entry.id)}
            />

            {/* BioDigital-style '+' / '-' Annotation Pin with Leader Line & Label Card */}
            {info && shouldShowPin && (
              <Html
                position={info.pinOffset}
                center
                zIndexRange={isZoomed ? [30, 20] : [15, 0]}
              >
                <div className="pointer-events-none relative select-none">
                  <div
                    className={`pointer-events-auto absolute -top-9 flex items-end ${
                      isLeft ? 'right-2 flex-row-reverse' : 'left-2 flex-row'
                    }`}
                  >
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 32 32"
                      className="shrink-0 overflow-visible"
                    >
                      {isLeft ? (
                        <>
                          <line
                            x1="30"
                            y1="32"
                            x2="2"
                            y2="10"
                            stroke="#ffffff"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                          />
                          <line
                            x1="30"
                            y1="32"
                            x2="2"
                            y2="10"
                            stroke={isZoomed ? '#0066CC' : '#475569'}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </>
                      ) : (
                        <>
                          <line
                            x1="2"
                            y1="32"
                            x2="30"
                            y2="10"
                            stroke="#ffffff"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                          />
                          <line
                            x1="2"
                            y1="32"
                            x2="30"
                            y2="10"
                            stroke={isZoomed ? '#0066CC' : '#475569'}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </>
                      )}
                    </svg>

                    <button
                      type="button"
                      onClick={handlePinToggle(entry.id)}
                      className={`group -mb-1 whitespace-nowrap rounded-md border bg-white/95 px-2.5 py-1.5 text-left shadow-md backdrop-blur-sm transition-all ${
                        isZoomed
                          ? 'border-[#0066CC] ring-2 ring-[#0066CC]/20'
                          : isSelected || isHovered
                            ? 'border-[#0066CC] shadow-lg'
                            : 'border-slate-400/80 hover:border-[#0066CC]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-bold leading-tight text-[#0A2540] group-hover:text-[#0066CC]">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: info.color }}
                        />
                        {info.name[language]}
                      </div>
                      <div className="mt-0.5 text-[10px] font-medium text-slate-500">
                        {isZoomed ? `${cameraViewSide} view • separated` : 'click + to separate'}
                      </div>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handlePinToggle(entry.id)}
                    title={isZoomed ? 'Return organ & zoom out' : `Separate & zoom into ${info.name.en}`}
                    aria-label={isZoomed ? 'Zoom out' : `Zoom into ${info.name.en}`}
                    className={`pointer-events-auto relative flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-white shadow-md transition-transform hover:scale-115 ${
                      isZoomed
                        ? 'border-[#0066CC] text-[#0066CC] ring-4 ring-[#0066CC]/20'
                        : 'border-slate-700 text-slate-800 hover:border-[#0066CC] hover:text-[#0066CC]'
                    }`}
                  >
                    {isZoomed ? (
                      <span className="block h-[2.2px] w-2.5 rounded-full bg-current" />
                    ) : (
                      <span className="relative block h-2.5 w-2.5">
                        <span className="absolute left-0 top-1/2 block h-[2px] w-full -translate-y-1/2 rounded-full bg-current" />
                        <span className="absolute left-1/2 top-0 block h-full w-[2px] -translate-x-1/2 rounded-full bg-current" />
                      </span>
                    )}
                  </button>
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
};

useGLTF.preload('/models/digestive_system.glb');
useGLTF.preload('/models/respiratory_system.glb');

export default DigestiveModel;
