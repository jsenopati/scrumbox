export const SUITS = ["spades", "hearts", "clubs", "diamonds"] as const
export type Suit = (typeof SUITS)[number]

export const RANKS = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
] as const
export type Rank = (typeof RANKS)[number]

export type PlayingCard = { suit: Suit; rank: Rank } | { suit: "joker" }

const rankNames: Partial<Record<Rank, string>> = {
  A: "Ace",
  J: "Jack",
  Q: "Queen",
  K: "King",
}

export function cardName(card: PlayingCard): string {
  if (card.suit === "joker") return "Joker"
  const { suit, rank } = card
  return `${rankNames[rank] ?? rank} of ${suit[0].toUpperCase()}${suit.slice(1)}`
}

/** All 52 cards and one joker. */
export const DECK_SIZE = SUITS.length * RANKS.length + 1

export function shuffledDeck(): PlayingCard[] {
  const deck: PlayingCard[] = [
    ...SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank }))),
    { suit: "joker" },
  ]
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export interface Quote {
  text: string
  by: string
}

/** What each suit means. Add a quote to a list and it joins the draw. */
export const suitFortunes: Record<
  PlayingCard["suit"],
  { tagline: string; quotes: Quote[] }
> = {
  spades: {
    tagline: "This week, trust your intellect!",
    quotes: [
      {
        text: "A sword, a spade, and a thought should never be allowed to rust.",
        by: "James Stephens",
      },
      { text: "I think, therefore I am.", by: "René Descartes" },
      { text: "Knowledge is power.", by: "Francis Bacon" },
      {
        text: "Chance favors only the prepared mind.",
        by: "Louis Pasteur",
      },
      { text: "Call a spade a spade.", by: "English idiom" },
    ],
  },
  diamonds: {
    tagline: "This week, prove thyself!",
    quotes: [
      { text: "Pressure makes diamonds!", by: "Jeannine" },
      {
        text: "Well done is better than well said.",
        by: "Benjamin Franklin",
      },
      { text: "A diamond in the rough.", by: "English idiom" },
      {
        text: "Better a diamond with a flaw than a pebble without.",
        by: "Proverb",
      },
      { text: "Fall seven times, stand up eight.", by: "Japanese proverb" },
    ],
  },
  clubs: {
    tagline: "This week, take decisive action!",
    quotes: [
      { text: "Clubs are trumps.", by: "English idiom" },
      {
        text: "Speak softly and carry a big stick.",
        by: "Theodore Roosevelt",
      },
      { text: "Fortune favors the bold.", by: "Latin proverb" },
      { text: "The die is cast.", by: "Julius Caesar" },
      { text: "Strike while the iron is hot.", by: "English proverb" },
    ],
  },
  hearts: {
    tagline: "This week, trust your gut!",
    quotes: [
      { text: "The heart has its reasons.", by: "Blaise Pascal" },
      {
        text: "It is only with the heart that one can see rightly.",
        by: "Antoine de Saint-Exupéry",
      },
      {
        text: "Trust thyself: every heart vibrates to that iron string.",
        by: "Ralph Waldo Emerson",
      },
      { text: "To thine own self be true.", by: "William Shakespeare" },
      { text: "A merry heart goes all the day.", by: "William Shakespeare" },
    ],
  },
  joker: {
    tagline: "This week, anything goes!",
    quotes: [
      {
        text: "Better a witty fool than a foolish wit.",
        by: "William Shakespeare",
      },
      { text: "All the world’s a stage.", by: "William Shakespeare" },
      { text: "Jokers are wild.", by: "Card table idiom" },
      { text: "Expect the unexpected.", by: "Proverb" },
      { text: "Why so serious?", by: "The Joker" },
    ],
  },
}
