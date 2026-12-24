import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { bark, leaf } from '../materials/materials'
import { rng } from '../util/random'

export interface Crown {
  c: [number, number, number]
  r: [number, number, number]
  count: number
}

const leafGeo = (() => {
  const s = new THREE.Shape()
  s.moveTo(0, -0.18)
  s.quadraticCurveTo(0.16, 0, 0, 0.2)
  s.quadraticCurveTo(-0.16, 0, 0, -0.18)
  return new THREE.ShapeGeometry(s, 2)
})()

const PALETTE = ['#5f7a2e', '#7c9436', '#4b6526', '#93a845', '#6d8a30', '#3f5a22']

/** Trunk along a curve plus instanced leaves filling ellipsoidal crowns. */
export function Tree({
  trunk, radius = 0.25, crowns, seed = 1, leafScale = 1, sway = 1,
}: {
  trunk: [number, number, number][]; radius?: number; crowns: Crown[]
  seed?: number; leafScale?: number; sway?: number
}) {
  const trunkGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(trunk.map((p) => new THREE.Vector3(...p)))
    const g = new THREE.TubeGeometry(curve, 24, radius, 8, false)
    // Taper the tube towards its end.
    const p = g.attributes.position as THREE.BufferAttribute
    const pts = curve.getSpacedPoints(24)
    for (let i = 0; i < p.count; i++) {
      const seg = Math.floor(i / 9)
      const c = pts[Math.min(seg, 24)]
      const t = 1 - 0.65 * (seg / 24)
      p.setXYZ(i, c.x + (p.getX(i) - c.x) * t, c.y + (p.getY(i) - c.y) * t, c.z + (p.getZ(i) - c.z) * t)
    }
    g.computeVertexNormals()
    return g
  }, [trunk, radius])

  const total = crowns.reduce((a, c) => a + c.count, 0)
  const ref = useRef<THREE.InstancedMesh>(null)
  const group = useRef<THREE.Group>(null)

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const r = rng(seed * 977 + 13)
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    const col = new THREE.Color()
    let i = 0
    for (const cr of crowns) {
      for (let k = 0; k < cr.count; k++) {
        // Bias points towards the crown surface for a leafy shell.
        let x = 0, y = 0, z = 0, d = 2
        while (d > 1) { x = r() * 2 - 1; y = r() * 2 - 1; z = r() * 2 - 1; d = x * x + y * y + z * z }
        const s = 0.55 + 0.45 * Math.sqrt(r())
        const n = Math.sqrt(d) || 1
        x = (x / n) * s; y = (y / n) * s; z = (z / n) * s
        e.set(r() * Math.PI * 2, r() * Math.PI * 2, r() * Math.PI * 2)
        q.setFromEuler(e)
        const sc = (0.8 + r() * 0.7) * leafScale
        m.compose(new THREE.Vector3(cr.c[0] + x * cr.r[0], cr.c[1] + y * cr.r[1], cr.c[2] + z * cr.r[2]), q, new THREE.Vector3(sc, sc, sc))
        mesh.setMatrixAt(i, m)
        col.set(PALETTE[Math.floor(r() * PALETTE.length)]).offsetHSL(0, 0, (r() - 0.5) * 0.08)
        mesh.setColorAt(i, col)
        i++
      }
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [crowns, seed, leafScale])

  // Gentle wind sway of the whole crown.
  const phase = useMemo(() => rng(seed)() * 10, [seed])
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime + phase
    ref.current.rotation.z = Math.sin(t * 0.7) * 0.004 * sway
    ref.current.rotation.x = Math.sin(t * 0.53) * 0.003 * sway
  })

  return (
    <group ref={group}>
      <mesh geometry={trunkGeo} material={bark} castShadow receiveShadow />
      <instancedMesh ref={ref} args={[leafGeo, leaf, total]} castShadow receiveShadow frustumCulled={false} />
    </group>
  )
}
