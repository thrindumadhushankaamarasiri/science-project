import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { useAppStore, type BodySystemId } from '../../store/useAppStore';
import { createRealisticOrganMaterial, ensureGeometryUVs } from './organMaterials';

interface SystemMuscleLayerProps {
  system: BodySystemId;
}

interface HalfEntry {
  name: string;
  geometry: THREE.BufferGeometry;
  material: THREE.MeshPhysicalMaterial;
}

const MODEL_PATHS: Record<BodySystemId, string> = {
  digestive: '/models/digestive_muscles.glb',
  respiratory: '/models/respiratory_muscles.glb',
  urinary: '/models/urinary_muscles.glb',
};

// Ignore pointer hits on outer muscular body so internal organs and '+' pins stay 100% clickable
const noopRaycast = () => {};

const SystemMuscleMesh: React.FC<{ system: BodySystemId }> = ({ system }) => {
  const muscleMode = useAppStore((s) => s.muscleMode);
  const muscleOpacity = useAppStore((s) => s.muscleOpacity);
  const zoomedOrgan = useAppStore((s) => s.zoomedOrgan);
  const xrayMode = useAppStore((s) => s.xrayMode);
  const journeyActive = useAppStore((s) => s.journeyActive);

  const gltf = useGLTF(MODEL_PATHS[system]);

  const halves = useMemo<HalfEntry[]>(() => {
    const result: HalfEntry[] = [];
    const cloned = gltf.scene.clone(true);

    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const geometry = mesh.geometry.clone();
        ensureGeometryUVs(geometry);
        const mat = createRealisticOrganMaterial('skeletal_muscle', '#a63632');
        result.push({
          name: mesh.name,
          geometry,
          material: mat,
        });
      }
    });

    return result;
  }, [gltf.scene]);

  const meshRefs = useRef<Record<string, THREE.Mesh | null>>({});

  useFrame((_, delta) => {
    const smooth = Math.min(1, delta * 8);
    const dimmed = !!zoomedOrgan || xrayMode || journeyActive;

    for (const half of halves) {
      const mesh = meshRefs.current[half.name];
      if (!mesh) continue;

      const isFrontHalf = half.name === 'muscles_front_half';
      const visibleInMode =
        muscleMode === 'full' || (muscleMode === 'cutaway' && !isFrontHalf);

      const targetOpacity = !visibleInMode
        ? 0
        : dimmed
          ? Math.min(muscleOpacity, 0.14)
          : muscleOpacity;

      const mat = half.material;
      const nextOp = THREE.MathUtils.lerp(mat.opacity, targetOpacity, smooth);
      mat.opacity = Math.abs(nextOp - targetOpacity) < 0.008 ? targetOpacity : nextOp;

      mesh.visible = mat.opacity > 0.015;
      const shouldTransparent = mat.opacity < 0.99;
      if (mat.transparent !== shouldTransparent) {
        mat.transparent = shouldTransparent;
        mat.needsUpdate = true;
      }
      mat.depthWrite = !shouldTransparent;
    }
  });

  return (
    <group name={`system_muscles_${system}`}>
      {halves.map((half) => (
        <mesh
          key={`${system}_${half.name}`}
          ref={(el) => {
            meshRefs.current[half.name] = el;
          }}
          geometry={half.geometry}
          material={half.material}
          raycast={noopRaycast}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
};

export const SystemMuscleLayer: React.FC<SystemMuscleLayerProps> = ({ system }) => {
  const muscleMode = useAppStore((s) => s.muscleMode);
  if (muscleMode === 'off') return null;
  return <SystemMuscleMesh system={system} />;
};

export default SystemMuscleLayer;
