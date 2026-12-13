import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  getKidneyPartsBySection,
  type KidneySimMode,
} from '../../data/kidneyData';
import type { Language } from '../../store/useAppStore';
import { createRealisticOrganMaterial, ensureGeometryUVs } from './organMaterials';

export interface KidneySectionModelProps {
  simMode: KidneySimMode;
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

export function getKidneyLSFocusCenter(partId: string, explodeAmount: number): THREE.Vector3 {
  switch (partId) {
    case 'renal_capsule':
      return new THREE.Vector3(-0.26 - explodeAmount * 0.28, 0.35, -explodeAmount * 0.45);
    case 'renal_cortex':
      return new THREE.Vector3(-0.42 - explodeAmount * 0.12, 0.38, 0.08 - explodeAmount * 0.15);
    case 'renal_pyramids':
      return new THREE.Vector3(-0.28 - explodeAmount * 0.08, 0.06, 0.08 + explodeAmount * 0.26);
    case 'renal_pelvis':
      return new THREE.Vector3(0.08 + explodeAmount * 0.22, -0.02, 0.1 + explodeAmount * 0.42);
    case 'renal_vein':
      return new THREE.Vector3(0.45 + explodeAmount * 0.52, 0.16 + explodeAmount * 0.14, 0.14 + explodeAmount * 0.52);
    case 'renal_artery':
      return new THREE.Vector3(0.45 + explodeAmount * 0.52, -0.08 - explodeAmount * 0.1, 0.1 + explodeAmount * 0.34);
    case 'ureter':
      return new THREE.Vector3(0.38 + explodeAmount * 0.34, -0.68 - explodeAmount * 0.28, 0.06 + explodeAmount * 0.34);
    default:
      return new THREE.Vector3(0.02, 0.0, 0);
  }
}

/**
 * Sample classic kidney bean silhouette (x, y) centered slightly left so vessels fit cleanly at +X.
 * Medial hilum indent faces +X (viewer's right), matching textbook Figure 6.13.
 */
function sampleKidneyContour(theta: number, scale = 1.0): [number, number] {
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);

  // Base vertical ellipse with wider upper/lower poles
  let x = 0.64 * cosT - 0.05 * Math.pow(Math.max(0, -cosT), 1.4);
  const y = 1.12 * sinT;

  // Smooth concave medial hilum indentation on +X
  const hilum = 0.46 * Math.exp(-Math.pow(sinT / 0.44, 2)) * Math.max(0, cosT);
  x -= hilum;

  return [(x - 0.08) * scale, y * scale];
}

