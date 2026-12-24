import { useMemo } from 'react'
import * as THREE from 'three'
import { MeshReflectorMaterial } from '@react-three/drei'
import * as D from '../house/dimensions'
import { Block, SideSolid } from '../house/helpers'
import { Tree, type Crown } from './Tree'
import { Rocks } from './Rocks'
import { carGlass, carPaint, concrete, grass, stone, tyre } from '../materials/materials'
import { rng } from '../util/random'

const G = D.FORECOURT_Y
const BASE = -1.3

function Ground() {
  const p = D.POOL
  return (
    <group>
      <Block x0={-80} x1={80} y0={BASE} y1={G} z0={p.z1} z1={80} material={stone} cast={false} />
      <Block x0={-80} x1={p.x0} y0={BASE} y1={G} z0={-80} z1={p.z1} material={stone} cast={false} />
      <Block x0={p.x1} x1={80} y0={BASE} y1={G} z0={-80} z1={p.z1} material={stone} cast={false} />
      <Block x0={p.x0} x1={p.x1} y0={BASE} y1={G} z0={-80} z1={p.z0} material={stone} cast={false} />
      <Block x0={-80} x1={80} y0={G} y1={G + 0.01} z0={-80} z1={-22} material={grass} cast={false} />
      <Block x0={p.x0} x1={p.x1} y0={BASE} y1={p.floorY} z0={p.z0} z1={p.z1} material={stone} cast={false} />
    </group>
  )
}

