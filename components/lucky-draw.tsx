"use client"

import { useEffect, useRef, useState } from "react"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  DECK_HEIGHT,
  cardBackArt,
  cardDeckArt,
  cardFaceArt,
  type PixelArt,
} from "@/lib/card-pixels"
import {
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
    quote: quotes[Math.floor(Math.random() * quotes.length)],
    rest,
  }
}

/** Each pixel of the art is `--pixel` wide, so it always stays crisp. */
function PixelSvg({
  art,
  height = CARD_HEIGHT,
  className = "",
}: {
  art: PixelArt
  height?: number
  className?: string
}) {
  return (
    <svg
      viewBox={`0 0 ${CARD_WIDTH} ${height}`}
      style={{
        width: `calc(var(--pixel) * ${CARD_WIDTH})`,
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

export function LuckyDraw({ active }: { active: boolean }) {
  const [draw, setDraw] = useState<Draw | null>(null)
  const deckRef = useRef<HTMLButtonElement>(null)

  // Lets space and Enter draw a card without clicking first. There's no focus
  // ring, since this is the only thing on the slide that can have focus.
  useEffect(() => {
    if (active) deckRef.current?.focus({ preventScroll: true })
  }, [active])

  const fortune = draw && suitFortunes[draw.card.suit]

  return (
    <div className="flex flex-col items-center gap-6 text-center [--pixel:3px] sm:[--pixel:4px]">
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
            setDraw(nextDraw)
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
            <div className="grid translate-x-[5%] transform-3d animate-pull-card motion-reduce:animate-none">
              <PixelSvg
                art={cardFaceArt(draw.card)}
                className="col-start-1 row-start-1 backface-hidden drop-shadow-lg"
              />
              <PixelSvg
                art={cardBackArt}
                className="col-start-1 row-start-1 rotate-y-180 backface-hidden"
              />
            </div>
          </div>
        )}
      </div>

      <div className="min-h-16" aria-live="polite">
        {draw && fortune ? (
          <div
            key={draw.id}
            className="animate-reveal motion-reduce:animate-none"
          >
            <p className="sr-only">
              {draw.quote.text} {draw.quote.by}.
            </p>
            <p className="text-xl sm:text-3xl font-bold">{fortune.tagline}</p>
            <p className="text-sm sm:text-lg text-base-content/60">
              {cardName(draw.card)}
            </p>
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
