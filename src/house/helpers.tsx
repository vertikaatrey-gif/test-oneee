import { useMemo } from 'react'
import * as THREE from 'three'
import { concrete, frame, glass } from '../materials/materials'

type V2 = [number, number]

/** Axis-aligned box given by its min/max corners. */
export function Block({
  x0, x1, y0, y1, z0, z1, material = concrete, cast = true,
}: {
  x0: number; x1: number; y0: number; y1: number; z0: number; z1: number
  material?: THREE.Material; cast?: boolean
}) {
  return (
    <mesh
      position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]}
      material={material}
      castShadow={cast}
      receiveShadow
    >
      <boxGeometry args={[Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)]} />
    </mesh>
  )
}

function toShape(points: V2[], holes: V2[][] = []): THREE.Shape {
  const s = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b)))
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([a, b]) => new THREE.Vector2(a, b))))
  return s
}

/** Front-elevation profile (x, y) extruded from zBack to zFront. */
export function ElevationSolid({
  points, holes, zBack, zFront, material = concrete, shape,
}: {
  points?: V2[]; holes?: V2[][]; zBack: number; zFront: number
  material?: THREE.Material; shape?: THREE.Shape
}) {
  const geo = useMemo(() => {
    const s = shape ?? toShape(points ?? [], holes)
    const g = new THREE.ExtrudeGeometry(s, { depth: zFront - zBack, bevelEnabled: false, curveSegments: 48 })
    g.translate(0, 0, zBack)
    return g
  }, [points, holes, zBack, zFront, shape])
  return <mesh geometry={geo} material={material} castShadow receiveShadow />
}

/** Side-elevation profile (z, y) extruded from x0 to x1. */
export function SideSolid({
  shape, x0, x1, material = concrete,
}: { shape: THREE.Shape; x0: number; x1: number; material?: THREE.Material }) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false, curveSegments: 32 })
    // local (z, y, depth) -> world (x, y, z): rotate so shape-x maps to world z.
    g.rotateY(-Math.PI / 2)
    g.translate(x1, 0, 0)
    return g
  }, [shape, x0, x1])
  return <mesh geometry={geo} material={material} castShadow receiveShadow />
}

/** Plan shape given in world (x, z), extruded upward from y0 to y1. */
export function planGeometry(shape: THREE.Shape, y0: number, y1: number, segments = 48) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false, curveSegments: segments })
  // Shape uses (x, -z). Rotating -90deg about X maps (x, y, d) -> (x, d, -y).
  g.rotateX(-Math.PI / 2)
  g.translate(0, y0, 0)
  return g
}

export function planShape(points: V2[]): THREE.Shape {
  return toShape(points.map(([x, z]) => [x, -z] as V2))
}

/** A glazed bay: glass pane plus slim black frame and mullions. */
export function Glazing({
  x0, x1, y0, y1, z, mullions,
}: { x0: number; x1: number; y0: number; y1: number; z: number; mullions: number }) {
  const w = x1 - x0
  const h = y1 - y0
  const f = 0.06
  const bars = []
  for (let i = 0; i <= mullions; i++) {
    const x = x0 + (w * i) / mullions
    bars.push(<Block key={i} x0={x - f / 2} x1={x + f / 2} y0={y0} y1={y1} z0={z - f} z1={z + f / 2} material={frame} />)
  }
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, (y0 + y1) / 2, z]} material={glass} renderOrder={2}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {bars}
      <Block x0={x0} x1={x1} y0={y1 - f} y1={y1} z0={z - f} z1={z + f / 2} material={frame} />
      <Block x0={x0} x1={x1} y0={y0} y1={y0 + f} z0={z - f} z1={z + f / 2} material={frame} />
    </group>
  )
}
