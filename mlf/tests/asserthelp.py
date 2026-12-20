"""Shared helpers. Each assertions_<topic>.py computes a key for every past question and compares it with the site data."""
import json, os, sys
import numpy as np
import sympy as sp
HERE = os.path.dirname(os.path.abspath(__file__))
def pack(topic):
    s = open(os.path.join(HERE, '..', 'js', 'data', 'pyqs', 'q2', topic + '.js'), encoding='utf-8').read()
    s = s[s.index(',', s.index('"%s"' % topic)) + 1:s.rindex(');')]
    return {q['id']: q for q in json.loads(s.replace('<\\/', '</'))['pyqs']}
def letters(*flags):
    return ','.join(L for L, f in zip('ABCDEF', flags) if bool(f))
def M(x): return sp.Matrix(x)
def H(A): return A.conjugate().T
def zero(A): return all(sp.simplify(sp.expand_complex(e)) == 0 for e in A)
def herm(A): return zero(A - H(A))
def unitary(A): return zero(H(A) * A - sp.eye(A.rows))
def eig(A): return np.linalg.eigvals(np.array(A.evalf(), dtype=complex))
def sym_n(A): return np.array(A.evalf(), dtype=float)
def close(a, b, tol=1e-8): return np.allclose(np.array(a, dtype=complex), np.array(b, dtype=complex), atol=tol)
def run(topic, computed, reasoned=()):
    """computed: id -> key string derived here. reasoned: ids where one or more statements rest on a proof written in the solution."""
    P = pack(topic); bad = []
    for i, q in P.items():
        if i not in computed: bad.append(i + ': no computation'); continue
        want = computed[i]
        if q.get('range'):
            if not (q['range'][0] - 1e-9 <= float(want) <= q['range'][1] + 1e-9): bad.append('%s: computed %s outside range %s' % (i, want, q['range']))
        elif q.get('options'):
            if want != (','.join(q['key']) if isinstance(q['key'], list) else q['key']): bad.append('%s: computed %r, site key %r' % (i, want, q['key']))
        else:
            if abs(float(want) - float(q['key'])) > max(1e-6, float(q.get('tolerance') or 0)): bad.append('%s: computed %s, site key %s' % (i, want, q['key']))
    for i in computed:
        if i not in P: bad.append(i + ': computed but not in pack')
    print('%s: %d past questions checked, %d with a reasoned statement, %d problems' % (topic, len(P), len(reasoned), len(bad)))
    for b in bad: print('  FAIL', b)
    sys.exit(1 if bad else 0)
