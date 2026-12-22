'use strict';
// Pattern names with maths in them: what students read where nothing typesets TeX, and an emit that never stops over a symbol.
const test = require('node:test');
const assert = require('node:assert/strict');
const { plainName } = require('../lib/emit');

test('TeX in a pattern name is written in Unicode', () => {
  for (const [tex, want] of [
    ['Explicit Feature Map $\\phi(x)$ Extraction', 'Explicit Feature Map φ(x) Extraction'],
    ['Slack $\\xi_i$ and $\\alpha_i^*$', 'Slack ξᵢ and αᵢ∗'],
    ['Weights $w_t$', 'Weights wₜ'],
    ['Learning Rate $\\eta$ and $\\lambda$-Penalty', 'Learning Rate η and λ-Penalty'],
    ['$\\nabla_\\theta J(\\theta) \\le \\epsilon$', '∇_θ J(θ) ≤ ε'],
    ['$x \\in \\mathbb{R}^{n}$', 'x ∈ ℝⁿ'],
    ['$A^T A$ and $A^{-1}$', 'Aᵀ A and A⁻¹'],
    ['$\\frac{1}{2}\\sigma^2$', '1/2σ²'],
    ['$\\frac{a+b}{n}$', '(a+b)/n'],
    ['$\\sqrt{x}$, $\\sqrt{x+1}$', '√x, √(x+1)'],
    ['$\\hat{y}$ vs $\\bar x$', 'y\u0302 vs x\u0304'],
    ['$O(n \\log n)$', 'O(n log n)'],
    ['$\\left\\| w \\right\\|_2$', '‖ w ‖₂'],
    ['$P(X \\geq k)$ with $\\text{Var}(X)$', 'P(X ≥ k) with Var(X)'],
    ['Costs $5 or more', 'Costs $5 or more']
  ]) assert.equal(plainName(tex), want);
});

test('no input stops it, and no TeX source is left where a symbol is known', () => {
  const greek = 'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi pi rho sigma tau upsilon phi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega'.split(' ');
  for (const g of greek) assert.match(plainName('$\\' + g + '$'), /^\p{Script=Greek}$/u, g);
  for (const odd of ['$\\unknowncmd{x}_{max}$', '${$', '$}$', '$\\$', '$_$', '$^$', '$\\frac$', '$x^{a_{b}}$', '$$', '$\\begin{bmatrix}1&2\\end{bmatrix}$']) {
    assert.doesNotMatch(plainName(odd).replace(/^\$\$?$/, ''), /\\[a-z]/, odd);
  }
});
