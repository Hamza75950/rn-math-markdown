import type { SyntaxTheme } from "../types";

// ─── Minimal Syntax Highlighter ───────────────────────────────────────────────
// Returns an array of { text, color } spans for a code string + language.
// No external dependencies — pure regex-based, handles JS/TS/Python/Rust/Go/etc.

export interface SyntaxSpan {
  text: string;
  color: string;
}

type TokenRule = {
  regex: RegExp;
  category: keyof SyntaxTheme;
};

// ─── Language rule sets ───────────────────────────────────────────────────────

const JS_TS_RULES: TokenRule[] = [
  { regex: /^(\/\/[^\n]*)/, category: "comment" },
  { regex: /^(\/\*[\s\S]*?\*\/)/, category: "comment" },
  {
    regex:
      /^(import|export|from|default|class|extends|new|return|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|typeof|instanceof|in|of|const|let|var|function|async|await|yield|static|get|set|public|private|protected|abstract|interface|type|enum|namespace|declare|as|is|keyof|readonly|override|satisfies|void|null|undefined|true|false|this|super)\b/,
    category: "keyword",
  },
  { regex: /^(`[^`]*`)/, category: "string" },
  { regex: /^("[^"\\]*(?:\\.[^"\\]*)*")/, category: "string" },
  { regex: /^('[^'\\]*(?:\\.[^'\\]*)*')/, category: "string" },
  { regex: /^(\b\d+\.?\d*\b)/, category: "number" },
  { regex: /^([A-Z][a-zA-Z0-9_]*)/, category: "builtin" },
  { regex: /^([a-zA-Z_$][a-zA-Z0-9_$]*)\s*(?=\()/, category: "function" },
  { regex: /^([a-zA-Z_$][a-zA-Z0-9_$]*)/, category: "default" },
  { regex: /^([=!<>+\-*/&|^~%?:]+)/, category: "operator" },
  { regex: /^([{}()[\];,\.])/, category: "punctuation" },
];

const PYTHON_RULES: TokenRule[] = [
  { regex: /^(#[^\n]*)/, category: "comment" },
  { regex: /^("""[\s\S]*?"""|'''[\s\S]*?''')/, category: "string" },
  { regex: /^("[^"\\]*(?:\\.[^"\\]*)*")/, category: "string" },
  { regex: /^('[^'\\]*(?:\\.[^'\\]*)*')/, category: "string" },
  {
    regex:
      /^(def|class|import|from|as|return|if|elif|else|for|while|break|continue|try|except|finally|raise|with|yield|lambda|pass|global|nonlocal|del|and|or|not|in|is|True|False|None|async|await)\b/,
    category: "keyword",
  },
  { regex: /^(\b\d+\.?\d*\b)/, category: "number" },
  { regex: /^([A-Z][a-zA-Z0-9_]*)/, category: "builtin" },
  { regex: /^([a-zA-Z_][a-zA-Z0-9_]*)\s*(?=\()/, category: "function" },
  { regex: /^([a-zA-Z_][a-zA-Z0-9_]*)/, category: "default" },
  { regex: /^([=!<>+\-*/&|^~%@]+)/, category: "operator" },
  { regex: /^([{}()[\]:,\.])/, category: "punctuation" },
];

const GENERIC_RULES: TokenRule[] = [
  { regex: /^(\/\/[^\n]*)/, category: "comment" },
  { regex: /^(#[^\n]*)/, category: "comment" },
  { regex: /^("[^"]*"|'[^']*')/, category: "string" },
  { regex: /^(\b\d+\.?\d*\b)/, category: "number" },
  { regex: /^([a-zA-Z_$][a-zA-Z0-9_$]*)/, category: "default" },
  { regex: /^([=!<>+\-*/&|^~%?:]+)/, category: "operator" },
  { regex: /^([{}()[\];,\.])/, category: "punctuation" },
];

function getRules(lang: string): TokenRule[] {
  const l = lang.toLowerCase();
  if (["js", "javascript", "ts", "typescript", "jsx", "tsx"].includes(l))
    return JS_TS_RULES;
  if (["py", "python"].includes(l)) return PYTHON_RULES;
  return GENERIC_RULES;
}

// ─── Tokenize ─────────────────────────────────────────────────────────────────

export function highlight(
  code: string,
  lang: string,
  theme: SyntaxTheme,
): SyntaxSpan[] {
  const rules = getRules(lang);
  const spans: SyntaxSpan[] = [];
  let remaining = code;

  while (remaining.length > 0) {
    let matched = false;

    // Whitespace — preserve as-is
    const wsMatch = remaining.match(/^(\s+)/);
    if (wsMatch) {
      //@ts-ignore
      spans.push({ text: wsMatch[1], color: theme.default });
      remaining = remaining.slice(wsMatch[1]?.length);
      continue;
    }

    for (const rule of rules) {
      const m = remaining.match(rule.regex);
      if (m) {
        //@ts-ignore
        spans.push({ text: m[1], color: theme[rule.category] });
        remaining = remaining.slice(m[1]?.length);
        matched = true;
        break;
      }
    }

    if (!matched) {
      // Single unknown character
      //@ts-ignore
      spans.push({ text: remaining[0], color: theme.default });
      remaining = remaining.slice(1);
    }
  }

  return spans;
}
