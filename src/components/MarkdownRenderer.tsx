import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import type {
  MarkdownNode,
  MathMarkdownTheme,
  MathMarkdownStyles,
  MathMarkdownError,
} from "../types";
import { parseLatex } from "../parsers/latexParser";
import { renderLatexNode } from "./LatexRenderer";
import { highlight } from "../utils/syntaxHighlight";

// ─── Markdown Renderer ────────────────────────────────────────────────────────

interface RendererCtx {
  theme: MathMarkdownTheme;
  fontScale: number;
  customStyles: MathMarkdownStyles;
  equationLabels: Record<string, number>;
  onError?: (e: MathMarkdownError) => void;
}

// ─── Top-level renderer ───────────────────────────────────────────────────────

export function renderMarkdownNode(
  node: MarkdownNode,
  ctx: RendererCtx,
  key?: string | number,
): React.ReactNode {
  const { theme, fontScale, customStyles } = ctx;
  const fs = theme.fontSize * fontScale;

  switch (node.type) {
    case "document":
      return (
        <View key={key} style={[styles.document, customStyles.container]}>
          {node.children?.map((child, i) => renderMarkdownNode(child, ctx, i))}
        </View>
      );

    case "heading": {
      const level = node.level ?? 1;
      const headingStyle = headingStyles(theme, fontScale, level);
      const customHeading =
        customStyles.heading?.[`h${level as 1 | 2 | 3 | 4 | 5 | 6}`];
      return (
        <Text key={key} style={[headingStyle, customHeading]}>
          {node.children?.map((c, i) => renderInlineNode(c, ctx, i))}
        </Text>
      );
    }

    case "paragraph":
      return (
        <Text
          key={key}
          style={[
            {
              fontSize: fs,
              color: theme.textColor,
              lineHeight: fs * theme.lineHeight,
              marginBottom: 8,
            },
            customStyles.text,
          ]}
        >
          {node.children?.map((c, i) => renderInlineNode(c, ctx, i))}
        </Text>
      );

    case "code_block": {
      const lang = node.lang ?? "";
      const spans = highlight(node.content ?? "", lang, theme.syntax);
      return (
        <ScrollView
          key={key}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[
            {
              backgroundColor: theme.codeBg,
              borderRadius: 8,
              marginBottom: 12,
            },
            customStyles.codeBlock,
          ]}
          contentContainerStyle={{ padding: 14 }}
        >
          <View>
            {/* Language badge */}
            {lang ? (
              <Text
                style={{
                  color: theme.mutedColor,
                  fontSize: fs * 0.72,
                  fontFamily: theme.fonts.mono,
                  marginBottom: 6,
                }}
              >
                {lang}
              </Text>
            ) : null}
            <Text
              style={{
                fontFamily: theme.fonts.mono,
                fontSize: fs * 0.85,
                lineHeight: fs * 1.5,
              }}
            >
              {spans.map((span, i) => (
                <Text
                  key={i}
                  style={[{ color: span.color }, customStyles.codeText]}
                >
                  {span.text}
                </Text>
              ))}
            </Text>
          </View>
        </ScrollView>
      );
    }

    case "blockquote":
      return (
        <View
          key={key}
          style={[
            {
              borderLeftWidth: 4,
              borderLeftColor: theme.blockquoteBorderColor,
              backgroundColor: theme.blockquoteBg,
              paddingLeft: 14,
              paddingVertical: 8,
              paddingRight: 8,
              borderRadius: 4,
              marginBottom: 12,
            },
            customStyles.blockquote,
          ]}
        >
          {node.children?.map((c, i) => renderMarkdownNode(c, ctx, i))}
        </View>
      );

    case "table":
      return <TableNode key={key} node={node} ctx={ctx} />;

    case "list":
      return (
        <View key={key} style={{ marginBottom: 12, paddingLeft: 8 }}>
          {node.children?.map((item, i) =>
            renderListItem(
              item,
              ctx,
              i,
              node.ordered ?? false,
              (node.start ?? 1) + i,
            ),
          )}
        </View>
      );

    case "math_block": {
      return <MathBlockNode key={key} node={node} ctx={ctx} />;
    }

    case "hr":
      return (
        <View
          key={key}
          style={[
            {
              height: 1,
              backgroundColor: theme.hrColor,
              marginVertical: 16,
              borderRadius: 1,
            },
            customStyles.hr,
          ]}
        />
      );

    default:
      return null;
  }
}

// ─── Inline renderer ──────────────────────────────────────────────────────────

