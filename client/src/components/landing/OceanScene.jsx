import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import Ocean from './Ocean';
import Particles from './Particles';
import CameraRig from './CameraRig';

export default function OceanScene() {
  return (
    <Canvas
      className="!absolute inset-0"
      camera={{ position: [0, 2, 10], fov: 55 }}
      gl={{ antialias: true }}
      dpr={[1, 1.5]}
    >
      <color attach="background" args={['#0B0B0F']} />
      <fog attach="fog" args={['#0B0B0F', 8, 35]} />
      <ambientLight intensity={0.5} color="#D4AF37" />
      <directionalLight position={[5, 8, 5]} intensity={1} color="#ffffff" />
      <pointLight position={[-6, 3, -4]} intensity={2} color="#0F1B3D" />
      <pointLight position={[6, 4, 6]} intensity={1.5} color="#D4AF37" />
      <Suspense fallback={null}>
        <Stars radius={40} depth={30} count={1200} factor={2} saturation={0} fade speed={0.6} />
        <Ocean />
        <Particles />
      </Suspense>
      <CameraRig />
    </Canvas>
  );
}
