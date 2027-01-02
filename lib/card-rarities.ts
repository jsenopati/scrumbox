export const RARITIES = [
  "foil",
  "holographic",
  "gold",
  "vintage",
  "glass",
  "polychrome",
  "negative",
] as const
export type Rarity = (typeof RARITIES)[number]

/** `oneIn` is the chance per draw: 15 means about one draw in 15. */
export const rarityInfo: Record<
  Rarity,
  { name: string; oneIn: number; meaning: string }
> = {
  foil: {
    name: "Foil",
    oneIn: 15,
    meaning: "Extra lucky: this one counts double.",
  },
  holographic: {
    name: "Holographic",
    oneIn: 40,
    meaning: "Look again: ask someone else how they see it.",
  },
  gold: {
    name: "Gold",
    oneIn: 75,
    meaning: "The Midas touch: whatever you touch this week turns to gold.",
  },
  vintage: {
    name: "Vintage",
    oneIn: 75,
    meaning: "Draw from the past: your experience already has the answer.",
  },
  glass: {
    name: "Glass",
    oneIn: 75,
    meaning: "Be transparent: share something you’re stuck on.",
  },
  polychrome: {
    name: "Polychrome",
    oneIn: 100,
    meaning: "Wild card: all four suits are with you.",
  },
  negative: {
    name: "Negative",
    oneIn: 250,
    meaning: "The power of no: say no to one thing this week.",
  },
}

/** Most draws are ordinary and return undefined. */
export function rollRarity(roll: number = Math.random()): Rarity | undefined {
  let limit = 0
  return RARITIES.find((rarity) => {
    limit += 1 / rarityInfo[rarity].oneIn
    return roll < limit
  })
}
