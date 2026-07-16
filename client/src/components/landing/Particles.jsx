import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const COUNT = 60;

export default function Particles() {
  const meshRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(
    () =>
      new Array(COUNT).fill(0).map(() => ({
        x: (Math.random() - 0.5) * 30,
        y: Math.random() * 12 - 4,
        z: (Math.random() - 0.5) * 20 - 5,
        speed: 0.2 + Math.random() * 0.4,
        rotSpeed: 0.2 + Math.random() * 0.6,
        scale: 0.05 + Math.random() * 0.08,
      })),
    []
  );

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    particles.forEach((p, i) => {
      p.y += p.speed * delta;
      if (p.y > 8) p.y = -4;

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(
        p.y * p.rotSpeed,
        p.x * 0.1,
        state.clock.elapsedTime * p.rotSpeed
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, COUNT]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshStandardMaterial
        color="#D4AF37"
        emissive="#D4AF37"
        emissiveIntensity={0.8}
        roughness={0.3}
      />
    </instancedMesh>
  );
}
