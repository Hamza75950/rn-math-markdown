// ─── LaTeX Tokenizer ─────────────────────────────────────────────────────────
// Converts a raw LaTeX string into a flat token array for the parser.

export type TokenType =
  | "COMMAND" // \frac, \sqrt, \alpha …
  | "OPEN_BRACE" // {
  | "CLOSE_BRACE" // }
  | "OPEN_BRACKET" // [
  | "CLOSE_BRACKET" // ]
  | "OPEN_PAREN" // (
  | "CLOSE_PAREN" // )
  | "SUPERSCRIPT" // ^
  | "SUBSCRIPT" // _
  | "AMPERSAND" // & (column separator in matrix)
  | "NEWLINE_CMD" // \\
  | "TEXT" // plain alphanumeric text
  | "NUMBER" // numeric literal
  | "WHITESPACE"
  | "EOF";

export interface Token {
  type: TokenType;
  value: string;
  position: number;
}

const COMMAND_RE = /^\\([a-zA-Z]+|[^a-zA-Z\s])/;
const NUMBER_RE = /^-?\d+(\.\d+)?/;
const TEXT_RE = /^[a-zA-Z]+/;
const WS_RE = /^[\s\t]+/;

export function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let pos = 0;

  while (pos < input.length) {
    const remaining = input.slice(pos);

    // Double backslash → newline command
    if (remaining.startsWith("\\\\")) {
      tokens.push({ type: "NEWLINE_CMD", value: "\\\\", position: pos });
      pos += 2;
      continue;
    }

    // LaTeX command
    const cmdMatch = remaining.match(COMMAND_RE);
    if (cmdMatch) {
      tokens.push({ type: "COMMAND", value: cmdMatch[1] ?? "", position: pos });
      pos += cmdMatch[0]?.length ?? 0;
      continue;
    }

    const ch = remaining[0];

    switch (ch) {
      case "{":
        tokens.push({ type: "OPEN_BRACE", value: "{", position: pos });
        break;
      case "}":
        tokens.push({ type: "CLOSE_BRACE", value: "}", position: pos });
        break;
      case "[":
        tokens.push({ type: "OPEN_BRACKET", value: "[", position: pos });
        break;
      case "]":
        tokens.push({ type: "CLOSE_BRACKET", value: "]", position: pos });
        break;
      case "(":
        tokens.push({ type: "OPEN_PAREN", value: "(", position: pos });
        break;
      case ")":
        tokens.push({ type: "CLOSE_PAREN", value: ")", position: pos });
        break;
      case "^":
        tokens.push({ type: "SUPERSCRIPT", value: "^", position: pos });
        break;
      case "_":
        tokens.push({ type: "SUBSCRIPT", value: "_", position: pos });
        break;
      case "&":
        tokens.push({ type: "AMPERSAND", value: "&", position: pos });
        break;
      default: {
        // Whitespace
        const wsMatch = remaining.match(WS_RE);
        if (wsMatch) {
          tokens.push({ type: "WHITESPACE", value: wsMatch[0], position: pos });
          pos += wsMatch[0].length;
          continue;
        }
        // Number
        const numMatch = remaining.match(NUMBER_RE);
        if (numMatch) {
          tokens.push({ type: "NUMBER", value: numMatch[0], position: pos });
          pos += numMatch[0].length;
          continue;
        }
        // Plain text
        const txtMatch = remaining.match(TEXT_RE);
        if (txtMatch) {
          tokens.push({ type: "TEXT", value: txtMatch[0], position: pos });
          pos += txtMatch[0].length;
          continue;
        }
        // Single character fallback (operators, punctuation, etc.)
        tokens.push({ type: "TEXT", value: ch ?? "", position: pos });
      }
    }

    pos += 1;
  }

  tokens.push({ type: "EOF", value: "", position: pos });
  return tokens;
}
