import type { PlayingCard, Rank, Suit } from "./playing-cards"

// Pixel art for playing cards, drawn on a small grid and turned into SVG paths.

export const CARD_WIDTH = 45
export const CARD_HEIGHT = 61
/** How many cards' edges show under the top card of the deck. */
const DECK_DEPTH = 5
export const DECK_HEIGHT = CARD_HEIGHT + DECK_DEPTH

/** One path per color. */
export type PixelArt = { color: string; d: string }[]

type Grid = (string | undefined)[][]
/** Maps the letters in a drawing to colors. Other letters are see-through. */
type Palette = Record<string, string>

const PAPER = "#fbf5e6"
const PAPER_SHADE = "#d9cfba"
const INK = "#33304a"

const suitColors: Record<
  PlayingCard["suit"],
  { m: string; d: string; l: string; bg: string }
> = {
  spades: { m: "#4a4e8f", d: "#2f3163", l: "#8087cf", bg: "#e3e4f5" },
  hearts: { m: "#e8384f", d: "#a81e3c", l: "#ff8a8f", bg: "#fbe0dc" },
  clubs: { m: "#2b7a68", d: "#17504a", l: "#62bd9c", bg: "#dcefe2" },
  diamonds: { m: "#ee7d22", d: "#b04f12", l: "#ffbb66", bg: "#fdebcb" },
  joker: { m: "#8d47ba", d: "#5b2b82", l: "#d492ee", bg: "#f0e2f8" },
}

// s/S: skin and its shadow. h/H: hair and its highlight.
const people: Record<Suit, { s: string; S: string; h: string; H: string }> = {
  spades: { s: "#f3c9a5", S: "#d39a78", h: "#3a2b3f", H: "#5d4663" },
  hearts: { s: "#ffdcbf", S: "#e3a98b", h: "#d99a35", H: "#f4c766" },
  clubs: { s: "#96603f", S: "#70422c", h: "#2a1f26", H: "#4b3843" },
  diamonds: { s: "#d9a06d", S: "#b0754a", h: "#8c3f22", H: "#b9623a" },
}

const rankArt: Record<Rank, string[]> = {
  A: [".###.", "##.##", "##.##", "#####", "##.##", "##.##", "##.##"],
  "2": ["####.", "...##", "...##", ".###.", "##...", "##...", "#####"],
  "3": ["####.", "...##", "...##", ".###.", "...##", "...##", "####."],
  "4": ["##.##", "##.##", "##.##", "#####", "...##", "...##", "...##"],
  "5": ["#####", "##...", "####.", "...##", "...##", "...##", "####."],
  "6": [".###.", "##...", "##...", "####.", "##.##", "##.##", ".###."],
  "7": ["#####", "...##", "...##", "..##.", ".##..", ".##..", ".##.."],
  "8": [".###.", "##.##", "##.##", ".###.", "##.##", "##.##", ".###."],
  "9": [".###.", "##.##", "##.##", ".####", "...##", "...##", ".###."],
  "10": ["#..##.", "#.#..#", "#.#..#", "#.#..#", "#.#..#", "#.#..#", "#..##."],
  J: ["..###", "...##", "...##", "...##", "##.##", "##.##", ".###."],
  Q: [".###.", "##.##", "##.##", "##.##", "##.##", ".###.", "...##"],
  K: ["##.##", "##.##", "####.", "###..", "####.", "##.##", "##.##"],
}

const pipArt: Record<Suit, string[]> = {
  spades: [
    "...m...",
    "..lmm..",
    ".lmmmm.",
    "lmmmmmd",
    "mmmmmdd",
    "dd.m.dd",
    "..ddd..",
  ],
  hearts: [
    ".mm.mm.",
    "mllmmmm",
    "mlmmmmd",
    "mmmmmmd",
    ".mmmmd.",
    "..mmd..",
    "...d...",
  ],
  clubs: [
    "..lmm..",
    "..mmd..",
    "lmmmmmm",
    "mmmmmmd",
    "mmdmmdd",
    "...m...",
    "..ddd..",
  ],
  diamonds: [
    "...m...",
    "..lmm..",
    ".lmmmm.",
    "mmmmmmd",
    ".mmmmd.",
    "..mmd..",
    "...d...",
  ],
}

