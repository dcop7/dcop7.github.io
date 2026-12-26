"""Operação Soneca — escultor: corpos, cabeças, mãos, cabelos e animais a partir de
funções de distância (SDF), sem modelos de terceiros. Gera malhas densas (redes de
superfície) com normais exatas, oclusão, pesos dos ossos e, nos animais, cor.
  python -I tools/soneca/sculpt.py <pasta-temporária> [nome ...]
  node tools/soneca/pack.mjs <pasta-temporária> assets/models/soneca/people.bin
Medidas em metros; frente para +Z; pose de base com os braços a 0,75 rad do corpo."""
import numpy as np, sys, os, json
F = np.float32
A = lambda *v: np.array(v, F)

# ── primitivas ──────────────────────────────────────────────────────────
def ln(v): return np.sqrt((v * v).sum(-1))
def sph(p, c, r): return ln(p - A(*c)) - r
def ell(p, c, r):
    r = A(*r); q = (p - A(*c)); k0 = ln(q / r); k1 = ln(q / (r * r)) + 1e-9
    return k0 * (k0 - 1) / k1
def cone(p, a, b, ra, rb):
    a, b = A(*a), A(*b); ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    return ln(p - a - t[..., None] * ab) - (ra + (rb - ra) * t)
def econe(p, a, b, ra, rb, zs):
    """cone achatado: distância com o eixo z esticado"""
    q = p * A(1, 1, 1 / zs); a = (a[0], a[1], a[2] / zs); b = (b[0], b[1], b[2] / zs)
    return cone(q, a, b, ra, rb) * min(1, zs) ** .5
def rbox(p, c, h, r, R=None):
    q = p - A(*c)
    if R is not None: q = q @ R
    q = np.abs(q) - (A(*h) - r); return ln(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
def su(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def ss(a, b, k): return -su(-a, b, k)          # a menos b
def smax(a, b, k): return -su(-a, -b, k)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mir(p, e=0.): q = p.copy(); q[..., 0] = np.sqrt(q[..., 0] ** 2 + e * e) if e else np.abs(q[..., 0]); return q   # e: espelho arredondado, sem vinco ao meio
def rotx(a): c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]], F)
def rotz(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], F)
def roty(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], F)

