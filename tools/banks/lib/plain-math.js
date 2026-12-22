'use strict';
// The little TeX a pattern name carries, written in Unicode, for places where nothing typesets maths. It never throws: a command it
// does not know is shown by name ("\foo" -> "foo"), which reads better than the source and never stops an emit.
const GREEK = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ',
  nu: 'ν', xi: 'ξ', omicron: 'ο', pi: 'π', varpi: 'ϖ', rho: 'ρ', varrho: 'ϱ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
};
const SYMBOLS = {
  le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', sim: '∼', simeq: '≃', equiv: '≡', cong: '≅', propto: '∝', ll: '≪', gg: '≫', pm: '±', mp: '∓', times: '×',
  div: '÷', cdot: '·', ast: '∗', star: '⋆', circ: '∘', bullet: '•', oplus: '⊕', otimes: '⊗', odot: '⊙', infty: '∞', partial: '∂', nabla: '∇', sum: '∑', prod: '∏', int: '∫',
  forall: '∀', exists: '∃', neg: '¬', land: '∧', wedge: '∧', lor: '∨', vee: '∨', in: '∈', notin: '∉', ni: '∋', subset: '⊂', subseteq: '⊆', supset: '⊃', supseteq: '⊇', cup: '∪', cap: '∩',
  emptyset: '∅', varnothing: '∅', setminus: '∖', to: '→', rightarrow: '→', longrightarrow: '→', leftarrow: '←', gets: '←', leftrightarrow: '↔', Rightarrow: '⇒', implies: '⇒',
  Leftarrow: '⇐', Leftrightarrow: '⇔', iff: '⇔', mapsto: '↦', uparrow: '↑', downarrow: '↓', perp: '⊥', parallel: '∥', angle: '∠', mid: '|', vert: '|', Vert: '‖', lVert: '‖',
  rVert: '‖', lvert: '|', rvert: '|', langle: '⟨', rangle: '⟩', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉', ldots: '…', cdots: '⋯', dots: '…', vdots: '⋮', ell: 'ℓ', hbar: 'ℏ',
  Re: 'ℜ', Im: 'ℑ', aleph: 'ℵ', top: '⊤', bot: '⊥', prime: '′', dagger: '†', quad: ' ', qquad: ' ', colon: ':', sqrt: '√',
};
const DOUBLE = { A: '𝔸', C: 'ℂ', E: '𝔼', F: '𝔽', H: 'ℍ', I: '𝕀', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ', 1: '𝟙' };
const ACCENTS = { hat: '\u0302', widehat: '\u0302', bar: '\u0304', overline: '\u0304', tilde: '\u0303', widetilde: '\u0303', vec: '\u20d7', dot: '\u0307', ddot: '\u0308' };
const pairs = (from, to) => Object.fromEntries([...from].map((c, i) => [c, [...to][i]]));
const SUB = pairs('0123456789+-=()aehijklmnoprstuvxβγρφχ', '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵦᵧᵨᵩᵪ');
const SUP = { ...pairs('0123456789+-=()abcdefghijklmnoprstuvwxyzTABDEGHIJKLMNOPRUVW', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᵀᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵁⱽᵂ'), '*': '∗', '∗': '∗', '′': '′', '†': '†', '⊤': 'ᵀ', '∘': '°', '⊥': '⊥' };

/** @param {string} tex the inside of $...$ */
function plainMath(tex) {
  let at = 0;
  /** the next group, command or character */
  function atom() {
    while (tex[at] === ' ') at++;
    const c = tex[at++];
    if (c === undefined) return '';
    if (c === '{') return run('}');
    if (c !== '\\') return c;
    const word = /^[a-zA-Z]+/.exec(tex.slice(at));
    if (!word) { const ch = tex[at++] || ''; return /[,;:! \\]/.test(ch) ? (ch === '!' ? '' : ' ') : ch === '|' ? '‖' : ch; }
    const name = word[0];
    at += name.length;
    if (/^[dt]?frac$|^binom$/.test(name)) {
      const wrap = (s) => ([...s].length > 1 && /[^\p{L}\p{N}\p{M}]/u.test(s) ? `(${s})` : s), a = atom(), b = atom();
      return name === 'binom' ? `C(${a}, ${b})` : `${wrap(a)}/${wrap(b)}`;
    }
    if (name === 'sqrt') { const s = atom(); return [...s].length > 1 ? `√(${s})` : `√${s}`; }
    if (name === 'mathbb' || name === 'mathbbm') return [...atom()].map((ch) => DOUBLE[ch] || ch).join('');
    if (ACCENTS[name]) { const s = atom(); return [...s].length === 1 ? s + ACCENTS[name] : s; }
    if (/^(math|text)[a-z]*$|^(operatorname|boldsymbol|bm|mbox|pmb|underline)$/.test(name)) return atom();
    if (/^(left|right|[bB]igg?[lrm]?|displaystyle|limits|nolimits)$/.test(name)) { if (tex[at] === '.') at++; return ''; }
    return GREEK[name] || SYMBOLS[name] || name;
  }
  /** everything up to `end` */
  function run(end) {
    let out = '';
    while (at < tex.length) {
      const c = tex[at];
      if (c === end) { at++; break; }
      if (c === '}') { at++; continue; }
      if (c === '_' || c === '^') {
        at++;
        const body = atom().trim(), map = c === '_' ? SUB : SUP, chars = [...body];
        out += chars.every((ch) => map[ch]) ? chars.map((ch) => map[ch]).join('') : chars.length > 1 && c === '^' ? `^(${body})` : c + body;
      } else if (c === ' ') { at++; out += ' '; }
      else if (c === '~') { at++; out += ' '; }
      else out += atom();
    }
    return out;
  }
  return run(null).replace(/\s+/g, ' ').trim();
}

/** "Explicit Feature Map $\phi(x)$" -> "Explicit Feature Map φ(x)"; an unpaired $ is left as it is */
const plainName = (name) => name.replace(/\$([^$]*)\$/g, (_, tex) => plainMath(tex));

module.exports = { plainName, plainMath };