// Left halves of the court cards, mirrored around their last column.
// k: outline, y/Y: gold, w: cloth, r: lips.
const courtArt: Record<"J" | "Q" | "K" | "joker", string[]> = {
  J: [
    "............",
    "......kkkkkk",
    "....kkmmmmmm",
    "...kmmlmmmmm",
    "..kmmlmmmmmm",
    "..kmmmmmmddd",
    "..kyyyyyyyyy",
    "...kYYYYYYYY",
    "....khHhhhhh",
    "....kHhsssss",
    "....khskksss",
    "....khswksss",
    "....khssssSs",
    "....khhsssSS",
    "....khhsssss",
    "....khhssrrr",
    ".....kkhssss",
    "......kkkSSS",
    "....kkwwkkSS",
    "..kkmmwwwwkk",
    ".kmmmmmwwwww",
    "kmmlmmmmywwy",
    "kmlmmmmmmyyy",
    "kmmlmmmmmdyd",
  ],
  Q: [
    "............",
    "...........k",
    ".......k..ky",
    "......kykkym",
    "......kyyyyy",
    ".....kkYYYYY",
    "....khhHhhhh",
    "...khHhhhsss",
    "...kHhhsssss",
    "...khhskksss",
    "...khhswksss",
    "...kHhssssss",
    "...khhssssSs",
    "...khhsssssr",
    "...khHhsssrr",
    "..khhhhkssss",
    "..khHhhhksss",
    "..khhhhkkSSS",
    ".kkhhhkmmwss",
    "kmmkkkmmmmws",
    "kmlmmmmmmmyw",
    "kmmlmmmddmmy",
    "kmlmmmmdmmmm",
    "kmmlmmmdmmml",
  ],
  K: [
    "......k....k",
    ".....kyk..ky",
    ".....kyykkyy",
    ".....kyyyyyy",
    ".....kymyyym",
    ".....kYYYYYY",
    ".....khhhhhh",
    "....khhsssss",
    "....khssssss",
    "....khskksss",
    "....khswksss",
    "....khssssSs",
    "....khhsssSS",
    "....khHhhhhh",
    "....khhhhrrr",
    ".....khHhhhh",
    ".....khhhHhh",
    "...kkkkhhhhH",
    "..kmmmwkhHhh",
    ".kmmmmwwkhhh",
    "kmmlmmywwkkh",
    "kmlmmmyyywwk",
    "kmmlmmdyyyyy",
    "kmlmmmddmmmm",
  ],
  joker: [
    "...........k",
    "..........ky",
    "..kk......ky",
    ".kyyk....kmm",
    ".kYykkk..kml",
    "..kkmmmkkmml",
    "...kmlmmkmmm",
    "...kmmlmmkmm",
    "....kmmmmkmm",
    "....kyyyyyyy",
    "....kYYYYYYY",
    "....kwwwwwww",
    "....kwwkwwww",
    "....kwkkkwww",
    "....kwwkwwww",
    "....kwwmwwrr",
    "....kwwwwwrr",
    "....krwwwwww",
    "....kwrrwwww",
    ".....kwrrrrr",
    "......kkwwww",
    "..kkkkkyykkk",
    ".kyykmmkyymm",
    "kmmyymmmyydm",
  ],
}

const starArt = [
  "...y...",
  "..yyy..",
  "yyyyyyy",
  ".yyyyY.",
  ".yyyYY.",
  ".yY.YY.",
  ".Y...Y.",
]

/** Column (0-2) and top edge of each pip. */
const pipLayouts: Partial<Record<Rank, [number, number][]>> = (() => {
  const column = (x: number, ...tops: number[]): [number, number][] =>
    tops.map((y) => [x, y])
  const sides = (...tops: number[]) => [
    ...column(0, ...tops),
    ...column(2, ...tops),
  ]
  return {
    "2": column(1, 6, 48),
    "3": column(1, 6, 27, 48),
    "4": sides(6, 48),
    "5": [...sides(6, 48), ...column(1, 27)],
    "6": sides(6, 27, 48),
    "7": [...sides(6, 27, 48), ...column(1, 16)],
    "8": [...sides(6, 27, 48), ...column(1, 16, 38)],
    "9": [...sides(6, 20, 34, 48), ...column(1, 27)],
    "10": [...sides(6, 20, 34, 48), ...column(1, 13, 41)],
  }
})()

function newGrid(height: number): Grid {
  return Array.from({ length: height }, () => Array(CARD_WIDTH).fill(undefined))
}

function stamp(
  grid: Grid,
  art: string[],
  x: number,
  y: number,
  palette: Palette,
  flipped = false,
) {
  art.forEach((line, row) => {
    const top = flipped ? y + art.length - 1 - row : y + row
    for (let col = 0; col < line.length; col++) {
      const color = palette[line[col]]
      if (color) grid[top][x + col] = color
    }
  })
}

