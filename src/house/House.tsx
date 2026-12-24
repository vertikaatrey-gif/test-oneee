import { useMemo } from 'react'
import * as THREE from 'three'
import * as D from './dimensions'
import { roofUnder } from './dimensions'
import { Block, ElevationSolid, Glazing, SideSolid, planGeometry, planShape } from './helpers'
import { Roof } from './Roof'
import { Basin } from './Basin'
import { Room } from './Interiors'
import { concrete, shadowGap, lightStrip, glass, frame } from '../materials/materials'

/** Tiny overlap so walls tuck into the roof slab instead of leaving a gap. */
const TUCK = 0.05

function UpperLeftBlock() {
  const b = D.UPPER_LEFT
  const top = (x: number) => roofUnder(x) + TUCK
  const profile = useMemo<[number, number][]>(
    () => [[b.x0, b.y0], [b.x1, b.y0], [b.x1, top(b.x1)], [D.ROOF.leftX, top(D.ROOF.leftX)], [b.x0, top(D.ROOF.leftX)]],
    [],
  )
  const slitHole = useMemo<[number, number][][]>(
    () => [[[b.slit.x0, b.slit.y0], [b.slit.x1, b.slit.y0], [b.slit.x1, b.slit.y1], [b.slit.x0, b.slit.y1]]],
    [],
  )
  const skinBack = b.zFront - b.skin
  return (
    <group>
      <ElevationSolid points={profile} zBack={b.zBack} zFront={skinBack} />
      <ElevationSolid points={profile} holes={slitHole} zBack={skinBack} zFront={b.zFront} />
      {/* Warm light glowing inside the slit window. */}
      <Block x0={b.slit.x0} x1={b.slit.x1} y0={b.slit.y0} y1={b.slit.y1} z0={skinBack - 0.02} z1={skinBack + 0.01} material={lightStrip} cast={false} />
      {b.joints.map((x) => (
        <Block key={x} x0={x - b.jointWidth / 2} x1={x + b.jointWidth / 2} y0={b.slit.y1} y1={top(x) - 0.4} z0={b.zFront - 0.03} z1={b.zFront + 0.004} material={shadowGap} cast={false} />
      ))}
    </group>
  )
}

function LeftFin() {
  const f = D.LEFT_FIN
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(f.zFront, f.y0)
    s.lineTo(f.zFront, f.y1)
    s.lineTo(f.zBack, f.y1)
    s.lineTo(f.zBack, f.y0)
    s.closePath()
    for (const a of f.arches) {
      const r = (a.zFront - a.zBack) / 2
      const c = (a.zFront + a.zBack) / 2
      const floor = f.y0 + 0.02
      const spring = floor + a.height - r
      const h = new THREE.Path()
      h.moveTo(a.zBack, floor)
      h.lineTo(a.zFront, floor)
      h.lineTo(a.zFront, spring)
      h.absarc(c, spring, r, 0, Math.PI, false)
      h.lineTo(a.zBack, floor)
      s.holes.push(h)
    }
    return s
  }, [])
  return <SideSolid shape={shape} x0={f.x0} x1={f.x1} />
}

function CentralBay() {
  const e = D.ENTRANCE_GLAZING
  const u = D.UPPER_CENTRAL_GLAZING
  const h = D.ENTRANCE_HEAD
  const uTop = roofUnder(u.x0)
  return (
    <group>
      <Glazing x0={e.x0} x1={e.x1} y0={e.y0} y1={e.y1} z={e.z} mullions={3} />
      {[-1.2, 1.2].map((x) => (
        <Block key={x} x0={x - 0.05} x1={x + 0.05} y0={0.2} y1={e.y1 - 0.2} z0={-0.6} z1={-0.5} material={lightStrip} cast={false} />
      ))}
      <Room x0={e.x0} x1={e.x1} y0={0} y1={e.y1} z0={-6} z1={e.z} curtains={false} />
      <Block x0={h.x0} x1={h.x1} y0={h.y0} y1={h.y1} z0={h.z} z1={0.25} />
      <Glazing x0={u.x0} x1={u.x1} y0={u.y0} y1={uTop} z={u.z} mullions={4} />
      <Room x0={u.x0} x1={u.x1} y0={u.y0} y1={uTop} z0={-6} z1={u.z} />
      {/* Side returns tying the recessed bay to the facade. */}
      <Block x0={D.UPPER_RIGHT_WALL.x0} x1={D.UPPER_RIGHT_WALL.x0 + 0.1} y0={h.y0} y1={roofUnder(2.5) + TUCK} z0={u.z} z1={0} />
    </group>
  )
}

function LivingRoom() {
  const g = D.LIVING_GLAZING
  const p = D.LIVING_PIER
  return (
    <group>
      <Block x0={p.x0} x1={p.x1} y0={-0.5} y1={p.y1} z0={p.z - p.depth} z1={p.z} />
      <Glazing x0={g.x0} x1={g.x1} y0={g.y0} y1={g.y1} z={g.z} mullions={7} />
      <Room x0={g.x0} x1={g.x1} y0={g.y0} y1={D.UPPER_LEFT.y0} z0={-6.5} z1={g.z} sofa />
      {/* Carport back glazing. */}
      <Glazing x0={-15.5} x1={D.CARPORT.x1} y0={-0.5} y1={D.UPPER_LEFT.y0} z={-7.2} mullions={3} />
      <Room x0={-15.5} x1={D.CARPORT.x1} y0={-0.5} y1={D.UPPER_LEFT.y0} z0={-7.9} z1={-7.2} curtains={false} />
    </group>
  )
}

