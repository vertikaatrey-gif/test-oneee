import { useStore } from '../state/store'

/** Reference image laid over the 3D view to compare edges (toggle with O). */
export function Overlay() {
  const on = useStore((s) => s.overlay)
  const opacity = useStore((s) => s.overlayOpacity)
  const setOpacity = useStore((s) => s.setOverlayOpacity)
  if (!on) return null
  return (
    <>
      <img
        src="./reference.png"
        alt=""
        style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', opacity, pointerEvents: 'none' }}
      />
      <label style={{ position: 'fixed', top: 12, right: 12, background: '#f4f2ee', padding: '6px 10px', fontSize: 13, color: '#2b2b2b' }}>
        Overlay{' '}
        <input type="range" min={0} max={1} step={0.05} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
      </label>
    </>
  )
}
