/* Gradient: Further Maths, Proof & logic, Calculus II, Linear algebra II, Probability II.
   Generators may return `chk`, metadata the test harness uses to verify the answer independently. */

/* ---------- shared helpers for upper levels ---------- */
const cxt = (a, b, ad = 1, bd = 1) => { const re = a === 0 ? '' : ft(a, ad); if (b === 0) return re || '0'; const [bn, bq] = red(b, bd), m = Math.abs(bn) === 1 && bq === 1 ? '' : bq === 1 ? `${Math.abs(bn)}` : `\\frac{${Math.abs(bn)}}{${bq}}`; return re ? `${re} ${bn < 0 ? '-' : '+'} ${m}i` : `${bn < 0 ? '-' : ''}${m}i`; };
const cxs = (a, b, ad = 1, bd = 1) => `${fs(a, ad)} + (${fs(b, bd)})*i`;
A.cx = (vals, show, ans, ordered = false) => ({ t: 'cx', v: vals, show, ans, ordered });
A.dir = (v, show) => ({ t: 'dir', v, show: show || vt(v), ans: v.join(', ') });
A.ord = items => ({ t: 'order', items, show: '', ans: items.map((_, i) => i).join(',') });
A.rel = (v, show, ans, rtol = 5e-4) => ({ t: 'num', v, show, ans: ans ?? `${v}`, rtol });
const lin3 = (c, vs = ['x', 'y', 'z']) => { let s = ''; c.forEach((k, i) => { if (!k) return; const t = (Math.abs(k) === 1 ? '' : Math.abs(k)) + vs[i]; s += s ? (k < 0 ? ' - ' : ' + ') + t : (k < 0 ? '-' : '') + t; }); return s || '0'; };
const tpi = (n, d) => { [n, d] = red(n, d); if (!n) return '0'; const s = n < 0 ? '-' : '', a = Math.abs(n), t = (a === 1 ? '' : a) + '\\pi'; return s + (d === 1 ? t : `\\frac{${t}}{${d}}`); };
const spi = (n, d) => `${n}*pi/${d}`;
const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
/* exact rationals: [n, d] */
const Q = (n, d = 1) => red(n, d);
const qa = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const qs = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const qm = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const qd = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const qv = a => a[0] / a[1];
const qt = a => ft(a[0], a[1]), qstr = a => fs(a[0], a[1]);
const listQ = (qs_, ordered = true, show) => A.list(qs_.map(qv), show || qs_.map(qt).join(',\\ '), qs_.map(qstr).join(', '), ordered);
const UNI = [[[1, 1], [0, 1]], [[1, 0], [1, 1]], [[2, 1], [1, 1]], [[1, 1], [1, 2]], [[1, 2], [1, 3]], [[1, -1], [0, 1]], [[3, 2], [1, 1]]];
const inv2i = P_ => [[P_[1][1], -P_[0][1]], [-P_[1][0], P_[0][0]]]; // for det 1
const powM = (M_, n) => { let R_ = [[1, 0], [0, 1]]; for (let i = 0; i < n; i++) R_ = mul(R_, M_); return R_; };
function eigMat() { let l1, l2; do { l1 = rnd(-4, 5); l2 = rnd(-4, 5); } while (l1 === l2); const P_ = pick(UNI), D_ = [[l1, 0], [0, l2]]; return { l1, l2, M: mul(mul(P_, D_), inv2i(P_)), P: P_ }; }
function rankOf(M_) { const m = M_.map(r => r.slice()); let r = 0; const R_ = m.length, C = m[0].length; for (let c = 0; c < C && r < R_; c++) { let p = r; for (let i = r; i < R_; i++) if (Math.abs(m[i][c]) > Math.abs(m[p][c])) p = i; if (Math.abs(m[p][c]) < 1e-9) continue; [m[r], m[p]] = [m[p], m[r]]; for (let i = 0; i < R_; i++) if (i !== r) { const f = m[i][c] / m[r][c]; for (let j = c; j < C; j++) m[i][j] -= f * m[r][j]; } r++; } return r; }
const erfA = x => { const t = 1 / (1 + 0.5 * Math.abs(x)), y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : -y; };
const NCDF = z => 0.5 * (1 + erfA(z / Math.SQRT2));

/* ---------- Further Maths ---------- */
add({ id: 'fm-complex', n: 'Complex arithmetic', c: 'fm', pre: ['quad-formula', 'expand'],
  idea: X`Treat $i$ like a variable with $i^2=-1$. To divide, multiply top and bottom by the conjugate of the denominator: $\frac{z}{w}=\frac{z\bar w}{|w|^2}$. Type answers like 3 - 2i.`,
  why: [X`Why multiply by $\bar w$ to divide by $w$?`, [X`$w\bar w=|w|^2$ is real, so the denominator becomes a real number`, X`Because $\bar w=\frac1w$`, 'It rotates the answer into the right quadrant'], 0],
  gen() {
    const a = nz(-6, 6), b = nz(-6, 6), c = nz(-6, 6), d = nz(-6, 6), f = rnd(0, 2), z = `(${cxt(a, b)})`, w = `(${cxt(c, d)})`;
    if (f === 0) { const re = a * c - b * d, im = a * d + b * c; return { q: X`Calculate $${z}${w}$.`, a: A.cx([[re, im]], cxt(re, im), cxs(re, im)), steps: [X`Expand: $${a * c} ${sg(a * d)}i ${sg(b * c)}i ${sg(b * d)}i^2$.`, X`Use $i^2=-1$: $${cxt(re, im)}$.`] }; }
    if (f === 1) { const N = c * c + d * d, re = a * c + b * d, im = b * c - a * d; return { q: X`Calculate $\frac{${cxt(a, b)}}{${cxt(c, d)}}$.`, a: A.cx([[re / N, im / N]], cxt(re, im, N, N), cxs(re, im, N, N)), steps: [X`Multiply top and bottom by $${cxt(c, -d)}$; the denominator is $${c}^2+${pn(d)}^2=${N}$.`, X`Top: $${z}(${cxt(c, -d)})=${cxt(re, im)}$.`, X`So $${cxt(re, im, N, N)}$.`] }; }
    const re = a * a - b * b, im = 2 * a * b; return { q: X`Calculate $${z}^2$.`, a: A.cx([[re, im]], cxt(re, im), cxs(re, im)), steps: [X`$(a+bi)^2=a^2-b^2+2abi$.`, X`$=${a * a}-${b * b}+${2 * a * b}i=${cxt(re, im)}$.`] };
  } });

const ZFAM = () => { const k = rnd(1, 3), sx = pick([1, -1]), sy = pick([1, -1]), f = rnd(0, 3);
  if (f === 0) return { tex: cxt(sx * k, sy * k), re: sx * k, im: sy * k, rT: `${k === 1 ? '' : k}\\sqrt{2}`, rS: `${k}*sqrt(2)`, r: k * Math.SQRT2 };
  if (f === 1) return { tex: `${sx < 0 ? '-' : ''}${k === 1 ? '' : k}\\sqrt{3} ${sy < 0 ? '-' : '+'} ${k === 1 ? '' : k}i`, re: sx * k * Math.sqrt(3), im: sy * k, rT: `${2 * k}`, rS: `${2 * k}`, r: 2 * k };
  if (f === 2) return { tex: `${sx * k} ${sy < 0 ? '-' : '+'} ${k === 1 ? '' : k}\\sqrt{3}i`, re: sx * k, im: sy * k * Math.sqrt(3), rT: `${2 * k}`, rS: `${2 * k}`, r: 2 * k };
  const ax_ = Math.random() < .5; return { tex: ax_ ? `${sx * k}` : `${sx * k === 1 ? '' : sx * k === -1 ? '-' : sx * k}i`, re: ax_ ? sx * k : 0, im: ax_ ? 0 : sx * k, rT: `${k}`, rS: `${k}`, r: k }; };
const argQ = (re, im) => { const t = Math.round(Math.atan2(im, re) / Math.PI * 12); return red(t, 12); };
add({ id: 'fm-modarg', n: 'Modulus and argument', c: 'fm', pre: ['fm-complex', 'trig-exact', 'radians'],
  idea: X`$|z|=\sqrt{a^2+b^2}$ and $\arg z$ is the angle from the positive real axis, taken in $(-\pi,\pi]$. Sketch the point first so you pick the right quadrant. Enter |z|, arg z.`,
  why: [X`Why can't you always use $\arg z=\tan^{-1}\frac ba$?`, [X`$\tan^{-1}$ only returns angles in $(-\frac\pi2,\frac\pi2)$, so points with $a<0$ need $\pm\pi$ added`, 'Because tan cannot take complex inputs', X`It works, but only in degrees`], 0],
  gen() { const z = ZFAM(), [n, d] = argQ(z.re, z.im);
    return { q: X`Find the modulus and argument of $z=${z.tex}$.`, a: A.list([z.r, n * Math.PI / d], X`|z|=${z.rT},\ \arg z=${tpi(n, d)}`, `${z.rS}, ${spi(n, d)}`), steps: [X`$|z|=${z.rT}$.`, X`The point is in quadrant ${z.re >= 0 ? (z.im >= 0 ? 1 : 4) : (z.im >= 0 ? 2 : 3)} (or on an axis), so $\arg z=${tpi(n, d)}$.`] }; } });

const scx = (R, v) => { const s = v < 0 ? '-' : ''; const a = Math.abs(v); if (a < 1e-9) return ['0', '0']; if (Math.abs(a - 1) < 1e-9) return [`${s}${R}`, `${s}${R}`]; if (Math.abs(a - .5) < 1e-9) return [`${s}${ft(R, 2)}`, `${s}(${fs(R, 2)})`]; return [`${s}${R / 2 === 1 ? '' : ft(R, 2)}\\sqrt{3}`, `${s}(${fs(R, 2)})*sqrt(3)`]; };
add({ id: 'fm-demoivre', n: "De Moivre's theorem", c: 'fm', pre: ['fm-modarg', 'powers'],
  idea: X`$(r(\cos\theta+i\sin\theta))^n=r^n(\cos n\theta+i\sin n\theta)$. Convert to modulus–argument form, raise the modulus to the $n$, multiply the argument by $n$.`,
  why: ['Why does the argument get multiplied by n?', ['Multiplying complex numbers adds their arguments, and a power is repeated multiplication', 'Because the modulus is raised to the n', 'It is only an approximation'], 0],
  gen() { const n = rnd(3, 8);
    if (Math.random() < .5) { const [a0, b0] = pick([[1, 1], [1, -1], [-1, 1]]); let re = 1, im = 0; for (let i = 0; i < n; i++) [re, im] = [re * a0 - im * b0, re * b0 + im * a0];
      const [an, ad] = argQ(a0, b0);
      return { q: X`Use de Moivre's theorem to write $(${cxt(a0, b0)})^{${n}}$ in the form $a+bi$.`, a: A.cx([[re, im]], cxt(re, im), cxs(re, im)), steps: [X`$${cxt(a0, b0)}=\sqrt2\left(\cos(${tpi(an, ad)})+i\sin(${tpi(an, ad)})\right)$.`, X`Raise: $(\sqrt2)^{${n}}\left(\cos(${tpi(n * an, ad)})+i\sin(${tpi(n * an, ad)})\right)$.`, X`$=${cxt(re, im)}$.`] }; }
    const which = Math.random() < .5, th = which ? 1 : 2, R = 2 ** n, c = Math.cos(n * th * Math.PI / 6), s = Math.sin(n * th * Math.PI / 6), [rt, rs] = scx(R, c), [it, is] = scx(R, s), zt = which ? X`\sqrt3+i` : X`1+\sqrt3 i`;
    const show = (rt === '0' ? '' : rt) + (it === '0' ? (rt === '0' ? '0' : '') : (rt === '0' ? '' : (it.startsWith('-') ? ' - ' : ' + ')) + (rt === '0' ? it : it.replace(/^-/, '')) + 'i');
    return { q: X`Use de Moivre's theorem to write $(${zt})^{${n}}$ in the form $a+bi$.`, a: A.cx([[R * c, R * s]], show, `${rs} + (${is})*i`), steps: [X`$${zt}=2\left(\cos${tpi(th, 6)}+i\sin${tpi(th, 6)}\right)$.`, X`Raise: $2^{${n}}\left(\cos${tpi(n * th, 6)}+i\sin${tpi(n * th, 6)}\right)$.`, X`$=${show}$.`] }; } });

add({ id: 'fm-roots', n: 'Roots of complex numbers', c: 'fm', pre: ['fm-demoivre'],
  idea: X`The $n$ solutions of $z^n=Re^{i\varphi}$ all have modulus $R^{1/n}$ and arguments $\frac{\varphi+2\pi k}{n}$ for $k=0,\dots,n-1$: equally spaced round a circle. Reduce each argument into $(-\pi,\pi]$.`,
  why: ['Why are there exactly n distinct roots?', [X`Adding $2\pi$ to the argument gives the same number, and dividing by n spreads those copies into n distinct angles before they repeat`, 'Because a polynomial of degree n has n real roots', 'There are infinitely many, but we only list n'], 0],
  gen() { const n = pick([3, 4]), r = rnd(1, 2), R = r ** n, [pn_, pd] = pick([[0, 1], [1, 2], [1, 1], [-1, 2]]), wt = { '0,1': `${R}`, '1,2': `${R === 1 ? '' : R}i`, '1,1': `-${R}`, '-1,2': `-${R === 1 ? '' : R}i` }[`${pn_},${pd}`];
    const args = Array.from({ length: n }, (_, k) => { let [a, b] = red(pn_ + 2 * k * pd, n * pd); if (a / b > 1) a -= 2 * b; return red(a, b); });
    return { q: X`Solve $z^{${n}}=${wt}$. Every root has modulus ${r}; enter the arguments of all ${n} roots, in $(-\pi,\pi]$.`, a: A.list(args.map(([a, b]) => a * Math.PI / b), args.map(([a, b]) => tpi(a, b)).join(',\\ '), args.map(([a, b]) => spi(a, b)).join(', '), false),
      steps: [X`$${wt}=${R}e^{i${tpi(pn_, pd)}}$, so the modulus is $\sqrt[${n}]{${R}}=${r}$.`, X`Arguments: $\frac{${tpi(pn_, pd)}+2\pi k}{${n}}$ for $k=0,\dots,${n - 1}$.`, X`Reduced into $(-\pi,\pi]$: $${args.map(([a, b]) => tpi(a, b)).join(',\\ ')}$.`] }; } });

add({ id: 'fm-cquad', n: 'Quadratics with complex roots', c: 'fm', pre: ['fm-complex', 'quad-formula'],
  idea: X`When $b^2-4ac<0$, the roots are complex conjugates: $x=\frac{-b\pm i\sqrt{4ac-b^2}}{2a}$. Enter both roots separated by a comma.`,
  why: ['Why do the complex roots of a real quadratic come as a conjugate pair?', ['Conjugating the equation leaves the real coefficients unchanged, so the conjugate of a root is also a root', 'Because the discriminant is negative', 'They do not always'], 0],
  gen() { const p = rnd(-5, 5), q = rnd(1, 6), cs = [1, -2 * p, p * p + q * q];
    return { q: X`Solve $${P(cs)}=0$.`, a: A.cx([[p, q], [p, -q]], X`x=${cxt(p, q)},\ ${cxt(p, -q)}`, `${cxs(p, q)}, ${cxs(p, -q)}`), steps: [X`Discriminant: $${4 * p * p}-${4 * (p * p + q * q)}=${-4 * q * q}$.`, X`$x=\frac{${2 * p}\pm\sqrt{${-4 * q * q}}}{2}=\frac{${2 * p}\pm ${2 * q}i}{2}$.`, X`$x=${cxt(p, q)}$ or $${cxt(p, -q)}$.`] }; } });

