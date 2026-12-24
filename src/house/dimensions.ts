// All dimensions in metres. +X right, +Y up, +Z towards the viewer.
// y = 0 is the ground-floor plinth, z = 0 the main ground-floor glazing line.
// Values come from docs/BRIEF.md and are tuned against reference/house.png.

export const HERO = {
  position: [-2.25, 1.6, 40] as const,
  fov: 32.5,
  refAspect: 1690 / 931,
  shift: 0.253,
}

export const BACK_Z = -8
export const GLAZING_Z = 0

export const ROOF = {
  leftX: -16,
  rightTipX: 13.5,
  backRightX: 14.5,
  leftY: 10.6,
  rightY: 11.7,
  frontLeftZ: 1.5,
  frontTipZ: 7,
  backZ: -8,
  thickness: 0.35,
  oculus: { x: 0.1, z: 0.4, r: 2.5 },
  liftHeight: 9,
}
const ROOF_SLOPE = (ROOF.rightY - ROOF.leftY) / (ROOF.rightTipX - ROOF.leftX)
/** Height of the roof's top surface at a given x. */
export const roofTop = (x: number) =>
  ROOF.leftY + ROOF_SLOPE * (Math.max(ROOF.leftX, x) - ROOF.leftX)
/** Height of the roof soffit (underside) at a given x. */
export const roofUnder = (x: number) => roofTop(x) - ROOF.thickness

export const LEFT_FIN = {
  x0: -19.6, x1: -18.0, y0: -0.5, y1: 10.1, zFront: 2, zBack: -8,
  arches: [
    { zFront: 1.5, zBack: -2.9, height: 2.9 },
    { zFront: -3.8, zBack: -6.2, height: 2.5 },
  ],
}

export const UPPER_LEFT = {
  x0: -18.0, x1: -2.3, y0: 4.5, y1: 10.25, zFront: 1, zBack: -8,
  skin: 0.4,
  joints: [-13.8, -9.9, -6.0],
  jointWidth: 0.06,
  slit: { x0: -17.0, x1: -4.4, y0: 6.0, y1: 6.3, recess: 0.35 },
}

export const LIVING_PIER = { x0: -12.0, x1: -10.2, y0: 0, y1: 4.5, z: 0.3, depth: 0.8 }
export const LIVING_GLAZING = { x0: -10.2, x1: -1.8, y0: 0, y1: 4.4, z: 0 }
export const ENTRANCE_GLAZING = { x0: -1.8, x1: 1.8, y0: 0, y1: 5.6, z: 0 }
export const UPPER_CENTRAL_GLAZING = { x0: -2.3, x1: 2.5, y0: 6.3, z: -1 }
export const UPPER_RIGHT_WALL = { x0: 2.4, x1: 5.8, y0: 5.8, z: 0, depth: 0.6 }
export const ENTRANCE_HEAD = { x0: -2.3, x1: 2.4, y0: 5.6, y1: 6.3, z: -1 }

export const RIGHT_GROUND = {
  y0: 0, y1: 4.4, z: 0, depth: 0.6,
  piers: [ { x0: 1.8, x1: 4.0 }, { x0: 5.9, x1: 6.7 }, { x0: 10.4, x1: 13.0 } ],
  windows: [ { x0: 4.0, x1: 5.9 }, { x0: 6.7, x1: 10.4 } ],
}
export const RIGHT_FIRST = {
  y0: 5.8, y1: 7.8, winY0: 5.9, winY1: 7.8, z: 0, depth: 0.6,
  piers: [ { x0: 5.8, x1: 6.7 }, { x0: 10.4, x1: 11.3 } ],
  windows: [ { x0: 6.7, x1: 10.4 }, { x0: 11.3, x1: 13.0 } ],
}
export const BALCONY = { x0: 1.7, x1: 16.5, y0: 4.4, y1: 5.8, zBack: -0.5, frontEnds: 1.1, frontMid: 2.0 }
export const CANOPY = { x0: 2.8, x1: 12.4, y0: 7.8, y1: 8.4, zFront: 2.5, zFrontLeft: 1.4, zBack: -3, taper: 3.5 }
export const TERRACE_BACK = { x0: 2.5, x1: 13.0, z: -3 }
export const RIGHT_FIN = { x0: 13.0, x1: 14.6, y0: 0, y1: 9.7, zFront: 1, zBack: -8 }

export const PLINTH = { x0: -18, x1: 14.6, y0: -0.6, y1: 0, zFront: 1, zBack: -8 }
export const REAR_WALL = { thickness: 0.3 }

export const BASIN = {
  x: -0.2, z: 5.5,
  topR: 4.0, topY: 6.4,
  bottomR: 3.3, bottomY: 5.4,
  wall: 0.25,
  neck: { width: 3, zBack: -1, thickness: 0.4 },
  ledR: 3.05,
}
export const BASIN_TREE = { x: -0.2, z: 3.2, baseY: 6.1, topY: 10.9, leanZ: -2.3 }

export const WATERFALL = { width: 1.0, topY: 5.4 }
export const ROCK_BOWL = { x: -0.2, z: 5.5, width: 3.9, height: 1.9 }

export const CARPORT = { x0: -18, x1: -12, zBack: -8 }
export const CARS = [
  { x: -16.4, z: -1.2, rot: 0.35 },
  { x: -13.6, z: -2.4, rot: 0.2 },
]

export const POOL = { x0: -14, x1: 10.5, z0: 1, z1: 19.5, waterY: -0.6, floorY: -1.2 }
export const FORECOURT_Y = -0.5
export const SLABS = {
  x0: -7, x1: -1.6, thickness: 0.25,
  items: [
    { zFront: 18, zBack: 14.6, top: -0.35, x0: -7.0, x1: -2.6 },
    { zFront: 13, zBack: 9.8, top: -0.25, x0: -6.4, x1: -2.2 },
    { zFront: 9, zBack: 5.4, top: -0.12, x0: -5.6, x1: -2.3 },
    { zFront: 4, zBack: 1.0, top: 0, x0: -5.0, x1: -1.6 },
  ],
}
export const BOULDER = { x: 5.2, z: 15, width: 3.3, height: 1.3 }
export const RIGHT_BOUNDARY = {
  x: 10.5, thickness: 0.45, z0: 1, z1: 20, yBackTop: 3.1, yFrontTop: 4.0,
  opening: { z0: 6, z1: 12, y0: 0, y1: 1.9 },
}
export const LEFT_BOUNDARY = { x0: -34, x1: -19.6, z: -1.5, height: 4.5, canopyDepth: 3 }

export const CONCRETE = {
  panelW: 1.8,
  panelH: 0.9,
  finishes: { warm: '#c2b6a7', light: '#dcd8d1', charcoal: '#6a6763' },
}
