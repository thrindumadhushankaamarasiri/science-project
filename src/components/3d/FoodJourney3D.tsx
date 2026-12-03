import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import { DIGESTION_JOURNEY_STEPS } from '../../data/digestionJourneyData';
import { useAppStore } from '../../store/useAppStore';

const PARTICLE_COUNT = 26;

// Organic multi-lobe bolus offsets so the food visibly transforms from chewed fragments -> smooth bolus -> dispersed chyme droplets
const BOLUS_LOBES: [number, number, number, number][] = [
  [0, 0, 0, 1.0],
  [0.52, 0.28, 0.25, 0.62],
  [-0.48, 0.22, -0.25, 0.58],
  [0.25, -0.45, 0.32, 0.54],
  [-0.32, -0.35, 0.36, 0.5],
  [0.12, 0.42, -0.38, 0.46],
];

export const FoodJourney3D: React.FC = () => {
  const journeyActive = useAppStore((s) => s.journeyActive);
  const journeyStep = useAppStore((s) => s.journeyStep);
  const journeyPlaying = useAppStore((s) => s.journeyPlaying);
  const journeySpeed = useAppStore((s) => s.journeySpeed);
  const journeyAutoAdvance = useAppStore((s) => s.journeyAutoAdvance);
  const activeSystem = useAppStore((s) => s.activeSystem);
  const language = useAppStore((s) => s.language);
  const nextJourneyStep = useAppStore((s) => s.nextJourneyStep);

  const stepData = DIGESTION_JOURNEY_STEPS[journeyStep] ?? DIGESTION_JOURNEY_STEPS[0];

  const { curve, linePoints } = useMemo(() => {
    const pts = stepData.pathPoints.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const c = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
    const sampled = c.getPoints(56);
    return { curve: c, linePoints: sampled };
  }, [stepData]);

  const particleSeeds = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => {
        const angle = (i / PARTICLE_COUNT) * Math.PI * 2;
        const elev = ((i % 5) - 2) * 0.24;
        return {
          phase: i / PARTICLE_COUNT,
          dir: new THREE.Vector3(Math.cos(angle), elev, Math.sin(angle)).normalize(),
          speed: 0.72 + (i % 4) * 0.16,
          originIdx: i,
        };
      }),
    []
  );

  const foodGroupRef = useRef<THREE.Group | null>(null);
  const bolusClusterRef = useRef<THREE.Group | null>(null);
  const lobeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const peristalsisRingRef = useRef<THREE.Mesh | null>(null);
  const peristalsisRing2Ref = useRef<THREE.Mesh | null>(null);
  const particleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const progressRef = useRef(0);
  const holdTimerRef = useRef(0);

  useEffect(() => {
    progressRef.current = 0;
    holdTimerRef.current = 0;
  }, [journeyStep, journeyActive]);

  useFrame((state, delta) => {
    if (!journeyActive || activeSystem !== 'digestive') return;

    const dt = delta * journeySpeed;
    const tClock = state.clock.elapsedTime;
    const travelSpeed = 1 / Math.max(stepData.durationSec * 0.72, 3.6);

    if (journeyPlaying) {
      if (progressRef.current < 1) {
        progressRef.current = Math.min(1, progressRef.current + dt * travelSpeed);
      } else {
        holdTimerRef.current += dt;
        if (holdTimerRef.current >= 2.2) {
          holdTimerRef.current = 0;
          if (journeyAutoAdvance && journeyStep < DIGESTION_JOURNEY_STEPS.length - 1) {
            nextJourneyStep();
          } else {
            // Loop current organ animation smoothly when Auto-Advance is OFF or at the final step
            progressRef.current = 0;
          }
        }
      }
    }

    const u = progressRef.current;
    const pos = curve.getPointAt(u);
    const tangent = curve.getTangentAt(Math.min(0.99, u));

    if (foodGroupRef.current) {
      foodGroupRef.current.position.copy(pos);

      if (stepData.effect === 'saliva') {
        const chew = 1 + Math.sin(tClock * 10) * 0.12;
        foodGroupRef.current.scale.set(1 / chew, chew, 1);
      } else if (stepData.effect === 'gastric') {
        const swirl = 0.024;
        foodGroupRef.current.position.x += Math.cos(tClock * 4.2) * swirl;
        foodGroupRef.current.position.y += Math.sin(tClock * 5.0) * swirl;
        foodGroupRef.current.scale.setScalar(1 + Math.sin(tClock * 5.5) * 0.08);
      } else {
        foodGroupRef.current.scale.setScalar(1);
      }
    }

    if (bolusClusterRef.current) {
      bolusClusterRef.current.rotation.y += dt * 1.1;
      bolusClusterRef.current.rotation.x += dt * 0.55;
    }

    // Physically break down / disperse food lobes as digestion advances from Stage 1 -> Stage 6
    const dispersion =
      stepData.effect === 'saliva'
        ? 0.42 + u * 0.25
        : stepData.effect === 'peristalsis'
          ? 0.45
          : stepData.effect === 'gastric'
            ? 0.65 + Math.sin(tClock * 4) * 0.15
            : stepData.effect === 'bile' || stepData.effect === 'pancreatic'
              ? 0.95 + u * 0.45
              : stepData.effect === 'absorption'
                ? 1.25
                : 0.52;

    for (let i = 0; i < BOLUS_LOBES.length; i++) {
      const m = lobeRefs.current[i];
      if (!m) continue;
      const [lx, ly, lz, lr] = BOLUS_LOBES[i];
      const baseR = stepData.foodScale;
      m.position.set(lx * baseR * dispersion, ly * baseR * dispersion, lz * baseR * dispersion);
      // Shrink dispersed lipid/chyme droplets during emulsification & absorption
      const dropletFactor =
        stepData.effect === 'absorption'
          ? 0.65
          : stepData.effect === 'bile' || stepData.effect === 'pancreatic'
            ? 0.78
            : 1.0;
      m.scale.setScalar(lr * dropletFactor);
    }

    // Dual peristalsis muscular wave rings in Oesophagus
    const updateRing = (mesh: THREE.Mesh | null, lag: number, phaseOffset: number) => {
      if (!mesh) return;
      if (stepData.effect === 'peristalsis') {
        mesh.visible = true;
        const ringU = Math.max(0.01, u - lag);
        mesh.position.copy(curve.getPointAt(ringU));
        const q = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          tangent.clone().normalize()
        );
        mesh.quaternion.copy(q);
        const squeeze = 1 + Math.sin(tClock * 8.5 + phaseOffset) * 0.14;
        mesh.scale.set(squeeze, squeeze, 1);
      } else {
        mesh.visible = false;
      }
    };
    updateRing(peristalsisRingRef.current, 0.055, 0);
    updateRing(peristalsisRing2Ref.current, 0.12, 1.4);

    // Animate clinical enzyme / bile / absorption / water droplets
    const emitters = stepData.emitterOrigins ?? [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const pMesh = particleRefs.current[i];
      if (!pMesh) continue;

      const seed = particleSeeds[i];
      const cycle = (tClock * 0.6 * journeySpeed * seed.speed + seed.phase) % 1;

      if (
        stepData.effect === 'saliva' ||
        stepData.effect === 'gastric' ||
        stepData.effect === 'bile' ||
        stepData.effect === 'pancreatic'
      ) {
        if (emitters.length > 0) {
          const origArr = emitters[seed.originIdx % emitters.length];
          const origin = new THREE.Vector3(origArr[0], origArr[1], origArr[2]);
          pMesh.position.lerpVectors(origin, pos, cycle);
          pMesh.position.x += Math.sin(cycle * Math.PI * 2 + i) * 0.012;
          pMesh.position.y += Math.cos(cycle * Math.PI * 2 + i) * 0.012;
          const s = Math.sin(cycle * Math.PI) * 1.1;
          pMesh.scale.setScalar(Math.max(0.001, s));
          pMesh.visible = true;
        } else {
          pMesh.visible = false;
        }
      } else if (stepData.effect === 'absorption' || stepData.effect === 'water_reabsorption') {
        const dist = cycle * (stepData.effect === 'absorption' ? 0.24 : 0.27);
        pMesh.position.copy(pos).addScaledVector(seed.dir, dist);
        const s = (1 - cycle) * 1.1;
        pMesh.scale.setScalar(Math.max(0.001, s));
        pMesh.visible = true;
      } else {
        pMesh.visible = false;
      }
    }
  });

  if (!journeyActive || activeSystem !== 'digestive') return null;

  const particleColor = stepData.emitterColor ?? '#0284c7';

  return (
    <group name="food_journey_fx">
      {/* Crisp clinical pathway line */}
      <Line
        points={linePoints}
        color="#0066CC"
        lineWidth={2}
        dashed
        dashSize={0.032}
        gapSize={0.022}
        transparent
        opacity={0.72}
      />

      {/* Sculpted Multi-Lobe Organic Food Bolus / Dispersing Chyme */}
      <group ref={foodGroupRef} position={stepData.pathPoints[0]}>
        <group ref={bolusClusterRef}>
          {BOLUS_LOBES.map((_, i) => (
            <mesh
              key={i}
              ref={(el) => {
                lobeRefs.current[i] = el;
              }}
              castShadow
            >
              <sphereGeometry args={[stepData.foodScale * 0.72, 18, 18]} />
              <meshPhysicalMaterial
                color={stepData.foodColor}
                roughness={0.34}
                clearcoat={0.5}
                clearcoatRoughness={0.22}
                emissive={stepData.foodColor}
                emissiveIntensity={0.22}
              />
            </mesh>
          ))}
        </group>

        {/* Subtle luminous focus halo */}
        <mesh>
          <sphereGeometry args={[stepData.foodScale * 1.65, 16, 16]} />
          <meshBasicMaterial
            color={stepData.foodColor}
            transparent
            opacity={0.14}
            depthWrite={false}
          />
        </mesh>

        {/* Clean clinical callout pill anchored above moving food */}
        <Html position={[0, stepData.foodScale + 0.09, 0]} center zIndexRange={[35, 25]}>
          <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#0066CC]/35 bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#0A2540] shadow-md backdrop-blur-sm">
            <span
              className="mr-1.5 inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: stepData.foodColor }}
            />
            {stepData.foodForm[language]}
          </div>
        </Html>
      </group>

      {/* Dual Peristalsis Wave Rings */}
      <mesh ref={peristalsisRingRef} visible={false}>
        <torusGeometry args={[0.072, 0.012, 12, 32]} />
        <meshStandardMaterial
          color="#0066CC"
          emissive="#0284c7"
          emissiveIntensity={0.55}
          transparent
          opacity={0.85}
        />
      </mesh>
      <mesh ref={peristalsisRing2Ref} visible={false}>
        <torusGeometry args={[0.064, 0.009, 10, 28]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={0.45}
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Clinical Particle Pool */}
      {particleSeeds.map((_, idx) => {
        const multiColor =
          stepData.effect === 'absorption'
            ? idx % 3 === 0
              ? '#0284c7'
              : idx % 3 === 1
                ? '#7c3aed'
                : '#d97706'
            : particleColor;

        return (
          <mesh
            key={idx}
            ref={(el) => {
              particleRefs.current[idx] = el;
            }}
            visible={false}
          >
            <sphereGeometry args={[0.012, 10, 10]} />
            <meshStandardMaterial
              color={multiColor}
              emissive={multiColor}
              emissiveIntensity={0.65}
              roughness={0.22}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export default FoodJourney3D;
