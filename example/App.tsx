import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";

import {
  MathMarkdown,
  MathMarkdownThemeProvider,
  useEquationLabels,
  useMathMarkdownError,
} from "rn-math-markdown";

// ─── Lesson content strings (Markdown + LaTeX combined) ───────────────────────

const LESSON_CALCULUS = `
# Calculus — Derivatives & Integrals

## What is a Derivative?

The **derivative** of a function $f(x)$ measures the *instantaneous rate of change*. It is defined as the limit:

$$
f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h} \\label{eq:derivative}
$$

### Common Derivative Rules

| Rule | Function | Derivative |
|:---|:---|:---|
| Power Rule | $x^n$ | $nx^{n-1}$ |
| Product Rule | $u \\cdot v$ | $u'v + uv'$ |
| Chain Rule | $f(g(x))$ | $f'(g(x)) \\cdot g'(x)$ |
| Exponential | $e^x$ | $e^x$ |
| Natural Log | $\\ln x$ | $\\frac{1}{x}$ |

### Example — Power Rule

Given $f(x) = x^3 + 2x^2 - 5x + 7$, find $f'(x)$.

Applying the power rule term-by-term:

$$
f'(x) = 3x^2 + 4x - 5 \\label{eq:power}
$$

---

## Integration

Integration is the reverse of differentiation. The **fundamental theorem of calculus** connects the two:

$$
\\int_a^b f(x)\\, dx = F(b) - F(a) \\label{eq:ftc}
$$

where $F'(x) = f(x)$.

### Gaussian Integral

One of the most beautiful results in mathematics:

$$
\\int_{-\\infty}^{\\infty} e^{-x^2}\\, dx = \\sqrt{\\pi} \\label{eq:gaussian}
$$

### Common Integrals

- $\\int x^n\\, dx = \\frac{x^{n+1}}{n+1} + C$ (for $n \\neq -1$)
- $\\int e^x\\, dx = e^x + C$
- $\\int \\frac{1}{x}\\, dx = \\ln|x| + C$
- $\\int \\sin x\\, dx = -\\cos x + C$
- $\\int \\cos x\\, dx = \\sin x + C$

---

## Taylor Series

Any smooth function can be expressed as an **infinite polynomial** around a point $a$:

$$
f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x-a)^n \\label{eq:taylor}
$$

The Taylor expansion of $e^x$ around $x = 0$ is particularly elegant:

$$
e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\cdots = \\sum_{n=0}^{\\infty} \\frac{x^n}{n!}
$$

> **Key insight:** Equations (1) and (3) together form the backbone of real analysis. Every continuous function on a closed interval is Riemann integrable.

---

## Practice Problems

- [ ] Differentiate $f(x) = \\sin(x^2) \\cdot e^{3x}$ using the chain and product rules
- [ ] Evaluate $\\int_0^1 x^3\\, dx$
- [ ] Prove that $\\frac{d}{dx}[\\ln x] = \\frac{1}{x}$ using the definition in equation (1)
- [x] Memorise the Fundamental Theorem of Calculus

---

## Code Example — Numerical Derivative

Here is a JavaScript implementation of the limit definition:

\`\`\`js
function derivative(f, x, h = 1e-7) {
  // Numerical approximation of f'(x)
  return (f(x + h) - f(x - h)) / (2 * h);
}

const square = (x) => x ** 2;

console.log(derivative(square, 3)); // ≈ 6.0
console.log(derivative(Math.sin, 0)); // ≈ 1.0 (cos(0))
\`\`\`
`;

