import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, OrbitControls, Sky } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { HERO } from '../house/dimensions'
import { House } from '../house/House'
import { Site } from '../site/Site'
import { useStore } from '../state/store'

/** Direction towards the golden-hour sun: low, upper left, in front of the facade. */
const SUN_DIR = new THREE.Vector3(-0.55, 0.42, 0.72).normalize()
const SUN_TARGET = new THREE.Vector3(-2, 4, 0)
const HERO_TARGET = new THREE.Vector3(HERO.position[0], HERO.position[1], 0)

function Lighting() {
  const light = useRef<THREE.DirectionalLight>(null)
  const { scene } = useThree()
  useEffect(() => {
    const l = light.current
    if (!l) return
    l.target.position.copy(SUN_TARGET)
    scene.add(l.target)
    return () => { scene.remove(l.target) }
  }, [scene])
  const pos = SUN_TARGET.clone().addScaledVector(SUN_DIR, 70)
  return (
    <>
      <directionalLight
        ref={light}
        position={pos}
        intensity={3.0}
        color="#ffd7a8"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={10}
        shadow-camera-far={160}
      />
      <hemisphereLight args={['#e4dccf', '#9a8a70', 0.55]} />
    </>
  )
}

/**
 * Hero camera with a shifted lens. The shift is eased out once the visitor
 * starts orbiting, and eased back in when they return to the hero view.
 */
function CameraRig() {
  const controls = useRef<OrbitControlsImpl>(null)
  const { camera, size } = useThree()
  const shift = useRef(1)
  const hero = useRef(true)
  const heroRequest = useStore((s) => s.heroRequest)
  const reduced = useRef(typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    camera.position.set(...HERO.position)
    controls.current?.target.copy(HERO_TARGET)
    controls.current?.update()
    hero.current = true
  }, [heroRequest, camera])

  useFrame(({ clock }, dt) => {
    const cam = camera as THREE.PerspectiveCamera
    const aspect = size.width / size.height
    // Keep the whole house in frame on narrower screens by widening the FOV.
    const tan0 = Math.tan(THREE.MathUtils.degToRad(HERO.fov / 2))
    const tan = aspect < HERO.refAspect ? (tan0 * HERO.refAspect) / aspect : tan0
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tan))
    shift.current = THREE.MathUtils.damp(shift.current, hero.current ? 1 : 0, 4, dt)
    const s = shift.current * HERO.shift * (tan0 / tan)
    if (shift.current > 0.001) cam.setViewOffset(size.width, size.height, 0, -s * size.height, size.width, size.height)
    else { cam.clearViewOffset(); cam.aspect = aspect }
    cam.updateProjectionMatrix()
    if (hero.current && !reduced.current) {
      const t = clock.elapsedTime
      cam.position.x = HERO.position[0] + Math.sin(t * 0.12) * 0.12
      cam.position.y = HERO.position[1] + Math.sin(t * 0.09) * 0.04
    }
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={6}
      maxDistance={95}
      maxPolarAngle={Math.PI / 2}
      onStart={() => { hero.current = false }}
    />
  )
}

export function Scene() {
  const sunPos = SUN_DIR.clone().multiplyScalar(100)
  return (
    <>
      <Sky sunPosition={sunPos} turbidity={4} rayleigh={1.2} mieCoefficient={0.004} mieDirectionalG={0.85} />
      <Environment resolution={256} frames={1} environmentIntensity={0.4}>
        <Sky sunPosition={sunPos} turbidity={4} rayleigh={1.2} />
      </Environment>
      <Lighting />
      <CameraRig />
      <House />
      <Site />
    </>
  )
}