add({ id: 'fm-sums', n: 'Sums of series', c: 'fm', pre: ['arith-seq', 'geo-series'],
  idea: X`$\sum_{r=1}^n r=\frac{n(n+1)}2$, $\sum r^2=\frac{n(n+1)(2n+1)}6$, $\sum r^3=\frac{n^2(n+1)^2}4$. Split sums by linearity. For $\sum\frac1{r(r+1)}$, write $\frac1r-\frac1{r+1}$ and cancel (method of differences).`,
  why: [X`Why does $\sum_{r=1}^n\left(\frac1r-\frac1{r+1}\right)$ collapse?`, ['Each negative term cancels the positive part of the next term, leaving only the first and last', 'Because the terms get very small', 'Because of the formula for the sum of r'], 0],
  gen() { const n = rnd(10, 30), f = rnd(0, 2);
    if (f === 0) { const a = rnd(1, 3), b = rnd(-5, 5), c = rnd(-6, 6), v = a * n * (n + 1) * (2 * n + 1) / 6 + b * n * (n + 1) / 2 + c * n;
      return { chk: { k: 'sum', term: Ps([a, b, c], 'r'), v: 'r', from: 1, to: n }, q: X`Evaluate $\displaystyle\sum_{r=1}^{${n}}\left(${P([a, b, c], 'r')}\right)$.`, a: A.num(v), steps: [X`Split: $${a}\sum r^2 ${sg(b)}\sum r ${sg(c)}\sum 1$.`, X`$=${a}\cdot${n * (n + 1) * (2 * n + 1) / 6} ${sg(b)}\cdot${n * (n + 1) / 2} ${sg(c)}\cdot${n}=${v}$.`] }; }
    if (f === 1) return { chk: { k: 'sum', term: '1/(r*(r+1))', v: 'r', from: 1, to: n }, q: X`Evaluate $\displaystyle\sum_{r=1}^{${n}}\frac{1}{r(r+1)}$.`, a: A.fr(n, n + 1), steps: [X`$\frac1{r(r+1)}=\frac1r-\frac1{r+1}$.`, X`Everything cancels except $1-\frac1{${n + 1}}=${ft(n, n + 1)}$.`] };
    const v = (n * (n + 1) / 2) ** 2; return { chk: { k: 'sum', term: 'r^3', v: 'r', from: 1, to: n }, q: X`Evaluate $\displaystyle\sum_{r=1}^{${n}}r^3$.`, a: A.num(v), steps: [X`$\sum r^3=\left(\frac{n(n+1)}2\right)^2$.`, X`$=${n * (n + 1) / 2}^2=${v}$.`] }; } });

function binQ(mn, md, k) { let num = 1, den = 1; for (let j = 0; j < k; j++) { num *= (mn - j * md); den *= md; } return red(num, den * fact(k)); }
add({ id: 'fm-maclaurin', n: 'Maclaurin series', c: 'fm', pre: ['chain', 'geo-series'],
  idea: X`$f(x)=\sum\frac{f^{(k)}(0)}{k!}x^k$. Know $e^x=\sum\frac{x^k}{k!}$, $\sin x=x-\frac{x^3}{3!}+\dots$, $\cos x=1-\frac{x^2}{2!}+\dots$, $\ln(1+x)=x-\frac{x^2}2+\dots$, $(1+x)^m=\sum\binom mk x^k$. Substitute $ax$ for $x$ when needed.`,
  why: [X`Why is the coefficient of $x^k$ equal to $\frac{f^{(k)}(0)}{k!}$?`, [X`Differentiating $\sum c_jx^j$ k times and setting $x=0$ leaves only $k!\,c_k$`, 'Because factorials grow quickly', 'It is the definition of the derivative'], 0],
  gen() { const f = rnd(0, 4), k = rnd(2, 5); let a = nz(-3, 3);
    if (f === 0) return { chk: { k: 'taylor', f: `e^(${a}*x)`, n: k }, q: X`Find the coefficient of $x^{${k}}$ in the Maclaurin series of $e^{${ax(a)}}$.`, a: A.fr(a ** k, fact(k)), steps: [X`$e^{u}=\sum\frac{u^k}{k!}$ with $u=${ax(a)}$.`, X`Coefficient: $\frac{${pn(a)}^{${k}}}{${k}!}=${ft(a ** k, fact(k))}$.`] };
    if (f === 1) { const kk = pick([3, 5]); return { chk: { k: 'taylor', f: `sin(${a}*x)`, n: kk }, q: X`Find the coefficient of $x^{${kk}}$ in the Maclaurin series of $\sin(${ax(a)})$.`, a: A.fr((-1) ** ((kk - 1) / 2) * a ** kk, fact(kk)), steps: [X`$\sin u=u-\frac{u^3}{3!}+\frac{u^5}{5!}-\dots$ with $u=${ax(a)}$.`, X`Coefficient: $${ft((-1) ** ((kk - 1) / 2) * a ** kk, fact(kk))}$.`] }; }
    if (f === 2) { const kk = pick([2, 4]); return { chk: { k: 'taylor', f: `cos(${a}*x)`, n: kk }, q: X`Find the coefficient of $x^{${kk}}$ in the Maclaurin series of $\cos(${ax(a)})$.`, a: A.fr((-1) ** (kk / 2) * a ** kk, fact(kk)), steps: [X`$\cos u=1-\frac{u^2}{2!}+\frac{u^4}{4!}-\dots$ with $u=${ax(a)}$.`, X`Coefficient: $${ft((-1) ** (kk / 2) * a ** kk, fact(kk))}$.`] }; }
    if (f === 3) return { chk: { k: 'taylor', f: `log(1+${a}*x)`, n: k }, q: X`Find the coefficient of $x^{${k}}$ in the Maclaurin series of $\ln(1${a < 0 ? '' : '+'}${ax(a)})$.`, a: A.fr((-1) ** (k + 1) * a ** k, k), steps: [X`$\ln(1+u)=u-\frac{u^2}2+\frac{u^3}3-\dots$, so the $u^k$ coefficient is $\frac{(-1)^{k+1}}k$.`, X`With $u=${ax(a)}$: $${ft((-1) ** (k + 1) * a ** k, k)}$.`] };
    const [mn, md] = pick([[-1, 1], [-2, 1], [1, 2], [-1, 2], [3, 1]]), [cn, cd] = binQ(mn, md, k);
    return { chk: { k: 'taylor', f: `(1+x)^(${mn}/${md})`, n: k }, q: X`Find the coefficient of $x^{${k}}$ in the expansion of $(1+x)^{${ft(mn, md)}}$.`, a: A.fr(cn, cd), steps: [X`$\binom{m}{${k}}=\frac{m(m-1)\cdots(m-${k - 1})}{${k}!}$ with $m=${ft(mn, md)}$.`, X`$=${ft(cn, cd)}$.`] }; } });

add({ id: 'fm-hyper', n: 'Hyperbolic functions', c: 'fm', pre: ['exp-eq', 'quad-formula'],
  idea: X`$\cosh x=\frac{e^x+e^{-x}}2$, $\sinh x=\frac{e^x-e^{-x}}2$, $\cosh^2x-\sinh^2x=1$. Inverses: $\operatorname{arcosh}k=\ln\left(k+\sqrt{k^2-1}\right)$, $\operatorname{arsinh}k=\ln\left(k+\sqrt{k^2+1}\right)$.`,
  why: [X`Why does solving $\cosh x=k$ lead to a quadratic?`, [X`Multiplying $\frac{e^x+e^{-x}}2=k$ by $2e^x$ gives $(e^x)^2-2ke^x+1=0$, a quadratic in $e^x$`, 'Because cosh is a polynomial', X`Because $\cosh^2x-\sinh^2x=1$`], 0],
  gen() { const f = rnd(0, 3), k = rnd(2, 9);
    if (f === 0) { const v = Math.log(k + Math.sqrt(k * k - 1)); return { q: X`Solve $\cosh x=${k}$ for $x>0$, to 3 decimal places.`, a: A.dp(v), steps: [X`$e^{2x}-${2 * k}e^x+1=0\Rightarrow e^x=${k}\pm\sqrt{${k * k - 1}}$.`, X`For $x>0$ take $+$: $x=\ln\left(${k}+\sqrt{${k * k - 1}}\right)\approx${v.toFixed(3)}$.`] }; }
    if (f === 1) { const v = Math.log(k + Math.sqrt(k * k + 1)); return { q: X`Solve $\sinh x=${k}$, to 3 decimal places.`, a: A.dp(v), steps: [X`$e^{2x}-${2 * k}e^x-1=0\Rightarrow e^x=${k}+\sqrt{${k * k + 1}}$ (the other root is negative).`, X`$x\approx${v.toFixed(3)}$.`] }; }
    if (f === 2) return { q: X`Find the exact value of $\tanh(\ln ${k})$.`, a: A.fr(k * k - 1, k * k + 1), steps: [X`$\tanh x=\frac{e^{2x}-1}{e^{2x}+1}$ and $e^{2\ln${k}}=${k * k}$.`, X`$\frac{${k * k - 1}}{${k * k + 1}}$.`] };
    const [p, q, h] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
    return { q: X`Given $\sinh x=\frac{${p}}{${q}}$, find $\cosh x$.`, a: A.fr(h, q), steps: [X`$\cosh^2x=1+\sinh^2x=1+\frac{${p * p}}{${q * q}}=\frac{${h * h}}{${q * q}}$.`, X`$\cosh x>0$, so $\cosh x=\frac{${h}}{${q}}$.`] }; } });

add({ id: 'fm-partial', n: 'Partial fractions', c: 'fm', pre: ['factorise', 'sim-eq'],
  idea: X`$\frac{px+q}{(x-a)(x-b)}=\frac{A}{x-a}+\frac{B}{x-b}$. Multiply through, then substitute $x=a$ and $x=b$ (the cover-up method). Enter A, B.`,
  why: ['Why does substituting x = a find A immediately?', ['After multiplying through, the B term carries a factor (x − a), which vanishes at x = a', 'Because A is always the larger coefficient', 'It is a coincidence for linear factors'], 0],
  gen() { let a, b; do { a = nz(-6, 6); b = nz(-6, 6); } while (a === b); const A_ = nz(-6, 6), B = nz(-6, 6), pc = A_ + B, qc = -(A_ * b + B * a);
    return { q: X`Write $\frac{${P([pc, qc])}}{(x ${sg(-a)})(x ${sg(-b)})}$ as $\frac{A}{x ${sg(-a)}}+\frac{B}{x ${sg(-b)}}$. Enter $A, B$.`, a: A.list([A_, B], X`A=${A_},\ B=${B}`, `${A_}, ${B}`),
      steps: [X`$${P([pc, qc])}=A(x ${sg(-b)})+B(x ${sg(-a)})$.`, X`$x=${a}$: $${pc * a + qc}=${a - b}A\Rightarrow A=${A_}$.`, X`$x=${b}$: $${pc * b + qc}=${b - a}B\Rightarrow B=${B}$.`] }; } });

add({ id: 'fm-vol', n: 'Volumes of revolution', c: 'fm', pre: ['integ-def', 'area'],
  idea: X`Rotating $y=f(x)$ about the $x$-axis between $a$ and $b$ sweeps discs of radius $y$: $V=\pi\int_a^b y^2\,dx$. Type pi for $\pi$.`,
  why: [X`Why is the integrand $\pi y^2$?`, [X`Each thin slice is a disc of radius y, with area $\pi y^2$`, X`Because $y^2$ is always positive`, 'It is the surface area of the solid'], 0],
  gen() { const c = rnd(1, 3), a = rnd(1, 3), half = Math.random() < .25, n = half ? 0 : rnd(1, 3); let N, D, yt;
    if (half) { [N, D] = red(c * c * a * a, 2); yt = X`${ck(c)}\sqrt{x}`; } else { [N, D] = red(c * c * a ** (2 * n + 1), 2 * n + 1); yt = X`${ck(c)}x${n === 1 ? '' : `^{${n}}`}`; }
    return { chk: { k: 'quad', f: half ? `pi*${c * c}*x` : `pi*${c * c}*x^${2 * n}`, a: 0, b: a }, q: X`The region under $y=${yt}$ from $x=0$ to $x=${a}$ is rotated about the $x$-axis. Find the volume exactly.`, a: A.num(N * Math.PI / D, tpi(N, D), spi(N, D)),
      steps: [X`$V=\pi\int_0^{${a}}\left(${yt}\right)^2dx=\pi\int_0^{${a}}${half ? ck(c * c) + 'x' : ck(c * c) + `x^{${2 * n}}`}\,dx$.`, X`$=${tpi(N, D)}$.`] }; } });

const NORMS = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [0, 3, 4, 5], [2, 1, 2, 3]];
add({ id: 'fm-planes', n: 'Distance from a point to a plane', c: 'fm', pre: ['dot', 'vec-mag'],
  idea: X`For the plane $ax+by+cz=d$ with normal $\mathbf n=(a,b,c)$, the distance from $(x_0,y_0,z_0)$ is $\frac{|ax_0+by_0+cz_0-d|}{\sqrt{a^2+b^2+c^2}}$.`,
  why: ['Why divide by the length of the normal?', ['The numerator is the component along n scaled by |n|, so dividing by |n| gives a true length', 'To make the answer smaller', 'Because the plane passes through the origin'], 0],
  gen() { const [x, y, z, h] = pick(NORMS), n = shuffle([x, y, z]).map(v => v * pick([1, -1])), p = rv(3), d = rnd(-12, 12), num = Math.abs(dot(n, p) - d);
    return { q: X`Find the distance from $(${p.join(',')})$ to the plane $${lin3(n)}=${d}$.`, a: A.fr(num, h), steps: [X`$|${n.map((c, i) => pn(c) + '\\cdot' + pn(p[i])).join('+')}-${pn(d)}|=${num}$.`, X`$|\mathbf n|=\sqrt{${n.map(c => c * c).join('+')}}=${h}$.`, X`Distance $=${ft(num, h)}$.`] }; } });

add({ id: 'fm-lines', n: 'Lines meeting planes', c: 'fm', pre: ['fm-planes', 'vec-add'],
  idea: X`Substitute the line $\mathbf r=\mathbf a+t\mathbf d$ into the plane equation $\mathbf n\cdot\mathbf r=k$, solve the linear equation for $t$, then substitute back for the point. Enter x, y, z.`,
  why: [X`What does $\mathbf n\cdot\mathbf d=0$ mean for the line and plane?`, ['The line is parallel to the plane: it never meets it, or lies inside it', 'They meet at right angles', 'The line passes through the origin'], 0],
  gen() { let n, d; do { n = rv(3).map(v => Math.max(-3, Math.min(3, v))); d = rv(3).map(v => Math.max(-3, Math.min(3, v))); } while (!dot(n, d) || n.every(v => !v)); const a = rv(3), t = nz(-3, 3), Pt = a.map((v, i) => v + t * d[i]), k = dot(n, Pt);
    return { q: X`Find where the line $\mathbf r=${vt(a)}+t${vt(d)}$ meets the plane $${lin3(n)}=${k}$.`, a: A.list(Pt, vt(Pt)),
      steps: [X`Substitute: $${dot(n, a)}+${pn(dot(n, d))}t=${k}$, so $t=${t}$.`, X`Point: $${vt(Pt)}$.`] }; } });

add({ id: 'fm-cross', n: 'Cross product', c: 'fm', pre: ['vec-add', 'det2'],
  idea: X`$\mathbf u\times\mathbf v=(u_2v_3-u_3v_2,\ u_3v_1-u_1v_3,\ u_1v_2-u_2v_1)$. It is perpendicular to both, with length $|\mathbf u||\mathbf v|\sin\theta$, and $\mathbf v\times\mathbf u=-\mathbf u\times\mathbf v$.`,
  why: [X`What does $|\mathbf u\times\mathbf v|$ measure?`, ['The area of the parallelogram spanned by u and v', 'The angle between them', 'The volume of a cube'], 0],
  gen() { const u = rv(3).map(v => Math.max(-4, Math.min(4, v))), v = rv(3).map(v => Math.max(-4, Math.min(4, v))), r = cross(u, v);
    return { q: X`Find $${vt(u)}\times${vt(v)}$.`, a: A.list(r, vt(r)), steps: [X`$x$: $${pn(u[1])}\cdot${pn(v[2])}-${pn(u[2])}\cdot${pn(v[1])}=${r[0]}$.`, X`$y$: $${pn(u[2])}\cdot${pn(v[0])}-${pn(u[0])}\cdot${pn(v[2])}=${r[1]}$.`, X`$z$: $${pn(u[0])}\cdot${pn(v[1])}-${pn(u[1])}\cdot${pn(v[0])}=${r[2]}$.`] }; } });

