'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface TankFilterProps {
  position?: [number, number, number];
  isOn: boolean;
  onToggle: () => void;
  onScumChange: (level: number) => void;
}

export default function TankFilter({ 
  position = [-4, 3, 0], 
  isOn, 
  onToggle,
  onScumChange 
}: TankFilterProps) {
  const groupRef = useRef<THREE.Group>(null);
  const switchRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [localScum, setLocalScum] = useState(0);
  const lastToggleTime = useRef(Date.now());

  // Scum accumulation/reduction logic
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const timeSinceToggle = (now - lastToggleTime.current) / 1000;

      if (isOn) {
        // Filter on: scum decreases over 5 seconds
        setLocalScum(prev => Math.max(0, prev - 0.02));
      } else {
        // Filter off: scum increases over 10 seconds to full
        setLocalScum(prev => Math.min(1, prev + 0.01));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isOn]);

  // Sync scum level with parent
  useEffect(() => {
    onScumChange(localScum);
  }, [localScum, onScumChange]);

  // Handle click
  const handleClick = useCallback((e: THREE.Event<MouseEvent>) => {
    e.stopPropagation();
    lastToggleTime.current = Date.now();
    onToggle();
  }, [onToggle]);

  // Animate switch position
  useFrame(() => {
    if (switchRef.current) {
      const targetRotation = isOn ? -Math.PI / 4 : Math.PI / 4;
      switchRef.current.rotation.z = THREE.MathUtils.lerp(
        switchRef.current.rotation.z,
        targetRotation,
        0.1
      );
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Filter Housing - Main cylinder */}
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.6, 0.6, 2.5, 32]} />
        <meshStandardMaterial
          color="#A0A0A0"
          metalness={0.8}
          roughness={0.3}
        />
      </mesh>

      {/* Filter Housing - Top cap */}
      <mesh position={[0, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.7, 0.7, 0.3, 32]} />
        <meshStandardMaterial
          color="#808080"
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Filter Housing - Bottom cap */}
      <mesh position={[0, -1.3, 0]} castShadow>
        <cylinderGeometry args={[0.7, 0.7, 0.3, 32]} />
        <meshStandardMaterial
          color="#808080"
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Intake tube */}
      <mesh position={[0.5, -0.5, 0.3]} rotation={[0, 0, -Math.PI / 6]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 1.5, 16]} />
        <meshStandardMaterial
          color="#B0B0B0"
          metalness={0.7}
          roughness={0.4}
        />
      </mesh>

      {/* Output tube */}
      <mesh position={[-0.5, -0.5, 0.3]} rotation={[0, 0, Math.PI / 6]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 1.5, 16]} />
        <meshStandardMaterial
          color="#B0B0B0"
          metalness={0.7}
          roughness={0.4}
        />
      </mesh>

      {/* Switch base */}
      <mesh position={[0, 1.6, 0]} castShadow>
        <boxGeometry args={[0.8, 0.2, 0.5]} />
        <meshStandardMaterial
          color="#606060"
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Toggle switch lever - clickable */}
      <mesh
        ref={switchRef}
        position={[0, 1.7, 0]}
        castShadow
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
        <boxGeometry args={[0.3, 0.6, 0.15]} />
        <meshStandardMaterial
          color={hovered ? (isOn ? '#4CD3A1' : '#FF8A65') : (isOn ? '#3EC6B6' : '#E0E0E0')}
          metalness={0.5}
          roughness={0.4}
          emissive={isOn ? '#2A9D8D' : '#000000'}
          emissiveIntensity={isOn ? 0.3 : 0}
        />
      </mesh>

      {/* LED indicator */}
      <mesh position={[0.3, 1.6, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial
          color={isOn ? '#4CD3A1' : '#FF4444'}
          emissive={isOn ? '#4CD3A1' : '#FF4444'}
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* Label */}
      <mesh position={[0, 0.8, 0.61]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.8, 0.4]} />
        <meshBasicMaterial color="#333333" />
      </mesh>

      {/* Vents */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh 
          key={i} 
          position={[
            Math.sin((i / 8) * Math.PI * 2) * 0.62, 
            -0.5 + (i % 3) * 0.3, 
            Math.cos((i / 8) * Math.PI * 2) * 0.62
          ]}
          rotation={[0, (i / 8) * Math.PI * 2, 0]}
        >
          <boxGeometry args={[0.15, 0.05, 0.02]} />
          <meshStandardMaterial color="#707070" />
        </mesh>
      ))}
    </group>
  );
}
