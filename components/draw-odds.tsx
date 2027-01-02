"use client"

import { useEffect, useState } from "react"
import { rarityInfo, type Rarity } from "@/lib/card-rarities"
import { DECK_SIZE } from "@/lib/playing-cards"

/** When each part appears, in ms after the draw. The card lands at 900. */
const CARD_AT = 1100
const RARITY_AT = 1800
const TOTAL_AT = 2600
const COUNT_MS = 1000
/** How long the percentage waits after the odds are complete. */
const PERCENT_PAUSE = 400

/** How unlikely a draw was, as the "13,250" in "1 in 13,250". */
export function totalOdds(rarity?: Rarity): number {
  return DECK_SIZE * (rarity ? rarityInfo[rarity].oneIn : 1)
}

/** The same odds as a percentage, such as "0.0075%". */
export function drawChance(rarity?: Rarity): string {
  return (1 / totalOdds(rarity)).toLocaleString("en-US", {
    style: "percent",
    maximumSignificantDigits: 2,
  })
}

/**
 * Shows the odds of a draw. Rare cards work it out step by step: the card's
 * odds, times the rarity's odds, then a total that counts up. The chance as a
 * percentage comes last.
 */
export function DrawOdds({ rarity }: { rarity?: Rarity }) {
  const percentAt = (rarity ? TOTAL_AT + COUNT_MS : CARD_AT) + PERCENT_PAUSE
  return (
    <div aria-hidden className="mt-1 font-bold tabular-nums">
      <div
        data-testid="odds"
        className="flex justify-center whitespace-nowrap text-base sm:text-xl"
      >
        <span
          className="animate-pop motion-reduce:animate-none"
          style={{ animationDelay: `${CARD_AT}ms` }}
        >
          1 in {DECK_SIZE}
        </span>
        {rarity && (
          <>
            <Step at={RARITY_AT}>× 1 in {rarityInfo[rarity].oneIn}</Step>
            <Step at={TOTAL_AT}>
              = 1 in <CountUp from={DECK_SIZE} to={totalOdds(rarity)} />
            </Step>
          </>
        )}
      </div>
      <p
        data-testid="chance"
        className="text-base/6 sm:text-lg/6 animate-pop motion-reduce:animate-none"
        style={{ animationDelay: `${percentAt}ms` }}
      >
        {drawChance(rarity)} chance of drawing!
      </p>
    </div>
  )
}

/** Widens from nothing, so the parts before it slide over to make room. */
function Step({ at, children }: { at: number; children: React.ReactNode }) {
  const style = { animationDelay: `${at}ms` }
  return (
    <span
      style={style}
      className="grid grid-cols-[1fr] animate-widen motion-reduce:animate-none"
    >
      <span className="min-w-0">
        <span
          style={style}
          className="inline-block pl-[0.5ch] animate-pop motion-reduce:animate-none"
        >
          {children}
        </span>
      </span>
    </span>
  )
}

function CountUp({ from, to }: { from: number; to: number }) {
  // This only renders after a click, never on the server.
  const [still] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  const [value, setValue] = useState(still ? to : from)

  useEffect(() => {
    if (still) return
    const start = performance.now() + TOTAL_AT
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(Math.max((now - start) / COUNT_MS, 0), 1)
      // Races ahead, then slows into the final number.
      setValue(Math.round(from + (to - from) * (1 - (1 - progress) ** 3)))
      if (progress < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [from, to, still])

  return (
    // The hidden final number holds the space, so nothing shifts as it counts.
    <span className="inline-grid *:col-start-1 *:row-start-1">
      <span className="invisible">{to.toLocaleString("en-US")}</span>
      <span className="text-left">{value.toLocaleString("en-US")}</span>
    </span>
  )
}
