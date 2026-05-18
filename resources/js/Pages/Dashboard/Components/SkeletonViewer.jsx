import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Center, OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

function SpineSkeleton() {
  const { scene } = useGLTF('/models/spine.glb')

  return (
    <Center position={[0, 0.3, 0]}>
      <primitive object={scene} scale={0.025} rotation={[0, Math.PI / 2, 0]} />
    </Center>
  )
}

useGLTF.preload('/models/spine.glb')

export default function SkeletonViewer({ lateralAngle = 0, sagittalAngle = 0, isGoodPosture = true }) {
  const glowColor = isGoodPosture ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)'
  const accentColor = isGoodPosture ? '#10b981' : '#ef4444'

  return (
    <div className="w-full h-full relative rounded-xl overflow-hidden">
      {/* Status glow overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-10 rounded-xl transition-all duration-700"
        style={{ boxShadow: `0 0 60px ${glowColor} inset` }}
      />

      <Canvas
        camera={{ position: [0, 1.0, 3.0], fov: 45 }}
        shadows
        className="w-full h-full"
      >
        <ambientLight intensity={0.6} />
        <directionalLight intensity={1.2} position={[5, 6, 5]} castShadow />
        <directionalLight intensity={0.3} position={[-5, 3, -5]} />
        <pointLight intensity={1.0} position={[0, 2, 3]} color={accentColor} />

        <Suspense fallback={null}>
          <SpineSkeleton />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          target={[0, 0.3, 0]}
          maxDistance={6}
          minDistance={1.5}
        />
      </Canvas>
    </div>
  )
}
