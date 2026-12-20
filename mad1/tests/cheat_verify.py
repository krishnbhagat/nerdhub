#!/usr/bin/env python3
"""Run every runnable cheat sheet example (js/cheat-data/*.js) and compare each shown result with the real one.
Also checks that every concept with PYQ marks in a topic has exactly one card, and every lookup row has a card.
Usage (pinned versions in tests/requirements.txt): tests/.venv/bin/python -I tests/cheat_verify.py [--print]
Set NODE=/path/to/node if `node` is not on PATH."""
import contextlib, io, json, os, shlex, sqlite3, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NODE = os.environ.get("NODE", "node")
SHOW = "--print" in sys.argv

DUMP = r"""
const fs=require("fs"),path=require("path"),root=process.argv[1];
const {loadData}=require(path.join(root,"tests","load_data.js"));
const {APP}=loadData();global.window={};
const dir=path.join(root,"js","cheat-data");
fs.readdirSync(dir).filter(f=>f.endsWith(".js")).sort().forEach(f=>require(path.join(dir,f)));
const concepts={};
Object.keys(window.CHEATDATA).forEach(t=>{const s=new Set();Object.values(APP.packs).forEach(p=>((p[t]||{}).pyqs||[]).forEach(q=>s.add(q.concept)));concepts[t]=[...s]});
process.stdout.write(JSON.stringify({data:window.CHEATDATA,concepts}));
"""


def flask_ns(code, restful=False):
    import flask
    app = flask.Flask("cheat")
    ns = {"app": app, "__name__": "cheat"}
    if restful:
        import flask_restful
        from flask_restful import Resource, fields, marshal_with, reqparse
        ns.update(api=flask_restful.Api(app), Resource=Resource, fields=fields, marshal_with=marshal_with, reqparse=reqparse)
    for n in ("request", "abort", "redirect", "url_for", "jsonify", "render_template", "render_template_string"):
        ns[n] = getattr(flask, n)
    exec(code, ns)
    return app, ns


def respond(app, call):
    """'GET /path', 'POST /path form a=1', 'POST /path json {...}' -> the text the card shows."""
    method, rest = call.split(" ", 1)
    kw = {}
    if " form " in rest:
        rest, body = rest.split(" form ", 1)
        kw = {"data": body, "content_type": "application/x-www-form-urlencoded"}
    elif " json " in rest:
        rest, body = rest.split(" json ", 1)
        kw = {"data": body, "content_type": "application/json"}
    r = app.test_client().open(rest, method=method, **kw)
    if r.status_code in (301, 302, 303, 307, 308):
        return "%d → %s" % (r.status_code, r.headers["Location"].replace("http://localhost", ""))
    text = r.get_data(as_text=True).strip()
    plain = r.is_json and isinstance(r.get_json(), dict) and set(r.get_json()) == {"message"} and r.status_code in (400, 404, 405, 415, 500)
    if r.status_code >= 400 and (text.startswith("<!doctype html>") or plain):
        name = r.status.split(" ", 1)[1].title()
        return "%d %s" % (r.status_code, name)
    if r.is_json:
        text = json.dumps(r.get_json(), separators=(",", ":"))
    return "%d · %s" % (r.status_code, text)


def evaluate(app, ns, expr):
    try:
        with app.test_request_context():
            return str(eval(expr, ns))
    except Exception as e:  # the card shows the exception class
        return type(e).__name__


METHODS = ("GET ", "POST ", "PUT ", "DELETE ")


def run_expr(ns, call):
    """A statement or expression in a shared namespace -> printed output, else the value, else the exception name."""
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            try:
                comp = compile(call, "step", "eval")
            except SyntaxError:
                exec(call, ns)
                value = "ok"
            else:
                value = eval(comp, ns)
    except Exception as e:  # the card shows the exception class
        if "db" in ns:
            ns["db"].session.rollback()
        return type(e).__name__
    out = buf.getvalue().strip()
    return out if out else str(value)


def orm_ns(code):
    import datetime
    import flask
    import flask_sqlalchemy
    import sqlalchemy
    app = flask.Flask("cheat")
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite://"
    db = flask_sqlalchemy.SQLAlchemy(app)
    app.app_context().push()
    ns = {"app": app, "db": db, "__name__": "cheat", "func": sqlalchemy.func, "and_": sqlalchemy.and_, "or_": sqlalchemy.or_,
          "date": datetime.date, "text": sqlalchemy.text}
    exec(code, ns)
    db.create_all()
    return ns


def sql_db(t):
    con = sqlite3.connect(":memory:")
    cols = ["%s %s" % (h, "INTEGER" if all(isinstance(r[i], int) or r[i] is None for r in t["rows"]) else "TEXT") for i, h in enumerate(t["head"])]
    con.execute("CREATE TABLE %s (%s)" % (t["name"], ", ".join(cols)))
    con.executemany("INSERT INTO %s VALUES (%s)" % (t["name"], ",".join("?" * len(t["head"]))), t["rows"])
    return con


def run_sql(con, query):
    try:
        rows = con.execute(query).fetchall()
    except sqlite3.Error as e:
        return type(e).__name__
    return "\n".join(" | ".join("NULL" if v is None else str(v) for v in r) for r in rows) or "(no rows)"


def run_script(ex, call):
    with tempfile.TemporaryDirectory() as d:
        files = dict(ex.get("files") or {})
        files[ex.get("file", "app.py")] = ex["code"]
        for name, body in files.items():
            path = os.path.join(d, name)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, "w") as f:
                f.write(body)
        words = shlex.split(call)
        assert words[0] == "python", call
        p = subprocess.run([sys.executable] + words[1:], cwd=d, capture_output=True, text=True, timeout=30)
        if p.returncode:
            return p.stderr.strip().splitlines()[-1].split(":")[0]
        return (p.stderr + p.stdout).strip() or "(nothing)"


