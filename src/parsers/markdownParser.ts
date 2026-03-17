import type { MarkdownNode, MathMarkdownError } from "../types";

// ─── Markdown Parser ──────────────────────────────────────────────────────────
// Hand-written recursive descent parser producing a MarkdownNode AST.
// Supports: headings, paragraphs, bold, italic, bold-italic, inline code,
// code blocks, blockquotes, tables, ordered/unordered lists, task lists,
// inline math ($…$), block math ($$…$$), hard/soft breaks, HR.

// ─── Inline parsing ───────────────────────────────────────────────────────────

function parseInline(text: string): MarkdownNode[] {
  const nodes: MarkdownNode[] = [];
  let i = 0;
  let buffer = "";

  const flush = () => {
    if (buffer) {
      nodes.push({ type: "text", content: buffer });
      buffer = "";
    }
  };

  while (i < text.length) {
    // Escaped character
    if (text[i] === "\\" && i + 1 < text.length) {
      buffer += text[i + 1];
      i += 2;
      continue;
    }

    // Block math $$ (inline occurrence — e.g., in table cells)
    if (text[i] === "$" && text[i + 1] === "$") {
      flush();
      const start = i + 2;
      const end = text.indexOf("$$", start);
      if (end !== -1) {
        nodes.push({
          type: "math_block",
          content: text.slice(start, end).trim(),
        });
        i = end + 2;
        continue;
      }
    }

    // Inline math $…$
    if (text[i] === "$") {
      flush();
      const start = i + 1;
      const end = text.indexOf("$", start);
      if (end !== -1) {
        nodes.push({
          type: "math_inline",
          content: text.slice(start, end).trim(),
        });
        i = end + 1;
        continue;
      }
    }

    // Inline code `…`
    if (text[i] === "`") {
      flush();
      const start = i + 1;
      const end = text.indexOf("`", start);
      if (end !== -1) {
        nodes.push({ type: "code_inline", content: text.slice(start, end) });
        i = end + 1;
        continue;
      }
    }

    // Bold-italic ***…*** or ___…___
    if (
      (text[i] === "*" && text[i + 1] === "*" && text[i + 2] === "*") ||
      (text[i] === "_" && text[i + 1] === "_" && text[i + 2] === "_")
    ) {
      flush();
      const marker = text[i] as string;
      const end = text.indexOf(marker.repeat(3), i + 3);
      if (end !== -1) {
        nodes.push({
          type: "bold_italic",
          children: parseInline(text.slice(i + 3, end)),
        });
        i = end + 3;
        continue;
      }
    }

    // Bold **…** or __…__
    if (
      (text[i] === "*" && text[i + 1] === "*") ||
      (text[i] === "_" && text[i + 1] === "_")
    ) {
      flush();
      const marker = (text[i] as string).repeat(2);
      const end = text.indexOf(marker, i + 2);
      if (end !== -1) {
        nodes.push({
          type: "bold",
          children: parseInline(text.slice(i + 2, end)),
        });
        i = end + 2;
        continue;
      }
    }

    // Italic *…* or _…_
    if (text[i] === "*" || text[i] === "_") {
      flush();
      const marker = text[i] as string;
      const end = text.indexOf(marker, i + 1);
      if (end !== -1) {
        nodes.push({
          type: "italic",
          children: parseInline(text.slice(i + 1, end)),
        });
        i = end + 1;
        continue;
      }
    }

    // Hard break (two spaces + newline)
    if (text[i] === " " && text[i + 1] === " " && text[i + 2] === "\n") {
      flush();
      nodes.push({ type: "hardbreak" });
      i += 3;
      continue;
    }

    buffer += text[i];
    i++;
  }

  flush();
  return nodes;
}

// ─── Block parsing ─────────────────────────────────────────────────────────────

export class MarkdownParser {
  private lines: string[];
  private pos = 0;

  constructor(private source: string) {
    this.lines = source.split("\n");
  }

  private peek(offset = 0): string | undefined {
    return this.lines[this.pos + offset];
  }

  private consume(): string {
    return this.lines[this.pos++] ?? "";
  }

  private isEOF(): boolean {
    return this.pos >= this.lines.length;
  }

  // ─── Public parse ──────────────────────────────────────────────────────────

  parse(): { ast: MarkdownNode; error: MathMarkdownError | null } {
    try {
      const children = this.parseBlocks();
      return {
        ast: { type: "document", children },
        error: null,
      };
    } catch (e) {
      return {
        ast: {
          type: "document",
          children: [
            {
              type: "paragraph",
              children: [{ type: "text", content: this.source }],
            },
          ],
        },
        error: {
          code: "MARKDOWN_PARSE_ERROR",
          message:
            e instanceof Error ? e.message : "Unknown Markdown parse error",
          source: this.source,
          originalError: e,
        },
      };
    }
  }

