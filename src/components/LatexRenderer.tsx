import React from "react";
import { Text, View, StyleSheet } from "react-native";
import type { LatexNode } from "../types";
import type { MathMarkdownTheme } from "../types";

// ─── Native LaTeX Renderer ────────────────────────────────────────────────────
// Converts a parsed LatexNode AST into React Native <Text> / <View> elements.
// No WebView, no SVG — pure RN primitives.

interface RenderCtx {
  theme: MathMarkdownTheme;
  fontSize: number;
  fontScale: number;
  /** Whether we are currently inside a block (display) math context */
  isBlock: boolean;
}

// ─── Main render function ─────────────────────────────────────────────────────

export function renderLatexNode(
  node: LatexNode,
  ctx: RenderCtx,
  key?: string | number,
): React.ReactNode {
  const { theme, fontSize, fontScale } = ctx;
  const mathFontSize = fontSize * fontScale;
  const baseColor = theme.mathColor;

  switch (node.type) {
    case "root": {
      const children = node.children?.map((child, i) =>
        renderLatexNode(child, ctx, i),
      );
      return (
        <Text key={key} style={{ color: baseColor, fontSize: mathFontSize }}>
          {children}
        </Text>
      );
    }

    case "text":
    case "symbol":
    case "operator":
      return (
        <Text
          key={key}
          style={{
            color: node.type === "operator" ? baseColor : baseColor,
            fontSize: mathFontSize,
            fontFamily: theme.fonts.math,
          }}
        >
          {node.value ?? ""}
        </Text>
      );

    case "space":
      return <Text key={key}> </Text>;

    case "newline":
      return <Text key={key}>{"\n"}</Text>;

    case "delimiter":
      return (
        <Text
          key={key}
          style={{
            fontSize: mathFontSize * 1.2,
            color: baseColor,
            fontFamily: theme.fonts.math,
          }}
        >
          {node.value ?? ""}
        </Text>
      );

    case "fraction":
      return <FractionNode key={key} node={node} ctx={ctx} />;

    case "sqrt":
      return <SqrtNode key={key} node={node} ctx={ctx} />;

    case "supsub":
      return <SupSubNode key={key} node={node} ctx={ctx} />;

    case "superscript":
      return (
        <Text
          key={key}
          style={{
            fontSize: mathFontSize * 0.65,
            color: baseColor,
            lineHeight: mathFontSize,
          }}
        >
          {node.children?.map((c, i) =>
            renderLatexNode(c, { ...ctx, fontSize: fontSize * 0.65 }, i),
          )}
        </Text>
      );

    case "subscript":
      return (
        <Text
          key={key}
          style={{
            fontSize: mathFontSize * 0.65,
            color: baseColor,
            lineHeight: mathFontSize,
          }}
        >
          {node.children?.map((c, i) =>
            renderLatexNode(c, { ...ctx, fontSize: fontSize * 0.65 }, i),
          )}
        </Text>
      );

    case "group":
      return (
        <Text key={key} style={{ color: baseColor, fontSize: mathFontSize }}>
          {node.children?.map((c, i) => renderLatexNode(c, ctx, i))}
        </Text>
      );

    case "sum":
      return (
        <Text
          key={key}
          style={{ fontSize: mathFontSize * 1.4, color: baseColor }}
        >
          {"Σ"}
        </Text>
      );

    case "product":
      return (
        <Text
          key={key}
          style={{ fontSize: mathFontSize * 1.4, color: baseColor }}
        >
          {"Π"}
        </Text>
      );

    case "integral":
      return (
        <Text
          key={key}
          style={{ fontSize: mathFontSize * 1.4, color: baseColor }}
        >
          {node.value ?? "∫"}
        </Text>
      );

    case "limit":
      return (
        <Text
          key={key}
          style={{
            fontSize: mathFontSize,
            color: baseColor,
            fontStyle: "italic",
          }}
        >
          {"lim"}
        </Text>
      );

    case "overline":
      return (
        <OverUnderNode
          key={key}
          node={node}
          ctx={ctx}
          position="over"
          symbol="‾"
        />
      );

    case "underline":
      return (
        <OverUnderNode
          key={key}
          node={node}
          ctx={ctx}
          position="under"
          symbol="‾"
        />
      );

    case "hat":
      return (
        <OverUnderNode
          key={key}
          node={node}
          ctx={ctx}
          position="over"
          symbol="^"
        />
      );

    case "tilde":
      return (
        <OverUnderNode
          key={key}
          node={node}
          ctx={ctx}
          position="over"
          symbol="~"
        />
      );

    case "vec":
      return (
        <OverUnderNode
          key={key}
          node={node}
          ctx={ctx}
          position="over"
          symbol="→"
        />
      );

    case "dot":
      return (
        <OverUnderNode
          key={key}
          node={node}
          ctx={ctx}
          position="over"
          symbol="·"
        />
      );

    case "bar":
      return (
        <OverUnderNode
          key={key}
          node={node}
          ctx={ctx}
          position="over"
          symbol="—"
        />
      );

    case "overbrace":
      return (
        <OverUnderNode
          key={key}
          node={node}
          ctx={ctx}
          position="over"
          symbol="⏞"
        />
      );

    case "underbrace":
      return (
        <OverUnderNode
          key={key}
          node={node}
          ctx={ctx}
          position="under"
          symbol="⏟"
        />
      );

    case "text_font":
    case "mathrm":
    case "mathbf":
    case "mathit":
    case "mathbb":
    case "mathcal":
    case "mathfrak": {
      const isBold = node.type === "mathbf";
      const isItalic = node.type === "mathit";
      return (
        <Text
          key={key}
          style={{
            fontWeight: isBold ? "bold" : "normal",
            fontStyle: isItalic ? "italic" : "normal",
            fontSize: mathFontSize,
            color: baseColor,
          }}
        >
          {node.children?.map((c, i) => renderLatexNode(c, ctx, i))}
        </Text>
      );
    }

    case "color": {
      return (
        <Text
          key={key}
          style={{ color: node.color ?? baseColor, fontSize: mathFontSize }}
        >
          {node.children?.map((c, i) => renderLatexNode(c, ctx, i))}
        </Text>
      );
    }

    case "matrix":
      return <MatrixNode key={key} node={node} ctx={ctx} />;

    case "environment":
      return (
        <Text key={key} style={{ color: baseColor, fontSize: mathFontSize }}>
          {node.children?.map((c, i) => renderLatexNode(c, ctx, i))}
        </Text>
      );

    case "unknown":
    default:
      return (
        <Text
          key={key}
          style={{ color: theme.mutedColor, fontSize: mathFontSize }}
        >
          {node.value ?? "?"}
        </Text>
      );
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface NodeProps {
  node: LatexNode;
  ctx: RenderCtx;
}

function FractionNode({ node, ctx }: NodeProps): React.ReactElement {
  const { theme, fontSize, fontScale } = ctx;
  const fs = fontSize * fontScale;
  const smallCtx = { ...ctx, fontSize: fontSize * 0.85 };

  return (
    <View style={styles.fractionContainer}>
      <View style={styles.fractionPart}>
        <Text
          style={{
            color: theme.mathColor,
            fontSize: fs * 0.85,
            textAlign: "center",
          }}
        >
          {node.numerator ? renderLatexNode(node.numerator, smallCtx) : null}
        </Text>
      </View>
      <View
        style={[styles.fractionLine, { backgroundColor: theme.mathColor }]}
      />
      <View style={styles.fractionPart}>
        <Text
          style={{
            color: theme.mathColor,
            fontSize: fs * 0.85,
            textAlign: "center",
          }}
        >
          {node.denominator
            ? renderLatexNode(node.denominator, smallCtx)
            : null}
        </Text>
      </View>
    </View>
  );
}

function SqrtNode({ node, ctx }: NodeProps): React.ReactElement {
  const { theme, fontSize, fontScale } = ctx;
  const fs = fontSize * fontScale;

  return (
    <View style={styles.sqrtContainer}>
      {node.index && (
        <Text
          style={{
            color: theme.mathColor,
            fontSize: fs * 0.6,
            alignSelf: "flex-start",
            marginBottom: 2,
            marginRight: 1,
          }}
        >
          {renderLatexNode(node.index, { ...ctx, fontSize: fontSize * 0.6 })}
        </Text>
      )}
      <Text
        style={{
          color: theme.mathColor,
          fontSize: fs * 1.2,
          lineHeight: fs * 1.3,
        }}
      >
        {"√"}
      </Text>
      <View style={[styles.sqrtContent, { borderTopColor: theme.mathColor }]}>
        <Text style={{ color: theme.mathColor, fontSize: fs }}>
          {node.radicand ? renderLatexNode(node.radicand, ctx) : null}
        </Text>
      </View>
    </View>
  );
}

function SupSubNode({ node, ctx }: NodeProps): React.ReactElement {
  const { theme, fontSize, fontScale } = ctx;
  const fs = fontSize * fontScale;
  const smallFs = fs * 0.65;
  const smallCtx = { ...ctx, fontSize: fontSize * 0.65 };

  return (
    <View style={styles.supSubContainer}>
      {/* Superscript */}
      {node.sup && (
        <Text
          style={{
            color: theme.mathColor,
            fontSize: smallFs,
            lineHeight: smallFs,
            alignSelf: "flex-start",
          }}
        >
          {renderLatexNode(node.sup, smallCtx)}
        </Text>
      )}
      {/* Base */}
      <Text
        style={{ color: theme.mathColor, fontSize: fs, lineHeight: fs * 1.2 }}
      >
        {node.base ? renderLatexNode(node.base, ctx) : null}
      </Text>
      {/* Subscript */}
      {node.sub && (
        <Text
          style={{
            color: theme.mathColor,
            fontSize: smallFs,
            lineHeight: smallFs,
            alignSelf: "flex-end",
          }}
        >
          {renderLatexNode(node.sub, smallCtx)}
        </Text>
      )}
    </View>
  );
}

function OverUnderNode({
  node,
  ctx,
  position,
  symbol,
}: NodeProps & {
  position: "over" | "under";
  symbol: string;
}): React.ReactElement {
  const { theme, fontSize, fontScale } = ctx;
  const fs = fontSize * fontScale;

  const accent = (
    <Text
      style={{
        color: theme.mathColor,
        fontSize: fs * 0.75,
        textAlign: "center",
      }}
    >
      {symbol}
    </Text>
  );
  const body = (
    <Text style={{ color: theme.mathColor, fontSize: fs }}>
      {node.children?.map((c, i) => renderLatexNode(c, ctx, i))}
    </Text>
  );

  return (
    <View style={{ alignItems: "center" }}>
      {position === "over" ? accent : body}
      {position === "over" ? body : accent}
    </View>
  );
}

function MatrixNode({ node, ctx }: NodeProps): React.ReactElement {
  const { theme, fontSize, fontScale } = ctx;
  const fs = fontSize * fontScale;
  const envName = node.envName ?? "matrix";

  const leftDelim =
    envName === "pmatrix"
      ? "("
      : envName === "bmatrix"
        ? "["
        : envName === "Bmatrix"
          ? "{"
          : envName === "vmatrix"
            ? "|"
            : envName === "Vmatrix"
              ? "‖"
              : envName === "cases"
                ? "{"
                : "";

  const rightDelim =
    envName === "pmatrix"
      ? ")"
      : envName === "bmatrix"
        ? "]"
        : envName === "Bmatrix"
          ? "}"
          : envName === "vmatrix"
            ? "|"
            : envName === "Vmatrix"
              ? "‖"
              : "";

  return (
    <View style={styles.matrixOuter}>
      {leftDelim ? (
        <Text
          style={{
            fontSize: fs * 1.5,
            color: theme.mathColor,
            lineHeight: fs * 2,
          }}
        >
          {leftDelim}
        </Text>
      ) : null}
      <View style={styles.matrixInner}>
        {node.children?.map((row, ri) => (
          <View key={ri} style={styles.matrixRow}>
            {row.children?.map((cell, ci) => (
              <View key={ci} style={styles.matrixCell}>
                <Text style={{ color: theme.mathColor, fontSize: fs }}>
                  {cell.children?.map((c, i) => renderLatexNode(c, ctx, i))}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
      {rightDelim ? (
        <Text
          style={{
            fontSize: fs * 1.5,
            color: theme.mathColor,
            lineHeight: fs * 2,
          }}
        >
          {rightDelim}
        </Text>
      ) : null}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  fractionContainer: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
    marginHorizontal: 2,
  },
  fractionPart: {
    alignItems: "center",
    paddingHorizontal: 2,
  },
  fractionLine: {
    height: 1,
    width: "100%",
    marginVertical: 1,
  },
  sqrtContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  sqrtContent: {
    borderTopWidth: 1.5,
    paddingTop: 1,
    paddingHorizontal: 2,
  },
  supSubContainer: {
    flexDirection: "column",
    alignItems: "center",
  },
  matrixOuter: {
    flexDirection: "row",
    alignItems: "center",
  },
  matrixInner: {
    flexDirection: "column",
    marginHorizontal: 2,
  },
  matrixRow: {
    flexDirection: "row",
  },
  matrixCell: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignItems: "center",
  },
});
