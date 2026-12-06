import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  VILLUS_PARTS,
  type VillusMode,
} from '../../data/villusData';
import type { Language } from '../../store/useAppStore';
import { createRealisticOrganMaterial } from './organMaterials';

export interface VillusModelProps {
  mode: VillusMode;
  playing: boolean;
  speed: number;
  cutaway: boolean;
  explodeAmount: number;
  xrayMode: boolean;
  showAllLabels: boolean;
  selectedPart: string | null;
  zoomedPart: string | null;
  language: Language;
  onSelectPart: (partId: string) => void;
  onToggleZoomPart: (partId: string) => void;
}

const HERO_X = 0.44;
const BASE_Y = -0.82;
const HERO_HEIGHT = 1.92; // rises from -0.82 to +1.10

// Front cutaway opening facing +Z (theta = 0 faces +Z)
const CUT_START = Math.PI * 0.37;
const CUT_END = Math.PI * 1.63;

/** Deterministic camera target center for each clickable villus part */
export function getVillusPartFocusCenter(partId: string, explodeAmount: number): THREE.Vector3 {
  switch (partId) {
    case 'epithelial_wall':
      return new THREE.Vector3(HERO_X + 0.16 + explodeAmount * 0.62, 0.22, 0.08);
    case 'microvilli':
      return new THREE.Vector3(HERO_X + explodeAmount * 0.62, 1.02, 0.04);
    case 'blood_capillaries':
      return new THREE.Vector3(HERO_X - explodeAmount * 0.44, 0.26, 0.12 + explodeAmount * 0.18);
    case 'lacteal':
      return new THREE.Vector3(HERO_X, 0.08, 0.02);
    case 'circular_fold':
      return new THREE.Vector3(-0.56, 0.02, 0.02);
    default:
      return new THREE.Vector3(0.05, 0.05, 0);
  }
}

/**
 * Finger-like villus profile radius at normalized height t in [0..1]
 * Slightly flared base -> smooth cylindrical column -> rounded hemispherical dome apex
 */
function sampleVillusOuterRadius(t: number, maxR: number): number {
  if (t > 0.78) {
    const domeT = (t - 0.78) / 0.22; // 0..1
    return maxR * Math.sqrt(Math.max(0.0001, 1 - domeT * domeT));
  }
  const baseFlare = Math.exp(-t * 6.5) * 0.08;
  const gentleTaper = 1 - t * 0.08;
  return maxR * (gentleTaper + baseFlare);
}

/**
 * Builds a thick-walled, watertight finger-like villus dome shell (either front-cutaway or full 360°)
 * with outer wall, inner cavity wall, cut cross-section rims (showing 1-cell epithelial thickness!),
 * and bottom rim — completely StrictMode-safe with computed normals & bounding spheres.
 */
