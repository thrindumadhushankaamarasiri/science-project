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

export interface NephronDetailModelProps {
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

export function getNephronDetailFocusCenter(partId: string, explodeAmount: number): THREE.Vector3 {
  const capOffsetZ = explodeAmount * 0.42;
  const capOffsetX = -explodeAmount * 0.16;

  switch (partId) {
    case 'fig15_renal_artery':
      return new THREE.Vector3(-1.02 + capOffsetX, 0.14, capOffsetZ);
    case 'fig15_afferent':
      return new THREE.Vector3(-0.68 + capOffsetX, 0.78, 0.03 + capOffsetZ);
    case 'fig15_glomerulus':
      return new THREE.Vector3(-0.34, 0.68, 0.04 + capOffsetZ * 0.45);
    case 'fig15_bowman':
      return new THREE.Vector3(-0.34 - explodeAmount * 0.12, 0.67, 0.02 + explodeAmount * 0.14);
    case 'fig15_efferent':
      return new THREE.Vector3(-0.04 + capOffsetX, 0.92, 0.07 + capOffsetZ);
    case 'fig15_pct':
      return new THREE.Vector3(-0.22, 0.28, 0.03);
    case 'fig15_capillaries':
      return new THREE.Vector3(0.18 + capOffsetX, 0.08, 0.09 + capOffsetZ);
    case 'fig15_descending':
      return new THREE.Vector3(-0.04, -0.36, 0.0);
    case 'fig15_henle':
      return new THREE.Vector3(0.18, -0.94, 0.0);
    case 'fig15_ascending':
      return new THREE.Vector3(0.4, -0.18, 0.0);
    case 'fig15_dct':
      return new THREE.Vector3(0.38, 0.88, 0.02);
    case 'fig15_collecting':
      return new THREE.Vector3(0.9 + explodeAmount * 0.24, -0.04, 0.0);
    case 'fig15_renal_vein':
      return new THREE.Vector3(-1.02 + capOffsetX, -0.38, capOffsetZ);
    default:
      return new THREE.Vector3(-0.05, 0.02, 0);
  }
}

function createBowmanCutawayGeometry(isCutaway: boolean): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    0.225,
    36,
    24,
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

const BLOOD_COUNT = 24;
const FILTRATE_COUNT = 26;
const REABSORB_COUNT = 10;

export const NephronDetailModel: React.FC<NephronDetailModelProps> = ({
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
  const vascularGroupRef = useRef<THREE.Group>(null);
  const bowmanGroupRef = useRef<THREE.Group>(null);
  const collectingGroupRef = useRef<THREE.Group>(null);

  const bloodInstRef = useRef<THREE.InstancedMesh>(null);
  const filtrateInstRef = useRef<THREE.InstancedMesh>(null);
  const reabsorbInstRef = useRef<THREE.InstancedMesh>(null);

  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const flowRef = useRef(0);

  const sectionParts = useMemo(() => getKidneyPartsBySection('nephron_detail'), []);

  const geoms = useMemo(() => {
    const mkTube = (pts: [number, number, number][], r: number, segs = 36) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      const geo = new THREE.TubeGeometry(curve, segs, r, 14, false);
      ensureGeometryUVs(geo);
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      return { curve, geo };
    };

    // 1. Renal Artery Trunk (lower-left thick red vessel) + Afferent Arteriole (WIDER)
    const renalArteryGeo = mkTube(
      [
        [-1.24, 0.14, 0.0],
        [-0.96, 0.14, 0.0],
        [-0.78, 0.14, 0.0],
      ],
      0.072,
      18
    ).geo;
    const vesselEndCapGeo = new THREE.CircleGeometry(0.056, 20);
    vesselEndCapGeo.rotateY(-Math.PI * 0.5);

    const afferentGeo = mkTube(
      [
        [-0.78, 0.14, 0.0],
        [-0.78, 0.62, 0.02],
        [-0.72, 0.9, 0.03],
        [-0.5, 0.94, 0.04],
        [-0.38, 0.78, 0.04],
      ],
      0.038,
      34
    ).geo;

    // 2. Bowman's Capsule cutaway & full spheres + neck funnel
    const bowmanCutGeo = createBowmanCutawayGeometry(true);
    const bowmanFullGeo = createBowmanCutawayGeometry(false);
    const bowmanInnerGeo = new THREE.SphereGeometry(
      0.195,
      28,
      20,
      Math.PI * 0.94,
      Math.PI * 1.12,
      0,
      Math.PI
    );
    const bowmanNeckGeo = mkTube(
      [
        [-0.34, 0.46, 0.02],
        [-0.34, 0.4, 0.02],
      ],
      0.042,
      10
    ).geo;

    // 3. Coiled Glomerulus capillary tuft inside Bowman's capsule
    const glomLoop1 = mkTube(
      [
        [-0.38, 0.78, 0.04],
        [-0.44, 0.64, 0.06],
        [-0.32, 0.57, 0.08],
        [-0.24, 0.71, 0.05],
        [-0.36, 0.76, 0.08],
        [-0.4, 0.62, 0.02],
        [-0.27, 0.64, 0.06],
        [-0.27, 0.84, 0.05],
      ],
      0.025,
      48
    ).geo;
    const glomLoop2 = mkTube(
      [
        [-0.36, 0.76, 0.04],
        [-0.26, 0.73, 0.07],
        [-0.34, 0.62, 0.09],
        [-0.41, 0.69, 0.04],
        [-0.29, 0.82, 0.05],
      ],
      0.022,
      32
    ).geo;

    // 4. Efferent Arteriole (noticeably NARROWER than Afferent!)
    const efferentGeo = mkTube(
      [
        [-0.27, 0.84, 0.05],
        [-0.21, 0.98, 0.05],
        [0.0, 0.97, 0.07],
        [0.2, 0.82, 0.09],
        [0.28, 0.56, 0.09],
      ],
      0.021,
      32
    ).geo;

    // 5. Proximal Convoluted Tubule (PCT)
    const pctGeo = mkTube(
      [
        [-0.34, 0.41, 0.02],
        [-0.34, 0.31, 0.02],
        [-0.17, 0.3, 0.05],
        [-0.28, 0.16, 0.01],
        [-0.08, 0.18, 0.03],
        [-0.04, 0.06, 0.0],
      ],
      0.032,
      46
    ).geo;

    // 6. Descending Limb (upper thick -> thin lower arm)
    const descThickGeo = mkTube(
      [
        [-0.04, 0.06, 0.0],
        [-0.04, -0.22, 0.0],
      ],
      0.03,
      14
    ).geo;
    const descThinGeo = mkTube(
      [
        [-0.04, -0.2, 0.0],
        [-0.04, -0.82, 0.0],
      ],
      0.021,
      24
    ).geo;

    // 7. Loop of Henle (bottom U-turn)
    const henleGeo = mkTube(
      [
        [-0.04, -0.82, 0.0],
        [0.03, -0.97, 0.0],
        [0.18, -1.01, 0.0],
        [0.33, -0.97, 0.0],
        [0.4, -0.82, 0.0],
      ],
      0.021,
      28
    ).geo;

    // 8. Ascending Limb (thin lower -> thicker straight upper segment)
    const ascThinGeo = mkTube(
      [
        [0.4, -0.82, 0.0],
        [0.4, -0.2, 0.0],
      ],
      0.021,
      24
    ).geo;
    const ascThickGeo = mkTube(
      [
        [0.4, -0.22, 0.0],
        [0.4, 0.45, 0.0],
      ],
      0.033,
      26
    ).geo;

    // 9. Distal Convoluted Tubule (DCT)
    const dctGeo = mkTube(
      [
        [0.4, 0.45, 0.0],
        [0.23, 0.68, 0.03],
        [0.08, 0.85, 0.01],
        [0.3, 0.97, 0.02],
        [0.56, 0.94, 0.02],
        [0.68, 0.7, 0.0],
        [0.9, 0.56, 0.0],
      ],
      0.033,
      54
    ).geo;

    // 10. Collecting Duct (tall vertical trunk + flared bottom + 4 side tributary stubs)
    const collectingTopGeo = mkTube(
      [
        [0.9, 0.98, 0.0],
        [0.9, -0.3, 0.0],
      ],
      0.068,
      26
    ).geo;
    const collectingFlareGeo = new THREE.CylinderGeometry(0.068, 0.098, 0.82, 24, 1, false);
    ensureGeometryUVs(collectingFlareGeo);
    const collectingStubGeos = [
      mkTube([[0.9, 0.78, 0.0], [1.06, 0.86, 0.02]], 0.034, 10).geo,
      mkTube([[0.9, 0.24, 0.0], [1.05, 0.32, -0.02]], 0.034, 10).geo,
      mkTube([[0.9, -0.22, 0.0], [1.05, -0.14, 0.02]], 0.034, 10).geo,
      mkTube([[0.9, -0.62, 0.0], [1.05, -0.54, -0.02]], 0.034, 10).geo,
    ];

    // 11. Capillary Network (Peritubular plexus around PCT/DCT + Vasa Recta ladder around Loop of Henle)
    const capUpper1 = mkTube(
      [
        [0.28, 0.56, 0.09],
        [0.06, 0.68, 0.09],
        [-0.14, 0.46, 0.09],
        [-0.24, 0.26, 0.09],
        [-0.14, -0.06, 0.07],
      ],
      0.015,
      28
    ).geo;
    const capUpper2 = mkTube(
      [
        [0.28, 0.56, 0.09],
        [0.44, 0.74, 0.08],
        [0.58, 0.62, 0.07],
        [0.48, 0.36, 0.07],
      ],
      0.015,
      24
    ).geo;
    const vasaRight = mkTube(
      [
        [0.28, 0.56, 0.09],
        [0.48, 0.36, 0.07],
        [0.49, -0.25, 0.06],
        [0.48, -0.82, 0.05],
        [0.2, -1.07, 0.04],
        [-0.12, -0.84, 0.05],
      ],
      0.016,
      44
    ).geo;
    const vasaLeft = mkTube(
      [
        [-0.14, -0.06, 0.07],
        [-0.14, -0.46, 0.06],
        [-0.13, -0.86, 0.05],
      ],
      0.018,
      22
    ).geo;
    const vasaRungs = [-0.08, -0.32, -0.56, -0.78].map((ry) =>
      mkTube(
        [
          [-0.13, ry, 0.055],
          [0.18, ry - 0.05, 0.065],
          [0.48, ry, 0.055],
        ],
        0.012,
        14
      ).geo
    );
    const vasaCenterDrop = mkTube(
      [
        [0.18, 0.38, 0.08],
        [0.18, -0.35, 0.065],
        [0.18, -0.92, 0.055],
      ],
      0.013,
      24
    ).geo;

    // 12. Renal Vein collector & thick lower-left trunk
    const renalVeinCollectorGeo = mkTube(
      [
        [-0.13, -0.58, 0.05],
        [-0.4, -0.44, 0.03],
        [-0.78, -0.38, 0.0],
      ],
      0.026,
      20
    ).geo;
    const renalVeinCollector2Geo = mkTube(
      [
        [-0.14, -0.1, 0.06],
        [-0.36, -0.32, 0.03],
        [-0.78, -0.38, 0.0],
      ],
      0.022,
      18
    ).geo;
    const renalVeinTrunkGeo = mkTube(
      [
        [-0.78, -0.38, 0.0],
        [-1.02, -0.38, 0.0],
        [-1.24, -0.38, 0.0],
      ],
      0.072,
      18
    ).geo;

    // Animation Curves
    const bloodPaths = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.24, 0.14, 0.02),
        new THREE.Vector3(-0.78, 0.14, 0.02),
        new THREE.Vector3(-0.74, 0.88, 0.05),
        new THREE.Vector3(-0.38, 0.78, 0.06),
        new THREE.Vector3(-0.32, 0.59, 0.09),
        new THREE.Vector3(-0.27, 0.84, 0.06),
        new THREE.Vector3(0.0, 0.97, 0.08),
        new THREE.Vector3(0.28, 0.56, 0.1),
        new THREE.Vector3(0.49, -0.25, 0.07),
        new THREE.Vector3(0.48, -0.82, 0.06),
        new THREE.Vector3(0.2, -1.07, 0.05),
        new THREE.Vector3(-0.13, -0.82, 0.06),
        new THREE.Vector3(-0.4, -0.44, 0.04),
        new THREE.Vector3(-1.24, -0.38, 0.02),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.24, 0.14, 0.02),
        new THREE.Vector3(-0.78, 0.14, 0.02),
        new THREE.Vector3(-0.74, 0.88, 0.05),
        new THREE.Vector3(-0.36, 0.76, 0.06),
        new THREE.Vector3(-0.27, 0.73, 0.08),
        new THREE.Vector3(-0.27, 0.84, 0.06),
        new THREE.Vector3(0.0, 0.97, 0.08),
        new THREE.Vector3(0.28, 0.56, 0.1),
        new THREE.Vector3(-0.14, 0.46, 0.1),
        new THREE.Vector3(-0.14, -0.08, 0.08),
        new THREE.Vector3(-0.4, -0.36, 0.04),
        new THREE.Vector3(-1.24, -0.38, 0.02),
      ]),
    ];

    const filtrateCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.58, 0.06),
      new THREE.Vector3(-0.34, 0.36, 0.04),
      new THREE.Vector3(-0.17, 0.3, 0.06),
      new THREE.Vector3(-0.28, 0.16, 0.03),
      new THREE.Vector3(-0.08, 0.18, 0.04),
      new THREE.Vector3(-0.04, 0.02, 0.02),
      new THREE.Vector3(-0.04, -0.78, 0.02),
      new THREE.Vector3(0.18, -1.01, 0.02),
      new THREE.Vector3(0.4, -0.78, 0.02),
      new THREE.Vector3(0.4, 0.44, 0.02),
      new THREE.Vector3(0.08, 0.85, 0.03),
      new THREE.Vector3(0.56, 0.94, 0.03),
      new THREE.Vector3(0.9, 0.56, 0.02),
      new THREE.Vector3(0.9, -0.25, 0.02),
      new THREE.Vector3(0.9, -1.06, 0.02),
    ]);

    const reabsorbPaths = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.18, 0.28, 0.04),
        new THREE.Vector3(-0.22, 0.28, 0.09),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.04, -0.36, 0.01),
        new THREE.Vector3(-0.14, -0.36, 0.06),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.4, -0.1, 0.01),
        new THREE.Vector3(0.49, -0.1, 0.065),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.32, 0.94, 0.02),
        new THREE.Vector3(0.42, 0.74, 0.08),
      ]),
    ];

    const particleGeo = new THREE.SphereGeometry(0.026, 12, 12);

    return {
      renalArteryGeo,
      vesselEndCapGeo,
      afferentGeo,
      bowmanCutGeo,
      bowmanFullGeo,
      bowmanInnerGeo,
      bowmanNeckGeo,
      glomLoop1,
      glomLoop2,
      efferentGeo,
      pctGeo,
      descThickGeo,
      descThinGeo,
      henleGeo,
      ascThinGeo,
      ascThickGeo,
      dctGeo,
      collectingTopGeo,
      collectingFlareGeo,
      collectingStubGeos,
      capGeos: [capUpper1, capUpper2, vasaRight, vasaLeft, vasaCenterDrop, ...vasaRungs],
      renalVeinCollectorGeo,
      renalVeinCollector2Geo,
      renalVeinTrunkGeo,
      bloodPaths,
      filtrateCurve,
      reabsorbPaths,
      particleGeo,
    };
  }, []);

  const materials = useMemo(() => {
    const artery = createRealisticOrganMaterial('renal_arteries', '#dc2626');
    const afferent = createRealisticOrganMaterial('renal_arteries', '#e11d48');
    const glomerulus = createRealisticOrganMaterial('renal_arteries', '#b91c1c');
    const efferent = createRealisticOrganMaterial('renal_arteries', '#ef4444');
    const bowman = createRealisticOrganMaterial('kidney_bowman', '#9ec2de');
    const bowmanInner = createRealisticOrganMaterial('kidney_bowman', '#bdd8ee');
    const pct = createRealisticOrganMaterial('kidney_tubule_pink', '#eba08d');
    const descending = createRealisticOrganMaterial('kidney_tubule_pink', '#e58e7c');
    const henle = createRealisticOrganMaterial('kidney_tubule_pink', '#d97757');
    const ascending = createRealisticOrganMaterial('kidney_tubule_pink', '#ee9b86');
    const dct = createRealisticOrganMaterial('kidney_tubule_pink', '#efa892');
    const collecting = createRealisticOrganMaterial('kidney_tubule_pink', '#e7a994');
    const capillaries = createRealisticOrganMaterial('kidney_capillary_mid', '#9b4f85');
    const vein = createRealisticOrganMaterial('kidney_capillary_mid', '#925d8a');

    const lumenCap = new THREE.MeshStandardMaterial({
      color: '#4c1d24',
      roughness: 0.7,
    });

    const bloodBead = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#991b1b',
      emissiveIntensity: 0.3,
      roughness: 0.25,
    });
    const filtrateBead = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#d97706',
      emissiveIntensity: 0.35,
      roughness: 0.22,
    });
    const reabsorbBead = new THREE.MeshStandardMaterial({
      color: '#34d399',
      emissive: '#059669',
      emissiveIntensity: 0.65,
      roughness: 0.22,
    });

    return {
      artery,
      afferent,
      glomerulus,
      efferent,
      bowman,
      bowmanInner,
      pct,
      descending,
      henle,
      ascending,
      dct,
      collecting,
      capillaries,
      vein,
      lumenCap,
      bloodBead,
      filtrateBead,
      reabsorbBead,
    };
  }, []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const dummyObj = useMemo(() => new THREE.Object3D(), []);
  const colorArterial = useMemo(() => new THREE.Color('#ef4444'), []);
  const colorVenous = useMemo(() => new THREE.Color('#6366f1'), []);
  const colorWatery = useMemo(() => new THREE.Color('#bae6fd'), []);
  const colorGolden = useMemo(() => new THREE.Color('#f59e0b'), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const smooth = Math.min(1, delta * 7.2);

    // Explode Layers: lift vascular bed forward & slightly left so naked tubule + Loop of Henle shine!
    if (vascularGroupRef.current) {
      vascularGroupRef.current.position.x = THREE.MathUtils.lerp(
        vascularGroupRef.current.position.x,
        -explodeAmount * 0.16,
        smooth
      );
      vascularGroupRef.current.position.z = THREE.MathUtils.lerp(
        vascularGroupRef.current.position.z,
        explodeAmount * 0.42,
        smooth
      );
    }
    if (bowmanGroupRef.current) {
      bowmanGroupRef.current.position.x = THREE.MathUtils.lerp(
        bowmanGroupRef.current.position.x,
        -explodeAmount * 0.12,
        smooth
      );
      bowmanGroupRef.current.position.z = THREE.MathUtils.lerp(
        bowmanGroupRef.current.position.z,
        explodeAmount * 0.14,
        smooth
      );
    }
    if (collectingGroupRef.current) {
      collectingGroupRef.current.position.x = THREE.MathUtils.lerp(
        collectingGroupRef.current.position.x,
        explodeAmount * 0.24,
        smooth
      );
    }

    // Focus/X-Ray opacity & hover glow per clickable part
    const focusTarget = zoomedPart ?? selectedPart;
    const applyState = (mat: THREE.MeshPhysicalMaterial, partId: string, baseOp = 1.0) => {
      const isFocused = focusTarget === partId;
      const isHov = hoveredPart === partId;
      let targetOp = baseOp;

      if (xrayMode) {
        targetOp = isFocused || isHov ? 1.0 : partId === 'fig15_glomerulus' ? 0.95 : 0.16;
      } else if (zoomedPart && !isFocused) {
        // Keep Bowman's capsule subtle when inspecting Glomerulus inside it!
        targetOp = zoomedPart === 'fig15_glomerulus' && partId === 'fig15_bowman' ? 0.25 : 0.2;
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

    applyState(materials.artery, 'fig15_renal_artery');
    applyState(materials.afferent, 'fig15_afferent');
    applyState(materials.glomerulus, 'fig15_glomerulus');
    applyState(materials.bowman, 'fig15_bowman', cutaway ? 0.92 : 0.52);
    applyState(materials.bowmanInner, 'fig15_bowman', 0.85);
    applyState(materials.efferent, 'fig15_efferent');
    applyState(materials.pct, 'fig15_pct');
    applyState(materials.capillaries, 'fig15_capillaries');
    applyState(materials.descending, 'fig15_descending');
    applyState(materials.henle, 'fig15_henle');
    applyState(materials.ascending, 'fig15_ascending');
    applyState(materials.dct, 'fig15_dct');
    applyState(materials.collecting, 'fig15_collecting');
    applyState(materials.vein, 'fig15_renal_vein');

    // Live Ultrafiltration, Reabsorption & Urine Flow Particles
    if (simMode !== 'explore' && playing) {
      flowRef.current = (flowRef.current + delta * 0.28 * speed) % 10;
    }
    const phase = flowRef.current;

    const showBlood = simMode === 'both' || simMode === 'blood_only';
    const showUrine = simMode === 'both' || simMode === 'urine_only';

    if (bloodInstRef.current) {
      bloodInstRef.current.visible = showBlood;
      if (showBlood) {
        for (let i = 0; i < BLOOD_COUNT; i++) {
          const curve = geoms.bloodPaths[i % geoms.bloodPaths.length];
          const u = (phase * 0.95 + i / BLOOD_COUNT) % 1;
          dummyObj.position.copy(curve.getPointAt(u));
          dummyObj.scale.setScalar(0.68 + 0.3 * Math.sin(u * Math.PI));
          dummyObj.updateMatrix();
          bloodInstRef.current.setMatrixAt(i, dummyObj.matrix);

          tmpColor.lerpColors(colorArterial, colorVenous, Math.max(0, Math.min(1, (u - 0.35) / 0.55)));
          bloodInstRef.current.setColorAt(i, tmpColor);
        }
        bloodInstRef.current.instanceMatrix.needsUpdate = true;
        if (bloodInstRef.current.instanceColor) bloodInstRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (filtrateInstRef.current) {
      filtrateInstRef.current.visible = showUrine;
      if (showUrine) {
        for (let i = 0; i < FILTRATE_COUNT; i++) {
          const u = (phase * 0.65 + i / FILTRATE_COUNT) % 1;
          dummyObj.position.copy(geoms.filtrateCurve.getPointAt(u));
          dummyObj.scale.setScalar(0.72 + 0.28 * Math.sin(u * Math.PI));
          dummyObj.updateMatrix();
          filtrateInstRef.current.setMatrixAt(i, dummyObj.matrix);

          tmpColor.lerpColors(colorWatery, colorGolden, Math.min(1, u * 1.25));
          filtrateInstRef.current.setColorAt(i, tmpColor);
        }
        filtrateInstRef.current.instanceMatrix.needsUpdate = true;
        if (filtrateInstRef.current.instanceColor) filtrateInstRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (reabsorbInstRef.current) {
      reabsorbInstRef.current.visible = simMode === 'both';
      if (simMode === 'both') {
        for (let i = 0; i < REABSORB_COUNT; i++) {
          const curve = geoms.reabsorbPaths[i % geoms.reabsorbPaths.length];
          const u = (phase * 1.45 + i / REABSORB_COUNT) % 1;
          dummyObj.position.copy(curve.getPointAt(u));
          dummyObj.scale.setScalar(Math.sin(u * Math.PI) * 0.85);
          dummyObj.updateMatrix();
          reabsorbInstRef.current.setMatrixAt(i, dummyObj.matrix);
        }
        reabsorbInstRef.current.instanceMatrix.needsUpdate = true;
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
    <group name="nephron_detail_fig6_15">
      {/* 1. Vascular Layer (Renal Artery, Afferent, Glomerulus, Efferent, Capillaries, Renal Vein) */}
      <group ref={vascularGroupRef}>
        {/* Renal Artery Trunk */}
        <mesh
          geometry={geoms.renalArteryGeo}
          material={materials.artery}
          castShadow
          frustumCulled={false}
          onClick={handleClick('fig15_renal_artery')}
          onPointerOver={handleOver('fig15_renal_artery')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.vesselEndCapGeo}
          material={materials.lumenCap}
          position={[-1.242, 0.14, 0.0]}
          frustumCulled={false}
        />

        {/* Wider Afferent Arteriole */}
        <mesh
          geometry={geoms.afferentGeo}
          material={materials.afferent}
          castShadow
          frustumCulled={false}
          onClick={handleClick('fig15_afferent')}
          onPointerOver={handleOver('fig15_afferent')}
          onPointerOut={handleOut}
        />

        {/* Coiled Glomerulus Capillary Knot */}
        <mesh
          geometry={geoms.glomLoop1}
          material={materials.glomerulus}
          castShadow
          frustumCulled={false}
          onClick={handleClick('fig15_glomerulus')}
          onPointerOver={handleOver('fig15_glomerulus')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.glomLoop2}
          material={materials.glomerulus}
          castShadow
          frustumCulled={false}
          onClick={handleClick('fig15_glomerulus')}
          onPointerOver={handleOver('fig15_glomerulus')}
          onPointerOut={handleOut}
        />

        {/* Narrower Efferent Arteriole */}
        <mesh
          geometry={geoms.efferentGeo}
          material={materials.efferent}
          castShadow
          frustumCulled={false}
          onClick={handleClick('fig15_efferent')}
          onPointerOver={handleOver('fig15_efferent')}
          onPointerOut={handleOut}
        />

        {/* Capillary Network (Peritubular & Vasa Recta) */}
        {geoms.capGeos.map((g, idx) => (
          <mesh
            key={idx}
            geometry={g}
            material={materials.capillaries}
            castShadow
            frustumCulled={false}
            onClick={handleClick('fig15_capillaries')}
            onPointerOver={handleOver('fig15_capillaries')}
            onPointerOut={handleOut}
          />
        ))}

        {/* Renal Vein Collector & Trunk */}
        <mesh
          geometry={geoms.renalVeinCollectorGeo}
          material={materials.vein}
          castShadow
          frustumCulled={false}
          onClick={handleClick('fig15_renal_vein')}
          onPointerOver={handleOver('fig15_renal_vein')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.renalVeinCollector2Geo}
          material={materials.vein}
          castShadow
          frustumCulled={false}
          onClick={handleClick('fig15_renal_vein')}
          onPointerOver={handleOver('fig15_renal_vein')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.renalVeinTrunkGeo}
          material={materials.vein}
          castShadow
          frustumCulled={false}
          onClick={handleClick('fig15_renal_vein')}
          onPointerOver={handleOver('fig15_renal_vein')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.vesselEndCapGeo}
          material={materials.lumenCap}
          position={[-1.242, -0.38, 0.0]}
          frustumCulled={false}
        />

        {/* Live Blood Particles inside Vascular Layer */}
        <instancedMesh
          ref={bloodInstRef}
          args={[geoms.particleGeo, materials.bloodBead, BLOOD_COUNT]}
          frustumCulled={false}
          visible={false}
        />
      </group>

      {/* 2. Bowman's Capsule Cutaway Cup */}
      <group ref={bowmanGroupRef}>
        <mesh
          geometry={bowmanGeo}
          material={materials.bowman}
          position={[-0.34, 0.67, 0.02]}
          castShadow
          frustumCulled={false}
          onClick={handleClick('fig15_bowman')}
          onPointerOver={handleOver('fig15_bowman')}
          onPointerOut={handleOut}
        />
        {cutaway && (
          <mesh
            geometry={geoms.bowmanInnerGeo}
            material={materials.bowmanInner}
            position={[-0.34, 0.67, 0.022]}
            frustumCulled={false}
            onClick={handleClick('fig15_bowman')}
            onPointerOver={handleOver('fig15_bowman')}
            onPointerOut={handleOut}
          />
        )}
        <mesh
          geometry={geoms.bowmanNeckGeo}
          material={materials.bowman}
          frustumCulled={false}
          onClick={handleClick('fig15_bowman')}
          onPointerOver={handleOver('fig15_bowman')}
          onPointerOut={handleOut}
        />
      </group>

      {/* 3. Renal Tubule (PCT -> Descending Limb -> Loop of Henle -> Ascending Limb -> DCT) */}
      <mesh
        geometry={geoms.pctGeo}
        material={materials.pct}
        castShadow
        frustumCulled={false}
        onClick={handleClick('fig15_pct')}
        onPointerOver={handleOver('fig15_pct')}
        onPointerOut={handleOut}
      />

      <mesh
        geometry={geoms.descThickGeo}
        material={materials.descending}
        castShadow
        frustumCulled={false}
        onClick={handleClick('fig15_descending')}
        onPointerOver={handleOver('fig15_descending')}
        onPointerOut={handleOut}
      />
      <mesh
        geometry={geoms.descThinGeo}
        material={materials.descending}
        castShadow
        frustumCulled={false}
        onClick={handleClick('fig15_descending')}
        onPointerOver={handleOver('fig15_descending')}
        onPointerOut={handleOut}
      />

      <mesh
        geometry={geoms.henleGeo}
        material={materials.henle}
        castShadow
        frustumCulled={false}
        onClick={handleClick('fig15_henle')}
        onPointerOver={handleOver('fig15_henle')}
        onPointerOut={handleOut}
      />

      <mesh
        geometry={geoms.ascThinGeo}
        material={materials.ascending}
        castShadow
        frustumCulled={false}
        onClick={handleClick('fig15_ascending')}
        onPointerOver={handleOver('fig15_ascending')}
        onPointerOut={handleOut}
      />
      <mesh
        geometry={geoms.ascThickGeo}
        material={materials.ascending}
        castShadow
        frustumCulled={false}
        onClick={handleClick('fig15_ascending')}
        onPointerOver={handleOver('fig15_ascending')}
        onPointerOut={handleOut}
      />

      <mesh
        geometry={geoms.dctGeo}
        material={materials.dct}
        castShadow
        frustumCulled={false}
        onClick={handleClick('fig15_dct')}
        onPointerOver={handleOver('fig15_dct')}
        onPointerOut={handleOut}
      />

      {/* 4. Collecting Duct + Tributary Side Stubs */}
      <group ref={collectingGroupRef}>
        <mesh
          geometry={geoms.collectingTopGeo}
          material={materials.collecting}
          castShadow
          frustumCulled={false}
          onClick={handleClick('fig15_collecting')}
          onPointerOver={handleOver('fig15_collecting')}
          onPointerOut={handleOut}
        />
        <mesh
          geometry={geoms.collectingFlareGeo}
          material={materials.collecting}
          position={[0.9, -0.68, 0.0]}
          castShadow
          frustumCulled={false}
          onClick={handleClick('fig15_collecting')}
          onPointerOver={handleOver('fig15_collecting')}
          onPointerOut={handleOut}
        />
        {geoms.collectingStubGeos.map((g, idx) => (
          <mesh
            key={idx}
            geometry={g}
            material={materials.collecting}
            castShadow
            frustumCulled={false}
            onClick={handleClick('fig15_collecting')}
            onPointerOver={handleOver('fig15_collecting')}
            onPointerOut={handleOut}
          />
        ))}
      </group>

      {/* Live Filtrate/Urine & Reabsorption Sparks */}
      <instancedMesh
        ref={filtrateInstRef}
        args={[geoms.particleGeo, materials.filtrateBead, FILTRATE_COUNT]}
        frustumCulled={false}
        visible={false}
      />
      <instancedMesh
        ref={reabsorbInstRef}
        args={[geoms.particleGeo, materials.reabsorbBead, REABSORB_COUNT]}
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
        if (
          part.id === 'fig15_renal_artery' ||
          part.id === 'fig15_afferent' ||
          part.id === 'fig15_glomerulus' ||
          part.id === 'fig15_efferent' ||
          part.id === 'fig15_capillaries' ||
          part.id === 'fig15_renal_vein'
        ) {
          px -= explodeAmount * 0.16;
          pz += explodeAmount * 0.42;
        } else if (part.id === 'fig15_bowman') {
          px -= explodeAmount * 0.12;
          pz += explodeAmount * 0.14;
        } else if (part.id === 'fig15_collecting') {
          px += explodeAmount * 0.24;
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

export default NephronDetailModel;