def runner(ex):
    """-> function(call) -> the text a card shows, for the example's mode."""
    mode = ex.get("run", "flask")
    if mode in ("flask", "restful"):
        app, ns = flask_ns(ex["code"], mode == "restful")
        return lambda call: respond(app, call) if call.startswith(METHODS) else evaluate(app, ns, call)
    if mode == "py":
        ns = {"__name__": "cheat"}
        exec(ex.get("code", ""), ns)
        return lambda call: run_expr(ns, call)
    if mode == "orm":
        ns = orm_ns(ex["code"])
        return lambda call: run_expr(ns, call)
    if mode == "sql":
        con = sql_db(ex["rows"])
        return lambda call: run_sql(con, call)
    if mode == "script":
        return lambda call: run_script(ex, call)
    raise SystemExit("unknown mode " + mode)


def main():
    raw = subprocess.run([NODE, "-e", DUMP, ROOT], capture_output=True, text=True, check=True).stdout
    d = json.loads(raw)
    bad, runs, skipped = [], 0, {"concept": 0, "browser": 0}
    import logging
    logging.disable(logging.CRITICAL)  # the intended 500 examples would otherwise print a traceback
    for topic, t in d["data"].items():
        ids = [c["id"] for c in t["cards"]]
        if len(ids) != len(set(ids)):
            bad.append("%s: duplicate card id" % topic)
        for cue, _, cid in t["lookup"]:
            if cid not in ids:
                bad.append("%s: lookup row %r points at missing card %s" % (topic, cue, cid))
        have = [k for c in t["cards"] for k in c["concept"]]
        for k in d["concepts"][topic]:
            if have.count(k) != 1:
                bad.append("%s: concept %s has %d cards" % (topic, k, have.count(k)))
        for k in have:
            if k not in d["concepts"][topic]:
                bad.append("%s: card concept %s has no PYQ" % (topic, k))
        for c in t["cards"]:
            ex = c["ex"]
            if ex.get("concept") or ex.get("run") == "browser":
                skipped["concept" if ex.get("concept") else "browser"] += 1
                continue
            step = runner(ex)
            # `claims` are hidden extra checks behind the card's tables, keys, tricks and traps
            for call, shown in ex["steps"] + c.get("claims", []):
                got = step(call)
                runs += 1
                if SHOW:
                    print(c["id"], "|", call, "|", got)
                if got != shown:
                    bad.append("%s: %s shows %r but running it gives %r" % (c["id"], call, shown, got))
    runs, bad = claims(runs, bad)
    print("%d examples and claims run, %d problems (%d definition cards not run, %d cards run by the browser test)" % (runs, len(bad), skipped["concept"], skipped["browser"]))
    for b in bad:
        print("  " + b)
    sys.exit(1 if bad else 0)


def claims(runs, bad):
    """Facts stated in tables, keys, tricks and traps that no card example prints."""
    code = """
import sys
@app.route('/a', methods=['GET'])
def a(): return 'a'
@app.route('/m', methods=['GET','POST'])
def m(): return request.method
@app.route('/post', methods=['POST'])
def post(): return 'p'
@app.errorhandler(404)
def nf(e): return 'handled 404'
@app.route('/u/<user>')
def u(user): return user
@app.route('/uf/<float:id>')
def uf(id): return 'f'
@app.route('/cr', methods=['POST'])
def cr(): return 'x', 201
@app.route('/i')
def i(): return 7
@app.route('/q')
def q(): return str(request.args.get('k', type=int))
@app.route('/h')
def h(): return {'x': 1}
"""
    app, ns = flask_ns(code)
    cases = [
        ("HEAD /a", lambda: app.test_client().head("/a").status_code, 200),
        ("OPTIONS /a", lambda: app.test_client().options("/a").status_code, 200),
        ("POST-only opened with GET skips the 404 handler", lambda: respond(app, "GET /post"), "405 Method Not Allowed"),
        ("float rejects 55", lambda: respond(app, "GET /uf/55"), "200 · handled 404"),
        ("201 body", lambda: respond(app, "POST /cr"), "201 · x"),
        ("int return is 500", lambda: respond(app, "GET /i"), "500 Internal Server Error"),
        ("type=int bad value", lambda: respond(app, "GET /q?k=ab"), "200 · None"),
        ("text/html default", lambda: app.test_client().get("/a").mimetype, "text/html"),
        ("dict is json", lambda: app.test_client().get("/h").mimetype, "application/json"),
        ("url_for keeps keyword order", lambda: evaluate(app, ns, "url_for('a', a=1, b=2)"), "/a?a=1&b=2"),
        ("url_for with a path", lambda: evaluate(app, ns, "url_for('/a')"), "BuildError"),
        ("redirect default", lambda: evaluate(app, ns, "redirect('/x').status_code"), "302"),
        ("empty isalpha/isnumeric", lambda: ("".isalpha(), "".isnumeric()), (False, False)),
        ("range(n+1)", lambda: list(range(5 + 1)), [0, 1, 2, 3, 4, 5]),
        ("quoted argv", lambda: subprocess.run([sys.executable, "-c", "import sys;print(len(sys.argv))", "two words", "x"], capture_output=True, text=True).stdout.strip(), "3"),
    ]
    for name, fn, want in cases:
        got = fn()
        runs += 1
        if got != want:
            bad.append("claim %s: expected %r, got %r" % (name, want, got))
    return runs, bad


if __name__ == "__main__":
    main()
