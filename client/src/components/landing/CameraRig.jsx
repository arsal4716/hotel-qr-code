import { useFrame } from '@react-three/fiber';

export default function CameraRig() {
  useFrame(({ camera, clock }) => {
    const t = clock.getElapsedTime();
    camera.position.x = Math.sin(t * 0.15) * 1.5;
    camera.position.y = 2 + Math.sin(t * 0.2) * 0.4;
    camera.position.z = 10 + Math.cos(t * 0.1) * 1;
    camera.lookAt(0, 0, 0);
  });

  return null;
}
