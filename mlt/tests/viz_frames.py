#!/usr/bin/env python3
"""Computes every visualizer frame with numpy and writes js/viz-data.js. No number in a frame is typed by hand.

    python3 tests/viz_frames.py        # rewrite js/viz-data.js
    python3 tests/viz_verify.py        # check the shipped file independently

All datasets are small ones made for these lessons; none comes from a past question.
"""
import json
import pathlib

import numpy as np

OUT = pathlib.Path(__file__).resolve().parent.parent / "js" / "viz-data.js"


def r(v):
    v = round(float(v), 6)
    return 0.0 if v == 0 else v


def f(v, d=2):
    """A number as the reader sees it: at most d decimals, real minus sign."""
    s = f"{float(v):.{d}f}"
    if "." in s:
        s = s.rstrip("0").rstrip(".")
    if s in ("-0", ""):
        s = "0"
    return s.replace("-", "−")


def vec(v, d=2):
    return "(" + ", ".join(f(a, d) for a in v) + ")"


# ---------- drawing primitives ----------
def _e(t, p, **kw):
    e = {"t": t, "p": p}
    e.update({k: v for k, v in kw.items() if v is not None})
    return e


def line(a, b, c="ink", dash=None, w=None, id=None):
    return _e("line", [r(a[0]), r(a[1]), r(b[0]), r(b[1])], c=c, dash=dash, w=w, id=id)


def arrow(a, b, c="ink", dash=None, w=None, id=None):
    return _e("arrow", [r(a[0]), r(a[1]), r(b[0]), r(b[1])], c=c, dash=dash, w=w, id=id)


def pt(p, c="ink", m=None, rad=None, ring=None, id=None):
    return _e("pt", [r(p[0]), r(p[1])], c=c, m=m, r=rad, ring=ring, id=id)


def path(ps, c="ink", dash=None, w=None, id=None):
    return _e("path", [[r(a), r(b)] for a, b in ps], c=c, dash=dash, w=w, id=id)


def poly(ps, c="pen", id=None):
    return _e("poly", [[r(a), r(b)] for a, b in ps], c=c, id=id)


def circ(p, rad, c="ink", dash=None, w=None, id=None):
    e = _e("circ", [r(p[0]), r(p[1])], c=c, dash=dash, w=w, id=id)
    e["r"] = r(rad)
    return e


def bar(x, y0, y1, c="pen", wd=None, id=None):
    return _e("bar", [r(x), r(y0), r(y1)], c=c, wd=wd, id=id)


def text(p, s, c="ink", a=None, dx=None, dy=None):
    return _e("text", [r(p[0]), r(p[1])], s=s, c=c, a=a, dx=dx, dy=dy)


def frame(el, tel, say, math, ax=None, mt=None):
    assert len(tel) == 3
    out = {"el": el, "tel": [list(t) for t in tel], "say": say, "math": [list(m) for m in math]}
    if ax:
        out["ax"] = ax
    if mt:
        out["mt"] = mt
    return out


def axes(x, y, xt=None, yt=None, xl=None, yl=None, eq=False, h=None):
    a = {"x": list(x), "y": list(y), "xt": list(xt or []), "yt": list(yt or [])}
    if xl:
        a["xl"] = xl
    if yl:
        a["yl"] = yl
    if eq:
        a["eq"] = True
    if h:
        a["h"] = h
    return a


def curve(fn, lo, hi, n=121):
    return [(x, fn(x)) for x in np.linspace(lo, hi, n)]


SPECS = []


def spec(**kw):
    SPECS.append(kw)


# ====================================================================
# 1. Linear regression: projection
# ====================================================================
def lr_projection():
    fv, y = np.array([2.0, 1.0]), np.array([1.0, 3.0])
    w_star = float(fv @ y / (fv @ fv))
    base = lambda: [line(-2 * fv, 3 * fv, "mut", dash=1, w=1.4, id="span"),
                    arrow((0, 0), fv, "pen", w=2.4, id="f"), arrow((0, 0), y, "ink", w=2.4, id="y"),
                    text(fv, "f", "pen", dx=2, dy=16), text(y, "y = (1, 3)", "ink", dx=8, dy=0),
                    text((3.1, 1.55), "all w·f", "mut", dy=18, a="middle")]
    fr = [frame(base(), [("weight w", "not chosen"), ("squared error", "—"), ("e · f", "—")],
                "Two data points, so all labels form one arrow y. Every possible prediction w·f lies on the dashed line along the feature arrow f.",
                [("f₁", "2"), ("f₂", "1"), ("y₁", "1"), ("y₂", "3")])]
    for w, say in [(0.2, "w is too small: the error arrow e still leans forward along f (e · f > 0), so moving further along the line shortens it."),
                   (1.8, "w is too big: now e leans backwards (e · f < 0). The foot has overshot the closest point, so w must come down."),
                   (w_star, "At w = 1 the dashed error meets the line at a right angle. No lean either way, so no point on the line is closer to y.")]:
        yh = w * fv
        e = y - yh
        best = abs(w - w_star) < 1e-12
        el = [e_ for e_ in base() if not (best and e_.get("s") == "f")] + [line(yh, y, "hi", dash=1, w=2.4, id="e"), arrow((0, 0), yh, "ok" if best else "hi", w=3.4, id="yhat"),
                       pt(yh, "ok" if best else "hi", id="foot"), text(yh, "ŷ = f" if best else "ŷ", "ok" if best else "hi", dx=4, dy=16),
                       text((yh + y) / 2, "e", "hi", dx=8, dy=-2)]
        if best:
            u, v, s = fv / np.linalg.norm(fv), e / np.linalg.norm(e), 0.22
            el.append(path([yh - s * u, yh - s * u + s * v, yh + s * v], "ok", w=1.6, id="corner"))
        fr.append(frame(el, [("weight w", f(w)), ("squared error", f(e @ e)), ("e · f", f(e @ fv))], say,
                        [("ŷ₁", f(yh[0])), ("ŷ₂", f(yh[1])), ("e₁", f(e[0]), "on"), ("e₂", f(e[1]), "on"),
                         ("e · f", f(e @ fv), "ok" if best else "bad")]))
    yh = w_star * fv
    e = y - yh
    fr.append(frame([e_ for e_ in base() if e_.get("s") != "f"] + [arrow((0, 0), yh, "ok", w=3.4, id="yhat"), arrow(yh, y, "hi", dash=1, w=2.4, id="e"),
                              text(yh / 2, "ŷ = f", "ok", dx=4, dy=18), text((yh + y) / 2, "e", "hi", dx=8, dy=-2)],
                    [("‖y‖²", f(y @ y)), ("‖ŷ‖²", f(yh @ yh)), ("‖e‖²", f(e @ e))],
                    "Because the corner is square, Pythagoras splits y: the part the model explains plus the part it can never reach.",
                    [("‖ŷ‖²", f(yh @ yh), "ok"), ("+ ‖e‖²", f(e @ e), "on"), ("= ‖y‖²", f(y @ y))]))
    spec(id="lr-projection", topic="linear-regression", sec="geom", at={"f": 0}, title="Least squares drops a perpendicular",
         data="Toy data: feature f = (2, 1), labels y = (1, 3). Model: ŷ = w·f.",
         ax=axes((-1, 4.4), (-0.7, 3.8), [-1, 0, 1, 2, 3, 4], [0, 1, 2, 3], "point 1", "point 2", eq=True),
         key=[["pen", "feature f"], ["ink", "labels y"], ["hi", "error e"], ["ok", "best prediction"]],
         mt="prediction, error and the lean test", frames=fr)


