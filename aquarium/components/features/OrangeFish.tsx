'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface OrangeFishProps {
  position?: [number, number, number];
}

export default function OrangeFish({ position = [3, -2.5, 1] }: OrangeFishProps) {
  const groupRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const leftFinRef = useRef<THREE.Mesh>(null);
  const rightFinRef = useRef<THREE.Mesh>(null);

  // Swimming parameters - stays near bottom-right
  const swimParams = useRef({
    angle: Math.PI / 4, // Facing diagonally
    speed: 0.4,
    centerX: position[0],
    centerY: position[1],
    centerZ: position[2],
    radius: 1.5, // Stay within radius of center
    timeOffset: Math.random() * 100,
  });

  useFrame((state) => {
    if (!groupRef.current) return;

    const time = state.clock.elapsedTime;
    const { current } = swimParams;

    // Circular swimming pattern around center point
    const angle = time * 0.3 + current.timeOffset;
    const targetX = current.centerX + Math.cos(angle) * current.radius * 0.7;
    const targetY = current.centerY + Math.sin(angle * 0.5) * current.radius * 0.3;
    const targetZ = current.centerZ + Math.sin(angle * 0.8) * current.radius * 0.5;

    // Smooth movement towards target
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      0.02
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      0.02
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      targetZ,
      0.02
    );

    // Calculate direction for rotation
    const velocityX = targetX - groupRef.current.position.x;
    const velocityZ = targetZ - groupRef.current.position.z;
    const targetRotation = Math.atan2(velocityX, velocityZ);

    // Smooth rotation
    let rotDiff = targetRotation - groupRef.current.rotation.y;
    while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
    while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
    groupRef.current.rotation.y += rotDiff * 0.03;

    // Slight banking when turning
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      -rotDiff * 0.3,
      0.1
    );

    // Animate tail
    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(time * 6) * 0.25;
    }

    // Animate fins
    if (leftFinRef.current) {
      leftFinRef.current.rotation.z = Math.sin(time * 4) * 0.15 - 0.3;
    }
    if (rightFinRef.current) {
      rightFinRef.current.rotation.z = -Math.sin(time * 4) * 0.15 + 0.3;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Main body - Orange with white stripe pattern */}
      <mesh castShadow scale={[1, 0.7, 0.6]}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial
          color="#FF6B35"
          roughness={0.5}
        />
      </mesh>

      {/* White stripe - middle */}
      <mesh position={[0, 0, 0]} castShadow>
        <torusGeometry args={[0.36, 0.08, 8, 20]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* White stripe - head */}
      <mesh position={[-0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <torusGeometry args={[0.25, 0.06, 8, 16]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* White stripe - tail area */}
      <mesh position={[0.35, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <torusGeometry args={[0.22, 0.05, 8, 16]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* Eyes */}
      <mesh position={[-0.35, 0.1, 0.18]} castShadow>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[-0.38, 0.1, 0.2]} castShadow>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>

      <mesh position={[-0.35, 0.1, -0.18]} castShadow>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[-0.38, 0.1, -0.2]} castShadow>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>

      {/* Dorsal fin */}
      <mesh position={[0, 0.35, 0]} rotation={[0, 0, -0.2]} castShadow>
        <coneGeometry args={[0.15, 0.4, 3]} />
        <meshStandardMaterial color="#FF6B35" />
      </mesh>

      {/* Left pectoral fin */}
      <mesh
        ref={leftFinRef}
        position={[-0.1, -0.1, 0.25]}
        rotation={[0.3, 0, -0.5]}
        castShadow
      >
        <coneGeometry args={[0.12, 0.3, 3]} />
        <meshStandardMaterial color="#FF6B35" />
      </mesh>

      {/* Right pectoral fin */}
      <mesh
        ref={rightFinRef}
        position={[-0.1, -0.1, -0.25]}
        rotation={[-0.3, 0, 0.5]}
        castShadow
      >
        <coneGeometry args={[0.12, 0.3, 3]} />
        <meshStandardMaterial color="#FF6B35" />
      </mesh>

      {/* Tail */}
      <mesh ref={tailRef} position={[0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <coneGeometry args={[0.2, 0.4, 3]} />
        <meshStandardMaterial color="#FF6B35" />
      </mesh>
    </group>
  );
}
