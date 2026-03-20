'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import the 3D scene to avoid SSR issues
const AquariumScene = dynamic(() => import('../components/AquariumScene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen flex items-center justify-center bg-[#F7F9FB]">
      <div className="text-[#1F2933] text-xl font-medium">Loading Aquarium...</div>
    </div>
  ),
});

export default function Home() {
  return (
    <main className="w-full h-screen overflow-hidden bg-[#F7F9FB]">
      <Suspense fallback={
        <div className="w-full h-screen flex items-center justify-center bg-[#F7F9FB]">
          <div className="text-[#1F2933] text-xl font-medium">Loading Aquarium...</div>
        </div>
      }>
        <AquariumScene />
      </Suspense>
    </main>
  );
}