# ====================================================================
# 2. Linear regression: gradient descent
# ====================================================================
def lr_gd():
    x, y = np.array([1.0, 2.0]), np.array([3.0, 6.0])
    loss = lambda w: float(np.sum((w * x - y) ** 2))
    grad = lambda w: float(2 * np.sum(x * (w * x - y)))
    near = axes((-1, 6.5), (0, 50), [0, 1, 2, 3, 4, 5, 6], [0, 10, 20, 30, 40, 50], "weight w", "loss L", h=220)
    far = axes((-5.5, 9), (0, 240), [-4, -2, 0, 2, 4, 6, 8], [0, 60, 120, 180, 240], "weight w", "loss L (zoomed out)", h=220)
    fr = []

    def add(eta, w, prev, say, ax):
        lo, hi = ax["x"]
        span = (hi - lo) * 0.14
        g = grad(w)
        el = [path(curve(loss, lo, hi), "pen", w=2, id="curve"), line((3, 0), (3, ax["y"][1]), "ok", dash="2 4", w=1.3, id="wstar"),
              text((3, ax["y"][1]), "best w = 3", "ok", dx=4, dy=26)]
        if prev is not None:
            el += [line((prev, loss(prev)), (prev, 0), "mut", dash="3 3", w=1.2),
                   arrow((prev, 0), (w, 0), "hi", dash=1, w=3, id="step"),
                   line((w, 0), (w, loss(w)), "hi", dash="3 3", w=1.4),
                   pt((prev, loss(prev)), "mut", m="h", id="prev")]
        diverged = prev is not None and loss(w) > loss(prev)
        el += [line((w - span, loss(w) - g * span), (w + span, loss(w) + g * span), "hi", dash=1, w=2, id="tangent"),
               pt((w, loss(w)), "bad" if diverged else "hi", rad=6, id="now")]
        if prev is None:
            cells = [("w", f(w, 4), "on"), ("slope ∇L", f(g, 4)), ("−η∇L (next step)", f(-eta * g, 4))]
        else:
            gp = grad(prev)
            cells = [("old w", f(prev, 4)), ("slope there", f(gp, 4)), ("step −η∇L", f(-eta * gp, 4), "on"),
                     ("new w", f(w, 4), "bad" if diverged else "ok")]
        fr.append(frame(el, [("learning rate η", f(eta)), ("weight w", f(w, 3)), ("loss L", f(loss(w), 2))], say, cells, ax=ax))

    def run(eta, steps, says, ax):
        w = 0.0
        add(eta, w, None, says[0], ax)
        for k in range(steps):
            prev, w = w, w - eta * grad(w)
            add(eta, w, prev, says[k + 1], ax)

    run(0.05, 3, ["Start at w = 0. The dashed tangent falls to the right (negative slope), so “minus the slope” points right, towards the bottom.",
                  "Step = η × steepness. The slope was large, so this first jump is long and halves the distance to w = 3.",
                  "The curve is flatter here, so the same η gives a shorter step. Nobody shrank η: the slope did it.",
                  "Steps keep shrinking and w settles towards 3. That is healthy convergence."], near)
    run(0.17, 2, ["Restart with a bigger η = 0.17. Same slope, but every step is now 3.4 times as long.",
                  "Overshoot: w jumps past the bottom to the other wall. The loss still fell, so it will zig-zag inwards.",
                  "It jumps back across, again closer to 3. Overshooting is survivable while each landing is lower."], near)
    run(0.25, 2, ["Restart with η = 0.25. The picture is zoomed out because of what happens next.",
                  "Too big: w lands higher up the far wall than where it started. The loss went up.",
                  "A steeper wall gives an even longer step back. Each landing is worse than the last: divergence."], far)
    spec(id="lr-gd", topic="linear-regression", sec="gd", at={"f": 0}, title="Gradient descent: three step sizes",
         data="Toy data: x = (1, 2), y = (3, 6). Loss L(w) = Σ (w·xᵢ − yᵢ)², slope ∇L = 10(w − 3).",
         ax=near, key=[["pen", "loss"], ["hi", "tangent and step"], ["ok", "minimum"], ["bad", "loss went up"]],
         mt="w new = w old − η × slope", frames=fr)


# ====================================================================
# 3. Ridge: overfitting smoothed by lambda
# ====================================================================
def ridge_poly():
    x = np.array([-1.0, -0.5, 0.0, 0.5, 1.0])
    y = np.array([-1.0, 0.6, -0.1, -0.4, 1.2])
    deg = 4
    X = np.vstack([x ** p for p in range(deg + 1)])  # course convention: one column per point
    lams = [0.0, 0.01, 0.1, 1.0, 10.0]
    says = ["λ = 0: five weights, five points, so the curve threads every dot. It pays for that with big weights and wild swings.",
            "A tiny penalty already costs the big weights more than the small fit it loses. Watch the swings calm down.",
            "More λ: the curve stops chasing each wiggle and keeps the overall upward trend. Dashed drops show the error it accepts.",
            "Heavy penalty: weights are squeezed hard and the curve flattens towards the axis.",
            "Far too much: staying small now matters more than fitting. The curve is nearly y = 0, which is underfitting."]
    fr = []
    ax = axes((-1.15, 1.15), (-2.7, 2.4), [-1, -0.5, 0, 0.5, 1], [-2, -1, 0, 1, 2], "x", "y", h=230)
    first = None
    for lam, say in zip(lams, says):
        w = np.linalg.solve(X @ X.T + lam * np.eye(deg + 1), X @ y)
        pred = X.T @ w
        sse = float(np.sum((pred - y) ** 2))
        n2 = float(w @ w)
        fn = lambda t, w=w: float(sum(w[p] * t ** p for p in range(deg + 1)))
        pts = curve(fn, -1.15, 1.15)
        el = []
        if first is None:
            first = pts
        else:
            el.append(path(first, "mut", dash="3 4", w=1.3, id="ghost"))
        el.append(path(pts, "hi", w=2.6, id="fit"))
        for i in range(len(x)):
            if abs(pred[i] - y[i]) > 0.005:
                el.append(line((x[i], y[i]), (x[i], pred[i]), "hi", dash="3 3", w=1.6, id=f"res{i}"))
            el.append(pt((x[i], y[i]), "ink", id=f"d{i}"))
        fr.append(frame(el, [("penalty λ", f(lam, 3)), ("training SSE", f(sse, 3)), ("size ‖w‖²", f(n2, 2))], say,
                        [(f"w{'₀₁₂₃₄'[p]}", f(w[p], 2), "on") for p in range(deg + 1)]))
    spec(id="ridge-poly", topic="ridge-lasso-map", sec="ridge", at={"f": 0}, title="Turning up λ calms an overfit curve",
         data="Toy data: five points, degree 4 polynomial. w = (XXᵀ + λI)⁻¹Xy, every weight penalised.",
         ax=ax, key=[["ink", "data"], ["hi", "ridge fit"], ["mut", "the λ = 0 curve"]], mt="the five weights", frames=fr)


# ====================================================================
# 4. L2 circle against L1 diamond
# ====================================================================
def l2_project(v, t):
    n = np.linalg.norm(v)
    return v.copy() if n <= t else v * t / n


def l1_project(v, t):
    if np.abs(v).sum() <= t:
        return v.copy()
    u = np.sort(np.abs(v))[::-1]
    css = np.cumsum(u)
    k = np.nonzero(u * np.arange(1, len(u) + 1) > css - t)[0][-1]
    th = (css[k] - t) / (k + 1)
    return np.sign(v) * np.maximum(np.abs(v) - th, 0)


