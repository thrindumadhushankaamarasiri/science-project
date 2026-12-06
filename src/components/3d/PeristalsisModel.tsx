import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  PERISTALSIS_PARTS,
  type PeristalsisMode,
} from '../../data/peristalsisData';
import type { Language } from '../../store/useAppStore';
import { createRealisticOrganMaterial } from './organMaterials';

export interface PeristalsisModelProps {
  mode: PeristalsisMode;
  playing: boolean;
  speed: number;
  manualProgress: number | null;
  cutaway: boolean;
  explodeAmount: number;
  xrayMode: boolean;
  showArrows: boolean;
  showAllLabels: boolean;
  selectedPart: string | null;
  zoomedPart: string | null;
  language: Language;
  onSelectPart: (partId: string) => void;
  onToggleZoomPart: (partId: string) => void;
  onProgressUpdate?: (progress: number) => void;
}

const Y_TOP = 1.32;
const Y_BOTTOM = -1.04;
const RADIAL_SEGS = 44;
const HEIGHT_SEGS = 68;
const STOMACH_Y_TOP = -0.98;
const STOMACH_Y_BOTTOM = -1.72;
const STOMACH_HEIGHT_SEGS = 28;

// Front cutaway opening angles: theta=0 faces +Z (camera front)
const CUTAWAY_START = Math.PI * 0.36;
const CUTAWAY_END = Math.PI * 1.64;

/** Convert normalized progress (0..1) to bolus vertical Y position */
export function progressToBolusY(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  return THREE.MathUtils.lerp(1.02, -1.28, clamped);
}

/** Compute bolus horizontal offset (curves gently rightward as it enters stomach cardia) */
export function bolusYToCenterX(bolusY: number): number {
  if (bolusY >= -0.96) return 0;
  const t = Math.min(1, (-0.96 - bolusY) / 0.72);
  return Math.pow(t, 1.75) * 0.32;
}

/** Unified peristaltic radius profile along oesophagus height y */
function getPeristalsisProfile(y: number, bolusY: number) {
  const bolusDist = y - bolusY;
  // Wide relaxed bulge around bolus
  const bulge = Math.exp(-Math.pow(bolusDist / 0.27, 2)) * 0.178;
  // Gentle receptive dilation just ahead of bolus
  const relaxAhead = Math.exp(-Math.pow((bolusDist + 0.33) / 0.22, 2)) * 0.03;
  // Strong circular muscle contraction ring right behind (above) the bolus
  const contractFactor = Math.exp(-Math.pow((bolusDist - 0.38) / 0.185, 2));
  const contractBehind = contractFactor * 0.094;
  // Trailing rebound behind contraction ring
  const trailing = Math.exp(-Math.pow((bolusDist - 0.76) / 0.24, 2)) * 0.014;

  // Lower oesophageal sphincter pinch at y = -1.02 (relaxes open as bolus passes!)
  const sphincterZone = Math.exp(-Math.pow((y + 1.02) / 0.13, 2));
  const bolusNearSphincter = Math.exp(-Math.pow((bolusY + 1.04) / 0.36, 2));
  const sphincterPinch = sphincterZone * (1 - bolusNearSphincter * 0.94) * 0.068;

  const baseLumen = Math.max(
    0.046,
    0.132 + bulge + relaxAhead - contractBehind + trailing - sphincterPinch
  );

  return {
    baseLumen,
    bulge,
    contractFactor,
    contractThick: contractBehind * 0.26,
    sphincterPinch,
  };
}

/** Deterministic camera target center for any clickable peristalsis part */
export function getPeristalsisPartFocusCenter(
  partId: string,
  progress: number,
  explodeAmount: number,
  isInverted: boolean
): THREE.Vector3 {
  const bolusY = progressToBolusY(progress);
  const bolusX = bolusYToCenterX(bolusY);
  let pos = new THREE.Vector3(0, 0, 0);

  switch (partId) {
    case 'longitudinal_muscle':
      pos.set(-0.22 - explodeAmount * 0.56, 0.45, -explodeAmount * 0.16);
      break;
    case 'circular_muscle':
      pos.set(0.22 + explodeAmount * 0.54, bolusY + 0.34, 0);
      break;
    case 'mucosa_lumen':
      pos.set(0, -0.25, 0.04);
      break;
    case 'food_bolus':
      pos.set(bolusX, bolusY, explodeAmount * 0.5);
      break;
    case 'stomach_entry':
      pos.set(0.14, -1.26 - explodeAmount * 0.34, 0.04);
      break;
    default:
      pos.set(0, 0, 0);
  }

  if (isInverted) {
    pos.x = -pos.x;
    pos.y = -pos.y;
  }
  return pos;
}

