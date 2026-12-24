import { useState } from 'react'
import { useStore, type Finish } from '../state/store'

const btn: React.CSSProperties = {
  background: 'transparent',
  border: '1px solid #c9c5be',
  color: '#2b2b2b',
  padding: '6px 12px',
  fontSize: 13,
  cursor: 'pointer',
  fontFamily: 'inherit',
}

export function BottomBar() {
  const [open, setOpen] = useState(true)
  const { roofLifted, finish, overlay, toggleRoof, setFinish, toggleOverlay, goHero } = useStore()
  const finishes: Finish[] = ['warm', 'light', 'charcoal']
  return (
    <div
      data-ui="bar"
      style={{
        position: 'fixed', left: '50%', bottom: 12, transform: 'translateX(-50%)',
        background: '#f4f2ee', color: '#2b2b2b', display: 'flex', gap: 8, padding: 8,
        alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '95vw',
        boxShadow: '0 1px 4px rgba(0,0,0,0.2)', fontSize: 13,
      }}
    >
      <button style={btn} onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Hide' : 'Menu'}</button>
      {open && (
        <>
          <button style={btn} onClick={goHero}>Hero view</button>
          <button style={btn} onClick={toggleRoof} aria-pressed={roofLifted}>{roofLifted ? 'Lower roof' : 'Lift roof'}</button>
          <span>Concrete:</span>
          {finishes.map((f) => (
            <button key={f} style={{ ...btn, background: f === finish ? '#2b2b2b' : 'transparent', color: f === finish ? '#f4f2ee' : '#2b2b2b' }} onClick={() => setFinish(f)} aria-pressed={f === finish}>
              {f}
            </button>
          ))}
          <button style={btn} onClick={toggleOverlay} aria-pressed={overlay} title="Toggle with the O key">Compare photo</button>
        </>
      )}
    </div>
  )
}