function Pool() {
  const p = D.POOL
  return (
    <mesh position={[(p.x0 + p.x1) / 2, p.waterY, (p.z0 + p.z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[p.x1 - p.x0, p.z1 - p.z0]} />
      <MeshReflectorMaterial
        resolution={1024}
        mirror={0.6}
        mixBlur={0.4}
        mixStrength={1.1}
        blur={[80, 30]}
        color="#0e1416"
        metalness={0.7}
        roughness={0.25}
      />
    </mesh>
  )
}

function SteppingSlabs() {
  const s = D.SLABS
  return (
    <group>
      {s.items.map((it) => (
        <group key={it.zFront}>
          <Block x0={it.x0} x1={it.x1} y0={it.top - s.thickness} y1={it.top} z0={it.zBack} z1={it.zFront} />
          {/* Recessed support gives the floating shadow gap. */}
          <Block x0={it.x0 + 0.4} x1={it.x1 - 0.4} y0={D.POOL.floorY} y1={it.top - s.thickness} z0={it.zBack + 0.4} z1={it.zFront - 0.4} material={stone} cast={false} />
        </group>
      ))}
    </group>
  )
}

function Boundary() {
  const b = D.RIGHT_BOUNDARY
  const shape = useMemo(() => {
    const s = new THREE.Shape([
      new THREE.Vector2(b.z0, BASE),
      new THREE.Vector2(b.z1, BASE),
      new THREE.Vector2(b.z1, b.yFrontTop),
      new THREE.Vector2(b.z0, b.yBackTop),
    ])
    s.holes.push(new THREE.Path([
      new THREE.Vector2(b.opening.z0, G + 0.01),
      new THREE.Vector2(b.opening.z0, b.opening.y1),
      new THREE.Vector2(b.opening.z1, b.opening.y1),
      new THREE.Vector2(b.opening.z1, G + 0.01),
    ]))
    return s
  }, [])
  const l = D.LEFT_BOUNDARY
  return (
    <group>
      <SideSolid shape={shape} x0={b.x} x1={b.x + b.thickness} />
      <Block x0={l.x0} x1={l.x1} y0={G} y1={l.height} z0={l.z - 0.4} z1={l.z} />
      <Block x0={l.x0} x1={l.x1} y0={l.height - 0.25} y1={l.height} z0={l.z} z1={l.z + l.canopyDepth} />
      <Block x0={l.x0} x1={l.x0 + 0.4} y0={G} y1={l.height} z0={l.z - 6} z1={l.z} />
    </group>
  )
}

function Car({ x, z, rot }: { x: number; z: number; rot: number }) {
  const wheels: [number, number][] = [[1.45, 0.82], [-1.45, 0.82], [1.45, -0.82], [-1.45, -0.82]]
  return (
    <group position={[x, G, z]} rotation={[0, Math.PI / 2 + rot, 0]}>
      <mesh position={[0, 0.62, 0]} material={carPaint} castShadow>
        <boxGeometry args={[4.9, 0.62, 1.86]} />
      </mesh>
      <mesh position={[-0.25, 1.15, 0]} material={carGlass} castShadow>
        <boxGeometry args={[2.7, 0.5, 1.6]} />
      </mesh>
      {wheels.map(([wx, wz]) => (
        <mesh key={`${wx}${wz}`} position={[wx, 0.34, wz]} rotation={[Math.PI / 2, 0, 0]} material={tyre}>
          <cylinderGeometry args={[0.34, 0.34, 0.24, 20]} />
        </mesh>
      ))}
    </group>
  )
}

/** Low shrub clumps scattered over an area. */
function Shrubs({ x0, x1, z0, z1, y, count, seed, height = 0.7 }: { x0: number; x1: number; z0: number; z1: number; y: number; count: number; seed: number; height?: number }) {
  const crowns = useMemo<Crown[]>(() => {
    const r = rng(seed)
    return Array.from({ length: count }, () => ({
      c: [x0 + r() * (x1 - x0), y + height * 0.6, z0 + r() * (z1 - z0)] as [number, number, number],
      r: [0.6 + r() * 0.5, height * (0.6 + r() * 0.4), 0.6 + r() * 0.5] as [number, number, number],
      count: 160,
    }))
  }, [x0, x1, z0, z1, y, count, seed, height])
  return <Tree trunk={[[x0, y - 0.2, z0], [x0, y - 0.1, z0], [x0, y, z0]]} radius={0.01} crowns={crowns} seed={seed} leafScale={0.8} />
}

/** Vines hanging off the front of the balcony band. */
function HangingPlants() {
  const b = D.BALCONY
  const crowns = useMemo<Crown[]>(() => {
    const out: Crown[] = []
    for (let x = 8.6; x < b.x1 - 0.3; x += 0.9) {
      const t = (x - b.x0) / (b.x1 - b.x0)
      const z = b.frontEnds + (b.frontMid - b.frontEnds) * Math.sin(Math.PI * t) + 0.15
      out.push({ c: [x, b.y1 - 0.5, z], r: [0.5, 0.75, 0.15], count: 120 })
    }
    return out
  }, [])
  return <Tree trunk={[[9, 5, 0], [9, 5.01, 0], [9, 5.02, 0]]} radius={0.01} crowns={crowns} seed={21} leafScale={0.6} />
}

export function Site() {
  const c = D.CANOPY
  return (
    <group>
      <Ground />
      <Pool />
      <SteppingSlabs />
      <Boundary />
      <Rocks />
      {D.CARS.map((car) => <Car key={car.x} {...car} />)}
      {/* Fern island and planting beds. */}
      <Block x0={-15} x1={-9} y0={D.POOL.floorY} y1={-0.4} z0={1} z1={4.6} material={concrete} cast={false} />
      <Shrubs x0={-14.6} x1={-9.4} z0={1.4} z1={4.2} y={-0.4} count={9} seed={5} height={0.9} />
      <Block x0={-7.6} x1={-4.2} y0={D.POOL.floorY} y1={-0.35} z0={1} z1={3.4} material={concrete} cast={false} />
      <Block x0={5.8} x1={10.5} y0={D.POOL.floorY} y1={-0.35} z0={1} z1={4} material={concrete} cast={false} />
      <Shrubs x0={-11} x1={-4} z0={28} z1={33} y={G} count={10} seed={8} height={0.9} />
      <Shrubs x0={c.x0 + 3.5} x1={c.x1 - 0.5} z0={-2.5} z1={1.5} y={c.y1} count={7} seed={11} height={1.0} />
      <HangingPlants />

      {/* Small layered tree in front of the living room. */}
      <Tree seed={4} trunk={[[-5.8, -0.35, 2.2], [-5.6, 1.4, 2.0], [-5.2, 3.0, 2.2]]} radius={0.12}
        crowns={[
          { c: [-5.8, 1.6, 2.2], r: [1.3, 0.35, 1.0], count: 260 },
          { c: [-5.2, 2.5, 2.1], r: [1.5, 0.4, 1.1], count: 320 },
          { c: [-5.4, 3.4, 2.2], r: [1.1, 0.4, 0.9], count: 240 },
        ]} />
      {/* Wide bonsai-like tree in front of the right windows. */}
      <Tree seed={6} trunk={[[8.2, -0.35, 2.4], [8.0, 1.5, 2.6], [8.6, 2.8, 2.5]]} radius={0.2}
        crowns={[
          { c: [7.6, 3.2, 2.6], r: [2.4, 0.55, 1.4], count: 700 },
          { c: [9.4, 2.7, 2.4], r: [1.4, 0.45, 1.0], count: 300 },
        ]} />

      {/* Large framing tree, top-left. Its leaves cast the dappled shadows on the upper-left block. */}
      <Tree seed={7} trunk={[[-34, G, 16], [-28, 6, 13], [-22, 11, 10]]} radius={0.55}
        crowns={[
          { c: [-24, 13, 11], r: [5.5, 2.8, 3.5], count: 2600 },
          { c: [-15, 12.6, 8], r: [4.0, 2.0, 3.0], count: 1800 },
          { c: [-9, 14.2, 9], r: [3.5, 1.6, 2.5], count: 1000 },
          { c: [-29, 9, 13], r: [3.5, 3.0, 3.0], count: 1200 },
        ]} leafScale={1.6} sway={0.6} />
      {/* Framing tree, top-right. */}
      <Tree seed={9} trunk={[[25, G, 9], [22, 7, 7], [19, 12, 6]]} radius={0.45}
        crowns={[
          { c: [20, 13, 6], r: [4, 3, 3], count: 1500 },
          { c: [23, 9, 7], r: [3, 3, 3], count: 900 },
        ]} leafScale={1.5} />
      {/* Trees behind the house. */}
      {[[-24, -14], [-12, -16], [3, -17], [17, -14], [24, -4]].map(([x, z], i) => (
        <Tree key={i} seed={30 + i} trunk={[[x, G, z], [x + 0.3, 5, z], [x, 9, z]]} radius={0.4}
          crowns={[{ c: [x, 10, z], r: [5, 4, 4.5], count: 1400 }]} leafScale={1.6} />
      ))}
    </group>
  )
}
