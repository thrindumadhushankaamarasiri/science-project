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

export interface AlveolusGasExchangeModelProps {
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

export function getExchangePartFocusCenter(partId: string, explodeAmount: number): THREE.Vector3 {
  switch (partId) {
    case 'alveolar_wall':
      return new THREE.Vector3(0.0, 0.08, 0.0);
    case 'capillary_wall':
      return new THREE.Vector3(0.0, -0.78 - explodeAmount * 0.42, 0.0);
    case 'o2_diffusion':
      return new THREE.Vector3(-0.18, -0.35, 0.08);
    case 'co2_diffusion':
      return new THREE.Vector3(0.32, -0.22, 0.08);
    default:
      return new THREE.Vector3(0, -0.05, 0);
  }
}

const CUT_START = Math.PI * 0.38;
const CUT_END = Math.PI * 1.62;
const RBC_COUNT = 16;
const GAS_PARTICLE_COUNT = 18;

/**
 * Samples the single alveolus bulb + upper airway neck profile along t in [0..1]
 * (0 = rounded bottom of alveolus at y = -0.80 -> 0.72 = upper shoulder -> 1.0 = open bronchiole neck at y = +1.30)
 */
function sampleAlveolusProfile(t: number): { y: number; r: number } {
  if (t <= 0.76) {
    // Spherical air sac bulb centered at y = -0.02, radius = 0.76
    const u = t / 0.76; // 0 (bottom) -> 1 (upper neck transition)
    const angle = -Math.PI * 0.5 + u * Math.PI * 0.89; // -90° to +70°
    const r = Math.max(0.002, Math.cos(angle) * 0.76);
    const y = -0.02 + Math.sin(angle) * 0.76;
    return { y, r };
  }
  // Open bronchiole air neck rising smoothly upward
  const nt = (t - 0.76) / 0.24; // 0..1
  const r = THREE.MathUtils.lerp(0.26, 0.28, nt);
  const y = THREE.MathUtils.lerp(0.695, 1.28, nt);
  return { y, r };
}

/** Builds a thick-walled, watertight single alveolus bulb shell (cutaway open in front or full 360°) */
function createAlveolusBulbShell(isCutaway: boolean): THREE.BufferGeometry {
  const rSegs = 42;
  const hSegs = 46;
  const rCols = rSegs + 1;
  const hRows = hSegs + 1;
  const wallThick = 0.068;

  const surfVerts = rCols * hRows;
  const cutVerts = isCutaway ? hRows * 2 : 0;
  const topRimVerts = rCols * 2;

  const offOuter = 0;
  const offInner = surfVerts;
  const offCutRight = surfVerts * 2;
  const offCutLeft = offCutRight + cutVerts;
  const offTop = offCutLeft + cutVerts;
  const totalVerts = offTop + topRimVerts;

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
    const outer = sampleAlveolusProfile(t);
    const innerT = Math.max(0.025, t);
    const innerBase = sampleAlveolusProfile(innerT);
    const rOut = outer.r;
    const yOut = outer.y;
    const rIn = i === 0 ? 0.002 : Math.max(0.002, innerBase.r - wallThick);
    const yIn = i <= 1 ? outer.y + wallThick : innerBase.y;

    for (let j = 0; j < rCols; j++) {
      const u = j / rSegs;
      const theta = THREE.MathUtils.lerp(thetaStart, thetaEnd, u);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      const xOut = sinT * rOut;
      const zOut = cosT * rOut;
      const xIn = sinT * rIn;
      const zIn = cosT * rIn;

      setV(offOuter + i * rCols + j, xOut, yOut, zOut, u * 2.0, t * 2.2);
      setV(offInner + i * rCols + j, xIn, yIn, zIn, u * 2.0, t * 2.2);

      if (isCutaway && j === 0) {
        const cr = offCutRight + i * 2;
        setV(cr, xIn, yIn, zIn, 0, t * 2.0);
        setV(cr + 1, xOut, yOut, zOut, 0.25, t * 2.0);
      }
      if (isCutaway && j === rSegs) {
        const cl = offCutLeft + i * 2;
        setV(cl, xIn, yIn, zIn, 0, t * 2.0);
        setV(cl + 1, xOut, yOut, zOut, 0.25, t * 2.0);
      }
      if (i === hSegs) {
        const tp = offTop + j * 2;
        setV(tp, xIn, yIn, zIn, u, 0);
        setV(tp + 1, xOut, yOut, zOut, u, 0.2);
      }
    }
  }

