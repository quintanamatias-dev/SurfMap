import { useCallback, useRef } from 'react'

interface Props {
  /** Numeric hours in the forecast (e.g. [3, 5, 7, 9, 11, 13, 15, 17, 19, 21]) */
  hours: number[]
  /** Index of the currently selected hour */
  selectedIndex: number
  /** Called with the new index when the user picks a different hour */
  onChange: (index: number) => void
}

/** Formats a number as a zero-padded hour string: 3 → "03h" */
function fmt(h: number): string {
  return `${String(h).padStart(2, '0')}h`
}

/**
 * Horizontal pill-row hour selector.
 *
 * Accessibility:
 *  - role="listbox" on the container with aria-label
 *  - Each pill is role="option" with aria-selected
 *  - ArrowLeft/ArrowRight keys cycle the selection (keyboard accessible)
 *  - Home/End jump to first/last
 */
export function TimeSlider({ hours, selectedIndex, onChange }: Props) {
  const listRef = useRef<HTMLDivElement>(null)

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!hours.length) return
      let next = selectedIndex

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          next = (selectedIndex + 1) % hours.length
          break
        case 'ArrowLeft':
        case 'ArrowUp':
          next = (selectedIndex - 1 + hours.length) % hours.length
          break
        case 'Home':
          next = 0
          break
        case 'End':
          next = hours.length - 1
          break
        default:
          return
      }

      e.preventDefault()
      onChange(next)

      // Move focus to the newly selected pill
      const pill = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]')[next]
      pill?.focus()
    },
    [hours.length, onChange, selectedIndex],
  )

  return (
    <div className="time-slider-bar">
      <div
        ref={listRef}
        role="listbox"
        aria-label="Select forecast hour"
        aria-orientation="horizontal"
        tabIndex={0}
        className="time-slider-inner"
        onKeyDown={handleKeyDown}
      >
        {hours.map((h, i) => {
          const selected = i === selectedIndex
          return (
            <button
              key={h}
              role="option"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              className={`time-pill ${selected ? 'time-pill--selected' : 'time-pill--idle'}`}
              onClick={() => onChange(i)}
            >
              {fmt(h)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