function renderInlineNode(
  node: MarkdownNode,
  ctx: RendererCtx,
  key?: string | number,
): React.ReactNode {
  const { theme, fontScale, customStyles } = ctx;
  const fs = theme.fontSize * fontScale;

  switch (node.type) {
    case "text":
      return (
        <Text
          key={key}
          style={[{ fontSize: fs, color: theme.textColor }, customStyles.text]}
        >
          {node.content ?? ""}
        </Text>
      );

    case "bold":
      return (
        <Text
          key={key}
          style={{ fontWeight: "bold", fontSize: fs, color: theme.textColor }}
        >
          {node.children?.map((c, i) => renderInlineNode(c, ctx, i))}
        </Text>
      );

    case "italic":
      return (
        <Text
          key={key}
          style={{ fontStyle: "italic", fontSize: fs, color: theme.textColor }}
        >
          {node.children?.map((c, i) => renderInlineNode(c, ctx, i))}
        </Text>
      );

    case "bold_italic":
      return (
        <Text
          key={key}
          style={{
            fontWeight: "bold",
            fontStyle: "italic",
            fontSize: fs,
            color: theme.textColor,
          }}
        >
          {node.children?.map((c, i) => renderInlineNode(c, ctx, i))}
        </Text>
      );

    case "code_inline":
      return (
        <Text
          key={key}
          style={[
            {
              fontFamily: theme.fonts.mono,
              fontSize: fs * 0.88,
              color: theme.inlineCodeColor,
              backgroundColor: theme.inlineCodeBg,
              paddingHorizontal: 4,
              paddingVertical: 1,
              borderRadius: 3,
            },
            customStyles.inlineCode,
          ]}
        >
          {node.content ?? ""}
        </Text>
      );

    case "math_inline": {
      return (
        <InlineMathNode key={key} content={node.content ?? ""} ctx={ctx} />
      );
    }

    case "hardbreak":
      return <Text key={key}>{"\n"}</Text>;

    case "softbreak":
      return <Text key={key}> </Text>;

    default:
      return null;
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function InlineMathNode({
  content,
  ctx,
}: {
  content: string;
  ctx: RendererCtx;
}): React.ReactElement {
  const { theme, fontScale, customStyles, onError } = ctx;
  const fs = theme.fontSize * fontScale;

  const { node, error } = parseLatex(content);

  if (error && onError) onError(error);
  if (error) {
    return (
      <Text
        style={[
          {
            color: theme.inlineCodeColor,
            fontFamily: theme.fonts.mono,
            fontSize: fs * 0.88,
          },
          customStyles.mathInline,
        ]}
      >
        {content}
      </Text>
    );
  }

  return (
    <Text
      style={[
        { fontSize: fs, color: theme.mathColor, fontFamily: theme.fonts.math },
        customStyles.mathInline,
      ]}
    >
      {renderLatexNode(node, {
        theme,
        fontSize: fs,
        fontScale: 1,
        isBlock: false,
      })}
    </Text>
  );
}

function MathBlockNode({
  node,
  ctx,
}: {
  node: MarkdownNode;
  ctx: RendererCtx;
}): React.ReactElement {
  const { theme, fontScale, customStyles, equationLabels, onError } = ctx;
  const fs = theme.fontSize * fontScale;
  const content = node.content ?? "";

  const { node: latexNode, error } = parseLatex(content);

  if (error && onError) onError(error);

  const eqNum = node.equationNumber;

  return (
    <View
      style={[
        {
          backgroundColor: theme.mathBlockBg,
          borderRadius: 8,
          marginBottom: 14,
          padding: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        },
        customStyles.mathBlock,
      ]}
    >
      <View style={{ flex: 1, alignItems: "center" }}>
        {error ? (
          <Text
            style={{
              color: theme.mutedColor,
              fontFamily: theme.fonts.mono,
              fontSize: fs * 0.88,
            }}
          >
            {content}
          </Text>
        ) : (
          renderLatexNode(latexNode, {
            theme,
            fontSize: fs * 1.1,
            fontScale: 1,
            isBlock: true,
          })
        )}
      </View>
      {eqNum != null && (
        <Text
          style={[
            {
              color: theme.equationNumberColor,
              fontSize: fs * 0.9,
              marginLeft: 12,
              alignSelf: "center",
            },
            customStyles.equationNumber,
          ]}
        >
          ({eqNum})
        </Text>
      )}
    </View>
  );
}

function TableNode({
  node,
  ctx,
}: {
  node: MarkdownNode;
  ctx: RendererCtx;
}): React.ReactElement {
  const { theme, fontScale, customStyles } = ctx;
  const fs = theme.fontSize * fontScale;
  const align = node.align ?? [];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginBottom: 12 }}
    >
      <View
        style={[
          {
            borderWidth: 1,
            borderColor: theme.tableBorderColor,
            borderRadius: 6,
            overflow: "hidden",
          },
          customStyles.table,
        ]}
      >
        {node.children?.map((row, ri) => {
          const isHeader = row.children?.[0]?.isHeader ?? false;
          return (
            <View
              key={ri}
              style={{
                flexDirection: "row",
                backgroundColor: isHeader
                  ? theme.tableHeaderBg
                  : ri % 2 === 0
                    ? "transparent"
                    : theme.tableAltRowBg,
                borderBottomWidth: 1,
                borderBottomColor: theme.tableBorderColor,
              }}
            >
              {row.children?.map((cell, ci) => {
                const colAlign = align[ci];
                return (
                  <View
                    key={ci}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      minWidth: 80,
                      borderRightWidth:
                        ci < (row.children?.length ?? 0) - 1 ? 1 : 0,
                      borderRightColor: theme.tableBorderColor,
                    }}
                  >
                    <Text
                      style={[
                        {
                          fontSize: isHeader ? fs * 0.9 : fs * 0.88,
                          fontWeight: isHeader ? "bold" : "normal",
                          color: theme.textColor,
                          textAlign:
                            colAlign === "center"
                              ? "center"
                              : colAlign === "right"
                                ? "right"
                                : "left",
                        },
                        customStyles.tableCell,
                      ]}
                    >
                      {cell.children?.map((c, i) =>
                        renderInlineNode(c, ctx, i),
                      )}
                    </Text>
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

function renderListItem(
  item: MarkdownNode,
  ctx: RendererCtx,
  key: number,
  ordered: boolean,
  index: number,
): React.ReactNode {
  const { theme, fontScale, customStyles } = ctx;
  const fs = theme.fontSize * fontScale;

  if (item.type === "task_item") {
    const checked = item.checked ?? false;
    return (
      <View key={key} style={styles.listItemRow}>
        {/* Checkbox */}
        <View
          style={[
            styles.checkbox,
            {
              borderColor: checked
                ? theme.checkboxCheckedColor
                : theme.checkboxUncheckedColor,
              backgroundColor: checked
                ? theme.checkboxCheckedColor
                : "transparent",
            },
          ]}
        >
          {checked && (
            <Text
              style={{
                color: "#fff",
                fontSize: fs * 0.6,
                lineHeight: fs * 0.75,
              }}
            >
              {"✓"}
            </Text>
          )}
        </View>
        <Text
          style={[
            {
              fontSize: fs,
              color: theme.textColor,
              flex: 1,
              lineHeight: fs * theme.lineHeight,
              textDecorationLine: checked ? "line-through" : "none",
              opacity: checked ? 0.6 : 1,
            },
            customStyles.listItem,
          ]}
        >
          {item.children?.map((c, i) => renderInlineNode(c, ctx, i))}
        </Text>
      </View>
    );
  }

  return (
    <View key={key} style={styles.listItemRow}>
      <Text
        style={{
          color: theme.mutedColor,
          fontSize: fs,
          minWidth: 20,
          marginRight: 6,
          lineHeight: fs * theme.lineHeight,
        }}
      >
        {ordered ? `${index}.` : "•"}
      </Text>
      <View style={{ flex: 1 }}>
        {item.children?.map((c, i) =>
          c.type === "list" ? (
            renderMarkdownNode(c, ctx, i)
          ) : (
            <Text
              key={i}
              style={[
                {
                  fontSize: fs,
                  color: theme.textColor,
                  lineHeight: fs * theme.lineHeight,
                },
                customStyles.listItem,
              ]}
            >
              {c.type === "text" ? c.content : renderInlineNode(c, ctx, i)}
            </Text>
          ),
        )}
      </View>
    </View>
  );
}

// ─── Heading style helper ─────────────────────────────────────────────────────

function headingStyles(
  theme: MathMarkdownTheme,
  fontScale: number,
  level: number,
) {
  const base = theme.fontSize * fontScale;
  const sizes = [
    base * 2,
    base * 1.6,
    base * 1.35,
    base * 1.15,
    base * 1.0,
    base * 0.9,
  ];
  const marginBottoms = [16, 14, 12, 10, 8, 6];
  const marginTops = [24, 20, 16, 12, 8, 6];

  return {
    fontSize: sizes[level - 1] ?? base,
    fontWeight: "700" as const,
    color: theme.headingColors[level - 1] ?? theme.textColor,
    marginBottom: marginBottoms[level - 1] ?? 8,
    marginTop: marginTops[level - 1] ?? 8,
    lineHeight: (sizes[level - 1] ?? base) * 1.3,
  };
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  document: {
    flex: 1,
  },
  listItemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderWidth: 2,
    borderRadius: 3,
    marginRight: 8,
    marginTop: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
