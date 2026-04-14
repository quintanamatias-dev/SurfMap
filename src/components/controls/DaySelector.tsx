interface Props {
  /** ISO date strings for each forecast day (e.g. ["2026-04-12", "2026-04-13"]) */
  days: string[]
  /** Index of the currently selected day */
  selectedIndex: number
  /** Called with the new index when the user picks a different day */
  onChange: (index: number) => void
}

/** Formats an ISO date string as "Sun Apr 12" */
function formatDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

/**
 * Horizontal day selector bar that sits above the TimeSlider.
 * Matches the glass aesthetic of the rest of the UI.
 */
export function DaySelector({ days, selectedIndex, onChange }: Props) {
  if (days.length <= 1) return null

  return (
    <div
      style={{
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '8px 12px',
        display: 'flex',
        gap: 6,
        overflowX: 'auto',
        scrollbarWidth: 'none',
      }}
    >
      {days.map((day, i) => {
        const selected = i === selectedIndex
        return (
          <button
            key={day}
            onClick={() => onChange(i)}
            className={`time-pill ${selected ? 'time-pill--selected' : 'time-pill--idle'}`}
          >
            {formatDate(day)}
          </button>
        )
      })}
    </div>
  )
}
