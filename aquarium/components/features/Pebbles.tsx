'use client';

import { useRef, useMemo } from 'react';
import * as THREE from 'three';

interface PebblesProps {
  position?: [number, number, number];
}

export default function Pebbles({ position = [0, -4, 0] }: PebblesProps) {
  const groupRef = useRef<THREE.Group>(null);

  // Generate pebble data
  const pebbles = useMemo(() => {
    const data = [];
    // Create multiple rows of pebbles
    const rows = 6;
    const pebblesPerRow = 15;
    
    for (let row = 0; row < rows; row++) {
      for (let i = 0; i < pebblesPerRow; i++) {
        // Random position within tank floor bounds
        const x = (Math.random() - 0.5) * 10;
        const z = (Math.random() - 0.5) * 6;
        
        // Size varies
        const scale = 0.15 + Math.random() * 0.25;
        
        // Slightly different heights for natural look
        const y = Math.random() * 0.1;
        
        // Tan/brown color variation
        const colorVariation = Math.random();
        let color: string;
        if (colorVariation < 0.3) {
          color = '#D2B48C'; // Light tan
        } else if (colorVariation < 0.6) {
          color = '#C19A6B'; // Medium tan
        } else if (colorVariation < 0.85) {
          color = '#A0522D'; // Sienna
        } else {
          color = '#8B7355'; // Dark tan
        }
        
        data.push({
          id: row * pebblesPerRow + i,
          position: [x, y, z] as [number, number, number],
          scale,
          color,
          rotation: [
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI,
          ] as [number, number, number],
        });
      }
    }
    return data;
  }, []);

  return (
    <group ref={groupRef} position={position}>
      {/* Base layer - flat pebbles */}
      {pebbles.slice(0, 60).map((pebble) => (
        <mesh
          key={pebble.id}
          position={pebble.position}
          rotation={pebble.rotation}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[pebble.scale, 8, 6]} />
          <meshStandardMaterial
            color={pebble.color}
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
      ))}

      {/* Mid layer */}
      {pebbles.slice(60, 120).map((pebble) => (
        <mesh
          key={pebble.id}
          position={[pebble.position[0], pebble.position[1] + 0.15, pebble.position[2]]}
          rotation={pebble.rotation}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[pebble.scale * 0.9, 0]} />
          <meshStandardMaterial
            color={pebble.color}
            roughness={0.85}
            metalness={0.05}
          />
        </mesh>
      ))}

      {/* Top scattered pebbles */}
      {pebbles.slice(120).map((pebble) => (
        <mesh
          key={pebble.id}
          position={[pebble.position[0], pebble.position[1] + 0.3, pebble.position[2]]}
          rotation={pebble.rotation}
          castShadow
        >
          <icosahedronGeometry args={[pebble.scale * 0.8, 0]} />
          <meshStandardMaterial
            color={pebble.color}
            roughness={0.9}
            metalness={0.0}
          />
        </mesh>
      ))}

      {/* Larger accent stones */}
      <mesh position={[-2, 0.4, 1]} rotation={[0.5, 0.3, 0.2]} castShadow>
        <dodecahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial color="#B8956A" roughness={0.75} />
      </mesh>

      <mesh position={[1.5, 0.35, -0.5]} rotation={[0.2, 0.8, -0.3]} castShadow>
        <dodecahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial color="#A08050" roughness={0.8} />
      </mesh>

      <mesh position={[0, 0.5, 1.5]} rotation={[-0.3, 0.5, 0.4]} castShadow>
        <dodecahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial color="#C5A572" roughness={0.7} />
      </mesh>

      <mesh position={[-1, 0.45, -1]} rotation={[0.4, -0.2, 0.3]} castShadow>
        <dodecahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial color="#9B7B4B" roughness={0.85} />
      </mesh>
    </group>
  );
}