/* ---------- Proof & logic ---------- */
const QUANT = [
  [X`\forall x\in\mathbb R,\ x^2\ge0`, X`\exists x\in\mathbb R,\ x^2<0`, X`\exists x\in\mathbb R,\ x^2\le0`, X`\forall x\in\mathbb R,\ x^2<0`, X`\exists x\in\mathbb R,\ x^2\ge0`],
  [X`\exists n\in\mathbb N,\ n>100`, X`\forall n\in\mathbb N,\ n\le100`, X`\forall n\in\mathbb N,\ n<100`, X`\exists n\in\mathbb N,\ n\le100`, X`\forall n\in\mathbb N,\ n>100`],
  [X`\forall\varepsilon>0\ \exists N\ \forall n\ge N,\ |a_n-L|<\varepsilon`, X`\exists\varepsilon>0\ \forall N\ \exists n\ge N,\ |a_n-L|\ge\varepsilon`, X`\exists\varepsilon>0\ \exists N\ \forall n\ge N,\ |a_n-L|\ge\varepsilon`, X`\forall\varepsilon>0\ \exists N\ \forall n\ge N,\ |a_n-L|\ge\varepsilon`, X`\exists\varepsilon>0\ \forall N\ \exists n\ge N,\ |a_n-L|>\varepsilon`],
  [X`\forall x\ \exists y,\ x+y=0`, X`\exists x\ \forall y,\ x+y\ne0`, X`\forall x\ \forall y,\ x+y\ne0`, X`\exists x\ \exists y,\ x+y\ne0`, X`\forall y\ \exists x,\ x+y\ne0`],
  [X`\forall x\ (P(x)\to Q(x))`, X`\exists x\ (P(x)\land\lnot Q(x))`, X`\exists x\ (\lnot P(x)\to\lnot Q(x))`, X`\forall x\ (P(x)\land\lnot Q(x))`, X`\exists x\ (\lnot P(x)\land Q(x))`],
  [X`\exists x\ \forall y,\ y\le x`, X`\forall x\ \exists y,\ y>x`, X`\forall x\ \exists y,\ y\ge x`, X`\exists x\ \exists y,\ y>x`, X`\forall x\ \forall y,\ y>x`]
];
add({ id: 'pf-quant', n: 'Negating quantifiers', c: 'proof', pre: ['logic'],
  idea: X`$\lnot\forall x\,P(x)\equiv\exists x\,\lnot P(x)$ and $\lnot\exists x\,P(x)\equiv\forall x\,\lnot P(x)$. Push the negation inwards: flip every quantifier and negate the final statement ($<$ becomes $\ge$, $\to$ becomes $\land\lnot$).`,
  why: [X`Why is the negation of "every x has property P" an "exists" statement?`, ['To show a "for all" claim fails, one counterexample is enough', 'Because negation always swaps the order of quantifiers', 'It is not; it is "no x has P"'], 0],
  gen() { const [s, ...o] = pick(QUANT), ord = shuffle([0, 1, 2, 3]);
    return { q: X`Which is the negation of $${s}$?`, a: A.mc(ord.map(i => `$${o[i]}$`), ord.indexOf(0)), steps: [X`Flip each quantifier ($\forall\leftrightarrow\exists$) and negate the innermost statement.`, X`Negation: $${o[0]}$.`] }; },
  proofs: [{ s: X`Write the negation of "$f$ is continuous at $a$": $\forall\varepsilon>0\ \exists\delta>0\ \forall x,\ |x-a|<\delta\Rightarrow|f(x)-f(a)|<\varepsilon$. Then prove that $f(x)=\begin{cases}1&x\ge0\\0&x<0\end{cases}$ is not continuous at 0.`,
    m: X`Negation: $\exists\varepsilon>0\ \forall\delta>0\ \exists x$ with $|x-a|<\delta$ and $|f(x)-f(a)|\ge\varepsilon$. Take $a=0$, $\varepsilon=\frac12$. Given any $\delta>0$, let $x=-\frac\delta2$. Then $|x-0|<\delta$ and $|f(x)-f(0)|=|0-1|=1\ge\frac12$. So the negation holds and $f$ is not continuous at 0.`,
    r: ['Correct negation with quantifiers flipped and the implication negated', 'A specific ε is chosen (e.g. 1/2)', 'For an arbitrary δ, an explicit x within δ of 0 is given', 'Shows |f(x) − f(0)| ≥ ε for that x'] }] });

const IMPL = [['n² is even', 'n is even'], ['f is differentiable at a', 'f is continuous at a'], ['x > 2', 'x² > 4'], ['a matrix is invertible', 'its determinant is non-zero'], ['a sequence converges', 'it is bounded'], ['p is a prime greater than 2', 'p is odd']];
add({ id: 'pf-contrapos', n: 'Converse and contrapositive', c: 'proof', pre: ['logic'],
  idea: X`For "if $P$ then $Q$": the contrapositive "if not $Q$ then not $P$" is equivalent; the converse "if $Q$ then $P$" is a different claim. Proving the contrapositive is often easier.`,
  why: [X`Why is $P\to Q$ equivalent to $\lnot Q\to\lnot P$?`, [X`Both are false in exactly one case: P true and Q false`, 'Because negating twice cancels', 'They are not equivalent'], 0],
  gen() { const [p, q] = pick(IMPL), cv = Math.random() < .5, opts = [`If ${q}, then ${p}.`, `If not (${q}), then not (${p}).`, `If not (${p}), then not (${q}).`, `${p[0].toUpperCase() + p.slice(1)} and not (${q}).`], ord = shuffle([0, 1, 2, 3]), want = cv ? 0 : 1;
    return { q: `Statement: "If ${p}, then ${q}." Which option is ${cv ? 'its converse' : 'logically equivalent to it (its contrapositive)'}?`, a: A.mc(ord.map(i => opts[i]), ord.indexOf(want)), steps: [cv ? 'The converse swaps hypothesis and conclusion.' : 'The contrapositive negates both parts and swaps them; it is equivalent.', `Answer: ${opts[want]}`] }; },
  proofs: [{ s: X`Prove that for every integer $n$, if $n^2$ is even then $n$ is even.`, m: X`We prove the contrapositive: if $n$ is odd then $n^2$ is odd. Suppose $n=2k+1$ for an integer $k$. Then $n^2=4k^2+4k+1=2(2k^2+2k)+1$, which is odd since $2k^2+2k$ is an integer. Hence if $n^2$ is even, $n$ is even.`, r: ['States that the contrapositive will be proved (or argues by contradiction)', 'Writes an odd n as 2k + 1 with k an integer', 'Expands n² and writes it as 2(integer) + 1', 'Concludes the original statement'] }] });

const DIRECT = [
  ['The sum of two odd integers is even.', ['Let $a$ and $b$ be odd integers.', 'Then $a=2m+1$ and $b=2n+1$ for some integers $m,n$.', 'So $a+b=2m+2n+2=2(m+n+1)$.', 'Since $m+n+1$ is an integer, $a+b$ is even.']],
  ['If $n$ is odd, then $n^2$ is odd.', ['Suppose $n$ is odd.', 'Then $n=2k+1$ for some integer $k$.', 'So $n^2=4k^2+4k+1=2(2k^2+2k)+1$.', 'Since $2k^2+2k$ is an integer, $n^2$ is odd.']],
  ['If $a\\mid b$ and $b\\mid c$, then $a\\mid c$.', ['Suppose $a\\mid b$ and $b\\mid c$.', 'Then $b=am$ and $c=bn$ for some integers $m,n$.', 'So $c=(am)n=a(mn)$.', 'Since $mn$ is an integer, $a\\mid c$.']],
  ['The product of two rational numbers is rational.', ['Let $x$ and $y$ be rational.', 'Then $x=\\frac pq$, $y=\\frac rs$ with integers $p,q,r,s$ and $q,s\\neq0$.', 'So $xy=\\frac{pr}{qs}$.', 'Since $pr$ and $qs$ are integers with $qs\\neq0$, $xy$ is rational.']]
];
add({ id: 'pf-direct', n: 'Direct proof', c: 'proof', pre: ['pf-contrapos'],
  idea: X`A direct proof starts from the hypotheses, unpacks the definitions (odd means $2k+1$, $a\mid b$ means $b=ak$), manipulates algebraically, and ends by matching the definition of the conclusion. Order the steps below by tapping them.`,
  why: ['Why must you say "for some integer k" when writing n = 2k + 1?', ['The definition of odd requires k to be an integer; without it the conclusion does not follow', 'It is just a convention with no logical role', 'Because k must be positive'], 0],
  gen() { const [s, steps] = pick(DIRECT); return { q: `Put the steps of the proof in order. Claim: ${s}`, a: A.ord(steps), steps: steps.map((x, i) => `${i + 1}. ${x}`) }; },
  proofs: [{ s: X`Prove that if $a\mid b$ and $a\mid c$ then $a\mid(bx+cy)$ for all integers $x,y$.`, m: X`Suppose $a\mid b$ and $a\mid c$, so $b=am$ and $c=an$ for integers $m,n$. Then $bx+cy=amx+any=a(mx+ny)$. Since $mx+ny$ is an integer, $a\mid bx+cy$.`, r: ['Unpacks a | b and a | c with integer multiples', 'Substitutes into bx + cy', 'Factors out a', 'Notes the cofactor is an integer and concludes'] },
    { s: X`Prove that the product of two odd integers is odd.`, m: X`Let $a=2m+1$, $b=2n+1$ with $m,n\in\mathbb Z$. Then $ab=4mn+2m+2n+1=2(2mn+m+n)+1$, and $2mn+m+n$ is an integer, so $ab$ is odd.`, r: ['Writes both odd integers using integer parameters', 'Expands the product correctly', 'Writes it as 2(integer) + 1', 'Concludes'] }] });

const CONTRA = [
  [X`$\sqrt2$ is irrational.`, [X`Suppose, for contradiction, that $\sqrt2=\frac pq$ with integers $p,q$, $q\neq0$, in lowest terms.`, X`Then $p^2=2q^2$, so $p^2$ is even, hence $p$ is even.`, X`Write $p=2k$; then $4k^2=2q^2$, so $q^2=2k^2$ and $q$ is even.`, X`Both $p$ and $q$ are even, contradicting lowest terms. So $\sqrt2$ is irrational.`]],
  ['There are infinitely many primes.', [X`Suppose, for contradiction, there are finitely many primes $p_1,\dots,p_k$.`, X`Let $N=p_1p_2\cdots p_k+1$.`, X`$N>1$ has a prime factor $p$, which must be one of the $p_i$.`, X`Then $p$ divides both $N$ and $p_1\cdots p_k$, so $p\mid1$, which is impossible. So there are infinitely many primes.`]],
  [X`There is no largest integer.`, [X`Suppose, for contradiction, that $M$ is the largest integer.`, X`Then $M+1$ is an integer.`, X`But $M+1>M$.`, X`This contradicts $M$ being the largest. So there is no largest integer.`]]
];
add({ id: 'pf-contra', n: 'Proof by contradiction', c: 'proof', pre: ['pf-direct', 'surds'],
  idea: X`Assume the statement is false, then derive something impossible (a contradiction). Since the assumption led to an impossibility, the statement must be true.`,
  why: ['In the proof that √2 is irrational, why assume the fraction is in lowest terms?', ['Every rational number can be written in lowest terms, and that assumption is what the argument contradicts', 'To make the numbers smaller', 'Because p and q must be prime'], 0],
  gen() { const [s, steps] = pick(CONTRA); return { q: `Put the steps of the proof in order. Claim: ${s}`, a: A.ord(steps), steps: steps.map((x, i) => `${i + 1}. ${x}`) }; },
  proofs: [{ s: X`Prove that $\sqrt3$ is irrational.`, m: X`Suppose $\sqrt3=\frac pq$ in lowest terms. Then $p^2=3q^2$, so $3\mid p^2$; since 3 is prime, $3\mid p$. Write $p=3k$: $9k^2=3q^2$, so $q^2=3k^2$ and $3\mid q$. Then 3 divides both $p$ and $q$, contradicting lowest terms.`, r: ['Assumes √3 = p/q in lowest terms', 'Derives p² = 3q² and deduces 3 | p (using that 3 is prime)', 'Substitutes p = 3k to get 3 | q', 'Identifies the contradiction with lowest terms'] },
    { s: 'Prove that there are infinitely many primes.', m: X`Suppose there are only finitely many primes $p_1,\dots,p_k$. Let $N=p_1\cdots p_k+1$. Since $N>1$, it has a prime factor $p$, which must equal some $p_i$. Then $p\mid N$ and $p\mid p_1\cdots p_k$, so $p\mid N-p_1\cdots p_k=1$, impossible.`, r: ['Assumes finitely many primes and lists them', 'Constructs N = product + 1', 'Uses that N has a prime factor which must be one of the list', 'Derives p | 1, a contradiction'] }] });

const INDUCT = [
  [X`$\sum_{r=1}^n r=\frac{n(n+1)}2$ for all $n\ge1$.`, [X`Base case: for $n=1$, both sides equal 1.`, X`Inductive hypothesis: assume $\sum_{r=1}^k r=\frac{k(k+1)}2$ for some $k\ge1$.`, X`Then $\sum_{r=1}^{k+1}r=\frac{k(k+1)}2+(k+1)=\frac{(k+1)(k+2)}2$.`, X`This is the formula for $n=k+1$, so by induction it holds for all $n\ge1$.`]],
  [X`$3\mid4^n-1$ for all $n\ge1$.`, [X`Base case: $4^1-1=3$, which is divisible by 3.`, X`Assume $4^k-1=3m$ for some integer $m$.`, X`Then $4^{k+1}-1=4(4^k-1)+3=12m+3=3(4m+1)$.`, X`So $3\mid4^{k+1}-1$, and by induction the claim holds for all $n\ge1$.`]],
  [X`$2^n\ge n+1$ for all $n\ge0$.`, [X`Base case: $2^0=1\ge1$.`, X`Assume $2^k\ge k+1$ for some $k\ge0$.`, X`Then $2^{k+1}=2\cdot2^k\ge2(k+1)=2k+2\ge k+2$.`, X`So the claim holds for $k+1$, and by induction for all $n\ge0$.`]]
];
add({ id: 'pf-induct', n: 'Proof by induction', c: 'proof', pre: ['pf-direct', 'fm-sums'],
  idea: X`Prove the base case, then show that if the statement holds for $n=k$ it holds for $n=k+1$. The key move is to rewrite the $k+1$ case so that the $k$ case (the inductive hypothesis) appears inside it.`,
  why: ['Why do both the base case and the inductive step matter?', ['The step only passes truth along; without a starting case nothing is ever shown true', 'The base case is optional if the step is strong enough', 'The step proves every case directly'], 0],
  gen() {
    if (Math.random() < .6) { const [s, steps] = pick(INDUCT); return { q: `Put the steps of the proof in order. Claim: ${s}`, a: A.ord(steps), steps: steps.map((x, i) => `${i + 1}. ${x}`) }; }
    const a = rnd(3, 9), d = a - 1, opts = [X`$a(a^k-1)+(a-1)$, where $a=${a}$`, X`$(a^k-1)+a$`, X`$a^k(a-1)$`, X`$(a^k-1)^2+1$`].map(o => o.replace('where $a=' + a + '$', `with $a=${a}$`)), ord = shuffle([0, 1, 2, 3]);
    return { q: X`To prove $${d}\mid${a}^n-1$ by induction, you assume $${a}^k-1=${d}M$. Which rewriting of $${a}^{k+1}-1$ makes the hypothesis usable?`, a: A.mc(ord.map(i => opts[i]), ord.indexOf(0)), steps: [X`$${a}^{k+1}-1=${a}(${a}^k-1)+${a}-1=${a}\cdot${d}M+${d}$.`, X`Both terms are multiples of ${d}.`] }; },
  proofs: [{ s: X`Prove by induction that $\sum_{r=1}^n r^2=\frac{n(n+1)(2n+1)}6$ for all $n\ge1$.`, m: X`Base case $n=1$: both sides equal 1. Assume true for $n=k$. Then $\sum_{r=1}^{k+1}r^2=\frac{k(k+1)(2k+1)}6+(k+1)^2=\frac{(k+1)[k(2k+1)+6(k+1)]}6=\frac{(k+1)(2k^2+7k+6)}6=\frac{(k+1)(k+2)(2k+3)}6$, the formula for $n=k+1$. By induction it holds for all $n\ge1$.`, r: ['Checks the base case', 'States the inductive hypothesis for n = k', 'Adds (k+1)² and factorises to the n = k+1 form', 'Concludes by the principle of induction'] },
    { s: X`Prove by induction that $6\mid n^3-n$ for all $n\ge1$.`, m: X`Base: $1-1=0$, divisible by 6. Assume $k^3-k=6m$. Then $(k+1)^3-(k+1)=k^3+3k^2+2k=(k^3-k)+3k(k+1)$. Here $k^3-k=6m$, and $k(k+1)$ is even so $3k(k+1)$ is a multiple of 6. Hence $6\mid(k+1)^3-(k+1)$.`, r: ['Base case', 'Inductive hypothesis', 'Expresses (k+1)³ − (k+1) as (k³ − k) + 3k(k+1)', 'Justifies 6 | 3k(k+1) using that k(k+1) is even'] }] });

