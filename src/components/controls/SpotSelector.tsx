import { useState, useRef, useEffect } from 'react'
import type { SpotConfig } from '../../data/spots'

interface Props {
  spots: SpotConfig[]
  selectedId: string
  onChange: (id: string) => void
  disabled: boolean
}

/**
 * Floating glass pill that shows the current spot name.
 * Clicking opens a small dropdown list of all available spots.
 * Click-outside closes the dropdown.
 */
export function SpotSelector({ spots, selectedId, onChange, disabled }: Props) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const selected = spots.find(s => s.id === selectedId) ?? spots[0]

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!open) return
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  function handleToggle() {
    if (!disabled) setOpen(o => !o)
  }

  function handleSelect(id: string) {
    onChange(id)
    setOpen(false)
  }

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      {/* Trigger pill */}
      <button
        className="glass-card"
        onClick={handleToggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        style={{
          padding: '8px 14px',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.6 : 1,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          border: 'none',
          color: 'white',
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        <span>🏄</span>
        <span>{selected.name}</span>
        {disabled ? (
          // Simple CSS spinner while loading
          <span
            style={{
              width: 10,
              height: 10,
              border: '2px solid rgba(255,255,255,0.3)',
              borderTopColor: 'white',
              borderRadius: '50%',
              animation: 'spin 0.7s linear infinite',
              display: 'inline-block',
            }}
          />
        ) : (
          <span style={{ opacity: 0.6, fontSize: 10 }}>{open ? '▲' : '▼'}</span>
        )}
      </button>

      {/* Dropdown list */}
      {open && !disabled && (
        <div
          className="glass-card"
          role="listbox"
          aria-label="Select surf spot"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            marginTop: 6,
            minWidth: 180,
            overflow: 'hidden',
          }}
        >
          {spots.map(spot => (
            <button
              key={spot.id}
              role="option"
              aria-selected={spot.id === selectedId}
              onClick={() => handleSelect(spot.id)}
              style={{
                display: 'block',
                width: '100%',
                padding: '10px 14px',
                background:
                  spot.id === selectedId ? 'rgba(255,255,255,0.15)' : 'transparent',
                border: 'none',
                color: 'white',
                fontSize: 13,
                textAlign: 'left',
                cursor: 'pointer',
                fontWeight: spot.id === selectedId ? 600 : 400,
              }}
            >
              {spot.id === selectedId ? '✓ ' : '  '}
              {spot.name}
            </button>
          ))}
        </div>
      )}

      {/* Spinner keyframe — injected once */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
