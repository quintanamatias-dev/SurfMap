/**
 * Builds the inner HTML string for a Leaflet DivIcon arrow marker.
 *
 * Design:
 *   ┌─────────────────┐
 *   │   ↑ (rotated)   │  ← SVG arrow rotated by CSS transform
 *   │   11° · N       │  ← degree number + cardinal label below
 *   └─────────────────┘
 *
 * The arrow points in the direction the wind/swell is TRAVELLING TO
 * (rotation already pre-computed by `degreesToArrowRotation`).
 *
 * @param rotationDeg - CSS rotation angle in degrees (use degreesToArrowRotation)
 * @param dirDeg      - Original meteorological degree (displayed as number)
 * @param label       - Cardinal label (e.g. "NNE", "SE")
 * @param speed       - Speed string with unit (e.g. "9 kn" or "1.7 m")
 * @param color       - CSS color for the arrow and label (e.g. "#60a5fa" blue)
 */
export function buildArrowHTML(
  rotationDeg: number,
  dirDeg: number,
  label: string,
  speed: string,
  color: string,
): string {
  return `
    <div class="surf-arrow-icon" style="color: ${color};">
      <div class="arrow-svg" style="transform: rotate(${rotationDeg}deg); line-height: 0;">
        <svg
          width="28"
          height="28"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <!-- Arrow shaft -->
          <line x1="14" y1="24" x2="14" y2="6" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
          <!-- Arrow head (pointing up in default 0° orientation) -->
          <polyline points="8,12 14,4 20,12" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
        </svg>
      </div>
      <div class="arrow-label" style="color: ${color};">
        ${dirDeg}° ${label}
      </div>
      <div class="arrow-label" style="color: ${color}; opacity: 0.85;">
        ${speed}
      </div>
    </div>
  `.trim()
}
