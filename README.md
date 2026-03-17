# rn-math-markdown

> Native LaTeX math + Markdown renderer for React Native — **no WebView**, Fabric-ready, fully typed.

Render rich educational content with LaTeX equations and full Markdown support using **pure React Native primitives** (`<Text>`, `<View>`, `<ScrollView>`). Zero WebView dependency, zero native modules — works out-of-the-box with Bare React Native CLI and the New Architecture (Fabric).

---

## Features

| Feature                       | Details                                                                                                                                   |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **LaTeX math**                | Inline `$…$`, block `$$…$$`, `\[…\]`, numbered equations, `\label` / `\ref`                                                               |
| **Markdown**                  | Headings, bold, italic, bold-italic, inline code, code blocks (syntax-highlighted), blockquotes, tables, ordered/unordered/task lists, HR |
| **Native rendering**          | 100% RN primitives — `Text`, `View`, `ScrollView`                                                                                         |
| **Theme system**              | `ThemeProvider` context, dark mode, per-component `style` overrides, font scale                                                           |
| **Error handling**            | `onError` callback, fallback UI, silent fallback, raw text fallback, Error Boundary                                                       |
| **TypeScript**                | Full types exported — AST, theme, props, errors                                                                                           |
| **Fabric / New Architecture** | Compatible — no legacy bridge, no WebView                                                                                                 |

---

## Installation

```bash
# npm
npm install rn-math-markdown

# yarn
yarn add rn-math-markdown
```

No native modules. No extra `pod install`. Works immediately.

---

## Quick Start

```tsx
import { MathMarkdown } from "rn-math-markdown";

const source = `
# Newton's Second Law

The relationship between force and acceleration is $F = ma$.

The more general form in terms of momentum is:

$$
F = \\frac{dp}{dt} \\label{eq:force}
$$

where $p = mv$ is linear momentum.
`;

export default function Lesson() {
  return <MathMarkdown>{source}</MathMarkdown>;
}
```

---

## Props

```tsx
interface MathMarkdownProps {
  children: string; // Markdown + LaTeX source
  style?: MathMarkdownStyles; // Override individual element styles
  theme?: Partial<MathMarkdownTheme>; // Override theme tokens
  fontScale?: number; // Scale all fonts (default: 1)
  darkMode?: boolean; // Enable dark theme
  onError?: (error: MathMarkdownError) => void; // Error callback
  errorFallback?: "ui" | "raw_text" | "silent"; // Error display mode (default: 'ui')
  equationLabels?: Record<string, number>; // External label map for cross-document refs
  onEquationLabels?: (labels: Record<string, number>) => void;
  testID?: string;
}
```

---

## Theme Provider

Wrap your app or screen to set a global theme:

```tsx
import { MathMarkdownThemeProvider, MathMarkdown } from "rn-math-markdown";

function App() {
  return (
    <MathMarkdownThemeProvider darkMode fontScale={1.1}>
      <LessonScreen />
    </MathMarkdownThemeProvider>
  );
}
```

### Custom theme tokens

```tsx
<MathMarkdownThemeProvider
  theme={{
    mathColor: "#7c3aed",
    headingColors: [
      "#1e1b4b",
      "#312e81",
      "#3730a3",
      "#4338ca",
      "#4f46e5",
      "#6366f1",
    ],
    fonts: {
      mono: "FiraCode-Regular",
      math: "STIXTwoMath", // Use a proper math font for best results
    },
  }}
>
  {/* … */}
</MathMarkdownThemeProvider>
```

---

## Per-Component Style Overrides

```tsx
<MathMarkdown
  style={{
    container: { paddingHorizontal: 16 },
    heading: { h1: { color: "#7c3aed" } },
    mathBlock: { borderRadius: 12, padding: 20 },
    codeBlock: { borderRadius: 12 },
  }}
>
  {source}
</MathMarkdown>
```

---

## Error Handling

```tsx
import { useMathMarkdownError } from "rn-math-markdown";

function LessonScreen() {
  const { errors, onError, clearErrors } = useMathMarkdownError();

  return (
    <>
      {errors.length > 0 && (
        <Text>{errors.length} render error(s) — tap to clear</Text>
      )}
      <MathMarkdown
        onError={onError}
        errorFallback="ui" // or 'raw_text' | 'silent'
      >
        {source}
      </MathMarkdown>
    </>
  );
}
```

Error fallback modes:

| Mode         | Behavior                                            |
| ------------ | --------------------------------------------------- |
| `'ui'`       | Renders a styled red error card with a Retry button |
| `'raw_text'` | Renders the raw source string as plain text         |
| `'silent'`   | Renders nothing (no UI at all)                      |

---

## Numbered Equations & Cross-References