def lasso_contact():
    ols = np.array([2.0, 0.6])
    err = lambda w: float(np.sum((w - ols) ** 2))
    ax = axes((-1.7, 3.35), (-1.7, 2), [-1, 0, 1, 2, 3], [-1, 0, 1], "w₁", "w₂", eq=True)
    wide = axes((-3.4, 4), (-3, 3), [-3, -2, -1, 0, 1, 2, 3], [-2, 0, 2], "w₁", "w₂", eq=True)
    ring = lambda t: circ((0, 0), t, "pen", w=2.2, id="l2ball")
    diamond = lambda t: path([(t, 0), (0, t), (-t, 0), (0, -t), (t, 0)], "pen", w=2.2, id="l1ball")
    star = [pt(ols, "ink", m="x", id="ols"), text(ols, "least squares", "ink", a="middle", dy=-10)]
    fr = [frame([circ(ols, k, "mut", dash="2 4", w=1.2, id=f"c{i}") for i, k in enumerate([0.35, 0.7, 1.05])] + star,
                [("budget t", "none"), ("w₁", f(ols[0])), ("w₂", f(ols[1]))],
                "The cross is the unrestricted best. Each dashed ring is one error level: bigger ring, worse fit. This toy error is perfectly round.",
                [("w₁", f(ols[0])), ("w₂", f(ols[1])), ("error", "0")])]

    def add(kind, t, say, a=ax):
        proj = l2_project if kind == "L2" else l1_project
        w = proj(ols, t)
        inside = np.allclose(w, ols)
        shape = ring(t) if kind == "L2" else diamond(t)
        el = [shape]
        if not inside:
            el += [circ(ols, np.linalg.norm(w - ols), "hi", dash=1, w=2, id="contact"), line(ols, w, "hi", dash="3 3", w=1.6, id="gap")]
        zero = abs(w[1]) < 1e-9
        el += (star[:1] if inside else star) + [pt(w, "ok", rad=6, id="sol")]
        el.append(text(w, vec(w), "ok", a="middle", dy=18 if zero else -10, dx=0 if zero else -30))
        norm = np.linalg.norm(w) if kind == "L2" else np.abs(w).sum()
        fr.append(frame(el, [(f"{kind} budget t", f(t)), ("w₁", f(w[0], 3)), ("w₂", f(w[1], 3))], say,
                        [("w₁", f(w[0], 3), "ok"), ("w₂", f(w[1], 3), "on" if zero else "ok"),
                         ("‖w‖₂" if kind == "L2" else "|w₁| + |w₂|", f(norm, 3)), ("error", f(err(w), 3))], ax=a))

    add("L2", 1.4, "Ridge: grow the error ring until it first touches the circle. A circle has no corners, so contact is usually off both axes.")
    add("L1", 1.4, "Lasso: the same budget as a diamond. Its corner sticks out towards the ring and gets hit first, and on that corner w₂ = 0.")
    add("L2", 1.0, "Tighter circle: with this round error both weights shrink in proportion. w₂ gets small but does not become zero.")
    add("L1", 1.0, "Tighter diamond: the answer stays on the corner. w₁ shrinks while w₂ stays exactly 0: a feature dropped.")
    add("L1", 2.8, "Loose budget: least squares already fits inside the diamond, so the constraint does nothing and both weights return.", wide)
    spec(id="lasso-contact", topic="ridge-lasso-map", sec="lasso", at={"f": 0}, title="Why a corner makes a weight exactly zero",
         data="Toy error: (w₁ − 2)² + (w₂ − 0.6)². Keep w inside a budget of size t.",
         ax=ax, key=[["pen", "allowed region"], ["hi", "first touching ring"], ["ok", "chosen w"]], mt="the chosen weights", frames=fr)


# ====================================================================
# 5. Kernels: w as a mix of lifted data points
# ====================================================================
def kernel_alpha():
    xs, y = np.array([1.0, 2.0]), np.array([3.0, 8.0])
    phi = lambda x: np.array([x, x * x])
    Phi = np.column_stack([phi(a) for a in xs])
    K = Phi.T @ Phi
    al = np.linalg.solve(K, y)
    w = Phi @ al
    xn = 1.5
    kn = Phi.T @ phi(xn)
    pred = float(al @ kn)
    p1, p2 = Phi[:, 0], Phi[:, 1]
    base = lambda: [arrow((0, 0), p1, "pen", w=2, id="phi1"), arrow((0, 0), p2, "alt", w=2, id="phi2"),
                    text(p1, "φ(1)", "pen", a="end", dx=-6, dy=-3), text(p2, "φ(2) = (2, 4)", "alt", dx=7, dy=0)]
    kcells = lambda on=(): [(f"K{i + 1}{j + 1}", f(K[i, j]), "on" if (i, j) in on else None) for i in range(2) for j in range(2)]
    a1, a2 = al[0] * p1, al[1] * p2
    fr = [frame(base(), [("training points", "2"), ("feature map", "(x, x²)"), ("labels y", vec(y))],
                "Lift each input x to the arrow φ(x) = (x, x²). The weight w lives in this same plane.",
                [("x₁", "1"), ("x₂", "2"), ("y₁", f(y[0])), ("y₂", f(y[1]))], mt="the data"),
          frame(base() + [line(p1, p2, "hi", dash=1, w=2, id="pair")],
                [("K₁₁", f(K[0, 0])), ("K₁₂", f(K[0, 1])), ("K₂₂", f(K[1, 1]))],
                "The kernel matrix holds every dot product between lifted points. K₁₂ = (1)(2) + (1)(4) = 6 compares the two arrows.",
                kcells(on=((0, 1), (1, 0))), mt="Kᵢⱼ = φ(xᵢ) · φ(xⱼ)"),
          frame(base(), [("α₁", f(al[0])), ("α₂", f(al[1])), ("check Kα", vec(K @ al))],
                "Solve Kα = y: one number per data point, saying how much of that point’s arrow to use.",
                kcells() + [("α₁", f(al[0]), "on"), ("α₂", f(al[1]), "on")], mt="Kα = y"),
          frame(base() + [arrow((0, 0), a1, "hi", dash=1, w=3, id="a1"), text(a1, "3 × φ(1)", "hi", dx=7, dy=4)],
                [("α₁", f(al[0])), ("first piece", vec(a1)), ("running w", vec(a1))],
                "Take 3 copies of φ(1): stretch the first arrow to three times its length.",
                [("α₁φ(x₁)", vec(a1), "on"), ("α₂φ(x₂)", "next")], mt="w = α₁φ(x₁) + α₂φ(x₂)"),
          frame(base() + [arrow((0, 0), a1, "mut", dash="3 4", w=1.6, id="a1"), arrow(a1, a1 + a2, "hi", dash=1, w=3, id="a2"),
                          arrow((0, 0), w, "ok", w=3.4, id="w"), text(w, "w = (2, 1)", "ok", dx=8, dy=23)],
                [("α₂", f(al[1])), ("second piece", vec(a2)), ("w", vec(w))],
                "α₂ is negative, so walk half of φ(2) backwards from the tip. Where you land is w: built only from data arrows.",
                [("α₁φ(x₁)", vec(a1)), ("α₂φ(x₂)", vec(a2), "on"), ("sum w", vec(w), "ok")],
                mt="w = α₁φ(x₁) + α₂φ(x₂)"),
          frame(base() + [arrow((0, 0), w, "ok", w=3.4, id="w"), arrow((0, 0), phi(xn), "hi", dash=1, w=2.6, id="phin"),
                          text(w, "w", "ok", dx=8, dy=23), text(phi(xn), "φ(1.5)", "hi", dx=8, dy=2)],
                [("w · φ(1.5)", f(w @ phi(xn))), ("Σ αᵢ k(xᵢ, 1.5)", f(pred)), ("same?", "yes")],
                "Predict at x = 1.5. Using w, or only kernel values against the two training points, gives the same number: w is never needed.",
                [("k(1, 1.5)", f(kn[0]), "on"), ("k(2, 1.5)", f(kn[1]), "on"), ("α·k", f"{f(al[0])}×{f(kn[0])} + ({f(al[1])})×{f(kn[1])}"), ("ŷ", f(pred), "ok")],
                mt="ŷ = Σ αᵢ k(xᵢ, x)")]
    spec(id="kernel-alpha", topic="kernel-regression", sec="kdef", at={"h": "Why the weights lie in the span"},
         title="w is a recipe made of data arrows",
         data="Toy data: x = (1, 2), y = (3, 8). φ(x) = (x, x²), so k(a, b) = ab + a²b².",
         ax=axes((-0.5, 4.8), (-0.5, 4.5), [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], "x", "x²", eq=True),
         key=[["pen", "φ(1)"], ["alt", "φ(2)"], ["hi", "piece being added"], ["ok", "w"]], frames=fr)