# ── malha: redes de superfície + projeção na superfície exata ───────────
def mesh(f, lo, hi, h):
    lo, hi = A(*lo), A(*hi); n = np.ceil((hi - lo) / h).astype(int) + 1
    ax = [lo[i] + np.arange(n[i], dtype=F) * h for i in range(3)]
    V = np.empty(n, F)
    for i in range(0, n[0], 24):
        g = np.stack(np.meshgrid(ax[0][i:i + 24], ax[1], ax[2], indexing='ij'), -1); V[i:i + 24] = f(g)
    S = V < 0
    c = [S[a:n[0] - 1 + a, b:n[1] - 1 + b, d:n[2] - 1 + d] for a in (0, 1) for b in (0, 1) for d in (0, 1)]
    cnt = sum(x.astype(np.int8) for x in c); act = (cnt > 0) & (cnt < 8)
    ix = np.full(act.shape, -1, np.int64); I = np.argwhere(act); ix[act] = np.arange(len(I))
    acc = np.zeros((len(I), 3), np.float64); num = np.zeros(len(I))
    for d in range(3):
        for u in (0, 1):
            for v in (0, 1):
                o = np.zeros(3, int); e = [k for k in range(3) if k != d]; o[e[0]] = u; o[e[1]] = v
                a = I + o; b = a.copy(); b[:, d] += 1
                va = V[tuple(a.T)]; vb = V[tuple(b.T)]; m = (va < 0) != (vb < 0)
                t = np.where(m, va / np.where(m, va - vb, 1), 0); q = a.astype(np.float64); q[:, d] += t
                acc[m] += q[m]; num[m] += 1
    P = (acc / num[:, None] * h + lo).astype(F)
    T = []
    for d in range(3):
        e = [k for k in range(3) if k != d]; s = [slice(None)] * 3
        a = [slice(None)] * 3; b = [slice(None)] * 3; a[d] = slice(0, -1); b[d] = slice(1, None)
        x = S[tuple(a)] != S[tuple(b)]; E = np.argwhere(x); E = E[(E[:, e[0]] > 0) & (E[:, e[1]] > 0) & (E[:, e[0]] < n[e[0]] - 1) & (E[:, e[1]] < n[e[1]] - 1)]
        fl = S[tuple(E.T)]; q = []
        for u, v in ((1, 1), (0, 1), (0, 0), (1, 0)):
            c2 = E.copy(); c2[:, e[0]] -= u; c2[:, e[1]] -= v; q.append(ix[tuple(c2.T)])
        q = np.stack(q, 1); fl = fl if d != 1 else ~fl; q[~fl] = q[~fl][:, ::-1]
        T += [q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    T = np.concatenate(T); T = T[(T >= 0).all(1)]
    def grad(P, e):
        return np.stack([f(P + A(*[e if k == i else 0 for k in range(3)])) - f(P - A(*[e if k == i else 0 for k in range(3)])) for i in range(3)], -1) / (2 * e)
    for _ in range(2):
        g = grad(P, h * .3); d0 = f(P); P = P - np.clip(d0 / np.maximum((g * g).sum(-1), .2), -h * .6, h * .6)[:, None] * g
    N = grad(P, h * .35); N /= ln(N)[:, None] + 1e-9
    ao = np.ones(len(P), F)
    for d, w in ((.012, .5), (.03, .45), (.07, .35)): ao -= w * np.clip(1 - f(P + N * d) / d, 0, 1) * .8
    return P.astype(F), N.astype(F), T.astype(np.uint32), np.clip(ao, .15, 1).astype(F)

# ── esqueleto (tem de bater certo com sniper-people.js) ─────────────────
AB = .75; SH = A(.185, 1.43, 0); ADIR = A(np.sin(AB), -np.cos(AB), 0); APER = A(np.cos(AB), np.sin(AB), 0)
def arm_t(q): r = q - SH; t = r @ ADIR; return t, ln(r - t[..., None] * ADIR)

def body(fem):
    prof = [(.80, .150), (.86, .163), (.93, .163), (.99, .156), (1.05, .150), (1.12, .148), (1.20, .155), (1.28, .167), (1.35, .175), (1.41, .170), (1.45, .150), (1.50, .10)]
    if fem: prof = [(.80, .158), (.86, .176), (.92, .176), (.99, .155), (1.05, .137), (1.11, .131), (1.18, .138), (1.27, .154), (1.35, .162), (1.41, .152), (1.45, .13), (1.50, .085)]
    ys, rs = np.array(prof, F).T; zs = .66 if not fem else .67
    def f(p):
        q = mir(p, .014); x, y, z = q[..., 0], q[..., 1], q[..., 2]
        r = np.interp(y, ys, rs).astype(F); zz = z + .012 * sm(1.0, 1.3, y) - .008 * sm(1.0, .9, y)
        # tronco de secção "super-elipse" (mais quadrada no peito)
        n = 2.35; e = (np.abs(x) ** n + np.abs(zz / zs) ** n) ** (1 / n)
        d = (e - r) * .72; d = smax(d, y - 1.47, .06); d = smax(d, .83 - y, .05)
        if fem: d = su(d, ell(q, (.064, 1.315, .07), (.062, .064, .048)), .06)
        else: d = su(d, ell(q, (.07, 1.335, .072), (.075, .06, .035)), .05)
        d = su(d, ell(q, (.062, .895, -.075), (.082, .09, .068 if fem else .058)), .05)
        # trapézios, ombros, pescoço
        d = su(d, cone(q, (.03, 1.52, -.012), (.17, 1.445, -.005), .042, .05), .045)
        d = su(d, cone(p, (0, 1.42, -.012), (0, 1.62, .006), .056 if not fem else .049, .052 if not fem else .045), .03)
        # braços: deltoide, bíceps, antebraço com cotovelo e pulso
        P = lambda t, o=0, zo=0: tuple(SH + ADIR * t + APER * o + A(0, 0, zo)); k = 1 if not fem else .86
        a = cone(q, P(-.005), P(.14, .002), .066 * k, .055 * k); a = su(a, cone(q, P(.14, .002), P(.29), .055 * k, .044 * k), .03)
        a = su(a, cone(q, P(.29), P(.37, .003), .044 * k, .047 * k), .02); a = su(a, cone(q, P(.37, .003), P(.555), .047 * k, .031 * k), .02)
        d = su(d, a, .045)
        # pernas: coxa, joelho, gémeo, tornozelo
        L = lambda yy, xo=0, zo=0: (.092 + (.008 if fem else 0) + xo, yy, zo); g = 1 if not fem else .97
        l = cone(q, L(.86, -.004), L(.66), .088 * g, .073 * g); l = su(l, cone(q, L(.66), L(.47, 0, .006), .073 * g, .058 * g), .03)
        l = su(l, cone(q, L(.47, 0, .004), L(.33, .002, -.014), .057 * g, .059 * g), .03); l = su(l, cone(q, L(.33, .002, -.014), L(.07, 0, .004), .058 * g, .059 * g), .03)
        d = su(d, l, .03)
        return d
    # pregas do tecido: joelhos, cotovelos, virilha, cintura, bainha das calças
    def g(p):
        d = f(p); q = mir(p); x, y, z = q[..., 0], q[..., 1], q[..., 2]; t, rad = arm_t(q); arm = (rad < .1) & (t > .02)
        w = np.zeros(d.shape, F); sx = np.sign(p[..., 0])
        w += arm * .0042 * np.exp(-((t - .28) / .06) ** 2) * np.sin(t * 190 + z * 45 + sx)
        w += arm * .003 * np.exp(-((t - .5) / .045) ** 2) * np.sin(t * 230 + z * 30)
        leg = (y < .84)
        w += leg * .0045 * np.exp(-((y - .47) / .07) ** 2) * np.sin(y * 150 + z * 38 * sx + x * 20)
        w += leg * .005 * np.exp(-((y - .13) / .055) ** 2) * np.sin(y * 170 + z * 30 + sx * 2)
        w += .004 * np.exp(-((y - .87) / .05) ** 2) * np.sin(y * 120 + x * 60) * (z > 0)
        w += ~arm * .004 * np.exp(-((y - 1.07) / .06) ** 2) * np.sin(y * 125 + p[..., 0] * 28 + z * 22)
        w += ~arm * .003 * np.exp(-((y - 1.33) / .08) ** 2) * np.sin((x * .8 + y) * 95) * sm(.07, .15, x)
        d = d - w * .8
        # bainha da camisa por cima das calças
        am = sm(-.02, .05, t) * (1 - sm(.075, .12, rad)) * (y < 1.5); shirt = smax(d - .009 * (1 - am), .945 - y, .006); return np.where((y > .9), np.minimum(d, shirt), d)
    return mesh(g, (-.72, .052, -.24), (.72, 1.6, .24), .0072)

def shoe():
    def f(p):
        q = mir(p) - A(.092, 0, 0); q = q @ roty(-.12)
        d = econe(q * A(1, 1, 1), (0, .034, .135), (0, .046, .03), .042, .043, 1); d = su(d, cone(q, (0, .05, .03), (0, .06, -.045), .044, .04), .03)
        d = su(d, cone(q, (0, .06, -.02), (0, .115, -.008), .045, .05), .025); d = su(d, cone(q, (-.012, .03, .15), (.016, .03, .145), .03, .03), .03)
        d = smax(d, .012 - q[..., 1], .008)
        s = np.maximum(econe(q, (0, .012, .148), (0, .012, -.045), .05, .042, 1), np.abs(q[..., 1] - .011) - .011) - .002
        return np.minimum(d, s)
    return mesh(f, (-.2, -.01, -.12), (.2, .17, .23), .0052)

def hand_f(curl, spread=1., glove=0.):
    """mão a pender para −Y; palma para −Z?; dedos: 4 falanges em x, polegar para o lado do corpo"""
    def f(q):
        d = rbox(q, (0, -.045, 0), (.036, .04, .0135), .0125); d = su(d, cone(q, (0, .012, 0), (0, -.02, 0), .026, .027), .022)
        d = su(d, ell(q, (.022, -.035, .012), (.018, .03, .014)), .012)
        for k in range(4):
            x = (-.0265 + k * .0177) * spread; L = [.034, .039, .038, .029][3 - k]; r = [.0088, .0094, .0093, .0082][3 - k]; a = 0; P = np.array([x, -.079 + abs(k - 1.6) * .003, 0.]); fd = None
            for s, l in enumerate((L, L * .68, L * .55)):
                a += curl[s]; Q = P + np.array([(x * .12 if s == 0 else 0), -np.cos(a) * l, np.sin(a) * l]); c = cone(q, P, Q, r * (1 - s * .07), r * (.93 - s * .07)); fd = c if fd is None else su(fd, c, .003); P = Q
            d = su(d, fd, .0065)
        th = cone(q, (.026, -.022, .008), (.048, -.05, .02), .0125, .0112); th = su(th, cone(q, (.048, -.05, .02), (.05 - curl[0] * .012, -.076, .028 + curl[0] * .02), .0108, .0092), .004)
        return su(d, th, .011) - glove
    return f
def hands():
    f = hand_f((.28, .3, .2))
    def g(p):
        q = mir(p); r = q - (SH + ADIR * .55); l = np.stack([r @ APER, -(r @ ADIR), r[..., 2]], -1)
        l[..., 0] *= -1       # polegar para a frente/dentro
        l = l @ roty(1.15); return f(l)
    c = SH + ADIR * .55
    P, N, T, ao = mesh(g, (.5, .85, -.09), (.74, 1.08, .09), .0036)
    Q = P * A(-1, 1, 1); M = N * A(-1, 1, 1); n = len(P)
    return np.concatenate([P, Q]), np.concatenate([N, M]), np.concatenate([T, T[:, ::-1] + n]).astype(np.uint32), np.concatenate([ao, ao])

HD = A(0, 1.56, 0)
def head_f(fem):
    def f(p):
        q = mir(p, .006); x, y, z = q[..., 0], q[..., 1], q[..., 2]
        d = ell(q, (0, .13, -.012), (.0965, .102, .11)); j = .92 if fem else 1.
        d = su(d, ell(q, (0, .066, .024), (.066 * j, .067, .077)), .055); d = su(d, sph(q, (.012 if not fem else 0, .010 if not fem else .014, .074), .0215 if not fem else .018), .035)
        d = su(d, sph(q, (.044, .08, .06), .0285), .035)
        d = su(d, cone(q, (.014, .1465, .092), (.056, .147, .071), .0085 if not fem else .0065, .007), .024)       # arcada
        d = ss(d, sph(q, (.037, .119, .119), .021), .014)                                                        # órbita
        d = su(d, cone(q, (0, .134, .094), (0, .096, .1175), .0078, .0125 if not fem else .0105), .013)           # nariz
        d = su(d, sph(q, (.0125, .0895, .107), .0088 if not fem else .0075), .008); d = ss(d, sph(q, (.0065, .0808, .1125), .0036), .003)
        lp = 1.25 if fem else 1.
        up = cone(q, (.004, .0632, .1045), (.031, .0585, .0875), .0056 * lp, .003); lo = cone(q, (0, .0505, .1015), (.029, .0565, .0875), .0066 * lp, .0034)
        d = su(d, np.minimum(up, lo), .006); 
        
        # orelha com hélice e concha
        e = ell(q, (.099, .101, -.012), (.0095, .031, .0195)); e = ss(e, ell(q, (.108, .103, -.007), (.008, .019, .0105)), .006); d = su(d, e, .008)
        return d
    return f
def head(fem):
    f = head_f(fem); P, N, T, ao = mesh(lambda p: f(p - HD), (-.13, 1.53, -.14), (.13, 1.81, .15), .0038)
    return P, N, T, ao

def weights(P):
    n = len(P); W = np.zeros((n, 16), F); q = mir(P); x, y = q[:, 0], q[:, 1]; t, rad = arm_t(q); R = P[:, 0] > 0
    arm = sm(-.045, .055, t) * (1 - sm(.075, .125, rad)) * (y < 1.52); arm = np.where((x > .3), 1, arm)
    leg = 1 - sm(.80, .95, y); leg = np.where(arm > .5, 0, leg)
    hip = 1 - sm(.93, 1.07, y); nk = sm(1.455, 1.53, y); hd = sm(1.55, 1.6, y); body = 1 - arm
    W[:, 0] = body * (1 - leg) * hip; W[:, 1] = body * (1 - leg) * (1 - hip) * (1 - nk); W[:, 2] = body * (1 - leg) * nk * (1 - hd); W[:, 3] = body * (1 - leg) * nk * hd
    e1 = sm(.235, .345, t); e2 = sm(.53, .56, t); kn = 1 - sm(.41, .54, y); an = 1 - sm(.04, .10, y)
    for s, m in ((0, ~R), (1, R)):
        W[:, 4 + s * 3] = m * arm * (1 - e1); W[:, 5 + s * 3] = m * arm * e1 * (1 - e2); W[:, 6 + s * 3] = m * arm * e1 * e2
        W[:, 10 + s * 3] = m * body * leg * (1 - kn); W[:, 11 + s * 3] = m * body * leg * kn * (1 - an); W[:, 12 + s * 3] = m * body * leg * kn * an
    return W
def one(P, b): W = np.zeros((len(P), 16), F); W[:, b] = 1; return W
def person(fem):
    parts = []
    m = body(fem); parts.append((m, weights(m[0]), 0))
    m = shoe(); W = np.zeros((len(m[0]), 16), F); R = m[0][:, 0] > 0; W[~R, 12] = 1; W[R, 15] = 1; parts.append((m, W, 1))
    m = hands(); W = np.zeros((len(m[0]), 16), F); R = m[0][:, 0] > 0; W[~R, 6] = 1; W[R, 9] = 1; parts.append((m, W, 2))
    m = head(fem); parts.append((m, one(m[0], 3), 3))
    return parts

# ── cabelos, bigode e barba (referencial da cabeça) ─────────────────────
def locks(p, L, k): 
    d = None
    for pts, r0, r1 in L:
        c = None
        for i in range(len(pts) - 1):
            n = len(pts) - 1; s = cone(p, pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n); c = s if c is None else np.minimum(c, s)
        d = c if d is None else su(d, c, k)
    return d
def scalp(p, off, back=.03, fr=.165):
    """casca do couro cabeludo com linha do cabelo: testa, patilhas e nuca"""
    x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]; d = ell(p, (0, .13, -.012), (.0965, .102, .11)) - off
    line = np.where(z > .02, fr + (.02 - x * .2) * 0 - sm(.05, .09, x) * .05 * sm(.09, .03, z), lerp(back, .1, sm(-.06, .03, z)))
    return smax(d, line - y, .012)