/** Copies the top of the card to the bottom, turned upside down. */
function rotateTopToBottom(grid: Grid) {
  for (let y = 0; y < (CARD_HEIGHT - 1) / 2; y++) {
    grid[CARD_HEIGHT - 1 - y] = [...grid[y]].reverse()
  }
}

/** A rectangle with its corners nicked off. */
function fillCard(grid: Grid, top: number, fill: string, edge: string) {
  for (let y = 0; y < CARD_HEIGHT; y++) {
    for (let x = 0; x < CARD_WIDTH; x++) {
      const dx = Math.min(x, CARD_WIDTH - 1 - x)
      const dy = Math.min(y, CARD_HEIGHT - 1 - y)
      if (dx + dy < 2) continue
      const isEdge = dx === 0 || dy === 0 || dx + dy === 2
      grid[top + y][x] = isEdge ? edge : fill
    }
  }
}

/** Whether a point is inside a suit's shape. Both axes run from -1 to 1. */
function insideSuit(suit: Suit, x: number, y: number): boolean {
  const ax = Math.abs(x)
  const circle = (cx: number, cy: number, r: number) =>
    (ax - cx) ** 2 + (y - cy) ** 2 <= r * r
  const stem = y > 0.3 && ax <= 0.1 + Math.max(0, y - 0.55) * 0.9
  switch (suit) {
    case "diamonds":
      return ax / 0.8 + Math.abs(y) <= 1.02
    case "hearts":
      return (
        circle(0.48, -0.42, 0.5) || (y > -0.35 && ax <= (1 - y) * 0.72 && y < 1)
      )
    case "spades":
      return (
        circle(0.46, 0.25, 0.46) || (y < 0.25 && ax <= (y + 1) * 0.74) || stem
      )
    case "clubs":
      return (
        circle(0, -0.5, 0.46) ||
        circle(0.5, 0.2, 0.46) ||
        circle(0, 0, 0.3) ||
        stem
      )
  }
}

/** The ace's large suit symbol, shaded from the top left. */
function stampLargeSuit(grid: Grid, suit: Suit) {
  const { m, d, l } = suitColors[suit]
  const size = 25
  const left = (CARD_WIDTH - size) / 2
  const top = (CARD_HEIGHT - size) / 2
  const inside = (col: number, row: number) =>
    insideSuit(suit, ((col + 0.5) / size) * 2 - 1, ((row + 0.5) / size) * 2 - 1)
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!inside(col, row)) continue
      const isOutline =
        !inside(col - 1, row) ||
        !inside(col + 1, row) ||
        !inside(col, row - 1) ||
        !inside(col, row + 1)
      const isShaded = !inside(col + 3, row + 3)
      const isLit = !inside(col - 3, row - 2) && !isShaded
      grid[top + row][left + col] = isOutline
        ? INK
        : isShaded
          ? d
          : isLit
            ? l
            : m
    }
  }
}

/** The framed portrait in the top half of a court card or joker. */
function stampPortrait(
  grid: Grid,
  name: keyof typeof courtArt,
  suit: PlayingCard["suit"],
) {
  const { m, d, l, bg } = suitColors[suit]
  for (let y = 5; y <= 30; y++) {
    for (let x = 10; x <= 34; x++) {
      grid[y][x] = x === 10 || x === 34 || y === 5 ? m : bg
    }
  }
  const art = courtArt[name].map(
    (half) => half + [...half.slice(0, -1)].reverse().join(""),
  )
  stamp(grid, art, 11, 6, {
    ...(suit === "joker" ? {} : people[suit]),
    m,
    d,
    l,
    k: INK,
    y: "#f6c445",
    Y: "#c98a1e",
    w: "#ffffff",
    r: "#c2404f",
  })
  for (let x = 11; x <= 33; x++) grid[30][x] = INK
}

function drawFace(card: PlayingCard): Grid {
  const { suit } = card
  const { m, d, l } = suitColors[suit]
  const grid = newGrid(CARD_HEIGHT)
  fillCard(grid, 0, PAPER, INK)

  if (card.suit === "joker") {
    stampPortrait(grid, "joker", suit)
    stamp(grid, starArt, 2, 3, { y: m, Y: d })
    rotateTopToBottom(grid)
    return grid
  }

  const { rank } = card
  if (rank === "J" || rank === "Q" || rank === "K") {
    stampPortrait(grid, rank, suit)
  }

  stamp(grid, rankArt[rank], 3, 3, { "#": m })
  stamp(grid, pipArt[card.suit], 2, 11, { m, d, l })
  rotateTopToBottom(grid)

  if (rank === "A") stampLargeSuit(grid, card.suit)
  for (const [column, y] of pipLayouts[rank] ?? []) {
    stamp(grid, pipArt[card.suit], 11 + column * 8, y, { m, d, l }, y > 27)
  }
  return grid
}