# ====================================================================
# 6. Kernels: lift 1-D to 2-D
# ====================================================================
def kernel_lift():
    xs = np.array([-3.0, -1.0, 0.0, 1.0, 3.0])
    lab = np.where(np.abs(xs) > 2, 1, -1)  # +1 outer (squares), -1 inner (circles)
    ax = axes((-4, 4), (-1.2, 10.5), [-3, -2, -1, 0, 1, 2, 3], [0, 3, 6, 9], "x", "x²", h=230)

    def dots(lift, wrong=()):
        el = []
        for i, a in enumerate(xs):
            p = (a, a * a if lift else 0)
            el.append(pt(p, "bad" if i in wrong else ("alt" if lab[i] > 0 else "pen"), m="x" if i in wrong else ("s" if lab[i] > 0 else None), rad=6, id=f"d{i}"))
        return el

    cells = lambda lift, state: [(f"x = {f(a)}", f"x² = {f(a * a)}" if lift else f(a), state(i)) for i, a in enumerate(xs)]
    cut = 2.0
    wrong = [i for i, a in enumerate(xs) if (1 if a > cut else -1) != lab[i]]
    thr = 5.0
    roots = np.sort(np.roots([1, 0, -thr]).real)
    fr = [frame(dots(False), [("space", "1-D line"), ("rule", "none yet"), ("mistakes", "—")],
                "Squares sit on both ends and circles in the middle. No single cut on this line can put the squares on one side.",
                cells(False, lambda i: None), mt="inputs"),
          frame(dots(False, wrong) + [line((cut, -1.2), (cut, 3), "hi", dash=1, w=2.4, id="cut"), text((cut, 3), "cut at 2", "hi", dx=5, dy=4)],
                [("space", "1-D line"), ("rule", "square if x > 2"), ("mistakes", f"{len(wrong)} of 5")],
                "Best try: one cut. The left-hand square lands on the wrong side, and moving the cut only breaks something else.",
                cells(False, lambda i: "bad" if i in wrong else None), mt="inputs"),
          frame([path(curve(lambda t: t * t, -3.2, 3.2), "mut", dash="2 4", w=1.3, id="parab")] +
                [arrow((a, 0), (a, a * a), "hi", dash=1, w=1.8, id=f"up{i}") for i, a in enumerate(xs) if a != 0] + dots(True),
                [("space", "2-D (x, x²)"), ("rule", "none yet"), ("mistakes", "—")],
                "Add a second coordinate x². Each point rises by its own square: far points shoot up, middle points stay low.",
                cells(True, lambda i: "on"), mt="φ(x) = (x, x²)"),
          frame([path(curve(lambda t: t * t, -3.2, 3.2), "mut", dash="2 4", w=1.3, id="parab"),
                 line((-4, thr), (4, thr), "ok", w=2.8, id="flat"), text((-0.2, thr), "x² = 5", "ok", a="middle", dy=-7)] + dots(True),
                [("space", "2-D (x, x²)"), ("rule", "square if x² > 5"), ("mistakes", "0 of 5")],
                "Now one flat straight line separates them. The model is still linear: linear in the new features.",
                cells(True, lambda i: "ok"), mt="φ(x) = (x, x²)"),
          frame([line((-4, thr), (4, thr), "ok", w=2, id="flat"), path(curve(lambda t: t * t, -3.2, 3.2), "mut", dash="2 4", w=1.3, id="parab")] +
                [line((a, thr), (a, 0), "hi", dash=1, w=2, id=f"back{k}") for k, a in enumerate(roots)] +
                [pt((a, 0), "hi", m="h", id=f"root{k}") for k, a in enumerate(roots)] +
                [text((a, 0), f(a), "hi", a="middle", dy=15) for a in roots] + dots(False),
                [("space", "back in 1-D"), ("rule", "square if |x| > " + f(roots[1])), ("mistakes", "0 of 5")],
                "Drop the crossings back to the original line: the one flat line was two cuts all along, at about ±2.24.",
                cells(False, lambda i: "ok"), mt="inputs")]
    spec(id="kernel-lift", topic="kernel-regression", sec="kdef", at={"f": 0}, title="Lift the data, then a straight line works",
         data="Toy data on a line: squares at x = −3 and 3, circles at x = −1, 0, 1.",
         ax=ax, key=[["sq", "square class"], ["pen", "circle class"], ["hi", "cut or lift"], ["ok", "separator"]], frames=fr)


# ====================================================================
# 7. k-NN: the vote changes with k
# ====================================================================
def knn_vote():
    q = np.array([3.0, 3.0])
    P = np.array([[3.3, 3.4], [2.4, 2.2], [2.1, 4.2], [4.6, 4.2], [4.5, 1.0]])
    cls = ["circle", "square", "square", "circle", "circle"]
    names = "ABCDE"
    d = np.linalg.norm(P - q, axis=1)
    order = np.argsort(d)
    ax = axes((0, 6), (0, 5.8), [0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5], "x₁", "x₂", eq=True)

    def scene(chosen=()):
        el = []
        for i in range(5):
            el.append(pt(P[i], "pen" if cls[i] == "circle" else "alt", m=None if cls[i] == "circle" else "s", rad=6, ring=True if i in chosen else None, id=f"d{i}"))
            right = P[i][0] >= q[0]
            el.append(text(P[i], names[i], "ink", a="start" if right else "end", dx=12 if right else -12, dy=-4))
        el += [pt(q, "ink", m="x", rad=6, id="q"), text(q, "query", "ink", a="end", dx=-9, dy=4)]
        return el

    cells = lambda k: [(f"{names[i]} · {cls[i]}", "d = " + f(d[i]), "on" if n < k else None) for n, i in enumerate(order)]
    fr = [frame(scene(), [("neighbours k", "—"), ("circle : square", "—"), ("prediction", "?")],
                "Which class is the cross? k-NN does no training: it only looks at who is nearby.",
                [(f"{names[i]} · {cls[i]}", "?") for i in range(5)], mt="neighbours"),
          frame([line(q, P[i], "hi", dash="3 3", w=1.5, id=f"dist{i}") for i in range(5)] + scene(),
                [("neighbours k", "—"), ("circle : square", "—"), ("prediction", "?")],
                "Measure every dashed distance, then sort them. The sorting is the whole method.", cells(0), mt="sorted by distance")]
    says = {1: "k = 1: only the closest point votes, and it is a circle. One odd point nearby could flip this on its own.",
            3: "k = 3: widen the ring to take in two squares. They outvote the circle, so the answer flips.",
            5: "k = 5: everyone votes, so you just get the majority class of the data, wherever the query is. Too smooth."}
    for k in (1, 3, 5):
        ch = list(order[:k])
        nc = sum(cls[i] == "circle" for i in ch)
        win = "circle" if nc > k - nc else "square"
        rad = d[order[k - 1]]
        el = [circ(q, rad, "hi", dash=1, w=2, id="ring")] + [line(q, P[i], "hi", dash="3 3", w=1.5, id=f"dist{i}") for i in ch] + scene(ch)
        fr.append(frame(el, [("neighbours k", str(k)), ("circle : square", f"{nc} : {k - nc}"), ("prediction", win)], says[k], cells(k), mt="sorted by distance"))
    spec(id="knn-vote", topic="knn", sec="algo", at={"f": 0}, title="Grow k and watch the vote flip",
         data="Toy data: five labelled points and one query at (3, 3). Euclidean distance.",
         ax=ax, key=[["pen", "circle class"], ["sq", "square class"], ["hi", "voters"]], frames=fr)


