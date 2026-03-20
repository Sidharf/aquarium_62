'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { useState, useCallback } from 'react';

// Features
import TankFilter from './features/TankFilter';
import Waterline from './features/Waterline';
import BlueFish from './features/BlueFish';
import OrangeFish from './features/OrangeFish';
import Shipwreck from './features/Shipwreck';
import Pebbles from './features/Pebbles';
import Plant from './features/Plant';

export default function AquariumScene() {
  // Global state for filter (affects scum on glass)
  const [filterOn, setFilterOn] = useState(true);
  const [scumLevel, setScumLevel] = useState(0);

  // Handle filter toggle
  const handleFilterToggle = useCallback(() => {
    setFilterOn(prev => !prev);
  }, []);

  // Update scum level based on filter state
  const updateScumLevel = useCallback((level: number) => {
    setScumLevel(level);
  }, []);

  return (
    <div className="w-full h-screen relative">
      <Canvas
        camera={{ position: [0, 0, 12], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        shadows
        style={{ background: 'linear-gradient(180deg, #E8F4F8 0%, #D0E8F0 100%)' }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[5, 10, 7]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight position={[-5, 5, 5]} intensity={0.5} color="#5DA9FF" />
        <pointLight position={[5, -5, 5]} intensity={0.3} color="#FF8A65" />

        {/* Environment for reflections */}
        <Environment preset="city" />

        {/* Tank Container (glass walls) */}
        <TankContainer scumLevel={scumLevel} />

        {/* Features positioned according to spec grid layout */}
        
        {/* Waterline - top-center, grid position 4 */}
        <Waterline position={[0, 3.5, 0]} />

        {/* TankFilter - top-left, grid position 8 */}
        <TankFilter 
          position={[-4, 3, 0]} 
          isOn={filterOn} 
          onToggle={handleFilterToggle}
          onScumChange={updateScumLevel}
        />

        {/* BlueFish - center, grid position 18 */}
        <BlueFish position={[0, 0.5, 0]} />

        {/* Shipwreck - bottom-left, grid position 23 */}
        <Shipwreck position={[-3.5, -3, -1]} />

        {/* OrangeFish - bottom-right, grid position 26 */}
        <OrangeFish position={[3, -2.5, 1]} />

        {/* Plant - bottom-right, grid position 28 */}
        <Plant position={[4, -3, 0]} />

        {/* Pebbles - bottom-center, grid position 32 */}
        <Pebbles position={[0, -4, 0]} />

        {/* Controls */}
        <OrbitControls 
          enablePan={false} 
          enableZoom={true}
          minDistance={8}
          maxDistance={20}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>

      {/* UI Overlay for filter status */}
      <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-sm rounded-lg p-4 shadow-lg">
        <h2 className="text-[#1F2933] font-semibold text-lg mb-2">Aquarium Controls</h2>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${filterOn ? 'bg-[#4CD3A1]' : 'bg-[#FF8A65]'}`} />
          <span className="text-[#6B7280] text-sm">
            Filter: {filterOn ? 'ON' : 'OFF'}
          </span>
        </div>
        <div className="mt-2 text-xs text-[#6B7280]">
          Scum Level: {Math.round(scumLevel * 100)}%
        </div>
        <p className="mt-2 text-xs text-[#6B7280]">
          Click filter to toggle. Click fish to interact.
        </p>
      </div>
    </div>
  );
}

// Tank Container Component
function TankContainer({ scumLevel }: { scumLevel: number }) {
  return (
    <group>
      {/* Back wall with scum effect */}
      <mesh position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[12, 10]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          transparent
          opacity={0.1}
          roughness={0.1}
          metalness={0.1}
          transmission={0.9}
          thickness={0.5}
        />
      </mesh>
      
      {/* Scum overlay on back wall */}
      <mesh position={[0, 0, -3.9]}>
        <planeGeometry args={[11.8, 9.8]} />
        <meshBasicMaterial
          color="#3A5F0B"
          transparent
          opacity={scumLevel * 0.7}
        />
      </mesh>

      {/* Side walls */}
      <mesh position={[-6, 0, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8, 10]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          transparent
          opacity={0.05}
          roughness={0.1}
          metalness={0.1}
          transmission={0.9}
        />
      </mesh>
      <mesh position={[6, 0, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8, 10]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          transparent
          opacity={0.05}
          roughness={0.1}
          metalness={0.1}
          transmission={0.9}
        />
      </mesh>

      {/* Bottom floor */}
      <mesh position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 8]} />
        <meshStandardMaterial color="#E6D5C3" roughness={0.8} />
      </mesh>

      {/* Glass edges (frame) */}
      <lineSegments>
        <edgesGeometry args={[new (require('three').BoxGeometry)(12, 10, 8)]} />
        <lineBasicMaterial color="#3EC6B6" transparent opacity={0.3} />
      </lineSegments>
    </group>
  );
}