function RightWing() {
  const g = D.RIGHT_GROUND
  const f = D.RIGHT_FIRST
  const w = D.UPPER_RIGHT_WALL
  const bal = D.BALCONY
  const can = D.CANOPY

  const balconyGeo = useMemo(() => {
    const pts: [number, number][] = []
    const n = 40
    for (let i = 0; i <= n; i++) {
      const t = i / n
      pts.push([bal.x0 + (bal.x1 - bal.x0) * t, bal.frontEnds + (bal.frontMid - bal.frontEnds) * Math.sin(Math.PI * t)])
    }
    pts.push([bal.x1, bal.zBack], [bal.x0, bal.zBack])
    return planGeometry(planShape(pts), bal.y0, bal.y1)
  }, [])

  const canopyGeo = useMemo(() => {
    const s = new THREE.Shape([
      new THREE.Vector2(can.x0, can.y1 - 0.04),
      new THREE.Vector2(can.x0 + can.taper, can.y0),
      new THREE.Vector2(can.x1, can.y0),
      new THREE.Vector2(can.x1, can.y1),
      new THREE.Vector2(can.x0, can.y1),
    ])
    const geo = new THREE.ExtrudeGeometry(s, { depth: can.zFront - can.zBack, bevelEnabled: false })
    geo.translate(0, 0, can.zBack)
    // Slant the front edge in plan: shallow at the pointed left end, deep at right.
    const p = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      if (p.getZ(i) > 0) {
        const t = (p.getX(i) - can.x0) / (can.x1 - can.x0)
        p.setZ(i, can.zFrontLeft + (can.zFront - can.zFrontLeft) * t)
      }
    }
    geo.computeVertexNormals()
    return geo
  }, [])

  const tb = D.TERRACE_BACK
  return (
    <group>
      {g.piers.map((p) => <Block key={p.x0} x0={p.x0} x1={p.x1} y0={g.y0} y1={g.y1} z0={g.z - g.depth} z1={g.z} />)}
      {g.windows.map((p) => (
        <group key={p.x0}>
          <Glazing x0={p.x0} x1={p.x1} y0={g.y0} y1={g.y1} z={g.z - 0.1} mullions={2} />
          <Room x0={p.x0} x1={p.x1} y0={g.y0} y1={g.y1} z0={-5} z1={g.z - 0.1} />
        </group>
      ))}
      <mesh geometry={balconyGeo} material={concrete} castShadow receiveShadow />
      {f.piers.map((p) => <Block key={p.x0} x0={p.x0} x1={p.x1} y0={f.y0} y1={f.y1} z0={f.z - f.depth} z1={f.z} />)}
      {f.windows.map((p) => (
        <group key={p.x0}>
          <Glazing x0={p.x0} x1={p.x1} y0={f.winY0} y1={f.winY1} z={f.z - 0.1} mullions={2} />
          <Room x0={p.x0} x1={p.x1} y0={f.winY0} y1={f.winY1} z0={-5} z1={f.z - 0.1} />
        </group>
      ))}
      <ElevationSolid
        points={[[w.x0, w.y0], [w.x1, w.y0], [w.x1, roofUnder(w.x1) + TUCK], [w.x0, roofUnder(w.x0) + TUCK]]}
        zBack={w.z - w.depth}
        zFront={w.z}
      />
      <mesh geometry={canopyGeo} material={concrete} castShadow receiveShadow />
      {/* Set-back terrace wall with glazing under the open roof gap. */}
      <Glazing x0={w.x1} x1={tb.x1} y0={can.y1} y1={10.4} z={tb.z} mullions={5} />
      <Room x0={w.x1} x1={tb.x1} y0={can.y1} y1={10.4} z0={-7} z1={tb.z} />
      <ElevationSolid
        points={[[w.x1, 10.4], [tb.x1, 10.4], [tb.x1, roofUnder(tb.x1) + TUCK], [w.x1, roofUnder(w.x1) + TUCK]]}
        zBack={tb.z - 0.4}
        zFront={tb.z}
      />
      <Block x0={D.RIGHT_FIN.x0} x1={D.RIGHT_FIN.x1} y0={D.RIGHT_FIN.y0 - 0.5} y1={D.RIGHT_FIN.y1} z0={D.RIGHT_FIN.zBack} z1={D.RIGHT_FIN.zFront} />
    </group>
  )
}

function Shell() {
  const top = roofUnder(D.ROOF.leftX) + TUCK
  const bz = D.BACK_Z
  return (
    <group>
      <Block x0={D.CARPORT.x1} x1={D.PLINTH.x1} y0={D.PLINTH.y0} y1={D.PLINTH.y1} z0={D.PLINTH.zBack} z1={D.PLINTH.zFront} />
      <ElevationSolid
        points={[[D.UPPER_LEFT.x0, -0.5], [D.RIGHT_FIN.x1, -0.5], [D.RIGHT_FIN.x1, roofUnder(D.RIGHT_FIN.x1) + TUCK], [D.ROOF.leftX, top], [D.UPPER_LEFT.x0, top]]}
        zBack={bz}
        zFront={bz + D.REAR_WALL.thickness}
      />
      {/* Rear glazing so the back is not a blind wall. */}
      <mesh position={[0, 2.2, bz - 0.01]} rotation={[0, Math.PI, 0]} material={glass}>
        <planeGeometry args={[10, 3.6]} />
      </mesh>
      <Block x0={-5} x1={5} y0={0.4} y1={0.44} z0={bz - 0.04} z1={bz} material={frame} />
    </group>
  )
}

export function House() {
  return (
    <group>
      <Shell />
      <LeftFin />
      <UpperLeftBlock />
      <LivingRoom />
      <CentralBay />
      <RightWing />
      <Basin />
      <Roof />
    </group>
  )
}
