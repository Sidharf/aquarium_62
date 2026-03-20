'use client';

import { useRef, useState, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface BlueFishProps {
  position?: [number, number, number];
}

export default function BlueFish({ position = [0, 0.5, 0] }: BlueFishProps) {
  const groupRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const [isExcited, setIsExcited] = useState(false);
  const [excitedTimer, setExcitedTimer] = useState(0);
  const [hovered, setHovered] = useState(false);
  
  // Random swimming parameters
  const swimParams = useRef({
    angle: Math.random() * Math.PI * 2,
    speed: 0.3 + Math.random() * 0.2,
    wobbleOffset: Math.random() * 100,
    targetX: position[0],
    targetY: position[1],
    targetZ: position[2],
  });

  // Handle click
  const handleClick = useCallback((e: THREE.Event<MouseEvent>) => {
    e.stopPropagation();
    setIsExcited(true);
    setExcitedTimer(180); // 3 seconds at 60fps
  }, []);

  // Animation
  useFrame((state) => {
    if (!groupRef.current) return;

    const time = state.clock.elapsedTime;
    const excitement = isExcited ? 3 : 1;
    const swimSpeed = isExcited ? 4 : 1;

    // Update excited timer
    if (excitedTimer > 0) {
      setExcitedTimer(prev => prev - 1);
      if (excitedTimer <= 1) {
        setIsExcited(false);
      }
    }

    // Swimming movement
    swimParams.current.angle += (Math.random() - 0.5) * 0.05 * swimSpeed;
    
    // Move towards target with slight random variation
    const dx = Math.cos(swimParams.current.angle) * 0.01 * swimSpeed;
    const dy = Math.sin(time * 0.5 + swimParams.current.wobbleOffset) * 0.002 * excitement;
    const dz = Math.sin(swimParams.current.angle) * 0.01 * swimSpeed;

    groupRef.current.position.x += dx;
    groupRef.current.position.y += dy;
    groupRef.current.position.z += dz;

    // Keep within bounds
    const bounds = { x: 4, y: 3, z: 2 };
    if (Math.abs(groupRef.current.position.x) > bounds.x) {
      swimParams.current.angle = Math.PI - swimParams.current.angle;
    }
    if (Math.abs(groupRef.current.position.y) > bounds.y) {
      swimParams.current.angle = -swimParams.current.angle;
    }
    if (Math.abs(groupRef.current.position.z) > bounds.z) {
      swimParams.current.angle += Math.PI;
    }

    // Face direction of movement
    const targetRotation = Math.atan2(dx, dz);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotation,
      0.05
    );

    // Body wiggle animation
    if (bodyRef.current) {
      const wiggleSpeed = isExcited ? 15 : 3;
      const wiggleAmp = isExcited ? 0.15 : 0.05;
      bodyRef.current.rotation.z = Math.sin(time * wiggleSpeed) * wiggleAmp;
    }

    // Tail wag animation
    if (tailRef.current) {
      const tailSpeed = isExcited ? 20 : 4;
      const tailAmp = isExcited ? 0.4 : 0.15;
      tailRef.current.rotation.y = Math.sin(time * tailSpeed) * tailAmp;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
    >
      {/* Fish Body */}
      <mesh ref={bodyRef} castShadow>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial
          color="#1E3A5F"
          roughness={0.4}
          metalness={0.3}
        />
      </mesh>

      {/* Eyes - white part */}
      <mesh position={[-0.25, 0.15, 0.35]} castShadow>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[-0.25, 0.15, -0.35]} castShadow>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* Eyes - pupils (widen when excited) */}
      <mesh 
        position={[-0.35, 0.15, 0.38]} 
        scale={isExcited ? [1, 1.3, 1] : [1, 1, 1]}
      >
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      <mesh 
        position={[-0.35, 0.15, -0.38]}
        scale={isExcited ? [1, 1.3, 1] : [1, 1, 1]}
      >
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>

      {/* Dorsal Fin (top) - Yellow */}
      <mesh position={[0, 0.45, 0]} rotation={[0, 0, -0.3]} castShadow>
        <coneGeometry args={[0.25, 0.6, 3]} />
        <meshStandardMaterial
          color="#FFD700"
          roughness={0.5}
        />
      </mesh>

      {/* Pectoral Fins - Yellow */}
      <mesh position={[0.1, -0.1, 0.4]} rotation={[0.5, 0, -0.5]} castShadow>
        <coneGeometry args={[0.2, 0.4, 3]} />
        <meshStandardMaterial
          color="#FFD700"
          roughness={0.5}
        />
      </mesh>
      <mesh position={[0.1, -0.1, -0.4]} rotation={[-0.5, 0, -0.5]} castShadow>
        <coneGeometry args={[0.2, 0.4, 3]} />
        <meshStandardMaterial
          color="#FFD700"
          roughness={0.5}
        />
      </mesh>

      {/* Tail - Yellow */}
      <mesh ref={tailRef} position={[0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <coneGeometry args={[0.3, 0.6, 3]} />
        <meshStandardMaterial
          color="#FFD700"
          roughness={0.5}
        />
      </mesh>

      {/* Hover highlight */}
      {hovered && (
        <mesh position={[0, 0, 0]} scale={1.2}>
          <sphereGeometry args={[0.55, 16, 16]} />
          <meshBasicMaterial color="#5DA9FF" transparent opacity={0.3} wireframe />
        </mesh>
      )}
    </group>
  );
}
