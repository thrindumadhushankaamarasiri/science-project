import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { Html, Line, useGLTF } from '@react-three/drei';
import {
  SWALLOWING_PARTS,
  getSwallowingPartById,
  type SwallowingMode,
} from '../../data/swallowingData';
import { useAppStore } from '../../store/useAppStore';
import { createRealisticOrganMaterial, ensureGeometryUVs } from './organMaterials';

export const baseSwallowingPositions = new Map<string, THREE.Vector3>();

export function getSwallowingPartFocusCenter(
  partId: string,
  explodeAmount: number,
  isZoomed: boolean
): THREE.Vector3 {
  const base = baseSwallowingPositions.get(partId)?.clone() ?? new THREE.Vector3();
  const info = getSwallowingPartById(partId);
  if (!info) return base;

  const [ex, ey, ez] = info.explodeOffset;
  const [px, py, pz] = info.pullOffset;
  const zoomPull = isZoomed ? 1.25 : 0;

  return new THREE.Vector3(
    base.x + ex * explodeAmount + px * zoomPull,
    base.y + ey * explodeAmount + py * zoomPull,
    base.z + ez * explodeAmount + pz * zoomPull
  );
}

interface SwallowingModelProps {
  mode: SwallowingMode;
  playing: boolean;
  manualProgress: number | null;
  onProgressTick?: (p: number) => void;
  selectedPart: string | null;
  zoomedPart: string | null;
  viewAngle: 'side' | 'front';
  explodeAmount: number;
  xrayMode: boolean;
  onSelectPart: (id: string | null) => void;
  onToggleZoomPart: (id: string) => void;
  showPins: boolean;
}

interface PartEntry {
  id: string;
  geometry: THREE.BufferGeometry;
  basePosition: THREE.Vector3;
  material: THREE.MeshPhysicalMaterial;
}

const AIR_PARTICLES = 14;

const AIRFLOW_POINTS: [number, number, number][] = [
  [0.06, 0.88, 0.72],
  [0.06, 0.94, 0.36],
  [0.06, 0.8, -0.06],
  [0.06, 0.42, -0.16],
  [0.06, 0.08, -0.19],
  [0.06, -0.45, -0.28],
  [0.06, -1.06, -0.38],
];

const SWALLOW_POINTS: [number, number, number][] = [
  [0.06, 0.48, 0.54],
  [0.06, 0.5, 0.24],
  [0.06, 0.43, -0.05],
  [0.06, 0.23, -0.23],
  [0.06, -0.02, -0.35],
  [0.06, -0.5, -0.44],
  [0.06, -1.06, -0.5],
];

const CHOKING_POINTS: [number, number, number][] = [
  [0.06, 0.48, 0.52],
  [0.06, 0.48, 0.16],
  [0.06, 0.32, -0.12],
  [0.06, 0.1, -0.19],
  [0.06, 0.36, -0.08],
  [0.06, 0.5, 0.38],
];