def lerp(a, b, t): return a + (b - a) * t
rng = np.random.default_rng(7)
def on_scalp(a, b, o=0):   # a = azimute (0 = frente), b = 0 topo … 1 equador
    s = np.sin(b * np.pi / 2); return np.array([np.sin(a) * s * (.0965 + o), .13 + np.cos(b * np.pi / 2) * (.102 + o), -.012 + np.cos(a) * s * (.11 + o)])
def strands(n, b0, b1, r0, r1, fr=1.6, crown=(0, -.35), o=.006, len0=1.):
    L = []
    for i in range(n):
        a = -np.pi + (i + .5) / n * 2 * np.pi + rng.normal() * .05; e = b1 if abs(a) > fr / 2 else b1 * .62; e *= len0 * (1 + rng.normal() * .04)
        L.append(([on_scalp(a * (.75 + .25 * t) + .12 * np.sin(t * 3 + i), b0 + (e - b0) * t, o + .006 * np.sin(np.pi * t)) for t in np.linspace(0, 1, 5)], r0, r1))
    return L
def hair(style):
    if style == 'short':
        L = strands(30, .12, 1.02, .017, .009, 1.9) + strands(16, .0, .55, .019, .014, 0, o=.012)
        L += [([(-.055 + k * .019, .218, .035), (-.06 + k * .021, .213, .075), (-.05 + k * .02, .188, .099)], .017, .008) for k in range(6)]
        f = lambda p: su(scalp(p, .008, .045), locks(p, L, .008), .008); B = ((-.13, .03, -.15), (.13, .27, .13))
    elif style == 'bald':
        f = lambda p: smax(scalp(p, .007, .045, .2), p[..., 1] - .15 - .02 * np.sin(p[..., 2] * 40), .01); B = ((-.13, .03, -.15), (.13, .2, .13))
    elif style == 'long':
        L = strands(26, .1, 1.05, .018, .013, 1.7)
        for i in range(22):
            a = .95 + i / 21 * (2 * np.pi - 1.9); P0 = on_scalp(a, .85, .006); r = 1.02 + .05 * np.sin(i * 2.1); L.append(([P0, P0 * [r, 1, r] + [0, -.075, -.004], P0 * [r * .98, 1, r * .95] + [0, -.15 - .012 * np.sin(i), -.012], P0 * [.88, 1, .85] + [0, -.205 - .016 * np.sin(i * 1.7), -.012]], .02, .007))
        L += [([(sx * .01, .232, .02), (sx * .05, .215, .07), (sx * .085, .165, .062), (sx * .099, .1, .03)], .017, .013) for sx in (-1, 1)] + [([(sx * .012, .228, .045), (sx * .035, .205, .088), (sx * .075, .165, .083)], .015, .009) for sx in (-1, 1)]
        f = lambda p: su(scalp(p, .008, .02), locks(p, L, .009), .008); B = ((-.15, -.13, -.17), (.15, .27, .13))
    elif style in ('bun', 'pony'):
        L = []
        for i in range(30):
            a = -np.pi + (i + .5) / 30 * 2 * np.pi; s = on_scalp(a, .98 if abs(a) > .95 else .66, .004); e = np.array([0, .165, -.118]) if style == 'pony' else np.array([0, .205, -.085]); m = (s + e) / 2; m = m - [0, .13, -.012]; m = m / np.linalg.norm(m) * .108 + [0, .13, -.012]; L.append(([s, (s * .5 + m * .5) * 1.0, m, (m + e) / 2 * [1.02, 1.01, 1.02], e], .011, .012))
        if style == 'pony':
            for i in range(9): a = i / 9 * 6.28; o = np.array([np.cos(a), 0, np.sin(a)]); L.append(([np.array([0, .165, -.122]), np.array([0, .15, -.165]) + o * .014, np.array([0, .07, -.18]) + o * .021, np.array([0, -.03, -.165]) + o * .013, np.array([.004, -.085, -.15])], .013, .005))
        else:
            for i in range(9): a = i / 9 * 6.28; L.append(([np.array([np.cos(a + t) * .027, .222 + .012 * np.sin(a * 2 + t * 3), -.098 + np.sin(a + t) * .027]) for t in np.linspace(0, 1.6, 5)], .017, .015))
        f = lambda p: su(scalp(p, .006, .04), locks(p, L, .006), .008); B = ((-.13, -.11, -.21), (.13, .28, .13))
    elif style == 'curly':
        C = []
        for i in range(120):
            y = 1 - (i + .5) / 120 * 1.25; a = i * 2.39996; s = np.sqrt(max(0, 1 - y * y)); q = np.array([np.sin(a) * s * .104, .135 + y * .109, -.018 + np.cos(a) * s * .114])
            if q[2] > .05 and q[1] < .172: continue
            if q[1] < .06: continue
            C.append((q + rng.normal(0, .003, 3), .0215 + rng.random() * .007))
        def f(p):
            d = scalp(p, .012, .05)
            for c, r in C: d = su(d, sph(p, c, r), .006)
            return d
        B = ((-.16, .01, -.17), (.16, .3, .15))
    elif style == 'mustache':
        def f(p):
            q = mir(p); d = cone(q, (.004, .0725, .114), (.026, .069, .109), .0085, .0105); d = su(d, cone(q, (.026, .069, .109), (.052, .066, .094), .0105, .0068), .006); d = su(d, cone(q, (.052, .066, .094), (.073, .077, .082), .0068, .0042), .004)
            return su(d, cone(q, (.073, .077, .082), (.071, .09, .083), .0042, .003), .003) - .0009 * np.sin(q[..., 0] * 900 + q[..., 1] * 700)
        B = ((-.09, .04, .06), (.09, .11, .135))
    elif style == 'beard':
        h = head_f(0)
        def f(p):
            q = mir(p); d = h(p) - .011 - .0022 * np.sin(q[..., 0] * 330 + 2 * np.sin(q[..., 1] * 70)) * sm(.09, .03, q[..., 1]); x, y, z = q[..., 0], q[..., 1], q[..., 2]
            up = lerp(.047, .1, sm(.035, .085, x)); d = smax(d, y - up, .012); d = smax(d, .012 - z, .015); m = ell(q, (0, .0575, .11), (.027, .0125, .04)); d = smax(d, -m, .006)
            return su(d, cone(q, (0, .012, .078), (0, -.02, .082), .03, .012), .03)
        B = ((-.12, -.05, -.02), (.12, .13, .14))
    return mesh(f, B[0], B[1], .0042)

