import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  getAlveoliPartsBySection,
  type AlveoliSimMode,
} from '../../data/alveoliData';
import type { Language } from '../../store/useAppStore';
import { createRealisticOrganMaterial } from './organMaterials';

export interface AlveolarClusterModelProps {
  simMode: AlveoliSimMode;
  playing: boolean;
  speed: number;
  cutaway: boolean;
  explodeAmount: number;
  xrayMode: boolean;
  showAllLabels: boolean;
  selectedPart: string | null;
  zoomedPart: string | null;
  language: Language;
  onToggleZoomPart: (partId: string) => void;
}

const LEFT_SAC_POS: [number, number, number] = [-0.64, 0.24, 0.04];
const CENTER_SAC_POS: [number, number, number] = [-0.24, -0.22, 0.14];
const RIGHT_SAC_POS: [number, number, number] = [0.42, -0.64, 0.14];

export function getClusterPartFocusCenter(partId: string, explodeAmount: number): THREE.Vector3 {
  switch (partId) {
    case 'cartilage_rings':
      return new THREE.Vector3(0.45, 0.92 + explodeAmount * 0.25, 0.0);
    case 'bronchiole':
      return new THREE.Vector3(0.26, 0.45, 0.0);
    case 'alveolar_sacs':
      return new THREE.Vector3(CENTER_SAC_POS[0], CENTER_SAC_POS[1], CENTER_SAC_POS[2] + explodeAmount * 0.22);
    case 'alveoli':
      return new THREE.Vector3(RIGHT_SAC_POS[0] + explodeAmount * 0.24, RIGHT_SAC_POS[1], RIGHT_SAC_POS[2] + 0.06);
    case 'blood_capillaries':
      return new THREE.Vector3(LEFT_SAC_POS[0] - explodeAmount * 0.62, LEFT_SAC_POS[1], LEFT_SAC_POS[2] + 0.08);
    default:
      return new THREE.Vector3(0, 0.04, 0);
  }
}

/** Deterministic grape-cluster sphere offsets around a sac center */
interface OrbDef {
  pos: [number, number, number];
  r: number;
}

function generateGrapeCluster(seedOffset: number, radiusScale: number): OrbDef[] {
  const orbs: OrbDef[] = [
    // Inner core
    { pos: [0, 0, 0], r: 0.24 * radiusScale },
    // Front & side organic grape buds
    { pos: [-0.21, 0.17, 0.13], r: 0.165 * radiusScale },
    { pos: [0.06, 0.23, 0.16], r: 0.17 * radiusScale },
    { pos: [0.23, 0.13, 0.1], r: 0.155 * radiusScale },
    { pos: [-0.26, -0.04, 0.15], r: 0.17 * radiusScale },
    { pos: [-0.04, 0.02, 0.24], r: 0.18 * radiusScale },
    { pos: [0.2, -0.08, 0.17], r: 0.165 * radiusScale },
    { pos: [-0.17, -0.23, 0.13], r: 0.16 * radiusScale },
    { pos: [0.08, -0.24, 0.15], r: 0.165 * radiusScale },
    // Back hemisphere buds so 360° rotation looks completely lush!
    { pos: [-0.2, 0.16, -0.17], r: 0.165 * radiusScale },
    { pos: [0.14, 0.19, -0.15], r: 0.165 * radiusScale },
    { pos: [-0.23, -0.1, -0.17], r: 0.16 * radiusScale },
    { pos: [0.02, -0.04, -0.24], r: 0.175 * radiusScale },
    { pos: [0.23, -0.13, -0.15], r: 0.16 * radiusScale },
    { pos: [-0.06, -0.26, -0.13], r: 0.155 * radiusScale },
  ];
  return orbs.map((o, i) => {
    const jitter = Math.sin(i * 4.3 + seedOffset) * 0.014;
    return {
      pos: [o.pos[0] + jitter, o.pos[1] - jitter * 0.7, o.pos[2] + jitter * 0.5],
      r: o.r,
    };
  });
}

/** Projects a ray direction from sac center onto the EXACT outer surface of the grape spheres (+ clearance) */
function projectOnSacSurface(
  center: [number, number, number],
  orbs: OrbDef[],
  azimuthDeg: number,
  elevDeg: number,
  extraClearance = 0.022
): [number, number, number] {
  const az = THREE.MathUtils.degToRad(azimuthDeg);
  const el = THREE.MathUtils.degToRad(elevDeg);
  // az = 0 -> +Z (front), +90 -> -X (left), -90 -> +X (right), 180 -> -Z (back)
  const dx = -Math.sin(az) * Math.cos(el);
  const dy = Math.sin(el);
  const dz = Math.cos(az) * Math.cos(el);

  let maxT = 0.34;
  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    const cx = o.pos[0];
    const cy = o.pos[1];
    const cz = o.pos[2];
    const b = dx * cx + dy * cy + dz * cz;
    const c = cx * cx + cy * cy + cz * cz - o.r * o.r;
    const disc = b * b - c;
    if (disc >= 0) {
      const t = b + Math.sqrt(disc);
      if (t > maxT) maxT = t;
    }
  }
  const dist = maxT + extraClearance;
  return [center[0] + dx * dist, center[1] + dy * dist, center[2] + dz * dist];
}

