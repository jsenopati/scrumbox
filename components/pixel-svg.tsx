import { CARD_HEIGHT, CARD_WIDTH, type PixelArt } from "@/lib/card-pixels"

/** Each pixel of the art is `--pixel` wide, so it always stays crisp. */
export function PixelSvg({
  art,
  width = CARD_WIDTH,
  height = CARD_HEIGHT,
  className = "",
}: {
  art: PixelArt
  width?: number
  height?: number
  className?: string
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{
        width: `calc(var(--pixel) * ${width})`,
        height: `calc(var(--pixel) * ${height})`,
      }}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden
    >
      {art.map(({ color, d }) => (
        <path key={color} fill={color} d={d} />
      ))}
    </svg>
  )
}