# ====================================================================
# 8. k-NN regression
# ====================================================================
def knn_reg():
    x = np.array([1.0, 2.0, 4.0, 6.0])
    y = np.array([2.0, 6.0, 4.0, 9.0])
    q = 2.8
    d = np.abs(x - q)
    order = np.argsort(d, kind="stable")
    ax = axes((0, 7), (0, 10), [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 4, 6, 8, 10], "x", "y", h=220)
    base = lambda ch: [line((q, 0), (q, 10), "mut", dash="2 4", w=1.4, id="qline"), text((q, 10), "query x = 2.8", "mut", dx=5, dy=12)] + \
        [pt((x[i], y[i]), "pen", rad=6, ring=True if i in ch else None, id=f"d{i}") for i in range(4)] + \
        [text((x[i], y[i]), f"({f(x[i])}, {f(y[i])})", "ink", a="end" if i == 1 else "start", dx=-10 if i == 1 else 9, dy=-8) for i in range(4)]
    cells = lambda k: [(f"y = {f(y[i])}", "d = " + f(d[i]), "on" if n < k else None) for n, i in enumerate(order)]
    fr = [frame(base([]), [("neighbours k", "—"), ("labels used", "—"), ("prediction", "?")],
                "Predict the height at x = 2.8. Regression asks the same neighbours, but averages their y instead of voting.",
                cells(0), mt="sorted by distance along x")]
    says = {1: "k = 1 copies the closest point’s label. The prediction jumps whenever the closest point changes.",
            2: "k = 2 takes the mean of two labels: the flat line sits exactly halfway between them.",
            3: "k = 3 pulls in a low label, so the average drops. Dashed gaps above and below the line cancel out.",
            4: "k = n averages everything: every query now gets the same flat answer."}
    for k in range(1, 5):
        ch = list(order[:k])
        m = float(y[ch].mean())
        el = [line((0.3, m), (6.7, m), "hi", dash=1, w=2, id="mean")]
        el += [line((x[i], y[i]), (x[i], m), "hi", dash="3 3", w=1.8, id=f"gap{i}") for i in ch]
        el += base(ch) + [pt((q, m), "ok", rad=6, id="pred")]
        fr.append(frame(el, [("neighbours k", str(k)), ("labels used", ", ".join(f(y[i]) for i in ch)), ("prediction", f(m))], says[k], cells(k),
                        mt="sorted by distance along x"))
    spec(id="knn-reg", topic="knn", sec="reg", at={"f": 0}, title="k-NN regression is a local average",
         data="Toy data: (1, 2), (2, 6), (4, 4), (6, 9). Query x = 2.8.",
         ax=ax, key=[["pen", "data"], ["hi", "average of neighbours"], ["ok", "prediction"]], frames=fr)


# ====================================================================
# 9. Decision tree: sweep the threshold
# ====================================================================
def H(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    p = np.array([np.mean(np.array(labels) == c) for c in (0, 1)])
    p = p[p > 0]
    return float(-(p * np.log2(p)).sum())


def dt_sweep():
    x = np.arange(1.0, 7.0)
    lab = [0, 0, 0, 1, 0, 1]  # 0 circle, 1 square
    thr = x[:-1] + 0.5
    parent = H(lab)
    res = []
    for t in thr:
        L = [l for a, l in zip(x, lab) if a <= t]
        R = [l for a, l in zip(x, lab) if a > t]
        child = (len(L) * H(L) + len(R) * H(R)) / len(x)
        res.append((t, L, R, child, parent - child))
    best = int(np.argmax([a[4] for a in res]))
    ax = axes((0.4, 6.6), (0, 1.3), [1, 2, 3, 4, 5, 6], [0, 0.25, 0.5, 0.75, 1], "x", "gain (bits)", h=215)
    dots = [pt((a, 1.13), "alt" if l else "pen", m="s" if l else None, rad=7, id=f"d{i}") for i, (a, l) in enumerate(zip(x, lab))]
    cnt = lambda s: f"{s.count(0)}● {s.count(1)}■"
    fr = [frame(list(dots), [("threshold θ", "none"), ("entropy now", f(parent, 3)), ("gain", "—")],
                "Four circles and two squares: the node is mixed. A question “x ≤ θ?” should leave each side less mixed.",
                [("parent", cnt(lab)), ("H(parent)", f(parent, 3), "on")], mt="the node before splitting")]
    says = ["Cutting off one circle leaves the big side almost as mixed as before, so the gain is small.",
            "Two pure circles on the left now. The right side is an even 2 and 2, but the pure side has grown, so the gain rises.",
            "Three pure circles on the left, and the right side is mostly squares. The tallest bar so far.",
            "Moving right pulls a square into the left side and spoils its purity. The gain falls.",
            "The lone square is pure and the 4-to-1 side is fairly clean: second best, still short of θ = 3.5."]
    for k, (t, L, R, child, ig) in enumerate(res):
        el = [bar(res[j][0], 0, res[j][4], "pen", id=f"bar{j}") for j in range(k)]
        el += [bar(t, 0, ig, "hi", id=f"bar{k}"), line((t, ig + 0.14), (t, 1.28), "hi", dash=1, w=2.2, id="cut"),
               text((t, ig), f(ig, 3), "hi", a="middle", dy=-5), text((t, 1.28), "θ = " + f(t), "hi", a="middle", dy=6, dx=34 if t < 5 else -34)] + dots
        fr.append(frame(el, [("threshold θ", f(t)), ("weighted child entropy", f(child, 3)), ("gain", f(ig, 3))], says[k],
                        [("left", cnt(L)), ("H(left)", f(H(L), 3), "on"), ("right", cnt(R)), ("H(right)", f(H(R), 3), "on"), ("weights", f"{len(L)}/6, {len(R)}/6")],
                        mt="gain = H(parent) − weighted child entropy"))
    t, L, R, child, ig = res[best]
    el = [bar(a[0], 0, a[4], "ok" if j == best else "mut", id=f"bar{j}") for j, a in enumerate(res)]
    el += [text((a[0], a[4]), f(a[4], 3), "ok" if j == best else "mut", a="middle", dy=-5) for j, a in enumerate(res)]
    el += [line((t, ig + 0.14), (t, 1.28), "ok", w=2.4, id="cut")] + dots
    fr.append(frame(el, [("best θ", f(t)), ("weighted child entropy", f(child, 3)), ("gain", f(ig, 3))],
                    "Pick the tallest bar. The tree greedily asks x ≤ 3.5 first, then repeats this sweep inside each side.",
                    [("θ = " + f(a[0]), f(a[4], 3), "ok" if j == best else None) for j, a in enumerate(res)], mt="gain of every candidate"))
    spec(id="dt-sweep", topic="decision-trees", sec="ig", at={"f": 0}, title="Slide the threshold, score each cut",
         data="Toy data: x = 1 to 6. Circles at 1, 2, 3, 5; squares at 4, 6.",
         ax=ax, key=[["pen", "circle / past gain"], ["sq", "square"], ["hi", "cut being tried"], ["ok", "winner"]], frames=fr)


# ====================================================================
# 10. Decision tree: splits carve boxes
# ====================================================================
def dt_boxes():
    P = np.array([[1, 3.8], [2, 3.9], [1.5, 4.6], [4.5, 1], [5.5, 0.8], [4, 3.5], [5, 4.4]], float)
    lab = [0, 0, 0, 0, 0, 1, 1]
    tx, ty = 3.0, 2.25
    ax = axes((0, 6), (0, 5), [0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5], "x₁", "x₂", eq=True)
    box = lambda x0, x1, y0, y1, c, i: poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], c, id=f"box{i}")
    idx = lambda cond: [i for i in range(len(P)) if cond(P[i])]
    cnt = lambda ids: f"{sum(lab[i] == 0 for i in ids)}● {sum(lab[i] == 1 for i in ids)}■"

    def leafstats(leaves):
        ent = sum(len(l) * H([lab[i] for i in l]) for l in leaves) / len(P)
        miss = []
        for l in leaves:
            ones = sum(lab[i] for i in l)
            pred = 1 if ones > len(l) - ones else 0  # a tie is broken towards circle
            miss += [i for i in l if lab[i] != pred]
        return ent, miss

    def add(depth, leaves, boxes, cuts, say, names):
        ent, miss = leafstats(leaves)
        el = boxes + cuts + [pt(P[i], "bad" if i in miss else ("alt" if lab[i] else "pen"), m="x" if i in miss else ("s" if lab[i] else None), rad=6, id=f"d{i}") for i in range(len(P))]
        cells = []
        for n, l in zip(names, leaves):
            h = H([lab[i] for i in l])
            cells.append((n, f"{cnt(l)} · H {f(h, 3)}", "ok" if h == 0 else "on"))
        fr.append(frame(el, [("depth", str(depth)), ("average leaf entropy", f(ent, 3)), ("training mistakes", str(len(miss)))], say, cells))

    fr = []
    everyone = list(range(len(P)))
    add(0, [everyone], [box(0, 6, 0, 5, "pen", 0)], [],
        "No question yet: one box, and it predicts the majority (circle). Both squares are mistakes (crosses).", ["whole plane"])
    left, right = idx(lambda p: p[0] <= tx), idx(lambda p: p[0] > tx)
    c1 = [line((tx, 0), (tx, 5), "hi", dash=1, w=2.6, id="cut1"), text((tx, 5), "x₁ ≤ 3 ?", "hi", dx=6, dy=13)]
    add(1, [left, right], [box(0, tx, 0, 5, "pen", 0), box(tx, 6, 0, 5, "mut", 1)], c1,
        "First cut is vertical. The left box is pure. The right is 2 against 2 (tie goes to circle): mistakes stay at 2, yet entropy fell.",
        ["x₁ ≤ 3", "x₁ > 3"])
    low, high = idx(lambda p: p[0] > tx and p[1] <= ty), idx(lambda p: p[0] > tx and p[1] > ty)
    c2 = [line((tx, 0), (tx, 5), "ink", w=2, id="cut1"), line((tx, ty), (6, ty), "hi", dash=1, w=2.6, id="cut2"),
          text((6, ty), "x₂ ≤ 2.25 ?", "hi", a="end", dy=-6)]
    add(2, [left, low, high], [box(0, tx, 0, 5, "pen", 0), box(tx, 6, 0, ty, "pen", 1), box(tx, 6, ty, 5, "alt", 2)], c2,
        "Second cut works only inside the right box. All three boxes are pure: no mistakes. Cuts never slant, so regions are rectangles.",
        ["left box", "bottom right", "top right"])
    spec(id="dt-boxes", topic="decision-trees", sec="struct", at={"h": "Depth and the number of questions"},
         title="Each question cuts one box in two",
         data="Toy data: five circles and two squares in the plane.",
         ax=ax, key=[["pen", "predict circle"], ["sq", "predict square"], ["hi", "new cut"], ["bad", "mistake"]],
         mt="what sits in each leaf", frames=fr)