const COUNTER = [
  [X`$n^2+n+41$ is prime for every natural number $n$.`, ['$n=40$', '$n=1$', '$n=2$', '$n=10$'], X`$40^2+40+41=41^2$, which is not prime; the others give primes.`],
  ['Every prime number is odd.', ['$2$', '$3$', '$9$', '$1$'], '2 is prime and even. (9 and 1 are not prime, so they say nothing.)'],
  [X`If $a\mid bc$ then $a\mid b$ or $a\mid c$.`, ['$a=4,\\ b=2,\\ c=2$', '$a=3,\\ b=3,\\ c=1$', '$a=5,\\ b=10,\\ c=1$', '$a=2,\\ b=4,\\ c=3$'], X`$4\mid4$ but $4\nmid2$. The claim holds when $a$ is prime.`],
  ['Every continuous function is differentiable.', [X`$f(x)=|x|$ at $0$`, X`$f(x)=x^2$ at $0$`, X`$f(x)=e^x$ at $0$`, X`$f(x)=\sin x$ at $0$`], X`$|x|$ is continuous at 0 but its left and right derivatives are $-1$ and $1$.`],
  [X`If $x^2=y^2$ then $x=y$.`, [X`$x=1,\ y=-1$`, X`$x=2,\ y=2$`, X`$x=0,\ y=0$`, X`$x=3,\ y=3$`], X`$1^2=(-1)^2$ but $1\neq-1$.`],
  [X`For all real $a,b$: $\sqrt{a^2+b^2}=a+b$.`, [X`$a=3,\ b=4$`, X`$a=0,\ b=5$`, X`$a=0,\ b=0$`, X`$a=2,\ b=0$`], X`$\sqrt{9+16}=5\neq7$. The other choices happen to satisfy it.`]
];
add({ id: 'pf-counter', n: 'Counterexamples', c: 'proof', pre: ['pf-quant'],
  idea: X`A single counterexample disproves a "for all" statement. It must satisfy every hypothesis of the claim and violate the conclusion. Examples that satisfy the claim prove nothing.`,
  why: ['Why do many examples that satisfy a claim not prove it?', ['A "for all" claim covers infinitely many cases; one failure anywhere breaks it', 'Because examples are always special cases chosen to work', 'They do prove it if there are at least ten'], 0],
  gen() { const [s, o, why] = pick(COUNTER), ord = shuffle([0, 1, 2, 3]); return { q: `Which is a counterexample to the claim: ${s}`, a: A.mc(ord.map(i => o[i]), ord.indexOf(0)), steps: [why] }; } });

const setT = s => s.length ? `\\{${s.join(',')}\\}` : '\\varnothing';
add({ id: 'pf-sets', n: 'Set operations and identities', c: 'proof', pre: ['sets', 'pf-direct'],
  idea: X`$A\cup B$: in either; $A\cap B$: in both; $A\setminus B$: in $A$ not $B$; $A^c$: not in $A$; $A\,\triangle\,B$: in exactly one. To prove two sets equal, show each is a subset of the other (element chasing). Enter the elements separated by commas.`,
  why: ['How do you prove two sets X and Y are equal?', ['Show every element of X is in Y and every element of Y is in X', 'Show they have the same number of elements', 'Find one element in both'], 0],
  gen() { const U = [...Array(12)].map((_, i) => i + 1), sub = () => U.filter(() => Math.random() < .45); let A_, B, C, r, e, op;
    do { A_ = sub(); B = sub(); C = sub(); op = rnd(0, 3);
      r = op === 0 ? A_.filter(x => !B.includes(x) && !C.includes(x)) : op === 1 ? U.filter(x => !A_.includes(x) && !B.includes(x)) : op === 2 ? A_.filter(x => B.includes(x) || C.includes(x)) : U.filter(x => A_.includes(x) !== B.includes(x));
      e = [X`A\setminus(B\cup C)`, X`(A\cup B)^c`, X`A\cap(B\cup C)`, X`A\,\triangle\,B`][op]; } while (!r.length || r.length > 8);
    return { q: X`Universe $U=\{1,\dots,12\}$, $A=${setT(A_)}$, $B=${setT(B)}$, $C=${setT(C)}$. List the elements of $${e}$.`, a: A.list(r, setT(r), r.join(', '), false), steps: [X`$${e}=${setT(r)}$.`] }; },
  proofs: [{ s: X`Prove De Morgan's law $(A\cup B)^c=A^c\cap B^c$.`, m: X`($\subseteq$) If $x\in(A\cup B)^c$ then $x\notin A\cup B$, so $x\notin A$ and $x\notin B$, i.e. $x\in A^c\cap B^c$. ($\supseteq$) If $x\in A^c\cap B^c$ then $x\notin A$ and $x\notin B$, so $x\notin A\cup B$, i.e. $x\in(A\cup B)^c$. Hence the sets are equal.`, r: ['Proves inclusion ⊆ by taking an arbitrary element', 'Proves inclusion ⊇', 'Correctly uses definitions of union, intersection, complement', 'Concludes equality from double inclusion'] }] });

const FUNCS = [[X`f:\mathbb R\to\mathbb R,\ f(x)=x^3`, 2], [X`f:\mathbb R\to\mathbb R,\ f(x)=x^2`, 3], [X`f:\mathbb R\to\mathbb R,\ f(x)=e^x`, 0], [X`f:\mathbb R\to[0,\infty),\ f(x)=x^2`, 1], [X`f:\mathbb Z\to\mathbb Z,\ f(n)=2n`, 0], [X`f:\mathbb Z\to\mathbb Z,\ f(n)=\lfloor n/2\rfloor`, 1], [X`f:\mathbb R\to\mathbb R,\ f(x)=2x+1`, 2], [X`f:\mathbb R\to\mathbb R,\ f(x)=\sin x`, 3], [X`f:\mathbb N\to\mathbb N,\ f(n)=n+1`, 0], [X`f:\mathbb R\to(0,\infty),\ f(x)=e^x`, 2]];
add({ id: 'pf-functions', n: 'Injective, surjective, bijective', c: 'proof', pre: ['pf-sets', 'count-perm'],
  idea: X`Injective: $f(a)=f(b)\Rightarrow a=b$. Surjective: every element of the codomain is hit. Bijective: both. The codomain matters: $x^2$ onto $[0,\infty)$ is surjective, onto $\mathbb R$ it is not. From an $m$-set to an $n$-set there are $n^m$ functions and $\frac{n!}{(n-m)!}$ injections.`,
  why: [X`Why is $x\mapsto x^2$ on $\mathbb R$ not injective?`, [X`$f(-1)=f(1)$ with $-1\neq1$`, 'Because it is not linear', 'Because negative outputs are missed'], 0],
  gen() { if (Math.random() < .65) { const [f, k] = pick(FUNCS), o = ['Injective only', 'Surjective only', 'Bijective', 'Neither']; return { q: X`Classify $${f}$.`, a: A.mc(o, k), steps: [`It is: ${o[k].toLowerCase()}.`] }; }
    const m = rnd(2, 4), n = rnd(m, 6), f = rnd(0, 1);
    if (f === 0) return { q: X`How many injective functions are there from a ${m}-element set to a ${n}-element set?`, a: A.num(fact(n) / fact(n - m)), steps: [X`Choose distinct images in order: $${Array.from({ length: m }, (_, i) => n - i).join('\\cdot')}=${fact(n) / fact(n - m)}$.`] };
    return { q: X`How many functions are there from a ${m}-element set to a ${n}-element set?`, a: A.num(n ** m), steps: [X`Each of the ${m} inputs has ${n} choices: $${n}^{${m}}=${n ** m}$.`] }; },
  proofs: [{ s: X`Prove that if $f:A\to B$ and $g:B\to C$ are injective then $g\circ f$ is injective.`, m: X`Suppose $(g\circ f)(a_1)=(g\circ f)(a_2)$, i.e. $g(f(a_1))=g(f(a_2))$. Since $g$ is injective, $f(a_1)=f(a_2)$. Since $f$ is injective, $a_1=a_2$. Hence $g\circ f$ is injective.`, r: ['Starts from (g∘f)(a₁) = (g∘f)(a₂)', 'Uses injectivity of g to get f(a₁) = f(a₂)', 'Uses injectivity of f to get a₁ = a₂', 'Concludes'] }] });

add({ id: 'pf-relations', n: 'Relations and equivalence', c: 'proof', pre: ['pf-functions', 'mod'],
  idea: X`An equivalence relation is reflexive ($a\sim a$), symmetric ($a\sim b\Rightarrow b\sim a$) and transitive ($a\sim b,\ b\sim c\Rightarrow a\sim c$). Its equivalence classes partition the set. Check every pair carefully: one missing pair breaks a property.`,
  why: ['Why do the equivalence classes of an equivalence relation never overlap?', ['If two classes share an element, transitivity and symmetry force them to be equal', 'Because the relation is reflexive', 'They can overlap'], 0],
  gen() { const S = [1, 2, 3], pairs = []; for (const a of S) for (const b of S) if (a === b ? Math.random() < .8 : Math.random() < .35) pairs.push([a, b]);
    const has = (a, b) => pairs.some(p => p[0] === a && p[1] === b), refl = S.every(a => has(a, a)), sym = pairs.every(([a, b]) => has(b, a)), tr = pairs.every(([a, b]) => pairs.every(([c, d]) => c !== b || has(a, d))), eq = refl && sym && tr;
    const fails = [!refl && 'not reflexive', !sym && 'not symmetric', !tr && 'not transitive'].filter(Boolean);
    return { q: X`On $\{1,2,3\}$, $R=\{${pairs.map(p => `(${p})`).join(',')}\}$. Is $R$ an equivalence relation?`, a: A.mc(['Yes', 'No'], eq ? 0 : 1), steps: [`Reflexive: ${refl ? 'yes' : 'no'}. Symmetric: ${sym ? 'yes' : 'no'}. Transitive: ${tr ? 'yes' : 'no'}.`, eq ? 'All three hold, so it is an equivalence relation.' : `It is ${fails.join(', ')}, so it is not an equivalence relation.`] }; },
  proofs: [{ s: X`Fix $n\ge1$. Prove that $a\sim b\iff n\mid a-b$ is an equivalence relation on $\mathbb Z$.`, m: X`Reflexive: $a-a=0=n\cdot0$. Symmetric: if $a-b=nk$ then $b-a=n(-k)$. Transitive: if $a-b=nk$ and $b-c=nl$ then $a-c=n(k+l)$. All three hold.`, r: ['Reflexivity shown', 'Symmetry shown with explicit multiple', 'Transitivity shown by adding the differences', 'All three stated as integer multiples of n'] }] });

/* ---------- Calculus II ---------- */
add({ id: 'c2-parts', n: 'Integration by parts', c: 'calc2', pre: ['product', 'integ-std'],
  idea: X`$\int u\,v'\,dx=uv-\int u'\,v\,dx$. Choose $u$ to be the factor that gets simpler when differentiated (polynomials, $\ln x$), and $v'$ something you can integrate.`,
  why: [X`In $\int x\ln x\,dx$, why choose $u=\ln x$ rather than $u=x$?`, [X`$\ln x$ is hard to integrate but differentiates to $\frac1x$, which simplifies the new integral`, X`Because $x$ cannot be differentiated`, 'The choice never matters'], 0],
  gen() { const f = rnd(0, 3), a = nz(-3, 3), A_ = ax(a);
    if (f === 0) return { chk: { k: 'anti', g: `x*e^(${a}*x)` }, q: X`Find $\int xe^{${A_}}\,dx$.`, a: A.anti(`e^(${a}*x)*(x/${a} - 1/${a * a})`, X`${cf(1, a)}xe^{${A_}}-${cf(1, a * a)}e^{${A_}}`), steps: [X`$u=x$, $v'=e^{${A_}}$, so $v=${cf(1, a)}e^{${A_}}$.`, X`$${cf(1, a)}xe^{${A_}}-\int ${cf(1, a)}e^{${A_}}dx=${cf(1, a)}xe^{${A_}}-${cf(1, a * a)}e^{${A_}}+C$.`] };
    if (f === 1) return { chk: { k: 'anti', g: `x*sin(${a}*x)` }, q: X`Find $\int x\sin(${A_})\,dx$.`, a: A.anti(`-x*cos(${a}*x)/${a} + sin(${a}*x)/${a * a}`, X`${cf(-1, a)}x\cos(${A_})+${cf(1, a * a)}\sin(${A_})`), steps: [X`$u=x$, $v=${cf(-1, a)}\cos(${A_})$.`, X`$${cf(-1, a)}x\cos(${A_})+${cf(1, a)}\int\cos(${A_})dx=${cf(-1, a)}x\cos(${A_})+${cf(1, a * a)}\sin(${A_})+C$.`] };
    if (f === 2) return { chk: { k: 'anti', g: `x*cos(${a}*x)` }, q: X`Find $\int x\cos(${A_})\,dx$.`, a: A.anti(`x*sin(${a}*x)/${a} + cos(${a}*x)/${a * a}`, X`${cf(1, a)}x\sin(${A_})+${cf(1, a * a)}\cos(${A_})`), steps: [X`$u=x$, $v=${cf(1, a)}\sin(${A_})$.`, X`$${cf(1, a)}x\sin(${A_})-${cf(1, a)}\int\sin(${A_})dx=${cf(1, a)}x\sin(${A_})+${cf(1, a * a)}\cos(${A_})+C$.`] };
    const n = rnd(0, 3), m = n + 1, xp = m === 1 ? 'x' : `x^{${m}}`;
    return { chk: { k: 'anti', g: `x^${n}*log(x)`, pos: true }, q: X`Find $\int ${n ? (n === 1 ? 'x' : `x^{${n}}`) : ''}\ln x\,dx$ (for $x>0$).`, a: A.anti(`x^${m}*log(x)/${m} - x^${m}/${m * m}`, X`${cf(1, m)}${xp}\ln x-${cf(1, m * m)}${xp}`, true), steps: [X`$u=\ln x$, $v'=${n ? (n === 1 ? 'x' : `x^{${n}}`) : '1'}$, so $v=${cf(1, m)}${xp}$.`, X`$${cf(1, m)}${xp}\ln x-\int ${cf(1, m)}x^{${n}}dx=${cf(1, m)}${xp}\ln x-${cf(1, m * m)}${xp}+C$.`] }; } });

add({ id: 'c2-pfint', n: 'Integrating partial fractions', c: 'calc2', pre: ['fm-partial', 'integ-std', 'integ-def'],
  idea: X`Split into partial fractions, then each $\frac{A}{x-a}$ integrates to $A\ln|x-a|$. Combine logs at the end if you like. Answers like 2ln(3) - ln(2) are fine.`,
  why: [X`Why does $\int\frac{dx}{x-a}=\ln|x-a|+C$ need the absolute value?`, [X`$\ln$ is only defined for positive inputs, and $\frac{d}{dx}\ln|x-a|=\frac1{x-a}$ on both sides of $a$`, 'For neatness only', 'Because the integral is always positive'], 0],
  gen() { let a, b; do { a = nz(-4, 4); b = nz(-4, 4); } while (a === b); const A_ = nz(-4, 4), B = nz(-4, 4), pc = A_ + B, qc = -(A_ * b + B * a), L = Math.max(a, b) + rnd(1, 2), U = L + rnd(1, 3), v = A_ * Math.log((U - a) / (L - a)) + B * Math.log((U - b) / (L - b));
    const lt = (k, p, q) => `${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}\\ln\\frac{${p}}{${q}}`;
    return { chk: { k: 'quad', f: `(${Ps([pc, qc])})/((x-(${a}))*(x-(${b})))`, a: L, b: U }, q: X`Evaluate $\displaystyle\int_{${L}}^{${U}}\frac{${P([pc, qc])}}{(x ${sg(-a)})(x ${sg(-b)})}\,dx$ exactly.`, a: A.num(v, (lt(A_, U - a, L - a) + ' ' + lt(B, U - b, L - b)).replace(/^\+ /, ''), `${A_}*ln(${U - a}/${L - a}) + ${B}*ln(${U - b}/${L - b})`),
      steps: [X`Partial fractions: $\frac{${A_}}{x ${sg(-a)}}+\frac{${B}}{x ${sg(-b)}}$.`, X`Integrate: $\left[${A_}\ln|x ${sg(-a)}|+${pn(B)}\ln|x ${sg(-b)}|\right]_{${L}}^{${U}}$.`, X`$=${(lt(A_, U - a, L - a) + ' ' + lt(B, U - b, L - b)).replace(/^\+ /, '')}\approx${v.toFixed(4)}$.`] }; } });