```tsx
import { MathMarkdown, useEquationLabels } from "rn-math-markdown";

function MultiPageLesson() {
  const { labels, register, ref } = useEquationLabels();

  return (
    <>
      <MathMarkdown onEquationLabels={register}>
        {`
$$
E = mc^2 \\label{eq:einstein}
$$
        `}
      </MathMarkdown>

      {/* In a different section / screen: */}
      <MathMarkdown equationLabels={labels}>
        {`As shown in equation \\ref{eq:einstein}, energy and mass are equivalent.`}
      </MathMarkdown>
    </>
  );
}
```

---

## LaTeX Support

### Inline math

```
The quadratic formula is $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$.
```

### Block math ($$)

```
$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$
```

### Block math (\[…\])

```
\[
\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0}
\]
```

### Supported LaTeX constructs

| Construct               | Syntax                                                                  |
| ----------------------- | ----------------------------------------------------------------------- |
| Fractions               | `\frac{a}{b}`                                                           |
| Square roots            | `\sqrt{x}`, `\sqrt[n]{x}`                                               |
| Superscript / Subscript | `x^2`, `x_i`, `x^2_i`                                                   |
| Greek letters           | `\alpha`, `\beta`, `\Gamma`, `\Omega`, …                                |
| Operators               | `\times`, `\pm`, `\leq`, `\geq`, `\neq`, …                              |
| Arrows                  | `\to`, `\Rightarrow`, `\leftrightarrow`, …                              |
| Set theory              | `\in`, `\subset`, `\cup`, `\cap`, `\emptyset`, …                        |
| Calculus                | `\int`, `\iint`, `\oint`, `\partial`, `\nabla`, `\sum`, `\prod`, `\lim` |
| Matrices                | `\begin{pmatrix}…\end{pmatrix}`, bmatrix, vmatrix, cases                |
| Accents                 | `\hat{x}`, `\tilde{x}`, `\vec{x}`, `\bar{x}`, `\dot{x}`                 |
| Over/Under              | `\overline{x}`, `\underline{x}`, `\overbrace{x}`, `\underbrace{x}`      |
| Fonts                   | `\mathbf{x}`, `\mathrm{x}`, `\mathit{x}`, `\text{hello}`                |
| Delimiters              | `\left(…\right)`, `\langle`, `\rangle`, `\lfloor`, `\rceil`             |
| Labels                  | `\label{eq:name}`, `\ref{eq:name}`                                      |
| Color                   | `\color{red}{x}`                                                        |
| Spacing                 | `\quad`, `\qquad`, `\,`, `\;`                                           |
| Ellipsis                | `\ldots`, `\cdots`, `\vdots`, `\ddots`                                  |

---

## Hooks

### `useParsedMarkdown(source)` — access the AST

```tsx
const { ast, equationLabels, error } = useParsedMarkdown(source);
```

### `useParsedLatex(source)` — parse a single expression

```tsx
const { node, error } = useParsedLatex("\\frac{a}{b}");
```

### `useEquationLabels()` — cross-document equation refs

```tsx
const { labels, register, ref } = useEquationLabels();
```

### `useMathMarkdownError()` — centralized error collection

```tsx
const { errors, onError, clearErrors } = useMathMarkdownError();
```

---

## Markdown Support

| Element         | Syntax                                |
| --------------- | ------------------------------------- |
| Headings        | `# H1` … `###### H6`                  |
| Bold            | `**bold**` or `__bold__`              |
| Italic          | `*italic*` or `_italic_`              |
| Bold-italic     | `***bold-italic***`                   |
| Inline code     | `` `code` ``                          |
| Code block      | ` ```js … ``` ` (syntax highlighted)  |
| Blockquote      | `> text`                              |
| Table           | `\| col \| col \|` with separator row |
| Ordered list    | `1. item`                             |
| Unordered list  | `- item` / `* item` / `+ item`        |
| Task list       | `- [ ] todo` / `- [x] done`           |
| Horizontal rule | `---` / `***` / `___`                 |
| Hard break      | Two spaces + newline                  |
| Nested lists    | 2+ spaces indent                      |

### Syntax highlighting languages

JavaScript, TypeScript, JSX, TSX, Python, and a generic fallback for all other languages.

---

## New Architecture / Fabric

`rn-math-markdown` is fully compatible with React Native's New Architecture:

- No legacy bridge calls
- No NativeModules
- No WebView or native code
- Pure JS + React — renders via Fabric's `<Text>` / `<View>` host components

Enable New Architecture in your app's `android/gradle.properties`:

```properties
newArchEnabled=true
```

And in `ios/Podfile`:

```ruby
ENV['RCT_NEW_ARCH_ENABLED'] = '1'
```

---

## License

MIT
