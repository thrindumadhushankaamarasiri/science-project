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

export interface NephronWedgeModelProps {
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

export function getNephronWedgeFocusCenter(partId: string, explodeAmount: number): THREE.Vector3 {
  switch (partId) {
    case 'cortex_zone':
      return new THREE.Vector3(0.0, 0.72 + explodeAmount * 0.24, 0.04);
    case 'medulla_zone':
      return new THREE.Vector3(0.0, -0.08, -explodeAmount * 0.12);
    case 'nephron_corpuscle':
      return new THREE.Vector3(0.28, 0.72, 0.14 + explodeAmount * 0.42);
    case 'nephron_tubule':
      return new THREE.Vector3(0.45, 0.2, 0.14 + explodeAmount * 0.42);
    case 'collecting_duct':
      return new THREE.Vector3(-0.34, -0.45 - explodeAmount * 0.14, 0.12 + explodeAmount * 0.3);
    case 'nephron_vessels':
      return new THREE.Vector3(0.0, 0.42, 0.14 + explodeAmount * 0.24);
    default:
      return new THREE.Vector3(0.0, 0.05, 0);
  }
}

/** Curved upper wedge for the Renal Cortex (y from 0.38 to 1.08) */
function createCortexWedgeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.76, 0.38);
  shape.lineTo(-1.02, 0.96);
  shape.quadraticCurveTo(0, 1.24, 1.02, 0.96);
  shape.lineTo(0.76, 0.38);
  shape.quadraticCurveTo(0, 0.43, -0.76, 0.38);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 36,
  });
  geo.translate(0, 0, -0.22);
  ensureGeometryUVs(geo);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/** Tapering lower pyramid wedge for the Renal Medulla (y from -0.68 to 0.38) */
function createMedullaWedgeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.75, 0.38);
  shape.quadraticCurveTo(0, 0.43, 0.75, 0.38);
  shape.lineTo(0.32, -0.58);
  shape.quadraticCurveTo(0, -0.76, -0.32, -0.58);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 32,
  });
  geo.translate(0, 0, -0.21);
  ensureGeometryUVs(geo);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/** U-shaped Minor Calyx / Pelvis cup cradling the pyramid papilla at the bottom (matching Fig. 6.14) */
function createCalyxCupGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Outer scalloped cup contour
  shape.moveTo(-0.46, -0.26);
  shape.quadraticCurveTo(-0.42, -0.56, -0.38, -0.82);
  shape.quadraticCurveTo(-0.24, -1.16, 0.0, -1.16);
  shape.quadraticCurveTo(0.24, -1.16, 0.38, -0.82);
  shape.quadraticCurveTo(0.42, -0.56, 0.46, -0.26);
  // Inner concave cavity hugging the pyramid tip
  shape.quadraticCurveTo(0.34, -0.32, 0.31, -0.56);
  shape.quadraticCurveTo(0.24, -0.86, 0.0, -0.88);
  shape.quadraticCurveTo(-0.24, -0.86, -0.31, -0.56);
  shape.quadraticCurveTo(-0.34, -0.32, -0.46, -0.26);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 32,
  });
  geo.translate(0, 0, -0.22);
  ensureGeometryUVs(geo);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/** Half-open or full Bowman's capsule cup so the coiled red glomerulus is clearly visible inside */
function createBowmanCupGeometry(isCutaway: boolean): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    0.095,
    24,
    18,
    isCutaway ? Math.PI * 0.92 : 0,
    isCutaway ? Math.PI * 1.16 : Math.PI * 2,
    0,
    Math.PI
  );
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

const BLOOD_COUNT = 14;
const FILTRATE_COUNT = 22;