const AIR_COUNT = 16;

// 5 radiating inner septa partition fins inside the open cutaway sac (leaving central lumen open!)
const SEPTA_ANGLES = [0.22, 1.48, 2.74, 4.02, 5.26];

// 6 scalloped cutaway lobe buds framing the outer edge of the sliced-open sac (flush on z <= 0.04!)
const CUTAWAY_SCALLOP_RIM: { x: number; y: number; r: number }[] = [
  { x: -0.24, y: 0.22, r: 0.135 },
  { x: 0.04, y: 0.3, r: 0.14 },
  { x: 0.27, y: 0.16, r: 0.135 },
  { x: 0.28, y: -0.12, r: 0.14 },
  { x: 0.04, y: -0.3, r: 0.14 },
  { x: -0.24, y: -0.2, r: 0.135 },
];

// 5 concave honeycomb alveolar pocket bowls nested inside the open cutaway lumen
const CUTAWAY_POCKETS: { pos: [number, number, number]; r: number }[] = [
  { pos: [-0.14, 0.13, -0.05], r: 0.118 },
  { pos: [0.14, 0.12, -0.055], r: 0.116 },
  { pos: [-0.17, -0.06, -0.045], r: 0.115 },
  { pos: [0.16, -0.08, -0.05], r: 0.118 },
  { pos: [0.0, -0.17, -0.05], r: 0.12 },
];

