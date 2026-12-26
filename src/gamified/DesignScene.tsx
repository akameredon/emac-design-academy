import { Canvas } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

type DesignSceneProps = {
  rotation: [number, number];
  onRotate: (horizontal: number, vertical: number) => void;
};

function InterfaceBlock({
  position,
  size,
  color
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.48} metalness={0.12} />
    </mesh>
  );
}

function InterfaceModel({ rotation }: { rotation: [number, number] }) {
  return (
    <group rotation={[rotation[0], rotation[1], 0]}>
      <InterfaceBlock position={[0, 0, 0]} size={[3.1, 2.05, 0.18]} color="#25243f" />
      <InterfaceBlock position={[-0.93, 0.78, 0.105]} size={[1.05, 0.11, 0.035]} color="#10b981" />
      <InterfaceBlock position={[0.93, 0.78, 0.105]} size={[0.32, 0.11, 0.035]} color="#555174" />
      <InterfaceBlock position={[-0.59, 0.12, 0.105]} size={[1.62, 0.83, 0.045]} color="#36314f" />
      <InterfaceBlock position={[0.82, 0.12, 0.105]} size={[0.92, 0.83, 0.045]} color="#302d49" />
      <InterfaceBlock position={[-0.78, 0.3, 0.14]} size={[0.85, 0.1, 0.025]} color="#f4f0ff" />
      <InterfaceBlock position={[-0.78, 0.08, 0.14]} size={[0.54, 0.065, 0.025]} color="#8f89a9" />
      <InterfaceBlock position={[0.83, 0.25, 0.14]} size={[0.54, 0.09, 0.025]} color="#06b6d4" />
      <InterfaceBlock position={[0.83, 0.02, 0.14]} size={[0.65, 0.06, 0.025]} color="#8f89a9" />
      <InterfaceBlock position={[-0.54, -0.62, 0.105]} size={[1.72, 0.33, 0.045]} color="#302d49" />
      <InterfaceBlock position={[0.84, -0.62, 0.14]} size={[0.74, 0.2, 0.045]} color="#10b981" />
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
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div
      className="design-scene"
      role="img"
      aria-label="Interactive three-dimensional wireframe of a dashboard interface"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <Canvas
        aria-hidden="true"
        camera={{ position: [0, 0, 5.4], fov: 38 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        fallback={<div className="scene-fallback">3D preview unavailable. Use the rotation controls to explore the layout.</div>}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={1.7} />
          <directionalLight position={[3, 4, 5]} intensity={2.2} />
          <pointLight position={[-3, -2, 2]} color="#8b5cf6" intensity={1.1} />
          <InterfaceModel rotation={rotation} />
        </Suspense>
      </Canvas>
    </div>
  );
}