# ====================================================================
# 11. Naive Bayes / generative: density crossover and log-odds
# ====================================================================
def logpdf(x, m, s):
    return -0.5 * np.log(2 * np.pi * s * s) - (x - m) ** 2 / (2 * s * s)


def nb_boundary():
    m0, m1 = 0.0, 4.0
    dens = axes((-6, 9), (0, 0.36), [-4, -2, 0, 2, 4, 6, 8], [0, 0.1, 0.2, 0.3], "x", "prior × density", h=200)
    odds = axes((-6, 9), (-8, 12), [-4, -2, 0, 2, 4, 6, 8], [-8, -4, 0, 4, 8, 12], "x", "log-odds", h=200)
    fr = []

    def solve(p1, s0, s1):
        # log[p1 N1] - log[(1-p1) N0] = a x^2 + b x + c
        a = 1 / (2 * s0 ** 2) - 1 / (2 * s1 ** 2)
        b = m1 / s1 ** 2 - m0 / s0 ** 2
        c = m0 ** 2 / (2 * s0 ** 2) - m1 ** 2 / (2 * s1 ** 2) + np.log(s0 / s1) + np.log(p1 / (1 - p1))
        roots = np.roots([a, b, c]) if abs(a) > 1e-12 else np.array([-c / b])
        return np.sort(roots.real)

    def odds_fn(p1, s0, s1):
        return lambda x: float(np.log(p1) + logpdf(x, m1, s1) - np.log(1 - p1) - logpdf(x, m0, s0))

    probe = [-6.0, 0.0, 2.0, 4.0]
    for view, p1, s0, s1, say in [
        ("d", 0.5, 1, 1, "Two bell curves, equal priors and equal spread. Predict whichever curve is higher; they swap places halfway, at x = 2."),
        ("o", 0.5, 1, 1, "Take log of (class 1 height ÷ class 0 height). Equal spreads cancel the x² terms, leaving a straight line: one boundary."),
        ("d", 0.2, 1, 1, "Make class 1 rare. Its whole curve shrinks, so the crossover slides towards class 1: it now needs more evidence."),
        ("o", 0.2, 1, 1, "In log-odds, a prior only slides the line up or down. Same slope, new zero crossing."),
        ("d", 0.5, 1, 2, "Equal priors again, but class 1 is twice as wide. The curves now cross twice: class 1 also wins far to the left."),
        ("o", 0.5, 1, 2, "Unequal spreads leave an x² term: log-odds is a parabola with two zeros. This boundary is quadratic, not linear.")]:
        roots = solve(p1, s0, s1)
        g = odds_fn(p1, s0, s1)
        bounds = " and ".join(f(v) for v in roots)
        if view == "d":
            c0 = lambda x, p1=p1, s0=s0: float((1 - p1) * np.exp(logpdf(x, m0, s0)))
            c1 = lambda x, p1=p1, s1=s1: float(p1 * np.exp(logpdf(x, m1, s1)))
            el = [path(curve(c0, -6, 9, 181), "pen", w=2.2, id="c0"), path(curve(c1, -6, 9, 181), "alt", w=2.2, id="c1")]
            for k, v in enumerate(roots):
                el += [line((v, 0), (v, 0.29), "hi", dash=1, w=2.2, id=f"b{k}"), pt((v, c0(v)), "hi", id=f"x{k}"),
                       text((v, 0.29), f(v), "hi", a="middle", dy=-5)]
            el += [text((m0, c0(m0)), "class 0", "pen", a="middle", dy=-7), text((m1 + 0.7, c1(m1)), "class 1", "alt", dy=-5)]
            ax = dens
        else:
            el = [line((-6, 0), (9, 0), "ink", w=1.4, id="zero"), path(curve(g, -6, 9, 181), "hi", w=2.4, id="odds")]
            for k, v in enumerate(roots):
                el += [line((v, -8), (v, 12), "hi", dash="3 3", w=1.4, id=f"b{k}"), pt((v, 0), "hi", rad=5.5, id=f"x{k}"),
                       text((v, 0), f(v), "hi", a="middle", dy=17, dx=18)]
            el += [text((9, 12), "above 0: class 1", "alt", a="end", dy=24), text((9, -8), "below 0: class 0", "pen", a="end", dy=-6)]
            ax = odds
        cells = [("x = " + f(v), f(g(v)) + (" → 1" if g(v) > 1e-9 else (" → 0" if g(v) < -1e-9 else " tie")), "on" if abs(g(v)) < 1e-9 else None) for v in probe]
        fr.append(frame(el, [("P(class 1)", f(p1)), ("spreads σ₀, σ₁", f"{f(s0)}, {f(s1)}"), ("boundary x", bounds)], say, cells, ax=ax))
    spec(id="nb-boundary", topic="naive-bayes", sec="bayes", at={"h": "The Bayes error"}, title="Where the two classes swap places",
         data="Toy model: class 0 is a bell curve centred at 0, class 1 centred at 4.",
         ax=dens, key=[["pen", "class 0"], ["alt", "class 1"], ["hi", "boundary / log-odds"]], mt="log-odds at four inputs: sign picks the class", frames=fr)


