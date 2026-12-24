import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ROOF, roofUnder } from './dimensions'
import { planGeometry, planShape } from './helpers'
import { concrete } from '../materials/materials'
import { useStore } from '../state/store'

/** One thin tilted blade of concrete with a circular oculus. */
export function Roof() {
  const geo = useMemo(() => {
    const shape = planShape([
      [ROOF.leftX, ROOF.frontLeftZ],
      [ROOF.rightTipX, ROOF.frontTipZ],
      [ROOF.backRightX, ROOF.backZ],
      [ROOF.leftX, ROOF.backZ],
    ])
    const hole = new THREE.Path()
    hole.absarc(ROOF.oculus.x, -ROOF.oculus.z, ROOF.oculus.r, 0, Math.PI * 2, true)
    shape.holes.push(hole)
    const g = planGeometry(shape, 0, ROOF.thickness, 96)
    // Shear the flat slab so its underside follows the tilted roof plane.
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + roofUnder(p.getX(i)))
    g.computeVertexNormals()
    return g
  }, [])

  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    const target = useStore.getState().roofLifted ? ROOF.liftHeight : 0
    if (ref.current) ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, target, 3, dt)
  })
  return <mesh ref={ref} name="Roof" geometry={geo} material={concrete} castShadow receiveShadow />
}
