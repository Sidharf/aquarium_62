'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface WaterlineProps {
  position?: [number, number, number];
}

export default function Waterline({ position = [0, 3.5, 0] }: WaterlineProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const bubblesRef = useRef<THREE.InstancedMesh>(null);
  
  // Create bubble positions
  const bubbleCount = 50;
  const bubbleData = useMemo(() => {
    return Array.from({ length: bubbleCount }, () => ({
      x: (Math.random() - 0.5) * 10,
      y: Math.random() * 8 - 4,
      z: (Math.random() - 0.5) * 6,
      speed: 0.02 + Math.random() * 0.03,
      size: 0.05 + Math.random() * 0.1,
    }));
  }, []);

  // Animate water surface
  useFrame((state) => {
    if (meshRef.current) {
      const positions = meshRef.current.geometry.attributes.position.array as Float32Array;
      const time = state.clock.elapsedTime;
      
      // Create wave motion
      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        
        // Multiple wave frequencies for realistic water motion
        const wave1 = Math.sin(x * 0.5 + time * 1.5) * 0.15;
        const wave2 = Math.sin(x * 0.8 + time * 2.0) * 0.08;
        const wave3 = Math.cos(y * 0.3 + time * 1.2) * 0.05;
        
        positions[i + 2] = wave1 + wave2 + wave3;
      }
      
      meshRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // Animate bubbles
    if (bubblesRef.current) {
      const dummy = new THREE.Object3D();
      const time = state.clock.elapsedTime;
      
      bubbleData.forEach((bubble, i) => {
        // Bubbles rise and reset
        const y = ((bubble.y + time * bubble.speed * 10) % 8) - 4;
        const wobble = Math.sin(time * 2 + i) * 0.1;
        
        dummy.position.set(
          bubble.x + wobble,
          y,
          bubble.z + Math.cos(time * 1.5 + i) * 0.05
        );
        dummy.scale.setScalar(bubble.size);
        dummy.updateMatrix();
        bubblesRef.current!.setMatrixAt(i, dummy.matrix);
      });
      
      bubblesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  // Create water geometry with more segments for smooth waves
  const waterGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(11, 7, 32, 32);
    return geo;
  }, []);

  return (
    <group position={position}>
      {/* Water surface */}
      <mesh
        ref={meshRef}
        geometry={waterGeometry}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshPhysicalMaterial
          color="#5DA9FF"
          transparent
          opacity={0.6}
          roughness={0.1}
          metalness={0.1}
          transmission={0.7}
          thickness={0.5}
          envMapIntensity={1}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* Water shimmer overlay */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
      >
        <planeGeometry args={[11, 7]} />
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={0.2}
        />
      </mesh>

      {/* Bubbles */}
      <instancedMesh ref={bubblesRef} args={[undefined, undefined, bubbleCount]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={0.6}
        />
      </instancedMesh>

      {/* Surface reflection highlight */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.05, 0]}
      >
        <planeGeometry args={[10, 1, 1, 1]} />
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={0.15}
        />
      </mesh>
    </group>
  );
}
