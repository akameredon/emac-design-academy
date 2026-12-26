import { Canvas } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

type DesignSceneProps = {
  rotation: [number, number];
  onRotate: (horizontal: number, vertical: number) => void;
};

function Layer({ position, size, color, roughness = 0.48 }: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  roughness?: number;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshPhysicalMaterial color={color} roughness={roughness} metalness={0.16} clearcoat={0.28} />
    </mesh>
  );
}

function ArtDirectionBoard({ rotation }: { rotation: [number, number] }) {
  return (
    <group rotation={[rotation[0], rotation[1], 0]}>
      <Layer position={[0, 0, 0]} size={[2.72, 3.35, 0.16]} color="#171d36" />
      <Layer position={[0, 0.02, 0.09]} size={[2.52, 3.15, 0.035]} color="#26345a" />
      <mesh position={[0.38, 0.54, 0.15]} scale={[0.88, 0.88, 0.18]}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshPhysicalMaterial color="#27c7d8" roughness={0.24} metalness={0.22} clearcoat={0.8} />
      </mesh>
      <mesh position={[-0.55, 0.38, 0.19]} scale={[0.46, 0.46, 0.2]}>
        <torusGeometry args={[1, 0.16, 18, 64]} />
        <meshStandardMaterial color="#f4b45d" metalness={0.72} roughness={0.22} />
      </mesh>
      <Layer position={[-0.68, -0.65, 0.15]} size={[1.28, 0.14, 0.05]} color="#f5f0e6" roughness={0.8} />
      <Layer position={[-0.48, -0.92, 0.15]} size={[0.88, 0.07, 0.04]} color="#9ca9c7" />
      <Layer position={[0.52, -1.24, 0.16]} size={[0.9, 0.23, 0.07]} color="#e58a70" />
      <Layer position={[-0.75, 1.34, 0.15]} size={[0.62, 0.055, 0.04]} color="#8e9aff" />
      <Layer position={[0.66, 1.34, 0.15]} size={[0.36, 0.055, 0.04]} color="#e9bd79" />
      <mesh position={[1.02, -0.55, 0.22]} rotation={[0.2, 0.1, 0.3]}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#f5b76c" metalness={0.5} roughness={0.25} />
      </mesh>
    </group>
  );
}

export default function DesignScene({ rotation, onRotate }: DesignSceneProps) {
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointer.current || pointer.current.id !== event.pointerId) return;
    const horizontal = event.clientX - pointer.current.x;
    const vertical = event.clientY - pointer.current.y;
    pointer.current.x = event.clientX;
    pointer.current.y = event.clientY;
    onRotate(horizontal, vertical);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return (
    <div className="design-scene" role="img" aria-label="Interactive three-dimensional layered graphic design poster composition" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp}>
      <Canvas aria-hidden="true" camera={{ position: [0, 0, 6.2], fov: 36 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }} fallback={<div className="scene-fallback">3D artwork preview unavailable.</div>}>
        <Suspense fallback={null}>
          <ambientLight intensity={1.4} />
          <directionalLight position={[3, 5, 6]} intensity={2.5} />
          <pointLight position={[-3, -2, 3]} color="#5c75ff" intensity={1.8} />
          <pointLight position={[3, 1, -2]} color="#e58a70" intensity={1.2} />
          <ArtDirectionBoard rotation={rotation} />
        </Suspense>
      </Canvas>
    </div>
  );
}