/**
 * Builds a thick-walled watertight cylindrical shell geometry (either cutaway or full 360°)
 * with separate vertex blocks for Outer Wall, Inner Wall, Cut Edge Right, Cut Edge Left,
 * Top Rim, and Bottom Rim so smooth shading & crisp anatomical cross-section edges stay sharp
 * while vertices deform live every frame!
 */
interface ShellTopology {
  geometry: THREE.BufferGeometry;
  radialSegs: number;
  heightSegs: number;
  isCutaway: boolean;
  offsets: {
    outer: number;
    inner: number;
    cutRight: number;
    cutLeft: number;
    topRim: number;
    bottomRim: number;
  };
}

function createDeformableShellTopology(
  radialSegs: number,
  heightSegs: number,
  isCutaway: boolean,
  withVertexColors = false
): ShellTopology {
  const rCols = radialSegs + 1;
  const hRows = heightSegs + 1;
  const surfaceVerts = rCols * hRows;
  const cutEdgeVerts = isCutaway ? hRows * 2 : 0;
  const rimVerts = rCols * 2;

  const offsets = {
    outer: 0,
    inner: surfaceVerts,
    cutRight: surfaceVerts * 2,
    cutLeft: surfaceVerts * 2 + cutEdgeVerts,
    topRim: surfaceVerts * 2 + cutEdgeVerts * 2,
    bottomRim: surfaceVerts * 2 + cutEdgeVerts * 2 + rimVerts,
  };
  const totalVerts = offsets.bottomRim + rimVerts;

  const positions = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const colors = withVertexColors ? new Float32Array(totalVerts * 3) : null;
  if (colors) colors.fill(1);

  const indices: number[] = [];

  // Helper to write UV
  const setUV = (idx: number, u: number, v: number) => {
    uvs[idx * 2] = u;
    uvs[idx * 2 + 1] = v;
  };

  // 1. Outer Wall UVs + Triangles
  for (let i = 0; i < hRows; i++) {
    const v = i / heightSegs;
    for (let j = 0; j < rCols; j++) {
      const u = j / radialSegs;
      setUV(offsets.outer + i * rCols + j, u * 2.0, v * 2.4);
    }
  }
  for (let i = 0; i < heightSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = offsets.outer + i * rCols + j;
      const b = a + 1;
      const c = a + rCols;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  // 2. Inner Wall UVs + Triangles (reversed winding so normals face inward into lumen)
  for (let i = 0; i < hRows; i++) {
    const v = i / heightSegs;
    for (let j = 0; j < rCols; j++) {
      const u = j / radialSegs;
      setUV(offsets.inner + i * rCols + j, u * 2.0, v * 2.4);
    }
  }
  for (let i = 0; i < heightSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = offsets.inner + i * rCols + j;
      const b = a + 1;
      const c = a + rCols;
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }

  // 3. Cutaway Vertical Cross-Section Caps (Left & Right thick wall faces)
  if (isCutaway) {
    for (let i = 0; i < hRows; i++) {
      const v = i / heightSegs;
      setUV(offsets.cutRight + i * 2, 0, v * 2.0);
      setUV(offsets.cutRight + i * 2 + 1, 0.25, v * 2.0);
      setUV(offsets.cutLeft + i * 2, 0, v * 2.0);
      setUV(offsets.cutLeft + i * 2 + 1, 0.25, v * 2.0);
    }
    for (let i = 0; i < heightSegs; i++) {
      // Right cut face (j = 0): normal points toward +Z / -tangent
      const r0 = offsets.cutRight + i * 2; // inner
      const r1 = r0 + 1; // outer
      const r2 = r0 + 2; // next inner
      const r3 = r0 + 3; // next outer
      indices.push(r0, r2, r3, r0, r3, r1);

      // Left cut face (j = radialSegs): normal points toward +Z / +tangent
      const l0 = offsets.cutLeft + i * 2; // inner
      const l1 = l0 + 1; // outer
      const l2 = l0 + 2; // next inner
      const l3 = l0 + 3; // next outer
      indices.push(l0, l3, l2, l0, l1, l3);
    }
  }

  // 4. Top & Bottom Rim Caps (thick oval end rings)
  for (let j = 0; j < rCols; j++) {
    const u = j / radialSegs;
    setUV(offsets.topRim + j * 2, u, 0);
    setUV(offsets.topRim + j * 2 + 1, u, 0.2);
    setUV(offsets.bottomRim + j * 2, u, 0);
    setUV(offsets.bottomRim + j * 2 + 1, u, 0.2);
  }
  for (let j = 0; j < radialSegs; j++) {
    // Top rim (+Y normal)
    const t0 = offsets.topRim + j * 2; // inner
    const t1 = t0 + 1; // outer
    const t2 = t0 + 2; // next inner
    const t3 = t0 + 3; // next outer
    indices.push(t0, t2, t3, t0, t3, t1);

    // Bottom rim (-Y normal)
    const b0 = offsets.bottomRim + j * 2; // inner
    const b1 = b0 + 1; // outer
    const b2 = b0 + 2; // next inner
    const b3 = b0 + 3; // next outer
    indices.push(b0, b3, b2, b0, b1, b3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  if (colors) {
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  geometry.setIndex(indices);

  return { geometry, radialSegs, heightSegs, isCutaway, offsets };
}

/** Updates all vertex positions (and optional contraction tint colors) of a shell in place */
function updateShellVertices(
  topo: ShellTopology,
  yBottom: number,
  yTop: number,
  sampleFn: (
    y: number,
    v: number,
    theta: number
  ) => { rIn: number; rOut: number; cx: number; cz: number; contractGlow?: number }
) {
  const posAttr = topo.geometry.getAttribute('position') as THREE.BufferAttribute;
  const colAttr = topo.geometry.getAttribute('color') as THREE.BufferAttribute | undefined;
  const pos = posAttr.array as Float32Array;
  const col = colAttr ? (colAttr.array as Float32Array) : null;

  const { radialSegs, heightSegs, isCutaway, offsets } = topo;
  const rCols = radialSegs + 1;
  const hRows = heightSegs + 1;
  const thetaStart = isCutaway ? CUTAWAY_START : 0;
  const thetaEnd = isCutaway ? CUTAWAY_END : Math.PI * 2;

  const setXYZ = (idx: number, x: number, y: number, z: number) => {
    const p = idx * 3;
    pos[p] = x;
    pos[p + 1] = y;
    pos[p + 2] = z;
  };

  const setCol = (idx: number, glow: number) => {
    if (!col) return;
    const c = idx * 3;
    // Healthy deep rose neutral (1,1,1) -> subtly brighter warm crimson pulse where contracting
    col[c] = 1 + glow * 0.32;
    col[c + 1] = 1 - glow * 0.24;
    col[c + 2] = 1 - glow * 0.22;
  };

  for (let i = 0; i < hRows; i++) {
    const v = i / heightSegs;
    const y = THREE.MathUtils.lerp(yBottom, yTop, v);

    for (let j = 0; j < rCols; j++) {
      const u = j / radialSegs;
      const theta = THREE.MathUtils.lerp(thetaStart, thetaEnd, u);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      const { rIn, rOut, cx, cz, contractGlow = 0 } = sampleFn(y, v, theta);
      const xOut = cx + sinT * rOut;
      const zOut = cz + cosT * rOut;
      const xIn = cx + sinT * rIn;
      const zIn = cz + cosT * rIn;

      const outIdx = offsets.outer + i * rCols + j;
      const inIdx = offsets.inner + i * rCols + j;
      setXYZ(outIdx, xOut, y, zOut);
      setXYZ(inIdx, xIn, y, zIn);

      if (col) {
        setCol(outIdx, contractGlow);
        setCol(inIdx, contractGlow);
      }

      if (isCutaway && j === 0) {
        const cr = offsets.cutRight + i * 2;
        setXYZ(cr, xIn, y, zIn);
        setXYZ(cr + 1, xOut, y, zOut);
        if (col) {
          setCol(cr, contractGlow * 1.15);
          setCol(cr + 1, contractGlow * 1.15);
        }
      }
      if (isCutaway && j === radialSegs) {
        const cl = offsets.cutLeft + i * 2;
        setXYZ(cl, xIn, y, zIn);
        setXYZ(cl + 1, xOut, y, zOut);
        if (col) {
          setCol(cl, contractGlow * 1.15);
          setCol(cl + 1, contractGlow * 1.15);
        }
      }

      if (i === heightSegs) {
        const tr = offsets.topRim + j * 2;
        setXYZ(tr, xIn, y, zIn);
        setXYZ(tr + 1, xOut, y, zOut);
        if (col) {
          setCol(tr, contractGlow);
          setCol(tr + 1, contractGlow);
        }
      }
      if (i === 0) {
        const br = offsets.bottomRim + j * 2;
        setXYZ(br, xIn, y, zIn);
        setXYZ(br + 1, xOut, y, zOut);
        if (col) {
          setCol(br, contractGlow);
          setCol(br + 1, contractGlow);
        }
      }
    }
  }

  posAttr.needsUpdate = true;
  if (colAttr) colAttr.needsUpdate = true;
  topo.geometry.computeVertexNormals();
  if (!topo.geometry.boundingSphere) {
    topo.geometry.computeBoundingBox();
    topo.geometry.computeBoundingSphere();
  }
}

/** Builds an organic, lumpy chewed food bolus geometry once */
function createBolusGeometry(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, 4);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const bump =
      1 +
      Math.sin(v.x * 5.2 + v.y * 3.7) * 0.055 +
      Math.cos(v.y * 6.4 - v.z * 4.8) * 0.045 +
      Math.sin(v.z * 7.1 + v.x * 4.1) * 0.032;
    v.multiplyScalar(bump);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** 3D Arrow pointing along +X (length ~0.32) for contraction/relaxation force indicators */
const ForceArrow3D: React.FC<{
  color: string;
  position: [number, number, number];
  rotationZ: number;
  scale?: number;
}> = ({ color, position, rotationZ, scale = 1 }) => (
  <group position={position} rotation={[0, 0, rotationZ]} scale={scale}>
    <mesh position={[-0.08, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <cylinderGeometry args={[0.022, 0.022, 0.16, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.3} />
    </mesh>
    <mesh position={[0.06, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <coneGeometry args={[0.058, 0.14, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} roughness={0.25} />
    </mesh>
  </group>
);

export const PeristalsisModel: React.FC<PeristalsisModelProps> = ({
  mode,
  playing,
  speed,
  manualProgress,
  cutaway,
  explodeAmount,
  xrayMode,
  showArrows,
  showAllLabels,
  selectedPart,
  zoomedPart,
  language,
  onSelectPart,
  onToggleZoomPart,
  onProgressUpdate,
}) => {
  const rootGroupRef = useRef<THREE.Group>(null);
  const longGroupRef = useRef<THREE.Group>(null);
  const circGroupRef = useRef<THREE.Group>(null);
  const mucosaGroupRef = useRef<THREE.Group>(null);
  const bolusGroupRef = useRef<THREE.Group>(null);
  const stomachGroupRef = useRef<THREE.Group>(null);
  const arrowsGroupRef = useRef<THREE.Group>(null);
  const leftContractRef = useRef<THREE.Group>(null);
  const rightContractRef = useRef<THREE.Group>(null);
  const relaxArrowRef = useRef<THREE.Group>(null);

  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [pinBolusY, setPinBolusY] = useState<number>(progressToBolusY(0.36));

  const progressRef = useRef(0.36);
  const lastReportRef = useRef(0);
  const lastPinSyncRef = useRef(0);

  // Pre-build both cutaway and full-tube topologies once (safe under React 18 StrictMode — never prematurely disposed!)
  const topologySets = useMemo(() => {
    const buildSet = (isCut: boolean) => {
      const mucosa = createDeformableShellTopology(RADIAL_SEGS, HEIGHT_SEGS, isCut, false);
      const circular = createDeformableShellTopology(RADIAL_SEGS, HEIGHT_SEGS, isCut, true);
      const longitudinal = createDeformableShellTopology(RADIAL_SEGS, HEIGHT_SEGS, isCut, false);
      const stomach = createDeformableShellTopology(RADIAL_SEGS, STOMACH_HEIGHT_SEGS, isCut, false);

      const initBolusY = progressToBolusY(0.36);
      updateShellVertices(mucosa, Y_BOTTOM, Y_TOP, (y, _v, theta) => {
        const prof = getPeristalsisProfile(y, initBolusY);
        const foldAmp = 0.017 * (1 - Math.min(1, prof.bulge / 0.14));
        return {
          rIn: Math.max(0.034, prof.baseLumen + Math.sin(theta * 11) * foldAmp),
          rOut: prof.baseLumen + 0.036,
          cx: 0,
          cz: 0,
        };
      });
      updateShellVertices(circular, Y_BOTTOM, Y_TOP, (y) => {
        const prof = getPeristalsisProfile(y, initBolusY);
        return {
          rIn: prof.baseLumen + 0.04,
          rOut: prof.baseLumen + 0.098 + prof.contractThick + Math.sin(y * 36) * 0.0055,
          cx: 0,
          cz: 0,
          contractGlow: prof.contractFactor * 0.45,
        };
      });
      updateShellVertices(longitudinal, Y_BOTTOM, Y_TOP, (y, _v, theta) => {
        const prof = getPeristalsisProfile(y, initBolusY);
        return {
          rIn: prof.baseLumen + 0.102 + prof.contractThick,
          rOut: prof.baseLumen + 0.156 + prof.contractThick * 0.55 + Math.sin(theta * 24) * 0.004,
          cx: 0,
          cz: 0,
        };
      });
      updateShellVertices(stomach, STOMACH_Y_BOTTOM, STOMACH_Y_TOP, (y, v, theta) => {
        const t = 1 - v;
        const prof = getPeristalsisProfile(y, initBolusY);
        const innerR = Math.max(
          0.055,
          prof.baseLumen * (1 - t * 0.35) +
            Math.pow(t, 1.45) * 0.48 +
            Math.max(0, Math.sin(theta)) * Math.pow(t, 1.35) * 0.16
        );
        return { rIn: innerR, rOut: innerR + 0.088 + t * 0.025, cx: Math.pow(t, 1.75) * 0.34, cz: 0 };
      });

      return { mucosa, circular, longitudinal, stomach };
    };

    return {
      cutaway: buildSet(true),
      full: buildSet(false),
    };
  }, []);

  const topologies = cutaway ? topologySets.cutaway : topologySets.full;

  const bolusGeometry = useMemo(() => createBolusGeometry(), []);

  // Curved downward propulsion arrow geometry (matching textbook curved arrow)
  const curvedArrowGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.56, 0.28, 0.08),
      new THREE.Vector3(0.66, 0.04, 0.1),
      new THREE.Vector3(0.57, -0.22, 0.08),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.02, 10, false);
  }, []);

  // Realistic wet anatomical PBR materials
  const materials = useMemo(() => {
    const longitudinal = createRealisticOrganMaterial('peristalsis_longitudinal', '#c9656c');
    const circular = createRealisticOrganMaterial('peristalsis_circular', '#b83c48');
    circular.vertexColors = true;
    circular.needsUpdate = true;
    const mucosa = createRealisticOrganMaterial('peristalsis_mucosa', '#df8591');
    const bolus = createRealisticOrganMaterial('food_bolus_textured', '#c48332');
    const stomach = createRealisticOrganMaterial('stomach_cardia', '#bf5658');
    return { longitudinal, circular, mucosa, bolus, stomach };
  }, []);

  useEffect(() => {
    document.body.style.cursor = hoveredPart ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredPart]);

  // Live deformation, smooth layer explosion, opacity isolation, and bolus propulsion
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const smooth = Math.min(1, dt * 8.5);
    const elapsed = state.clock.elapsedTime;
    const arrowPulse = Math.sin(elapsed * 5.2) * 0.032;

    // 1. Advance progress according to mode
    if (manualProgress !== null) {
      progressRef.current = THREE.MathUtils.lerp(progressRef.current, manualProgress, Math.min(1, dt * 12));
    } else if (mode === 'explore') {
      // Static crisp textbook snapshot — zero ongoing motion!
      progressRef.current = THREE.MathUtils.lerp(progressRef.current, 0.36, Math.min(1, dt * 6));
    } else if (playing) {
      const cycleDuration = 5.4 / Math.max(0.25, speed);
      progressRef.current = (progressRef.current + dt / cycleDuration) % 1;
    }

    const p = progressRef.current;
    const bolusY = progressToBolusY(p);
    const bolusX = bolusYToCenterX(bolusY);

    if (onProgressUpdate && elapsed - lastReportRef.current > 0.08) {
      lastReportRef.current = elapsed;
      onProgressUpdate(p);
    }
    if (Math.abs(bolusY - pinBolusY) > 0.035 && elapsed - lastPinSyncRef.current > 0.1) {
      lastPinSyncRef.current = elapsed;
      setPinBolusY(bolusY);
    }

    // 2. Smooth 180° flip for Antigravity / Upside-Down Proof Mode!
    if (rootGroupRef.current) {
      const targetRotZ = mode === 'antigravity' ? Math.PI : 0;
      rootGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.z,
        targetRotZ,
        Math.min(1, dt * 4.5)
      );
    }

    // 3. Deform all 3 concentric oesophagus tissue layers + stomach cardia live!
    const highlightContraction = mode !== 'explore' ? 1.0 : 0.45;

    updateShellVertices(topologies.mucosa, Y_BOTTOM, Y_TOP, (y, _v, theta) => {
      const prof = getPeristalsisProfile(y, bolusY);
      const foldAmp = 0.017 * (1 - Math.min(1, prof.bulge / 0.14));
      const rugae = Math.sin(theta * 11) * foldAmp;
      return {
        rIn: Math.max(0.034, prof.baseLumen + rugae),
        rOut: prof.baseLumen + 0.036,
        cx: 0,
        cz: 0,
      };
    });

    updateShellVertices(topologies.circular, Y_BOTTOM, Y_TOP, (y) => {
      const prof = getPeristalsisProfile(y, bolusY);
      const ringRidges = Math.sin(y * 36) * 0.0055;
      return {
        rIn: prof.baseLumen + 0.04,
        rOut: prof.baseLumen + 0.098 + prof.contractThick + ringRidges,
        cx: 0,
        cz: 0,
        contractGlow: prof.contractFactor * highlightContraction,
      };
    });

    updateShellVertices(topologies.longitudinal, Y_BOTTOM, Y_TOP, (y, _v, theta) => {
      const prof = getPeristalsisProfile(y, bolusY);
      const fiberRidges = Math.sin(theta * 24) * 0.004;
      return {
        rIn: prof.baseLumen + 0.102 + prof.contractThick,
        rOut: prof.baseLumen + 0.156 + prof.contractThick * 0.55 + fiberRidges,
        cx: 0,
        cz: 0,
      };
    });

    // Lower Oesophageal Sphincter + Upper Stomach Cardia Cutaway Pouch
    updateShellVertices(topologies.stomach, STOMACH_Y_BOTTOM, STOMACH_Y_TOP, (y, v, theta) => {
      const t = 1 - v; // 0 at top sphincter junction -> 1 at open stomach body
      const prof = getPeristalsisProfile(y, bolusY);
      const stomachFlare = Math.pow(t, 1.45) * 0.48;
      // Add gentle asymmetric greater-curvature bulge toward +X
      const asym = Math.max(0, Math.sin(theta)) * Math.pow(t, 1.35) * 0.16;
      const cx = Math.pow(t, 1.75) * 0.34;
      const innerR = Math.max(0.055, prof.baseLumen * (1 - t * 0.35) + stomachFlare + asym);
      const wallThick = 0.088 + t * 0.025;
      return {
        rIn: innerR,
        rOut: innerR + wallThick,
        cx,
        cz: 0,
      };
    });

    // 4. Position & gently squish the chewed food bolus
    if (bolusGroupRef.current) {
      const targetBX = bolusX;
      const targetBY = bolusY;
      const targetBZ = explodeAmount * 0.5 + (zoomedPart === 'food_bolus' ? 0.24 : 0);
      bolusGroupRef.current.position.x = THREE.MathUtils.lerp(bolusGroupRef.current.position.x, targetBX, smooth * 1.4);
      bolusGroupRef.current.position.y = THREE.MathUtils.lerp(bolusGroupRef.current.position.y, targetBY, smooth * 1.4);
      bolusGroupRef.current.position.z = THREE.MathUtils.lerp(bolusGroupRef.current.position.z, targetBZ, smooth);

      // Elastic slight squeeze from peristaltic pressure behind it
      const squish = mode !== 'explore' ? Math.sin(elapsed * 4.5) * 0.015 : 0;
      const zoomScale = zoomedPart === 'food_bolus' ? 1.12 : 1.0;
      bolusGroupRef.current.scale.set(
        (0.245 - squish) * zoomScale,
        (0.325 + squish * 1.4) * zoomScale,
        (0.23 - squish) * zoomScale
      );
      if (mode !== 'explore' && playing && manualProgress === null) {
        bolusGroupRef.current.rotation.y += dt * 0.45 * speed;
      }
    }

    // 5. Smooth layer explosion & zoom pull offsets
    const moveGroup = (
      ref: React.RefObject<THREE.Group>,
      tx: number,
      ty: number,
      tz: number
    ) => {
      if (!ref.current) return;
      ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, tx, smooth);
      ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, ty, smooth);
      ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, tz, smooth);
    };

    moveGroup(
      longGroupRef,
      -explodeAmount * 0.58 + (zoomedPart === 'longitudinal_muscle' ? -0.14 : 0),
      0,
      -explodeAmount * 0.16
    );
    moveGroup(
      circGroupRef,
      explodeAmount * 0.56 + (zoomedPart === 'circular_muscle' ? 0.14 : 0),
      0,
      0
    );
    moveGroup(mucosaGroupRef, 0, 0, zoomedPart === 'mucosa_lumen' ? 0.12 : 0);
    moveGroup(
      stomachGroupRef,
      0,
      -explodeAmount * 0.36 + (zoomedPart === 'stomach_entry' ? -0.06 : 0),
      0
    );

    // 6. Position & pulse physiological force arrows relative to current bolus position
    if (arrowsGroupRef.current) {
      arrowsGroupRef.current.position.y = bolusY;
      arrowsGroupRef.current.position.x = bolusX * 0.5;
    }
    if (leftContractRef.current) leftContractRef.current.position.x = -0.46 + arrowPulse;
    if (rightContractRef.current) rightContractRef.current.position.x = 0.46 - arrowPulse;
    if (relaxArrowRef.current) relaxArrowRef.current.position.x = -0.58 - arrowPulse * 0.7;

    // 7. Authentic PBR opacity management (no washed-out emissive tint when zoomed!)
    const applyOpacity = (partId: string, mat: THREE.MeshPhysicalMaterial) => {
      const isZoomedHere = zoomedPart === partId;
      const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== partId);
      const isHovered = hoveredPart === partId;

      let targetOp = 1.0;
      if (isOtherZoomed) {
        targetOp = 0.16;
      } else if (xrayMode) {
        if (partId === 'food_bolus' || partId === 'circular_muscle' || isZoomedHere || isHovered) {
          targetOp = 1.0;
        } else {
          targetOp = 0.24;
        }
      } else if (!cutaway && (partId === 'longitudinal_muscle' || partId === 'circular_muscle')) {
        // In Full Tube mode, keep outer wall rich & solid unless X-ray is active
        targetOp = 1.0;
      }

      const nextOp = THREE.MathUtils.lerp(mat.opacity, targetOp, smooth);
      mat.opacity = Math.abs(nextOp - targetOp) < 0.005 ? targetOp : nextOp;
      const shouldBeTransparent = mat.opacity < 0.99;
      if (mat.transparent !== shouldBeTransparent) {
        mat.transparent = shouldBeTransparent;
        mat.needsUpdate = true;
      }
      mat.depthWrite = !shouldBeTransparent;

      if (isHovered && !isZoomedHere) {
        mat.emissive.set('#ffffff');
        mat.emissiveIntensity = 0.07;
      } else {
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0, smooth);
      }
    };

    applyOpacity('longitudinal_muscle', materials.longitudinal);
    applyOpacity('circular_muscle', materials.circular);
    applyOpacity('mucosa_lumen', materials.mucosa);
    applyOpacity('food_bolus', materials.bolus);
    applyOpacity('stomach_entry', materials.stomach);
  });

  const handleMeshClick = (partId: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (zoomedPart === partId) {
      onToggleZoomPart(partId);
    } else {
      onSelectPart(partId);
    }
  };

  const handlePointerOver = (partId: string) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoveredPart(partId);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoveredPart(null);
  };

  const isInverted = mode === 'antigravity';
  const showDynamicArrows = showArrows && !zoomedPart && explodeAmount < 0.25 && pinBolusY > -1.05;

  return (
    <group ref={rootGroupRef}>
      {/* Layer 1: Outer Longitudinal Smooth Muscle Wall */}
      <group ref={longGroupRef}>
        <mesh
          geometry={topologies.longitudinal.geometry}
          material={materials.longitudinal}
          frustumCulled={false}
          castShadow
          receiveShadow
          onClick={handleMeshClick('longitudinal_muscle')}
          onPointerOver={handlePointerOver('longitudinal_muscle')}
          onPointerOut={handlePointerOut}
        />
      </group>

      {/* Layer 2: Inner Circular Smooth Muscle Rings (Contracts behind bolus!) */}
      <group ref={circGroupRef}>
        <mesh
          geometry={topologies.circular.geometry}
          material={materials.circular}
          frustumCulled={false}
          castShadow
          receiveShadow
          onClick={handleMeshClick('circular_muscle')}
          onPointerOver={handlePointerOver('circular_muscle')}
          onPointerOut={handlePointerOut}
        />
      </group>

      {/* Layer 3: Inner Folded Mucosa & Lubricated Lumen */}
      <group ref={mucosaGroupRef}>
        <mesh
          geometry={topologies.mucosa.geometry}
          material={materials.mucosa}
          frustumCulled={false}
          receiveShadow
          onClick={handleMeshClick('mucosa_lumen')}
          onPointerOver={handlePointerOver('mucosa_lumen')}
          onPointerOut={handlePointerOut}
        />
      </group>

      {/* Layer 4: Lower Oesophageal Sphincter & Upper Stomach Entry */}
      <group ref={stomachGroupRef}>
        <mesh
          geometry={topologies.stomach.geometry}
          material={materials.stomach}
          frustumCulled={false}
          castShadow
          receiveShadow
          onClick={handleMeshClick('stomach_entry')}
          onPointerOver={handlePointerOver('stomach_entry')}
          onPointerOut={handlePointerOut}
        />
      </group>

      {/* Layer 5: Chewed Food Bolus (Moves smoothly down the lumen!) */}
      <group ref={bolusGroupRef} position={[0, progressToBolusY(0.36), 0]}>
        <mesh
          geometry={bolusGeometry}
          material={materials.bolus}
          frustumCulled={false}
          castShadow
          receiveShadow
          onClick={handleMeshClick('food_bolus')}
          onPointerOver={handlePointerOver('food_bolus')}
          onPointerOut={handlePointerOut}
        />
      </group>

      {/* Real-Time Physiological Force Arrows (Contraction Squeeze + Relaxation + Downward Propulsion) */}
      {showDynamicArrows && (
        <group ref={arrowsGroupRef} position={[0, pinBolusY, 0]}>
          {/* Crimson Contraction Squeeze Arrows pinching inward right above the bolus */}
          <group ref={leftContractRef} position={[-0.46, 0.39, 0.08]}>
            <ForceArrow3D color="#e11d48" position={[0, 0, 0]} rotationZ={0} />
          </group>
          <group ref={rightContractRef} position={[0.46, 0.39, 0.08]}>
            <ForceArrow3D color="#e11d48" position={[0, 0, 0]} rotationZ={Math.PI} />
          </group>

          {/* Emerald Relaxation Expansion Arrow pointing outward around the dilated bolus */}
          <group ref={relaxArrowRef} position={[-0.58, -0.02, 0.08]}>
            <ForceArrow3D color="#059669" position={[0, 0, 0]} rotationZ={Math.PI} scale={0.82} />
          </group>

          {/* Textbook-style Curved Blue Propulsion Arrow showing downward bolus movement */}
          <group>
            <mesh geometry={curvedArrowGeo}>
              <meshStandardMaterial
                color="#0066CC"
                emissive="#0066CC"
                emissiveIntensity={0.35}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0.55, -0.27, 0.08]} rotation={[0, 0, Math.PI * 0.88]}>
              <coneGeometry args={[0.055, 0.14, 16]} />
              <meshStandardMaterial
                color="#0066CC"
                emissive="#0066CC"
                emissiveIntensity={0.4}
                roughness={0.25}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* Clean Minimal '+' Pins (expand crisp 1-line card only on hover, zoom, or All Labels) */}
      {PERISTALSIS_PARTS.map((part) => {
        const isZoomedHere = zoomedPart === part.id;
        const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== part.id);
        const isHovered = hoveredPart === part.id;
        const isSelected = selectedPart === part.id;

        if (isOtherZoomed) return null;

        // Track live bolus/contraction position for moving pins
        let [px, py, pz] = part.pinAnchor;
        if (part.id === 'food_bolus') {
          px = bolusYToCenterX(pinBolusY);
          py = pinBolusY;
          pz = 0.27 + explodeAmount * 0.5;
        } else if (part.id === 'circular_muscle') {
          px = 0.28 + explodeAmount * 0.54;
          py = Math.min(1.15, pinBolusY + 0.38);
          pz = 0.08;
        } else if (part.id === 'longitudinal_muscle') {
          px = -0.34 - explodeAmount * 0.56;
          pz = 0.06 - explodeAmount * 0.16;
        } else if (part.id === 'stomach_entry') {
          py = -1.24 - explodeAmount * 0.34;
        }

        const expandCard = showAllLabels || isZoomedHere || isHovered || isSelected;
        const placeLeft = px < -0.05;

        return (
          <Html
            key={part.id}
            position={[px, py, pz]}
            center
            zIndexRange={[30, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div
              className="relative flex items-center"
              style={{
                flexDirection: placeLeft ? 'row-reverse' : 'row',
                transform: isInverted ? 'none' : undefined,
              }}
            >
              {/* Minimal Circular + / − Pin Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleZoomPart(part.id);
                }}
                onMouseEnter={() => setHoveredPart(part.id)}
                onMouseLeave={() => setHoveredPart(null)}
                style={{ pointerEvents: 'auto' }}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-extrabold leading-none shadow-md transition-all duration-150 ${
                  isZoomedHere
                    ? 'scale-110 border-[#0066CC] bg-[#0066CC] text-white ring-4 ring-[#0066CC]/25'
                    : isHovered || isSelected
                      ? 'scale-110 border-[#0066CC] bg-white text-[#0066CC]'
                      : 'border-white/95 bg-[#0A2540]/85 text-white hover:scale-110 hover:bg-[#0066CC]'
                }`}
                title={isZoomedHere ? 'Click − to zoom out & close' : `Inspect ${part.name[language]}`}
              >
                {isZoomedHere ? '−' : '+'}
              </button>

              {/* Crisp 1-Line Leader Label (hidden by default for an uncluttered 3D view!) */}
              {expandCard && (
                <>
                  <div
                    className={`h-[1.5px] w-4 shrink-0 ${
                      isZoomedHere ? 'bg-[#0066CC]' : 'bg-slate-400/80'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleZoomPart(part.id);
                    }}
                    onMouseEnter={() => setHoveredPart(part.id)}
                    onMouseLeave={() => setHoveredPart(null)}
                    style={{ pointerEvents: 'auto' }}
                    className={`whitespace-nowrap rounded-lg border px-2.5 py-1 text-left shadow-md backdrop-blur-md transition ${
                      isZoomedHere
                        ? 'border-[#0066CC] bg-white/95 text-[#0A2540]'
                        : 'border-slate-200/90 bg-white/92 text-slate-800 hover:border-[#0066CC]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-bold leading-tight">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: part.color }}
                      />
                      <span>{part.name[language]}</span>
                    </div>
                    {isZoomedHere && (
                      <div className="mt-0.5 text-[9.5px] font-medium text-[#0066CC]">
                        click − to zoom out
                      </div>
                    )}
                  </button>
                </>
              )}
            </div>
          </Html>
        );
      })}
    </group>
  );
};

export default PeristalsisModel;
