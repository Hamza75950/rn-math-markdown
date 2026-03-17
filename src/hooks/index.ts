import { useMemo, useState, useCallback } from "react";
import { parseMarkdown } from "../parsers/markdownParser";
import { parseLatex } from "../parsers/latexParser";
import type {
  MarkdownNode,
  LatexNode,
  MathMarkdownError,
  ParseResult,
} from "../types";

// ─── useParsedMarkdown ────────────────────────────────────────────────────────

/**
 * Low-level hook that parses a Markdown+LaTeX string and returns the AST,
 * equation label map, and any parse error — without rendering anything.
 *
 * Useful when you need to inspect or manipulate the AST before rendering.
 *
 * @example
 * ```tsx
 * const { ast, equationLabels, error } = useParsedMarkdown(source);
 * ```
 */
export function useParsedMarkdown(source: string): ParseResult {
  return useMemo(() => {
    if (typeof source !== "string") {
      return {
        ast: null,
        equationLabels: {},
        error: {
          code: "MARKDOWN_PARSE_ERROR",
          message: "Source must be a string.",
        },
      };
    }
    const { ast, equationLabels, error } = parseMarkdown(source);
    return { ast, equationLabels, error };
  }, [source]);
}

// ─── useParsedLatex ───────────────────────────────────────────────────────────

/**
 * Low-level hook that parses a raw LaTeX expression string and returns the
 * LatexNode AST and any parse error.
 *
 * @example
 * ```tsx
 * const { node, error } = useParsedLatex('\\frac{a}{b}');
 * ```
 */
export function useParsedLatex(source: string): {
  node: LatexNode | null;
  error: MathMarkdownError | null;
} {
  return useMemo(() => {
    if (typeof source !== "string") {
      return {
        node: null,
        error: {
          code: "LATEX_PARSE_ERROR",
          message: "LaTeX source must be a string.",
        },
      };
    }
    const { node, error } = parseLatex(source);
    return { node, error };
  }, [source]);
}

// ─── useEquationLabels ────────────────────────────────────────────────────────

/**
 * Manages an equation label registry across multiple MathMarkdown instances.
 * Pass `onEquationLabels` to each <MathMarkdown> and they will all register
 * their labels here. Use `ref(label)` to get an equation number by label.
 *
 * @example
 * ```tsx
 * const { labels, register, ref } = useEquationLabels();
 *
 * <MathMarkdown onEquationLabels={register}>
 *   {source}
 * </MathMarkdown>
 *
 * // In another component:
 * <Text>See equation {ref('eq:force')}</Text>
 * ```
 */
export function useEquationLabels(): {
  labels: Record<string, number>;
  register: (newLabels: Record<string, number>) => void;
  ref: (label: string) => string;
} {
  const [labels, setLabels] = useState<Record<string, number>>({});

  const register = useCallback((newLabels: Record<string, number>) => {
    setLabels((prev) => ({ ...prev, ...newLabels }));
  }, []);

  const ref = useCallback(
    (label: string): string => {
      const num = labels[label];
      return num != null ? `(${num})` : `(??)`;
    },
    [labels],
  );

  return { labels, register, ref };
}

// ─── useMathMarkdownError ─────────────────────────────────────────────────────

/**
 * Collects errors from MathMarkdown instances for logging or display.
 *
 * @example
 * ```tsx
 * const { errors, onError, clearErrors } = useMathMarkdownError();
 *
 * <MathMarkdown onError={onError}>{source}</MathMarkdown>
 *
 * {errors.length > 0 && <Text>Errors: {errors.length}</Text>}
 * ```
 */
export function useMathMarkdownError(): {
  errors: MathMarkdownError[];
  onError: (error: MathMarkdownError) => void;
  clearErrors: () => void;
} {
  const [errors, setErrors] = useState<MathMarkdownError[]>([]);

  const onError = useCallback((error: MathMarkdownError) => {
    setErrors((prev) => [...prev, error]);
  }, []);

  const clearErrors = useCallback(() => setErrors([]), []);

  return { errors, onError, clearErrors };
}