export const NephronWedgeModel: React.FC<NephronWedgeModelProps> = ({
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
  const cortexRef = useRef<THREE.Group>(null);
  const medullaRef = useRef<THREE.Group>(null);
  const corpuscleRef = useRef<THREE.Group>(null);
  const tubuleRef = useRef<THREE.Group>(null);
  const collectingRef = useRef<THREE.Group>(null);
  const vesselsRef = useRef<THREE.Group>(null);
  const frontCoverRef = useRef<THREE.Mesh>(null);

  const bloodInstRef = useRef<THREE.InstancedMesh>(null);
  const filtrateInstRef = useRef<THREE.InstancedMesh>(null);

  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const flowRef = useRef(0);

  const sectionParts = useMemo(() => getKidneyPartsBySection('nephron_wedge'), []);

  const geoms = useMemo(() => {
    const mkTube = (pts: [number, number, number][], r: number, segs = 36) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      const geo = new THREE.TubeGeometry(curve, segs, r, 12, false);
      ensureGeometryUVs(geo);
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      return { curve, geo };
    };

    const cortexGeo = createCortexWedgeGeometry();
    const medullaGeo = createMedullaWedgeGeometry();
    const calyxCupGeo = createCalyxCupGeometry();

    // Translucent front tissue cover when Cutaway is closed
    const frontCoverGeo = new THREE.BoxGeometry(1.7, 1.72, 0.04);

    // Bowman's capsules (left & right nephrons)
    const bowmanCutGeo = createBowmanCupGeometry(true);
    const bowmanFullGeo = createBowmanCupGeometry(false);

    // Coiled glomerulus capillary knots inside each Bowman's capsule
    const glomLeft = mkTube(
      [
        [-0.22, 0.72, 0.09],
        [-0.28, 0.76, 0.11],
        [-0.31, 0.71, 0.1],
        [-0.27, 0.67, 0.12],
        [-0.24, 0.72, 0.09],
      ],
      0.018,
      24
    );
    const glomRight = mkTube(
      [
        [0.24, 0.74, 0.09],
        [0.3, 0.78, 0.11],
        [0.33, 0.73, 0.1],
        [0.29, 0.69, 0.12],
        [0.26, 0.74, 0.09],
      ],
      0.018,
      24
    );

    // Left Nephron Tubule: Bowman -> PCT -> Loop of Henle (medulla) -> DCT -> Left Collecting Duct
    const leftTubule = mkTube(
      [
        [-0.36, 0.72, 0.085],
        [-0.48, 0.84, 0.095],
        [-0.6, 0.72, 0.09],
        [-0.48, 0.6, 0.095],
        [-0.58, 0.48, 0.09],
        // Descending limb into Medulla
        [-0.52, 0.25, 0.08],
        [-0.44, -0.08, 0.08],
        [-0.38, -0.32, 0.08],
        // U-turn of Loop of Henle
        [-0.32, -0.36, 0.08],
        [-0.27, -0.28, 0.08],
        // Ascending limb back to Cortex
        [-0.32, 0.08, 0.085],
        [-0.38, 0.44, 0.09],
        // Distal Convoluted Tubule joining Collecting Duct
        [-0.45, 0.68, 0.095],
        [-0.56, 0.82, 0.09],
        [-0.65, 0.72, 0.085],
      ],
      0.023,
      96
    );

    // Right Nephron Tubule: Bowman -> PCT -> Loop of Henle (deep into medulla) -> DCT -> Right Collecting Duct
    const rightTubule = mkTube(
      [
        [0.38, 0.74, 0.085],
        [0.5, 0.86, 0.095],
        [0.62, 0.74, 0.09],
        [0.5, 0.62, 0.095],
        [0.6, 0.5, 0.09],
        // Descending limb into Medulla
        [0.54, 0.24, 0.08],
        [0.45, -0.1, 0.08],
        [0.39, -0.34, 0.08],
        // U-turn of Loop of Henle
        [0.33, -0.38, 0.08],
        [0.28, -0.3, 0.08],
        // Ascending limb back to Cortex
        [0.34, 0.08, 0.085],
        [0.42, 0.46, 0.09],
        // Distal Convoluted Tubule joining Collecting Duct
        [0.49, 0.7, 0.095],
        [0.59, 0.84, 0.09],
        [0.66, 0.74, 0.085],
      ],
      0.023,
      96
    );

    // Collecting Ducts (Left & Right) descending straight through Cortex & Medulla to open at the papilla into the Calyx Cup
    const leftCollecting = mkTube(
      [
        [-0.68, 0.88, 0.085],
        [-0.65, 0.65, 0.085],
        [-0.58, 0.35, 0.082],
        [-0.44, -0.05, 0.08],
        [-0.31, -0.44, 0.075],
        [-0.22, -0.68, 0.068],
      ],
      0.032,
      44
    );
    const rightCollecting = mkTube(
      [
        [0.7, 0.88, 0.085],
        [0.66, 0.65, 0.085],
        [0.58, 0.35, 0.082],
        [0.44, -0.05, 0.08],
        [0.31, -0.44, 0.075],
        [0.22, -0.68, 0.068],
      ],
      0.032,
      44
    );
    // Tributary side stubs on collecting ducts (showing multiple nephrons joining)
    const stubGeos = [
      mkTube([[-0.74, 0.56, 0.085], [-0.63, 0.52, 0.085]], 0.018, 10).geo,
      mkTube([[0.76, 0.56, 0.085], [0.63, 0.52, 0.085]], 0.018, 10).geo,
    ];

    // Medullary vertical striation lines for subtle anatomical depth
    const medStriations = [-0.46, -0.22, 0.0, 0.22, 0.46].map((tx) =>
      mkTube(
        [
          [tx, 0.34, 0.042],
          [tx * 0.42, -0.58, 0.038],
        ],
        0.008,
        12
      ).geo
    );

    // Blood Vessels: Central Cortical Radial Artery (Red) + Arcuate Artery (Cortex-Medulla border) + Afferent Arterioles
    const centralArtery = mkTube(
      [
        [0.02, -0.52, 0.068],
        [0.02, 0.05, 0.078],
        [0.02, 0.39, 0.084],
        [0.02, 0.96, 0.084],
      ],
      0.026,
      28
    );
    const arcuateArtery = mkTube(
      [
        [-0.75, 0.37, 0.082],
        [-0.36, 0.41, 0.086],
        [0.02, 0.4, 0.088],
        [0.36, 0.41, 0.086],
        [0.75, 0.37, 0.082],
      ],
      0.022,
      36
    );
    const afferentLeft = mkTube(
      [
        [0.02, 0.7, 0.084],
        [-0.12, 0.71, 0.088],
        [-0.23, 0.72, 0.09],
      ],
      0.017,
      14
    );
    const afferentRight = mkTube(
      [
        [0.02, 0.72, 0.084],
        [0.14, 0.73, 0.088],
        [0.25, 0.74, 0.09],
      ],
      0.017,
      14
    );

    // Central Cortical Radial Vein (Blue) + Arcuate Vein + Peritubular Venous Drainage
    const centralVein = mkTube(
      [
        [-0.04, -0.52, 0.064],
        [-0.04, 0.05, 0.072],
        [-0.04, 0.37, 0.078],
        [-0.04, 0.94, 0.078],
      ],
      0.026,
      28
    );
    const arcuateVein = mkTube(
      [
        [-0.75, 0.34, 0.078],
        [-0.36, 0.38, 0.08],
        [-0.04, 0.37, 0.082],
        [0.36, 0.38, 0.08],
        [0.75, 0.34, 0.078],
      ],
      0.022,
      36
    );
    const efferentVeinLeft = mkTube(
      [
        [-0.28, 0.66, 0.09],
        [-0.18, 0.56, 0.086],
        [-0.04, 0.52, 0.08],
      ],
      0.014,
      14
    );
    const efferentVeinRight = mkTube(
      [
        [0.3, 0.68, 0.09],
        [0.18, 0.58, 0.086],
        [-0.04, 0.54, 0.08],
      ],
      0.014,
      14
    );

    // Continuous Animation Curves
    const bloodFlowPaths = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.02, -0.5, 0.075),
        new THREE.Vector3(0.02, 0.4, 0.092),
        new THREE.Vector3(0.02, 0.7, 0.094),
        new THREE.Vector3(-0.26, 0.72, 0.115),
        new THREE.Vector3(-0.18, 0.56, 0.095),
        new THREE.Vector3(-0.04, 0.46, 0.088),
        new THREE.Vector3(-0.04, -0.45, 0.08),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.02, -0.5, 0.075),
        new THREE.Vector3(0.02, 0.4, 0.092),
        new THREE.Vector3(0.02, 0.72, 0.094),
        new THREE.Vector3(0.28, 0.74, 0.115),
        new THREE.Vector3(0.18, 0.58, 0.095),
        new THREE.Vector3(-0.04, 0.48, 0.088),
        new THREE.Vector3(-0.04, -0.45, 0.08),
      ]),
    ];

    const filtrateFlowPaths = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.29, 0.72, 0.11),
        new THREE.Vector3(-0.48, 0.84, 0.105),
        new THREE.Vector3(-0.6, 0.72, 0.105),
        new THREE.Vector3(-0.52, 0.25, 0.095),
        new THREE.Vector3(-0.38, -0.32, 0.095),
        new THREE.Vector3(-0.32, -0.36, 0.095),
        new THREE.Vector3(-0.32, 0.08, 0.095),
        new THREE.Vector3(-0.45, 0.68, 0.105),
        new THREE.Vector3(-0.65, 0.72, 0.1),
        new THREE.Vector3(-0.58, 0.35, 0.095),
        new THREE.Vector3(-0.31, -0.44, 0.088),
        new THREE.Vector3(-0.2, -0.78, 0.08),
        new THREE.Vector3(-0.08, -0.96, 0.075),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.31, 0.74, 0.11),
        new THREE.Vector3(0.5, 0.86, 0.105),
        new THREE.Vector3(0.62, 0.74, 0.105),
        new THREE.Vector3(0.54, 0.24, 0.095),
        new THREE.Vector3(0.39, -0.34, 0.095),
        new THREE.Vector3(0.33, -0.38, 0.095),
        new THREE.Vector3(0.34, 0.08, 0.095),
        new THREE.Vector3(0.49, 0.7, 0.105),
        new THREE.Vector3(0.66, 0.74, 0.1),
        new THREE.Vector3(0.58, 0.35, 0.095),
        new THREE.Vector3(0.31, -0.44, 0.088),
        new THREE.Vector3(0.2, -0.78, 0.08),
        new THREE.Vector3(0.08, -0.96, 0.075),
      ]),
    ];

    const particleGeo = new THREE.SphereGeometry(0.025, 12, 12);

    return {
      cortexGeo,
      medullaGeo,
      calyxCupGeo,
      frontCoverGeo,
      bowmanCutGeo,
      bowmanFullGeo,
      glomLeftGeo: glomLeft.geo,
      glomRightGeo: glomRight.geo,
      leftTubuleGeo: leftTubule.geo,
      rightTubuleGeo: rightTubule.geo,
      leftCollectingGeo: leftCollecting.geo,
      rightCollectingGeo: rightCollecting.geo,
      stubGeos,
      medStriations,
      arteryGeos: [centralArtery.geo, arcuateArtery.geo, afferentLeft.geo, afferentRight.geo],
      veinGeos: [centralVein.geo, arcuateVein.geo, efferentVeinLeft.geo, efferentVeinRight.geo],
      bloodFlowPaths,
      filtrateFlowPaths,
      particleGeo,
    };
  }, []);

  const materials = useMemo(() => {
    const cortex = createRealisticOrganMaterial('kidney_cortex', '#eeb6a9');
    const medulla = createRealisticOrganMaterial('kidney_pyramid', '#9c4c47');
    const striations = createRealisticOrganMaterial('kidney_capsule', '#7c2d27');
    const calyxCup = createRealisticOrganMaterial('kidney_pelvis', '#e5d4c5');
    const bowman = createRealisticOrganMaterial('kidney_nephron_tubule', '#f3dcb0');
    const glom = createRealisticOrganMaterial('renal_arteries', '#dc2626');
    const tubule = createRealisticOrganMaterial('kidney_nephron_tubule', '#f1d39a');
    const collecting = createRealisticOrganMaterial('kidney_collecting_duct', '#ebd2a4');
    const artery = createRealisticOrganMaterial('renal_arteries', '#d11f26');
    const vein = createRealisticOrganMaterial('renal_veins', '#2447b8');

    const frontCover = new THREE.MeshPhysicalMaterial({
      color: '#e6a598',
      roughness: 0.4,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });

    const bloodBead = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#dc2626',
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });

    const filtrateBead = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#f59e0b',
      emissiveIntensity: 0.38,
      roughness: 0.22,
    });

    return {
      cortex,
      medulla,
      striations,
      calyxCup,
      bowman,
      glom,
      tubule,
      collecting,
      artery,
      vein,
      frontCover,
      bloodBead,
      filtrateBead,
    };
  }, []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const dummyObj = useMemo(() => new THREE.Object3D(), []);
  const colorWatery = useMemo(() => new THREE.Color('#fef9c3'), []);
  const colorConcentrated = useMemo(() => new THREE.Color('#f59e0b'), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const smooth = Math.min(1, delta * 7.2);

    // Explode layers cleanly so nephrons & vessels separate out from cortex/medulla blocks
    if (cortexRef.current) {
      cortexRef.current.position.y = THREE.MathUtils.lerp(cortexRef.current.position.y, explodeAmount * 0.24, smooth);
      cortexRef.current.position.z = THREE.MathUtils.lerp(cortexRef.current.position.z, -explodeAmount * 0.14, smooth);
    }
    if (medullaRef.current) {
      medullaRef.current.position.z = THREE.MathUtils.lerp(medullaRef.current.position.z, -explodeAmount * 0.12, smooth);
    }
    if (corpuscleRef.current) {
      corpuscleRef.current.position.z = THREE.MathUtils.lerp(corpuscleRef.current.position.z, explodeAmount * 0.42, smooth);
    }
    if (tubuleRef.current) {
      tubuleRef.current.position.z = THREE.MathUtils.lerp(tubuleRef.current.position.z, explodeAmount * 0.42, smooth);
    }
    if (collectingRef.current) {
      collectingRef.current.position.y = THREE.MathUtils.lerp(collectingRef.current.position.y, -explodeAmount * 0.14, smooth);
      collectingRef.current.position.z = THREE.MathUtils.lerp(collectingRef.current.position.z, explodeAmount * 0.3, smooth);
    }
    if (vesselsRef.current) {
      vesselsRef.current.position.z = THREE.MathUtils.lerp(vesselsRef.current.position.z, explodeAmount * 0.24, smooth);
    }

    if (frontCoverRef.current) {
      const targetCovOp = cutaway ? 0.0 : 0.42;
      materials.frontCover.opacity = THREE.MathUtils.lerp(materials.frontCover.opacity, targetCovOp, smooth);
      frontCoverRef.current.visible = materials.frontCover.opacity > 0.03;
    }

    // Focus/X-Ray opacity & hover glow
    const focusTarget = zoomedPart ?? selectedPart;
    const applyState = (mat: THREE.MeshPhysicalMaterial, partId: string) => {
      const isFocused = focusTarget === partId;
      const isHov = hoveredPart === partId;
      let targetOp = 1.0;

      if (xrayMode) {
        targetOp =
          isFocused || isHov
            ? 1.0
            : partId === 'nephron_corpuscle' || partId === 'nephron_tubule' || partId === 'nephron_vessels'
              ? 0.92
              : 0.18;
      } else if (zoomedPart && !isFocused) {
        targetOp = 0.22;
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

    applyState(materials.cortex, 'cortex_zone');
    applyState(materials.medulla, 'medulla_zone');
    applyState(materials.striations, 'medulla_zone');
    applyState(materials.bowman, 'nephron_corpuscle');
    applyState(materials.glom, 'nephron_corpuscle');
    applyState(materials.tubule, 'nephron_tubule');
    applyState(materials.collecting, 'collecting_duct');
    applyState(materials.calyxCup, 'collecting_duct');
    applyState(materials.artery, 'nephron_vessels');
    applyState(materials.vein, 'nephron_vessels');

    // Live Filtration & Urine Formation Simulation
    if (simMode !== 'explore' && playing) {
      flowRef.current = (flowRef.current + delta * 0.36 * speed) % 10;
    }
    const phase = flowRef.current;

    const showBlood = simMode === 'both' || simMode === 'blood_only';
    const showUrine = simMode === 'both' || simMode === 'urine_only';

    if (bloodInstRef.current) {
      bloodInstRef.current.visible = showBlood;
      if (showBlood) {
        for (let i = 0; i < BLOOD_COUNT; i++) {
          const curve = geoms.bloodFlowPaths[i % geoms.bloodFlowPaths.length];
          const u = (phase * 1.1 + i / BLOOD_COUNT) % 1;
          dummyObj.position.copy(curve.getPointAt(u));
          dummyObj.scale.setScalar(Math.sin(u * Math.PI) * 0.9 + 0.25);
          dummyObj.updateMatrix();
          bloodInstRef.current.setMatrixAt(i, dummyObj.matrix);
        }
        bloodInstRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (filtrateInstRef.current) {
      filtrateInstRef.current.visible = showUrine;
      if (showUrine) {
        for (let i = 0; i < FILTRATE_COUNT; i++) {
          const curve = geoms.filtrateFlowPaths[i % geoms.filtrateFlowPaths.length];
          const u = (phase * 0.65 + i / FILTRATE_COUNT) % 1;
          dummyObj.position.copy(curve.getPointAt(u));
          dummyObj.scale.setScalar(0.65 + 0.35 * Math.sin(u * Math.PI));
          dummyObj.updateMatrix();
          filtrateInstRef.current.setMatrixAt(i, dummyObj.matrix);

          // Filtrate transitions from watery pale yellow in Bowman's capsule to concentrated golden urine in collecting duct!
          tmpColor.lerpColors(colorWatery, colorConcentrated, Math.min(1, u * 1.15));
          filtrateInstRef.current.setColorAt(i, tmpColor);
        }
        filtrateInstRef.current.instanceMatrix.needsUpdate = true;
        if (filtrateInstRef.current.instanceColor) {
          filtrateInstRef.current.instanceColor.needsUpdate = true;
        }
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

  const bowmanGeo = cutaway ? geoms.bowmanCutGeo : geoms.bowmanFullGeo;

  return (
    <group name="nephron_wedge_fig6_14">
      {/* 1. Outer Renal Cortex Wedge */}
      <group ref={cortexRef}>
        <mesh
          geometry={geoms.cortexGeo}
          material={materials.cortex}
          castShadow
          receiveShadow
          frustumCulled={false}
          onClick={handleClick('cortex_zone')}
          onPointerOver={handleOver('cortex_zone')}
          onPointerOut={handleOut}
        />
      </group>

      {/* 2. Inner Renal Medulla / Pyramid Wedge */}
      <group ref={medullaRef}>
        <mesh
          geometry={geoms.medullaGeo}
          material={materials.medulla}
          castShadow
          receiveShadow
          frustumCulled={false}
          onClick={handleClick('medulla_zone')}
          onPointerOver={handleOver('medulla_zone')}
          onPointerOut={handleOut}
        />
        {geoms.medStriations.map((g, idx) => (
          <mesh
            key={idx}
            geometry={g}
            material={materials.striations}
            frustumCulled={false}
            onClick={handleClick('medulla_zone')}
            onPointerOver={handleOver('medulla_zone')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* Optional Translucent Front Slice Cover (when Cutaway is toggled closed) */}
      <mesh
        ref={frontCoverRef}
        geometry={geoms.frontCoverGeo}
        material={materials.frontCover}
        position={[0, 0.22, 0.16]}
        visible={false}
        frustumCulled={false}
      />

      {/* 3. Renal Blood Vessels (Arcuate & Interlobar Arteries/Veins) */}
      <group ref={vesselsRef}>
        {geoms.arteryGeos.map((g, idx) => (
          <mesh
            key={`a-${idx}`}
            geometry={g}
            material={materials.artery}
            castShadow
            frustumCulled={false}
            onClick={handleClick('nephron_vessels')}
            onPointerOver={handleOver('nephron_vessels')}
            onPointerOut={handleOut}
          />
        ))}
        {geoms.veinGeos.map((g, idx) => (
          <mesh
            key={`v-${idx}`}
            geometry={g}
            material={materials.vein}
            castShadow
            frustumCulled={false}
            onClick={handleClick('nephron_vessels')}
            onPointerOver={handleOver('nephron_vessels')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* 4. Bowman's Capsules & Glomeruli (Left & Right Nephrons) */}
      <group ref={corpuscleRef}>
        <mesh
          geometry={bowmanGeo}
          material={materials.bowman}
          position={[-0.27, 0.72, 0.085]}
          castShadow
          frustumCulled={false}
          onClick={handleClick('nephron_corpuscle')}
          onPointerOver={handleOver('nephron_corpuscle')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.glomLeftGeo}
          material={materials.glom}
          frustumCulled={false}
          onClick={handleClick('nephron_corpuscle')}
          onPointerOver={handleOver('nephron_corpuscle')}
          onPointerOut={handleOut}
        />

        <mesh
          geometry={bowmanGeo}
          material={materials.bowman}
          position={[0.29, 0.74, 0.085]}
          castShadow
          frustumCulled={false}
          onClick={handleClick('nephron_corpuscle')}
          onPointerOver={handleOver('nephron_corpuscle')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.glomRightGeo}
          material={materials.glom}
          frustumCulled={false}
          onClick={handleClick('nephron_corpuscle')}
          onPointerOver={handleOver('nephron_corpuscle')}
          onPointerOut={handleOut}
        />
      </group>

      {/* 5. Convoluted Tubules & Loops of Henle */}
      <group ref={tubuleRef}>
        <mesh
          geometry={geoms.leftTubuleGeo}
          material={materials.tubule}
          castShadow
          frustumCulled={false}
          onClick={handleClick('nephron_tubule')}
          onPointerOver={handleOver('nephron_tubule')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.rightTubuleGeo}
          material={materials.tubule}
          castShadow
          frustumCulled={false}
          onClick={handleClick('nephron_tubule')}
          onPointerOver={handleOver('nephron_tubule')}
          onPointerOut={handleOut}
        />
      </group>

      {/* 6. Collecting Ducts & Basal Calyx / Pelvis Cup */}
      <group ref={collectingRef}>
        <mesh
          geometry={geoms.calyxCupGeo}
          material={materials.calyxCup}
          castShadow
          receiveShadow
          frustumCulled={false}
          onClick={handleClick('collecting_duct')}
          onPointerOver={handleOver('collecting_duct')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.leftCollectingGeo}
          material={materials.collecting}
          castShadow
          frustumCulled={false}
          onClick={handleClick('collecting_duct')}
          onPointerOver={handleOver('collecting_duct')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.rightCollectingGeo}
          material={materials.collecting}
          castShadow
          frustumCulled={false}
          onClick={handleClick('collecting_duct')}
          onPointerOver={handleOver('collecting_duct')}
          onPointerOut={handleOut}
        />
        {geoms.stubGeos.map((g, idx) => (
          <mesh
            key={idx}
            geometry={g}
            material={materials.collecting}
            frustumCulled={false}
            onClick={handleClick('collecting_duct')}
            onPointerOver={handleOver('collecting_duct')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* Live Blood & Filtrate/Urine Particles */}
      <instancedMesh
        ref={bloodInstRef}
        args={[geoms.particleGeo, materials.bloodBead, BLOOD_COUNT]}
        frustumCulled={false}
        visible={false}
      />
      <instancedMesh
        ref={filtrateInstRef}
        args={[geoms.particleGeo, materials.filtrateBead, FILTRATE_COUNT]}
        frustumCulled={false}
        visible={false}
      />

      {/* Interactive Labels */}
      {sectionParts.map((part) => {
        const isZoomedHere = zoomedPart === part.id;
        const isOtherZoomed = Boolean(zoomedPart && zoomedPart !== part.id);
        const isHovered = hoveredPart === part.id;
        const isSelected = selectedPart === part.id;

        if (isOtherZoomed) return null;
        if (!showAllLabels && !isZoomedHere && !isHovered && !isSelected) return null;

        let [px, py, pz] = part.pinAnchor;
        if (part.id === 'cortex_zone') {
          py += explodeAmount * 0.24;
          pz -= explodeAmount * 0.14;
        } else if (part.id === 'medulla_zone') {
          pz -= explodeAmount * 0.12;
        } else if (part.id === 'nephron_corpuscle' || part.id === 'nephron_tubule') {
          pz += explodeAmount * 0.42;
        } else if (part.id === 'collecting_duct') {
          py -= explodeAmount * 0.14;
          pz += explodeAmount * 0.3;
        } else if (part.id === 'nephron_vessels') {
          pz += explodeAmount * 0.24;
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

export default NephronWedgeModel;
