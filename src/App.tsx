import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { HERO, CONCRETE } from './house/dimensions'
import { Scene } from './scene/Scene'
import { BottomBar } from './ui/BottomBar'
import { Overlay } from './ui/Overlay'
import { useStore } from './state/store'
import { concrete } from './materials/materials'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export function App() {
  const [webgl] = useState(hasWebGL)
  const finish = useStore((s) => s.finish)
  useEffect(() => { concrete.color.set(CONCRETE.finishes[finish]) }, [finish])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'o' || e.key === 'O') useStore.getState().toggleOverlay()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!webgl) {
    return (
      <div style={{ height: '100%', display: 'grid', placeItems: 'center', background: '#222', color: '#eee' }}>
        <div style={{ textAlign: 'center' }}>
          <img src="./reference.png" alt="Concrete villa" style={{ maxWidth: '90vw' }} />
          <p>Your browser does not support WebGL, so the 3D model cannot be shown.</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div style={{ position: 'fixed', inset: 0 }}>
        <Canvas
          shadows="soft"
          dpr={[1, 2]}
          gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.85 }}
          camera={{ position: [...HERO.position], fov: HERO.fov, near: 0.3, far: 600 }}
        >
          <Scene />
        </Canvas>
      </div>
      <Overlay />
      <BottomBar />
    </>
  )
}