  private parseBlocks(): MarkdownNode[] {
    const nodes: MarkdownNode[] = [];

    while (!this.isEOF()) {
      const line = this.peek() ?? "";

      // Empty line
      if (line.trim() === "") {
        this.consume();
        continue;
      }

      // Fenced code block ```lang
      if (/^```/.test(line)) {
        nodes.push(this.parseCodeBlock());
        continue;
      }

      // Block math $$
      if (line.trim() === "$$") {
        nodes.push(this.parseMathBlock());
        continue;
      }

      // Display math \[…\]
      if (line.trim() === "\\[") {
        nodes.push(this.parseDisplayMath());
        continue;
      }

      // Heading
      const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
      if (headingMatch) {
        this.consume();
        const hashes = headingMatch[1] ?? "";
        const headingText = headingMatch[2] ?? "";
        nodes.push({
          type: "heading",
          level: hashes.length,
          children: parseInline(headingText.trim()),
        });
        continue;
      }

      // HR
      if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line.trim())) {
        this.consume();
        nodes.push({ type: "hr" });
        continue;
      }

      // Blockquote
      if (/^>\s?/.test(line)) {
        nodes.push(this.parseBlockquote());
        continue;
      }

      // Table (starts with |)
      if (/^\|/.test(line)) {
        const tableNode = this.tryParseTable();
        if (tableNode) {
          nodes.push(tableNode);
          continue;
        }
      }

      // Ordered list
      if (/^\d+\.\s/.test(line)) {
        nodes.push(this.parseList(true));
        continue;
      }

      // Unordered list
      if (/^[-*+]\s/.test(line)) {
        nodes.push(this.parseList(false));
        continue;
      }

      // Paragraph
      nodes.push(this.parseParagraph());
    }

    return nodes;
  }

  // ─── Code block ───────────────────────────────────────────────────────────

  private parseCodeBlock(): MarkdownNode {
    const firstLine = this.consume();
    const lang = firstLine.replace(/^```/, "").trim();
    const lines: string[] = [];

    while (!this.isEOF()) {
      const line = this.consume();
      if (/^```\s*$/.test(line)) break;
      lines.push(line);
    }

    return { type: "code_block", lang, content: lines.join("\n") };
  }

  // ─── Block math $$…$$ ─────────────────────────────────────────────────────

  private parseMathBlock(): MarkdownNode {
    this.consume(); // opening $$
    const lines: string[] = [];
    let label: string | undefined;

    while (!this.isEOF()) {
      const line = this.peek() ?? "";
      if (line.trim() === "$$") {
        this.consume();
        break;
      }
      // Extract \label{name}
      const labelMatch = line.match(/\\label\{([^}]+)\}/);
      if (labelMatch) label = labelMatch[1];
      lines.push(this.consume());
    }

    const mathBlock: MarkdownNode = {
      type: "math_block",
      content: lines.join("\n").trim(),
    };
    if (label !== undefined) mathBlock.label = label;
    return mathBlock;
  }

  // ─── Display math \[…\] ───────────────────────────────────────────────────

  private parseDisplayMath(): MarkdownNode {
    this.consume(); // \[
    const lines: string[] = [];
    let label: string | undefined;

    while (!this.isEOF()) {
      const line = this.peek() ?? "";
      if (line.trim() === "\\]") {
        this.consume();
        break;
      }
      const labelMatch = line.match(/\\label\{([^}]+)\}/);
      if (labelMatch) label = labelMatch[1];
      lines.push(this.consume());
    }

    const displayBlock: MarkdownNode = {
      type: "math_block",
      content: lines.join("\n").trim(),
    };
    if (label !== undefined) displayBlock.label = label;
    return displayBlock;
  }

  // ─── Blockquote ───────────────────────────────────────────────────────────

  private parseBlockquote(): MarkdownNode {
    const lines: string[] = [];

    while (!this.isEOF()) {
      const line = this.peek() ?? "";
      if (!/^>\s?/.test(line)) break;
      lines.push(this.consume().replace(/^>\s?/, ""));
    }

    // Recursively parse blockquote content
    const inner = new MarkdownParser(lines.join("\n")).parse();
    return { type: "blockquote", children: inner.ast.children ?? [] };
  }

  // ─── Table ────────────────────────────────────────────────────────────────

  private tryParseTable(): MarkdownNode | null {
    const headerLine = this.peek(0);
    const separatorLine = this.peek(1);

    if (!headerLine || !separatorLine) return null;
    if (!/^\|[-| :]+\|?\s*$/.test(separatorLine)) return null;

    this.consume(); // header
    this.consume(); // separator

    const parseAlign = (cell: string): "left" | "center" | "right" | null => {
      const c = cell.trim();
      if (c.startsWith(":") && c.endsWith(":")) return "center";
      if (c.endsWith(":")) return "right";
      if (c.startsWith(":")) return "left";
      return null;
    };

    const splitCells = (line: string): string[] =>
      line
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((c) => c.trim());

    const headerCells = splitCells(headerLine);
    const separatorCells = splitCells(separatorLine);
    const align = separatorCells.map(parseAlign);

    const headerRow: MarkdownNode = {
      type: "table_row",
      children: headerCells.map((cell) => ({
        type: "table_cell" as const,
        isHeader: true,
        children: parseInline(cell),
      })),
    };

    const rows: MarkdownNode[] = [headerRow];

    while (!this.isEOF()) {
      const line = this.peek() ?? "";
      if (!/^\|/.test(line)) break;
      const cells = splitCells(this.consume());
      rows.push({
        type: "table_row",
        children: cells.map((cell) => ({
          type: "table_cell" as const,
          isHeader: false,
          children: parseInline(cell),
        })),
      });
    }

    return { type: "table", align, children: rows };
  }

  // ─── List ─────────────────────────────────────────────────────────────────

  private parseList(ordered: boolean): MarkdownNode {
    const items: MarkdownNode[] = [];
    const baseIndent = (this.peek() ?? "").match(/^(\s*)/)?.[1]?.length ?? 0;

    while (!this.isEOF()) {
      const line = this.peek() ?? "";
      const indent = line.match(/^(\s*)/)?.[1]?.length ?? 0;

      // Stop if line is not a list item at same indent level
      const isOrderedItem = /^\s*\d+\.\s/.test(line);
      const isUnorderedItem = /^\s*[-*+]\s/.test(line);

      if (indent < baseIndent || (!isOrderedItem && !isUnorderedItem)) break;
      if (ordered !== isOrderedItem && !isUnorderedItem) break;

      this.consume();

      const content = line.replace(/^\s*(\d+\.|[-*+])\s/, "");

      // Task item
      const taskMatch = content.match(/^\[( |x|X)\]\s*(.*)/);
      if (taskMatch) {
        items.push({
          type: "task_item",
          checked: (taskMatch[1] ?? "").toLowerCase() === "x",
          children: parseInline(taskMatch[2] ?? ""),
        });
        continue;
      }

      // Regular item — check for nested list
      const children: MarkdownNode[] = parseInline(content);
      const nextLine = this.peek() ?? "";

      if (/^\s{2,}[-*+\d]/.test(nextLine)) {
        const isNextOrdered = /^\s*\d+\./.test(nextLine);
        children.push(this.parseList(isNextOrdered));
      }

      items.push({ type: "list_item", children });
    }

    return { type: "list", ordered, start: 1, children: items };
  }

  // ─── Paragraph ────────────────────────────────────────────────────────────

  private parseParagraph(): MarkdownNode {
    const lines: string[] = [];

    while (!this.isEOF()) {
      const line = this.peek() ?? "";

      // Stop at blank line or block-level elements
      if (
        line.trim() === "" ||
        /^#{1,6}\s/.test(line) ||
        /^```/.test(line) ||
        line.trim() === "$$" ||
        /^(-{3,}|\*{3,}|_{3,})\s*$/.test(line.trim()) ||
        /^>\s?/.test(line) ||
        /^\|/.test(line) ||
        /^\s*(\d+\.|[-*+])\s/.test(line)
      ) {
        break;
      }

      lines.push(this.consume());
    }

    const text = lines.join("\n");
    return { type: "paragraph", children: parseInline(text) };
  }
}

// ─── Label extractor ──────────────────────────────────────────────────────────

export function extractEquationLabels(
  ast: MarkdownNode,
): Record<string, number> {
  const labels: Record<string, number> = {};
  let counter = 0;

  const walk = (node: MarkdownNode) => {
    if (node.type === "math_block") {
      if (node.label) {
        counter++;
        labels[node.label] = counter;
        node.equationNumber = counter;
      }
      return;
    }
    node.children?.forEach(walk);
  };

  walk(ast);
  return labels;
}

// ─── Convenience function ─────────────────────────────────────────────────────

export function parseMarkdown(source: string): {
  ast: MarkdownNode;
  equationLabels: Record<string, number>;
  error: MathMarkdownError | null;
} {
  const parser = new MarkdownParser(source);
  const { ast, error } = parser.parse();
  const equationLabels = extractEquationLabels(ast);
  return { ast, equationLabels, error };
}
