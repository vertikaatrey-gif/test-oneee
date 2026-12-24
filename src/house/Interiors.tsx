import { Block } from './helpers'
import { curtain, furniture, interiorWall } from '../materials/materials'

/** A shallow, warmly lit room seen through glass. */
export function Room({
  x0, x1, y0, y1, z0, z1, curtains = true, sofa = false,
}: {
  x0: number; x1: number; y0: number; y1: number; z0: number; z1: number
  curtains?: boolean; sofa?: boolean
}) {
  const w = x1 - x0
  const inset = 0.02
  const panels = curtains ? Math.max(2, Math.round(w / 2.5)) : 0
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} material={interiorWall}>
        <boxGeometry args={[w - inset, y1 - y0 - inset, z1 - z0 - inset]} />
      </mesh>
      {Array.from({ length: panels }, (_, i) => {
        const cx = x0 + (w * (i + 0.5)) / panels
        return <Block key={i} x0={cx - 0.35} x1={cx + 0.35} y0={y0 + 0.05} y1={y1 - 0.1} z0={z1 - 0.35} z1={z1 - 0.3} material={curtain} cast={false} />
      })}
      {sofa && (
        <group>
          <Block x0={x0 + 2} x1={x0 + 5.6} y0={y0} y1={y0 + 0.45} z0={z0 + 2.2} z1={z0 + 3.2} material={furniture} cast={false} />
          <Block x0={x0 + 2} x1={x0 + 5.6} y0={y0} y1={y0 + 0.85} z0={z0 + 2} z1={z0 + 2.3} material={furniture} cast={false} />
          <Block x0={x0 + 6} x1={x0 + 7.2} y0={y0} y1={y0 + 0.45} z0={z0 + 3.5} z1={z0 + 4.4} material={furniture} cast={false} />
        </group>
      )}
    </group>
  )
}
