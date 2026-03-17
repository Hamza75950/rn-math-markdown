import { tokenize } from "./latexTokenizer";
import type { Token } from "./latexTokenizer";
import type { LatexNode } from "../types";
import type { MathMarkdownError } from "../types";

// ─── Commands that consume exactly one group argument ─────────────────────────
const ONE_ARG_COMMANDS = new Set([
  "hat",
  "tilde",
  "vec",
  "dot",
  "bar",
  "overline",
  "underline",
  "overbrace",
  "underbrace",
  "text",
  "mathrm",
  "mathbf",
  "mathit",
  "mathbb",
  "mathcal",
  "mathfrak",
  "boldsymbol",
  "textbf",
  "textit",
]);

// ─── Greek letters and common symbols ─────────────────────────────────────────
const SYMBOLS: Record<string, string> = {
  alpha: "α",
  beta: "β",
  gamma: "γ",
  delta: "δ",
  epsilon: "ε",
  zeta: "ζ",
  eta: "η",
  theta: "θ",
  iota: "ι",
  kappa: "κ",
  lambda: "λ",
  mu: "μ",
  nu: "ν",
  xi: "ξ",
  pi: "π",
  rho: "ρ",
  sigma: "σ",
  tau: "τ",
  upsilon: "υ",
  phi: "φ",
  chi: "χ",
  psi: "ψ",
  omega: "ω",
  Alpha: "Α",
  Beta: "Β",
  Gamma: "Γ",
  Delta: "Δ",
  Epsilon: "Ε",
  Zeta: "Ζ",
  Eta: "Η",
  Theta: "Θ",
  Iota: "Ι",
  Kappa: "Κ",
  Lambda: "Λ",
  Mu: "Μ",
  Nu: "Ν",
  Xi: "Ξ",
  Pi: "Π",
  Rho: "Ρ",
  Sigma: "Σ",
  Tau: "Τ",
  Upsilon: "Υ",
  Phi: "Φ",
  Chi: "Χ",
  Psi: "Ψ",
  Omega: "Ω",
  // Operators
  times: "×",
  div: "÷",
  pm: "±",
  mp: "∓",
  cdot: "·",
  circ: "∘",
  bullet: "•",
  // Relations
  leq: "≤",
  geq: "≥",
  neq: "≠",
  approx: "≈",
  equiv: "≡",
  sim: "∼",
  simeq: "≃",
  propto: "∝",
  ll: "≪",
  gg: "≫",
  // Arrows
  to: "→",
  leftarrow: "←",
  rightarrow: "→",
  Leftarrow: "⇐",
  Rightarrow: "⇒",
  leftrightarrow: "↔",
  Leftrightarrow: "⟺",
  mapsto: "↦",
  uparrow: "↑",
  downarrow: "↓",
  // Logic / set
  forall: "∀",
  exists: "∃",
  nexists: "∄",
  in: "∈",
  notin: "∉",
  subset: "⊂",
  supset: "⊃",
  subseteq: "⊆",
  supseteq: "⊇",
  cup: "∪",
  cap: "∩",
  emptyset: "∅",
  land: "∧",
  lor: "∨",
  lnot: "¬",
  // Misc
  infty: "∞",
  partial: "∂",
  nabla: "∇",
  hbar: "ℏ",
  ell: "ℓ",
  Re: "ℜ",
  Im: "ℑ",
  aleph: "ℵ",
  wp: "℘",
  ldots: "…",
  cdots: "⋯",
  vdots: "⋮",
  ddots: "⋱",
  // Delimiters
  langle: "⟨",
  rangle: "⟩",
  lceil: "⌈",
  rceil: "⌉",
  lfloor: "⌊",
  rfloor: "⌋",
  // Functions (render as text)
  sin: "sin",
  cos: "cos",
  tan: "tan",
  sec: "sec",
  csc: "csc",
  cot: "cot",
  arcsin: "arcsin",
  arccos: "arccos",
  arctan: "arctan",
  sinh: "sinh",
  cosh: "cosh",
  tanh: "tanh",
  log: "log",
  ln: "ln",
  exp: "exp",
  lim: "lim",
  max: "max",
  min: "min",
  sup: "sup",
  inf: "inf",
  det: "det",
  gcd: "gcd",
  lcm: "lcm",
  deg: "deg",
  // Spaces
  " ": " ",
  ",": " ",
  ";": "  ",
  "!": "",
  quad: "    ",
  qquad: "        ",
};