add({ id: 'c2-sep', n: 'Separable differential equations', c: 'calc2', pre: ['integ-std', 'exp-eq'],
  idea: X`For $\frac{dy}{dx}=f(x)g(y)$, separate: $\int\frac{dy}{g(y)}=\int f(x)\,dx$, integrate both sides, then use the initial condition to fix the constant. Give exact answers or 4 significant figures.`,
  why: ['Why is one constant of integration enough when you integrate both sides?', ['The two constants combine into a single arbitrary constant', 'Because one side has no constant', 'You need two and then set one to zero'], 0],
  gen() { const f = rnd(0, 2);
    if (f === 0) { const k = nz(-2, 2), y0 = rnd(1, 4), x1 = pick([1, 2]), v = y0 * Math.exp(k * x1 * x1 / 2), e = ft(k * x1 * x1, 2);
      return { chk: { k: 'ode1', rhs: `${k}*x*y`, x0: 0, y0, x1 }, q: X`Solve $\frac{dy}{dx}=${ck(k)}xy$ with $y(0)=${y0}$, and find $y(${x1})$.`, a: A.rel(v, X`${y0 === 1 ? '' : y0}e^{${e}}`, `${y0}*e^(${fs(k * x1 * x1, 2)})`), steps: [X`$\int\frac{dy}y=\int${k}x\,dx\Rightarrow\ln y=${ft(k, 2)}x^2+C$.`, X`$y=${y0}e^{${ft(k, 2)}x^2}$.`, X`$y(${x1})=${y0 === 1 ? '' : y0}e^{${e}}\approx${v.toPrecision(5)}$.`] }; }
    if (f === 1) { const y0 = rnd(1, 5), x1 = rnd(1, 6), s = x1 * x1 + y0 * y0, r = Math.sqrt(s), ex = Number.isInteger(r);
      return { chk: { k: 'ode1', rhs: 'x/y', x0: 0, y0, x1 }, q: X`Solve $\frac{dy}{dx}=\frac xy$ with $y(0)=${y0}$, and find $y(${x1})$.`, a: A.num(r, ex ? `${r}` : X`\sqrt{${s}}`, ex ? `${r}` : `sqrt(${s})`), steps: [X`$\int y\,dy=\int x\,dx\Rightarrow y^2=x^2+C$, and $C=${y0 * y0}$.`, X`$y=\sqrt{x^2+${y0 * y0}}$ (positive branch), so $y(${x1})=${ex ? r : X`\sqrt{${s}}`}$.`] }; }
    const y0 = rnd(1, 2), x1 = pick([[1, 4], [1, 3], [1, 5]]).map(Number), xs = x1[0] / x1[1], [n, d] = red(y0 * x1[1], x1[1] - y0 * x1[0]);
    return { chk: { k: 'ode1', rhs: 'y^2', x0: 0, y0, x1: xs }, q: X`Solve $\frac{dy}{dx}=y^2$ with $y(0)=${y0}$, and find $y\left(${ft(x1[0], x1[1])}\right)$.`, a: A.fr(n, d), steps: [X`$\int y^{-2}dy=\int dx\Rightarrow-\frac1y=x+C$, $C=-${ft(1, y0)}$.`, X`$y=\frac{1}{${ft(1, y0)}-x}$.`, X`$y\left(${ft(x1[0], x1[1])}\right)=${ft(n, d)}$.`] }; } });

add({ id: 'c2-ifactor', n: 'Integrating factors', c: 'calc2', pre: ['c2-sep', 'product'],
  idea: X`For $y'+p(x)y=q(x)$, multiply by $\mu=e^{\int p\,dx}$. The left side becomes $(\mu y)'$, so $\mu y=\int\mu q\,dx$. Give exact answers or 4 significant figures.`,
  why: [X`Why does multiplying by $e^{\int p\,dx}$ help?`, [X`It turns the left side into the derivative of a product, $(\mu y)'$, by the product rule`, 'It removes the right-hand side', 'It makes the equation separable in all cases'], 0],
  gen() { if (Math.random() < .5) { const a = rnd(1, 4), b = nz(-6, 6), y0 = rnd(-3, 5), v = b / a + (y0 - b / a) * Math.exp(-a);
      return { chk: { k: 'ode1', rhs: `${b} - ${a}*y`, x0: 0, y0, x1: 1 }, q: X`Solve $y'+${a === 1 ? '' : a}y=${b}$ with $y(0)=${y0}$, and find $y(1)$.`, a: A.rel(v, X`${ft(b, a)}+\left(${ft(y0 * a - b, a)}\right)e^{-${a}}`, `${b}/${a} + (${fs(y0 * a - b, a)})*e^(-${a})`), steps: [X`$\mu=e^{${a}x}$: $(e^{${a}x}y)'=${b}e^{${a}x}$.`, X`$e^{${a}x}y=${ft(b, a)}e^{${a}x}+C$, so $y=${ft(b, a)}+Ce^{-${a}x}$ with $C=${ft(y0 * a - b, a)}$.`, X`$y(1)\approx${v.toPrecision(5)}$.`] }; }
    const k = nz(-6, 6), y0 = rnd(-4, 6), x1 = rnd(2, 4), [n, d] = red(k * x1 ** 3 + 3 * y0 - k, 3 * x1);
    return { chk: { k: 'ode1', rhs: `${k}*x - y/x`, x0: 1, y0, x1 }, q: X`Solve $y'+\frac yx=${ck(k)}x$ for $x>0$ with $y(1)=${y0}$, and find $y(${x1})$.`, a: A.fr(n, d), steps: [X`$\mu=e^{\ln x}=x$: $(xy)'=${k}x^2$.`, X`$xy=${ft(k, 3)}x^3+C$, and $C=${ft(3 * y0 - k, 3)}$.`, X`$y(${x1})=\frac{${ft(k, 3)}\cdot${x1 ** 3}+${ft(3 * y0 - k, 3)}}{${x1}}=${ft(n, d)}$.`] }; } });

add({ id: 'c2-ode2', n: 'Second-order linear ODEs', c: 'calc2', pre: ['c2-ifactor', 'fm-cquad'],
  idea: X`For $y''+py'+qy=0$, try $y=e^{rx}$: the auxiliary equation $r^2+pr+q=0$. Distinct real roots give $Ae^{r_1x}+Be^{r_2x}$; a repeated root gives $(A+Bx)e^{rx}$; complex roots $\alpha\pm\beta i$ give $e^{\alpha x}(A\cos\beta x+B\sin\beta x)$.`,
  why: [X`Why does $y=e^{rx}$ reduce the ODE to a quadratic?`, [X`Every derivative of $e^{rx}$ is a multiple of $e^{rx}$, which factors out and is never zero`, 'Because the ODE is second order', 'It only works when p = 0'], 0],
  gen() { if (Math.random() < .55) { const f = rnd(0, 2); let p, q, roots, sol;
      if (f === 0) { let r1, r2; do { r1 = rnd(-5, 4); r2 = rnd(-5, 4); } while (r1 === r2); p = -(r1 + r2); q = r1 * r2; roots = [[r1, 0], [r2, 0]]; sol = X`Ae^{${ax(r1)}}+Be^{${ax(r2)}}`; }
      else if (f === 1) { const r = nz(-4, 4); p = -2 * r; q = r * r; roots = [[r, 0], [r, 0]]; sol = X`(A+Bx)e^{${ax(r)}}`; }
      else { const al = rnd(-3, 3), be = rnd(1, 4); p = -2 * al; q = al * al + be * be; roots = [[al, be], [al, -be]]; sol = X`e^{${ax(al)}}\left(A\cos ${ax(be)}+B\sin ${ax(be)}\right)`.replace('e^{0x}', '').replace('e^{}', ''); }
      const show = f === 1 ? X`r=${roots[0][0]}\ (\text{repeated})` : roots.map(r => cxt(r[0], r[1])).join(',\\ ');
      return { q: X`Find the roots of the auxiliary equation of $y''${p ? (p < 0 ? ' - ' : ' + ') + (Math.abs(p) === 1 ? '' : Math.abs(p)) + "y'" : ''}${q ? ' ' + sg(q).replace(/(\d+)$/, '$1y') : ''}=0$ (enter both, repeated if needed).`, a: A.cx(roots, show, roots.map(r => cxs(r[0], r[1])).join(', ')), steps: [X`Auxiliary equation: $${P([1, p, q], 'r')}=0$.`, X`Roots: $${show}$.`, X`General solution: $y=${sol}$.`] }; }
    let r1, r2; do { r1 = rnd(-3, 2); r2 = rnd(-3, 2); } while (r1 === r2); const p = -(r1 + r2), q = r1 * r2, y0 = rnd(-3, 3), yp = rnd(-4, 4), c1 = (yp - r2 * y0) / (r1 - r2), c2 = y0 - c1, v = c1 * Math.exp(r1) + c2 * Math.exp(r2);
    return { chk: { k: 'ode2', p, q, y0, yp0: yp, x1: 1 }, q: X`Solve $y''${p ? (p < 0 ? ' - ' : ' + ') + (Math.abs(p) === 1 ? '' : Math.abs(p)) + "y'" : ''}${q ? ' ' + sg(q).replace(/(\d+)$/, '$1y') : ''}=0$ with $y(0)=${y0}$, $y'(0)=${yp}$. Find $y(1)$ to 4 significant figures.`, a: A.rel(v, v.toPrecision(4), v.toPrecision(6)),
      steps: [X`Roots $${r1}$ and $${r2}$: $y=Ae^{${ax(r1)}}+Be^{${ax(r2)}}$.`.replace('e^{0x}', '1'), X`$A+B=${y0}$ and $${r1}A+${pn(r2)}B=${yp}$ give $A=${ft(yp - r2 * y0, r1 - r2)}$, $B=${ft((r1 - r2) * y0 - (yp - r2 * y0), r1 - r2)}$.`, X`$y(1)\approx${v.toPrecision(4)}$.`] }; } });

add({ id: 'c2-taylor', n: 'Taylor polynomials', c: 'calc2', pre: ['fm-maclaurin'],
  idea: X`About $x=a$: $f(x)\approx f(a)+f'(a)(x-a)+\frac{f''(a)}2(x-a)^2$. Expand about a point where $f$ is easy to evaluate and close to where you need it.`,
  why: ['Why expand √x about 4 to estimate √4.1, rather than about 0?', ['√x is not differentiable at 0, and the approximation is best near the expansion point', 'Because 4 is even', 'It makes no difference'], 0],
  gen() { const f = rnd(0, 3);
    if (f === 0) { const s = rnd(2, 5), a = s * s, d = pick([1, -1, 2, -2]), x1 = a + d, [n, dd] = qa(qa(Q(s), Q(d, 2 * s)), Q(-d * d, 8 * s ** 3));
      return { chk: { k: 'taylorP', f: 'sqrt(x)', a, x1 }, q: X`Use the degree-2 Taylor polynomial of $\sqrt x$ about $x=${a}$ to estimate $\sqrt{${x1}}$ exactly as a fraction.`, a: A.fr(n, dd), steps: [X`$f(${a})=${s}$, $f'=\frac1{2\sqrt x}=\frac1{${2 * s}}$, $f''=-\frac1{4x^{3/2}}=-\frac1{${4 * s ** 3}}$.`, X`$${s}+\frac{${d}}{${2 * s}}-\frac{${d * d}}{${8 * s ** 3}}=${ft(n, dd)}$.`] }; }
    if (f === 1) { const [hn, hd] = pick([[1, 2], [1, 4], [-1, 2], [1, 5]]), [n, d] = qs(Q(hn, hd), Q(hn * hn, 2 * hd * hd));
      return { chk: { k: 'taylorP', f: 'log(x)', a: 1, x1: 1 + hn / hd }, q: X`Use the degree-2 Taylor polynomial of $\ln x$ about $x=1$ to estimate $\ln\left(${ft(hd + hn, hd)}\right)$.`, a: A.fr(n, d), steps: [X`$\ln x\approx(x-1)-\frac{(x-1)^2}2$.`, X`With $x-1=${ft(hn, hd)}$: $${ft(n, d)}$.`] }; }
    if (f === 2) { const [hn, hd] = pick([[1, 2], [1, 3], [-1, 2], [1, 4]]), [n, d] = qa(qs(Q(1), Q(hn, hd)), Q(hn * hn, hd * hd));
      return { chk: { k: 'taylorP', f: '1/x', a: 1, x1: 1 + hn / hd }, q: X`Use the degree-2 Taylor polynomial of $\frac1x$ about $x=1$ to estimate $\frac{1}{${ft(hd + hn, hd)}}$.`, a: A.fr(n, d), steps: [X`$\frac1x\approx1-(x-1)+(x-1)^2$.`, X`With $x-1=${ft(hn, hd)}$: $${ft(n, d)}$.`] }; }
    const [hn, hd] = pick([[1, 2], [1, 3], [-1, 2], [1, 10]]), [n, d] = qa(qa(Q(1), Q(hn, hd)), Q(hn * hn, 2 * hd * hd));
    return { chk: { k: 'taylorP', f: 'e^x', a: 0, x1: hn / hd }, q: X`Use the degree-2 Taylor polynomial of $e^x$ about 0 to estimate $e^{${ft(hn, hd)}}$.`, a: A.fr(n, d), steps: [X`$e^x\approx1+x+\frac{x^2}2$.`, X`$=${ft(n, d)}$.`] }; } });

const LH = [
  (a, b) => ({ f: `(e^(${a}*x)-1)/(${b}*x)`, t: X`\frac{e^{${ax(a)}}-1}{${ax(b)}}`, at: 0, v: Q(a, b), s: X`L'Hôpital: $\frac{${a}e^{${ax(a)}}}{${b}}\to${ft(a, b)}$.` }),
  (a, b) => ({ f: `sin(${a}*x)/(${b}*x)`, t: X`\frac{\sin(${ax(a)})}{${ax(b)}}`, at: 0, v: Q(a, b), s: X`L'Hôpital: $\frac{${a}\cos(${ax(a)})}{${b}}\to${ft(a, b)}$.` }),
  (a) => ({ f: `(1-cos(${a}*x))/x^2`, t: X`\frac{1-\cos(${ax(a)})}{x^2}`, at: 0, v: Q(a * a, 2), s: X`Twice: $\frac{${a}\sin(${ax(a)})}{2x}\to\frac{${a * a}\cos(${ax(a)})}{2}\to${ft(a * a, 2)}$.` }),
  (a, b) => ({ f: `log(1+${a}*x)/(${b}*x)`, t: X`\frac{\ln(1${a < 0 ? '' : '+'}${ax(a)})}{${ax(b)}}`, at: 0, v: Q(a, b), s: X`L'Hôpital: $\frac{${a}/(1${a < 0 ? '' : '+'}${ax(a)})}{${b}}\to${ft(a, b)}$.` }),
  (a) => { const n = Math.abs(a) + 1; return { f: `(x^${n}-1)/(x-1)`, t: X`\frac{x^{${n}}-1}{x-1}`, at: 1, v: Q(n), s: X`L'Hôpital: $\frac{${n}x^{${n - 1}}}{1}\to${n}$.` }; },
  (a) => ({ f: `(e^(${a}*x)-1-${a}*x)/x^2`, t: X`\frac{e^{${ax(a)}}-1${a < 0 ? '+' : '-'}${ax(Math.abs(a))}}{x^2}`, at: 0, v: Q(a * a, 2), s: X`Twice: $\frac{${a * a}e^{${ax(a)}}}{2}\to${ft(a * a, 2)}$.` })
];
add({ id: 'c2-lhopital', n: "L'Hôpital's rule", c: 'calc2', pre: ['diff-std', 'limits'],
  idea: X`If $\frac{f}{g}$ gives $\frac00$ or $\frac\infty\infty$ at $a$, then $\lim\frac fg=\lim\frac{f'}{g'}$ (when the latter exists). Check the indeterminate form before each application.`,
  why: [X`Why must you check for $\frac00$ before applying the rule?`, ['If the limit is not indeterminate, differentiating top and bottom gives a wrong answer', 'Because derivatives of constants are zero', 'You need not check'], 0],
  gen() { const a = nz(-4, 4), b = nz(-4, 4), L = pick(LH)(a, b); return { chk: { k: 'lim', f: L.f, at: L.at }, q: X`Find $\displaystyle\lim_{x\to${L.at}}${L.t}$.`, a: A.fr(L.v[0], L.v[1]), steps: [X`Substitution gives $\frac00$.`, L.s] }; } });