  for (let i = 0; i < hSegs; i++) {
    for (let j = 0; j < rSegs; j++) {
      const a = offOuter + i * rCols + j;
      const b = a + 1;
      const c = a + rCols;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);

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
    const t0 = offTop + j * 2;
    indices.push(t0, t0 + 2, t0 + 3, t0, t0 + 3, t0 + 1);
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

/** True 3D biconcave disc geometry for Red Blood Cells (Erythrocytes) */
function createBiconcaveRBCGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 20;
  const maxR = 0.125;
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI; // 0 (top center) -> PI (bottom center)
    const r = Math.sin(theta) * maxR;
    // Biconcave dimple in the center, plump rounded torus rim
    const normR = r / maxR;
    const thickness = 0.02 + 0.036 * Math.pow(normR, 1.6);
    const y = Math.cos(theta) * thickness;
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/** Smooth 3D curved arrow (tube + cone head) along a list of control points */
function createCurvedArrow(pts: [number, number, number][], radius = 0.022) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const tubeGeo = new THREE.TubeGeometry(curve, 22, radius, 10, false);
  const endPt = curve.getPointAt(1);
  const endTan = curve.getTangentAt(1).normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), endTan);
  return { curve, tubeGeo, endPt, quat };
}

export const AlveolusGasExchangeModel: React.FC<AlveolusGasExchangeModelProps> = ({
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
  const alveolusGroupRef = useRef<THREE.Group>(null);
  const capGroupRef = useRef<THREE.Group>(null);
  const o2ArrowsRef = useRef<THREE.Group>(null);
  const co2ArrowsRef = useRef<THREE.Group>(null);

  const rbcInstRef = useRef<THREE.InstancedMesh>(null);
  const o2ParticlesRef = useRef<THREE.InstancedMesh>(null);
  const co2ParticlesRef = useRef<THREE.InstancedMesh>(null);

  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const rbcPhaseRef = useRef(0);
  const gasPhaseRef = useRef(0);

  const exchangeParts = useMemo(() => getAlveoliPartsBySection('exchange'), []);

  // Build both cutaway & full alveolus shells once (StrictMode-safe!)
  const alveolusShells = useMemo(
    () => ({
      cutaway: createAlveolusBulbShell(true),
      full: createAlveolusBulbShell(false),
    }),
    []
  );
  const activeAlveolusGeo = cutaway ? alveolusShells.cutaway : alveolusShells.full;

  const rbcGeo = useMemo(() => createBiconcaveRBCGeometry(), []);
  const particleGeo = useMemo(() => new THREE.SphereGeometry(0.036, 12, 12), []);

  // Wrapping U-shaped Blood Capillary curve & tube + O2/CO2 diffusion arrow curves
  const curves = useMemo(() => {
    const capCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.44, 0.56, 0.0),
      new THREE.Vector3(-1.02, 0.44, 0.0),
      new THREE.Vector3(-0.98, -0.1, 0.0),
      new THREE.Vector3(-0.74, -0.74, 0.0),
      new THREE.Vector3(0.0, -1.03, 0.0),
      new THREE.Vector3(0.74, -0.74, 0.0),
      new THREE.Vector3(0.98, -0.1, 0.0),
      new THREE.Vector3(0.84, 0.54, 0.0),
      new THREE.Vector3(0.56, 1.08, 0.0),
    ]);
    const capWallGeo = new THREE.TubeGeometry(capCurve, 72, 0.195, 22, false);
    capWallGeo.computeBoundingBox();
    capWallGeo.computeBoundingSphere();

    // Red O2 diffusion arrows: down airway -> crossing thin moist wall into capillary blood!
    const o2Inlet = createCurvedArrow([
      [-0.1, 1.24, 0.06],
      [-0.1, 0.62, 0.08],
      [-0.12, 0.14, 0.08],
    ]);
    const o2CrossLeft = createCurvedArrow([
      [-0.14, 0.02, 0.08],
      [-0.32, -0.42, 0.08],
      [-0.5, -0.82, 0.06],
    ]);
    const o2CrossMid = createCurvedArrow([
      [-0.08, -0.02, 0.08],
      [-0.1, -0.48, 0.08],
      [-0.12, -0.94, 0.06],
    ]);

    // Blue CO2 & Water Vapour diffusion arrows: from capillary blood -> across wall -> out top airway!
    const co2CrossRight = createCurvedArrow([
      [0.86, -0.34, 0.06],
      [0.54, -0.2, 0.08],
      [0.24, -0.04, 0.08],
    ]);
    const co2CrossBottom = createCurvedArrow([
      [0.54, -0.78, 0.06],
      [0.34, -0.44, 0.08],
      [0.18, -0.1, 0.08],
    ]);
    const co2Outlet = createCurvedArrow([
      [0.14, 0.02, 0.08],
      [0.11, 0.56, 0.08],
      [0.1, 1.24, 0.06],
    ]);

    // Continuous molecule stream curves for live animation
    const o2Streams = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.1, 1.32, 0.06),
        new THREE.Vector3(-0.1, 0.5, 0.08),
        new THREE.Vector3(-0.16, -0.1, 0.08),
        new THREE.Vector3(-0.46, -0.78, 0.04),
        new THREE.Vector3(-0.08, -1.03, 0.0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.08, 1.32, 0.06),
        new THREE.Vector3(-0.09, 0.45, 0.08),
        new THREE.Vector3(-0.1, -0.2, 0.08),
        new THREE.Vector3(-0.12, -0.98, 0.02),
        new THREE.Vector3(0.45, -0.9, 0.0),
      ]),
    ];

    const co2Streams = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.98, -0.12, 0.0),
        new THREE.Vector3(0.54, -0.82, 0.04),
        new THREE.Vector3(0.28, -0.22, 0.08),
        new THREE.Vector3(0.13, 0.36, 0.08),
        new THREE.Vector3(0.1, 1.32, 0.06),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.92, -0.26, 0.02),
        new THREE.Vector3(0.56, -0.16, 0.08),
        new THREE.Vector3(0.2, 0.04, 0.08),
        new THREE.Vector3(0.12, 0.62, 0.08),
        new THREE.Vector3(0.1, 1.32, 0.06),
      ]),
    ];

    return {
      capCurve,
      capWallGeo,
      o2Arrows: [o2Inlet, o2CrossLeft, o2CrossMid],
      co2Arrows: [co2CrossRight, co2CrossBottom, co2Outlet],
      o2Streams,
      co2Streams,
    };
  }, []);

  // Realistic moist alveolar epithelium, translucent capillary glass-wall, and biconcave RBC materials
  const materials = useMemo(() => {
    const alveolusWall = createRealisticOrganMaterial('alveolus_moist_wall', '#ea949e');
    const moistureFilm = new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.24,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const capWall = new THREE.MeshPhysicalMaterial({
      color: '#f5b8c2',
      roughness: 0.16,
      clearcoat: 0.85,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    // White base color on RBC material so per-instance colors (blue-purple -> crimson-red!) multiply cleanly!
    const rbc = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.16,
    });
    const o2Arrow = new THREE.MeshStandardMaterial({
      color: '#dc2626',
      emissive: '#ef4444',
      emissiveIntensity: 0.38,
      roughness: 0.25,
    });
    const co2Arrow = new THREE.MeshStandardMaterial({
      color: '#2563eb',
      emissive: '#3b82f6',
      emissiveIntensity: 0.38,
      roughness: 0.25,
    });
    const o2Particle = new THREE.MeshStandardMaterial({
      color: '#f87171',
      emissive: '#dc2626',
      emissiveIntensity: 0.85,
      roughness: 0.15,
    });
    const co2Particle = new THREE.MeshStandardMaterial({
      color: '#60a5fa',
      emissive: '#2563eb',
      emissiveIntensity: 0.85,
      roughness: 0.15,
    });
    return {
      alveolusWall,
      moistureFilm,
      capWall,
      rbc,
      o2Arrow,
      co2Arrow,
      o2Particle,
      co2Particle,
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
  const tempTan = useMemo(() => new THREE.Vector3(), []);
  const tempUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tempColor = useMemo(() => new THREE.Color(), []);
  const colorDeoxy = useMemo(() => new THREE.Color('#4338ca'), []); // Deep indigo-blue (high CO2, low O2)
  const colorMid = useMemo(() => new THREE.Color('#9333ea'), []); // Purple transition picking up O2
  const colorOxy = useMemo(() => new THREE.Color('#dc2626'), []); // Bright crimson-red (oxygenated!)

  // Initialize RBC positions & deoxygenated->oxygenated color gradient immediately on frame 0!
  const updateRBCInstances = (phase: number) => {
    if (!rbcInstRef.current) return;
    for (let i = 0; i < RBC_COUNT; i++) {
      const t = (phase + i / RBC_COUNT) % 1;
      curves.capCurve.getPointAt(t, tempPos);
      curves.capCurve.getTangentAt(t, tempTan).normalize();

      tempDummy.position.copy(tempPos);
      tempDummy.quaternion.setFromUnitVectors(tempUp, tempTan);
      // Slight organic tilt so biconcave faces catch studio light
      tempDummy.rotateX(0.45 + (i % 3) * 0.25);
      tempDummy.rotateZ((i % 2 === 0 ? 1 : -1) * 0.3);
      tempDummy.scale.setScalar(1.0);
      tempDummy.updateMatrix();
      rbcInstRef.current.setMatrixAt(i, tempDummy.matrix);

      // REAL-TIME COLOR TRANSFORMATION: Blue-Purple (deoxygenated) -> Magenta -> Bright Crimson-Red (oxygenated)!
      if (t < 0.35) {
        tempColor.copy(colorDeoxy);
      } else if (t < 0.56) {
        tempColor.copy(colorDeoxy).lerp(colorMid, (t - 0.35) / 0.21);
      } else if (t < 0.74) {
        tempColor.copy(colorMid).lerp(colorOxy, (t - 0.56) / 0.18);
      } else {
        tempColor.copy(colorOxy);
      }
      rbcInstRef.current.setColorAt(i, tempColor);
    }
    rbcInstRef.current.instanceMatrix.needsUpdate = true;
    if (rbcInstRef.current.instanceColor) {
      rbcInstRef.current.instanceColor.needsUpdate = true;
    }
  };

  useEffect(() => {
    updateRBCInstances(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const smooth = Math.min(1, dt * 8.0);
    const elapsed = state.clock.elapsedTime;

    const isLive = simMode !== 'explore' && playing;
    if (isLive) {
      rbcPhaseRef.current = (rbcPhaseRef.current + dt * 0.12 * speed) % 1;
      gasPhaseRef.current = (gasPhaseRef.current + dt * 0.28 * speed) % 1;
    }

    // Always keep RBCs positioned & colored (smoothly flowing when live, clean textbook snapshot when static!)
    updateRBCInstances(rbcPhaseRef.current);

    // Explode capillary downward away from the thin alveolar wall to show the 2-cell diffusion barrier!
    if (capGroupRef.current) {
      capGroupRef.current.position.y = THREE.MathUtils.lerp(
        capGroupRef.current.position.y,
        -explodeAmount * 0.42,
        smooth
      );
    }

    // Subtle scale pop on hovered part
    const hoverScale = (ref: React.RefObject<THREE.Group>, id: string) => {
      if (!ref.current) return;
      const targetS = !zoomedPart && hoveredPart === id ? 1.028 : 1.0;
      ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, targetS, smooth));
    };
    hoverScale(alveolusGroupRef, 'alveolar_wall');
    hoverScale(o2ArrowsRef, 'o2_diffusion');
    hoverScale(co2ArrowsRef, 'co2_diffusion');

    // Authentic PBR opacity & pathway emphasis
    const setOp = (
      partId: string,
      mat: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial,
      baseOp: number,
      baseEmissive = 0
    ) => {
      const isZoomedHere = zoomedPart === partId;
      const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== partId);
      const isHovered = hoveredPart === partId;

      let targetOp = baseOp;
      if (isOtherZoomed) {
        targetOp = Math.min(baseOp, 0.16);
      } else if (xrayMode && partId === 'alveolar_wall' && !isZoomedHere) {
        targetOp = 0.28;
      }

      const nextOp = THREE.MathUtils.lerp(mat.opacity, targetOp, smooth);
      mat.opacity = Math.abs(nextOp - targetOp) < 0.005 ? targetOp : nextOp;
      if (partId === 'alveolar_wall') {
        const shouldTrans = mat.opacity < 0.99;
        if (mat.transparent !== shouldTrans) {
          mat.transparent = shouldTrans;
          mat.needsUpdate = true;
        }
        mat.depthWrite = !shouldTrans;
      }

      if ('emissive' in mat) {
        if (isHovered && !isZoomedHere) {
          mat.emissive.set('#ffffff');
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.18, smooth * 1.4);
        } else {
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, baseEmissive, smooth);
        }
      }
    };

    setOp('alveolar_wall', materials.alveolusWall, 1.0);
    setOp('capillary_wall', materials.capWall, 0.3);
    setOp('o2_diffusion', materials.o2Arrow, simMode === 'co2_only' ? 0.22 : 1.0, 0.38);
    setOp('co2_diffusion', materials.co2Arrow, simMode === 'o2_only' ? 0.22 : 1.0, 0.38);

    // Live O2 (Red) & CO2/H2O (Blue) diffusing molecule streams
    const showO2 = (simMode === 'both' || simMode === 'o2_only') && !zoomedPart && explodeAmount < 0.2;
    const showCO2 = (simMode === 'both' || simMode === 'co2_only') && !zoomedPart && explodeAmount < 0.2;

    if (o2ParticlesRef.current) {
      o2ParticlesRef.current.visible = showO2;
      if (showO2) {
        for (let i = 0; i < GAS_PARTICLE_COUNT; i++) {
          const curve = curves.o2Streams[i % curves.o2Streams.length];
          const t = (gasPhaseRef.current + i / GAS_PARTICLE_COUNT) % 1;
          curve.getPointAt(t, tempPos);
          const wobble = Math.sin(elapsed * 5 + i * 2.2) * 0.015;
          tempDummy.position.set(tempPos.x + wobble, tempPos.y, tempPos.z);
          const sc = Math.sin(t * Math.PI);
          tempDummy.scale.setScalar(0.9 * Math.max(0.2, sc));
          tempDummy.updateMatrix();
          o2ParticlesRef.current.setMatrixAt(i, tempDummy.matrix);
        }
        o2ParticlesRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (co2ParticlesRef.current) {
      co2ParticlesRef.current.visible = showCO2;
      if (showCO2) {
        for (let i = 0; i < GAS_PARTICLE_COUNT; i++) {
          const curve = curves.co2Streams[i % curves.co2Streams.length];
          const t = (gasPhaseRef.current * 0.92 + i / GAS_PARTICLE_COUNT) % 1;
          curve.getPointAt(t, tempPos);
          const wobble = Math.cos(elapsed * 4.5 + i * 1.9) * 0.015;
          tempDummy.position.set(tempPos.x + wobble, tempPos.y, tempPos.z);
          const sc = Math.sin(t * Math.PI);
          tempDummy.scale.setScalar(0.9 * Math.max(0.2, sc));
          tempDummy.updateMatrix();
          co2ParticlesRef.current.setMatrixAt(i, tempDummy.matrix);
        }
        co2ParticlesRef.current.instanceMatrix.needsUpdate = true;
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
      {/* 1. Single Cutaway Alveolus Bulb (Thin Moist Alveolar Wall = Respiratory Surface!) */}
      <group ref={alveolusGroupRef}>
        <mesh
          geometry={activeAlveolusGeo}
          material={materials.alveolusWall}
          frustumCulled={false}
          castShadow
          receiveShadow
          onClick={handleClick('alveolar_wall')}
          onPointerOver={handleOver('alveolar_wall')}
          onPointerOut={handleOut}
        />
        {/* Subtle glistening moisture film lining inside the alveolar cavity */}
        <mesh position={[0, -0.02, 0]} material={materials.moistureFilm} frustumCulled={false}>
          <sphereGeometry args={[0.67, 28, 24, CUT_START, CUT_END - CUT_START]} />
        </mesh>
      </group>

      {/* 2. Wrapping U-Shaped Blood Capillary + 16 Color-Changing 3D Biconcave Red Blood Cells */}
      <group ref={capGroupRef}>
        {/* Flowing Biconcave Red Blood Cells (Indigo-Blue -> Purple -> Bright Crimson-Red!) */}
        <instancedMesh
          ref={rbcInstRef}
          args={[rbcGeo, materials.rbc, RBC_COUNT]}
          frustumCulled={false}
          castShadow
          onClick={handleClick('capillary_wall')}
          onPointerOver={handleOver('capillary_wall')}
          onPointerOut={handleOut}
        />

        {/* Translucent Single-Cell Capillary Wall Tube wrapping the RBCs */}
        <mesh
          geometry={curves.capWallGeo}
          material={materials.capWall}
          frustumCulled={false}
          renderOrder={3}
          onClick={handleClick('capillary_wall')}
          onPointerOver={handleOver('capillary_wall')}
          onPointerOut={handleOut}
        />
      </group>

      {/* 3. Sculpted 3D Red O2 Diffusion Arrows (Alveolus -> Blood) */}
      <group ref={o2ArrowsRef}>
        {curves.o2Arrows.map((arr, idx) => (
          <group key={idx}>
            <mesh
              geometry={arr.tubeGeo}
              material={materials.o2Arrow}
              frustumCulled={false}
              onClick={handleClick('o2_diffusion')}
              onPointerOver={handleOver('o2_diffusion')}
              onPointerOut={handleOut}
            />
            <mesh
              position={arr.endPt}
              quaternion={arr.quat}
              material={materials.o2Arrow}
              onClick={handleClick('o2_diffusion')}
              onPointerOver={handleOver('o2_diffusion')}
              onPointerOut={handleOut}
            >
              <coneGeometry args={[0.056, 0.13, 14]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4. Sculpted 3D Blue CO2 & Water Vapour Diffusion Arrows (Blood -> Alveolus -> Out) */}
      <group ref={co2ArrowsRef}>
        {curves.co2Arrows.map((arr, idx) => (
          <group key={idx}>
            <mesh
              geometry={arr.tubeGeo}
              material={materials.co2Arrow}
              frustumCulled={false}
              onClick={handleClick('co2_diffusion')}
              onPointerOver={handleOver('co2_diffusion')}
              onPointerOut={handleOut}
            />
            <mesh
              position={arr.endPt}
              quaternion={arr.quat}
              material={materials.co2Arrow}
              onClick={handleClick('co2_diffusion')}
              onPointerOver={handleOver('co2_diffusion')}
              onPointerOut={handleOut}
            >
              <coneGeometry args={[0.056, 0.13, 14]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 5. Live Glowing Diffusing Gas Molecules (Red = O2 In, Blue = CO2 & H2O Out) */}
      <instancedMesh
        ref={o2ParticlesRef}
        args={[particleGeo, materials.o2Particle, GAS_PARTICLE_COUNT]}
        frustumCulled={false}
        visible={false}
      />
      <instancedMesh
        ref={co2ParticlesRef}
        args={[particleGeo, materials.co2Particle, GAS_PARTICLE_COUNT]}
        frustumCulled={false}
        visible={false}
      />

      {/* Pin-Free Clean Hover / Zoom / All-Labels Badges */}
      {exchangeParts.map((part) => {
        const isZoomedHere = zoomedPart === part.id;
        const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== part.id);
        const isHovered = hoveredPart === part.id;
        const isSelected = selectedPart === part.id;

        if (isOtherZoomed) return null;
        if (!showAllLabels && !isZoomedHere && !isHovered && !isSelected) return null;

        let [px, py, pz] = part.pinAnchor;
        if (part.id === 'capillary_wall') py -= explodeAmount * 0.42;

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

export default AlveolusGasExchangeModel;
