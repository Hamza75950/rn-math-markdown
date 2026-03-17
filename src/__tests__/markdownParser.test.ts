import { parseMarkdown } from "../parsers/markdownParser";

describe("markdownParser", () => {
  test("returns document node", () => {
    const { ast, error } = parseMarkdown("hello");
    expect(error).toBeNull();
    expect(ast.type).toBe("document");
  });

  test("parses h1 heading", () => {
    const { ast } = parseMarkdown("# Title");
    expect(ast.children?.[0]?.type).toBe("heading");
    expect(ast.children?.[0]?.level).toBe(1);
  });

  test("parses h3 heading", () => {
    const { ast } = parseMarkdown("### Sub");
    expect(ast.children?.[0]?.level).toBe(3);
  });

  test("parses bold", () => {
    const { ast } = parseMarkdown("**bold**");
    const para = ast.children?.[0];
    expect(para?.children?.some((n) => n.type === "bold")).toBe(true);
  });

  test("parses italic", () => {
    const { ast } = parseMarkdown("*italic*");
    const para = ast.children?.[0];
    expect(para?.children?.some((n) => n.type === "italic")).toBe(true);
  });

  test("parses inline code", () => {
    const { ast } = parseMarkdown("use `const` here");
    const para = ast.children?.[0];
    expect(para?.children?.some((n) => n.type === "code_inline")).toBe(true);
  });

  test("parses inline math", () => {
    const { ast } = parseMarkdown("value is $x^2$");
    const para = ast.children?.[0];
    const math = para?.children?.find((n) => n.type === "math_inline");
    expect(math?.content).toBe("x^2");
  });

  test("parses block math", () => {
    const { ast } = parseMarkdown("$$\nE = mc^2\n$$");
    expect(ast.children?.[0]?.type).toBe("math_block");
    expect(ast.children?.[0]?.content).toBe("E = mc^2");
  });

  test("extracts equation label", () => {
    const { ast, equationLabels } = parseMarkdown(
      "$$\nF = ma \\label{eq:force}\n$$",
    );
    expect(ast.children?.[0]?.label).toBe("eq:force");
    expect(equationLabels["eq:force"]).toBe(1);
  });

  test("numbers multiple equations in order", () => {
    const src = "$$\na \\label{eq:a}\n$$\n\n$$\nb \\label{eq:b}\n$$";
    const { equationLabels } = parseMarkdown(src);
    expect(equationLabels["eq:a"]).toBe(1);
    expect(equationLabels["eq:b"]).toBe(2);
  });

  test("parses code block with lang", () => {
    const { ast } = parseMarkdown('```python\nprint("hi")\n```');
    const block = ast.children?.[0];
    expect(block?.type).toBe("code_block");
    expect(block?.lang).toBe("python");
  });

  test("parses blockquote", () => {
    const { ast } = parseMarkdown("> quoted text");
    expect(ast.children?.[0]?.type).toBe("blockquote");
  });

  test("parses unordered list", () => {
    const { ast } = parseMarkdown("- item one\n- item two");
    const list = ast.children?.[0];
    expect(list?.type).toBe("list");
    expect(list?.ordered).toBe(false);
    expect(list?.children?.length).toBe(2);
  });

  test("parses ordered list", () => {
    const { ast } = parseMarkdown("1. first\n2. second");
    expect(ast.children?.[0]?.ordered).toBe(true);
  });

  test("parses task list checked and unchecked", () => {
    const { ast } = parseMarkdown("- [x] done\n- [ ] todo");
    const items = ast.children?.[0]?.children;
    expect(items?.[0]?.type).toBe("task_item");
    expect(items?.[0]?.checked).toBe(true);
    expect(items?.[1]?.checked).toBe(false);
  });

  test("parses table", () => {
    const { ast } = parseMarkdown("| A | B |\n|---|---|\n| 1 | 2 |");
    const table = ast.children?.[0];
    expect(table?.type).toBe("table");
    expect(table?.children?.length).toBe(2);
  });

  test("parses horizontal rule", () => {
    const { ast } = parseMarkdown("---");
    expect(ast.children?.[0]?.type).toBe("hr");
  });

  test("handles empty string without error", () => {
    const { ast, error } = parseMarkdown("");
    expect(error).toBeNull();
    expect(ast.children?.length).toBe(0);
  });
});
