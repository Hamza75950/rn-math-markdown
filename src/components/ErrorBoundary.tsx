import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { MathMarkdownError } from "../types";

interface ErrorBoundaryState {
  hasError: boolean;
  error: MathMarkdownError | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackMode: "ui" | "raw_text" | "silent";
  rawSource: string;
  onError?: (error: MathMarkdownError) => void;
  theme: {
    textColor: string;
    mutedColor: string;
    codeBg: string;
    fontSize: number;
    fonts: { mono: string };
  };
}

/**
 * Class-based Error Boundary — required by React to catch render errors.
 * Wraps the entire MathMarkdown render tree.
 */
export class MathMarkdownErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      error: {
        code: "UNKNOWN_ERROR",
        message: error instanceof Error ? error.message : String(error),
        originalError: error,
      },
    };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    const mathError: MathMarkdownError = {
      code: "UNKNOWN_ERROR",
      message: error.message,
      originalError: { error, info },
    };
    this.props.onError?.(mathError);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  override render(): React.ReactNode {
    const { hasError, error } = this.state;
    const { children, fallbackMode, rawSource, theme } = this.props;

    if (!hasError) return children;

    if (fallbackMode === "silent") return null;

    if (fallbackMode === "raw_text") {
      return (
        <Text
          style={{
            color: theme.mutedColor,
            fontFamily: theme.fonts.mono,
            fontSize: theme.fontSize * 0.88,
          }}
        >
          {rawSource}
        </Text>
      );
    }

    // 'ui' — show a styled error card
    return (
      <View
        style={[
          styles.errorContainer,
          { backgroundColor: theme.codeBg, borderColor: "#ef4444" },
        ]}
      >
        <Text style={[styles.errorTitle, { color: "#ef4444" }]}>
          ⚠ Render Error
        </Text>
        <Text
          style={[
            styles.errorMessage,
            {
              color: theme.mutedColor,
              fontFamily: theme.fonts.mono,
              fontSize: theme.fontSize * 0.82,
            },
          ]}
        >
          {error?.message ?? "An unknown error occurred while rendering."}
        </Text>
        <TouchableOpacity onPress={this.handleRetry} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

// ─── Inline error display for non-fatal errors ────────────────────────────────

export function InlineErrorFallback({
  error,
  rawSource,
  fallbackMode,
  theme,
}: {
  error: MathMarkdownError;
  rawSource: string;
  fallbackMode: "ui" | "raw_text" | "silent";
  theme: {
    textColor: string;
    mutedColor: string;
    codeBg: string;
    fontSize: number;
    fonts: { mono: string };
  };
}): React.ReactElement | null {
  if (fallbackMode === "silent") return null;

  if (fallbackMode === "raw_text") {
    return (
      <Text
        style={{
          color: theme.mutedColor,
          fontFamily: theme.fonts.mono,
          fontSize: theme.fontSize * 0.88,
        }}
      >
        {rawSource}
      </Text>
    );
  }

  return (
    <View
      style={[
        styles.errorContainer,
        { backgroundColor: theme.codeBg, borderColor: "#f97316" },
      ]}
    >
      <Text
        style={[
          styles.errorTitle,
          { color: "#f97316", fontSize: theme.fontSize * 0.85 },
        ]}
      >
        ⚠ Parse Error
      </Text>
      <Text
        style={{
          color: theme.mutedColor,
          fontFamily: theme.fonts.mono,
          fontSize: theme.fontSize * 0.78,
          marginTop: 4,
        }}
      >
        {error.message}
      </Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  errorContainer: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    marginVertical: 8,
  },
  errorTitle: {
    fontWeight: "700",
    fontSize: 14,
    marginBottom: 4,
  },
  errorMessage: {
    lineHeight: 18,
  },
  retryButton: {
    marginTop: 10,
    alignSelf: "flex-start",
    backgroundColor: "#ef4444",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },
  retryText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 13,
  },
});
