"use client"

import { createContext, useContext, useState } from "react"
import { DARK, LIGHT, type Theme } from "@/lib/theme"

interface ThemeContextType {
  isDark: boolean
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  toggleTheme: () => {},
})

export function ThemeProvider({
  children,
  initialTheme = LIGHT,
}: {
  children: React.ReactNode
  initialTheme?: Theme
}) {
  const [isDark, setIsDark] = useState(initialTheme === DARK)

  function toggleTheme() {
    const next = !isDark
    const themeName = next ? DARK : LIGHT
    // The server sets data-theme on <html> from the cookie; keep both in step.
    document.documentElement.setAttribute("data-theme", themeName)
    document.cookie = `theme=${themeName};path=/;max-age=31536000;SameSite=Lax`
    setIsDark(next)
  }

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