function createVillusDomeShell(
  height: number,
  maxRadius: number,
  wallThick: number,
  isCutaway: boolean
): THREE.BufferGeometry {
  const rSegs = 40;
  const hSegs = 44;
  const rCols = rSegs + 1;
  const hRows = hSegs + 1;

  const surfaceVerts = rCols * hRows;
  const cutEdgeVerts = isCutaway ? hRows * 2 : 0;
  const rimVerts = rCols * 2;

  const offOuter = 0;
  const offInner = surfaceVerts;
  const offCutRight = surfaceVerts * 2;
  const offCutLeft = offCutRight + cutEdgeVerts;
  const offBottom = offCutLeft + cutEdgeVerts;
  const totalVerts = offBottom + rimVerts;

  const positions = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices: number[] = [];

  const thetaStart = isCutaway ? CUT_START : 0;
  const thetaEnd = isCutaway ? CUT_END : Math.PI * 2;

  const setV = (idx: number, x: number, y: number, z: number, u: number, v: number) => {
    positions[idx * 3] = x;
    positions[idx * 3 + 1] = y;
    positions[idx * 3 + 2] = z;
    uvs[idx * 2] = u;
    uvs[idx * 2 + 1] = v;
  };

  for (let i = 0; i < hRows; i++) {
    const t = i / hSegs;
    const y = BASE_Y + t * height;
    const rOut = sampleVillusOuterRadius(t, maxRadius);
    // Keep inner dome cleanly nested beneath outer dome
    const innerTopT = Math.min(1, t / 0.945);
    const rIn =
      t >= 0.945
        ? 0.002
        : Math.max(0.002, sampleVillusOuterRadius(innerTopT, maxRadius - wallThick));
    const yIn =
      t >= 0.945
        ? BASE_Y + 0.945 * height
        : BASE_Y + t * height;

    for (let j = 0; j < rCols; j++) {
      const u = j / rSegs;
      const theta = THREE.MathUtils.lerp(thetaStart, thetaEnd, u);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      // Subtle cobblestone bumpiness representing individual epithelial cells on outer wall
      const cellRipple = 1 + Math.sin(t * 48) * Math.cos(theta * 14) * 0.012;
      const xOut = sinT * rOut * cellRipple;
      const zOut = cosT * rOut * cellRipple;
      const xIn = sinT * rIn;
      const zIn = cosT * rIn;

      setV(offOuter + i * rCols + j, xOut, y, zOut, u * 2.2, t * 2.6);
      setV(offInner + i * rCols + j, xIn, yIn, zIn, u * 2.2, t * 2.6);

      if (isCutaway && j === 0) {
        const cr = offCutRight + i * 2;
        setV(cr, xIn, yIn, zIn, 0, t * 2.2);
        setV(cr + 1, xOut, y, zOut, 0.25, t * 2.2);
      }
      if (isCutaway && j === rSegs) {
        const cl = offCutLeft + i * 2;
        setV(cl, xIn, yIn, zIn, 0, t * 2.2);
        setV(cl + 1, xOut, y, zOut, 0.25, t * 2.2);
      }
      if (i === 0) {
        const b = offBottom + j * 2;
        setV(b, xIn, yIn, zIn, u, 0);
        setV(b + 1, xOut, y, zOut, u, 0.2);
      }
    }
  }

  for (let i = 0; i < hSegs; i++) {
    for (let j = 0; j < rSegs; j++) {
      // Outer surface
      const a = offOuter + i * rCols + j;
      const b = a + 1;
      const c = a + rCols;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);

      // Inner cavity surface (reversed winding)
      const ia = offInner + i * rCols + j;
      const ib = ia + 1;
      const ic = ia + rCols;
      const id = ic + 1;
      indices.push(ia, id, ib, ia, ic, id);
    }
  }

  if (isCutaway) {
    for (let i = 0; i < hSegs; i++) {
      const r0 = offCutRight + i * 2;
      indices.push(r0, r0 + 2, r0 + 3, r0, r0 + 3, r0 + 1);
      const l0 = offCutLeft + i * 2;
      indices.push(l0, l0 + 3, l0 + 2, l0, l0 + 1, l0 + 3);
    }
  }

  for (let j = 0; j < rSegs; j++) {
    const b0 = offBottom + j * 2;
    indices.push(b0, b0 + 3, b0 + 2, b0, b0 + 1, b0 + 3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/** Builds a smooth organic intact companion/background finger-like villus (watertight closed base) */
function createIntactVillusGeometry(height: number, radius: number): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0.001, 0)];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = i === steps ? 0.001 : sampleVillusOuterRadius(t, radius);
    pts.push(new THREE.Vector2(r, t * height));
  }
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/** 3D Brush-Border Microvilli Bristles crowning the hero villus dome & cut rim */
interface BristleTransform {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  scaleY: number;
}

