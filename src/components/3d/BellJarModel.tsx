import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  BELL_JAR_PARTS,
  type BellJarMode,
} from '../../data/bellJarData';
import type { Language } from '../../store/useAppStore';

export interface BellJarModelProps {
  mode: BellJarMode;
  /** Target diaphragm position: 0 = pushed UP (Exhale), 0.5 = resting, 1 = pulled DOWN (Inhale) */
  pullAmount: number;
  playing: boolean;
  speed: number;
  /** In assembly mode, how many parts (0..5) have been placed on the lab bench */
  assemblyStep: number;
  hasLeak: boolean;
  showAirflow: boolean;
  showAllLabels: boolean;
  selectedPart: string | null;
  zoomedPart: string | null;
  language: Language;
  onPullChange: (nextPull: number) => void;
  onDragStateChange: (dragging: boolean) => void;
  onTelemetryTick?: (data: {
    pull: number;
    inflation: number;
    pressureKpa: number;
    flowDir: 'in' | 'out' | 'idle' | 'leak';
  }) => void;
  onToggleZoomPart: (partId: string) => void;
}

const R_JAR = 0.86;
const JAR_BOTTOM_Y = -0.88;
const LEFT_BRANCH_TIP = new THREE.Vector3(-0.34, 0.25, 0);
const RIGHT_BRANCH_TIP = new THREE.Vector3(0.34, 0.25, 0);
const AIR_PARTICLE_COUNT = 18;

/** Deterministic camera target center for each clickable apparatus piece */
export function getBellJarPartFocusCenter(partId: string): THREE.Vector3 {
  switch (partId) {
    case 'bell_jar':
      return new THREE.Vector3(0, 0.08, 0);
    case 'y_tube':
      return new THREE.Vector3(0, 0.65, 0);
    case 'stopper':
      return new THREE.Vector3(0, 1.18, 0);
    case 'balloons':
      return new THREE.Vector3(0, -0.05, 0);
    case 'rubber_sheet':
      return new THREE.Vector3(0, -0.98, 0);
    default:
      return new THREE.Vector3(0, 0.05, 0);
  }
}

/** Builds a smooth lab glass bell jar profile with rolled bottom rim and cylindrical neck */
function createBellJarGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(R_JAR + 0.04, JAR_BOTTOM_Y - 0.015),
    new THREE.Vector2(R_JAR + 0.045, JAR_BOTTOM_Y + 0.025),
    new THREE.Vector2(R_JAR, JAR_BOTTOM_Y + 0.055),
    new THREE.Vector2(R_JAR, 0.5),
    new THREE.Vector2(0.83, 0.66),
    new THREE.Vector2(0.71, 0.8),
    new THREE.Vector2(0.5, 0.91),
    new THREE.Vector2(0.32, 0.99),
    new THREE.Vector2(0.275, 1.05),
    new THREE.Vector2(0.275, 1.24),
    new THREE.Vector2(0.31, 1.26),
    new THREE.Vector2(0.31, 1.28),
    new THREE.Vector2(0.245, 1.28),
    new THREE.Vector2(0.245, 1.04),
  ];
  const geo = new THREE.LatheGeometry(pts, 56);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/** Builds a deformable balloon geometry (hanging down from [0,0,0] neck!) */
interface DeformableBalloon {
  geo: THREE.BufferGeometry;
  uSegs: number;
  vSegs: number;
}

