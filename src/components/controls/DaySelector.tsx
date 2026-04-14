import { useCallback, useRef } from 'react'

interface Props {
  days: string[]        // ISO date strings e.g. ["2026-04-14", "2026-04-15"]
  selectedIndex: number
  onChange: (index: number) => void
}

function formatDay(iso: string): string {
  const d = new Date(iso + 'T12:00:00') // noon avoids UTC midnight timezone shift
  return d.toLocaleDateString('en-US', { weekday: 'short' }) + ' ' + d.getDate()
  // "2026-04-14" → "Tue 14"
}

export function DaySelector({ days, selectedIndex, onChange }: Props) {
  // If only 1 day (or none), don't render anything
  if (days.length <= 1) return null

  const listRef = useRef<HTMLDivElement>(null)

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!days.length) return
      let next = selectedIndex
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          next = (selectedIndex + 1) % days.length
          break
        case 'ArrowLeft':
        case 'ArrowUp':
          next = (selectedIndex - 1 + days.length) % days.length
          break
        case 'Home': next = 0; break
        case 'End': next = days.length - 1; break
        default: return
      }
      e.preventDefault()
      onChange(next)
      const pill = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]')[next]
      pill?.focus()
    },
    [days.length, onChange, selectedIndex],
  )

  return (
    <div className="time-slider-bar" style={{ paddingBottom: '6px', paddingTop: '6px' }}>
      <div
        ref={listRef}
        role="listbox"
        aria-label="Select forecast day"
        aria-orientation="horizontal"
        tabIndex={0}
        className="time-slider-inner"
        onKeyDown={handleKeyDown}
      >
        {days.map((iso, i) => {
          const selected = i === selectedIndex
          return (
            <button
              key={iso}
              role="option"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              className={`time-pill ${selected ? 'time-pill--selected' : 'time-pill--idle'}`}
              onClick={() => onChange(i)}
            >
              {formatDay(iso)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