add({ id: 'c2-improper', n: 'Improper integrals', c: 'calc2', pre: ['integ-def', 'integ-std', 'c2-lhopital'],
  idea: X`$\int_a^\infty f\,dx=\lim_{R\to\infty}\int_a^R f\,dx$. Integrate to $R$, then take the limit. $\int_1^\infty x^{-p}dx$ converges exactly when $p>1$.`,
  why: [X`Why does $\int_1^\infty\frac1x\,dx$ diverge although $\frac1x\to0$?`, [X`$\int_1^R\frac1x\,dx=\ln R\to\infty$: the area keeps growing, just slowly`, 'Because 1/x is not continuous', 'It converges to 1'], 0],
  gen() { const f = rnd(0, 2), k = rnd(1, 6);
    if (f === 0) { const p = rnd(2, 5); return { chk: { k: 'quadInf', f: `${k}*x^(-${p})`, a: 1 }, q: X`Evaluate $\displaystyle\int_1^\infty\frac{${k}}{x^{${p}}}\,dx$.`, a: A.fr(k, p - 1), steps: [X`$\int_1^R${k}x^{-${p}}dx=\frac{${k}}{${p - 1}}\left(1-R^{-${p - 1}}\right)$.`, X`As $R\to\infty$: $${ft(k, p - 1)}$.`] }; }
    const a = rnd(1, 5);
    if (f === 1) return { chk: { k: 'quadInf', f: `${k}*e^(-${a}*x)`, a: 0 }, q: X`Evaluate $\displaystyle\int_0^\infty ${k === 1 ? '' : k}e^{-${ax(a)}}\,dx$.`, a: A.fr(k, a), steps: [X`$\int_0^R=\frac{${k}}{${a}}\left(1-e^{-${a}R}\right)\to${ft(k, a)}$.`] };
    return { chk: { k: 'quadInf', f: `x*e^(-${a}*x)`, a: 0 }, q: X`Evaluate $\displaystyle\int_0^\infty xe^{-${ax(a)}}\,dx$.`, a: A.fr(1, a * a), steps: [X`By parts: $\int xe^{-${ax(a)}}dx=-\frac{x}{${a}}e^{-${ax(a)}}-\frac{1}{${a * a}}e^{-${ax(a)}}$.`, X`At $\infty$ both terms vanish; at 0 the value is $-\frac1{${a * a}}$. Answer: $${ft(1, a * a)}$.`] }; } });

const polyXY = () => { const t = [[nz(-4, 4), rnd(1, 3), rnd(1, 2)], [nz(-5, 5), rnd(0, 2), 0], [nz(-5, 5), 0, rnd(1, 3)], [nz(-4, 4), 1, 1]]; return t; };
const pxyT = ts => { let s = ''; for (const [c, m, n] of ts) { const body = (Math.abs(c) === 1 && (m || n) ? '' : Math.abs(c)) + (m ? 'x' + (m > 1 ? `^{${m}}` : '') : '') + (n ? 'y' + (n > 1 ? `^{${n}}` : '') : ''); s += s ? (c < 0 ? ' - ' : ' + ') + body : (c < 0 ? '-' : '') + body; } return s; };
const pxyS = ts => ts.map(([c, m, n]) => `(${c})*x^${m}*y^${n}`).join(' + ');
const pdx = (ts, x, y) => ts.reduce((s, [c, m, n]) => s + (m ? c * m * x ** (m - 1) * y ** n : 0), 0);
const pdy = (ts, x, y) => ts.reduce((s, [c, m, n]) => s + (n ? c * n * x ** m * y ** (n - 1) : 0), 0);
add({ id: 'c2-partial', n: 'Partial derivatives', c: 'calc2', pre: ['diff-std', 'chain'],
  idea: X`$\frac{\partial f}{\partial x}$ differentiates with respect to $x$ while treating every other variable as a constant.`,
  why: [X`What does $\frac{\partial f}{\partial x}$ at a point measure?`, ['The rate of change of f as you move in the x-direction only', 'The total change in f', 'The slope in the direction of steepest ascent'], 0],
  gen() { const ts = polyXY(), x0 = nz(-2, 2), y0 = nz(-2, 2), vx = Math.random() < .5, v = vx ? pdx(ts, x0, y0) : pdy(ts, x0, y0);
    return { chk: { k: 'pd', f: pxyS(ts), v: vx ? 'x' : 'y', at: [x0, y0] }, q: X`$f(x,y)=${pxyT(ts)}$. Find $\frac{\partial f}{\partial ${vx ? 'x' : 'y'}}$ at $(${x0},${y0})$.`, a: A.num(v), steps: [X`Differentiate each term in $${vx ? 'x' : 'y'}$, holding $${vx ? 'y' : 'x'}$ constant.`, X`Substitute $(${x0},${y0})$: $${v}$.`] }; } });

add({ id: 'c2-grad', n: 'Gradient and directional derivatives', c: 'calc2', pre: ['c2-partial', 'dot'],
  idea: X`$\nabla f=\left(f_x,f_y\right)$ points in the direction of steepest increase. The rate of change in the unit direction $\mathbf u$ is $D_{\mathbf u}f=\nabla f\cdot\mathbf u$.`,
  why: [X`Why is $\nabla f$ the direction of steepest ascent?`, [X`$D_{\mathbf u}f=|\nabla f|\cos\theta$, which is largest when $\mathbf u$ points along $\nabla f$`, 'Because it has the largest components', 'By definition, with no reason'], 0],
  gen() { const ts = polyXY(), x0 = nz(-2, 2), y0 = nz(-2, 2), g = [pdx(ts, x0, y0), pdy(ts, x0, y0)];
    if (Math.random() < .5) return { chk: { k: 'grad', f: pxyS(ts), at: [x0, y0] }, q: X`$f(x,y)=${pxyT(ts)}$. Find $\nabla f(${x0},${y0})$.`, a: A.list(g, vt(g)), steps: [X`$f_x(${x0},${y0})=${g[0]}$, $f_y(${x0},${y0})=${g[1]}$.`] };
    const [p, q, h] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10]]), u = [p * pick([1, -1]), q * pick([1, -1])];
    return { q: X`$f(x,y)=${pxyT(ts)}$. Find the directional derivative at $(${x0},${y0})$ in the direction of $${vt(u)}$.`, a: A.fr(g[0] * u[0] + g[1] * u[1], h), steps: [X`$\nabla f=${vt(g)}$; unit vector $\frac1{${h}}${vt(u)}$.`, X`$D_{\mathbf u}f=\frac{${g[0]}\cdot${pn(u[0])}+${pn(g[1])}\cdot${pn(u[1])}}{${h}}=${ft(g[0] * u[0] + g[1] * u[1], h)}$.`] }; } });

add({ id: 'c2-hessian', n: 'Classifying critical points', c: 'calc2', pre: ['c2-grad', 'det2', 'nature'],
  idea: X`At a critical point ($\nabla f=\mathbf0$) use $D=f_{xx}f_{yy}-f_{xy}^2$: $D>0,\ f_{xx}>0$ minimum; $D>0,\ f_{xx}<0$ maximum; $D<0$ saddle; $D=0$ inconclusive.`,
  why: [X`What does $D<0$ tell you geometrically?`, ['The surface curves up in one direction and down in another: a saddle', 'The point is a maximum', 'The test is inconclusive'], 0],
  gen() { let a, b, c; do { a = nz(-4, 4); b = rnd(-5, 5); c = nz(-4, 4); } while (4 * a * c - b * b === 0); const x0 = rnd(-3, 3), y0 = rnd(-3, 3), d = -(2 * a * x0 + b * y0), e = -(b * x0 + 2 * c * y0), D = 4 * a * c - b * b, k = D < 0 ? 2 : a > 0 ? 0 : 1;
    const ts = [[a, 2, 0], [b, 1, 1], [c, 0, 2], [d, 1, 0], [e, 0, 1]].filter(t => t[0]);
    return { q: X`Classify the critical point of $f(x,y)=${pxyT(ts)}$.`, a: A.mc(['A local minimum', 'A local maximum', 'A saddle point'], k), steps: [X`$\nabla f=\mathbf0$ at $(${x0},${y0})$.`, X`$f_{xx}=${2 * a}$, $f_{yy}=${2 * c}$, $f_{xy}=${b}$, so $D=${2 * a}\cdot${pn(2 * c)}-${pn(b)}^2=${D}$.`, `So it is ${['a local minimum', 'a local maximum', 'a saddle point'][k]}.`] }; } });

add({ id: 'c2-double', n: 'Double integrals', c: 'calc2', pre: ['integ-def', 'c2-partial'],
  idea: X`Integrate the inner integral treating the outer variable as constant, then integrate the result. For a region like $0\le y\le x\le a$, the inner limits depend on the outer variable.`,
  why: [X`For $0\le y\le x\le a$, why is the inner $y$-integral from 0 to $x$?`, [X`For each fixed x, the region's vertical strip runs from y = 0 up to y = x`, 'Because x is always larger', 'Limits are always 0 to the outer variable'], 0],
  gen() { const m = rnd(0, 2), n = rnd(0, 2), a = rnd(1, 3), xt = m ? (m === 1 ? 'x' : `x^{${m}}`) : '', yt = n ? (n === 1 ? 'y' : `y^{${n}}`) : '', ig = (xt + yt) || '1';
    if (Math.random() < .5) { const b = rnd(1, 3), [N, D] = red(a ** (m + 1) * b ** (n + 1), (m + 1) * (n + 1));
      return { chk: { k: 'quad2', f: `x^${m}*y^${n}`, a: 0, b: a, lo: '0', hi: `${b}` }, q: X`Evaluate $\displaystyle\int_0^{${a}}\!\!\int_0^{${b}}${ig}\,dy\,dx$.`, a: A.fr(N, D), steps: [X`Inner: $\int_0^{${b}}${yt || '1'}\,dy=${ft(b ** (n + 1), n + 1)}$.`, X`Outer: $${ft(b ** (n + 1), n + 1)}\int_0^{${a}}${xt || '1'}\,dx=${ft(N, D)}$.`] }; }
    const [N, D] = red(a ** (m + n + 2), (n + 1) * (m + n + 2));
    return { chk: { k: 'quad2', f: `x^${m}*y^${n}`, a: 0, b: a, lo: '0', hi: 'x' }, q: X`Evaluate $\displaystyle\iint_R ${ig}\,dA$ where $R=\{0\le y\le x\le ${a}\}$.`, a: A.fr(N, D), steps: [X`$\int_0^{${a}}\int_0^{x}${ig}\,dy\,dx$; inner gives $${cf(1, n + 1)}x^{${m + n + 1}}$.`, X`Outer: $\frac{${a}^{${m + n + 2}}}{${(n + 1) * (m + n + 2)}}=${ft(N, D)}$.`] }; } });

add({ id: 'c2-jacobian', n: 'Change of variables and Jacobians', c: 'calc2', pre: ['c2-double', 'det2', 'radians'],
  idea: X`Under $(u,v)\mapsto(x,y)$, areas scale by $|J|=\left|\det\frac{\partial(x,y)}{\partial(u,v)}\right|$. In polar coordinates $dA=r\,dr\,d\theta$. Type pi for $\pi$.`,
  why: [X`Where does the extra $r$ in $r\,dr\,d\theta$ come from?`, [X`A small polar patch has sides $dr$ and $r\,d\theta$, so its area is $r\,dr\,d\theta$; this is the Jacobian`, 'It is a convention', X`From $x^2+y^2=r^2$`], 0],
  gen() { if (Math.random() < .5) { const R = rnd(1, 3), k = rnd(0, 3), [N, D] = red(R ** (2 * k + 2), k + 1);
      return { q: X`Evaluate $\displaystyle\iint_{x^2+y^2\le${R * R}}(x^2+y^2)^{${k}}\,dA$ using polar coordinates.`.replace('(x^2+y^2)^{0}', '1'), a: A.num(N * Math.PI / D, tpi(N, D), spi(N, D)), steps: [X`$\int_0^{2\pi}\int_0^{${R}}r^{${2 * k}}\cdot r\,dr\,d\theta$.`, X`$=2\pi\cdot\frac{${R}^{${2 * k + 2}}}{${2 * k + 2}}=${tpi(N, D)}$.`] }; }
    let a, b, c, d; do { a = rnd(-4, 4); b = rnd(-4, 4); c = rnd(-4, 4); d = rnd(-4, 4); } while (!(a * d - b * c)); const J = a * d - b * c, ar = rnd(1, 4);
    return { q: X`The map $x=${lin3([a, b], ['u', 'v'])},\ y=${lin3([c, d], ['u', 'v'])}$ sends a region of area ${ar} in the $uv$-plane to a region in the $xy$-plane. What is its area?`, a: A.num(Math.abs(J) * ar), steps: [X`$J=\det${mt([[a, b], [c, d]])}=${J}$.`, X`Area scales by $|J|=${Math.abs(J)}$: $${Math.abs(J) * ar}$.`] }; } });

/* ---------- Linear algebra II ---------- */
add({ id: 'l2-gauss', n: 'Gaussian elimination', c: 'lin2', pre: ['sim-eq', 'det3'],
  idea: X`Write the augmented matrix $[A\mid\mathbf b]$, use row operations to reach echelon form (zeros below each pivot), then back-substitute from the last row up. Enter x, y, z.`,
  why: ['Why do row operations not change the solution set?', ['Each is reversible and replaces equations by combinations that hold exactly when the originals hold', 'Because the determinant stays the same', 'They do change it, slightly'], 0],
  gen() { let M_; do M_ = rm(3, -3, 3); while (!math_det3(M_)); const s = [nz(-4, 4), nz(-4, 4), nz(-4, 4)], b = M_.map(r => dot(r, s));
    return { chk: { k: 'solve', A: M_, b }, q: X`Solve $${M_.map((r, i) => lin3(r) + '=' + b[i]).join(',\\quad ')}$.`, a: A.list(s, X`x=${s[0]},\ y=${s[1]},\ z=${s[2]}`, s.join(', ')), steps: ['Form the augmented matrix and eliminate below the first pivot, then the second.', X`Back-substitute: $z=${s[2]}$, $y=${s[1]}$, $x=${s[0]}$.`] }; } });
function math_det3(m) { return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]); }

const lowRank = () => { const r = rnd(1, 3), L = Array.from({ length: 3 }, () => Array.from({ length: r }, () => rnd(-2, 2))), R_ = Array.from({ length: r }, () => Array.from({ length: 4 }, () => rnd(-2, 2))), M_ = L.map(row => R_[0].map((_, j) => row.reduce((s, x, k) => s + x * R_[k][j], 0))); return M_.every(r => r.every(x => !x)) ? lowRank() : M_; };
add({ id: 'l2-rank', n: 'Rank of a matrix', c: 'lin2', pre: ['l2-gauss'],
  idea: X`The rank is the number of pivots (non-zero rows) in echelon form: the dimension of the column space, which equals the dimension of the row space.`,
  why: ['What does rank tell you about the columns?', ['The maximum number of linearly independent columns', 'The number of columns', 'The largest entry'], 0],
  gen() { const M_ = lowRank(), r = rankOf(M_); return { chk: { k: 'rank', M: M_ }, q: X`Find the rank of $${mt(M_)}$.`, a: A.num(r), steps: [`Row reduce to echelon form.`, `There ${r === 1 ? 'is' : 'are'} ${r} non-zero row${r === 1 ? '' : 's'}, so the rank is ${r}.`] }; } });

add({ id: 'l2-nullity', n: 'Rank–nullity', c: 'lin2', pre: ['l2-rank'],
  idea: X`For an $m\times n$ matrix, $\operatorname{rank}A+\dim\ker A=n$ (the number of columns). Each free variable in echelon form contributes one dimension to the null space.`,
  why: ['Why does the number of columns appear in rank–nullity?', ['Each column is a variable; variables are either pivot variables (rank) or free variables (nullity)', 'Because the matrix is square', 'It is the number of rows'], 0],
  gen() { const M_ = lowRank(), r = rankOf(M_); return { chk: { k: 'rank', M: M_, nullity: true }, q: X`Find the dimension of the null space of $${mt(M_)}$.`, a: A.num(4 - r), steps: [X`Rank $=${r}$.`, X`Nullity $=4-${r}=${4 - r}$.`] }; } });