# ====================================================================
# 12. Naive Bayes: prior x likelihood -> posterior, and smoothing
# ====================================================================
def nb_smooth():
    spam = np.array([[1, 1], [1, 1]])
    ham = np.array([[1, 0], [0, 1], [0, 0]])
    xq = np.array([1, 0])
    n = np.array([len(spam), len(ham)])
    prior = n / n.sum()
    frac = lambda a, b: f"{a}/{b}"

    def factors(alpha):
        out, txt = [], []
        for D in (spam, ham):
            k = D.sum(axis=0)
            m = len(D)
            fs, ts = [], []
            for j in range(2):
                num = (k[j] if xq[j] else m - k[j]) + alpha
                den = m + 2 * alpha
                fs.append(num / den)
                ts.append(frac(int(num), int(den)))
            out.append(fs)
            txt.append(ts)
        return np.array(out), txt

    ax = axes((0.4, 2.6), (0, 0.8), [], [0, 0.2, 0.4, 0.6, 0.8], None, "score", h=200)
    fr = []

    def add(score, ghost, say, cells, tel, mt, state=("pen", "alt")):
        el = []
        for c in range(2):
            if ghost is not None:
                el.append(bar(c + 1, 0, ghost[c], "mut", wd=70, id=f"ghost{c}"))
            colour = "bad" if score[c] == 0 else state[c]
            el.append(bar(c + 1, 0, score[c], colour, wd=44, id=f"bar{c}"))
            if score[c] == 0:
                el.append(line((c + 0.8, 0.004), (c + 1.2, 0.004), "bad", w=4, id="zero"))
            el.append(text((c + 1, max(score[c], ghost[c] if ghost is not None else 0)), f(score[c], 3), colour, a="middle", dy=-6))
            el.append(text((c + 1, 0), "spam" if c == 0 else "ham", "ink", a="middle", dy=17))
        fr.append(frame(el, tel, say, cells, mt=mt))

    tel = lambda s, pred: [("spam score", f(s[0], 3)), ("ham score", f(s[1], 3)), ("prediction", pred)]
    word = lambda s: "spam" if s[0] > s[1] else "ham"
    for alpha, tag in ((0, "plain counts"), (1, "add-one smoothing")):
        fac, txt = factors(alpha)
        s0 = prior.copy()
        s1 = s0 * fac[:, 0]
        s2 = s1 * fac[:, 1]
        say0 = ("Test email: has “free”, no link. Start with the priors: 2 of 5 emails are spam, 3 are ham." if alpha == 0 else
                "Fix: add 1 to each yes and no count before dividing. Priors are unchanged here, so the starting bars are the same.")
        add(s0, None, say0, [("P(spam)", "2/5", "on"), ("P(ham)", "3/5", "on")], tel(s0, "—"), tag + ": priors")
        add(s1, s0, ("Multiply by how often each class says “free”. Each bar can only shrink or stay: grey shows where it was."),
            [("P(free | spam)", txt[0][0], "on"), ("P(free | ham)", txt[1][0], "on")], tel(s1, "—"), tag + ": times first feature")
        say2 = ("Every spam had a link, so P(no link | spam) = 0. One zero wipes out spam, even though “free” pointed to it." if alpha == 0 else
                "No factor is zero now, so spam keeps a small but real score. Ham is still ahead.")
        add(s2, s1, say2, [("P(no link | spam)", txt[0][1], "bad" if alpha == 0 else "on"), ("P(no link | ham)", txt[1][1], "on")], tel(s2, word(s2)),
            tag + ": times second feature")
    post = s2 / s2.sum()
    add(post, None, "Divide both scores by their sum so they add to 1. The order is unchanged; they simply become probabilities.",
        [("spam", f"{f(s2[0], 3)} / {f(s2.sum(), 3)}"), ("ham", f"{f(s2[1], 3)} / {f(s2.sum(), 3)}"), ("sum", f(post.sum()), "ok")],
        [("P(spam | x)", f(post[0], 3)), ("P(ham | x)", f(post[1], 3)), ("prediction", word(post))], "posterior = score ÷ total",
        state=("pen", "ok"))
    spec(id="nb-smooth", topic="naive-bayes", sec="smooth", at={"f": 0}, title="One zero can veto a class",
         data="Toy data (free, link): spam (1,1), (1,1). Ham (1,0), (0,1), (0,0). Test email x = (1, 0).",
         ax=ax, key=[["pen", "spam"], ["alt", "ham"], ["mut", "before this factor"], ["bad", "zeroed"]], frames=fr)


# ====================================================================
# 13. Leave-one-out cross-validation
# ====================================================================
def cv_loo():
    x = np.array([0.0, 1.0, 2.0, 4.0])
    y = np.array([0.5, 3.0, 2.0, 6.0])
    fit = lambda a, b: np.linalg.lstsq(np.column_stack([np.ones_like(a), a]), b, rcond=None)[0]
    ax = axes((-0.5, 4.6), (-0.5, 8), [0, 1, 2, 3, 4], [0, 2, 4, 6, 8], "x", "y", h=220)
    full = fit(x, y)
    full_mse = float(np.mean((full[0] + full[1] * x - y) ** 2))
    folds = []
    for i in range(4):
        keep = np.arange(4) != i
        w = fit(x[keep], y[keep])
        pred = float(w[0] + w[1] * x[i])
        cm = float(y[keep].mean())
        folds.append((w, pred, (pred - y[i]) ** 2, cm, (cm - y[i]) ** 2))
    el = [line((-0.5, full[0] - 0.5 * full[1]), (4.6, full[0] + 4.6 * full[1]), "pen", w=2.4, id="fit")]
    el += [line((x[i], y[i]), (x[i], full[0] + full[1] * x[i]), "pen", dash="3 3", w=1.6, id=f"res{i}") for i in range(4)]
    el += [pt((x[i], y[i]), "ink", rad=6, id=f"d{i}") for i in range(4)]
    cells = lambda k: [(f"fold {j + 1}", f(folds[j][2], 3) if j < k else "?", "on" if j == k - 1 else None) for j in range(4)]
    fr = [frame(el, [("left out", "nothing"), ("training MSE", f(full_mse, 3)), ("test points", "0")],
                "Fit on all four points: the error looks small, but the line has already seen every answer it is judged on.",
                cells(0), mt="squared error on the hidden point")]
    says = ["Hide the first point, fit on the other three, then measure the dashed miss on the hidden one.",
            "Refit from scratch with the second point hidden. This line is allowed to differ from the last.",
            "Third point hidden. It sits below the trend, so a line that never saw it predicts too high.",
            "The far-right point was steering the line. Without it the line must extrapolate, and the miss is the largest."]
    for i, (w, pred, se, cm, cse) in enumerate(folds):
        el = [line((-0.5, w[0] - 0.5 * w[1]), (4.6, w[0] + 4.6 * w[1]), "hi", w=2.4, id="fit"),
              line((x[i], y[i]), (x[i], pred), "bad", dash=1, w=2.6, id="miss")]
        el += [pt((x[j], y[j]), "bad" if j == i else "ink", m="h" if j == i else None, rad=6, id=f"d{j}") for j in range(4)]
        el += [pt((x[i], pred), "hi", id="pred"), text((x[i], y[i]), "hidden", "bad", a="end" if x[i] > 2 else "start", dx=-10 if x[i] > 2 else 9, dy=15)]
        fr.append(frame(el, [("left out", f"({f(x[i])}, {f(y[i])})"), ("prediction there", f(pred, 3)), ("squared error", f(se, 3))], says[i], cells(i + 1),
                        mt="squared error on the hidden point"))
    loo = float(np.mean([a[2] for a in folds]))
    cloo = float(np.mean([a[4] for a in folds]))
    el = [line((-0.5, full[0] - 0.5 * full[1]), (4.6, full[0] + 4.6 * full[1]), "ok", w=2.6, id="fit"),
          line((-0.5, y.mean()), (4.6, y.mean()), "mut", dash=1, w=2.2, id="const"),
          text((2.35, y.mean()), "constant model", "mut", dy=15), text((3.0, full[0] + 3.0 * full[1]), "line", "ok", dx=-8, dy=-9, a="end")]
    el += [pt((x[i], y[i]), "ink", rad=6, id=f"d{i}") for i in range(4)]
    fr.append(frame(el, [("line: LOOCV error", f(loo, 3)), ("constant: LOOCV error", f(cloo, 3)), ("choose", "line" if loo < cloo else "constant")],
                    "Average the four misses, and do the same for a constant model. Choose the lower one, then refit it on all the data.",
                    [("line fold " + str(j + 1), f(a[2], 3)) for j, a in enumerate(folds)] + [("line mean", f(loo, 3), "ok"), ("constant mean", f(cloo, 3), "bad")],
                    mt="average over the four folds"))
    spec(id="cv-loo", topic="cross-validation", sec="loolr", at={"h": "Procedure"}, title="Hide one point, refit, test, repeat",
         data="Toy data: (0, 0.5), (1, 3), (2, 2), (4, 6). Model: y = w₀ + w₁x.",
         ax=ax, key=[["ink", "used for fitting"], ["bad", "hidden point"], ["hi", "fold line"], ["ok", "chosen model"]], frames=fr)