// ─── Parser ───────────────────────────────────────────────────────────────────

export class LatexParser {
  private tokens: Token[];
  private pos = 0;

  constructor(private source: string) {
    this.tokens = tokenize(source);
  }

  private peek(): Token {
    return this.tokens[this.pos] ?? { type: "EOF", value: "", position: -1 };
  }

  private consume(): Token {
    const tok = this.tokens[this.pos];
    this.pos++;
    return tok ?? { type: "EOF", value: "", position: -1 };
  }

  private expect(type: Token["type"]): Token {
    const tok = this.consume();
    if (tok.type !== type) {
      throw new Error(
        `Expected ${type} but got ${tok.type} ("${tok.value}") at position ${tok.position}`,
      );
    }
    return tok;
  }

  private skipWhitespace(): void {
    while (this.peek().type === "WHITESPACE") {
      this.pos++;
    }
  }

  // ─── Public parse entry point ──────────────────────────────────────────────

  parse(): { node: LatexNode; error: MathMarkdownError | null } {
    try {
      const children = this.parseNodes(false);
      return {
        node: { type: "root", children },
        error: null,
      };
    } catch (e) {
      return {
        node: {
          type: "root",
          children: [{ type: "text", value: this.source }],
        },
        error: {
          code: "LATEX_PARSE_ERROR",
          message: e instanceof Error ? e.message : "Unknown LaTeX parse error",
          source: this.source,
          originalError: e,
        },
      };
    }
  }

  // ─── Parse a sequence of nodes until a stop condition ─────────────────────

  private parseNodes(insideGroup: boolean): LatexNode[] {
    const nodes: LatexNode[] = [];

    while (true) {
      const tok = this.peek();

      if (tok.type === "EOF") break;
      if (insideGroup && tok.type === "CLOSE_BRACE") break;
      if (tok.type === "AMPERSAND") break;
      if (tok.type === "NEWLINE_CMD") break;

      const node = this.parseAtom();
      if (node) nodes.push(node);
    }

    // Chain superscripts and subscripts
    return this.chainSupSub(nodes);
  }

  // ─── Chain ^ and _ into supsub nodes ──────────────────────────────────────

  private chainSupSub(nodes: LatexNode[]): LatexNode[] {
    const result: LatexNode[] = [];
    let i = 0;

    while (i < nodes.length) {
      const node = nodes[i];

      if (
        (node?.type === "superscript" || node?.type === "subscript") &&
        result.length > 0
      ) {
        const base = result.pop()!;
        const isSup = node?.type === "superscript";

        // Check if next node is the other script
        const next = nodes[i + 1];
        if (
          next &&
          ((isSup && next.type === "subscript") ||
            (!isSup && next.type === "superscript"))
        ) {
          const supNode = isSup ? node?.children?.[0] : next.children?.[0];
          const subNode = isSup ? next.children?.[0] : node?.children?.[0];
          const combined: LatexNode = { type: "supsub", base };
          if (supNode !== undefined) combined.sup = supNode;
          if (subNode !== undefined) combined.sub = subNode;
          result.push(combined);
          i += 2;
          continue;
        }

        const single: LatexNode = { type: "supsub", base };
        const scriptNode = node?.children?.[0];
        if (scriptNode !== undefined) {
          if (isSup) single.sup = scriptNode;
          else single.sub = scriptNode;
        }
        result.push(single);
      } else {
        if (node !== undefined) result.push(node);
      }
      i++;
    }

    return result;
  }

  // ─── Parse a single atom ───────────────────────────────────────────────────

