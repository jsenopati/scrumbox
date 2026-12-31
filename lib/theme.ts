export const LIGHT = "cupcake"
export const DARK = "dracula"

export type Theme = typeof LIGHT | typeof DARK

/** Turns the saved cookie value into a theme we ship, defaulting to light. */
export function parseTheme(value: string | undefined): Theme {
  return value === DARK ? DARK : LIGHT
}
