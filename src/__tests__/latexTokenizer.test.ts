import { tokenize } from "../parsers/latexTokenizer";

describe("latexTokenizer", () => {
  test("tokenizes plain text", () => {
    const tokens = tokenize("abc");
    expect(tokens[0]).toMatchObject({ type: "TEXT", value: "abc" });
  });

  test("tokenizes a command", () => {
    const tokens = tokenize("\\frac");
    expect(tokens[0]).toMatchObject({ type: "COMMAND", value: "frac" });
  });

  test("tokenizes braces", () => {
    const tokens = tokenize("{a}");
    expect(tokens[0]).toMatchObject({ type: "OPEN_BRACE" });
    expect(tokens[1]).toMatchObject({ type: "TEXT", value: "a" });
    expect(tokens[2]).toMatchObject({ type: "CLOSE_BRACE" });
  });

  test("tokenizes superscript and subscript", () => {
    const tokens = tokenize("x^2_i");
    const types = tokens.map((t) => t.type);
    expect(types).toContain("SUPERSCRIPT");
    expect(types).toContain("SUBSCRIPT");
  });

  test("tokenizes double backslash as NEWLINE_CMD", () => {
    const tokens = tokenize("\\\\");
    expect(tokens[0]).toMatchObject({ type: "NEWLINE_CMD" });
  });

  test("always ends with EOF", () => {
    const tokens = tokenize("anything");
    const lastToken = tokens[tokens.length - 1];
    expect(lastToken).toBeDefined();
    expect(lastToken?.type).toBe("EOF");
  });
});
