import { ConditionBadge } from './ConditionBadge'
import { isOffshore } from '../../utils/compass'
import type { ForecastHour } from '../../types/forecast'

interface Props {
  /** The forecast hour slice currently selected */
  currentHour: ForecastHour
  /** ISO date string of the forecast day (e.g. "2026-04-12") */
  date: string
  /** Beach orientation in degrees — used to detect offshore wind */
  beachOrientation: number
}

/** Formats an hour number as "03h", "15h", etc. */
function formatHour(h: number): string {
  return `${String(h).padStart(2, '0')}h`
}

/** Formats an ISO date string as "Sun Apr 12" */
function formatDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

/**
 * Floating glass card that shows wind and swell conditions for the selected
 * forecast hour.  Updates reactively as `currentHour` changes from AppShell.
 */
export function ForecastPanel({ currentHour, date, beachOrientation }: Props) {
  const { wind, swell, hour } = currentHour

  const offshore = isOffshore(wind.dir, beachOrientation)
  // Onshore: wind comes FROM the sea (roughly facing same direction as beach)
  const diffToFacing = Math.abs(((wind.dir - beachOrientation + 180 + 360) % 360) - 180)
  const onshore = diffToFacing <= 45

  const conditionVariant = offshore ? 'offshore' : onshore ? 'onshore' : 'neutral'
  const conditionLabel    = offshore ? 'offshore 🤙' : onshore ? 'onshore 😬' : 'cross-shore'

  return (
    <div className="glass-card p-4 min-w-[220px] max-w-xs select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-white/90 tracking-wide">
          {formatDate(date)} · {formatHour(hour)}
        </span>
        <ConditionBadge label={conditionLabel} variant={conditionVariant} />
      </div>

      {/* Divider */}
      <div className="border-t border-white/10 mb-3" />

      {/* Wind */}
      <div className="flex items-start gap-2 mb-2">
        <span className="text-lg leading-none" aria-hidden="true">💨</span>
        <div>
          <div className="text-xs text-white/50 uppercase tracking-widest mb-0.5">Wind</div>
          <div className="text-sm font-medium text-white">
            {wind.dir}° {wind.dirLabel} · {wind.speed} {wind.unit}
          </div>
        </div>
      </div>

      {/* Swell */}
      <div className="flex items-start gap-2">
        <span className="text-lg leading-none" aria-hidden="true">🌊</span>
        <div>
          <div className="text-xs text-white/50 uppercase tracking-widest mb-0.5">Swell</div>
          <div className="text-sm font-medium text-white">
            {swell.dir}° {swell.dirLabel} · {swell.height}{swell.unit} · {swell.period}s
          </div>
        </div>
      </div>
    </div>
  )
}
