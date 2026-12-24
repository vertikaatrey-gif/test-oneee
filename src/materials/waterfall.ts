import * as THREE from 'three'

/** Animated falling-water sheet: streaks of varied speed with soft edges. */
export function createWaterfallMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      float hash(float n) { return fract(sin(n) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        float a = hash(i.x + i.y * 57.0), b = hash(i.x + 1.0 + i.y * 57.0);
        float c = hash(i.x + (i.y + 1.0) * 57.0), d = hash(i.x + 1.0 + (i.y + 1.0) * 57.0);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }
      void main() {
        float col = floor(vUv.x * 46.0);
        float speed = 1.4 + hash(col) * 1.2;
        float streak = noise(vec2(vUv.x * 46.0, vUv.y * 3.0 + uTime * speed));
        streak = smoothstep(0.35, 0.95, streak);
        float fine = noise(vec2(vUv.x * 120.0, vUv.y * 9.0 + uTime * 3.2));
        float edge = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        float foam = smoothstep(0.12, 0.0, vUv.y);
        float a = (0.25 + 0.6 * streak + 0.25 * fine) * edge;
        a = max(a, foam * 0.8 * edge);
        vec3 c = mix(vec3(0.82, 0.88, 0.92), vec3(1.0, 0.97, 0.9), streak);
        gl_FragColor = vec4(c, a * 0.9);
      }`,
  })
}