function createDeformableBalloon(uSegs = 28, vSegs = 22): DeformableBalloon {
  const cols = uSegs + 1;
  const rows = vSegs + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices: number[] = [];

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const idx = i * cols + j;
      uvs[idx * 2] = j / uSegs;
      uvs[idx * 2 + 1] = i / vSegs;
    }
  }
  for (let i = 0; i < vSegs; i++) {
    for (let j = 0; j < uSegs; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return { geo, uSegs, vSegs };
}

/** Updates balloon vertices in place: wrinkled/droopy when deflated -> plump glossy tear-drop when inflated! */
function updateBalloonVertices(b: DeformableBalloon, inflation: number, sideSign: number) {
  const posAttr = b.geo.getAttribute('position') as THREE.BufferAttribute;
  const pos = posAttr.array as Float32Array;
  const cols = b.uSegs + 1;
  const rows = b.vSegs + 1;

  const inf = Math.max(0, Math.min(1, inflation));
  // Smooth elastic dimensions
  const length = THREE.MathUtils.lerp(0.56, 0.78, inf);
  const maxR = THREE.MathUtils.lerp(0.115, 0.315, Math.pow(inf, 0.85));
  const wrinkleAmp = (1 - inf) * 0.024;
  // Slightly swing outward as balloons swell so left & right balloons don't collide
  const flareOutX = sideSign * THREE.MathUtils.lerp(0.02, 0.075, inf);

  for (let i = 0; i < rows; i++) {
    const v = i / b.vSegs; // 0 = neck tied to Y-tube -> 1 = rounded bottom of balloon
    const y = -v * length;

    // Teardrop balloon radius profile
    let r = 0.056;
    if (v < 0.14) {
      // Narrow rubber neck tied to Y-tube
      r = THREE.MathUtils.lerp(0.058, 0.068, v / 0.14);
    } else {
      const bodyV = (v - 0.14) / 0.86; // 0..1
      const bulb = Math.sin(bodyV * Math.PI * 0.94);
      const teardrop = Math.pow(Math.max(0, bulb), 0.72) * (0.72 + 0.38 * bodyV);
      r = Math.max(0.002, 0.056 * (1 - bodyV) + maxR * teardrop);
    }
    if (i === rows - 1) r = 0.001;

    // Gentle outward sway of body center
    const cx = flareOutX * Math.sin(v * Math.PI * 0.85);

    for (let j = 0; j < cols; j++) {
      const u = j / b.uSegs;
      const phi = u * Math.PI * 2;
      // Vertical soft wrinkles when deflated, smooth taut rubber when inflated
      const wrinkle =
        v > 0.16 && v < 0.96
          ? Math.sin(phi * 6 + v * 5) * wrinkleAmp + Math.cos(phi * 4 - v * 7) * wrinkleAmp * 0.5
          : 0;
      const rr = Math.max(0.001, r + wrinkle);
      // Slight flattening in Z when completely deflated
      const zScale = THREE.MathUtils.lerp(0.68, 0.96, inf);

      const idx = (i * cols + j) * 3;
      pos[idx] = cx + Math.cos(phi) * rr;
      pos[idx + 1] = y;
      pos[idx + 2] = Math.sin(phi) * rr * zScale;
    }
  }

  posAttr.needsUpdate = true;
  b.geo.computeVertexNormals();
  if (!b.geo.boundingSphere) {
    b.geo.computeBoundingBox();
    b.geo.computeBoundingSphere();
  }
}

/** Builds a deformable circular bottom rubber sheet (diaphragm) anchored at R_JAR */
interface DeformableMembrane {
  geo: THREE.BufferGeometry;
  rings: number;
  segs: number;
}

function createDeformableMembrane(rings = 18, segs = 48): DeformableMembrane {
  const rCols = segs + 1;
  const rRows = rings + 1;
  const positions = new Float32Array(rCols * rRows * 3);
  const uvs = new Float32Array(rCols * rRows * 2);
  const indices: number[] = [];

  for (let i = 0; i < rRows; i++) {
    for (let j = 0; j < rCols; j++) {
      const idx = i * rCols + j;
      uvs[idx * 2] = j / segs;
      uvs[idx * 2 + 1] = i / rings;
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const a = i * rCols + j;
      const b = a + 1;
      const c = a + rCols;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return { geo, rings, segs };
}

function updateMembraneVertices(m: DeformableMembrane, pullAmount: number) {
  const posAttr = m.geo.getAttribute('position') as THREE.BufferAttribute;
  const pos = posAttr.array as Float32Array;
  const rCols = m.segs + 1;
  const rRows = m.rings + 1;

  // pullAmount: 0 = pushed UP (+0.33 dome), 0.5 = flat (0), 1.0 = pulled DOWN (-0.42 funnel)
  const centerDy = THREE.MathUtils.lerp(0.32, -0.42, pullAmount);

  for (let i = 0; i < rRows; i++) {
    const rho = i / m.rings; // 0 = center -> 1 = jar rim
    const r = rho * (R_JAR + 0.02);
    const shape =
      centerDy >= 0
        ? Math.cos(rho * Math.PI * 0.5) // smooth upward dome
        : Math.pow(Math.max(0, 1 - rho * rho), 1.35); // taut downward pull cone
    const y = JAR_BOTTOM_Y + centerDy * shape;

    for (let j = 0; j < rCols; j++) {
      const theta = (j / m.segs) * Math.PI * 2;
      const idx = (i * rCols + j) * 3;
      pos[idx] = Math.cos(theta) * r;
      pos[idx + 1] = y;
      pos[idx + 2] = Math.sin(theta) * r;
    }
  }

  posAttr.needsUpdate = true;
  m.geo.computeVertexNormals();
  if (!m.geo.boundingSphere) {
    m.geo.computeBoundingBox();
    m.geo.computeBoundingSphere();
  }
  return JAR_BOTTOM_Y + centerDy;
}

export const BellJarModel: React.FC<BellJarModelProps> = ({
  mode,
  pullAmount,
  playing,
  speed,
  assemblyStep,
  hasLeak,
  showAirflow,
  showAllLabels,
  selectedPart,
  zoomedPart,
  language,
  onPullChange,
  onDragStateChange,
  onTelemetryTick,
  onToggleZoomPart,
}) => {
  const jarGroupRef = useRef<THREE.Group>(null);
  const yTubeGroupRef = useRef<THREE.Group>(null);
  const balloonsGroupRef = useRef<THREE.Group>(null);
  const stopperGroupRef = useRef<THREE.Group>(null);
  const sheetGroupRef = useRef<THREE.Group>(null);
  const knotGroupRef = useRef<THREE.Group>(null);
  const airInstRef = useRef<THREE.InstancedMesh>(null);
  const leakInstRef = useRef<THREE.InstancedMesh>(null);

  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [hoveringHandle, setHoveringHandle] = useState(false);
  const [draggingHandle, setDraggingHandle] = useState(false);

  const smoothPullRef = useRef(pullAmount);
  const smoothInfRef = useRef(hasLeak ? 0.08 : pullAmount);
  const autoPhaseRef = useRef(0);
  const flowPhaseRef = useRef(0);
  const lastTelemetryRef = useRef(0);
  const pullAmountRef = useRef(pullAmount);
  pullAmountRef.current = pullAmount;

  // Build geometries once (StrictMode-safe — zero premature .dispose()!)
  const jarGeo = useMemo(() => createBellJarGeometry(), []);

  const yTubeGeos = useMemo(() => {
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.66, 0),
      new THREE.Vector3(0, 1.15, 0),
      new THREE.Vector3(0, 0.54, 0),
    ]);
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.56, 0),
      new THREE.Vector3(-0.18, 0.42, 0),
      LEFT_BRANCH_TIP.clone(),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.56, 0),
      new THREE.Vector3(0.18, 0.42, 0),
      RIGHT_BRANCH_TIP.clone(),
    ]);

    const stem = new THREE.TubeGeometry(stemCurve, 24, 0.07, 20, false);
    const leftBranch = new THREE.TubeGeometry(leftCurve, 18, 0.056, 18, false);
    const rightBranch = new THREE.TubeGeometry(rightCurve, 18, 0.056, 18, false);

    // Airflow trajectories (stem -> left/right balloons!)
    const leftAirPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.88, 0),
      new THREE.Vector3(0, 1.25, 0),
      new THREE.Vector3(0, 0.55, 0),
      new THREE.Vector3(-0.19, 0.4, 0),
      new THREE.Vector3(-0.35, 0.16, 0),
      new THREE.Vector3(-0.38, -0.18, 0),
    ]);
    const rightAirPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.88, 0),
      new THREE.Vector3(0, 1.25, 0),
      new THREE.Vector3(0, 0.55, 0),
      new THREE.Vector3(0.19, 0.4, 0),
      new THREE.Vector3(0.35, 0.16, 0),
      new THREE.Vector3(0.38, -0.18, 0),
    ]);
    // Side air leak path (through puncture hole on right wall of bell jar!)
    const leakAirPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.42, -0.18, 0.05),
      new THREE.Vector3(1.12, -0.2, 0.05),
      new THREE.Vector3(0.86, -0.22, 0.05),
      new THREE.Vector3(0.55, -0.34, 0.08),
      new THREE.Vector3(0.28, -0.58, 0.05),
    ]);

    return { stem, leftBranch, rightBranch, leftAirPath, rightAirPath, leakAirPath };
  }, []);

  const balloons = useMemo(() => {
    const left = createDeformableBalloon();
    const right = createDeformableBalloon();
    updateBalloonVertices(left, 0.48, -1);
    updateBalloonVertices(right, 0.48, 1);
    return { left, right };
  }, []);

  const membrane = useMemo(() => {
    const m = createDeformableMembrane();
    updateMembraneVertices(m, 0.5);
    return m;
  }, []);

  const particleGeo = useMemo(() => new THREE.SphereGeometry(0.032, 10, 10), []);

  // Realistic glass, elastic rubber, and cork PBR materials
  const materials = useMemo(() => {
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#dff4ff',
      roughness: 0.06,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 0.92,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const yTube = new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      roughness: 0.1,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
    });
    const stopper = new THREE.MeshPhysicalMaterial({
      color: '#475569',
      roughness: 0.62,
      metalness: 0.04,
      clearcoat: 0.12,
    });
    const balloon = new THREE.MeshPhysicalMaterial({
      color: '#dc2626',
      roughness: 0.26,
      metalness: 0.02,
      clearcoat: 0.62,
      clearcoatRoughness: 0.18,
      sheen: 0.4,
      sheenColor: new THREE.Color('#fca5a5'),
      side: THREE.DoubleSide,
    });
    const rubberBand = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.55,
    });
    const sheet = new THREE.MeshPhysicalMaterial({
      color: '#10b981',
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    const handleKnot = new THREE.MeshPhysicalMaterial({
      color: '#059669',
      emissive: new THREE.Color('#10b981'),
      emissiveIntensity: 0.22,
      roughness: 0.25,
      clearcoat: 0.65,
    });
    const airParticle = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.75,
      roughness: 0.15,
    });
    const leakParticle = new THREE.MeshStandardMaterial({
      color: '#fb7185',
      emissive: '#e11d48',
      emissiveIntensity: 0.8,
      roughness: 0.15,
    });
    return {
      glass,
      yTube,
      stopper,
      balloon,
      rubberBand,
      sheet,
      handleKnot,
      airParticle,
      leakParticle,
    };
  }, []);

  // Cursor feedback
  useEffect(() => {
    if (draggingHandle) {
      document.body.style.cursor = 'grabbing';
    } else if (hoveringHandle) {
      document.body.style.cursor = 'grab';
    } else if (hoveredPart) {
      document.body.style.cursor = 'pointer';
    } else {
      document.body.style.cursor = 'auto';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredPart, hoveringHandle, draggingHandle]);

  // Direct 3D vertical grab-and-drag on the bottom rubber membrane pull-knot!
  const startHandleDrag = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (mode === 'assembly' && assemblyStep < 5) return;

    const startY = e.clientY;
    const startPull = pullAmountRef.current;
    setDraggingHandle(true);
    onDragStateChange(true);

    const onMove = (ev: PointerEvent) => {
      const dy = ev.clientY - startY;
      // Dragging DOWN (+dy) increases pullAmount toward 1.0 (Inhale); UP (-dy) decreases toward 0.0 (Exhale)
      const next = Math.max(0, Math.min(1, startPull + dy / 170));
      onPullChange(next);
    };
    const onUp = () => {
      setDraggingHandle(false);
      onDragStateChange(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const tempDummy = useMemo(() => new THREE.Object3D(), []);
  const tempPos = useMemo(() => new THREE.Vector3(), []);

  // Visibility checks for Virtual Assembly mode (steps 1..5)
  const isAssembled = mode !== 'assembly';
  const showJar = isAssembled || assemblyStep >= 1;
  const showYTube = isAssembled || assemblyStep >= 2;
  const showBalloons = isAssembled || assemblyStep >= 3;
  const showStopper = isAssembled || assemblyStep >= 4;
  const showSheet = isAssembled || assemblyStep >= 5;
  const fullyBuilt = isAssembled || assemblyStep >= 5;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const smooth = Math.min(1, dt * 8.5);
    const elapsed = state.clock.elapsedTime;

    // 1. Determine target diaphragm pullAmount
    let targetPull = pullAmount;
    if (mode === 'auto' && playing) {
      autoPhaseRef.current += dt * 1.45 * speed;
      // Smooth sinusoidal inhale/exhale cycle [0.04 .. 0.96]
      targetPull = 0.5 + Math.sin(autoPhaseRef.current) * 0.46;
    } else if (!fullyBuilt) {
      targetPull = 0.5;
    }

    const prevPull = smoothPullRef.current;
    smoothPullRef.current = THREE.MathUtils.lerp(smoothPullRef.current, targetPull, Math.min(1, dt * 10));
    const curPull = smoothPullRef.current;
    const velocity = (curPull - prevPull) / Math.max(dt, 0.001);

    // 2. Real physics: if airtight (!hasLeak & fullyBuilt), balloons follow diaphragm pull!
    // If bell jar has a puncture leak OR isn't sealed yet, balloons stay limp/deflated!
    const targetInflation = !fullyBuilt || hasLeak ? 0.06 : curPull;
    smoothInfRef.current = THREE.MathUtils.lerp(smoothInfRef.current, targetInflation, Math.min(1, dt * 7.5));
    const curInf = smoothInfRef.current;

    // 3. Deform both soft red balloons & bottom stretchy rubber membrane live!
    updateBalloonVertices(balloons.left, curInf, -1);
    updateBalloonVertices(balloons.right, curInf, 1);
    const knotY = updateMembraneVertices(membrane, curPull);

    if (knotGroupRef.current) {
      knotGroupRef.current.position.y = knotY - 0.045;
      const knotScale = draggingHandle ? 1.24 : hoveringHandle ? 1.15 : 1 + Math.sin(elapsed * 3.5) * 0.04;
      knotGroupRef.current.scale.setScalar(knotScale);
    }

    // 4. Smooth assembly snap-in positions
    const snapY = (ref: React.RefObject<THREE.Group>, visible: boolean, dropOffset: number) => {
      if (!ref.current) return;
      const ty = visible ? 0 : dropOffset;
      ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, ty, smooth);
    };
    snapY(jarGroupRef, showJar, 0.6);
    snapY(yTubeGroupRef, showYTube, 0.8);
    snapY(balloonsGroupRef, showBalloons, 0.5);
    snapY(stopperGroupRef, showStopper, 0.9);
    snapY(sheetGroupRef, showSheet, -0.6);

    // 5. Bold hover highlights & clean isolation on zoom
    const highlightMat = (
      partId: string,
      mat: THREE.MeshPhysicalMaterial,
      baseOp: number,
      baseEmissive = 0
    ) => {
      const isHovered = hoveredPart === partId;
      const isZoomedHere = zoomedPart === partId;
      const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== partId);

      const targetOp = isOtherZoomed ? Math.min(baseOp, 0.14) : baseOp;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOp, smooth);
      if (isHovered && !isZoomedHere) {
        mat.emissive.set('#ffffff');
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.18, smooth * 1.4);
      } else {
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, baseEmissive, smooth);
      }
    };

    highlightMat('bell_jar', materials.glass, 0.24);
    highlightMat('y_tube', materials.yTube, 0.68);
    highlightMat('stopper', materials.stopper, 1.0);
    highlightMat('balloons', materials.balloon, 1.0);
    highlightMat('rubber_sheet', materials.sheet, 0.88);
    materials.handleKnot.emissiveIntensity = draggingHandle
      ? 0.55
      : hoveringHandle
        ? 0.42
        : 0.22;

    // 6. Live Airflow Particles (Y-Tube Inhalation/Exhalation OR Side Wall Leak!)
    const activeVelocity = Math.abs(velocity) > 0.04;
    const isInhaling = velocity > 0.04 || (mode !== 'auto' && curPull > 0.62 && !hasLeak);
    const isExhaling = velocity < -0.04 || (mode !== 'auto' && curPull < 0.36 && !hasLeak);
    const flowDir: 'in' | 'out' | 'idle' | 'leak' =
      hasLeak && (activeVelocity || Math.abs(curPull - 0.5) > 0.14)
        ? 'leak'
        : isInhaling && !hasLeak && fullyBuilt
          ? 'in'
          : isExhaling && !hasLeak && fullyBuilt
            ? 'out'
            : 'idle';

    flowPhaseRef.current = (flowPhaseRef.current + dt * (activeVelocity ? 0.72 : 0.36) * speed) % 1;

    if (airInstRef.current) {
      const showNormalAir =
        showAirflow && fullyBuilt && !hasLeak && !zoomedPart && (flowDir === 'in' || flowDir === 'out');
      airInstRef.current.visible = showNormalAir;
      if (showNormalAir) {
        const half = AIR_PARTICLE_COUNT / 2;
        for (let i = 0; i < AIR_PARTICLE_COUNT; i++) {
          const curve = i < half ? yTubeGeos.leftAirPath : yTubeGeos.rightAirPath;
          const rawT = (flowPhaseRef.current + (i % half) / half) % 1;
          // Inhale travels 0->1 (down into balloons); Exhale reverses 1->0 (up out of Y-tube!)
          const t = flowDir === 'in' ? rawT : 1 - rawT;
          curve.getPointAt(t, tempPos);
          const fade = Math.sin(t * Math.PI);
          tempDummy.position.copy(tempPos);
          tempDummy.scale.setScalar(0.85 * Math.max(0.15, fade));
          tempDummy.updateMatrix();
          airInstRef.current.setMatrixAt(i, tempDummy.matrix);
        }
        airInstRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (leakInstRef.current) {
      const showLeakAir = showAirflow && fullyBuilt && hasLeak && !zoomedPart && flowDir === 'leak';
      leakInstRef.current.visible = showLeakAir;
      if (showLeakAir) {
        const leakingIn = velocity >= 0 || curPull > 0.52;
        for (let i = 0; i < 10; i++) {
          const rawT = (flowPhaseRef.current * 1.15 + i / 10) % 1;
          const t = leakingIn ? rawT : 1 - rawT;
          yTubeGeos.leakAirPath.getPointAt(t, tempPos);
          const fade = Math.sin(t * Math.PI);
          tempDummy.position.copy(tempPos);
          tempDummy.scale.setScalar(0.9 * Math.max(0.15, fade));
          tempDummy.updateMatrix();
          leakInstRef.current.setMatrixAt(i, tempDummy.matrix);
        }
        leakInstRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // 7. Report live physiological/physical telemetry to HUD (~12 Hz)
    if (onTelemetryTick && elapsed - lastTelemetryRef.current > 0.08) {
      lastTelemetryRef.current = elapsed;
      // Atmospheric = 101.3 kPa. Pulling down drops internal pressure ~ -1.8 kPa; pushing up raises ~ +1.8 kPa
      const deltaP = !fullyBuilt || hasLeak ? 0 : (0.5 - curPull) * 3.6;
      const pressureKpa = Number((101.3 + deltaP).toFixed(1));
      onTelemetryTick({
        pull: curPull,
        inflation: curInf,
        pressureKpa,
        flowDir,
      });
    }
  });

  const handlePartClick = (partId: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return;
    onToggleZoomPart(partId);
  };

  const handleOver = (partId: string) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoveredPart(partId);
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoveredPart(null);
  };

  return (
    <group>
      {/* Subtle School Laboratory Bench Platform */}
      <mesh position={[0, -1.46, 0]} receiveShadow>
        <cylinderGeometry args={[1.55, 1.62, 0.08, 48]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.65} metalness={0.05} />
      </mesh>

      {/* 1. Glass Y-Tube (Trachea + Left & Right Bronchi) */}
      <group ref={yTubeGroupRef} visible={showYTube}>
        <mesh
          geometry={yTubeGeos.stem}
          material={materials.yTube}
          frustumCulled={false}
          onClick={handlePartClick('y_tube')}
          onPointerOver={handleOver('y_tube')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={yTubeGeos.leftBranch}
          material={materials.yTube}
          frustumCulled={false}
          onClick={handlePartClick('y_tube')}
          onPointerOver={handleOver('y_tube')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={yTubeGeos.rightBranch}
          material={materials.yTube}
          frustumCulled={false}
          onClick={handlePartClick('y_tube')}
          onPointerOver={handleOver('y_tube')}
          onPointerOut={handleOut}
        />
      </group>

      {/* 2. Two Soft-Deforming Red Rubber Balloons + Black Rubber Bands (Lungs) */}
      <group ref={balloonsGroupRef} visible={showBalloons}>
        {/* Left Balloon */}
        <group position={LEFT_BRANCH_TIP}>
          <mesh
            geometry={balloons.left.geo}
            material={materials.balloon}
            frustumCulled={false}
            castShadow
            receiveShadow
            onClick={handlePartClick('balloons')}
            onPointerOver={handleOver('balloons')}
            onPointerOut={handleOut}
          />
          <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, -0.35]} material={materials.rubberBand}>
            <torusGeometry args={[0.064, 0.015, 10, 24]} />
          </mesh>
        </group>

        {/* Right Balloon */}
        <group position={RIGHT_BRANCH_TIP}>
          <mesh
            geometry={balloons.right.geo}
            material={materials.balloon}
            frustumCulled={false}
            castShadow
            receiveShadow
            onClick={handlePartClick('balloons')}
            onPointerOver={handleOver('balloons')}
            onPointerOut={handleOut}
          />
          <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0.35]} material={materials.rubberBand}>
            <torusGeometry args={[0.064, 0.015, 10, 24]} />
          </mesh>
        </group>
      </group>

      {/* 3. One-Holed Rubber Stopper (Airtight Neck Seal) */}
      <group ref={stopperGroupRef} visible={showStopper}>
        <mesh
          position={[0, 1.18, 0]}
          material={materials.stopper}
          castShadow
          onClick={handlePartClick('stopper')}
          onPointerOver={handleOver('stopper')}
          onPointerOut={handleOut}
        >
          <cylinderGeometry args={[0.295, 0.245, 0.25, 36]} />
        </mesh>
      </group>

      {/* 4. Bottom Stretchy Rubber Membrane + Rubber Band + DIRECT 3D GRAB-AND-DRAG HANDLE (Diaphragm) */}
      <group ref={sheetGroupRef} visible={showSheet}>
        <mesh
          geometry={membrane.geo}
          material={materials.sheet}
          frustumCulled={false}
          onClick={handlePartClick('rubber_sheet')}
          onPointerOver={handleOver('rubber_sheet')}
          onPointerOut={handleOut}
        />

        {/* Thick Black Rubber Band Sealing Membrane to Bell Jar Rim */}
        <mesh position={[0, JAR_BOTTOM_Y + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.rubberBand}>
          <torusGeometry args={[R_JAR + 0.048, 0.024, 12, 56]} />
        </mesh>

        {/* Interactive Grabbable Pull-Knot Handle — DRAG UP/DOWN directly in 3D! */}
        <group ref={knotGroupRef} position={[0, JAR_BOTTOM_Y - 0.04, 0]}>
          <mesh
            material={materials.handleKnot}
            castShadow
            onPointerDown={startHandleDrag}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveringHandle(true);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveringHandle(false);
            }}
          >
            <sphereGeometry args={[0.088, 20, 20]} />
          </mesh>
          {/* Tactile Grab Ring around the Pull Knot */}
          <mesh
            position={[0, -0.04, 0]}
            rotation={[0, 0, 0]}
            onPointerDown={startHandleDrag}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveringHandle(true);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveringHandle(false);
            }}
          >
            <torusGeometry args={[0.115, 0.018, 10, 28]} />
            <meshStandardMaterial
              color={draggingHandle ? '#fbbf24' : '#34d399'}
              emissive={draggingHandle ? '#f59e0b' : '#10b981'}
              emissiveIntensity={draggingHandle || hoveringHandle ? 0.75 : 0.35}
            />
          </mesh>

          {/* Clean unobtrusive grab hint when hovering the pull handle */}
          {hoveringHandle && !draggingHandle && !zoomedPart && (
            <Html position={[0, -0.22, 0]} center style={{ pointerEvents: 'none' }}>
              <div className="whitespace-nowrap rounded-full bg-[#0A2540]/90 px-3 py-1 text-[10.5px] font-bold text-white shadow-md">
                {language === 'si'
                  ? 'අල්ලා පහළට / ඉහළට අදින්න ↕'
                  : language === 'ta'
                    ? 'பிடித்து கீழே / மேலே இழுக்கவும் ↕'
                    : 'Drag DOWN to Inhale / UP to Exhale ↕'}
              </div>
            </Html>
          )}
        </group>
      </group>

      {/* 5. Crystal-Clear Translucent Glass Bell Jar (Thoracic Cavity) — Non-blocking glass body so inner balloons & Y-tube are 100% directly clickable! */}
      <group ref={jarGroupRef} visible={showJar}>
        <mesh
          geometry={jarGeo}
          material={materials.glass}
          frustumCulled={false}
          renderOrder={3}
          raycast={() => null}
        />
        {/* Clickable outer shoulder rim ring so students can still hover & click the Bell Jar rim without blocking the inner balloons */}
        <mesh
          position={[0, 0.78, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          onClick={handlePartClick('bell_jar')}
          onPointerOver={handleOver('bell_jar')}
          onPointerOut={handleOut}
        >
          <torusGeometry args={[0.73, 0.06, 10, 40]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Visible Red-Rimmed Air Leak Puncture Hole when Air Leak Test is active! */}
        {hasLeak && (
          <group position={[R_JAR + 0.005, -0.22, 0.05]} rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <ringGeometry args={[0.075, 0.125, 24]} />
              <meshStandardMaterial
                color="#e11d48"
                emissive="#f43f5e"
                emissiveIntensity={0.75}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, 0, -0.003]}>
              <circleGeometry args={[0.075, 24]} />
              <meshBasicMaterial color="#1e293b" side={THREE.DoubleSide} />
            </mesh>
          </group>
        )}
      </group>

      {/* 6. Animated 3D Airflow Particles (Sky-Blue = Y-Tube Airflow, Rose-Red = Side Wall Leak!) */}
      <instancedMesh
        ref={airInstRef}
        args={[particleGeo, materials.airParticle, AIR_PARTICLE_COUNT]}
        frustumCulled={false}
        visible={false}
      />
      <instancedMesh
        ref={leakInstRef}
        args={[particleGeo, materials.leakParticle, 10]}
        frustumCulled={false}
        visible={false}
      />

      {/* Pin-Free Clean Hover / Zoom / All-Labels Mapping Badges (Apparatus -> Human Body Equivalent!) */}
      {BELL_JAR_PARTS.map((part) => {
        const isZoomedHere = zoomedPart === part.id;
        const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== part.id);
        const isHovered = hoveredPart === part.id;
        const isSelected = selectedPart === part.id;

        if (isOtherZoomed) return null;
        if (!showAllLabels && !isZoomedHere && !isHovered && !isSelected) return null;
        if (!isAssembled) {
          const reqStep =
            part.id === 'bell_jar'
              ? 1
              : part.id === 'y_tube'
                ? 2
                : part.id === 'balloons'
                  ? 3
                  : part.id === 'stopper'
                    ? 4
                    : 5;
          if (assemblyStep < reqStep) return null;
        }

        return (
          <Html
            key={part.id}
            position={part.pinAnchor}
            center
            zIndexRange={[30, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleZoomPart(part.id);
              }}
              onMouseEnter={() => setHoveredPart(part.id)}
              onMouseLeave={() => setHoveredPart(null)}
              style={{ pointerEvents: showAllLabels || isZoomedHere ? 'auto' : 'none' }}
              className={`whitespace-nowrap rounded-xl border px-3 py-1.5 text-left shadow-md backdrop-blur-md transition ${
                isZoomedHere
                  ? 'border-[#0066CC] bg-white/95 text-[#0A2540] ring-2 ring-[#0066CC]/20'
                  : 'border-slate-200/90 bg-white/92 text-slate-800 hover:border-[#0066CC]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold leading-tight">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: part.color }}
                />
                <span>{part.apparatusName[language]}</span>
              </div>
              <div className="mt-0.5 text-[10px] font-bold text-emerald-700">
                = {part.humanEquivalent[language]}
              </div>
            </button>
          </Html>
        );
      })}
    </group>
  );
};

export default BellJarModel;
