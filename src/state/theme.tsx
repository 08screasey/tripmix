import { File, Paths } from "expo-file-system"
import { NavigationBar } from "expo-navigation-bar"
import * as SystemUI from "expo-system-ui"
import { useEffect, useState, type ReactNode } from "react"
import { Appearance } from "react-native"
import { DEFAULT_THEME, THEMES, ThemeContext, type ThemeName } from "@/lib/theme"

const savedFile = () => new File(Paths.document, "theme.txt")

export function loadTheme(): ThemeName {
  try {
    const file = savedFile()
    const saved = file.exists ? file.textSync() : ""
    if (Object.hasOwn(THEMES, saved)) return saved as ThemeName
  } catch {
    // Fall through to the default.
  }
  return DEFAULT_THEME
}

async function saveTheme(name: ThemeName) {
  try {
    await savedFile().write(name)
  } catch {
    // Still applies until the app closes.
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState(loadTheme)
  const { dark, bg } = THEMES[name].colors

  // Makes the keyboard, menus and window behind the app match.
  useEffect(() => {
    Appearance.setColorScheme(dark ? "dark" : "light")
    void SystemUI.setBackgroundColorAsync(bg).catch(() => {})
  }, [dark, bg])

  const choose = (next: ThemeName) => {
    setName(next)
    void saveTheme(next)
  }

  return (
    <ThemeContext value={{ name, choose }}>
      <NavigationBar style={dark ? "light" : "dark"} />
      {children}
    </ThemeContext>
  )
}
