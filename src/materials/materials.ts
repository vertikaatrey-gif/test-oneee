import * as THREE from 'three'
import { CONCRETE } from '../house/dimensions'
import { createConcreteMaterial } from './concrete'

/** Shared material instances. The concrete colour is changed live by the finish picker. */
export const concrete = createConcreteMaterial(CONCRETE.finishes.warm)

export const glass = new THREE.MeshPhysicalMaterial({
  color: '#f3e6cf',
  transparent: true,
  opacity: 0.22,
  roughness: 0.04,
  metalness: 0.1,
  envMapIntensity: 1.4,
  depthWrite: false,
})

export const frame = new THREE.MeshStandardMaterial({ color: '#1b1b1c', roughness: 0.45, metalness: 0.6 })
export const shadowGap = new THREE.MeshStandardMaterial({ color: '#2a2724', roughness: 1 })

export const interiorWall = new THREE.MeshStandardMaterial({
  color: '#d8b98c',
  emissive: '#ffb562',
  emissiveIntensity: 0.55,
  roughness: 0.9,
  side: THREE.BackSide,
})
export const curtain = new THREE.MeshStandardMaterial({
  color: '#f1e4cc',
  emissive: '#ffcf8f',
  emissiveIntensity: 0.45,
  roughness: 1,
})
export const lightStrip = new THREE.MeshBasicMaterial({ color: '#ffd59a' })
export const ledRing = new THREE.MeshBasicMaterial({ color: '#ffcb7a' })
export const furniture = new THREE.MeshStandardMaterial({ color: '#e9dcc6', roughness: 0.9, emissive: '#5a3c1a', emissiveIntensity: 0.25 })
export const soil = new THREE.MeshStandardMaterial({ color: '#3c3227', roughness: 1 })
export const stone = new THREE.MeshStandardMaterial({ color: '#aaa59d', roughness: 0.9 })
export const rock = new THREE.MeshStandardMaterial({ color: '#c7c1b8', roughness: 0.85, flatShading: true })
export const carPaint = new THREE.MeshPhysicalMaterial({ color: '#0c0c0e', roughness: 0.25, metalness: 0.6, clearcoat: 1 })
export const carGlass = new THREE.MeshStandardMaterial({ color: '#111418', roughness: 0.1, metalness: 0.8 })
export const tyre = new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.9 })
export const bark = new THREE.MeshStandardMaterial({ color: '#4a3a2c', roughness: 1 })
export const leaf = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: THREE.DoubleSide })
export const grass = new THREE.MeshStandardMaterial({ color: '#4d5a32', roughness: 1 })