function drawBack(grid: Grid, top: number) {
  fillCard(grid, top, PAPER, INK)
  for (let y = 3; y < CARD_HEIGHT - 3; y++) {
    for (let x = 3; x < CARD_WIDTH - 3; x++) {
      // Lattice lines, centered on the card.
      const a = Math.abs(x - 22 + (y - 30)) % 8
      const b = Math.abs(x - 22 - (y - 30)) % 8
      const isLine = a === 0 || b === 0
      const isDot = a === 4 && b === 4
      grid[top + y][x] = isLine ? "#e8505b" : isDot ? "#f6c445" : "#a3243f"
    }
  }
  // A panel in the middle with all four suits.
  for (let y = 20; y <= 40; y++) {
    for (let x = 12; x <= 32; x++) {
      const dx = Math.min(x - 12, 32 - x)
      const dy = Math.min(y - 20, 40 - y)
      if (dx + dy < 2) continue
      const isEdge = dx === 0 || dy === 0 || dx + dy === 2
      grid[top + y][x] = isEdge ? "#f6c445" : PAPER
    }
  }
  const spots: [Suit, number, number][] = [
    ["spades", 14, 22],
    ["hearts", 24, 22],
    ["diamonds", 14, 32],
    ["clubs", 24, 32],
  ]
  for (const [suit, x, y] of spots) {
    stamp(grid, pipArt[suit], x, top + y, suitColors[suit])
  }
}

function toArt(grid: Grid): PixelArt {
  const paths = new Map<string, string>()
  grid.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const color = row[x]
      const start = x
      while (x < row.length && row[x] === color) x++
      if (!color) continue
      const run = `M${start} ${y}h${x - start}v1H${start}z`
      paths.set(color, (paths.get(color) ?? "") + run)
    }
  })
  return Array.from(paths, ([color, d]) => ({ color, d }))
}

export function cardFaceArt(card: PlayingCard): PixelArt {
  return toArt(drawFace(card))
}

export const cardBackArt: PixelArt = (() => {
  const grid = newGrid(CARD_HEIGHT)
  drawBack(grid, 0)
  return toArt(grid)
})()

/** The back of the top card with the edges of more cards below it. */
export const cardDeckArt: PixelArt = (() => {
  const grid = newGrid(DECK_HEIGHT)
  for (let i = DECK_DEPTH; i > 0; i--) {
    fillCard(grid, i, PAPER, i % 2 ? PAPER_SHADE : INK)
  }
  drawBack(grid, 0)
  return toArt(grid)
})()

/** Cracks spreading from one point, for glass cards. */
export const crackArt: PixelArt = (() => {
  const grid = newGrid(CARD_HEIGHT)
  const cracks = [
    [30, 19, 36, 11, 35, 5, 39, 1],
    [30, 19, 38, 23, 43, 21],
    [30, 19, 33, 30, 29, 41, 33, 50, 31, 59],
    [33, 30, 40, 36, 43, 44],
    [30, 19, 20, 24, 13, 34, 5, 37, 1, 44],
    [13, 34, 16, 45, 11, 52],
    [30, 19, 22, 12, 21, 1],
    [22, 12, 11, 10, 1, 14],
  ]
  const plot = (color: string, shift: number) => {
    for (const points of cracks) {
      for (let i = 0; i + 3 < points.length; i += 2) {
        const [x1, y1, x2, y2] = points.slice(i, i + 4)
        const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))
        for (let step = 0; step <= steps; step++) {
          const x = Math.round(x1 + ((x2 - x1) * step) / steps) + shift
          const y = Math.round(y1 + ((y2 - y1) * step) / steps)
          if (x > 0 && x < CARD_WIDTH - 1) grid[y][x] = color
        }
      }
    }
  }
  plot("#ffffff", 1)
  plot("#4d7f99", 0)
  return toArt(grid)
})()

export const sparkleArt: PixelArt = (() => {
  const grid = newGrid(7)
  const art = [
    "...o...",
    "...w...",
    "..owo..",
    "owwwwwo",
    "..owo..",
    "...w...",
    "...o...",
  ]
  stamp(grid, art, 0, 0, { w: "#ffffff", o: "#ffe9a3" })
  return toArt(grid)
})()
