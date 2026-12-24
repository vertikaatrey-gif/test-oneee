import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BASIN, BASIN_TREE, POOL, ROCK_BOWL, WATERFALL } from './dimensions'
import { Block } from './helpers'
import { concrete, ledRing, soil } from '../materials/materials'
import { createWaterfallMaterial } from '../materials/waterfall'
import { Tree } from '../site/Tree'

/** Floating inverted-cone basin with a tree, LED ring and waterfall. */
export function Basin() {
  const b = BASIN
  const geo = useMemo(() => {
    const w = b.wall
    const pts = [
      new THREE.Vector2(0.01, b.bottomY),
      new THREE.Vector2(b.bottomR, b.bottomY),
      new THREE.Vector2(b.topR, b.topY),
      new THREE.Vector2(b.topR - w, b.topY),
      new THREE.Vector2(b.bottomR - w * 0.6, b.bottomY + 0.3),
      new THREE.Vector2(0.01, b.bottomY + 0.3),
    ]
    return new THREE.LatheGeometry(pts, 96)
  }, [])
  const fallMat = useMemo(createWaterfallMaterial, [])
  useFrame((_, dt) => { fallMat.uniforms.uTime.value += dt })

  const fallTop = WATERFALL.topY
  const fallBottom = POOL.waterY + ROCK_BOWL.height * 0.55
  const tr = BASIN_TREE
  return (
    <group>
      <mesh geometry={geo} position={[b.x, 0, b.z]} material={concrete} castShadow receiveShadow />
      <mesh position={[b.x, b.topY - 0.12, b.z]} rotation={[-Math.PI / 2, 0, 0]} material={soil} receiveShadow>
        <circleGeometry args={[b.topR - b.wall, 64]} />
      </mesh>
      <mesh position={[b.x, b.bottomY - 0.01, b.z]} rotation={[Math.PI / 2, 0, 0]} material={ledRing}>
        <ringGeometry args={[b.ledR - 0.05, b.ledR + 0.05, 128]} />
      </mesh>
      {/* Concealed neck slab tying the basin back to the facade. */}
      <Block x0={b.x - b.neck.width / 2} x1={b.x + b.neck.width / 2} y0={b.bottomY + 0.3} y1={b.bottomY + 0.3 + b.neck.thickness} z0={b.neck.zBack} z1={b.z - 1} />
      <mesh position={[b.x, (fallTop + fallBottom) / 2, b.z]} material={fallMat} renderOrder={3}>
        <planeGeometry args={[WATERFALL.width, fallTop - fallBottom]} />
      </mesh>
      <Tree
        seed={3}
        trunk={[[tr.x, tr.baseY, tr.z], [tr.x + 0.2, 7.6, tr.z - 0.8], [tr.x + 0.1, 9.2, tr.z + tr.leanZ]]}
        radius={0.16}
        crowns={[
          { c: [tr.x + 0.2, 9.6, 0.9], r: [1.9, 1.3, 1.7], count: 900 },
          { c: [tr.x - 0.6, 8.3, 2.1], r: [1.3, 0.8, 1.1], count: 400 },
        ]}
        leafScale={0.9}
      />
    </group>
  )
}