const LESSON_PHYSICS = `
# Classical Mechanics — Newton's Laws

## The Three Laws

### First Law (Inertia)

An object remains at rest or in **uniform motion** unless acted upon by a *net external force*:

$$
\\sum \\vec{F} = 0 \\implies \\frac{d\\vec{v}}{dt} = 0
$$

### Second Law

The net force equals the rate of change of momentum:

$$
\\vec{F} = m\\vec{a} = \\frac{d\\vec{p}}{dt} \\label{eq:newton2}
$$

For constant mass, this simplifies to the familiar $F = ma$.

### Third Law

For every action there is an equal and opposite reaction:

$$
\\vec{F}_{AB} = -\\vec{F}_{BA}
$$

---

## Kinematic Equations

For **constant acceleration** $a$, starting from initial velocity $v_0$ and position $x_0$:

| Equation | Missing variable |
|:---|:---|
| $v = v_0 + at$ | $x$ |
| $x = x_0 + v_0 t + \\frac{1}{2}at^2$ | $v$ |
| $v^2 = v_0^2 + 2a(x - x_0)$ | $t$ |
| $x = x_0 + \\frac{v + v_0}{2}t$ | $a$ |

---

## Energy & Work

The **work-energy theorem** states that the net work done on an object equals the change in its kinetic energy:

$$
W_{net} = \\Delta KE = \\frac{1}{2}mv_f^2 - \\frac{1}{2}mv_i^2 \\label{eq:work_energy}
$$

### Conservation of Energy

For a closed system with no non-conservative forces:

$$
E_{total} = KE + PE = \\frac{1}{2}mv^2 + mgh = \\text{constant} \\label{eq:conservation}
$$

### Gravitational Potential Energy

$$
U_g = mgh
$$

For large distances, using Newton's law of gravitation ($G = 6.674 \\times 10^{-11}$ N·m²/kg²):

$$
U_g = -\\frac{Gm_1 m_2}{r} \\label{eq:grav_pe}
$$

---

## Simple Harmonic Motion

A mass on a spring obeys **Hooke's Law**: $F = -kx$

The equation of motion becomes:

$$
m\\ddot{x} = -kx \\implies \\ddot{x} + \\omega^2 x = 0
$$

where $\\omega = \\sqrt{\\frac{k}{m}}$ is the **angular frequency**.

The general solution is:

$$
x(t) = A\\cos(\\omega t + \\phi) \\label{eq:shm}
$$

The period of oscillation is:

$$
T = \\frac{2\\pi}{\\omega} = 2\\pi\\sqrt{\\frac{m}{k}}
$$

---

## Checklist

- [x] Understand Newton's three laws
- [x] Know the kinematic equations
- [ ] Derive the SHM solution from the differential equation
- [ ] Solve projectile motion problems using energy conservation

---

## Python Simulation

\`\`\`python
import math

def shm_position(A, omega, phi, t):
    """Simple Harmonic Motion: x(t) = A cos(omega*t + phi)"""
    return A * math.cos(omega * t + phi)

def angular_frequency(k, m):
    """omega = sqrt(k/m)"""
    return math.sqrt(k / m)

# Spring: k = 100 N/m, mass = 0.5 kg
k, m = 100, 0.5
omega = angular_frequency(k, m)
period = 2 * math.pi / omega

print(f"Angular frequency: {omega:.2f} rad/s")
print(f"Period: {period:.4f} s")

# Position at t = 0.1s with A=0.2m, phi=0
x = shm_position(A=0.2, omega=omega, phi=0, t=0.1)
print(f"Position at t=0.1s: {x:.4f} m")
\`\`\`
`;

const LESSON_LINEAR_ALGEBRA = `
# Linear Algebra — Vectors & Matrices

## Vectors

A vector $\\vec{v} \\in \\mathbb{R}^n$ is an ordered tuple of $n$ real numbers. The **magnitude** (norm) is:

$$
\\|\\vec{v}\\| = \\sqrt{v_1^2 + v_2^2 + \\cdots + v_n^2} = \\sqrt{\\sum_{i=1}^{n} v_i^2} \\label{eq:norm}
$$

### Dot Product

$$
\\vec{u} \\cdot \\vec{v} = \\sum_{i=1}^{n} u_i v_i = \\|\\vec{u}\\|\\|\\vec{v}\\|\\cos\\theta \\label{eq:dot}
$$

Two vectors are **orthogonal** when $\\vec{u} \\cdot \\vec{v} = 0$.

---

## Matrix Operations

For matrices $A \\in \\mathbb{R}^{m \\times n}$ and $B \\in \\mathbb{R}^{n \\times p}$:

$$
(AB)_{ij} = \\sum_{k=1}^{n} A_{ik} B_{kj}
$$

### Determinant of a 2×2 matrix

$$
\\det\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc \\label{eq:det2}
$$

### Identity & Inverse

A matrix $A$ is invertible if $\\det(A) \\neq 0$. For a 2×2 matrix:

$$
A^{-1} = \\frac{1}{\\det(A)} \\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}
$$

---

## Eigenvalues & Eigenvectors

A non-zero vector $\\vec{v}$ is an **eigenvector** of $A$ with **eigenvalue** $\\lambda$ if:

$$
A\\vec{v} = \\lambda\\vec{v} \\label{eq:eigen}
$$

Eigenvalues are found by solving the **characteristic equation**:

$$
\\det(A - \\lambda I) = 0
$$

### Example

For $A = \\begin{pmatrix} 3 & 1 \\\\ 0 & 2 \\end{pmatrix}$:

$$
\\det\\begin{pmatrix} 3-\\lambda & 1 \\\\ 0 & 2-\\lambda \\end{pmatrix} = (3-\\lambda)(2-\\lambda) = 0
$$

So $\\lambda_1 = 3$ and $\\lambda_2 = 2$.

---

## Matrix Decompositions

| Decomposition | Form | Use |
|:---|:---|:---|
| LU | $A = LU$ | Solving $Ax = b$ |
| QR | $A = QR$ | Least squares |
| SVD | $A = U\\Sigma V^T$ | Dimensionality reduction |
| Eigendecomposition | $A = P\\Lambda P^{-1}$ | Diagonalisation |

---

## Checklist

- [x] Understand vector spaces and subspaces
- [x] Know how to compute dot products and norms
- [ ] Derive eigenvalues for a 3×3 matrix by hand
- [ ] Implement Gaussian elimination in code

---

## TypeScript Implementation

\`\`\`ts
type Matrix = number[][];
type Vector = number[];

function matMul(A: Matrix, B: Matrix): Matrix {
  const rows = A.length;
  const cols = B[0].length;
  const inner = B.length;

  return Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) =>
      Array.from({ length: inner }, (_, k) => A[i][k] * B[k][j])
        .reduce((sum, v) => sum + v, 0)
    )
  );
}

function dotProduct(u: Vector, v: Vector): number {
  return u.reduce((sum, ui, i) => sum + ui * v[i], 0);
}

function norm(v: Vector): number {
  return Math.sqrt(dotProduct(v, v));
}

// Example
const A: Matrix = [[1, 2], [3, 4]];
const B: Matrix = [[5, 6], [7, 8]];
console.log(matMul(A, B)); // [[19, 22], [43, 50]]
\`\`\`
`;

