import * as THREE from 'three'
import { CONCRETE } from '../house/dimensions'

/** One texture tile = 2 x 2 formwork panels. */
const TILE_W = CONCRETE.panelW * 2
const TILE_H = CONCRETE.panelH * 2

function makeConcreteTexture(): THREE.CanvasTexture {
  const W = 1024
  const H = Math.round((W * TILE_H) / TILE_W)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!

  // Base tone with per-panel variation and soft mottling.
  g.fillStyle = '#d8d4ce'
  g.fillRect(0, 0, W, H)
  const pw = W / 2
  const ph = H / 2
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const v = 200 + Math.floor(rnd() * 30)
      g.fillStyle = `rgba(${v},${v - 3},${v - 8},0.55)`
      g.fillRect(i * pw, j * ph, pw, ph)
    }
  for (let k = 0; k < 2600; k++) {
    const x = rnd() * W
    const y = rnd() * H
    const r = 2 + rnd() * 22
    const d = rnd() < 0.5 ? 0 : 255
    g.fillStyle = `rgba(${d},${d},${d},${0.012 + rnd() * 0.03})`
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  // Faint vertical staining streaks.
  for (let k = 0; k < 40; k++) {
    const x = rnd() * W
    const grad = g.createLinearGradient(0, 0, 0, H * (0.2 + rnd() * 0.5))
    grad.addColorStop(0, 'rgba(90,85,78,0.08)')
    grad.addColorStop(1, 'rgba(90,85,78,0)')
    g.fillStyle = grad
    g.fillRect(x, 0, 2 + rnd() * 6, H)
  }
  // Panel joints.
  g.fillStyle = 'rgba(70,66,60,0.55)'
  for (let i = 0; i <= 2; i++) g.fillRect(i * pw - 1.5, 0, 3, H)
  for (let j = 0; j <= 2; j++) g.fillRect(0, j * ph - 1.5, W, 3)
  // Tie holes: 4 x 2 per panel.
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++)
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 2; b++) {
          const x = i * pw + pw * (0.125 + a * 0.25)
          const y = j * ph + ph * (0.25 + b * 0.5)
          g.fillStyle = 'rgba(55,50,45,0.85)'
          g.beginPath()
          g.arc(x, y, 4.2, 0, Math.PI * 2)
          g.fill()
          g.fillStyle = 'rgba(255,255,255,0.25)'
          g.beginPath()
          g.arc(x + 1, y + 1.5, 4.2, 0, Math.PI)
          g.fill()
        }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

/**
 * Fair-faced concrete with world-space triplanar mapping, so panels are the
 * same size on every surface and never stretch.
 */
export function createConcreteMaterial(color: string): THREE.MeshStandardMaterial {
  const tex = makeConcreteTexture()
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0 })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.tConcrete = { value: tex }
    shader.uniforms.uTile = { value: new THREE.Vector2(1 / TILE_W, 1 / TILE_H) }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTriPos;\nvarying vec3 vTriNormal;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec4 triWorld = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
          vTriNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
        #else
          vec4 triWorld = modelMatrix * vec4(transformed, 1.0);
          vTriNormal = normalize(mat3(modelMatrix) * normal);
        #endif
        vTriPos = triWorld.xyz;`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform sampler2D tConcrete;\nuniform vec2 uTile;\nvarying vec3 vTriPos;\nvarying vec3 vTriNormal;',
      )
      .replace(
        '#include <map_fragment>',
        `vec3 triW = pow(abs(normalize(vTriNormal)), vec3(6.0));
        triW /= (triW.x + triW.y + triW.z);
        vec3 tcx = texture2D(tConcrete, vTriPos.zy * uTile).rgb;
        vec3 tcy = texture2D(tConcrete, vTriPos.xz * uTile).rgb;
        vec3 tcz = texture2D(tConcrete, vTriPos.xy * uTile).rgb;
        diffuseColor.rgb *= (tcx * triW.x + tcy * triW.y + tcz * triW.z) * 1.15;`,
      )
  }
  mat.customProgramCacheKey = () => 'triplanar-concrete'
  return mat
}
