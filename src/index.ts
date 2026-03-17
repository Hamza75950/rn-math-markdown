// ─── rn-math-markdown ─────────────────────────────────────────────────────────
// Native LaTeX + Markdown renderer for React Native (Bare CLI & Fabric)
// No WebView. Fully typed. Education-ready.

// ── Main component ─────────────────────────────────────────────────────────────
export { MathMarkdown } from "./components/MathMarkdown";

// ── Theme system ───────────────────────────────────────────────────────────────
export {
  MathMarkdownThemeProvider,
  useMathMarkdownTheme,
} from "./theme/ThemeProvider";
export { LIGHT_THEME, DARK_THEME, mergeTheme } from "./theme/themes";

// ── Hooks ──────────────────────────────────────────────────────────────────────
export {
  useParsedMarkdown,
  useParsedLatex,
  useEquationLabels,
  useMathMarkdownError,
} from "./hooks/index";

// ── Low-level parsers (for advanced use) ───────────────────────────────────────
export { parseMarkdown } from "./parsers/markdownParser";
export { parseLatex } from "./parsers/latexParser";

// ── Types ──────────────────────────────────────────────────────────────────────
export type {
  // Component
  MathMarkdownProps,
  MathMarkdownStyles,
  ErrorFallbackMode,

  // Theme
  MathMarkdownTheme,
  MathMarkdownThemeContextValue,
  SyntaxTheme,
  FontTheme,

  // AST
  MarkdownNode,
  MarkdownNodeType,
  LatexNode,
  LatexNodeType,

  // Errors
  MathMarkdownError,
  MathMarkdownErrorCode,

  // Hooks
  ParseResult,
} from "./types/index";