add({ id: 'l2-eigvec', n: 'Eigenvectors', c: 'lin2', pre: ['eigen', 'l2-gauss'],
  idea: X`For each eigenvalue $\lambda$, solve $(A-\lambda I)\mathbf v=\mathbf0$. The rows are dependent, so one row is enough: if it is $(p,\ q)$, then $\mathbf v=(q,\ -p)$ works. Any non-zero multiple is accepted.`,
  why: [X`Why is $A-\lambda I$ guaranteed to have a non-zero null vector?`, [X`$\lambda$ is a root of $\det(A-\lambda I)=0$, so the matrix is singular`, 'Every matrix has a null vector', 'Because eigenvectors are unit vectors'], 0],
  gen() { const { l1, l2, M: M_ } = eigMat(), lam = Math.random() < .5 ? l1 : l2, r0 = [M_[0][0] - lam, M_[0][1]], r1 = [M_[1][0], M_[1][1] - lam], row = (r0[0] || r0[1]) ? r0 : r1, v = [row[1], -row[0]], g = gcd(v[0], v[1]) || 1, w = v.map(x => x / g);
    return { chk: { k: 'eigvec', A: M_, lam }, q: X`$A=${mt(M_)}$ has eigenvalue $${lam}$. Find a corresponding eigenvector.`, a: A.dir(w), steps: [X`$A-${pn(lam)}I=${mt([r0, r1])}$.`, X`From the row $(${row.join(',')})$: $\mathbf v=${vt(w)}$ (or any multiple).`] }; },
  proofs: [{ s: X`Let $A\mathbf u=\lambda\mathbf u$ and $A\mathbf v=\mu\mathbf v$ with $\mathbf u,\mathbf v\neq\mathbf0$ and $\lambda\neq\mu$. Prove $\mathbf u$ and $\mathbf v$ are linearly independent.`, m: X`Suppose $a\mathbf u+b\mathbf v=\mathbf0$. Apply $A$: $a\lambda\mathbf u+b\mu\mathbf v=\mathbf0$. Subtract $\lambda$ times the first equation: $b(\mu-\lambda)\mathbf v=\mathbf0$. Since $\mu\neq\lambda$ and $\mathbf v\neq\mathbf0$, $b=0$. Then $a\mathbf u=\mathbf0$ with $\mathbf u\neq\mathbf0$ gives $a=0$.`, r: ['Starts from a general linear combination equal to zero', 'Applies A to get a second equation', 'Eliminates one vector using λ ≠ μ to get b = 0', 'Deduces a = 0'] }] });

add({ id: 'l2-diag', n: 'Diagonalisation and matrix powers', c: 'lin2', pre: ['l2-eigvec', 'inv2', 'mat-mul'],
  idea: X`If $A=PDP^{-1}$ with $D$ diagonal (eigenvalues) and $P$ the eigenvectors as columns, then $A^n=PD^nP^{-1}$, and $\operatorname{tr}A^n=\sum\lambda_i^n$.`,
  why: [X`Why is $A^n=PD^nP^{-1}$?`, [X`In $(PDP^{-1})^n$ each inner $P^{-1}P$ cancels to $I$`, 'Because diagonal matrices commute with everything', 'It is only approximately true'], 0],
  gen() { const { l1, l2, M: M_, P: P_ } = eigMat(), n = rnd(3, 5);
    if (Math.random() < .5) return { q: X`$A=${mt(M_)}$ has eigenvalues $${l1}$ and $${l2}$. Find $\operatorname{tr}(A^{${n}})$.`, a: A.num(l1 ** n + l2 ** n), steps: [X`$\operatorname{tr}A^{${n}}=\lambda_1^{${n}}+\lambda_2^{${n}}$.`, X`$=${pn(l1)}^{${n}}+${pn(l2)}^{${n}}=${l1 ** n + l2 ** n}$.`] };
    const R_ = powM(M_, n); return { chk: { k: 'pow', A: M_, n }, q: X`$A=${mt(M_)}=PDP^{-1}$ with $P=${mt(P_)}$, $D=${mt([[l1, 0], [0, l2]])}$. Find $A^{${n}}$.`, a: A.list(R_.flat(), mt(R_)), steps: [X`$D^{${n}}=${mt([[l1 ** n, 0], [0, l2 ** n]])}$, $P^{-1}=${mt(inv2i(P_))}$.`, X`$A^{${n}}=PD^{${n}}P^{-1}=${mt(R_)}$.`] }; } });

add({ id: 'l2-proj', n: 'Orthogonal projection', c: 'lin2', pre: ['dot', 'vec-mag'],
  idea: X`$\operatorname{proj}_{\mathbf v}\mathbf u=\frac{\mathbf u\cdot\mathbf v}{\mathbf v\cdot\mathbf v}\mathbf v$. The remainder $\mathbf u-\operatorname{proj}_{\mathbf v}\mathbf u$ is perpendicular to $\mathbf v$.`,
  why: ['Why divide by v · v rather than |v|?', ['The formula multiplies by v again, so one |v| is needed for the unit direction and another for the component', 'To make it dimensionless', 'Because v is a unit vector'], 0],
  gen() { const n = pick([2, 3]); let u, v; do { u = rv(n); v = rv(n).map(x => Math.max(-4, Math.min(4, x))); } while (!dot(v, v) || !dot(u, v)); const k = Q(dot(u, v), dot(v, v)), r = v.map(x => qm(k, Q(x)));
    return { q: X`Find the projection of $${vt(u)}$ onto $${vt(v)}$.`, a: listQ(r, true, vt(r.map(qt))), steps: [X`$\mathbf u\cdot\mathbf v=${dot(u, v)}$, $\mathbf v\cdot\mathbf v=${dot(v, v)}$.`, X`$${qt(k)}${vt(v)}=${vt(r.map(qt))}$.`] }; },
  proofs: [{ s: X`Prove that $\mathbf u-\operatorname{proj}_{\mathbf v}\mathbf u$ is orthogonal to $\mathbf v$ (for $\mathbf v\neq\mathbf0$).`, m: X`$\left(\mathbf u-\frac{\mathbf u\cdot\mathbf v}{\mathbf v\cdot\mathbf v}\mathbf v\right)\cdot\mathbf v=\mathbf u\cdot\mathbf v-\frac{\mathbf u\cdot\mathbf v}{\mathbf v\cdot\mathbf v}(\mathbf v\cdot\mathbf v)=0$.`, r: ['Takes the dot product of the difference with v', 'Uses linearity of the dot product', 'Simplifies to 0'] }] });

add({ id: 'l2-gs', n: 'Gram–Schmidt', c: 'lin2', pre: ['l2-proj'],
  idea: X`To make $\mathbf v_2$ orthogonal to $\mathbf v_1$, subtract its projection: $\mathbf u_2=\mathbf v_2-\frac{\mathbf v_2\cdot\mathbf v_1}{\mathbf v_1\cdot\mathbf v_1}\mathbf v_1$. Normalise at the end if you want an orthonormal basis. Any non-zero multiple of $\mathbf u_2$ is accepted.`,
  why: ['Why does Gram–Schmidt keep the same span?', ['Each new vector is the old one minus a combination of earlier ones, which is reversible', 'Because the vectors are normalised', 'It changes the span'], 0],
  gen() { let v1, v2; do { v1 = rv(3).map(x => Math.max(-3, Math.min(3, x))); v2 = rv(3).map(x => Math.max(-3, Math.min(3, x))); } while (!dot(v1, v1) || cross(v1, v2).every(x => !x) || !dot(v1, v2)); const k = Q(dot(v2, v1), dot(v1, v1)), u = v2.map((x, i) => qs(Q(x), qm(k, Q(v1[i])))), L = u.reduce((s, q) => lcm(s, q[1]), 1), w = u.map(q => q[0] * L / q[1]), g = w.reduce((s, x) => gcd(s, x), 0) || 1;
    return { chk: { k: 'gs', v1, v2 }, q: X`Apply Gram–Schmidt to $\mathbf v_1=${vt(v1)}$, $\mathbf v_2=${vt(v2)}$: find $\mathbf u_2$ orthogonal to $\mathbf v_1$ (unnormalised).`, a: A.dir(w.map(x => x / g), vt(u.map(qt))), steps: [X`$\frac{\mathbf v_2\cdot\mathbf v_1}{\mathbf v_1\cdot\mathbf v_1}=${qt(k)}$.`, X`$\mathbf u_2=${vt(v2)}-${qt(k)}${vt(v1)}=${vt(u.map(qt))}$.`] }; } });

add({ id: 'l2-lsq', n: 'Least squares', c: 'lin2', pre: ['l2-proj', 'inv2', 'mean-median'],
  idea: X`The best-fit line $y=mx+c$ minimises $\sum(y_i-mx_i-c)^2$. Solve the normal equations $A^\top A\,\boldsymbol\beta=A^\top\mathbf y$, or use $m=\frac{n\sum xy-\sum x\sum y}{n\sum x^2-(\sum x)^2}$, $c=\bar y-m\bar x$. Enter m, c.`,
  why: [X`Geometrically, what does least squares do?`, [X`It projects $\mathbf y$ onto the column space of $A$, the closest point to $\mathbf y$ that a line can produce`, 'It passes the line through as many points as possible', 'It minimises the largest error'], 0],
  gen() { let xs; do xs = Array.from({ length: 4 }, () => rnd(0, 6)); while (new Set(xs).size < 4); const ys = xs.map(() => rnd(-3, 9)), n = 4, Sx = xs.reduce((a, b) => a + b), Sy = ys.reduce((a, b) => a + b), Sxy = xs.reduce((s, x, i) => s + x * ys[i], 0), Sxx = xs.reduce((s, x) => s + x * x, 0), m = Q(n * Sxy - Sx * Sy, n * Sxx - Sx * Sx), c = qs(Q(Sy, n), qm(m, Q(Sx, n)));
    return { chk: { k: 'lsq', xs, ys }, q: X`Find the least-squares line $y=mx+c$ through $${xs.map((x, i) => `(${x},${ys[i]})`).join(',\\ ')}$. Enter $m, c$.`, a: listQ([m, c], true, X`m=${qt(m)},\ c=${qt(c)}`), steps: [X`$\sum x=${Sx}$, $\sum y=${Sy}$, $\sum xy=${Sxy}$, $\sum x^2=${Sxx}$.`, X`$m=\frac{4\cdot${Sxy}-${Sx}\cdot${Sy}}{4\cdot${Sxx}-${Sx}^2}=${qt(m)}$.`, X`$c=\bar y-m\bar x=${qt(c)}$.`] }; } });

add({ id: 'l2-posdef', n: 'Definiteness of symmetric matrices', c: 'lin2', pre: ['eigen'],
  idea: X`A symmetric matrix is positive definite if all eigenvalues are positive ($\mathbf x^\top A\mathbf x>0$ for $\mathbf x\neq\mathbf0$). For $\begin{pmatrix}a&b\\b&c\end{pmatrix}$: $a>0$ and $\det>0$ means positive definite; $\det<0$ means indefinite; $\det=0$ means semidefinite.`,
  why: ['Why does det < 0 mean indefinite for a 2×2 symmetric matrix?', ['det is the product of the two eigenvalues, so they have opposite signs', 'Because a is negative', 'Because the trace is zero'], 0],
  gen() { let a, b, c; if (Math.random() < .25) { const k = nz(-2, 2), m = rnd(1, 3), n = rnd(1, 3); a = k * m * m; c = k * n * n; b = k * m * n * pick([1, -1]); } else do { a = nz(-6, 6); b = rnd(-5, 5); c = nz(-6, 6); } while (a * c - b * b === 0);
    const D = a * c - b * b, k = D > 0 ? (a > 0 ? 0 : 1) : D < 0 ? 2 : (a + c > 0 ? 3 : 4);
    return { q: X`Classify the symmetric matrix $${mt([[a, b], [b, c]])}$.`, a: A.mc(['Positive definite', 'Negative definite', 'Indefinite', 'Positive semidefinite (not definite)', 'Negative semidefinite (not definite)'], k), steps: [X`$\det=${a}\cdot${pn(c)}-${pn(b)}^2=${D}$, $a=${a}$, trace $=${a + c}$.`, ['Both eigenvalues positive.', 'Both eigenvalues negative.', 'Eigenvalues of opposite sign.', 'One eigenvalue is zero, the other positive.', 'One eigenvalue is zero, the other negative.'][k]] }; } });

add({ id: 'l2-svd', n: 'Singular values', c: 'lin2', pre: ['l2-diag', 'l2-posdef'],
  idea: X`The singular values of $A$ are the square roots of the eigenvalues of $A^\top A$. They measure how much $A$ stretches space along its principal directions: $A=U\Sigma V^\top$. Enter both, to 3 d.p. or exactly.`,
  why: [X`Why use $A^\top A$ rather than $A$?`, [X`$A^\top A$ is symmetric positive semidefinite, so its eigenvalues are real and non-negative, and $|A\mathbf x|^2=\mathbf x^\top A^\top A\mathbf x$`, X`Because $A^\top A=I$`, 'The eigenvalues of A are the singular values'], 0],
  gen() { let M_, s1, s2;
    if (Math.random() < .5) { const [a, b] = pick([[3, 4], [4, 3], [5, 12], [6, 8], [0, 2], [1, 0]]).map(v => v * pick([1, -1])), k = nz(-3, 3), h = Math.hypot(a, b); M_ = [[a, -k * b], [b, k * a]]; s1 = h; s2 = Math.abs(k) * h; }
    else { M_ = rm(2, -4, 4); const AtA = [[M_[0][0] ** 2 + M_[1][0] ** 2, M_[0][0] * M_[0][1] + M_[1][0] * M_[1][1]], [0, M_[0][1] ** 2 + M_[1][1] ** 2]], T = AtA[0][0] + AtA[1][1], Dt = det2(M_) ** 2, s = Math.sqrt(Math.max(0, T * T - 4 * Dt)); s1 = Math.sqrt((T + s) / 2); s2 = Math.sqrt(Math.max(0, (T - s) / 2)); }
    const AtA = mul([[M_[0][0], M_[1][0]], [M_[0][1], M_[1][1]]], M_);
    return { chk: { k: 'svd', A: M_ }, q: X`Find the singular values of $${mt(M_)}$.`, a: A.list([s1, s2], `${s1.toFixed(3)},\\ ${s2.toFixed(3)}`, `${s1.toFixed(4)}, ${s2.toFixed(4)}`, false, .0006), steps: [X`$A^\top A=${mt(AtA)}$.`, X`Its eigenvalues are $${(s1 * s1).toFixed(3)}$ and $${(s2 * s2).toFixed(3)}$; take square roots: $${s1.toFixed(3)}$, $${s2.toFixed(3)}$.`] }; } });

add({ id: 'l2-detprop', n: 'Properties of determinants', c: 'lin2', pre: ['det3', 'inv2'],
  idea: X`For $n\times n$ matrices: $\det(AB)=\det A\det B$, $\det(A^\top)=\det A$, $\det(A^{-1})=\frac1{\det A}$, $\det(kA)=k^n\det A$.`,
  why: [X`Why is $\det(kA)=k^n\det A$ and not $k\det A$?`, ['Scaling the matrix scales each of the n rows, and each row scaling multiplies the determinant by k', 'Because determinants are quadratic', 'It is k det A'], 0],
  gen() { const n = pick([2, 3]), d = nz(-5, 5), e = nz(-5, 5), k = pick([2, 3, -1, -2]), f = rnd(0, 2);
    if (f === 0) { const [p, q] = red(k ** n * d, e); return { q: X`$A$ and $B$ are $${n}\times${n}$ with $\det A=${d}$, $\det B=${e}$. Find $\det\left(${k}A^\top B^{-1}\right)$.`, a: A.fr(p, q), steps: [X`$${pn(k)}^{${n}}\cdot${pn(d)}\cdot\frac1{${e}}=${ft(p, q)}$.`] }; }
    if (f === 1) return { q: X`$\det A=${d}$ and $\det B=${e}$ ($${n}\times${n}$). Find $\det(A^2B^3)$.`, a: A.num(d * d * e ** 3), steps: [X`$${pn(d)}^2\cdot${pn(e)}^3=${d * d * e ** 3}$.`] };
    return { q: X`$A$ is $${n}\times${n}$ with $\det A=${d}$. Find $\det\left((${k}A)^{-1}\right)$.`, a: A.fr(1, k ** n * d), steps: [X`$\det(${k}A)=${pn(k)}^{${n}}\cdot${pn(d)}=${k ** n * d}$.`, X`Inverse: $${ft(1, k ** n * d)}$.`] }; } });

