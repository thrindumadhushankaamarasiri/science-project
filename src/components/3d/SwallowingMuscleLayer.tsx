import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { createRealisticOrganMaterial, ensureGeometryUVs } from './organMaterials';

export type MuscleLayerMode = 'off' | 'cutaway' | 'full';

interface SwallowingMuscleLayerProps {
  layerMode: MuscleLayerMode;
  opacity: number;
  dimmed: boolean;
}

interface HalfEntry {
  name: string;
  geometry: THREE.BufferGeometry;
  material: THREE.MeshPhysicalMaterial;
}

// Disable raycasting on outer muscle shell so students can always click internal organs through translucent muscles
const noopRaycast = () => {};

export const SwallowingMuscleLayer: React.FC<SwallowingMuscleLayerProps> = ({
  layerMode,
  opacity,
  dimmed,
}) => {
  const gltf = useGLTF('/models/swallowing_muscles.glb');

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

    for (const half of halves) {
      const mesh = meshRefs.current[half.name];
      if (!mesh) continue;

      const isLeftNearSide = half.name === 'muscles_left_half';
      const visibleInMode =
        layerMode === 'full' || (layerMode === 'cutaway' && !isLeftNearSide);

      const targetOpacity = !visibleInMode
        ? 0
        : dimmed
          ? Math.min(opacity, 0.14)
          : opacity;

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

  if (layerMode === 'off') return null;

  return (
    <group name="swallowing_head_neck_muscles">
      {halves.map((half) => (
        <mesh
          key={half.name}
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

export default SwallowingMuscleLayer;
