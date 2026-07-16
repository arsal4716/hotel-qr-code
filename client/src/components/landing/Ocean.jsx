import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const WIDTH = 60;
const DEPTH = 60;
const SEGMENTS = 64;

export default function Ocean() {
  const meshRef = useRef(null);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(WIDTH, DEPTH, SEGMENTS, SEGMENTS);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const basePositions = useMemo(
    () => geometry.attributes.position.array.slice(),
    [geometry]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const positions = geometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {
      const ix = i * 3;
      const x = basePositions[ix];
      const z = basePositions[ix + 2];
      const y =
        Math.sin(x * 0.15 + t * 0.6) * 0.6 +
        Math.cos(z * 0.2 + t * 0.4) * 0.4 +
        Math.sin((x + z) * 0.08 + t * 0.8) * 0.3;
      positions.setY(i, y);
    }

    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} geometry={geometry} position={[0, -2.5, 0]}>
      <meshStandardMaterial
        color="#0F1B3D"
        metalness={0.6}
        roughness={0.25}
        emissive="#0a1330"
        emissiveIntensity={0.4}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