add({ id: 'l2-basis', n: 'Coordinates in a basis', c: 'lin2', pre: ['inv2', 'mat-solve'],
  idea: X`The coordinates of $\mathbf v$ in a basis $\{\mathbf b_1,\mathbf b_2\}$ are the $c_1,c_2$ with $c_1\mathbf b_1+c_2\mathbf b_2=\mathbf v$: solve $B\mathbf c=\mathbf v$ where $B$ has the basis vectors as columns. Enter c1, c2.`,
  why: ['Why are the coordinates in a basis unique?', ['Basis vectors are linearly independent, so B is invertible', 'Because there are two of them', 'They are not unique'], 0],
  gen() { let b1, b2; do { b1 = rv(2).map(x => Math.max(-4, Math.min(4, x))); b2 = rv(2).map(x => Math.max(-4, Math.min(4, x))); } while (b1[0] * b2[1] - b1[1] * b2[0] === 0); const c = [nz(-4, 4), nz(-4, 4)], v = [c[0] * b1[0] + c[1] * b2[0], c[0] * b1[1] + c[1] * b2[1]];
    return { q: X`Find the coordinates of $${vt(v)}$ in the basis $\left\{${vt(b1)},${vt(b2)}\right\}$.`, a: A.list(c, X`c_1=${c[0]},\ c_2=${c[1]}`, c.join(', ')), steps: [X`Solve $${mt([[b1[0], b2[0]], [b1[1], b2[1]]])}\mathbf c=${vt(v)}$.`, X`$\mathbf c=${vt(c)}$.`] }; } });

/* ---------- Probability II ---------- */
add({ id: 'p2-pdf', n: 'Probability density functions', c: 'prob2', pre: ['integ-def', 'expect'],
  idea: X`A pdf satisfies $f\ge0$ and $\int f=1$; probabilities are areas: $P(a\le X\le b)=\int_a^bf$. Use $\int=1$ to find unknown constants.`,
  why: ['Why can a pdf take values bigger than 1?', ['Only areas are probabilities; a density can be large on a short interval', 'It cannot', 'Because probabilities can exceed 1 for continuous variables'], 0],
  gen() { const n = rnd(1, 3), a = rnd(1, 3), [kn, kd] = red(n + 1, a ** (n + 1));
    if (Math.random() < .5) return { chk: { k: 'quad', f: `(${kn}/${kd})*x^${n}`, a: 0, b: a, v: 1 }, q: X`$f(x)=kx^{${n}}$ on $[0,${a}]$ (zero elsewhere) is a pdf. Find $k$.`, a: A.fr(kn, kd), steps: [X`$\int_0^{${a}}kx^{${n}}dx=k\frac{${a}^{${n + 1}}}{${n + 1}}=1$.`, X`$k=${ft(kn, kd)}$.`] };
    const b = rnd(1, a * 2 - 1) / 2, [pn_, pd] = red(Math.round((2 * b) ** (n + 1)), (2 * a) ** (n + 1));
    if (b >= a) return this.gen();
    return { chk: { k: 'quad', f: `(${kn}/${kd})*x^${n}`, a: 0, b }, q: X`$X$ has pdf $f(x)=${ft(kn, kd)}x^{${n}}$ on $[0,${a}]$. Find $P(X\le${ft(2 * b, 2)})$.`, a: A.fr(pn_, pd), steps: [X`$\int_0^{${ft(2 * b, 2)}}${ft(kn, kd)}x^{${n}}dx=\left(\frac{${ft(2 * b, 2)}}{${a}}\right)^{${n + 1}}$.`, X`$=${ft(pn_, pd)}$.`] }; } });

add({ id: 'p2-cexp', n: 'Mean and variance of continuous variables', c: 'prob2', pre: ['p2-pdf', 'variance'],
  idea: X`$E[X]=\int xf(x)\,dx$, $E[X^2]=\int x^2f(x)\,dx$, $\operatorname{Var}X=E[X^2]-E[X]^2$.`,
  why: [X`Why is $E[X]$ an integral of $xf(x)$?`, ['It is the continuous version of summing value × probability', 'Because f is the derivative of x', 'It is the area under f'], 0],
  gen() { const n = rnd(1, 3), a = rnd(1, 3), E = Q((n + 1) * a, n + 2), E2 = Q((n + 1) * a * a, n + 3), V = qs(E2, qm(E, E)), [kn, kd] = red(n + 1, a ** (n + 1));
    if (Math.random() < .5) return { chk: { k: 'quad', f: `(${kn}/${kd})*x^${n + 1}`, a: 0, b: a }, q: X`$X$ has pdf $${ft(kn, kd)}x^{${n}}$ on $[0,${a}]$. Find $E[X]$.`, a: A.fr(...E), steps: [X`$E[X]=\int_0^{${a}}${ft(kn, kd)}x^{${n + 1}}dx=${qt(E)}$.`] };
    return { q: X`$X$ has pdf $${ft(kn, kd)}x^{${n}}$ on $[0,${a}]$. Find $\operatorname{Var}(X)$.`, a: A.fr(...V), steps: [X`$E[X]=${qt(E)}$, $E[X^2]=${qt(E2)}$.`, X`$\operatorname{Var}=${qt(E2)}-\left(${qt(E)}\right)^2=${qt(V)}$.`] }; } });

add({ id: 'p2-normal', n: 'The normal distribution', c: 'prob2', pre: ['p2-pdf', 'exp-eq'],
  idea: X`Standardise: $Z=\frac{X-\mu}{\sigma}\sim N(0,1)$, then $P(X<x)=\Phi\left(\frac{x-\mu}\sigma\right)$. Use a calculator's normal CDF. About 68%, 95%, 99.7% lie within 1, 2, 3 standard deviations. Give 4 d.p.`,
  why: ['Why can every normal probability be found from the standard normal?', ['Shifting and scaling a normal variable gives another normal variable, so standardising maps any N(μ, σ²) to N(0, 1)', 'Because all normal curves are identical', 'Only for μ = 0'], 0],
  gen() { const mu = pick([50, 100, 20, 70, 0]), s = pick([2, 4, 5, 10, 15]), z = rnd(-25, 25) / 10;
    if (Math.random() < .6) { const x = mu + z * s, v = NCDF(z); return { chk: { k: 'ncdf', z, v }, q: X`$X\sim N(${mu},${s}^2)$. Find $P(X<${+x.toFixed(2)})$ to 4 d.p.`, a: A.dp(v, 4), steps: [X`$z=\frac{${+x.toFixed(2)}-${mu}}{${s}}=${z}$.`, X`$\Phi(${z})\approx${v.toFixed(4)}$.`] }; }
    const z2 = Math.min(3, z + rnd(5, 20) / 10), v = NCDF(z2) - NCDF(z);
    return { q: X`$X\sim N(${mu},${s}^2)$. Find $P(${+(mu + z * s).toFixed(2)}<X<${+(mu + z2 * s).toFixed(2)})$ to 4 d.p.`, a: A.dp(v, 4), steps: [X`$z$-values: $${z}$ and $${+z2.toFixed(1)}$.`, X`$\Phi(${+z2.toFixed(1)})-\Phi(${z})\approx${v.toFixed(4)}$.`] }; } });

add({ id: 'p2-poisson', n: 'The Poisson distribution', c: 'prob2', pre: ['binomial', 'exp-eq'],
  idea: X`Counts of independent events at a constant rate: $P(X=k)=\frac{e^{-\lambda}\lambda^k}{k!}$, with mean and variance both $\lambda$. It is the limit of $B(n,p)$ with $np=\lambda$ as $n\to\infty$.`,
  why: [X`Why is the Poisson a limit of the binomial?`, [X`Splitting time into n tiny slots with probability λ/n each, and letting n grow, gives exactly this distribution`, 'Because both are discrete', 'They are unrelated'], 0],
  gen() { const l = pick([1, 2, 3, 4, 1.5, 2.5, 0.5]), k = rnd(0, 6), v = Math.exp(-l) * l ** k / fact(k);
    return { q: X`$X\sim\text{Po}(${l})$. Find $P(X=${k})$ to 4 d.p.`, a: A.dp(v, 4), steps: [X`$\frac{e^{-${l}}\,${l}^{${k}}}{${k}!}$.`, X`$\approx${v.toFixed(4)}$.`] }; } });

add({ id: 'p2-cov', n: 'Covariance', c: 'prob2', pre: ['variance'],
  idea: X`$\operatorname{Cov}(X,Y)=E[XY]-E[X]E[Y]$. Independence implies zero covariance, but zero covariance does not imply independence. $\rho=\frac{\operatorname{Cov}}{\sigma_X\sigma_Y}$.`,
  why: ['Why does zero covariance not imply independence?', ['Covariance only detects linear relationships; Y = X² with X symmetric about 0 has zero covariance but full dependence', 'It does imply independence', 'Because variances can be zero'], 0],
  gen() { let p; do p = Array.from({ length: 4 }, () => rnd(0, 6)); while (p.reduce((a, b) => a + b) !== 10 || p.every(x => x)); const [p00, p01, p10, p11] = p, px = p10 + p11, py = p01 + p11, c = Q(10 * p11 - px * py, 100);
    return { q: X`$X,Y\in\{0,1\}$ with $P(0,0)=${p00 / 10}$, $P(0,1)=${p01 / 10}$, $P(1,0)=${p10 / 10}$, $P(1,1)=${p11 / 10}$ (as $P(X=x,Y=y)$). Find $\operatorname{Cov}(X,Y)$.`, a: A.fr(...c), steps: [X`$E[XY]=P(1,1)=${p11 / 10}$, $E[X]=${px / 10}$, $E[Y]=${py / 10}$.`, X`$${p11 / 10}-${px / 10}\cdot${py / 10}=${qv(c)}$.`] }; } });

add({ id: 'p2-condgauss', n: 'Conditioning a bivariate Gaussian', c: 'prob2', pre: ['p2-normal', 'p2-cov'],
  idea: X`If $(X,Y)$ is bivariate normal, then $Y\mid X=x$ is normal with mean $\mu_Y+\rho\frac{\sigma_Y}{\sigma_X}(x-\mu_X)$ and variance $\sigma_Y^2(1-\rho^2)$. This is the core of Kalman filtering. Enter mean, variance.`,
  why: ['Why does the conditional variance not depend on the observed x?', ['For Gaussians, observing X removes a fixed fraction ρ² of Y’s variance whatever value is seen', 'Because x is random', 'It does depend on x'], 0],
  gen() { const mx = rnd(0, 10), my = rnd(0, 20), sx = rnd(1, 5), sy = rnd(1, 5), r = pick([.5, -.5, .8, -.8, .6, .25]), x = mx + nz(-3, 3), m = my + r * sy / sx * (x - mx), v = sy * sy * (1 - r * r);
    return { q: X`$(X,Y)$ is bivariate normal with $\mu_X=${mx}$, $\mu_Y=${my}$, $\sigma_X=${sx}$, $\sigma_Y=${sy}$, $\rho=${r}$. Given $X=${x}$, find the mean and variance of $Y$.`, a: A.list([m, v], `${+m.toFixed(6)},\\ ${+v.toFixed(6)}`, `${+m.toFixed(8)}, ${+v.toFixed(8)}`), steps: [X`Mean: $${my}+${r}\cdot\frac{${sy}}{${sx}}(${x}-${mx})=${+m.toFixed(6)}$.`, X`Variance: $${sy * sy}(1-${r}^2)=${+v.toFixed(6)}$.`] }; } });

add({ id: 'p2-clt', n: 'Central limit theorem', c: 'prob2', pre: ['p2-normal', 'variance'],
  idea: X`The mean of $n$ independent samples with mean $\mu$ and sd $\sigma$ is approximately $N\left(\mu,\frac{\sigma^2}{n}\right)$ for large $n$, whatever the original distribution. The standard error is $\frac\sigma{\sqrt n}$. Give 4 d.p.`,
  why: ['Why does averaging shrink the spread by √n rather than n?', ['Variances of independent terms add, so the sum has variance nσ² and the mean has variance σ²/n', 'Because of rounding', 'It shrinks by n'], 0],
  gen() { const n = pick([25, 36, 49, 64, 100]), mu = rnd(10, 60), s = rnd(2, 12), se = s / Math.sqrt(n), z = rnd(5, 25) / 10, c = mu + z * se, v = 1 - NCDF(z);
    return { q: X`A population has mean ${mu} and standard deviation ${s}. For a sample of ${n}, estimate $P(\bar X>${+c.toFixed(3)})$ to 4 d.p.`, a: A.dp(v, 4), steps: [X`Standard error $=\frac{${s}}{\sqrt{${n}}}=${+se.toFixed(4)}$.`, X`$z=${z}$, so $1-\Phi(${z})\approx${v.toFixed(4)}$.`] }; } });

add({ id: 'p2-markov', n: 'Markov chains', c: 'prob2', pre: ['mat-mul', 'prob-cond', 'sim-eq'],
  idea: X`A transition matrix $P$ has rows summing to 1; $P_{ij}=P(\text{next}=j\mid\text{now}=i)$. $n$-step probabilities are entries of $P^n$. A stationary distribution solves $\boldsymbol\pi P=\boldsymbol\pi$ with entries summing to 1.`,
  why: [X`Why are $n$-step probabilities given by $P^n$?`, ['Matrix multiplication sums over every intermediate state, which is the law of total probability', 'By definition', 'Only for symmetric chains'], 0],
  gen() { const a = rnd(1, 9), b = rnd(1, 9), Pm = [[(10 - a) / 10, a / 10], [b / 10, (10 - b) / 10]];
    if (Math.random() < .5) return { q: X`A two-state chain has $P=${mt(Pm)}$. Find the stationary distribution $(\pi_1,\pi_2)$.`, a: listQ([Q(b, a + b), Q(a, a + b)], true, X`\left(${ft(b, a + b)},\ ${ft(a, a + b)}\right)`), steps: [X`Balance: $\pi_1\cdot${a / 10}=\pi_2\cdot${b / 10}$ with $\pi_1+\pi_2=1$.`, X`$\pi=\left(${ft(b, a + b)},${ft(a, a + b)}\right)$.`] };
    const v = Q((10 - a) * a + a * (10 - b), 100); return { q: X`A two-state chain has $P=${mt(Pm)}$. Starting in state 1, find the probability of being in state 2 after two steps.`, a: A.fr(...v), steps: [X`$(P^2)_{12}=P_{11}P_{12}+P_{12}P_{22}=${(10 - a) / 10}\cdot${a / 10}+${a / 10}\cdot${(10 - b) / 10}$.`, X`$=${qv(v)}$.`] }; } });

add({ id: 'p2-mle', n: 'Maximum likelihood estimation', c: 'prob2', pre: ['p2-poisson', 'stationary'],
  idea: X`Choose the parameter that makes the observed data most probable: maximise $\ln L(\theta)=\sum\ln f(x_i;\theta)$ by setting its derivative to zero. Bernoulli: $\hat p=\bar x$. Poisson: $\hat\lambda=\bar x$. Exponential: $\hat\lambda=\frac1{\bar x}$. Normal: $\hat\sigma^2=\frac1n\sum(x_i-\bar x)^2$.`,
  why: ['Why maximise the log-likelihood instead of the likelihood?', ['log is increasing, so the maximiser is the same, and products become sums that are easier to differentiate', 'Because likelihoods are negative', 'It gives a different but better answer'], 0],
  gen() { const f = rnd(0, 3), n = rnd(5, 8), xs = Array.from({ length: n }, () => f === 0 ? rnd(0, 1) : rnd(1, 9)), S = xs.reduce((a, b) => a + b), D = `$${xs.join(',\\ ')}$`;
    if (f === 0) return { q: `Bernoulli trials gave ${D}. Find the maximum likelihood estimate of p.`, a: A.fr(S, n), steps: [X`$\hat p=\frac{${S}}{${n}}=${ft(S, n)}$.`] };
    if (f === 1) return { q: `Poisson counts: ${D}. Find the maximum likelihood estimate of λ.`, a: A.fr(S, n), steps: [X`$\hat\lambda=\bar x=${ft(S, n)}$.`] };
    if (f === 2) return { q: `Exponential waiting times: ${D}. Find the maximum likelihood estimate of the rate λ.`, a: A.fr(n, S), steps: [X`$\ln L=n\ln\lambda-\lambda\sum x_i$; setting the derivative to 0 gives $\hat\lambda=\frac{n}{\sum x_i}=${ft(n, S)}$.`] };
    const m = Q(S, n), ss = xs.reduce((s, x) => qa(s, qm(qs(Q(x), m), qs(Q(x), m))), Q(0)), v = qd(ss, Q(n));
    return { q: `Normal data: ${D}. Find the maximum likelihood estimate of σ².`, a: A.fr(...v), steps: [X`$\bar x=${qt(m)}$.`, X`$\hat\sigma^2=\frac1{${n}}\sum(x_i-\bar x)^2=${qt(v)}$ (dividing by $n$, not $n-1$).`] }; } });