  private parseAtom(): LatexNode | null {
    this.skipWhitespace();
    const tok = this.peek();

    switch (tok.type) {
      case "COMMAND":
        this.consume();
        return this.parseCommand(tok.value);

      case "OPEN_BRACE":
        return this.parseGroup();

      case "SUPERSCRIPT": {
        this.consume();
        const arg = this.parseArg();
        return { type: "superscript", children: [arg] };
      }

      case "SUBSCRIPT": {
        this.consume();
        const arg = this.parseArg();
        return { type: "subscript", children: [arg] };
      }

      case "NEWLINE_CMD":
        this.consume();
        return { type: "newline" };

      case "AMPERSAND":
        // Caller handles this
        return null;

      case "NUMBER":
        this.consume();
        return { type: "text", value: tok.value };

      case "TEXT":
        this.consume();
        return { type: "text", value: tok.value };

      case "WHITESPACE":
        this.consume();
        return { type: "space" };

      case "OPEN_PAREN":
        this.consume();
        return { type: "delimiter", value: "(" };

      case "CLOSE_PAREN":
        this.consume();
        return { type: "delimiter", value: ")" };

      case "OPEN_BRACKET":
        this.consume();
        return { type: "delimiter", value: "[" };

      case "CLOSE_BRACKET":
        this.consume();
        return { type: "delimiter", value: "]" };

      case "CLOSE_BRACE":
        // Should have been consumed by group parser; skip stray ones
        this.consume();
        return null;

      case "EOF":
        return null;

      default:
        this.consume();
        return { type: "text", value: tok.value };
    }
  }

  // ─── Parse a {group} ──────────────────────────────────────────────────────

  private parseGroup(): LatexNode {
    this.expect("OPEN_BRACE");
    const children = this.parseNodes(true);
    if (this.peek().type === "CLOSE_BRACE") this.consume();
    return { type: "group", children };
  }

  // ─── Parse one argument (group or single atom) ─────────────────────────────

  private parseArg(): LatexNode {
    this.skipWhitespace();
    if (this.peek().type === "OPEN_BRACE") {
      return this.parseGroup();
    }
    const node = this.parseAtom();
    return node ?? { type: "text", value: "" };
  }

  // ─── Optional bracket argument [..] ───────────────────────────────────────

  private parseOptionalArg(): LatexNode | null {
    this.skipWhitespace();
    if (this.peek().type !== "OPEN_BRACKET") return null;
    this.consume(); // [
    const children: LatexNode[] = [];
    while (this.peek().type !== "CLOSE_BRACKET" && this.peek().type !== "EOF") {
      const n = this.parseAtom();
      if (n) children.push(n);
    }
    if (this.peek().type === "CLOSE_BRACKET") this.consume();
    return { type: "group", children };
  }

  // ─── Command handler ───────────────────────────────────────────────────────

  private parseCommand(name: string): LatexNode {
    // Symbol lookup
    if (name in SYMBOLS) {
      const symValue = SYMBOLS[name] ?? name;
      return { type: "symbol", value: symValue };
    }

    switch (name) {
      case "frac": {
        const numerator = this.parseArg();
        const denominator = this.parseArg();
        return { type: "fraction", numerator, denominator };
      }

      case "sqrt": {
        const indexNode = this.parseOptionalArg();
        const radicand = this.parseArg();
        const sqrtNode: LatexNode = { type: "sqrt", radicand };
        if (indexNode !== null) sqrtNode.index = indexNode;
        return sqrtNode;
      }

      case "sum":
        return { type: "sum" };

      case "prod":
        return { type: "product" };

      case "int":
      case "iint":
      case "iiint":
      case "oint": {
        const symbol =
          name === "iint"
            ? "∬"
            : name === "iiint"
              ? "∭"
              : name === "oint"
                ? "∮"
                : "∫";
        return { type: "integral", value: symbol };
      }

      case "lim":
        return { type: "limit" };

      case "begin": {
        return this.parseEnvironment();
      }

      case "end": {
        // Consume the env name arg
        this.parseArg();
        return { type: "text", value: "" };
      }

      case "left": {
        const delim = this.parseDelimiter();
        return { type: "delimiter", value: delim };
      }

      case "right": {
        const delim = this.parseDelimiter();
        return { type: "delimiter", value: delim };
      }

      case "color": {
        const colorArg = this.parseArg();
        const content = this.parseArg();
        const colorVal =
          colorArg.children?.map((n) => n.value ?? "").join("") ??
          colorArg.value ??
          "";
        return { type: "color", color: colorVal, children: [content] };
      }

      case "label": {
        // Consume label name — handled at the markdown parser level
        this.parseArg();
        return { type: "text", value: "" };
      }

      case "ref": {
        const refArg = this.parseArg();
        const refName =
          refArg.children?.map((n) => n.value ?? "").join("") ??
          refArg.value ??
          "";
        return { type: "text", value: `(${refName})` };
      }

      default: {
        // One-arg decorator commands
        if (ONE_ARG_COMMANDS.has(name)) {
          const arg = this.parseArg();
          return { type: name as LatexNode["type"], children: [arg] };
        }
        // Unknown command — render as operator text
        return { type: "operator", value: name };
      }
    }
  }