export const SwallowingModel: React.FC<SwallowingModelProps> = ({
  mode,
  playing,
  manualProgress,
  onProgressTick,
  selectedPart,
  zoomedPart,
  viewAngle,
  explodeAmount,
  xrayMode,
  onSelectPart,
  onToggleZoomPart,
  showPins,
}) => {
  const language = useAppStore((s) => s.language);
  const gltf = useGLTF('/models/swallowing_epiglottis.glb');
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);

  const partMap = useMemo(
    () => new Map(SWALLOWING_PARTS.map((p) => [p.id, p])),
    []
  );

  const entries = useMemo<PartEntry[]>(() => {
    const list: PartEntry[] = [];
    const cloned = gltf.scene.clone(true);

    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const id = mesh.name;
        const geometry = mesh.geometry.clone();
        ensureGeometryUVs(geometry);

        const fallback = partMap.get(id)?.color ?? '#d9727b';
        const mat = createRealisticOrganMaterial(id, fallback);
        baseSwallowingPositions.set(id, mesh.position.clone());

        list.push({
          id,
          geometry,
          basePosition: mesh.position.clone(),
          material: mat,
        });
      }
    });
    return list;
  }, [gltf.scene, partMap]);

  const { airCurve, airLine, swallowCurve, swallowLine, chokeCurve } = useMemo(() => {
    const ac = new THREE.CatmullRomCurve3(AIRFLOW_POINTS.map((p) => new THREE.Vector3(...p)));
    const sc = new THREE.CatmullRomCurve3(SWALLOW_POINTS.map((p) => new THREE.Vector3(...p)));
    const cc = new THREE.CatmullRomCurve3(CHOKING_POINTS.map((p) => new THREE.Vector3(...p)));
    return {
      airCurve: ac,
      airLine: ac.getPoints(48),
      swallowCurve: sc,
      swallowLine: sc.getPoints(48),
      chokeCurve: cc,
    };
  }, []);

  const groupRefs = useRef<Record<string, THREE.Group | null>>({});
  const bolusRef = useRef<THREE.Group | null>(null);
  const airBeadRefs = useRef<(THREE.Mesh | null)[]>([]);
  const progressRef = useRef(0);
  const tickAccumRef = useRef(0);

  useEffect(() => {
    progressRef.current = 0;
  }, [mode]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const isExplore = mode === 'explore';

  useFrame((state, delta) => {
    const tClock = state.clock.elapsedTime;

    if (!isExplore) {
      if (manualProgress !== null) {
        progressRef.current = manualProgress;
      } else if (playing) {
        const speed = mode === 'breathing' ? 0.22 : mode === 'choking' ? 0.24 : 0.2;
        progressRef.current = (progressRef.current + delta * speed) % 1;
        tickAccumRef.current += delta;
        if (onProgressTick && tickAccumRef.current > 0.08) {
          tickAccumRef.current = 0;
          onProgressTick(progressRef.current);
        }
      }
    }

    const p = progressRef.current;

    let swallowClose = 0;
    if (mode === 'swallowing') {
      if (p >= 0.16 && p < 0.34) {
        swallowClose = (p - 0.16) / 0.18;
      } else if (p >= 0.34 && p <= 0.68) {
        swallowClose = 1;
      } else if (p > 0.68 && p <= 0.85) {
        swallowClose = 1 - (p - 0.68) / 0.17;
      }
    } else if (mode === 'choking') {
      swallowClose = 0.22 + Math.sin(tClock * 16) * 0.12;
    }

    const ease = swallowClose * swallowClose * (3 - 2 * swallowClose);
    const smooth = Math.min(1, delta * 7.5);

    for (const entry of entries) {
      const grp = groupRefs.current[entry.id];
      const info = partMap.get(entry.id);
      if (!grp || !info) continue;

      const isZoomed = isExplore && zoomedPart === entry.id;
      const isOtherWhileZoomed = isExplore && !!zoomedPart && !isZoomed;
      const isSelected = selectedPart === entry.id;
      const isHovered = hoveredPart === entry.id;

      const [ex, ey, ez] = info.explodeOffset;
      const [px, py, pz] = info.pullOffset;

      let targetX = entry.basePosition.x;
      let targetY = entry.basePosition.y;
      let targetZ = entry.basePosition.z;
      let targetRotX = 0;

      if (isExplore) {
        // Explore mode: clean explode & BioDigital '+' separation without ongoing activity
        targetX += ex * explodeAmount;
        targetY += ey * explodeAmount;
        targetZ += ez * explodeAmount;

        if (isZoomed) {
          targetX += px * 1.25;
          targetY += py * 1.25;
          targetZ += pz * 1.25;
        } else if (isOtherWhileZoomed) {
          targetX += ex * 0.3 - 0.2;
          targetY += ey * 0.3;
          targetZ += ez * 0.3;
        }
      } else {
        // Active animation modes (Breathing / Swallowing / Choking)
        if (entry.id === 'epiglottis') {
          targetY += ease * 0.095;
          targetRotX = -ease * 1.18;
        } else if (entry.id === 'soft_palate') {
          targetRotX = ease * 0.44;
        } else if (entry.id === 'larynx_trachea') {
          targetY += ease * 0.095;
        } else if (entry.id === 'tongue') {
          const tonguePush = mode === 'swallowing' ? Math.sin(Math.min(1, p * 2.2) * Math.PI) : 0;
          targetY += tonguePush * 0.055;
          targetZ -= tonguePush * 0.075;
        }
      }

      grp.position.x = THREE.MathUtils.lerp(grp.position.x, targetX, smooth);
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, smooth);
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, targetZ, smooth);
      grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, targetRotX, smooth);

      const targetScale = isZoomed ? 1.06 : isHovered && !isZoomed ? 1.03 : 1.0;
      const nextScale = THREE.MathUtils.lerp(grp.scale.x, targetScale, smooth);
      grp.scale.setScalar(nextScale);

      // Opacity: Preserve 100% rich solid realistic color on focused/zoomed part; ghost surrounding parts!
      let targetOpacity = entry.id === 'pharynx' && !isZoomed && !isSelected ? 0.44 : 1.0;
      if (isExplore && xrayMode) {
        if (isZoomed || isSelected || isHovered || entry.id === 'epiglottis') {
          targetOpacity = 1.0;
        } else {
          targetOpacity = 0.16;
        }
      } else if (isOtherWhileZoomed) {
        targetOpacity = 0.14;
      }

      const mat = entry.material;
      const nextOpacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, smooth);
      mat.opacity = Math.abs(nextOpacity - targetOpacity) < 0.005 ? targetOpacity : nextOpacity;
      const shouldBeTransparent = mat.opacity < 0.99;
      if (mat.transparent !== shouldBeTransparent) {
        mat.transparent = shouldBeTransparent;
        mat.needsUpdate = true;
      }
      mat.depthWrite = !shouldBeTransparent;

      // Keep 100% authentic realistic organ colors when zoomed or selected (no washout)
      if (entry.id === 'epiglottis' && mode === 'choking') {
        mat.emissive.set('#ef4444');
        mat.emissiveIntensity = 0.25 + 0.2 * Math.sin(tClock * 10);
      } else if (isHovered && !isZoomed) {
        mat.emissive.set('#ffffff');
        mat.emissiveIntensity = 0.07;
      } else {
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0, smooth);
      }
    }

    // Animate Food Bolus ONLY in Swallowing / Choking modes (completely hidden in Explore & Breathing!)
    if (bolusRef.current) {
      if (mode === 'swallowing') {
        bolusRef.current.visible = true;
        bolusRef.current.position.copy(swallowCurve.getPointAt(p));
        bolusRef.current.rotation.y += delta * 1.4;
      } else if (mode === 'choking') {
        bolusRef.current.visible = true;
        bolusRef.current.position.copy(chokeCurve.getPointAt(p));
        bolusRef.current.rotation.y += delta * 3.0;
      } else {
        bolusRef.current.visible = false;
      }
    }

    // Animate Airflow Beads ONLY in Breathing / Choking modes (completely hidden in Explore!)
    for (let i = 0; i < AIR_PARTICLES; i++) {
      const bead = airBeadRefs.current[i];
      if (!bead) continue;

      if (mode === 'breathing') {
        bead.visible = true;
        const u = (tClock * 0.35 + i / AIR_PARTICLES) % 1;
        bead.position.copy(airCurve.getPointAt(u));
        bead.scale.setScalar(Math.max(0.01, Math.sin(u * Math.PI) * 1.05));
      } else if (mode === 'choking') {
        bead.visible = true;
        const u = 1 - ((tClock * 0.65 + i / AIR_PARTICLES) % 1);
        bead.position.copy(airCurve.getPointAt(u));
        bead.scale.setScalar(Math.max(0.01, Math.sin(u * Math.PI) * 1.1));
      } else {
        bead.visible = false;
      }
    }
  });

  const handlePartClick = (id: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (isExplore) {
      onSelectPart(selectedPart === id ? null : id);
    } else {
      onSelectPart(selectedPart === id ? null : id);
    }
  };

  return (
    <group name="swallowing_fig6_3">
      {entries.map((entry) => {
        const info = partMap.get(entry.id);
        const isZoomed = isExplore && zoomedPart === entry.id;
        const isSelected = selectedPart === entry.id;
        const isHovered = hoveredPart === entry.id;

        const shouldShowPin =
          !!info && (isExplore && zoomedPart ? isZoomed : true);

        // Clean minimal '+' dots by default; expand 1-line label card on hover, zoom, or when All Labels is ON
        const showExpandedCard = isZoomed || isHovered || showPins;

        const isLeft = info?.calloutSide === 'left';

        return (
          <group
            key={entry.id}
            ref={(el) => {
              groupRefs.current[entry.id] = el;
            }}
            position={entry.basePosition}
          >
            <mesh
              geometry={entry.geometry}
              material={entry.material}
              castShadow
              receiveShadow
              onClick={handlePartClick(entry.id)}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredPart(entry.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredPart((prev) => (prev === entry.id ? null : prev));
                document.body.style.cursor = 'auto';
              }}
            />

            {/* Clean Minimal '+' Pin by default -> expands crisp BioDigital callout on hover/zoom */}
            {info && shouldShowPin && (
              <Html
                position={info.pinOffset}
                center
                zIndexRange={isZoomed ? [30, 20] : isHovered ? [25, 18] : [12, 0]}
              >
                <div className="pointer-events-none relative select-none">
                  {showExpandedCard && (
                    <div
                      className={`pointer-events-auto absolute -top-8 flex items-end ${
                        isLeft ? 'right-2 flex-row-reverse' : 'left-2 flex-row'
                      }`}
                    >
                      <svg
                        width="26"
                        height="26"
                        viewBox="0 0 26 26"
                        className="shrink-0 overflow-visible"
                      >
                        {isLeft ? (
                          <>
                            <line
                              x1="24"
                              y1="26"
                              x2="2"
                              y2="9"
                              stroke="#ffffff"
                              strokeWidth="3"
                              strokeLinecap="round"
                            />
                            <line
                              x1="24"
                              y1="26"
                              x2="2"
                              y2="9"
                              stroke={isZoomed ? '#0066CC' : '#475569'}
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            />
                          </>
                        ) : (
                          <>
                            <line
                              x1="2"
                              y1="26"
                              x2="24"
                              y2="9"
                              stroke="#ffffff"
                              strokeWidth="3"
                              strokeLinecap="round"
                            />
                            <line
                              x1="2"
                              y1="26"
                              x2="24"
                              y2="9"
                              stroke={isZoomed ? '#0066CC' : '#475569'}
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            />
                          </>
                        )}
                      </svg>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleZoomPart(entry.id);
                        }}
                        className={`group -mb-1 whitespace-nowrap rounded-md border bg-white/95 px-2.5 py-1 text-left shadow-md backdrop-blur-sm transition-all ${
                          isZoomed
                            ? 'border-[#0066CC] ring-2 ring-[#0066CC]/20'
                            : entry.id === 'epiglottis'
                              ? 'border-amber-500 hover:border-[#0066CC]'
                              : 'border-slate-300 hover:border-[#0066CC]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-bold leading-tight text-[#0A2540] group-hover:text-[#0066CC]">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: info.color }}
                          />
                          {info.name[language]}
                        </div>
                        {isZoomed && (
                          <div className="mt-0.5 text-[9px] font-medium text-slate-500">
                            {viewAngle} view • click − to exit
                          </div>
                        )}
                      </button>
                    </div>
                  )}

                  {/* Minimal Circular '+' / '-' Pin */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleZoomPart(entry.id);
                    }}
                    onMouseEnter={() => setHoveredPart(entry.id)}
                    onMouseLeave={() => setHoveredPart((prev) => (prev === entry.id ? null : prev))}
                    title={
                      isZoomed
                        ? 'Return part & zoom out'
                        : `${info.name[language]} — click to inspect`
                    }
                    className={`pointer-events-auto relative flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-white/95 shadow-md transition-all hover:scale-125 ${
                      isZoomed
                        ? 'h-6 w-6 border-[#0066CC] text-[#0066CC] ring-4 ring-[#0066CC]/20'
                        : entry.id === 'epiglottis'
                          ? 'h-5 w-5 border-amber-500 text-amber-700 hover:border-[#0066CC] hover:text-[#0066CC]'
                          : isSelected || isHovered
                            ? 'h-6 w-6 border-[#0066CC] text-[#0066CC]'
                            : 'h-5 w-5 border-slate-600/80 text-slate-700 hover:border-[#0066CC] hover:text-[#0066CC]'
                    }`}
                  >
                    {isZoomed ? (
                      <span className="block h-[2px] w-2.5 rounded-full bg-current" />
                    ) : (
                      <span className="relative block h-2 w-2">
                        <span className="absolute left-0 top-1/2 block h-[1.8px] w-full -translate-y-1/2 rounded-full bg-current" />
                        <span className="absolute left-1/2 top-0 block h-full w-[1.8px] -translate-x-1/2 rounded-full bg-current" />
                      </span>
                    )}
                  </button>
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {/* Dashed Textbook Guide Lines (ONLY when Breathing or Swallowing activity is active!) */}
      {mode === 'breathing' && (
        <Line
          points={airLine}
          color="#0066CC"
          lineWidth={2.4}
          dashed
          dashSize={0.04}
          gapSize={0.03}
          transparent
          opacity={0.85}
        />
      )}

      {mode === 'swallowing' && (
        <Line
          points={swallowLine}
          color="#d97706"
          lineWidth={2.4}
          dashed
          dashSize={0.04}
          gapSize={0.03}
          transparent
          opacity={0.85}
        />
      )}

      {/* Animated Food Bolus */}
      <group ref={bolusRef} visible={false}>
        <mesh castShadow>
          <sphereGeometry args={[0.078, 22, 22]} />
          <meshPhysicalMaterial
            color={mode === 'choking' ? '#ef4444' : '#eab308'}
            roughness={0.34}
            clearcoat={0.45}
            emissive={mode === 'choking' ? '#ef4444' : '#d97706'}
            emissiveIntensity={0.28}
          />
        </mesh>
        <Html position={[0.06, 0.12, 0]} center zIndexRange={[35, 25]}>
          <div
            className={`pointer-events-none whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold shadow-md ${
              mode === 'choking'
                ? 'border-rose-400 bg-rose-50 text-rose-700'
                : 'border-amber-400 bg-white/95 text-amber-900'
            }`}
          >
            {mode === 'choking'
              ? language === 'si'
                ? 'පිට උගුරේ යාම! (කැස්ස)'
                : 'Choking Risk -> Cough!'
              : language === 'si'
                ? 'ආහාර ගුලිය (Bolus)'
                : language === 'ta'
                  ? 'உணவு உருண்டை'
                  : 'Food Bolus'}
          </div>
        </Html>
      </group>

      {/* Animated Airflow / Cough Particles */}
      {Array.from({ length: AIR_PARTICLES }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            airBeadRefs.current[i] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.026, 12, 12]} />
          <meshStandardMaterial
            color={mode === 'choking' ? '#f43f5e' : '#0284c7'}
            emissive={mode === 'choking' ? '#f43f5e' : '#38bdf8'}
            emissiveIntensity={0.75}
          />
        </mesh>
      ))}
    </group>
  );
};

useGLTF.preload('/models/swallowing_epiglottis.glb');

export default SwallowingModel;