// ─── Lesson definitions ───────────────────────────────────────────────────────

const LESSONS = [
  { id: "calculus", title: "Calculus", emoji: "∫", source: LESSON_CALCULUS },
  { id: "physics", title: "Physics", emoji: "F", source: LESSON_PHYSICS },
  {
    id: "linalg",
    title: "Linear Algebra",
    emoji: "λ",
    source: LESSON_LINEAR_ALGEBRA,
  },
];

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [activeLesson, setActiveLesson] = useState(0);
  const [darkMode, setDarkMode] = useState(false);
  const { errors, onError, clearErrors } = useMathMarkdownError();
  const { labels, register } = useEquationLabels();

  const lesson = LESSONS[activeLesson];

  return (
    <MathMarkdownThemeProvider darkMode={darkMode} fontScale={1}>
      <SafeAreaView
        style={[s.safe, { backgroundColor: darkMode ? "#0f172a" : "#f8fafc" }]}
      >
        <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />

        {/* ── Header ── */}
        <View
          style={[
            s.header,
            { backgroundColor: darkMode ? "#1e293b" : "#ffffff" },
          ]}
        >
          <Text
            style={[s.appTitle, { color: darkMode ? "#e2e8f0" : "#1e1b4b" }]}
          >
            📐 MathLearn
          </Text>
          <TouchableOpacity
            onPress={() => setDarkMode((d) => !d)}
            style={[
              s.themeBtn,
              { backgroundColor: darkMode ? "#334155" : "#f1f5f9" },
            ]}
          >
            <Text style={{ fontSize: 18 }}>{darkMode ? "☀️" : "🌙"}</Text>
          </TouchableOpacity>
        </View>

        {/* ── Tab bar ── */}
        <View
          style={[
            s.tabBar,
            { backgroundColor: darkMode ? "#1e293b" : "#ffffff" },
          ]}
        >
          {LESSONS.map((lesson, idx) => {
            const active = idx === activeLesson;
            return (
              <TouchableOpacity
                key={lesson.id}
                style={[
                  s.tab,
                  active && {
                    borderBottomWidth: 2,
                    borderBottomColor: "#6366f1",
                  },
                ]}
                onPress={() => {
                  setActiveLesson(idx);
                  clearErrors();
                }}
              >
                <Text style={[s.tabEmoji]}>{lesson.emoji}</Text>
                <Text
                  style={[
                    s.tabLabel,
                    {
                      color: active
                        ? "#6366f1"
                        : darkMode
                          ? "#64748b"
                          : "#9ca3af",
                      fontWeight: active ? "700" : "400",
                    },
                  ]}
                >
                  {lesson.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Error banner ── */}
        {errors.length > 0 && (
          <TouchableOpacity style={s.errorBanner} onPress={clearErrors}>
            <Text style={s.errorBannerText}>
              ⚠ {errors.length} render error{errors.length > 1 ? "s" : ""} — tap
              to dismiss
            </Text>
          </TouchableOpacity>
        )}

        {/* ── Lesson content ── */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <MathMarkdown
            onError={onError}
            onEquationLabels={register}
            equationLabels={labels}
            errorFallback="ui"
            style={{
              container: { paddingBottom: 40 },
            }}
          >
            {lesson.source}
          </MathMarkdown>
        </ScrollView>
      </SafeAreaView>
    </MathMarkdownThemeProvider>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e2e8f0",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  themeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e2e8f0",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    gap: 3,
  },
  tabEmoji: {
    fontSize: 16,
  },
  tabLabel: {
    fontSize: 12,
  },
  errorBanner: {
    backgroundColor: "#fef2f2",
    borderBottomWidth: 1,
    borderBottomColor: "#fca5a5",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  errorBannerText: {
    color: "#dc2626",
    fontSize: 13,
    fontWeight: "500",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
});
