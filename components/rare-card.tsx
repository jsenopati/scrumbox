import { PixelSvg } from "@/components/pixel-svg"
import { cardFaceArt, crackArt, sparkleArt } from "@/lib/card-pixels"
import type { Rarity } from "@/lib/card-rarities"
import type { PlayingCard } from "@/lib/playing-cards"
import styles from "./rare-card.module.css"

/** Position on the card, and when each one twinkles. */
const SPARKLES = [
  { left: "8%", top: "30%", animationDelay: "1s" },
  { left: "78%", top: "8%", animationDelay: "1.5s" },
  { left: "62%", top: "46%", animationDelay: "2.1s" },
  { left: "18%", top: "76%", animationDelay: "1.8s" },
  { left: "84%", top: "68%", animationDelay: "1.2s" },
]

/** Leans its card towards the mouse if the card is rare. */
export function CardTilt({
  rarity,
  children,
}: {
  rarity?: Rarity
  children: React.ReactNode
}) {
  return <div className={rarity && styles.tilt}>{children}</div>
}

export function CardFace({
  card,
  rarity,
}: {
  card: PlayingCard
  rarity?: Rarity
}) {
  return (
    <div
      className={`${styles.face} ${rarity ? styles[rarity] : ""}`}
      data-rarity={rarity}
    >
      <PixelSvg
        art={cardFaceArt(card)}
        className={`${styles.art} ${rarity ? "" : "drop-shadow-lg"}`}
      />
      {rarity && (
        <>
          <span className={styles.tint} />
          <span className={styles.shine} />
        </>
      )}
      {rarity === "glass" && (
        <PixelSvg art={crackArt} className="absolute inset-0" />
      )}
      {(rarity === "foil" || rarity === "gold") &&
        SPARKLES.map((position) => (
          <span key={position.left} className={styles.sparkle} style={position}>
            <PixelSvg art={sparkleArt} width={7} height={7} />
          </span>
        ))}
    </div>
  )
}
