import { useMemo } from 'react'
import * as THREE from 'three'
import { BOULDER, POOL, ROCK_BOWL } from '../house/dimensions'
import { rock, stone } from '../materials/materials'
import { noise3 } from '../util/random'

/** Hollowed rock bowl with a broken rim, built as a displaced lathe. */
function rockBowlGeometry() {
  const R = ROCK_BOWL.width / 2
  const H = ROCK_BOWL.height
  const profile = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(R * 0.55, 0),
    new THREE.Vector2(R * 0.8, H * 0.35),
    new THREE.Vector2(R * 0.97, H * 0.75),
    new THREE.Vector2(R, H),
    new THREE.Vector2(R * 0.78, H * 0.92),
    new THREE.Vector2(R * 0.5, H * 0.62),
    new THREE.Vector2(0.01, H * 0.55),
  ]
  const g = new THREE.LatheGeometry(profile, 22).toNonIndexed()
  const p = g.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const ang = Math.atan2(v.z, v.x)
    const n = noise3(v.x * 1.3 + 4, v.y * 1.3, v.z * 1.3)
    const rad = Math.hypot(v.x, v.z)
    if (rad > 0.05) {
      const k = 1 + n * 0.16
      v.x *= k
      v.z *= k
    }
    // Irregular broken rim.
    if (v.y > H * 0.7) v.y -= (0.5 + 0.5 * Math.sin(ang * 3 + 1.2)) * 0.45 * (v.y / H) + Math.abs(n) * 0.25
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

function boulderGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 3).toNonIndexed()
  const p = g.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n = noise3(v.x * 1.7, v.y * 1.7 + 9, v.z * 1.7)
    v.multiplyScalar(1 + n * 0.22)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

export function Rocks() {
  const bowl = useMemo(rockBowlGeometry, [])
  const boulder = useMemo(boulderGeometry, [])
  return (
    <group>
      <mesh position={[ROCK_BOWL.x, POOL.waterY + 0.1, ROCK_BOWL.z]} material={stone} receiveShadow>
        <cylinderGeometry args={[ROCK_BOWL.width * 0.62, ROCK_BOWL.width * 0.62, 0.2, 48]} />
      </mesh>
      <mesh geometry={bowl} position={[ROCK_BOWL.x, POOL.waterY + 0.2, ROCK_BOWL.z]} material={rock} castShadow receiveShadow />
      <mesh
        geometry={boulder}
        position={[BOULDER.x, POOL.waterY + 0.15, BOULDER.z]}
        scale={[BOULDER.width / 2, BOULDER.height, BOULDER.width / 3]}
        rotation={[0, 0.3, 0]}
        material={rock}
        castShadow
        receiveShadow
      />
    </group>
  )
}
