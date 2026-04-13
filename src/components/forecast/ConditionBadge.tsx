interface Props {
  label: string
  variant: 'offshore' | 'onshore' | 'neutral'
}

const VARIANT_CLASSES: Record<Props['variant'], string> = {
  offshore: 'bg-emerald-600 text-white',
  onshore:  'bg-orange-500 text-white',
  neutral:  'bg-gray-600 text-white',
}

/**
 * Small inline badge for surf-condition hints.
 *
 * - offshore → green  (good: wind blowing from land toward sea)
 * - onshore  → orange (bad:  wind blowing from sea toward land)
 * - neutral  → gray   (cross-shore or unknown)
 */
export function ConditionBadge({ label, variant }: Props) {
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold tracking-wide ${VARIANT_CLASSES[variant]}`}
    >
      {label}
    </span>
  )
}
