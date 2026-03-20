'use client';

import { useRef, useState, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlantProps {
  position?: [number, number, number];
}

export default function Plant({ position = [4, -3, 0] }: PlantProps) {
  const groupRef = useRef<THREE.Group>(null);
  const stemRef = useRef<THREE.Mesh>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0, z: 0 });
  const [swingVelocity, setSwingVelocity] = useState({ x: 0, y: 0, z: 0 });
  const [swingPosition, setSwingPosition] = useState({ x: 0, y: 0, z: 0 });
  const basePosition = useRef(new THREE.Vector3(...position));
  const lastMousePos = useRef({ x: 0, y: 0 });

  // Handle drag start
  const handlePointerDown = useCallback((e: THREE.Event<PointerEvent>) => {
    e.stopPropagation();
    setIsDragging(true);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    
    // Calculate offset from plant center
    if (groupRef.current) {
      const point = e.point;
      setDragOffset({
        x: point.x - groupRef.current.position.x,
        y: point.y - groupRef.current.position.y,
        z: point.z - groupRef.current.position.z,
      });
    }
  }, []);

  // Handle drag move
  const handlePointerMove = useCallback((e: THREE.Event<PointerEvent>) => {
    if (!isDragging || !groupRef.current) return;
    
    // Calculate drag movement
    const deltaX = (e.clientX - lastMousePos.current.x) * 0.01;
    const deltaY = (e.clientY - lastMousePos.current.y) * 0.01;
    
    // Update swing position based on drag
    setSwingPosition(prev => ({
      x: Math.max(-1, Math.min(1, prev.x + deltaX)),
      y: Math.max(-0.5, Math.min(0.5, prev.y - deltaY)),
      z: prev.z,
    }));
    
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  }, [isDragging]);

  // Handle drag end
  const handlePointerUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false);
      // Add release velocity for elastic swing
      setSwingVelocity({
        x: swingPosition.x * -0.3,
        y: swingPosition.y * -0.3,
        z: 0,
      });
    }
  }, [isDragging, swingPosition]);

  // Animation
  useFrame((state) => {
    if (!groupRef.current) return;

    const time = state.clock.elapsedTime;

    // Natural sway from water current
    const naturalSwayX = Math.sin(time * 0.8) * 0.1;
    const naturalSwayZ = Math.cos(time * 0.6) * 0.05;

    // Elastic physics when not dragging
    if (!isDragging) {
      // Spring force towards center
      const springStrength = 0.08;
      const damping = 0.92;

      setSwingVelocity(prev => ({
        x: (prev.x - swingPosition.x * springStrength) * damping,
        y: (prev.y - swingPosition.y * springStrength) * damping,
        z: prev.z * damping,
      }));

      setSwingPosition(prev => ({
        x: prev.x + swingVelocity.x,
        y: prev.y + swingVelocity.y,
        z: prev.z + swingVelocity.z,
      }));
    }

    // Apply rotation based on swing
    const totalSwayX = naturalSwayX + swingPosition.x * 0.5;
    const totalSwayZ = naturalSwayZ + swingPosition.z * 0.3;

    // Rotate the whole plant
    groupRef.current.rotation.z = totalSwayX;
    groupRef.current.rotation.x = totalSwayZ;

    // Bend the stem
    if (stemRef.current) {
      stemRef.current.rotation.z = totalSwayX * 0.3;
    }
  });

  return (
    <group
      position={position}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Main stem */}
      <mesh ref={stemRef} position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 2, 8]} />
        <meshStandardMaterial
          color="#2E7D32"
          roughness={0.7}
        />
      </mesh>

      {/* Stem segments with leaves */}
      {[0.3, 0.6, 0.9, 1.2, 1.5, 1.8].map((y, i) => (
        <group key={i} position={[0, y, 0]}>
          {/* Stem joint */}
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color="#388E3C" />
          </mesh>

          {/* Left leaf */}
          <mesh
            position={[-0.3, 0.1, 0]}
            rotation={[0, 0, Math.PI / 3 + Math.sin(i) * 0.2]}
          >
            <sphereGeometry args={[0.4, 8, 4]} scale={[1, 0.1, 0.5]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#4CD3A1' : '#3EC6B6'}
              roughness={0.6}
            />
          </mesh>

          {/* Right leaf */}
          <mesh
            position={[0.3, 0.15, 0]}
            rotation={[0, 0, -Math.PI / 3 - Math.cos(i) * 0.2]}
          >
            <sphereGeometry args={[0.35, 8, 4]} scale={[1, 0.1, 0.5]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#3EC6B6' : '#4CD3A1'}
              roughness={0.6}
            />
          </mesh>

          {/* Front/back leaves for 3D fullness */}
          <mesh
            position={[0, 0.2, 0.25]}
            rotation={[Math.PI / 4, 0, 0]}
          >
            <sphereGeometry args={[0.3, 8, 4]} scale={[0.8, 0.1, 0.5]} />
            <meshStandardMaterial
              color="#66BB6A"
              roughness={0.6}
            />
          </mesh>
        </group>
      ))}

      {/* Top cluster */}
      <group position={[0, 2, 0]}>
        <mesh>
          <sphereGeometry args={[0.15, 8, 8]} />
          <meshStandardMaterial color="#2E7D32" />
        </mesh>
        
        {/* Top leaves radiating */}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            position={[
              Math.cos((i / 5) * Math.PI * 2) * 0.4,
              0.3,
              Math.sin((i / 5) * Math.PI * 2) * 0.4,
            ]}
            rotation={[
              -Math.PI / 4,
              (i / 5) * Math.PI * 2,
              0,
            ]}
          >
            <sphereGeometry args={[0.25, 8, 4]} scale={[1, 0.1, 0.6]} />
            <meshStandardMaterial
              color="#4CD3A1"
              roughness={0.6}
            />
          </mesh>
        ))}
      </group>

      {/* Base roots visible in pebbles */}
      <mesh position={[0, -0.2, 0]}>
        <coneGeometry args={[0.3, 0.4, 8]} />
        <meshStandardMaterial color="#5D4037" />
      </mesh>

      {/* Drag indicator when hovering */}
      {isDragging && (
        <mesh position={[0, 1, 0]} scale={1.2}>
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.2} wireframe />
        </mesh>
      )}
    </group>
  );
}
