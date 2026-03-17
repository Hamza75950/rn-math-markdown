import React, { useMemo, useEffect } from "react";
import { View, ScrollView } from "react-native";
import type { MathMarkdownProps } from "../types";
import { useMathMarkdownTheme } from "../theme/ThemeProvider";
import { LIGHT_THEME, DARK_THEME, mergeTheme } from "../theme/themes";
import { parseMarkdown } from "../parsers/markdownParser";
import { renderMarkdownNode } from "./MarkdownRenderer";
import {
  MathMarkdownErrorBoundary,
  InlineErrorFallback,
} from "./ErrorBoundary";

/**
 * MathMarkdown
 *
 * Renders a string containing Markdown and LaTeX into native React Native
 * elements — no WebView, fully typed, Fabric-compatible.
 *
 * @example
 * ```tsx
 * <MathMarkdown>
 *   # Newton's Second Law
 *   The equation $F = ma$ describes force.
 *
 *   $$
 *   F = \frac{dp}{dt} \label{eq:force}
 *   $$
 * </MathMarkdown>
 * ```
 */
export function MathMarkdown({
  children,
  style: customStyles = {},
  theme: themeOverrides,
  fontScale: localFontScale,
  onError,
  errorFallback = "ui",
  darkMode: localDarkMode,
  equationLabels: externalLabels,
  onEquationLabels,
  testID,
}: MathMarkdownProps): React.ReactElement {
  // ── 1. Resolve theme ──────────────────────────────────────────────────────
  const contextValue = useMathMarkdownTheme();

  const darkMode = localDarkMode ?? contextValue.darkMode;
  const fontScale = localFontScale ?? contextValue.fontScale;

  const resolvedTheme = useMemo(() => {
    const base = darkMode ? DARK_THEME : LIGHT_THEME;
    // Context theme overrides base; local prop overrides context
    const withContext = mergeTheme(
      base,
      contextValue.theme !== LIGHT_THEME ? contextValue.theme : undefined,
    );
    return mergeTheme(withContext, themeOverrides);
  }, [darkMode, themeOverrides, contextValue.theme]);

  // ── 2. Parse ──────────────────────────────────────────────────────────────
  const {
    ast,
    equationLabels: parsedLabels,
    error: parseError,
  } = useMemo(() => {
    if (typeof children !== "string") {
      return {
        ast: null,
        equationLabels: {},
        error: {
          code: "MARKDOWN_PARSE_ERROR" as const,
          message: "MathMarkdown children must be a string.",
        },
      };
    }
    return parseMarkdown(children);
  }, [children]);

  // Merge external label map (for cross-document refs) with parsed labels
  const equationLabels = useMemo(
    () => ({ ...parsedLabels, ...externalLabels }),
    [parsedLabels, externalLabels],
  );

  // ── 3. Notify label map ───────────────────────────────────────────────────
  useEffect(() => {
    if (Object.keys(parsedLabels).length > 0) {
      onEquationLabels?.(parsedLabels);
    }
  }, [parsedLabels, onEquationLabels]);

  // ── 4. Handle parse error ─────────────────────────────────────────────────
  if (parseError) {
    onError?.(parseError);

    if (errorFallback !== "ui" || !ast) {
      return (
        <InlineErrorFallback
          error={parseError}
          rawSource={typeof children === "string" ? children : ""}
          fallbackMode={errorFallback}
          theme={resolvedTheme}
        />
      );
    }
    // For 'ui' mode, show the error banner but still attempt to render whatever AST we have
  }

  if (!ast) return <View testID={testID} />;

  // ── 5. Render ─────────────────────────────────────────────────────────────
  const rendererCtx = {
    theme: resolvedTheme,
    fontScale,
    customStyles,
    equationLabels,
    onError,
  };

  return (
    <MathMarkdownErrorBoundary
      fallbackMode={errorFallback}
      rawSource={typeof children === "string" ? children : ""}
      onError={onError}
      theme={resolvedTheme}
    >
      <View testID={testID}>
        {parseError && errorFallback === "ui" && (
          <InlineErrorFallback
            error={parseError}
            rawSource={typeof children === "string" ? children : ""}
            fallbackMode="ui"
            theme={resolvedTheme}
          />
        )}
        {renderMarkdownNode(ast, rendererCtx)}
      </View>
    </MathMarkdownErrorBoundary>
  );
}
