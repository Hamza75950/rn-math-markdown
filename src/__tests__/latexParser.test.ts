import { parseLatex } from "../parsers/latexParser";

describe("latexParser", () => {
  test("returns root node", () => {
    const { node, error } = parseLatex("x");
    expect(error).toBeNull();
    expect(node.type).toBe("root");
  });

  test("parses fraction", () => {
    const { node, error } = parseLatex("\\frac{a}{b}");
    expect(error).toBeNull();
    const frac = node.children?.[0];
    expect(frac?.type).toBe("fraction");
    expect(frac?.numerator).toBeDefined();
    expect(frac?.denominator).toBeDefined();
  });

  test("parses sqrt", () => {
    const { node, error } = parseLatex("\\sqrt{x}");
    expect(error).toBeNull();
    expect(node.children?.[0]?.type).toBe("sqrt");
  });

  test("parses nth root", () => {
    const { node, error } = parseLatex("\\sqrt[3]{x}");
    expect(error).toBeNull();
    const sqrt = node.children?.[0];
    expect(sqrt?.type).toBe("sqrt");
    expect(sqrt?.index).toBeDefined();
  });

  test("parses greek symbols", () => {
    const { node } = parseLatex("\\alpha");
    const sym = node.children?.[0];
    expect(sym?.type).toBe("symbol");
    expect(sym?.value).toBe("α");
  });

  test("parses superscript", () => {
    const { node } = parseLatex("x^2");
    const supsub = node.children?.find((n) => n.type === "supsub");
    expect(supsub).toBeDefined();
    expect(supsub?.sup).toBeDefined();
  });

  test("parses subscript", () => {
    const { node } = parseLatex("x_i");
    const supsub = node.children?.find((n) => n.type === "supsub");
    expect(supsub?.sub).toBeDefined();
  });

  test("parses both sup and sub", () => {
    const { node } = parseLatex("x^2_i");
    const supsub = node.children?.find((n) => n.type === "supsub");
    expect(supsub?.sup).toBeDefined();
    expect(supsub?.sub).toBeDefined();
  });

  test("parses matrix environment", () => {
    const { node, error } = parseLatex(
      "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}",
    );
    expect(error).toBeNull();
    const matrix = node.children?.[0];
    expect(matrix?.type).toBe("matrix");
    expect(matrix?.envName).toBe("pmatrix");
  });

  test("does not throw on malformed input — returns fallback", () => {
    const { node } = parseLatex("\\frac{a}");
    expect(node).toBeDefined();
    expect(node.type).toBe("root");
  });
});