/** Builds a thick, smooth posterior (or anterior) half-bean shell with optional cutaway rim */
function createHalfBeanShell(
  outerScale: number,
  innerScale: number,
  depth: number,
  isFront: boolean
): THREE.BufferGeometry {
  const tSegs = 72;
  const pSegs = 18;
  const tCols = tSegs + 1;
  const pRows = pSegs + 1;

  const surfVerts = tCols * pRows;
  const rimVerts = tCols * 2;
  const totalVerts = surfVerts * 2 + rimVerts;

  const positions = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices: number[] = [];

  const offOuter = 0;
  const offInner = surfVerts;
  const offRim = surfVerts * 2;
  const zSign = isFront ? 1 : -1;

  const setV = (idx: number, x: number, y: number, z: number, u: number, v: number) => {
    positions[idx * 3] = x;
    positions[idx * 3 + 1] = y;
    positions[idx * 3 + 2] = z;
    uvs[idx * 2] = u;
    uvs[idx * 2 + 1] = v;
  };

  for (let i = 0; i < pRows; i++) {
    const phi = (i / pSegs) * (Math.PI * 0.5);
    const shrink = Math.pow(Math.cos(phi), 0.72);
    const zVal = zSign * depth * Math.sin(phi);

    for (let j = 0; j < tCols; j++) {
      const u = j / tSegs;
      const theta = u * Math.PI * 2;
      const [ox, oy] = sampleKidneyContour(theta, outerScale);
      const [ix, iy] = sampleKidneyContour(theta, innerScale);

      // Center of convergence inside the kidney body
      const cx = -0.14;
      const cy = 0.0;

      const pxOut = cx + (ox - cx) * shrink;
      const pyOut = cy + (oy - cy) * shrink;
      const pxIn = cx + (ix - cx) * shrink;
      const pyIn = cy + (iy - cy) * shrink;

      setV(offOuter + i * tCols + j, pxOut, pyOut, zVal, u * 2.4, i / pSegs);
      setV(offInner + i * tCols + j, pxIn, pyIn, zVal * 0.94, u * 2.4, i / pSegs);

      if (i === 0) {
        const r = offRim + j * 2;
        setV(r, pxIn, pyIn, 0, u * 2.0, 0);
        setV(r + 1, pxOut, pyOut, 0, u * 2.0, 0.25);
      }
    }
  }

  for (let i = 0; i < pSegs; i++) {
    for (let j = 0; j < tSegs; j++) {
      const a = offOuter + i * tCols + j;
      const b = a + 1;
      const c = a + tCols;
      const d = c + 1;
      if (isFront) indices.push(a, b, d, a, d, c);
      else indices.push(a, d, b, a, c, d);

      const ia = offInner + i * tCols + j;
      const ib = ia + 1;
      const ic = ia + tCols;
      const id = ic + 1;
      if (isFront) indices.push(ia, id, ib, ia, ic, id);
      else indices.push(ia, ib, id, ia, id, ic);
    }
  }

  for (let j = 0; j < tSegs; j++) {
    const r = offRim + j * 2;
    if (isFront) indices.push(r, r + 3, r + 2, r, r + 1, r + 3);
    else indices.push(r, r + 2, r + 3, r, r + 3, r + 1);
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

/** Creates the flat cross-section Cortex wall + Renal Columns on the cutaway plane z = 0 */
function createCortexCutPlaneGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const steps = 96;
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const [x, y] = sampleKidneyContour(theta, 0.985);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  // Hollow sinus opening at the hilum (+X center) so the Renal Pelvis sits cleanly inside
  const sinusHole = new THREE.Path();
  const hSteps = 44;
  for (let i = 0; i <= hSteps; i++) {
    const a = (i / hSteps) * Math.PI * 2;
    const hx = 0.08 + Math.cos(a) * 0.23 - 0.06 * Math.exp(-Math.pow(Math.sin(a) / 0.6, 2));
    const hy = Math.sin(a) * 0.36;
    if (i === 0) sinusHole.moveTo(hx, hy);
    else sinusHole.lineTo(hx, hy);
  }
  shape.holes.push(sinusHole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 48,
  });
  geo.translate(0, 0, -0.025);
  ensureGeometryUVs(geo);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/** Creates one 3D wedge-shaped Renal Pyramid sitting between the cortex and a calyx */
function createPyramidWedgeGeometry(
  baseWidth: number,
  length: number,
  thickness: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Rounded wide cortical base on the left (-X), tapering to a rounded papilla tip on the right (+X)
  shape.moveTo(-length * 0.5, -baseWidth * 0.42);
  shape.quadraticCurveTo(
    -length * 0.66,
    0,
    -length * 0.5,
    baseWidth * 0.42
  );
  shape.quadraticCurveTo(
    0,
    baseWidth * 0.3,
    length * 0.48,
    baseWidth * 0.1
  );
  shape.quadraticCurveTo(
    length * 0.58,
    0,
    length * 0.48,
    -baseWidth * 0.1
  );
  shape.quadraticCurveTo(
    0,
    -baseWidth * 0.3,
    -length * 0.5,
    -baseWidth * 0.42
  );

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geo.translate(0, 0, -thickness * 0.5);
  ensureGeometryUVs(geo);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

interface PyramidSpec {
  pos: [number, number, number];
  rotZ: number;
  baseWidth: number;
  length: number;
}

// 7 fan-shaped Renal Pyramids arranged radially around the renal pelvis (matching Fig. 6.13)
const PYRAMID_SPECS: PyramidSpec[] = [
  { pos: [-0.14, 0.72, 0.03], rotZ: -1.16, baseWidth: 0.32, length: 0.38 },
  { pos: [-0.36, 0.52, 0.032], rotZ: -0.68, baseWidth: 0.34, length: 0.4 },
  { pos: [-0.46, 0.22, 0.034], rotZ: -0.26, baseWidth: 0.33, length: 0.41 },
  { pos: [-0.46, -0.09, 0.034], rotZ: 0.14, baseWidth: 0.32, length: 0.4 },
  { pos: [-0.38, -0.39, 0.032], rotZ: 0.56, baseWidth: 0.33, length: 0.4 },
  { pos: [-0.21, -0.66, 0.03], rotZ: 1.02, baseWidth: 0.32, length: 0.39 },
  { pos: [0.06, -0.78, 0.028], rotZ: 1.48, baseWidth: 0.28, length: 0.34 },
];

const BLOOD_PARTICLES = 16;
const URINE_PARTICLES = 18;

export const KidneySectionModel: React.FC<KidneySectionModelProps> = ({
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
  const capsuleRef = useRef<THREE.Group>(null);
  const frontLidRef = useRef<THREE.Group>(null);
  const cortexRef = useRef<THREE.Group>(null);
  const pyramidsRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const veinRef = useRef<THREE.Group>(null);
  const arteryRef = useRef<THREE.Group>(null);
  const ureterRef = useRef<THREE.Group>(null);

  const arterialBloodRef = useRef<THREE.InstancedMesh>(null);
  const venousBloodRef = useRef<THREE.InstancedMesh>(null);
  const urineInstRef = useRef<THREE.InstancedMesh>(null);

  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const flowPhaseRef = useRef(0);

  const sectionParts = useMemo(() => getKidneyPartsBySection('kidney_ls'), []);

  const geoms = useMemo(() => {
    const mkTube = (pts: [number, number, number][], r: number, segs = 28) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      const geo = new THREE.TubeGeometry(curve, segs, r, 16, false);
      ensureGeometryUVs(geo);
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      return { curve, geo };
    };

    // 1. Fibrous Capsule shells (back half always visible; front lid closes when cutaway === false)
    const capsuleBackGeo = createHalfBeanShell(1.03, 0.985, 0.48, false);
    const capsuleFrontGeo = createHalfBeanShell(1.03, 0.985, 0.44, true);

    // 2. Renal Cortex posterior dome + flat cross-section ring/sinus floor
    const cortexBackGeo = createHalfBeanShell(0.985, 0.62, 0.43, false);
    const cortexCutGeo = createCortexCutPlaneGeometry();

    // 3. Individual 3D Renal Pyramids
    const pyramidGeos = PYRAMID_SPECS.map((sp) =>
      createPyramidWedgeGeometry(sp.baseWidth, sp.length, 0.044)
    );

    // 4. Renal Pelvis funnel + branching Calyx cups facing every pyramid tip
    const pelvisMainGeo = mkTube(
      [
        [-0.08, 0.04, 0.02],
        [0.05, 0.01, 0.024],
        [0.18, -0.09, 0.022],
        [0.29, -0.24, 0.02],
      ],
      0.11,
      24
    ).geo;

    const calyxBranches = PYRAMID_SPECS.map((sp) => {
      const tipX = sp.pos[0] + Math.cos(sp.rotZ) * (sp.length * 0.44);
      const tipY = sp.pos[1] + Math.sin(sp.rotZ) * (sp.length * 0.44);
      const midX = THREE.MathUtils.lerp(tipX, 0.06, 0.45);
      const midY = THREE.MathUtils.lerp(tipY, -0.02, 0.45);
      const tube = mkTube(
        [
          [0.06, -0.02, 0.022],
          [midX, midY, 0.024],
          [tipX, tipY, 0.028],
        ],
        0.046,
        18
      );
      return {
        geo: tube.geo,
        cupPos: [tipX, tipY, 0.046] as [number, number, number],
      };
    });

    const calyxOpeningGeo = new THREE.SphereGeometry(0.036, 16, 12);
    calyxOpeningGeo.scale(1.0, 0.85, 0.5);

    // 5. Ureter (exiting downward from pelvis funnel)
    const ureterTube = mkTube(
      [
        [0.27, -0.21, 0.02],
        [0.35, -0.46, 0.015],
        [0.39, -0.82, 0.01],
        [0.41, -1.24, 0.0],
      ],
      0.054,
      32
    );

    // 6. Renal Vein (Blue, superior hilum branch)
    const veinTrunk = mkTube(
      [
        [0.78, 0.18, 0.08],
        [0.46, 0.16, 0.085],
        [0.2, 0.14, 0.07],
        [0.06, 0.18, 0.05],
      ],
      0.068,
      24
    );
    const veinUpper = mkTube(
      [
        [0.2, 0.14, 0.07],
        [0.08, 0.34, 0.055],
        [-0.08, 0.56, 0.045],
      ],
      0.036,
      18
    );
    const veinMid = mkTube(
      [
        [0.2, 0.14, 0.07],
        [-0.04, 0.16, 0.055],
        [-0.26, 0.2, 0.045],
      ],
      0.034,
      18
    );
    const veinLower = mkTube(
      [
        [0.2, 0.14, 0.07],
        [0.04, -0.08, 0.055],
        [-0.18, -0.34, 0.045],
      ],
      0.034,
      18
    );

    // 7. Renal Artery (Red, just below Renal Vein at hilum)
    const arteryTrunk = mkTube(
      [
        [0.78, -0.1, 0.04],
        [0.46, -0.09, 0.045],
        [0.18, -0.05, 0.04],
        [0.04, -0.02, 0.035],
      ],
      0.056,
      24
    );
    const arteryUpper = mkTube(
      [
        [0.18, -0.05, 0.04],
        [0.02, 0.22, 0.038],
        [-0.14, 0.48, 0.038],
      ],
      0.03,
      18
    );
    const arteryMid = mkTube(
      [
        [0.18, -0.05, 0.04],
        [-0.06, -0.02, 0.04],
        [-0.28, 0.04, 0.038],
      ],
      0.028,
      18
    );
    const arteryLower = mkTube(
      [
        [0.18, -0.05, 0.04],
        [0.02, -0.28, 0.038],
        [-0.14, -0.52, 0.038],
      ],
      0.028,
      18
    );

    // Flow Curves for simulation
    const arterialFlowPaths = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.78, -0.1, 0.05),
        new THREE.Vector3(0.28, -0.07, 0.055),
        new THREE.Vector3(0.02, 0.22, 0.05),
        new THREE.Vector3(-0.2, 0.56, 0.045),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.78, -0.1, 0.05),
        new THREE.Vector3(0.22, -0.05, 0.055),
        new THREE.Vector3(-0.1, -0.02, 0.05),
        new THREE.Vector3(-0.38, 0.06, 0.045),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.78, -0.1, 0.05),
        new THREE.Vector3(0.2, -0.07, 0.055),
        new THREE.Vector3(0.0, -0.32, 0.05),
        new THREE.Vector3(-0.18, -0.58, 0.045),
      ]),
    ];

    const venousFlowPaths = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.14, 0.58, 0.06),
        new THREE.Vector3(0.12, 0.28, 0.075),
        new THREE.Vector3(0.38, 0.16, 0.095),
        new THREE.Vector3(0.8, 0.18, 0.09),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.3, 0.2, 0.06),
        new THREE.Vector3(0.02, 0.15, 0.075),
        new THREE.Vector3(0.38, 0.16, 0.095),
        new THREE.Vector3(0.8, 0.18, 0.09),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.2, -0.36, 0.06),
        new THREE.Vector3(0.08, -0.02, 0.075),
        new THREE.Vector3(0.38, 0.16, 0.095),
        new THREE.Vector3(0.8, 0.18, 0.09),
      ]),
    ];

    const urineFlowPaths = PYRAMID_SPECS.map((sp) => {
      const startX = sp.pos[0] - Math.cos(sp.rotZ) * (sp.length * 0.2);
      const startY = sp.pos[1] - Math.sin(sp.rotZ) * (sp.length * 0.2);
      const tipX = sp.pos[0] + Math.cos(sp.rotZ) * (sp.length * 0.44);
      const tipY = sp.pos[1] + Math.sin(sp.rotZ) * (sp.length * 0.44);
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(startX, startY, 0.055),
        new THREE.Vector3(tipX, tipY, 0.055),
        new THREE.Vector3(0.14, -0.06, 0.055),
        new THREE.Vector3(0.31, -0.32, 0.045),
        new THREE.Vector3(0.39, -0.82, 0.03),
        new THREE.Vector3(0.41, -1.26, 0.02),
      ]);
    });

    const particleGeo = new THREE.SphereGeometry(0.028, 12, 12);

    return {
      capsuleBackGeo,
      capsuleFrontGeo,
      cortexBackGeo,
      cortexCutGeo,
      pyramidGeos,
      pelvisMainGeo,
      calyxBranches,
      calyxOpeningGeo,
      ureterGeo: ureterTube.geo,
      veinGeos: [veinTrunk.geo, veinUpper.geo, veinMid.geo, veinLower.geo],
      arteryGeos: [arteryTrunk.geo, arteryUpper.geo, arteryMid.geo, arteryLower.geo],
      arterialFlowPaths,
      venousFlowPaths,
      urineFlowPaths,
      particleGeo,
    };
  }, []);

  const materials = useMemo(() => {
    const capsule = createRealisticOrganMaterial('kidney_capsule', '#9b3e33');
    const capsuleFront = capsule.clone();
    const cortex = createRealisticOrganMaterial('kidney_cortex', '#df8c7e');
    const pyramid = createRealisticOrganMaterial('kidney_pyramid', '#b2413a');
    const pelvis = createRealisticOrganMaterial('kidney_pelvis', '#e5d4c5');
    const pelvisInner = createRealisticOrganMaterial('kidney_pelvis_inner', '#8b736c');
    const ureter = createRealisticOrganMaterial('kidney_pelvis', '#e2cfbe');
    const artery = createRealisticOrganMaterial('renal_arteries', '#d11f26');
    const vein = createRealisticOrganMaterial('renal_veins', '#2447b8');

    const redBead = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#dc2626',
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    const blueBead = new THREE.MeshStandardMaterial({
      color: '#3b82f6',
      emissive: '#1d4ed8',
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    const urineBead = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#eab308',
      emissiveIntensity: 0.65,
      roughness: 0.22,
    });

    return {
      capsule,
      capsuleFront,
      cortex,
      pyramid,
      pelvis,
      pelvisInner,
      ureter,
      artery,
      vein,
      redBead,
      blueBead,
      urineBead,
    };
  }, []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const dummyObj = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    const smooth = Math.min(1, delta * 7.2);

    // Explode layer offsets
    if (capsuleRef.current) {
      capsuleRef.current.position.x = THREE.MathUtils.lerp(capsuleRef.current.position.x, -explodeAmount * 0.28, smooth);
      capsuleRef.current.position.z = THREE.MathUtils.lerp(capsuleRef.current.position.z, -explodeAmount * 0.45, smooth);
    }
    if (frontLidRef.current) {
      const targetScale = cutaway ? 0.001 : 1.0;
      const s = THREE.MathUtils.lerp(frontLidRef.current.scale.z, targetScale, smooth);
      frontLidRef.current.scale.set(1, 1, s);
      frontLidRef.current.visible = !cutaway || s > 0.04;
      frontLidRef.current.position.z = THREE.MathUtils.lerp(
        frontLidRef.current.position.z,
        explodeAmount * 0.55,
        smooth
      );
    }
    if (cortexRef.current) {
      cortexRef.current.position.x = THREE.MathUtils.lerp(cortexRef.current.position.x, -explodeAmount * 0.12, smooth);
      cortexRef.current.position.z = THREE.MathUtils.lerp(cortexRef.current.position.z, -explodeAmount * 0.15, smooth);
    }
    if (pyramidsRef.current) {
      pyramidsRef.current.position.x = THREE.MathUtils.lerp(pyramidsRef.current.position.x, -explodeAmount * 0.08, smooth);
      pyramidsRef.current.position.z = THREE.MathUtils.lerp(pyramidsRef.current.position.z, explodeAmount * 0.26, smooth);
    }
    if (pelvisRef.current) {
      pelvisRef.current.position.x = THREE.MathUtils.lerp(pelvisRef.current.position.x, explodeAmount * 0.22, smooth);
      pelvisRef.current.position.z = THREE.MathUtils.lerp(pelvisRef.current.position.z, explodeAmount * 0.42, smooth);
    }
    if (veinRef.current) {
      veinRef.current.position.x = THREE.MathUtils.lerp(veinRef.current.position.x, explodeAmount * 0.52, smooth);
      veinRef.current.position.y = THREE.MathUtils.lerp(veinRef.current.position.y, explodeAmount * 0.14, smooth);
      veinRef.current.position.z = THREE.MathUtils.lerp(veinRef.current.position.z, explodeAmount * 0.52, smooth);
    }
    if (arteryRef.current) {
      arteryRef.current.position.x = THREE.MathUtils.lerp(arteryRef.current.position.x, explodeAmount * 0.52, smooth);
      arteryRef.current.position.y = THREE.MathUtils.lerp(arteryRef.current.position.y, -explodeAmount * 0.1, smooth);
      arteryRef.current.position.z = THREE.MathUtils.lerp(arteryRef.current.position.z, explodeAmount * 0.34, smooth);
    }
    if (ureterRef.current) {
      ureterRef.current.position.x = THREE.MathUtils.lerp(ureterRef.current.position.x, explodeAmount * 0.34, smooth);
      ureterRef.current.position.y = THREE.MathUtils.lerp(ureterRef.current.position.y, -explodeAmount * 0.28, smooth);
      ureterRef.current.position.z = THREE.MathUtils.lerp(ureterRef.current.position.z, explodeAmount * 0.34, smooth);
    }

    // Focus/X-Ray opacity & hover glow per part
    const focusTarget = zoomedPart ?? selectedPart;
    const applyState = (mat: THREE.MeshPhysicalMaterial, partId: string, baseOp = 1.0) => {
      const isFocused = focusTarget === partId;
      const isHov = hoveredPart === partId;
      let targetOp = baseOp;
      if (xrayMode) {
        targetOp = isFocused || isHov ? 1.0 : partId === 'renal_pyramids' || partId === 'renal_pelvis' ? 0.55 : 0.16;
      } else if (zoomedPart && !isFocused) {
        targetOp = 0.2;
      } else if (selectedPart && !isFocused) {
        targetOp = 0.45;
      }
      const nextOp = THREE.MathUtils.lerp(mat.opacity, targetOp, smooth);
      mat.opacity = Math.abs(nextOp - targetOp) < 0.006 ? targetOp : nextOp;
      const transp = mat.opacity < 0.99;
      if (mat.transparent !== transp) {
        mat.transparent = transp;
        mat.needsUpdate = true;
      }
      mat.depthWrite = !transp;

      if (isHov && !isFocused) {
        mat.emissive.set('#ffffff');
        mat.emissiveIntensity = 0.09;
      } else {
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0, smooth);
      }
    };

    applyState(materials.capsule, 'renal_capsule');
    applyState(materials.capsuleFront, 'renal_capsule', cutaway ? 0.0 : 0.95);
    applyState(materials.cortex, 'renal_cortex');
    applyState(materials.pyramid, 'renal_pyramids');
    applyState(materials.pelvis, 'renal_pelvis');
    applyState(materials.pelvisInner, 'renal_pelvis');
    applyState(materials.vein, 'renal_vein');
    applyState(materials.artery, 'renal_artery');
    applyState(materials.ureter, 'ureter');

    // Live Physiological Flow Particles
    if (simMode !== 'explore' && playing) {
      flowPhaseRef.current = (flowPhaseRef.current + delta * 0.42 * speed) % 10;
    }
    const phase = flowPhaseRef.current;

    const showBlood = simMode === 'both' || simMode === 'blood_only';
    const showUrine = simMode === 'both' || simMode === 'urine_only';

    if (arterialBloodRef.current) {
      arterialBloodRef.current.visible = showBlood;
      if (showBlood) {
        for (let i = 0; i < BLOOD_PARTICLES; i++) {
          const curve = geoms.arterialFlowPaths[i % geoms.arterialFlowPaths.length];
          const u = (phase * 0.95 + i / BLOOD_PARTICLES) % 1;
          dummyObj.position.copy(curve.getPointAt(u));
          dummyObj.scale.setScalar(Math.sin(u * Math.PI) * 0.95 + 0.25);
          dummyObj.updateMatrix();
          arterialBloodRef.current.setMatrixAt(i, dummyObj.matrix);
        }
        arterialBloodRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (venousBloodRef.current) {
      venousBloodRef.current.visible = showBlood;
      if (showBlood) {
        for (let i = 0; i < BLOOD_PARTICLES; i++) {
          const curve = geoms.venousFlowPaths[i % geoms.venousFlowPaths.length];
          const u = (phase * 0.95 + i / BLOOD_PARTICLES) % 1;
          dummyObj.position.copy(curve.getPointAt(u));
          dummyObj.scale.setScalar(Math.sin(u * Math.PI) * 0.95 + 0.25);
          dummyObj.updateMatrix();
          venousBloodRef.current.setMatrixAt(i, dummyObj.matrix);
        }
        venousBloodRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (urineInstRef.current) {
      urineInstRef.current.visible = showUrine;
      if (showUrine) {
        for (let i = 0; i < URINE_PARTICLES; i++) {
          const curve = geoms.urineFlowPaths[i % geoms.urineFlowPaths.length];
          const u = (phase * 0.72 + i / URINE_PARTICLES) % 1;
          dummyObj.position.copy(curve.getPointAt(u));
          dummyObj.scale.setScalar(0.7 + 0.35 * Math.sin(u * Math.PI));
          dummyObj.updateMatrix();
          urineInstRef.current.setMatrixAt(i, dummyObj.matrix);
        }
        urineInstRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  const handleClick = (partId: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onToggleZoomPart(partId);
  };

  const handleOver = (partId: string) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoveredPart(partId);
    document.body.style.cursor = 'pointer';
  };

  const handleOut = () => {
    setHoveredPart(null);
    document.body.style.cursor = 'auto';
  };

  return (
    <group name="kidney_ls_fig6_13">
      {/* 1. Outer Fibrous Capsule */}
      <group ref={capsuleRef}>
        <mesh
          geometry={geoms.capsuleBackGeo}
          material={materials.capsule}
          castShadow
          receiveShadow
          frustumCulled={false}
          onClick={handleClick('renal_capsule')}
          onPointerOver={handleOver('renal_capsule')}
          onPointerOut={handleOut}
        />
        <group ref={frontLidRef}>
          <mesh
            geometry={geoms.capsuleFrontGeo}
            material={materials.capsuleFront}
            castShadow
            receiveShadow
            frustumCulled={false}
            onClick={handleClick('renal_capsule')}
            onPointerOver={handleOver('renal_capsule')}
            onPointerOut={handleOut}
          />
        </group>
      </group>

      {/* 2. Pale Outer Renal Cortex + Sinus Floor */}
      <group ref={cortexRef}>
        <mesh
          geometry={geoms.cortexBackGeo}
          material={materials.cortex}
          castShadow
          receiveShadow
          frustumCulled={false}
          onClick={handleClick('renal_cortex')}
          onPointerOver={handleOver('renal_cortex')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.cortexCutGeo}
          material={materials.cortex}
          receiveShadow
          frustumCulled={false}
          onClick={handleClick('renal_cortex')}
          onPointerOver={handleOver('renal_cortex')}
          onPointerOut={handleOut}
        />
      </group>

      {/* 3. Striped Fan-Shaped Renal Pyramids (Medulla) */}
      <group ref={pyramidsRef}>
        {PYRAMID_SPECS.map((sp, idx) => (
          <mesh
            key={idx}
            geometry={geoms.pyramidGeos[idx]}
            material={materials.pyramid}
            position={sp.pos}
            rotation={[0, 0, sp.rotZ]}
            castShadow
            receiveShadow
            frustumCulled={false}
            onClick={handleClick('renal_pyramids')}
            onPointerOver={handleOver('renal_pyramids')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* 4. Renal Pelvis & Calyx Cups */}
      <group ref={pelvisRef}>
        <mesh
          geometry={geoms.pelvisMainGeo}
          material={materials.pelvis}
          castShadow
          receiveShadow
          frustumCulled={false}
          onClick={handleClick('renal_pelvis')}
          onPointerOver={handleOver('renal_pelvis')}
          onPointerOut={handleOut}
        />
        {geoms.calyxBranches.map((cb, idx) => (
          <group key={idx}>
            <mesh
              geometry={cb.geo}
              material={materials.pelvis}
              castShadow
              receiveShadow
              frustumCulled={false}
              onClick={handleClick('renal_pelvis')}
              onPointerOver={handleOver('renal_pelvis')}
              onPointerOut={handleOut}
            />
            <mesh
              geometry={geoms.calyxOpeningGeo}
              material={materials.pelvisInner}
              position={cb.cupPos}
              frustumCulled={false}
              onClick={handleClick('renal_pelvis')}
              onPointerOver={handleOver('renal_pelvis')}
              onPointerOut={handleOut}
            />
          </group>
        ))}
      </group>

      {/* 5. Blue Renal Vein */}
      <group ref={veinRef}>
        {geoms.veinGeos.map((g, idx) => (
          <mesh
            key={idx}
            geometry={g}
            material={materials.vein}
            castShadow
            receiveShadow
            frustumCulled={false}
            onClick={handleClick('renal_vein')}
            onPointerOver={handleOver('renal_vein')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* 6. Red Renal Artery */}
      <group ref={arteryRef}>
        {geoms.arteryGeos.map((g, idx) => (
          <mesh
            key={idx}
            geometry={g}
            material={materials.artery}
            castShadow
            receiveShadow
            frustumCulled={false}
            onClick={handleClick('renal_artery')}
            onPointerOver={handleOver('renal_artery')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* 7. Descending Ureter */}
      <group ref={ureterRef}>
        <mesh
          geometry={geoms.ureterGeo}
          material={materials.ureter}
          castShadow
          receiveShadow
          frustumCulled={false}
          onClick={handleClick('ureter')}
          onPointerOver={handleOver('ureter')}
          onPointerOut={handleOut}
        />
      </group>

      {/* Live Flow Instanced Particles */}
      <instancedMesh
        ref={arterialBloodRef}
        args={[geoms.particleGeo, materials.redBead, BLOOD_PARTICLES]}
        frustumCulled={false}
        visible={false}
      />
      <instancedMesh
        ref={venousBloodRef}
        args={[geoms.particleGeo, materials.blueBead, BLOOD_PARTICLES]}
        frustumCulled={false}
        visible={false}
      />
      <instancedMesh
        ref={urineInstRef}
        args={[geoms.particleGeo, materials.urineBead, URINE_PARTICLES]}
        frustumCulled={false}
        visible={false}
      />

      {/* Interactive Labels / Pins */}
      {sectionParts.map((part) => {
        const isZoomedHere = zoomedPart === part.id;
        const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== part.id);
        const isHovered = hoveredPart === part.id;
        const isSelected = selectedPart === part.id;

        if (isOtherZoomed) return null;
        if (!showAllLabels && !isZoomedHere && !isHovered && !isSelected) return null;

        let [px, py, pz] = part.pinAnchor;
        if (part.id === 'renal_capsule') {
          px -= explodeAmount * 0.28;
          pz -= explodeAmount * 0.45;
        } else if (part.id === 'renal_cortex') {
          px -= explodeAmount * 0.12;
          pz -= explodeAmount * 0.15;
        } else if (part.id === 'renal_pyramids') {
          px -= explodeAmount * 0.08;
          pz += explodeAmount * 0.26;
        } else if (part.id === 'renal_pelvis') {
          px += explodeAmount * 0.22;
          pz += explodeAmount * 0.42;
        } else if (part.id === 'renal_vein') {
          px += explodeAmount * 0.52;
          py += explodeAmount * 0.14;
          pz += explodeAmount * 0.52;
        } else if (part.id === 'renal_artery') {
          px += explodeAmount * 0.52;
          py -= explodeAmount * 0.1;
          pz += explodeAmount * 0.34;
        } else if (part.id === 'ureter') {
          px += explodeAmount * 0.34;
          py -= explodeAmount * 0.28;
          pz += explodeAmount * 0.34;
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
                {isZoomedHere ? 'Click again to zoom out' : 'Click part to zoom in'}
              </div>
            </button>
          </Html>
        );
      })}
    </group>
  );
};

export default KidneySectionModel;
