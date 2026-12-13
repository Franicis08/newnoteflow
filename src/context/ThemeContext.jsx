import { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "noteflow_theme";
const ThemeContext = createContext(null);

function readTheme() {
  try { return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light"; } catch { return "light"; }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* storage unavailable */ }
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((current) => (current === "dark" ? "light" : "dark")), []);

  return <ThemeContext.Provider value={{ theme, isDark: theme === "dark", toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside ThemeProvider");
  return value;
}