function buildMicrovilliTransforms(isCutaway: boolean): BristleTransform[] {
  const list: BristleTransform[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const normal = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  const thetaStart = isCutaway ? CUT_START + 0.04 : 0;
  const thetaEnd = isCutaway ? CUT_END - 0.04 : Math.PI * 2;

  // Dense microvilli bristle carpet over the upper 45% dome & crown of the hero villus
  const rings = 9;
  for (let r = 0; r < rings; r++) {
    const t = 0.54 + (r / (rings - 1)) * 0.43; // 0.54 -> 0.97
    const y = BASE_Y + t * HERO_HEIGHT;
    const rad = sampleVillusOuterRadius(t, 0.42);
    const count = Math.max(6, Math.round(22 * (rad / 0.42)));

    for (let k = 0; k < count; k++) {
      const frac = count === 1 ? 0.5 : k / (count - 1);
      const theta = THREE.MathUtils.lerp(thetaStart, thetaEnd, frac);
      const x = Math.sin(theta) * rad;
      const z = Math.cos(theta) * rad;

      // Approximate outward surface normal
      const slopeY = t > 0.78 ? (t - 0.78) / 0.22 : 0.08;
      normal.set(Math.sin(theta) * (1 - slopeY * 0.72), slopeY * 1.15, Math.cos(theta) * (1 - slopeY * 0.72)).normalize();
      quat.setFromUnitVectors(up, normal);

      list.push({
        pos: new THREE.Vector3(x, y, z).addScaledVector(normal, 0.022),
        quat: quat.clone(),
        scaleY: 0.85 + ((r * 7 + k * 3) % 5) * 0.08,
      });
    }
  }
  return list;
}

/** Columnar epithelial cell nuclei marching along the cutaway wall thickness */
function buildEpithelialNucleiPositions(isCutaway: boolean): THREE.Vector3[] {
  if (!isCutaway) return [];
  const pts: THREE.Vector3[] = [];
  const wallMidOffset = 0.042;
  const rows = 14;
  for (let i = 1; i <= rows; i++) {
    const t = (i / (rows + 1)) * 0.92;
    const y = BASE_Y + t * HERO_HEIGHT;
    const r = Math.max(0.05, sampleVillusOuterRadius(t, 0.42) - wallMidOffset);

    // Right cut rim (CUT_START) & Left cut rim (CUT_END)
    pts.push(new THREE.Vector3(Math.sin(CUT_START) * r, y, Math.cos(CUT_START) * r + 0.01));
    pts.push(new THREE.Vector3(Math.sin(CUT_END) * r, y, Math.cos(CUT_END) * r + 0.01));
  }
  return pts;
}

/** Companion & surrounding villi forming the lush 3D mucosal carpet on the circular fold */
const SURROUNDING_VILLI: {
  x: number;
  z: number;
  h: number;
  r: number;
  tiltX: number;
  tiltZ: number;
}[] = [
  // Prominent intact left companion villus (matches textbook dual-villus composition!)
  { x: -0.58, z: 0.02, h: 1.72, r: 0.35, tiltX: 0.02, tiltZ: 0.04 },
  // Flanking & background finger-like villi carpet
  { x: -1.16, z: -0.26, h: 1.46, r: 0.28, tiltX: -0.05, tiltZ: 0.14 },
  { x: -0.24, z: -0.56, h: 1.62, r: 0.31, tiltX: -0.09, tiltZ: 0.03 },
  { x: 0.56, z: -0.62, h: 1.58, r: 0.3, tiltX: -0.08, tiltZ: -0.05 },
  { x: 1.15, z: -0.24, h: 1.42, r: 0.27, tiltX: -0.04, tiltZ: -0.14 },
  { x: -0.94, z: 0.36, h: 1.18, r: 0.24, tiltX: 0.08, tiltZ: 0.16 },
];

const BLOOD_PARTICLE_COUNT = 16;
const LACTEAL_PARTICLE_COUNT = 12;

export const VillusModel: React.FC<VillusModelProps> = ({
  mode,
  playing,
  speed,
  cutaway,
  explodeAmount,
  xrayMode,
  showAllLabels,
  selectedPart,
  zoomedPart,
  language,
  onSelectPart,
  onToggleZoomPart,
}) => {
  const epiGroupRef = useRef<THREE.Group>(null);
  const microGroupRef = useRef<THREE.Group>(null);
  const capGroupRef = useRef<THREE.Group>(null);
  const lactealGroupRef = useRef<THREE.Group>(null);
  const foldGroupRef = useRef<THREE.Group>(null);

  const bristleInstRef = useRef<THREE.InstancedMesh>(null);
  const nucleiInstRef = useRef<THREE.InstancedMesh>(null);
  const bloodParticlesRef = useRef<THREE.InstancedMesh>(null);
  const lactealParticlesRef = useRef<THREE.InstancedMesh>(null);

  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const simTimeRef = useRef(0);

  // Build both cutaway & full shells once (StrictMode-safe — zero premature .dispose()!)
  const heroShells = useMemo(() => {
    return {
      cutaway: createVillusDomeShell(HERO_HEIGHT, 0.42, 0.085, true),
      full: createVillusDomeShell(HERO_HEIGHT, 0.42, 0.085, false),
    };
  }, []);

  const heroShellGeo = cutaway ? heroShells.cutaway : heroShells.full;

  const surroundingGeos = useMemo(
    () => SURROUNDING_VILLI.map((v) => createIntactVillusGeometry(v.h, v.r)),
    []
  );

  // Bristle & nuclei geometries
  const bristleGeo = useMemo(() => {
    const g = new THREE.CapsuleGeometry(0.011, 0.044, 4, 8);
    g.computeBoundingSphere();
    return g;
  }, []);

  const nucleusGeo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.022, 10, 10);
    g.scale(0.85, 1.35, 0.85);
    g.computeBoundingSphere();
    return g;
  }, []);

  const particleGeo = useMemo(() => new THREE.SphereGeometry(0.032, 12, 12), []);

  const bristleTransforms = useMemo(() => buildMicrovilliTransforms(cutaway), [cutaway]);
  const nucleiPositions = useMemo(() => buildEpithelialNucleiPositions(cutaway), [cutaway]);

  // Build 3D Blood Capillary Network + Lacteal Curves & TubeGeometries
  const vessels = useMemo(() => {
    const rTube = (pts: [number, number, number][], radius: number, tubular = 28) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      const geo = new THREE.TubeGeometry(curve, tubular, radius, 12, false);
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      return { curve, geo };
    };

    // Completely unobstructed horizontal base artery (red), vein (blue), and lymphatic vessel (green)
    // Positioned cleanly in-plane right beneath the villus so every capillary & lacteal junction is crystal clear!
    const baseLymph = rTube(
      [
        [-1.32, -0.95, 0.0],
        [-0.45, -0.94, 0.0],
        [0.44, -0.94, 0.0],
        [1.32, -0.95, 0.0],
      ],
      0.042
    );
    const baseVein = rTube(
      [
        [-1.32, -1.11, 0.05],
        [-0.45, -1.1, 0.05],
        [0.44, -1.1, 0.05],
        [1.32, -1.11, 0.05],
      ],
      0.046
    );
    const baseArtery = rTube(
      [
        [-1.32, -1.27, 0.05],
        [-0.45, -1.26, 0.05],
        [0.44, -1.26, 0.05],
        [1.32, -1.27, 0.05],
      ],
      0.046
    );

    // Ascending Red Arteriole rising cleanly out of horizontal Red Artery into the Hero Villus capillary cage
    const arteriole = rTube(
      [
        [-0.22, -1.26, 0.05],
        [-0.21, -0.92, 0.06],
        [-0.21, -0.25, 0.07],
        [-0.2, 0.35, 0.07],
        [-0.14, 0.76, 0.04],
        [0.0, 0.88, 0.0],
      ],
      0.029,
      36
    );

    // Descending Blue Venule dropping cleanly straight into the horizontal Blue Vein
    const venule = rTube(
      [
        [0.0, 0.88, 0.0],
        [0.14, 0.76, 0.04],
        [0.2, 0.35, 0.07],
        [0.21, -0.25, 0.07],
        [0.21, -0.88, 0.06],
        [0.22, -1.1, 0.05],
      ],
      0.029,
      36
    );

    // Companion villus feeder connections (cleanly linking the left villus into the same base vessels!)
    const leftArterioleStub = rTube(
      [
        [-0.72, -1.26, 0.05],
        [-0.72, -0.78, 0.04],
      ],
      0.026,
      12
    );
    const leftVenuleStub = rTube(
      [
        [-0.44, -1.1, 0.05],
        [-0.44, -0.78, 0.04],
      ],
      0.026,
      12
    );
    const leftLactealStub = rTube(
      [
        [-0.58, -0.94, 0.0],
        [-0.58, -0.76, 0.01],
      ],
      0.036,
      12
    );

    // 6 Interlocking 3D Capillary Bridge Loops wrapping IN FRONT & BEHIND the central lacteal!
    const capLoop1 = rTube(
      [
        [-0.18, 0.62, 0.05],
        [-0.04, 0.68, 0.19],
        [0.18, 0.56, 0.06],
      ],
      0.018,
      20
    );
    const capLoop2 = rTube(
      [
        [-0.2, 0.32, 0.07],
        [0.0, 0.24, 0.21],
        [0.2, 0.36, 0.07],
      ],
      0.018,
      20
    );
    const capLoop3 = rTube(
      [
        [-0.21, -0.02, 0.08],
        [0.02, 0.06, 0.2],
        [0.21, -0.06, 0.08],
      ],
      0.018,
      20
    );
    const capLoop4 = rTube(
      [
        [-0.21, -0.36, 0.08],
        [-0.01, -0.28, 0.19],
        [0.21, -0.4, 0.08],
      ],
      0.018,
      20
    );
    // Back-wrapping capillary loops behind the lacteal so the 3D cage is truly 360°!
    const capBack1 = rTube(
      [
        [-0.19, 0.46, 0.04],
        [0.0, 0.52, -0.18],
        [0.19, 0.42, 0.04],
      ],
      0.017,
      20
    );
    const capBack2 = rTube(
      [
        [-0.2, -0.18, 0.06],
        [0.0, -0.12, -0.18],
        [0.2, -0.22, 0.06],
      ],
      0.017,
      20
    );

    // Central Blind-Ended Green-Yellow Lacteal Tube (drops straight into horizontal green lymph vessel!)
    const lactealStem = rTube(
      [
        [0.0, -0.94, 0.0],
        [0.0, -0.62, 0.0],
        [0.0, -0.15, 0.0],
        [0.0, 0.32, 0.0],
        [0.0, 0.72, 0.0],
      ],
      0.062,
      32
    );

    // Smooth nutrient absorption animation paths (aligned cleanly with unobstructed bottom vessels!)
    // Pathway A: Lumen -> cross epithelial wall -> enter capillary -> down blue venule -> base blue vein!
    const bloodPaths = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(HERO_X - 0.62, 0.68, 0.28),
        new THREE.Vector3(HERO_X - 0.36, 0.62, 0.16),
        new THREE.Vector3(HERO_X - 0.16, 0.62, 0.07),
        new THREE.Vector3(HERO_X + 0.02, 0.66, 0.18),
        new THREE.Vector3(HERO_X + 0.2, 0.45, 0.07),
        new THREE.Vector3(HERO_X + 0.21, -0.25, 0.07),
        new THREE.Vector3(HERO_X + 0.22, -1.1, 0.05),
        new THREE.Vector3(1.26, -1.11, 0.05),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(HERO_X + 0.62, 0.36, 0.28),
        new THREE.Vector3(HERO_X + 0.38, 0.32, 0.16),
        new THREE.Vector3(HERO_X + 0.2, 0.32, 0.07),
        new THREE.Vector3(HERO_X + 0.21, -0.18, 0.07),
        new THREE.Vector3(HERO_X + 0.21, -0.82, 0.06),
        new THREE.Vector3(HERO_X + 0.22, -1.1, 0.05),
        new THREE.Vector3(1.26, -1.11, 0.05),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(HERO_X - 0.56, 0.06, 0.3),
        new THREE.Vector3(HERO_X - 0.32, 0.02, 0.16),
        new THREE.Vector3(HERO_X - 0.16, -0.01, 0.09),
        new THREE.Vector3(HERO_X + 0.03, 0.05, 0.19),
        new THREE.Vector3(HERO_X + 0.21, -0.14, 0.07),
        new THREE.Vector3(HERO_X + 0.21, -0.82, 0.06),
        new THREE.Vector3(HERO_X + 0.22, -1.1, 0.05),
        new THREE.Vector3(1.26, -1.11, 0.05),
      ]),
    ];

    // Pathway B: Lumen -> cross epithelial wall -> straight into Central Lacteal -> horizontal green lymph vessel!
    const lactealPaths = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(HERO_X + 0.54, 0.78, 0.26),
        new THREE.Vector3(HERO_X + 0.32, 0.68, 0.14),
        new THREE.Vector3(HERO_X, 0.62, 0.02),
        new THREE.Vector3(HERO_X, 0.15, 0.0),
        new THREE.Vector3(HERO_X, -0.45, 0.0),
        new THREE.Vector3(HERO_X, -0.94, 0.0),
        new THREE.Vector3(-1.24, -0.95, 0.0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(HERO_X - 0.54, 0.42, 0.28),
        new THREE.Vector3(HERO_X - 0.28, 0.34, 0.14),
        new THREE.Vector3(HERO_X, 0.28, 0.02),
        new THREE.Vector3(HERO_X, -0.25, 0.0),
        new THREE.Vector3(HERO_X, -0.74, 0.0),
        new THREE.Vector3(HERO_X, -0.94, 0.0),
        new THREE.Vector3(-1.24, -0.95, 0.0),
      ]),
    ];

    return {
      baseArtery,
      baseVein,
      baseLymph,
      arteriole,
      venule,
      leftArterioleStub,
      leftVenuleStub,
      leftLactealStub,
      capLoops: [capLoop1, capLoop2, capLoop3, capLoop4, capBack1, capBack2],
      lactealStem,
      bloodPaths,
      lactealPaths,
    };
  }, []);

  // Realistic wet anatomical PBR materials (StrictMode-safe!)
  const materials = useMemo(() => {
    const epithelium = createRealisticOrganMaterial('villus_epithelium', '#e58a97');
    const foldBase = createRealisticOrganMaterial('villus_fold_base', '#c96875');
    const companion = createRealisticOrganMaterial('villus_epithelium', '#e895a1');
    const microvilli = createRealisticOrganMaterial('villus_microvilli', '#f0a3b2');
    const lacteal = createRealisticOrganMaterial('villus_lacteal', '#84cc16');
    const arteriole = createRealisticOrganMaterial('villus_arteriole', '#dc2626');
    const venule = createRealisticOrganMaterial('villus_venule', '#2563eb');
    const capMid = createRealisticOrganMaterial('villus_capillary_mid', '#9333ea');
    const nucleus = new THREE.MeshStandardMaterial({
      color: '#7e22ce',
      roughness: 0.45,
      transparent: false,
      opacity: 1,
    });
    const bloodParticle = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.65,
      roughness: 0.2,
    });
    const lactealParticle = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#d97706',
      emissiveIntensity: 0.65,
      roughness: 0.2,
    });
    return {
      epithelium,
      foldBase,
      companion,
      microvilli,
      lacteal,
      arteriole,
      venule,
      capMid,
      nucleus,
      bloodParticle,
      lactealParticle,
    };
  }, []);

  // Populate instanced microvilli bristles & epithelial cell nuclei whenever cutaway switches
  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (bristleInstRef.current) {
      bristleTransforms.forEach((tr, i) => {
        dummy.position.copy(tr.pos);
        dummy.quaternion.copy(tr.quat);
        dummy.scale.set(1, tr.scaleY, 1);
        dummy.updateMatrix();
        bristleInstRef.current!.setMatrixAt(i, dummy.matrix);
      });
      bristleInstRef.current.instanceMatrix.needsUpdate = true;
    }
    if (nucleiInstRef.current) {
      nucleiPositions.forEach((p, i) => {
        dummy.position.copy(p);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        nucleiInstRef.current!.setMatrixAt(i, dummy.matrix);
      });
      nucleiInstRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [bristleTransforms, nucleiPositions]);

  useEffect(() => {
    document.body.style.cursor = hoveredPart ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredPart]);

  const tempDummy = useMemo(() => new THREE.Object3D(), []);
  const tempPos = useMemo(() => new THREE.Vector3(), []);

  // Live animation loop: layer explosion, authentic PBR isolation opacity, & dual-pathway nutrient streams
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const smooth = Math.min(1, dt * 8.0);
    const elapsed = state.clock.elapsedTime;

    if (mode !== 'explore' && playing) {
      simTimeRef.current += dt * 0.22 * speed;
    }

    // 1. Smoothly explode concentric villus layers apart for clear 3D dissection
    const moveGrp = (ref: React.RefObject<THREE.Group>, tx: number, ty: number, tz: number) => {
      if (!ref.current) return;
      ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, tx, smooth);
      ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, ty, smooth);
      ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, tz, smooth);
    };

    const epiShiftX = explodeAmount * 0.62 + (zoomedPart === 'epithelial_wall' ? 0.14 : 0);
    moveGrp(epiGroupRef, HERO_X + epiShiftX, 0, 0);
    moveGrp(microGroupRef, HERO_X + epiShiftX, 0, 0);
    moveGrp(
      capGroupRef,
      HERO_X - explodeAmount * 0.44,
      0,
      explodeAmount * 0.18 + (zoomedPart === 'blood_capillaries' ? 0.12 : 0)
    );
    moveGrp(lactealGroupRef, HERO_X, 0, zoomedPart === 'lacteal' ? 0.12 : 0);
    moveGrp(foldGroupRef, 0, -explodeAmount * 0.26, 0);

    // Subtle tactile scale pop when hovering a part so it feels bold and clickable
    const scaleGrp = (ref: React.RefObject<THREE.Group>, partId: string) => {
      if (!ref.current) return;
      const targetS = !zoomedPart && hoveredPart === partId ? 1.028 : 1.0;
      const nextS = THREE.MathUtils.lerp(ref.current.scale.x, targetS, smooth);
      ref.current.scale.setScalar(nextS);
    };
    scaleGrp(epiGroupRef, 'epithelial_wall');
    scaleGrp(microGroupRef, 'microvilli');
    scaleGrp(capGroupRef, 'blood_capillaries');
    scaleGrp(lactealGroupRef, 'lacteal');

    // 2. Authentic PBR opacity & bold hover emphasis (never washes out realistic colors when zoomed!)
    const setMatState = (
      partId: string,
      mat: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial,
      extraDim = 1.0
    ) => {
      const isZoomedHere = zoomedPart === partId;
      const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== partId);
      const isHovered = hoveredPart === partId;
      const isOtherHovered = Boolean(!zoomedPart && hoveredPart && hoveredPart !== partId);

      let targetOp = extraDim;
      if (isOtherZoomed) {
        // Keep epithelial wall gently translucent when zooming to microvilli since microvilli sit on it
        if (zoomedPart === 'microvilli' && partId === 'epithelial_wall') {
          targetOp = 0.72;
        } else {
          targetOp = 0.14;
        }
      } else if (xrayMode) {
        if (
          partId === 'blood_capillaries' ||
          partId === 'lacteal' ||
          isZoomedHere ||
          isHovered
        ) {
          targetOp = extraDim;
        } else {
          targetOp = 0.2;
        }
      } else if (isOtherHovered) {
        // Softly dim surrounding structures on hover so the hovered part stands out boldly
        targetOp = Math.min(extraDim, 0.84);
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
          mat.emissive.set('#ffffff');
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.16, smooth * 1.4);
        } else {
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0, smooth);
        }
      }
    };

    const bloodFocusDim = mode === 'lacteal_only' ? 0.25 : 1.0;
    const lactealFocusDim = mode === 'blood_only' ? 0.28 : 1.0;
    const epiSimDim = mode !== 'explore' && !cutaway ? 0.35 : 1.0;

    setMatState('epithelial_wall', materials.epithelium, epiSimDim);
    setMatState('epithelial_wall', materials.nucleus, epiSimDim);
    setMatState('microvilli', materials.microvilli, 1.0);
    setMatState('blood_capillaries', materials.arteriole, bloodFocusDim);
    setMatState('blood_capillaries', materials.venule, bloodFocusDim);
    setMatState('blood_capillaries', materials.capMid, bloodFocusDim);
    setMatState('lacteal', materials.lacteal, lactealFocusDim);
    setMatState('circular_fold', materials.foldBase, 1.0);
    setMatState('circular_fold', materials.companion, 1.0);

    // 3. Animate glowing dual-pathway nutrient particles (Sky-Blue -> Blood Capillaries, Gold -> Lacteal!)
    const showBloodStream =
      (mode === 'both_pathways' || mode === 'blood_only') && !zoomedPart && explodeAmount < 0.2;
    const showLactealStream =
      (mode === 'both_pathways' || mode === 'lacteal_only') && !zoomedPart && explodeAmount < 0.2;

    if (bloodParticlesRef.current) {
      bloodParticlesRef.current.visible = showBloodStream;
      if (showBloodStream) {
        for (let i = 0; i < BLOOD_PARTICLE_COUNT; i++) {
          const curve = vessels.bloodPaths[i % vessels.bloodPaths.length];
          const t = (simTimeRef.current + i / BLOOD_PARTICLE_COUNT) % 1;
          curve.getPointAt(t, tempPos);
          // Subtle brownian shimmer while in lumen
          const wobble = t < 0.3 ? Math.sin(elapsed * 5 + i * 2.1) * 0.014 : 0;
          tempDummy.position.set(tempPos.x + wobble, tempPos.y, tempPos.z);
          const sc = t < 0.08 ? t / 0.08 : t > 0.92 ? (1 - t) / 0.08 : 1;
          tempDummy.scale.setScalar(0.85 * sc);
          tempDummy.updateMatrix();
          bloodParticlesRef.current.setMatrixAt(i, tempDummy.matrix);
        }
        bloodParticlesRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (lactealParticlesRef.current) {
      lactealParticlesRef.current.visible = showLactealStream;
      if (showLactealStream) {
        for (let i = 0; i < LACTEAL_PARTICLE_COUNT; i++) {
          const curve = vessels.lactealPaths[i % vessels.lactealPaths.length];
          const t = (simTimeRef.current * 0.85 + i / LACTEAL_PARTICLE_COUNT) % 1;
          curve.getPointAt(t, tempPos);
          const wobble = t < 0.3 ? Math.cos(elapsed * 4.2 + i * 1.9) * 0.014 : 0;
          tempDummy.position.set(tempPos.x + wobble, tempPos.y, tempPos.z);
          const sc = t < 0.08 ? t / 0.08 : t > 0.92 ? (1 - t) / 0.08 : 1;
          tempDummy.scale.setScalar(1.05 * sc);
          tempDummy.updateMatrix();
          lactealParticlesRef.current.setMatrixAt(i, tempDummy.matrix);
        }
        lactealParticlesRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  const handleClick = (partId: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // Ignore drag-to-orbit gestures so rotating the 3D villus never triggers an accidental zoom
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
      {/* 1. Surrounding Villi Carpet + Completely Unobstructed Bottom Artery, Vein & Lymphatic Vessels */}
      <group ref={foldGroupRef}>
        {/* Surrounding finger-like villi carpet (including prominent left companion villus) */}
        {SURROUNDING_VILLI.map((v, idx) => (
          <mesh
            key={idx}
            geometry={surroundingGeos[idx]}
            material={materials.companion}
            position={[v.x, BASE_Y, v.z]}
            rotation={[v.tiltX, 0, v.tiltZ]}
            frustumCulled={false}
            castShadow
            receiveShadow
            onClick={handleClick('circular_fold')}
            onPointerOver={handleOver('circular_fold')}
            onPointerOut={handleOut}
          />
        ))}

        {/* Clean, Unobstructed Horizontal Base Vessels (Red Artery, Blue Vein, Green Lymphatic) */}
        <mesh
          geometry={vessels.baseArtery.geo}
          material={materials.arteriole}
          frustumCulled={false}
          castShadow
          onClick={handleClick('blood_capillaries')}
          onPointerOver={handleOver('blood_capillaries')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={vessels.baseVein.geo}
          material={materials.venule}
          frustumCulled={false}
          castShadow
          onClick={handleClick('blood_capillaries')}
          onPointerOver={handleOver('blood_capillaries')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={vessels.baseLymph.geo}
          material={materials.lacteal}
          frustumCulled={false}
          castShadow
          onClick={handleClick('lacteal')}
          onPointerOver={handleOver('lacteal')}
          onPointerOut={handleOut}
        />

        {/* Clean feeder vessels connecting the left companion villus directly into the base vessels */}
        <mesh
          geometry={vessels.leftArterioleStub.geo}
          material={materials.arteriole}
          frustumCulled={false}
          onClick={handleClick('blood_capillaries')}
          onPointerOver={handleOver('blood_capillaries')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={vessels.leftVenuleStub.geo}
          material={materials.venule}
          frustumCulled={false}
          onClick={handleClick('blood_capillaries')}
          onPointerOver={handleOver('blood_capillaries')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={vessels.leftLactealStub.geo}
          material={materials.lacteal}
          frustumCulled={false}
          onClick={handleClick('lacteal')}
          onPointerOver={handleOver('lacteal')}
          onPointerOut={handleOut}
        />
      </group>

      {/* 2. Hero Villus Single-Cell-Thick Epithelial Wall (Front Cutaway or Full 360°) */}
      <group ref={epiGroupRef} position={[HERO_X, 0, 0]}>
        <mesh
          geometry={heroShellGeo}
          material={materials.epithelium}
          frustumCulled={false}
          castShadow
          receiveShadow
          onClick={handleClick('epithelial_wall')}
          onPointerOver={handleOver('epithelial_wall')}
          onPointerOut={handleOut}
        />

        {/* Visible purple epithelial cell nuclei along both cutaway edges proving 1-cell wall thickness */}
        {cutaway && nucleiPositions.length > 0 && (
          <instancedMesh
            ref={nucleiInstRef}
            args={[nucleusGeo, materials.nucleus, nucleiPositions.length]}
            frustumCulled={false}
            onClick={handleClick('epithelial_wall')}
            onPointerOver={handleOver('epithelial_wall')}
            onPointerOut={handleOut}
          />
        )}
      </group>

      {/* 3. Microscopic Brush-Border Microvilli Bristles crowning the Hero Villus */}
      <group ref={microGroupRef} position={[HERO_X, 0, 0]}>
        <instancedMesh
          ref={bristleInstRef}
          args={[bristleGeo, materials.microvilli, bristleTransforms.length]}
          frustumCulled={false}
          castShadow
          onClick={handleClick('microvilli')}
          onPointerOver={handleOver('microvilli')}
          onPointerOut={handleOut}
        />
      </group>

      {/* 4. Dense 3D Red-to-Blue Blood Capillary Cage wrapping around the Central Lacteal */}
      <group ref={capGroupRef} position={[HERO_X, 0, 0]}>
        <mesh
          geometry={vessels.arteriole.geo}
          material={materials.arteriole}
          frustumCulled={false}
          castShadow
          onClick={handleClick('blood_capillaries')}
          onPointerOver={handleOver('blood_capillaries')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={vessels.venule.geo}
          material={materials.venule}
          frustumCulled={false}
          castShadow
          onClick={handleClick('blood_capillaries')}
          onPointerOver={handleOver('blood_capillaries')}
          onPointerOut={handleOut}
        />
        {vessels.capLoops.map((loop, idx) => (
          <mesh
            key={idx}
            geometry={loop.geo}
            material={idx % 2 === 0 ? materials.capMid : materials.arteriole}
            frustumCulled={false}
            onClick={handleClick('blood_capillaries')}
            onPointerOver={handleOver('blood_capillaries')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* 5. Central Green-Yellow Lacteal (Blind-Ended Lymphatic Core!) */}
      <group ref={lactealGroupRef} position={[HERO_X, 0, 0]}>
        <mesh
          geometry={vessels.lactealStem.geo}
          material={materials.lacteal}
          frustumCulled={false}
          castShadow
          onClick={handleClick('lacteal')}
          onPointerOver={handleOver('lacteal')}
          onPointerOut={handleOut}
        />
        {/* Smooth blind-ended dome cap at top of the lacteal */}
        <mesh
          position={[0, 0.72, 0]}
          material={materials.lacteal}
          frustumCulled={false}
          onClick={handleClick('lacteal')}
          onPointerOver={handleOver('lacteal')}
          onPointerOut={handleOut}
        >
          <sphereGeometry args={[0.062, 16, 16]} />
        </mesh>
      </group>

      {/* 6. Live Dual-Pathway Nutrient Streams (Sky-Blue = Capillaries, Gold = Lacteal!) */}
      <instancedMesh
        ref={bloodParticlesRef}
        args={[particleGeo, materials.bloodParticle, BLOOD_PARTICLE_COUNT]}
        frustumCulled={false}
        visible={false}
      />
      <instancedMesh
        ref={lactealParticlesRef}
        args={[particleGeo, materials.lactealParticle, LACTEAL_PARTICLE_COUNT]}
        frustumCulled={false}
        visible={false}
      />

      {/* Pin-Free Clean Floating Labels (appear ONLY on hover, when zoomed, or when All Labels is toggled ON) */}
      {VILLUS_PARTS.map((part) => {
        const isZoomedHere = zoomedPart === part.id;
        const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== part.id);
        const isHovered = hoveredPart === part.id;
        const isSelected = selectedPart === part.id;

        if (isOtherZoomed) return null;

        const showBadge = showAllLabels || isZoomedHere || isHovered || isSelected;
        if (!showBadge) return null;

        let [px, py, pz] = part.pinAnchor;
        if (part.id === 'epithelial_wall' || part.id === 'microvilli') {
          px += explodeAmount * 0.62;
        } else if (part.id === 'blood_capillaries') {
          px -= explodeAmount * 0.44;
          pz += explodeAmount * 0.18;
        } else if (part.id === 'circular_fold') {
          py -= explodeAmount * 0.26;
        }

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
                {isZoomedHere
                  ? language === 'si'
                    ? 'ආපසු යාමට ක්ලික් කරන්න'
                    : language === 'ta'
                      ? 'வெளியேற கிளிக் செய்க'
                      : 'Click again to zoom out'
                  : language === 'si'
                    ? 'සමීපව බැලීමට ක්ලික් කරන්න'
                    : language === 'ta'
                      ? 'பெரிதாக்க கிளிக் செய்க'
                      : 'Click part to zoom in'}
              </div>
            </button>
          </Html>
        );
      })}
    </group>
  );
};

export default VillusModel;