export const AlveolarClusterModel: React.FC<AlveolarClusterModelProps> = ({
  simMode,
  playing,
  speed,
  cutaway,
  explodeAmount,
  xrayMode,
  showAllLabels,
  selectedPart,
  zoomedPart,
  language,
  onToggleZoomPart,
}) => {
  const bronchioleRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const leftSacRef = useRef<THREE.Group>(null);
  const centerSacRef = useRef<THREE.Group>(null);
  const rightCutawayRef = useRef<THREE.Group>(null);
  const capNetRef = useRef<THREE.Group>(null);
  const airInstRef = useRef<THREE.InstancedMesh>(null);

  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const flowRef = useRef(0);
  const clusterParts = useMemo(() => getAlveoliPartsBySection('cluster'), []);

  const sacOrbs = useMemo(
    () => ({
      left: generateGrapeCluster(1.2, 0.98),
      center: generateGrapeCluster(2.7, 1.04),
      right: generateGrapeCluster(4.1, 0.98),
    }),
    []
  );

  // Build bronchiole ducts, cartilage rings, surface-projected capillary web, and cutaway bowls once (StrictMode-safe!)
  const geoms = useMemo(() => {
    const mkTube = (pts: [number, number, number][], r: number, segs = 28) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      const geo = new THREE.TubeGeometry(curve, segs, r, 14, false);
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      return { curve, geo };
    };

    // Main slanted bronchiole stem (upper right down to center fork)
    const mainStem = mkTube(
      [
        [0.64, 1.38, -0.06],
        [0.48, 0.96, -0.04],
        [0.32, 0.56, -0.02],
        [0.18, 0.3, 0.0],
      ],
      0.165,
      30
    );
    // 3 Terminal bronchiole ducts leading into the 3 alveolar sacs + subtle open textbook side branch
    const ductLeft = mkTube(
      [
        [0.18, 0.32, 0.0],
        [-0.2, 0.28, 0.02],
        [LEFT_SAC_POS[0] + 0.08, LEFT_SAC_POS[1], LEFT_SAC_POS[2]],
      ],
      0.092
    );
    const ductCenter = mkTube(
      [
        [0.18, 0.3, 0.0],
        [-0.02, 0.06, 0.08],
        [CENTER_SAC_POS[0] + 0.04, CENTER_SAC_POS[1] + 0.06, CENTER_SAC_POS[2]],
      ],
      0.095
    );
    const ductRight = mkTube(
      [
        [0.18, 0.3, 0.0],
        [0.34, -0.08, -0.08],
        [RIGHT_SAC_POS[0], RIGHT_SAC_POS[1] + 0.18, RIGHT_SAC_POS[2] - 0.3],
      ],
      0.092
    );
    const ductStub = mkTube(
      [
        [0.24, 0.34, 0.0],
        [0.46, 0.2, 0.06],
        [0.62, 0.08, 0.1],
      ],
      0.072,
      14
    );

    // Helper: sample a smooth surface-hugging capillary curve across spherical angles around LEFT_SAC_POS!
    const mkSurfaceCap = (
      anglePairs: [number, number][],
      radius: number,
      tone: 'red' | 'mid' | 'blue'
    ) => {
      const pts: [number, number, number][] = [];
      for (let i = 0; i < anglePairs.length - 1; i++) {
        const [a0, e0] = anglePairs[i];
        const [a1, e1] = anglePairs[i + 1];
        const subSteps = 3;
        for (let s = 0; s < subSteps; s++) {
          if (i > 0 && s === 0) continue;
          const u = s / subSteps;
          const az = THREE.MathUtils.lerp(a0, a1, u);
          const el = THREE.MathUtils.lerp(e0, e1, u);
          pts.push(projectOnSacSurface(LEFT_SAC_POS, sacOrbs.left, az, el, 0.02));
        }
      }
      const [aLast, eLast] = anglePairs[anglePairs.length - 1];
      pts.push(projectOnSacSurface(LEFT_SAC_POS, sacOrbs.left, aLast, eLast, 0.02));
      return { ...mkTube(pts, radius, 34), tone };
    };

    const topEntry = projectOnSacSurface(LEFT_SAC_POS, sacOrbs.left, -18, 66, 0.022);
    const botExit = projectOnSacSurface(LEFT_SAC_POS, sacOrbs.left, -22, -62, 0.022);

    // Pulmonary Arteriole (red) & Venule (blue) running alongside the bronchiole directly into the projected capillary net
    const feedRed = mkTube(
      [
        [0.44, 1.36, -0.02],
        [0.28, 0.92, 0.02],
        [0.08, 0.56, 0.08],
        [-0.26, 0.58, 0.16],
        topEntry,
      ],
      0.034
    );
    const feedBlue = mkTube(
      [
        [0.82, 1.28, -0.04],
        [0.66, 0.84, 0.0],
        [0.48, 0.44, 0.06],
        [0.08, 0.08, 0.18],
        [-0.22, -0.1, 0.24],
        botExit,
      ],
      0.032
    );

    // Dense 13-vessel surface-projected 3D capillary web wrapping tightly OVER the outside of every grape bump!
    const capLoops = [
      // 5 front-to-left longitudinal meridian capillaries connecting top arterial feed -> bottom venous drain
      mkSurfaceCap([[-18, 66], [-22, 34], [-18, 0], [-18, -32], [-22, -62]], 0.02, 'red'),
      mkSurfaceCap([[-18, 66], [8, 42], [16, 8], [12, -28], [-22, -62]], 0.021, 'mid'),
      mkSurfaceCap([[-18, 66], [42, 46], [52, 12], [44, -24], [-22, -62]], 0.02, 'red'),
      mkSurfaceCap([[-18, 66], [78, 44], [88, 6], [78, -32], [-22, -62]], 0.019, 'blue'),
      mkSurfaceCap([[-18, 66], [116, 40], [126, 4], [116, -34], [-22, -62]], 0.018, 'mid'),
      // 4 front horizontal cross-anastomosis loops creating the unmistakable spiderweb lattice!
      mkSurfaceCap([[-34, 42], [4, 46], [44, 44], [86, 38], [122, 32]], 0.017, 'red'),
      mkSurfaceCap([[-36, 16], [2, 20], [42, 16], [84, 14], [126, 10]], 0.018, 'mid'),
      mkSurfaceCap([[-32, -12], [6, -8], [46, -12], [86, -14], [124, -14]], 0.017, 'blue'),
      mkSurfaceCap([[-26, -38], [14, -36], [54, -36], [92, -36]], 0.016, 'blue'),
      // 1 diagonal front anastomosis across the middle alveoli
      mkSurfaceCap([[-16, 48], [26, 22], [66, -4], [102, -26]], 0.016, 'red'),
      // 3 back-hemisphere loops so orbiting 360° shows the capillary cage all the way around!
      mkSurfaceCap([[-18, 66], [168, 38], [176, 2], [168, -34], [-22, -62]], 0.018, 'mid'),
      mkSurfaceCap([[-18, 66], [225, 36], [232, 0], [224, -36], [-22, -62]], 0.018, 'blue'),
      mkSurfaceCap([[126, 10], [176, 8], [230, 8], [285, 10]], 0.016, 'red'),
    ];

    // C-shaped hyaline cartilage ring transforms along the slanted bronchiole stem
    const ringCount = 6;
    const rings: { pos: THREE.Vector3; quat: THREE.Quaternion }[] = [];
    const zAxis = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < ringCount; i++) {
      const t = 0.08 + (i / (ringCount - 1)) * 0.68;
      const pt = mainStem.curve.getPointAt(t);
      const tan = mainStem.curve.getTangentAt(t).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(zAxis, tan);
      rings.push({ pos: pt, quat });
    }

    // Airway flow curves from top of bronchiole into the 3 alveolar sacs
    const airPaths = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.68, 1.5, -0.06),
        new THREE.Vector3(0.45, 0.88, -0.03),
        new THREE.Vector3(0.18, 0.32, 0.0),
        new THREE.Vector3(-0.22, 0.28, 0.02),
        new THREE.Vector3(LEFT_SAC_POS[0], LEFT_SAC_POS[1], LEFT_SAC_POS[2]),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.68, 1.5, -0.06),
        new THREE.Vector3(0.45, 0.88, -0.03),
        new THREE.Vector3(0.18, 0.32, 0.0),
        new THREE.Vector3(-0.02, 0.06, 0.08),
        new THREE.Vector3(CENTER_SAC_POS[0], CENTER_SAC_POS[1], CENTER_SAC_POS[2]),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.68, 1.5, -0.06),
        new THREE.Vector3(0.45, 0.88, -0.03),
        new THREE.Vector3(0.18, 0.32, 0.0),
        new THREE.Vector3(0.34, -0.1, 0.02),
        new THREE.Vector3(RIGHT_SAC_POS[0], RIGHT_SAC_POS[1], RIGHT_SAC_POS[2]),
      ]),
    ];

    const orbGeo = new THREE.SphereGeometry(1, 20, 20);
    const junctionGeo = new THREE.SphereGeometry(0.168, 18, 16);
    const stubRimGeo = new THREE.RingGeometry(0.044, 0.072, 20);

    // PERFECT back-hemisphere unit bowl: phi in [PI, 2*PI] => z <= 0, flat circular open rim in z = 0 facing +Z!
    const halfBowlGeo = new THREE.SphereGeometry(1, 28, 22, Math.PI, Math.PI, 0, Math.PI);
    // Flat fleshy cross-section wall ring bridging outer shell (r = 0.345) and inner lining (r = 0.295) at z = 0!
    const cutFaceRingGeo = new THREE.RingGeometry(0.288, 0.348, 40);
    const cutFaceTorusGeo = new THREE.TorusGeometry(0.318, 0.03, 14, 40);
    // Thin radial septa divider fins inside the hollow cutaway alveolar sac
    const septaFinGeo = new THREE.BoxGeometry(0.11, 0.024, 0.16);
    const pocketRimGeo = new THREE.TorusGeometry(1, 0.14, 10, 22);
    const ductPortalGeo = new THREE.CircleGeometry(0.068, 20);

    const ringGeo = new THREE.TorusGeometry(0.184, 0.028, 12, 32, Math.PI * 1.55);
    const particleGeo = new THREE.SphereGeometry(0.032, 10, 10);

    return {
      mainStem,
      ductLeft,
      ductCenter,
      ductRight,
      ductStub,
      junctionGeo,
      stubRimGeo,
      feedRed,
      feedBlue,
      capLoops,
      rings,
      airPaths,
      orbGeo,
      halfBowlGeo,
      cutFaceRingGeo,
      cutFaceTorusGeo,
      septaFinGeo,
      pocketRimGeo,
      ductPortalGeo,
      ringGeo,
      particleGeo,
    };
  }, [sacOrbs.left]);

  const materials = useMemo(() => {
    const sac = createRealisticOrganMaterial('alveoli_sac', '#ec9c8a');
    const alveolusCut = createRealisticOrganMaterial('alveoli_sac', '#e48978');
    const alveolusCutFace = new THREE.MeshStandardMaterial({
      color: '#f3b2a0',
      roughness: 0.44,
      side: THREE.DoubleSide,
    });
    // Bright warm cream inner lining of the sliced-open alveolar sac (matches textbook cutaway lumen!)
    const alveolusInner = new THREE.MeshStandardMaterial({
      color: '#fef5d4',
      emissive: '#fde68a',
      emissiveIntensity: 0.14,
      roughness: 0.48,
      side: THREE.BackSide,
    });
    const alveolusSepta = new THREE.MeshStandardMaterial({
      color: '#f6cfa9',
      emissive: '#f59e0b',
      emissiveIntensity: 0.06,
      roughness: 0.5,
    });
    const alveolusPocket = new THREE.MeshStandardMaterial({
      color: '#d99a74',
      roughness: 0.55,
      side: THREE.BackSide,
    });
    const ductPortalMat = new THREE.MeshStandardMaterial({
      color: '#7c3f2e',
      roughness: 0.75,
    });
    const bronchiole = createRealisticOrganMaterial('alveoli_bronchiole', '#e2a39e');
    const cartilage = createRealisticOrganMaterial('alveoli_cartilage', '#dbe4ef');
    const capRed = createRealisticOrganMaterial('villus_arteriole', '#dc2626');
    const capMid = createRealisticOrganMaterial('villus_capillary_mid', '#9333ea');
    const capBlue = createRealisticOrganMaterial('villus_venule', '#2563eb');
    const airParticle = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.75,
      roughness: 0.2,
    });
    return {
      sac,
      alveolusCut,
      alveolusCutFace,
      alveolusInner,
      alveolusSepta,
      alveolusPocket,
      ductPortalMat,
      bronchiole,
      cartilage,
      capRed,
      capMid,
      capBlue,
      airParticle,
    };
  }, []);

  useEffect(() => {
    document.body.style.cursor = hoveredPart ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredPart]);

  const tempDummy = useMemo(() => new THREE.Object3D(), []);
  const tempPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const smooth = Math.min(1, dt * 8.0);
    const elapsed = state.clock.elapsedTime;

    const isSimRunning = simMode !== 'explore' && playing;
    if (isSimRunning) {
      flowRef.current = (flowRef.current + dt * 0.34 * speed) % 1;
    }

    // Subtle living breathing expansion on the 3 alveolar sacs ONLY when simulation is running
    const breathPulse = isSimRunning ? 1 + Math.sin(elapsed * 2.4 * speed) * 0.036 : 1;

    const moveGrp = (
      ref: React.RefObject<THREE.Group>,
      tx: number,
      ty: number,
      tz: number,
      targetScale = 1
    ) => {
      if (!ref.current) return;
      ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, tx, smooth);
      ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, ty, smooth);
      ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, tz, smooth);
      const nextS = THREE.MathUtils.lerp(ref.current.scale.x, targetScale, smooth);
      ref.current.scale.setScalar(nextS);
    };

    const hoverBoost = (id: string) => (!zoomedPart && hoveredPart === id ? 1.03 : 1.0);

    moveGrp(bronchioleRef, 0, 0, 0, hoverBoost('bronchiole'));
    moveGrp(ringsRef, 0, explodeAmount * 0.25, 0, hoverBoost('cartilage_rings'));
    moveGrp(leftSacRef, LEFT_SAC_POS[0], LEFT_SAC_POS[1], LEFT_SAC_POS[2], breathPulse * hoverBoost('alveolar_sacs'));
    moveGrp(
      centerSacRef,
      CENTER_SAC_POS[0],
      CENTER_SAC_POS[1],
      CENTER_SAC_POS[2] + explodeAmount * 0.22,
      breathPulse * hoverBoost('alveolar_sacs')
    );
    moveGrp(
      rightCutawayRef,
      RIGHT_SAC_POS[0] + explodeAmount * 0.24,
      RIGHT_SAC_POS[1],
      RIGHT_SAC_POS[2],
      breathPulse * hoverBoost('alveoli')
    );
    moveGrp(capNetRef, -explodeAmount * 0.62, 0, explodeAmount * 0.08, hoverBoost('blood_capillaries'));

    // Authentic PBR opacity & crisp hover highlight
    const updateMat = (
      partId: string,
      mat: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial,
      baseEmissiveIntensity = 0
    ) => {
      const isZoomedHere = zoomedPart === partId;
      const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== partId);
      const isHovered = hoveredPart === partId;
      const isOtherHovered = Boolean(!zoomedPart && hoveredPart && hoveredPart !== partId);

      let targetOp = 1.0;
      if (isOtherZoomed) {
        targetOp = 0.15;
      } else if (xrayMode) {
        if (partId === 'blood_capillaries' || partId === 'bronchiole' || isZoomedHere || isHovered) {
          targetOp = 1.0;
        } else {
          targetOp = 0.24;
        }
      } else if (isOtherHovered) {
        targetOp = 0.84;
      }

      const nextOp = THREE.MathUtils.lerp(mat.opacity, targetOp, smooth);
      mat.opacity = Math.abs(nextOp - targetOp) < 0.005 ? targetOp : nextOp;
      const shouldTrans = mat.opacity < 0.99;
      if (mat.transparent !== shouldTrans) {
        mat.transparent = shouldTrans;
        mat.needsUpdate = true;
      }
      mat.depthWrite = !shouldTrans;

      if ('emissive' in mat) {
        if (isHovered && !isZoomedHere) {
          mat.emissiveIntensity = THREE.MathUtils.lerp(
            mat.emissiveIntensity,
            Math.max(0.18, baseEmissiveIntensity + 0.12),
            smooth * 1.4
          );
        } else {
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, baseEmissiveIntensity, smooth);
        }
      }
    };

    updateMat('bronchiole', materials.bronchiole);
    updateMat('cartilage_rings', materials.cartilage);
    updateMat('alveolar_sacs', materials.sac);
    updateMat('alveoli', materials.alveolusCut);
    updateMat('alveoli', materials.alveolusCutFace);
    updateMat('alveoli', materials.alveolusInner, 0.14);
    updateMat('alveoli', materials.alveolusSepta, 0.06);
    updateMat('alveoli', materials.alveolusPocket);
    updateMat('alveoli', materials.ductPortalMat);
    updateMat('blood_capillaries', materials.capRed);
    updateMat('blood_capillaries', materials.capMid);
    updateMat('blood_capillaries', materials.capBlue);

    // Airflow particles down bronchiole into alveolar sacs
    if (airInstRef.current) {
      const showAir = simMode !== 'explore' && !zoomedPart && explodeAmount < 0.2;
      airInstRef.current.visible = showAir;
      if (showAir) {
        const isExhale = simMode === 'co2_only';
        materials.airParticle.color.set(isExhale ? '#60a5fa' : '#f87171');
        materials.airParticle.emissive.set(isExhale ? '#2563eb' : '#dc2626');
        for (let i = 0; i < AIR_COUNT; i++) {
          const curve = geoms.airPaths[i % geoms.airPaths.length];
          const rawT = (flowRef.current + i / AIR_COUNT) % 1;
          const t = isExhale ? 1 - rawT : rawT;
          curve.getPointAt(t, tempPos);
          const sc = Math.sin(t * Math.PI);
          tempDummy.position.copy(tempPos);
          tempDummy.scale.setScalar(0.85 * Math.max(0.2, sc));
          tempDummy.updateMatrix();
          airInstRef.current.setMatrixAt(i, tempDummy.matrix);
        }
        airInstRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  const handleClick = (partId: string) => (e: ThreeEvent<MouseEvent>) => {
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
      {/* 1. Bronchiole, Smooth Junction & Terminal Alveolar Ducts */}
      <group ref={bronchioleRef}>
        <mesh
          geometry={geoms.mainStem.geo}
          material={materials.bronchiole}
          frustumCulled={false}
          castShadow
          onClick={handleClick('bronchiole')}
          onPointerOver={handleOver('bronchiole')}
          onPointerOut={handleOut}
        />
        {/* Smooth organic branching junction bulb */}
        <mesh
          geometry={geoms.junctionGeo}
          material={materials.bronchiole}
          position={[0.18, 0.3, 0.0]}
          frustumCulled={false}
          onClick={handleClick('bronchiole')}
          onPointerOver={handleOver('bronchiole')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.ductLeft.geo}
          material={materials.bronchiole}
          frustumCulled={false}
          onClick={handleClick('bronchiole')}
          onPointerOver={handleOver('bronchiole')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.ductCenter.geo}
          material={materials.bronchiole}
          frustumCulled={false}
          onClick={handleClick('bronchiole')}
          onPointerOver={handleOver('bronchiole')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.ductRight.geo}
          material={materials.bronchiole}
          frustumCulled={false}
          onClick={handleClick('bronchiole')}
          onPointerOver={handleOver('bronchiole')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.ductStub.geo}
          material={materials.bronchiole}
          frustumCulled={false}
          onClick={handleClick('bronchiole')}
          onPointerOver={handleOver('bronchiole')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.stubRimGeo}
          material={materials.alveolusCutFace}
          position={[0.625, 0.075, 0.105]}
          rotation={[0.25, 0.65, 0]}
          frustumCulled={false}
          onClick={handleClick('bronchiole')}
          onPointerOver={handleOver('bronchiole')}
          onPointerOut={handleOut}
        />
      </group>

      {/* 2. C-Shaped Hyaline Cartilage Rings */}
      <group ref={ringsRef}>
        {geoms.rings.map((ring, idx) => (
          <mesh
            key={idx}
            geometry={geoms.ringGeo}
            material={materials.cartilage}
            position={ring.pos}
            quaternion={ring.quat}
            frustumCulled={false}
            castShadow
            onClick={handleClick('cartilage_rings')}
            onPointerOver={handleOver('cartilage_rings')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* 3A. Upper-Left Alveolar Sac (Wrapped Externally by Surface-Projected Capillary Net) */}
      <group ref={leftSacRef} position={LEFT_SAC_POS}>
        {sacOrbs.left.map((o, idx) => (
          <mesh
            key={idx}
            geometry={geoms.orbGeo}
            material={materials.sac}
            position={o.pos}
            scale={o.r}
            frustumCulled={false}
            castShadow
            receiveShadow
            onClick={handleClick('alveolar_sacs')}
            onPointerOver={handleOver('alveolar_sacs')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* 3B. Center-Front Intact Alveolar Sac (Classic Grape Cluster) */}
      <group ref={centerSacRef} position={CENTER_SAC_POS}>
        {sacOrbs.center.map((o, idx) => (
          <mesh
            key={idx}
            geometry={geoms.orbGeo}
            material={materials.sac}
            position={o.pos}
            scale={o.r}
            frustumCulled={false}
            castShadow
            receiveShadow
            onClick={handleClick('alveolar_sacs')}
            onPointerOver={handleOver('alveolar_sacs')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* 4. Lower-Right Alveoli Sac: Clean Wide Sliced-Open Cross-Section (OR Full 360° Grape Cluster) */}
      <group ref={rightCutawayRef} position={RIGHT_SAC_POS}>
        {!cutaway ? (
          /* Closed Full 360° Alveolar Sac */
          sacOrbs.right.map((o, idx) => (
            <mesh
              key={idx}
              geometry={geoms.orbGeo}
              material={materials.alveolusCut}
              position={o.pos}
              scale={o.r}
              frustumCulled={false}
              castShadow
              receiveShadow
              onClick={handleClick('alveoli')}
              onPointerOver={handleOver('alveoli')}
              onPointerOut={handleOut}
            />
          ))
        ) : (
          /* Wide Open Front-Facing Cutaway Alveolar Sac (Flush Slice Plane at z = +0.06, ZERO Front Occlusion!) */
          <group>
            {/* Back hemisphere exterior grape orbs (strictly behind the inner bowl so 360° back view stays lush with zero poke-through) */}
            {sacOrbs.right.slice(9).map((o, idx) => (
              <mesh
                key={idx}
                geometry={geoms.orbGeo}
                material={materials.alveolusCut}
                position={[o.pos[0] * 1.18, o.pos[1] * 1.18, o.pos[2] - 0.21]}
                scale={o.r * 1.05}
                frustumCulled={false}
                castShadow
                onClick={handleClick('alveoli')}
                onPointerOver={handleOver('alveoli')}
                onPointerOut={handleOut}
              />
            ))}

            {/* 6 Scalloped Perimeter Alveoli Half-Bowls framing the outer edge of the cutaway slice */}
            {CUTAWAY_SCALLOP_RIM.map((lobe, idx) => (
              <mesh
                key={idx}
                geometry={geoms.halfBowlGeo}
                material={materials.alveolusCut}
                position={[lobe.x, lobe.y, 0.02]}
                scale={lobe.r}
                frustumCulled={false}
                castShadow
                onClick={handleClick('alveoli')}
                onPointerOver={handleOver('alveoli')}
                onPointerOut={handleOut}
              />
            ))}

            {/* Main Wide Open Cutaway Alveolar Sac Bowl (centered on slice plane z = +0.05) */}
            <group position={[0, 0, 0.05]}>
              {/* Outer pink-coral shell */}
              <mesh
                geometry={geoms.halfBowlGeo}
                material={materials.alveolusCut}
                scale={0.345}
                frustumCulled={false}
                castShadow
                onClick={handleClick('alveoli')}
                onPointerOver={handleOver('alveoli')}
                onPointerOut={handleOut}
              />

              {/* Bright warm pale-cream moist hollow lumen wall (BackSide facing straight at camera!) */}
              <mesh
                geometry={geoms.halfBowlGeo}
                material={materials.alveolusInner}
                scale={0.295}
                frustumCulled={false}
                onClick={handleClick('alveoli')}
                onPointerOver={handleOver('alveoli')}
                onPointerOut={handleOut}
              />

              {/* Clean flat fleshy pink cross-section cut edge ring */}
              <mesh
                geometry={geoms.cutFaceRingGeo}
                material={materials.alveolusCutFace}
                position={[0, 0, 0.002]}
                frustumCulled={false}
                onClick={handleClick('alveoli')}
                onPointerOver={handleOver('alveoli')}
                onPointerOut={handleOut}
              />
              <mesh
                geometry={geoms.cutFaceTorusGeo}
                material={materials.alveolusCutFace}
                position={[0, 0, 0.0]}
                scale={[1, 1, 0.55]}
                frustumCulled={false}
                onClick={handleClick('alveoli')}
                onPointerOver={handleOver('alveoli')}
                onPointerOut={handleOut}
              />

              {/* 5 Radiating Alveolar Septa Walls subdividing the hollow sac into textbook clover/honeycomb pockets */}
              {SEPTA_ANGLES.map((ang, idx) => {
                const rad = 0.215;
                return (
                  <mesh
                    key={idx}
                    geometry={geoms.septaFinGeo}
                    material={materials.alveolusSepta}
                    position={[Math.cos(ang) * rad, Math.sin(ang) * rad, -0.095]}
                    rotation={[0, 0, ang]}
                    frustumCulled={false}
                    onClick={handleClick('alveoli')}
                    onPointerOver={handleOver('alveoli')}
                    onPointerOut={handleOut}
                  />
                );
              })}

              {/* 5 Concave Inner Alveolar Air Pockets nested around the central lumen */}
              {CUTAWAY_POCKETS.map((pk, idx) => (
                <group key={idx} position={pk.pos}>
                  <mesh
                    geometry={geoms.halfBowlGeo}
                    material={materials.alveolusPocket}
                    scale={pk.r}
                    frustumCulled={false}
                    onClick={handleClick('alveoli')}
                    onPointerOver={handleOver('alveoli')}
                    onPointerOut={handleOut}
                  />
                  <mesh
                    geometry={geoms.pocketRimGeo}
                    material={materials.alveolusSepta}
                    scale={pk.r * 0.94}
                    frustumCulled={false}
                    onClick={handleClick('alveoli')}
                    onPointerOver={handleOver('alveoli')}
                    onPointerOut={handleOut}
                  />
                </group>
              ))}

              {/* Bronchiole Air Entry Opening at back-top of the hollow alveolar sac */}
              <mesh
                geometry={geoms.ductPortalGeo}
                material={materials.ductPortalMat}
                position={[0, 0.08, -0.265]}
                frustumCulled={false}
                onClick={handleClick('alveoli')}
                onPointerOver={handleOver('alveoli')}
                onPointerOut={handleOut}
              />
            </group>
          </group>
        )}
      </group>

      {/* 5. Dense Surface-Projected 3D Blood Capillary Network Wrapping the Upper-Left Alveolar Sac */}
      <group ref={capNetRef}>
        <mesh
          geometry={geoms.feedRed.geo}
          material={materials.capRed}
          frustumCulled={false}
          castShadow
          onClick={handleClick('blood_capillaries')}
          onPointerOver={handleOver('blood_capillaries')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.feedBlue.geo}
          material={materials.capBlue}
          frustumCulled={false}
          castShadow
          onClick={handleClick('blood_capillaries')}
          onPointerOver={handleOver('blood_capillaries')}
          onPointerOut={handleOut}
        />
        {geoms.capLoops.map((loop, idx) => (
          <mesh
            key={idx}
            geometry={loop.geo}
            material={
              loop.tone === 'red'
                ? materials.capRed
                : loop.tone === 'mid'
                  ? materials.capMid
                  : materials.capBlue
            }
            frustumCulled={false}
            castShadow
            onClick={handleClick('blood_capillaries')}
            onPointerOver={handleOver('blood_capillaries')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* Live Air Stream Particles down Bronchiole */}
      <instancedMesh
        ref={airInstRef}
        args={[geoms.particleGeo, materials.airParticle, AIR_COUNT]}
        frustumCulled={false}
        visible={false}
      />

      {/* Pin-Free Clean Hover / Zoom / All-Labels Badges */}
      {clusterParts.map((part) => {
        const isZoomedHere = zoomedPart === part.id;
        const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== part.id);
        const isHovered = hoveredPart === part.id;
        const isSelected = selectedPart === part.id;

        if (isOtherZoomed) return null;
        if (!showAllLabels && !isZoomedHere && !isHovered && !isSelected) return null;

        let [px, py, pz] = part.pinAnchor;
        if (part.id === 'blood_capillaries') px -= explodeAmount * 0.62;
        else if (part.id === 'cartilage_rings') py += explodeAmount * 0.25;
        else if (part.id === 'alveoli') px += explodeAmount * 0.24;

        return (
          <Html
            key={part.id}
            position={[px, py, pz]}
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
                <span>{part.name[language]}</span>
              </div>
              <div className="mt-0.5 text-[9.5px] font-semibold text-[#0066CC]">
                {isZoomedHere ? 'Click again to zoom out' : 'Click part to zoom in'}
              </div>
            </button>
          </Html>
        );
      })}
    </group>
  );
};

export default AlveolarClusterModel;
