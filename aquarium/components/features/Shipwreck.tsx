'use client';

import { useRef } from 'react';
import * as THREE from 'three';

interface ShipwreckProps {
  position?: [number, number, number];
}

export default function Shipwreck({ position = [-3.5, -3, -1] }: ShipwreckProps) {
  const groupRef = useRef<THREE.Group>(null);

  return (
    <group ref={groupRef} position={position} rotation={[0, 0.3, 0.15]}>
      {/* Main hull - broken in half */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 1.2, 1.2]} />
        <meshStandardMaterial
          color="#5D4037"
          roughness={0.9}
          map={createWoodTexture()}
        />
      </mesh>

      {/* Front section (broken) */}
      <mesh position={[1.8, 0.3, 0]} rotation={[0, 0, -0.3]} castShadow>
        <boxGeometry args={[1.5, 0.8, 1]} />
        <meshStandardMaterial
          color="#6D4C41"
          roughness={0.9}
        />
      </mesh>

      {/* Broken deck piece */}
      <mesh position={[0.5, 1.3, 0.2]} rotation={[0.3, 0.5, 0.2]} castShadow>
        <boxGeometry args={[1.2, 0.1, 0.8]} />
        <meshStandardMaterial
          color="#5D4037"
          roughness={0.95}
        />
      </mesh>

      {/* Mast - broken */}
      <mesh position={[-0.5, 1.8, 0]} rotation={[0.2, 0, -0.4]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 2.5, 8]} />
        <meshStandardMaterial
          color="#4E342E"
          roughness={0.9}
        />
      </mesh>

      {/* Remaining sail - tattered */}
      <mesh position={[-0.3, 2.2, 0.15]} rotation={[0.2, 0, -0.3]} castShadow>
        <planeGeometry args={[0.8, 0.6, 4, 4]} />
        <meshStandardMaterial
          color="#F5F5F5"
          transparent
          opacity={0.7}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* "seabench" lettering on side */}
      <mesh position={[0, 0.5, 0.61]}>
        <planeGeometry args={[2.5, 0.4]} />
        <meshBasicMaterial map={createTextTexture('seabench')} transparent />
      </mesh>

      {/* Cargo barrel */}
      <mesh position={[-1, 0, 0.6]} rotation={[0.1, 0, 0.1]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.6, 12]} />
        <meshStandardMaterial
          color="#8D6E63"
          roughness={0.8}
        />
      </mesh>

      {/* Anchor */}
      <mesh position={[1.5, -0.3, 0.3]} rotation={[0.5, 0, -0.8]} castShadow>
        <torusGeometry args={[0.2, 0.05, 6, 12]} />
        <meshStandardMaterial
          color="#424242"
          metalness={0.6}
          roughness={0.7}
        />
      </mesh>

      {/* Anchor shank */}
      <mesh position={[1.5, -0.2, 0.3]} rotation={[0.5, 0, -0.8]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.5, 6]} />
        <meshStandardMaterial
          color="#424242"
          metalness={0.6}
          roughness={0.7}
        />
      </mesh>

      {/* Rope */}
      <mesh position={[1.3, 0.2, 0.2]} rotation={[0.8, 0.3, -0.5]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.8, 6]} />
        <meshStandardMaterial
          color="#8D6E63"
          roughness={1}
        />
      </mesh>

      {/* Seaweed growing on wreck */}
      <mesh position={[-0.8, 0.8, 0.65]} rotation={[0, 0, -0.2]}>
        <coneGeometry args={[0.1, 0.6, 6]} />
        <meshStandardMaterial color="#4CD3A1" />
      </mesh>
      <mesh position={[-1.2, 0.6, 0]} rotation={[0.2, 0.5, 0]}>
        <coneGeometry args={[0.08, 0.5, 6]} />
        <meshStandardMaterial color="#3EC6B6" />
      </mesh>

      {/* Barnacles */}
      {[0.2, 0.6, 1.0].map((x, i) => (
        <mesh key={i} position={[x, 0.1, 0.6]}>
          <sphereGeometry args={[0.04, 6, 6]} />
          <meshStandardMaterial color="#E0E0E0" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

// Helper function to create wood texture
function createWoodTexture(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  
  // Base color
  ctx.fillStyle = '#5D4037';
  ctx.fillRect(0, 0, 256, 256);
  
  // Wood grain lines
  ctx.strokeStyle = '#4E342E';
  ctx.lineWidth = 2;
  for (let i = 0; i < 20; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 12 + Math.random() * 6);
    ctx.lineTo(256, i * 12 + Math.random() * 6);
    ctx.stroke();
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Helper function to create text texture for "seabench"
function createTextTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  
  // Transparent background
  ctx.fillStyle = 'rgba(0,0,0,0)';
  ctx.fillRect(0, 0, 512, 128);
  
  // Text
  ctx.font = 'bold 60px Inter, sans-serif';
  ctx.fillStyle = '#1F2933';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 64);
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