# ── luvas da agente na primeira pessoa ──────────────────────────────────
def glove(kind):
    curl = (1.25, 1.35, .8) if kind == 'R' else (.75, 1.0, .7); f0 = hand_f(curl, 1.05, .0028)
    def f(p):
        d = f0(p); y = p[..., 1]; d = su(d, cone(p, (0, .02, 0), (0, .17, -.01), .034, .047), .02)
        cuff = np.maximum(cone(p, (0, .02, 0), (0, .17, -.01), .038, .051), np.abs(y - .045) - .014); d = su(d, cuff - .002, .004)
        kn = np.min([sph(p, ((-.0265 + k * .0177) * 1.05, -.078, -.0085), .0085) for k in range(4)], 0); d = su(d, kn, .005)
        return d - .0012 * np.sin(y * 160 + p[..., 0] * 60) * sm(.05, .1, y)
    return mesh(f, (-.075, -.17, -.075), (.09, .19, .11), .0032)

# ── animais: malha + cor + osso rígido por vértice ──────────────────────
C = lambda h: A(*[int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def quad(o):
    """quadrúpede paramétrico: devolve (sdf, ossos, cor). Ossos: 0 corpo, 1 cabeça, 2-5 patas (FE FD TE TD), 6 cauda"""
    L, H, r, lr = o['L'], o['H'], o['r'], o['lr']; zf, zb = L * .36, -L * .36; lx = r * .62; nk = A(0, H + r * .35, L * .46); hd = nk + A(*o['neck'])
    def f(p, part=None):
        q = mir(p); y, z = q[..., 1], q[..., 2]
        b = cone(q, (0, H, zb), (0, H + r * .02, zf), r * o.get('rb', .95), r); b = su(b, ell(q, (0, H - r * .12, 0), (r * .98, r * o.get('belly', 1.02), L * .42)), r * .4)
        b = su(b, ell(q, (lx * .7, H + r * .05, zb), (r * .62, r * .95, r * .9)), r * .3); b = su(b, ell(q, (lx * .7, H, zf), (r * .55, r * .95, r * .8)), r * .3)
        leg = None
        for zz, back in ((zf, 0), (zb, 1)):
            kn = (lx, H * .5, zz + (-.10 if back else .02) * H); ft = (lx, lr * .6, zz + (-.04 if back else .0) * H)
            c = cone(q, (lx, H - r * .3, zz), kn, lr * (2. if back else 1.7), lr * 1.05); c = su(c, cone(q, kn, ft, lr * 1.02, lr * .82), lr * .5); c = su(c, ell(q, (lx, lr * .7, zz + (-.04 if back else 0) * H + lr * .5), (lr * 1.15, lr * .8, lr * 1.6)), lr * .5); leg = c if leg is None else np.minimum(leg, c)
        n = cone(q, (0, H + r * .1, L * .36), tuple(hd - A(0, 0, .0)), r * .78, o['hr'] * .82)
        h = ell(q, tuple(hd + A(0, 0, o['hr'] * .2)), (o['hr'] * .86, o['hr'] * .9, o['hr'] * 1.1)); m = o['muz']; sn = hd + A(0, -o['hr'] * m[1], o['hr'] * m[0]); h = su(h, cone(q, tuple(hd + A(0, -o['hr'] * .15, o['hr'] * .5)), tuple(sn), o['hr'] * m[2], o['hr'] * m[3]), o['hr'] * .4)
        ea = o['ear']; e0 = hd + A(o['hr'] * .55, o['hr'] * .55, -o['hr'] * .1); e = econe(q, tuple(e0), tuple(e0 + A(*ea[:3]) * o['hr']), o['hr'] * ea[3], o['hr'] * ea[4], .5); h = su(h, e, o['hr'] * .12)
        if 'horn' in o: hn = hd + A(o['hr'] * .4, o['hr'] * .8, -o['hr'] * .05); h = su(h, cone(q, tuple(hn), tuple(hn + A(.55, .45, .15) * o['hr']), o['hr'] * .16, o['hr'] * .05), .004)
        ta = o['tail']; t0 = A(0, H + r * .55, -L * .36 - r * .8); t1 = t0 + A(*ta[:3]); t = cone(q, tuple(t0), tuple(t1), ta[3], ta[4])
        if 'tuft' in o: t = su(t, ell(q, tuple(t1), (.03, .07, .03)), .02)
        if o.get('wool'):
            w = np.sin(p[..., 0] * 75) * np.sin(y * 71 + 1) * np.sin(z * 73) ; b = b - .012 * w - .02; h2 = ell(q, tuple(hd + A(0, o['hr'] * .75, -o['hr'] * .1)), (o['hr'] * .7, o['hr'] * .45, o['hr'] * .6)) - .008 * w; h = np.minimum(h, h2)
        if 'udder' in o: b = su(b, ell(q, (0, H - r * 1.0, zb * .72), (.1, .08, .11)), .05)
        d = [su(b, n, r * .35), h, leg, t]
        if part is not None: return d
        x = su(su(d[0], leg, r * .3), h, o['hr'] * .3); return su(x, t, .02)
    def bones(P):
        D = np.stack(f(P, 1), -1); k = D.argmin(-1); y, z = P[:, 1], P[:, 2]; b = np.zeros(len(P), int)
        b[(k == 1) | ((z > hd[2] - o['hr'] * .9) & (y > H))] = 1; g = (k == 2) & (y < H - r * .45); b[g] = 2 + (P[g, 0] > 0) + 2 * (z[g] < 0); b[(k == 3) & (z < -L * .36 - r * .55)] = 6
        return b
    piv = [A(0, H, 0), nk, *[A(s * lx, H - r * .3, z) for z in (zf, zb) for s in (-1, 1)], A(0, H + r * .55, -L * .36 - r * .8)]
    return f, bones, piv, hd
def face(P, col, hd, hr, o):
    q = mir(P); m = o['muz']; e = hd + A(hr * .62, hr * .28, hr * .72); k = ln(q - e) < hr * .17; col[k] = C('#120d0a')
    k = ln(q - (e + A(hr * .06, hr * .07, hr * .1))) < hr * .055; col[k] = C('#ffffff')
    n = hd + A(0, -hr * m[1] + hr * m[3] * .45, hr * m[0] + hr * m[3] * .8); k = ln((P - n) * A(1, 1.2, 1)) < hr * m[3] * .62; col[k] = C(o.get('nose', '#1c1614'))
    return col
def noise3(P, s, seed=1): r = np.random.default_rng(seed); v = 0; a = 1
def blot(P, s, seed):
    r = np.random.default_rng(seed); v = np.zeros(len(P))
    for i in range(7): d = r.normal(size=3); d /= np.linalg.norm(d); v += np.sin(P @ d * s * (.7 + r.random() * .9) + r.random() * 6.28)
    return v / 2.2
ANI = {
 'dog': (dict(L=.62, H=.46, r=.115, rb=.85, lr=.026, hr=.085, neck=(0, .17, .1), muz=(1.55, .28, .55, .4), ear=(.35, -.75, 0, .32, .2), tail=(0, .16, -.14, .026, .012)), .0085, lambda P, h: np.where((blot(P, 9, 3) > .35)[:, None], C('#5a3620'), C('#c98a4b')) * 1.0),
 'dog2': (dict(L=.42, H=.27, r=.095, rb=.9, lr=.024, hr=.08, neck=(0, .13, .07), muz=(1.35, .22, .55, .42), ear=(.25, .75, -.1, .3, .1), tail=(0, .11, -.05, .022, .012), nose='#1c1614'), .0075, lambda P, h: np.where((blot(P, 11, 8) > .1)[:, None], C('#f4efe4'), C('#c4672c'))),
 'cat': (dict(L=.36, H=.24, r=.068, rb=.95, lr=.017, hr=.056, neck=(0, .09, .06), muz=(.95, .18, .5, .34), ear=(.12, .85, 0, .36, .05), tail=(0, .22, -.12, .016, .013), nose='#d88a86'), .0062, lambda P, h: np.where((np.sin(P[:, 2] * 95 + 2 * np.sin(P[:, 1] * 30)) > .45)[:, None], C('#8a5426'), C('#d99a52'))),
 'cow': (dict(L=1.65, H=.98, r=.33, rb=1., lr=.062, hr=.17, neck=(0, .3, .3), muz=(1.75, .5, .7, .62), ear=(1.0, .1, -.1, .24, .1), horn=1, tail=(0, -.62, -.1, .03, .018), tuft=1, udder=1, nose='#e8a9a0'), .02, lambda P, h: np.where((blot(P, 3.4, 5) > .12)[:, None], C('#2a211c'), C('#f3eee2'))),
 'sheep': (dict(L=.86, H=.58, r=.215, rb=1., lr=.033, hr=.098, neck=(0, .17, .16), muz=(1.45, .45, .62, .46), ear=(.95, -.1, -.1, .24, .1), tail=(0, -.14, -.05, .04, .03), wool=1, nose='#2a2420'), .0115, None),
}
def animal(k):
    o, h, cf = ANI[k]; f, bones, piv, hd = quad(o); L, H, r = o['L'], o['H'], o['r']
    P, N, T, ao = mesh(f, (-r * 1.5 - .06, -.02, -L * .75 - .22), (r * 1.5 + .06, H + r + o['neck'][1] + o['hr'] * 2.4, L * .75 + o['neck'][2] + o['hr'] * 2.6), h)
    b = bones(P)
    if k == 'sheep': col = np.where((((b == 0) | (P[:, 1] > hd[1] + o['hr'] * .4)))[:, None], C('#efe8d8'), C('#3a322c')) * (.93 + .07 * blot(P, 30, 2)[:, None])
    else: col = cf(P, hd).copy()
    col = col.astype(F)
    if k == 'cow': col[(P[:, 1] < H - r * .75) & (np.abs(P[:, 2] + L * .26) < .16) & (b == 0) & (np.abs(P[:, 0]) < .12)] = C('#eeb0a8'); hh = o['hr']; col[(P[:, 1] < .075)] = C('#3a302a'); q = mir(P); col[ln(q - (hd + A(hh * .78, hh * 1.15, 0))) < hh * .42] = C('#e6dcc0'); s = (b == 1) & (np.abs(P[:, 0]) < hh * .3); col[s & (P[:, 2] > hd[2])] = C('#f3eee2'); t = (b == 6) & (P[:, 1] < H - .25); col[t] = C('#2a211c')
    if k in ('dog2', 'cat'): col[(P[:, 1] < H * .3)] = C('#f4efe4'); col[(b == 1) & (P[:, 2] > hd[2] + o['hr'] * .7)] = C('#f4efe4')
    if k == 'dog': col[(b == 1) & (P[:, 2] > hd[2] + o['hr'] * .8)] = C('#4a2e1c')
    return P, N, T, ao, face(P, col, hd, o['hr'], o), b, piv
BIRD = {
 'gull': dict(s=1.45, body='#f6f6f4', wing='#aab2ba', tip='#22252a', head='#f8f8f6', bill='#f2b230', leg='#e8a070', neck=.0, bl=1.25, tail='#f4f4f2'),
 'pigeon': dict(s=.95, body='#8d95a5', wing='#a3abba', tip='#3a4050', head='#4d5a74', bill='#4a4444', leg='#d0605a', neck=.01, bl=1., tail='#4a5262'),
 'duck': dict(s=1.55, body='#b0a797', wing='#8a7a66', tip='#2a64a8', head='#1e6a46', bill='#e8b030', leg='#f08030', neck=.045, bl=1.3, tail='#2a2622'),
 'hen': dict(s=1.7, body='#b8602a', wing='#9a4a1e', tip='#4a2616', head='#c87434', bill='#e8b040', leg='#e8b040', neck=.05, bl=.9, tail='#3a2016'),
}
def bird(k):
    """ossos: 0 corpo, 1 cabeça, 2/3 asas (dobradas ao corpo giram para abrir), 4 patas"""
    o = BIRD[k]; s = o['s']; hd = A(0, .185 + o['neck'], .075)
    def parts(p):
        q = mir(p); b = ell(q, (0, .115, 0), (.052, .053, .1)); b = su(b, cone(q, (0, .125, .05), tuple(hd - A(0, .01, .005)), .036, .024), .03)
        tl = rbox(q, (0, .125 if k != 'hen' else .165, -.125 if k != 'hen' else -.105), (.028, .006, .055), .005, rotx(.12 if k != 'hen' else 1.0)); b = su(b, tl, .02)
        h = ell(q, tuple(hd), (.0265, .027, .031)); bl = o['bl']; h2 = cone(q, tuple(hd + A(0, -.004, .024)), tuple(hd + A(0, -.009, .024 + .026 * bl)), .0095, .0042 if k != 'duck' else .009); 
        if k == 'duck': h2 = econe(q * A(1, 1, 1), tuple(hd + A(0, -.006, .024)), tuple(hd + A(0, -.012, .06)), .0095, .0105, 1); h2 = np.maximum(h2, np.abs(p[..., 1] - hd[1] + .009) - .0065)
        h = su(h, h2, .004)
        if k == 'hen': h = np.minimum(h, np.minimum(rbox(q, tuple(hd + A(0, .034, .004)), (.003, .016, .024), .003) - .001, ell(q, tuple(hd + A(0, -.03, .026)), (.005, .013, .008))))
        w = ell(q, (.047, .125, -.022), (.013, .036, .085)); w = np.minimum(w, ell(q, (.042, .13, -.085), (.008, .018, .06)))
        lg = cone(q, (.02, .075, .0), (.021, .006, .004), .0055, .0045)
        for a in (-.5, 0, .5): lg = np.minimum(lg, cone(q, (.021, .005, .004), (.021 + np.sin(a) * .03, .003, .004 + np.cos(a) * .03), .004, .003))
        if k == 'duck': lg = np.minimum(lg, np.maximum(ell(q, (.022, .004, .02), (.018, .006, .02)), p[..., 1] - .007))
        return [b, h, w, lg]
    f = lambda p: np.minimum(su(su(parts(p)[0], parts(p)[1], .012), parts(p)[2], .003), parts(p)[3])
    P, N, T, ao = mesh(f, (-.085, -.008, -.2), (.085, .3, .19), .0042)
    D = np.stack(parts(P), -1); m = D.argmin(-1); b = np.array([0, 1, 2, 4])[m]; b[(m == 2) & (P[:, 0] > 0)] = 3
    q = mir(P); col = np.repeat(C(o['body'])[None], len(P), 0); col[m == 1] = C(o['head']); col[(m == 1) & (P[:, 2] > hd[2] + .0285)] = C(o['bill']); col[m == 2] = C(o['wing']); col[(m == 2) & (P[:, 2] < -.075)] = C(o['tip']); col[m == 3] = C(o['leg'])
    col[(m == 0) & (P[:, 2] < -.09)] = C(o['tail'])
    if k == 'hen': col[(m == 1) & ((P[:, 1] > hd[1] + .026) | ((P[:, 1] < hd[1] - .02) & (P[:, 2] > hd[2] + .015)))] = C('#d8261e')
    if k == 'duck': col[(m == 0) & (np.abs(P[:, 1] - hd[1] + .04) < .008) & (P[:, 2] > .02)] = C('#f4f4f0'); col[(m == 0) & (P[:, 2] > .035) & (P[:, 1] < hd[1] - .05)] = C('#6a3a24')
    if k == 'pigeon': col[(m == 0) & (P[:, 1] > .135) & (P[:, 2] > .03)] = C('#4f7a72'); col[(m == 2) & (np.abs(P[:, 2] + .05) < .008)] = C('#3a4050')
    e = hd + A(.0225, .006, .012); col[ln(q - e) < .0062] = C('#0c0a08')
    return P * s, N, T, ao, col.astype(F), b, [A(0, .115, 0) * s, A(0, .15, .05) * s, A(-.045, .14, .03) * s, A(.045, .14, .03) * s, A(0, .08, 0) * s]

# ── saída ───────────────────────────────────────────────────────────────
def save(out, name, parts, meta=None):
    P = np.concatenate([m[0] for m, *_ in parts]); N = np.concatenate([m[1] for m, *_ in parts]); ao = np.concatenate([m[3] for m, *_ in parts]); o = 0; T = []
    for m, *_ in parts: T.append(m[2] + o); o += len(m[0])
    d = dict(P=P, N=N, T=np.concatenate(T).astype(np.uint32), ao=ao)
    for k in d: d[k].astype(np.uint32 if k == 'T' else F).tofile(f'{out}/{name}.{k}')
    nv = len(P)
    if meta and 'skin' in meta:
        W = np.concatenate([w for _, w, _ in parts]); I = np.argsort(-W, 1)[:, :4]; V = np.take_along_axis(W, I, 1); V /= V.sum(1, keepdims=True); I.astype(np.uint8).tofile(f'{out}/{name}.I'); V.astype(F).tofile(f'{out}/{name}.W'); np.concatenate([np.full(len(m[0]), r, F) for m, _, r in parts]).tofile(f'{out}/{name}.R')
    if meta and 'col' in meta: meta['col'].astype(F).tofile(f'{out}/{name}.C'); meta['bone'].astype(np.uint8).tofile(f'{out}/{name}.B')
    json.dump(dict(n=nv, t=len(d['T']), skin=bool(meta and 'skin' in meta), col=bool(meta and 'col' in meta), piv=[list(map(float, p)) for p in meta['piv']] if meta and 'piv' in meta else None), open(f'{out}/{name}.json', 'w')); print(name, nv, len(d['T']), flush=True)
JOBS = {'man': lambda o: save(o, 'man', person(0), dict(skin=1)), 'woman': lambda o: save(o, 'woman', person(1), dict(skin=1))}
for s in ('short', 'bald', 'long', 'bun', 'pony', 'curly', 'mustache', 'beard'): JOBS['h_' + s] = lambda o, s=s: save(o, 'h_' + s, [(hair(s), None, 0)])
for s in 'RL': JOBS['glove' + s] = lambda o, s=s: save(o, 'glove' + s, [(glove(s), None, 0)])
for s in ANI:
    def j(o, s=s): r = animal(s); save(o, 'a_' + s, [(r[:4], None, 0)], dict(col=r[4], bone=r[5], piv=r[6]))
    JOBS['a_' + s] = j
for s in BIRD:
    def j(o, s=s): r = bird(s); save(o, 'a_' + s, [(r[:4], None, 0)], dict(col=r[4], bone=r[5], piv=r[6]))
    JOBS['a_' + s] = j
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); names = sys.argv[2:] or list(JOBS)
    if len(names) == 1: JOBS[names[0]](out)
    else:
        from concurrent.futures import ProcessPoolExecutor
        import subprocess
        with __import__('concurrent.futures').futures.ThreadPoolExecutor(6) as ex:
            for n, r in ex.map(lambda n: (n, subprocess.run([sys.executable, '-I', os.path.abspath(__file__), out, n], capture_output=True, text=True)), names): print(r.stdout.strip() or n + ' ERRO ' + r.stderr[-700:])
