import React, { createContext, useContext, useMemo } from "react";
import type {
  MathMarkdownTheme,
  MathMarkdownThemeContextValue,
} from "../types";
import { LIGHT_THEME, DARK_THEME, mergeTheme } from "./themes";

const MathMarkdownThemeContext = createContext<MathMarkdownThemeContextValue>({
  theme: LIGHT_THEME,
  fontScale: 1,
  darkMode: false,
});

export interface MathMarkdownThemeProviderProps {
  children: React.ReactNode;
  theme?: Partial<MathMarkdownTheme>;
  fontScale?: number;
  darkMode?: boolean;
}

/**
 * Wrap your app (or a screen) with this provider to set a global theme
 * for all nested <MathMarkdown> components.
 */
export function MathMarkdownThemeProvider({
  children,
  theme: themeOverrides,
  fontScale = 1,
  darkMode = false,
}: MathMarkdownThemeProviderProps): React.ReactElement {
  const resolvedTheme = useMemo(() => {
    const base = darkMode ? DARK_THEME : LIGHT_THEME;
    return mergeTheme(base, themeOverrides);
  }, [darkMode, themeOverrides]);

  const value = useMemo<MathMarkdownThemeContextValue>(
    () => ({ theme: resolvedTheme, fontScale, darkMode }),
    [resolvedTheme, fontScale, darkMode],
  );

  return (
    <MathMarkdownThemeContext.Provider value={value}>
      {children}
    </MathMarkdownThemeContext.Provider>
  );
}

/** Access the current MathMarkdown theme from any child component */
export function useMathMarkdownTheme(): MathMarkdownThemeContextValue {
  return useContext(MathMarkdownThemeContext);
}
