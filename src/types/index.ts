import type { TextStyle, ViewStyle } from "react-native";

// ─── Token / AST Types ────────────────────────────────────────────────────────

export type MarkdownNodeType =
  | "document"
  | "heading"
  | "paragraph"
  | "bold"
  | "italic"
  | "bold_italic"
  | "code_inline"
  | "code_block"
  | "blockquote"
  | "table"
  | "table_row"
  | "table_cell"
  | "list"
  | "list_item"
  | "task_item"
  | "text"
  | "math_inline"
  | "math_block"
  | "softbreak"
  | "hardbreak"
  | "hr";

export interface MarkdownNode {
  type: MarkdownNodeType;
  children?: MarkdownNode[];
  /** Raw text content for leaf nodes */
  content?: string;
  /** Heading level 1–6 */
  level?: number;
  /** Code language hint */
  lang?: string;
  /** Whether list is ordered */
  ordered?: boolean;
  /** List item start index */
  start?: number;
  /** Task item checked state */
  checked?: boolean;
  /** Table alignment per column */
  align?: Array<"left" | "center" | "right" | null>;
  /** Whether table cell is a header */
  isHeader?: boolean;
  /** Equation label for \label{} */
  label?: string;
  /** Equation number (assigned by renderer) */
  equationNumber?: number;
}

// ─── LaTeX AST ────────────────────────────────────────────────────────────────

export type LatexNodeType =
  | "root"
  | "text"
  | "fraction"
  | "sqrt"
  | "superscript"
  | "subscript"
  | "supsub"
  | "group"
  | "symbol"
  | "operator"
  | "delimiter"
  | "matrix"
  | "matrix_row"
  | "matrix_cell"
  | "environment"
  | "integral"
  | "sum"
  | "product"
  | "limit"
  | "overline"
  | "underline"
  | "overbrace"
  | "underbrace"
  | "hat"
  | "tilde"
  | "vec"
  | "dot"
  | "bar"
  | "big_operator"
  | "color"
  | "text_font"
  | "space"
  | "newline"
  | "unknown";

export interface LatexNode {
  type: LatexNodeType;
  children?: LatexNode[];
  value?: string;
  /** Numerator for fraction */
  numerator?: LatexNode;
  /** Denominator for fraction */
  denominator?: LatexNode;
  /** Base for sup/sub */
  base?: LatexNode;
  /** Superscript */
  sup?: LatexNode;
  /** Subscript */
  sub?: LatexNode;
  /** Radical content */
  radicand?: LatexNode;
  /** Optional nth-root index */
  index?: LatexNode;
  /** Environment name (matrix, cases, align…) */
  envName?: string;
  /** Color value */
  color?: string;
}

// ─── Theme Types ──────────────────────────────────────────────────────────────

export interface MathMarkdownTheme {
  /** Base font size (default: 16) */
  fontSize: number;
  /** Base line height multiplier (default: 1.6) */
  lineHeight: number;
  /** Primary text color */
  textColor: string;
  /** Secondary / muted text color */
  mutedColor: string;
  /** Background color for code blocks */
  codeBg: string;
  /** Inline code background */
  inlineCodeBg: string;
  /** Inline code text color */
  inlineCodeColor: string;
  /** Blockquote border color */
  blockquoteBorderColor: string;
  /** Blockquote background */
  blockquoteBg: string;
  /** Table border color */
  tableBorderColor: string;
  /** Table header background */
  tableHeaderBg: string;
  /** Alternating table row background */
  tableAltRowBg: string;
  /** Math equation color */
  mathColor: string;
  /** Math block background */
  mathBlockBg: string;
  /** Equation number color */
  equationNumberColor: string;
  /** Heading colors per level */
  headingColors: [string, string, string, string, string, string];
  /** Horizontal rule color */
  hrColor: string;
  /** Link color */
  linkColor: string;
  /** Task checkbox checked color */
  checkboxCheckedColor: string;
  /** Task checkbox unchecked border color */
  checkboxUncheckedColor: string;
  /** Syntax highlight token colors */
  syntax: SyntaxTheme;
  /** Font families */
  fonts: FontTheme;
}

export interface SyntaxTheme {
  keyword: string;
  string: string;
  number: string;
  comment: string;
  function: string;
  operator: string;
  punctuation: string;
  property: string;
  builtin: string;
  default: string;
}

export interface FontTheme {
  regular: string;
  bold: string;
  italic: string;
  boldItalic: string;
  mono: string;
  math: string;
}

// ─── Component Props ──────────────────────────────────────────────────────────

export interface MathMarkdownStyles {
  /** Outer container */
  container?: ViewStyle;
  /** Base text style applied to all text */
  text?: TextStyle;
  /** Heading overrides per level (h1–h6) */
  heading?: Partial<Record<`h${1 | 2 | 3 | 4 | 5 | 6}`, TextStyle>>;
  /** Code block container */
  codeBlock?: ViewStyle;
  /** Code block text */
  codeText?: TextStyle;
  /** Inline code text */
  inlineCode?: TextStyle;
  /** Blockquote container */
  blockquote?: ViewStyle;
  /** Blockquote text */
  blockquoteText?: TextStyle;
  /** Table container */
  table?: ViewStyle;
  /** Table cell text */
  tableCell?: TextStyle;
  /** Math block container */
  mathBlock?: ViewStyle;
  /** Inline math text */
  mathInline?: TextStyle;
  /** Equation number text */
  equationNumber?: TextStyle;
  /** List item text */
  listItem?: TextStyle;
  /** Horizontal rule */
  hr?: ViewStyle;
}

export type ErrorFallbackMode = "ui" | "raw_text" | "silent";

export interface MathMarkdownProps {
  /** The markdown + LaTeX string to render */
  children: string;
  /** Override individual styles */
  style?: MathMarkdownStyles;
  /** Override the entire theme */
  theme?: Partial<MathMarkdownTheme>;
  /** Font scale multiplier (default: 1) */
  fontScale?: number;
  /** Called when a parse or render error occurs */
  onError?: (error: MathMarkdownError) => void;
  /** How to handle render errors (default: 'ui') */
  errorFallback?: ErrorFallbackMode;
  /** Whether to enable dark mode (overrides theme.mode) */
  darkMode?: boolean;
  /** Equation label → number map for cross-references */
  equationLabels?: Record<string, number>;
  /** Called when an equation label map is produced after parsing */
  onEquationLabels?: (labels: Record<string, number>) => void;
  /** Test ID for testing */
  testID?: string;
}

// ─── Error Types ──────────────────────────────────────────────────────────────

export type MathMarkdownErrorCode =
  | "LATEX_PARSE_ERROR"
  | "LATEX_RENDER_ERROR"
  | "MARKDOWN_PARSE_ERROR"
  | "MARKDOWN_RENDER_ERROR"
  | "UNKNOWN_ERROR";

export interface MathMarkdownError {
  code: MathMarkdownErrorCode;
  message: string;
  source?: string;
  originalError?: unknown;
}

// ─── Theme Context ────────────────────────────────────────────────────────────

export interface MathMarkdownThemeContextValue {
  theme: MathMarkdownTheme;
  fontScale: number;
  darkMode: boolean;
}

// ─── Hook Return Types ────────────────────────────────────────────────────────

export interface ParseResult {
  ast: MarkdownNode | null;
  equationLabels: Record<string, number>;
  error: MathMarkdownError | null;
}