  // ─── Parse \left / \right delimiter token ─────────────────────────────────

  private parseDelimiter(): string {
    this.skipWhitespace();
    const tok = this.peek();
    const MAP: Record<string, string> = {
      "(": "(",
      ")": ")",
      "[": "[",
      "]": "]",
      "{": "{",
      "}": "}",
      "|": "|",
      ".": "", // invisible delimiter
    };

    if (tok.type === "COMMAND") {
      this.consume();
      const CMD: Record<string, string> = {
        langle: "⟨",
        rangle: "⟩",
        lvert: "|",
        rvert: "|",
        lVert: "‖",
        rVert: "‖",
        lfloor: "⌊",
        rfloor: "⌋",
        lceil: "⌈",
        rceil: "⌉",
      };
      return CMD[tok.value] ?? tok.value;
    }

    if (tok.value in MAP) {
      this.consume();
      return MAP[tok.value] ?? "";
    }

    return "";
  }

  // ─── Parse \begin{env} … \end{env} ────────────────────────────────────────

  private parseEnvironment(): LatexNode {
    const nameArg = this.parseArg();
    const envName =
      nameArg.children?.map((n) => n.value ?? "").join("") ??
      nameArg.value ??
      "";

    const isMatrix = [
      "matrix",
      "pmatrix",
      "bmatrix",
      "Bmatrix",
      "vmatrix",
      "Vmatrix",
      "cases",
      "align",
      "align*",
      "aligned",
    ].includes(envName);

    if (isMatrix) {
      return this.parseMatrixEnv(envName);
    }

    // Generic env — parse until \end{envName}
    const children: LatexNode[] = [];
    while (true) {
      const tok = this.peek();
      if (tok.type === "EOF") break;
      if (tok.type === "COMMAND" && tok.value === "end") {
        this.consume();
        this.parseArg(); // consume the name
        break;
      }
      const n = this.parseAtom();
      if (n) children.push(n);
    }

    return { type: "environment", envName, children };
  }

  private parseMatrixEnv(envName: string): LatexNode {
    const rows: LatexNode[] = [];
    let currentCells: LatexNode[] = [];

    const flushRow = () => {
      if (currentCells.length > 0) {
        rows.push({ type: "matrix_row", children: [...currentCells] });
        currentCells = [];
      }
    };

    while (true) {
      this.skipWhitespace();
      const tok = this.peek();

      if (tok.type === "EOF") break;

      if (tok.type === "COMMAND" && tok.value === "end") {
        this.consume();
        this.parseArg();
        break;
      }

      if (tok.type === "AMPERSAND") {
        this.consume();
        currentCells.push({ type: "matrix_cell", children: [] });
        continue;
      }

      if (tok.type === "NEWLINE_CMD") {
        this.consume();
        flushRow();
        continue;
      }

      // Collect atoms for current cell
      const cell = this.parseAtom();
      if (cell) {
        if (currentCells.length === 0)
          currentCells.push({ type: "matrix_cell", children: [] });
        currentCells[currentCells.length - 1]?.children!.push(cell);
      }
    }

    flushRow();
    return { type: "matrix", envName, children: rows };
  }
}

// ─── Convenience function ─────────────────────────────────────────────────────

export function parseLatex(source: string): {
  node: LatexNode;
  error: MathMarkdownError | null;
} {
  return new LatexParser(source).parse();
}