# ====================================================================
# 14. Logistic regression: the size of w sharpens the sigmoid
# ====================================================================
def prob(p):
    """A probability that is never shown as a flat 0 or 1."""
    if p < 0.0005:
        return "< 0.001"
    if p > 0.9995:
        return "> 0.999"
    return "= " + f(p, 3)


def logi_sigmoid():
    x = np.array([-2.0, -0.5, 0.5, 2.0])
    y = np.array([0, 0, 1, 1])
    sig = lambda z: 1 / (1 + np.exp(-z))
    ax = axes((-4, 4), (-0.15, 1.2), [-4, -2, 0, 2, 4], [0, 0.25, 0.5, 0.75, 1], "x", "P(y = 1)", h=210)
    ws = [0.0, 0.5, 1.0, 2.0, 5.0]
    says = ["w = 0: every score is 0, so the model says 0.5 for everyone. It has no opinion.",
            "w = 0.5: a gentle S. Each point leans the right way; the dashed gaps show how unsure it still is.",
            "w = 1: the S steepens around x = 0, so every gap shrinks. The boundary has not moved at all.",
            "w = 2: far points are now near certain, and even the close ones are confident.",
            "w = 5: almost a step. On separable data the loss keeps falling as w grows, so it never settles without regularisation."]
    fr = []
    first = True
    for w, say in zip(ws, says):
        p = sig(w * x)
        loss = float(-np.sum(y * np.log(p) + (1 - y) * np.log(1 - p)))
        el = [line((-4, 0.5), (4, 0.5), "mut", dash="2 4", w=1.2, id="half"), line((0, -0.15), (0, 1.2), "ok", dash="5 4", w=1.6, id="bound"),
              text((0, 1.2), "boundary x = 0", "ok", dx=5, dy=11), path(curve(lambda t, w=w: float(sig(w * t)), -4, 4, 161), "hi", w=2.6, id="sig")]
        for i in range(4):
            el += [line((x[i], y[i]), (x[i], p[i]), "hi", dash="3 3", w=1.8, id=f"gap{i}"), pt((x[i], p[i]), "hi", rad=3.5, id=f"p{i}"),
                   pt((x[i], y[i]), "alt" if y[i] else "pen", m="s" if y[i] else None, rad=6, id=f"d{i}")]
        fr.append(frame(el, [("size |w|", f(abs(w))), ("P(1) at x = 0.5", f(p[2], 3)), ("total loss", f(loss, 3))], say,
                        [("x = " + f(x[i]), "p " + prob(p[i]), "on") for i in range(4)]))
    spec(id="logi-sigmoid", topic="legacy", sec="logi", at={"f": 0}, title="A longer w makes a sharper S",
         data="Toy data on a line: class 0 at x = −2, −0.5; class 1 at x = 0.5, 2. Model: P = σ(w·x).",
         ax=ax, key=[["pen", "class 0"], ["sq", "class 1"], ["hi", "σ(w·x) and gaps"], ["ok", "boundary"]], mt="predicted probability of class 1", frames=fr)


# ====================================================================
# 15. SVM: widest street
# ====================================================================
def svm_margin():
    P = np.array([[3, 2], [2, 3], [4, 4], [1, 0], [0, 1], [-0.5, -0.5]], float)
    y = np.array([1, 1, 1, -1, -1, -1])
    ax = axes((-1.5, 5), (-1.2, 4.8), [-1, 0, 1, 2, 3, 4, 5], [-1, 0, 1, 2, 3, 4], "x₁", "x₂", eq=True)
    names = "ABCDEF"

    def canonical(u):
        """Scale direction u so the closest point on each side scores exactly +1 and -1."""
        s = P @ u
        lo, hi = s[y < 0].max(), s[y > 0].min()
        assert hi > lo
        c = 2 / (hi - lo)
        return c * u, -c * (hi + lo) / 2

    def boundary(w, b, level):
        if abs(w[1]) < 1e-12:
            x0 = (level - b) / w[0]
            return (x0, -3), (x0, 7)
        at = lambda x0: (x0, (level - b - w[0] * x0) / w[1])
        return at(-5), at(9)

    def street(w, b, c):
        corners = list(boundary(w, b, -1)) + list(boundary(w, b, 1))[::-1]
        el = [poly(corners, c, id="street"), line(*boundary(w, b, 0), c, w=2.6, id="mid")]
        el += [line(*boundary(w, b, s), c, dash=1, w=1.6, id="edge" + ("p" if s > 0 else "m")) for s in (-1, 1)]
        return el

    def dots(sv=(), gone=()):
        el = []
        for i in range(len(P)):
            if i in gone:
                el.append(pt(P[i], "mut", m="h", rad=6, id=f"d{i}"))
            else:
                el.append(pt(P[i], "alt" if y[i] > 0 else "pen", m="s" if y[i] > 0 else None, rad=6, ring=True if i in sv else None, id=f"d{i}"))
            el.append(text(P[i], names[i], "mut" if i in gone else "ink", dx=10, dy=-6))
        return el

    fr = [frame(dots(), [("‖w‖", "—"), ("street width 2/‖w‖", "—"), ("tight points", "—")],
                "Squares are +1, circles are −1. Many lines separate them. Which leaves the widest empty street?",
                [(names[i], f"y = {'+1' if y[i] > 0 else '−1'}") for i in range(6)], mt="the data")]

    def add(u, say, c="hi", sv_ring=False, gone=()):
        w, b = canonical(np.array(u, float))
        m = y * (P @ w + b)
        tight = [i for i in range(6) if abs(m[i] - 1) < 1e-9 and i not in gone]
        el = street(w, b, c) + dots(tight if sv_ring else (), gone)
        fr.append(frame(el, [("‖w‖", f(np.linalg.norm(w), 3)), ("street width 2/‖w‖", f(2 / np.linalg.norm(w), 3)),
                             ("tight points", ", ".join(names[i] for i in tight))], say,
                        [(names[i], "removed" if i in gone else f(m[i]), None if i in gone else ("on" if i in tight else "ok")) for i in range(6)],
                        mt=f"y(w·x + b) with w = {vec(w, 2)}, b = {f(b, 2)}: all must be at least 1"))

    add((1, 0), "A straight-up boundary works, but D on one side and B on the other pinch the street: it is only 1 unit wide.")
    add((1, 0.5), "Tilt it. The street can stretch further before hitting a point, so it widens. A wider street means a shorter w.")
    add((1, 1), "At 45° the street is widest. No tilt can do better, because two points press on it from each side.", c="ok")
    add((1, 1), "The ringed points with score exactly 1 are the support vectors. They alone hold the street in place.", c="ok", sv_ring=True)
    add((1, 1), "Delete C, which sits far back, and nothing moves. Only support vectors decide the boundary.", c="ok", sv_ring=True, gone=(2,))
    spec(id="svm-margin", topic="legacy", sec="hm", at={"f": 0}, title="The widest street, held by support vectors",
         data="Toy data: squares A (3, 2), B (2, 3), C (4, 4). Circles D (1, 0), E (0, 1), F (−0.5, −0.5).",
         ax=ax, key=[["sq", "+1"], ["pen", "−1"], ["hi", "candidate street"], ["ok", "widest street"]], frames=fr)


def build():
    SPECS.clear()
    for fn in (lr_projection, lr_gd, lasso_contact, ridge_poly, kernel_lift, kernel_alpha, knn_vote, knn_reg, dt_sweep, dt_boxes,
               nb_boundary, nb_smooth, cv_loo, logi_sigmoid, svm_margin):
        fn()
    body = ",\n".join(json.dumps(s, ensure_ascii=False, separators=(",", ":")) for s in SPECS)
    return ("/* Generated by tests/viz_frames.py (numpy). Do not edit by hand: change that script and run it again. */\n"
            "window.VIZ_DATA=[\n" + body + "\n];\n")


if __name__ == "__main__":
    OUT.write_text(build(), encoding="utf-8")
    print("wrote", OUT.name, "|", len(SPECS), "visualizers,", sum(len(s["frames"]) for s in SPECS), "frames,", OUT.stat().st_size, "bytes")
