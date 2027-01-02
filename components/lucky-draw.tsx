"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import { DrawOdds, drawChance, totalOdds } from "@/components/draw-odds"
import { PixelSvg } from "@/components/pixel-svg"
import { CardFace, CardTilt } from "@/components/rare-card"
import { DECK_HEIGHT, cardBackArt, cardDeckArt } from "@/lib/card-pixels"
import {
  RARITIES,
  rarityInfo,
  rollRarity,
  type Rarity,
} from "@/lib/card-rarities"
import {
  SUITS,
  cardName,
  shuffledDeck,
  suitFortunes,
  type PlayingCard,
  type Quote,
} from "@/lib/playing-cards"

interface Draw {
  /** Counts up, so each draw replays the animation. */
  id: number
  card: PlayingCard
  rarity?: Rarity
  quote: Quote
  /** Cards left to draw before the deck is shuffled again. */
  rest: PlayingCard[]
}

function nextDraw(previous: Draw | null): Draw {
  const deck = previous?.rest.length ? previous.rest : shuffledDeck()
  const [card, ...rest] = deck
  const quotes = suitFortunes[card.suit].quotes.filter(
    (quote) => quote !== previous?.quote,
  )
  return {
    id: (previous?.id ?? 0) + 1,
    card,
    rarity: pickRarity(),
    quote: quotes[Math.floor(Math.random() * quotes.length)],
    rest,
  }
}

/** In development, ?rarity=foil on the presenter forces a rarity, or "none". */
function pickRarity(): Rarity | undefined {
  if (process.env.NODE_ENV === "development") {
    const forced = new URLSearchParams(window.location.search).get("rarity")
    if (forced) return RARITIES.find((rarity) => rarity === forced)
  }
  return rollRarity()
}

/** Sets how far the mouse is from the middle of the screen, from -1 to 1. */
function followMouse(event: PointerEvent<HTMLElement>) {
  const { style } = event.currentTarget
  const x = (event.clientX / window.innerWidth) * 2 - 1
  const y = (event.clientY / window.innerHeight) * 2 - 1
  style.setProperty("--tilt-x", x.toFixed(3))
  style.setProperty("--tilt-y", y.toFixed(3))
}

const allTaglines = `This week, ${SUITS.map((suit) =>
  suitFortunes[suit].tagline.replace("This week, ", "").replace("!", ""),
).join(", ")}!`

export function LuckyDraw({
  active,
  onDraw,
}: {
  active: boolean
  onDraw: (rarity?: Rarity) => void
}) {
  const [draw, setDraw] = useState<Draw | null>(null)
  const deckRef = useRef<HTMLButtonElement>(null)

  // Lets space and Enter draw a card without clicking first. There's no focus
  // ring, since this is the only thing on the slide that can have focus.
  useEffect(() => {
    if (active) deckRef.current?.focus({ preventScroll: true })
  }, [active])

  const rare = draw?.rarity && rarityInfo[draw.rarity]

  return (
    <div
      onPointerMove={followMouse}
      className="flex flex-col items-center gap-4 text-center [--pixel:3px] sm:[--pixel:4px]"
    >
      <div className="flex min-h-26 items-end justify-center">
        {draw ? (
          <div
            key={draw.id}
            className="animate-reveal motion-reduce:animate-none"
          >
            <blockquote className="text-xl sm:text-3xl font-bold text-balance">
              “{draw.quote.text}”
            </blockquote>
            <p className="mt-1 text-sm sm:text-lg text-base-content/60">
              — {draw.quote.by}
            </p>
          </div>
        ) : (
          <h2 className="text-3xl sm:text-5xl font-bold">
            Draw your lucky card
          </h2>
        )}
      </div>

      <div className="relative flex justify-center">
        <button
          ref={deckRef}
          type="button"
          onClick={(event) => {
            // A click anywhere else changes slides.
            event.stopPropagation()
            const next = nextDraw(draw)
            setDraw(next)
            onDraw(next.rarity)
          }}
          aria-label={draw ? "Draw another card" : "Draw a card"}
          className={`cursor-pointer rounded-field outline-none transition-transform duration-300 motion-reduce:transition-none ${draw ? "-translate-x-[55%]" : ""}`}
        >
          <PixelSvg
            art={cardDeckArt}
            height={DECK_HEIGHT}
            className={`transition-transform hover:-translate-y-2 active:translate-y-0 motion-reduce:transition-none ${draw ? "" : "animate-sway motion-reduce:animate-none"}`}
          />
        </button>

        {draw && (
          <div
            key={draw.id}
            className="pointer-events-none absolute left-1/2 top-0 perspective-distant"
          >
            <CardTilt rarity={draw.rarity}>
              <div className="grid translate-x-[5%] transform-3d animate-pull-card motion-reduce:animate-none *:col-start-1 *:row-start-1">
                <CardFace card={draw.card} rarity={draw.rarity} />
                <PixelSvg
                  art={cardBackArt}
                  className="rotate-y-180 backface-hidden"
                />
              </div>
            </CardTilt>
          </div>
        )}
      </div>

      <div className="min-h-30" aria-live="polite">
        {draw ? (
          <div
            key={draw.id}
            className="animate-reveal motion-reduce:animate-none"
          >
            <p className="sr-only">
              {draw.quote.text} {draw.quote.by}. Odds: 1 in{" "}
              {totalOdds(draw.rarity).toLocaleString("en-US")}, a{" "}
              {drawChance(draw.rarity)} chance.
            </p>
            {draw.rarity === "polychrome" ? (
              <p className="text-lg sm:text-2xl font-bold text-balance">
                {allTaglines}
              </p>
            ) : (
              <p className="text-xl sm:text-3xl font-bold">
                {suitFortunes[draw.card.suit].tagline}
              </p>
            )}
            <p className="text-sm sm:text-lg text-base-content/60">
              {rare ? (
                <>
                  <strong className="text-base-content">
                    {rare.name} {cardName(draw.card)}.
                  </strong>{" "}
                  {rare.meaning}
                </>
              ) : (
                cardName(draw.card)
              )}
            </p>
            <DrawOdds rarity={draw.rarity} />
          </div>
        ) : (
          <p className="text-lg sm:text-2xl text-base-content/60">
            Click the deck or press space
          </p>
        )}
      </div>
    </div>
  )
}
