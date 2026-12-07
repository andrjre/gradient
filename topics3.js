/* Gradient: Numerical methods, Optimisation, Robotics & control. */
const d4 = v => +v.toFixed(4), d6 = v => +v.toFixed(6);

/* ---------- Numerical methods ---------- */
add({ id: 'n-bisect', n: 'Bisection method', c: 'num', pre: ['func-eval', 'exp-eq'],
  idea: X`If $f$ is continuous and changes sign on $[a,b]$, a root lies inside. Evaluate $f$ at the midpoint and keep the half where the sign changes. After $k$ steps the interval has width $\frac{b-a}{2^k}$.`,
  why: ['Why is bisection guaranteed to converge?', ['The intermediate value theorem keeps a root inside, and the interval halves every step', 'Because f is a polynomial', 'It is not guaranteed'], 0],
  gen() { if (Math.random() < .5) { const d = rnd(2, 6), k = Math.ceil(d * Math.log2(10) + 1e-12); return { q: X`Bisection starts on an interval of width 1. How many steps are needed to guarantee the interval width is below $10^{-${d}}$?`, a: A.num(k), steps: [X`Need $2^{-k}<10^{-${d}}$, i.e. $k>${d}\log_2 10\approx${(d * Math.log2(10)).toFixed(2)}$.`, X`So $k=${k}$.`] }; }
    const p = pick([2, 3]); let c; do c = rnd(3, 40); while (Number.isInteger(Math.round(c ** (1 / p)) ** p === c ? 0 : 1) === 0 && Math.round(c ** (1 / p)) ** p === c); let a = Math.floor(c ** (1 / p)), b = a + 1; const f = x => x ** p - c, rows = [];
    for (let i = 0; i < 3; i++) { const m = (a + b) / 2; rows.push(X`$m=${m}$, $f(m)=${d4(f(m))}$, keep $[${f(a) * f(m) < 0 ? `${a},${m}` : `${m},${b}`}]$`); if (f(a) * f(m) < 0) b = m; else a = m; }
    return { q: X`Apply 3 steps of bisection to $f(x)=x^{${p}}-${c}$ starting on $[${Math.floor(c ** (1 / p))},${Math.floor(c ** (1 / p)) + 1}]$. What is the midpoint of the final interval?`, a: A.num((a + b) / 2), steps: [...rows, X`Final interval $[${a},${b}]$, midpoint $${(a + b) / 2}$.`] }; } });

add({ id: 'n-newton', n: 'Newton–Raphson', c: 'num', pre: ['tangent', 'n-bisect'],
  idea: X`$x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)}$: follow the tangent line to where it crosses zero. Near a simple root it converges quadratically (the number of correct digits roughly doubles). Give 6 d.p.`,
  why: ['When can Newton–Raphson fail?', [X`When $f'(x_n)$ is near zero, or the start is far from the root, so the tangent sends the next guess far away`, 'Never, it always converges', 'Only for polynomials of odd degree'], 0],
  gen() { const f = rnd(0, 2); let fs_, F, dF, x0, tex;
    if (f === 0) { let c; do c = rnd(2, 30); while (Number.isInteger(Math.sqrt(c))); F = x => x * x - c; dF = x => 2 * x; x0 = Math.round(Math.sqrt(c)); fs_ = `x^2-${c}`; tex = X`x^2-${c}`; }
    else if (f === 1) { let c; do c = rnd(2, 40); while (Number.isInteger(Math.round(Math.cbrt(c))) && Math.round(Math.cbrt(c)) ** 3 === c); F = x => x ** 3 - c; dF = x => 3 * x * x; x0 = Math.max(1, Math.round(Math.cbrt(c))); fs_ = `x^3-${c}`; tex = X`x^3-${c}`; }
    else { const c = rnd(2, 9); F = x => Math.exp(x) - c; dF = x => Math.exp(x); x0 = Math.round(Math.log(c)); fs_ = `e^x-${c}`; tex = X`e^x-${c}`; }
    const x1 = x0 - F(x0) / dF(x0), x2 = x1 - F(x1) / dF(x1);
    return { chk: { k: 'newton', f: fs_, x0, n: 2 }, q: X`Apply two Newton–Raphson steps to $f(x)=${tex}$ from $x_0=${x0}$. Give $x_2$ to 6 d.p.`, a: A.dp(x2, 6), steps: [X`$x_1=${x0}-\frac{f(${x0})}{f'(${x0})}=${d6(x1)}$.`, X`$x_2=x_1-\frac{f(x_1)}{f'(x_1)}\approx${x2.toFixed(6)}$.`] }; } });

add({ id: 'n-fixed', n: 'Fixed-point iteration', c: 'num', pre: ['n-newton', 'diff-poly'],
  idea: X`Iterating $x_{n+1}=g(x_n)$ converges to a fixed point $r$ (for starts close enough) if $|g'(r)|<1$, and moves away if $|g'(r)|>1$. The smaller $|g'(r)|$, the faster.`,
  why: [X`Why does $|g'(r)|<1$ give convergence?`, [X`Near r, $x_{n+1}-r\approx g'(r)(x_n-r)$, so the error is multiplied by $|g'(r)|<1$ each step`, 'Because g is increasing', 'Because the fixed point is positive'], 0],
  gen() { let r1, r2; do { r1 = rnd(1, 6); r2 = rnd(1, 9); } while (r1 >= r2); const m = r1 + r2, k = r1 * r2, r = Math.random() < .5 ? r1 : r2, gp = Q(2 * r, m), conv = qv(gp) < 1;
    return { q: X`$g(x)=\frac{x^2+${k}}{${m}}$ has fixed points $${r1}$ and $${r2}$. Starting close to $x=${r}$, does $x_{n+1}=g(x_n)$ converge to ${r}?`, a: A.mc(['Yes, it converges', 'No, it moves away'], conv ? 0 : 1), steps: [X`$g'(x)=\frac{2x}{${m}}$, so $g'(${r})=${qt(gp)}$.`, conv ? X`$|g'(${r})|<1$: converges.` : X`$|g'(${r})|>1$: repelling.`] }; } });

const QF = [['x^2', x => x * x, X`x^2`], ['x^3', x => x ** 3, X`x^3`], ['1/(1+x)', x => 1 / (1 + x), X`\frac{1}{1+x}`], ['e^x', x => Math.exp(x), X`e^x`], ['sqrt(x)', x => Math.sqrt(x), X`\sqrt x`], ['1/(1+x^2)', x => 1 / (1 + x * x), X`\frac1{1+x^2}`]];
add({ id: 'n-trap', n: 'Trapezium rule', c: 'num', pre: ['integ-def'],
  idea: X`With $n$ strips of width $h=\frac{b-a}n$: $\int_a^bf\approx\frac h2\left(f_0+2f_1+\dots+2f_{n-1}+f_n\right)$. The error is $O(h^2)$. Give 4 d.p.`,
  why: ['Why does the trapezium rule overestimate the integral of a convex function?', ['A chord of a convex curve lies above the curve', 'Because h is positive', 'It always underestimates'], 0],
  gen() { const [fs_, F, tex] = pick(QF), a = rnd(0, 2), n = pick([2, 4]), b = a + pick([1, 2]), h = (b - a) / n, ys = Array.from({ length: n + 1 }, (_, i) => F(a + i * h)), T = h / 2 * (ys[0] + ys[n] + 2 * ys.slice(1, -1).reduce((s, y) => s + y, 0));
    return { chk: { k: 'trap', f: fs_, a, b, n }, q: X`Use the trapezium rule with ${n} strips to estimate $\int_{${a}}^{${b}}${tex}\,dx$ to 4 d.p.`, a: A.dp(T, 4), steps: [X`$h=${h}$, values: $${ys.map(y => d4(y)).join(',\\ ')}$.`, X`$\frac{${h}}{2}\left(\text{ends}+2\times\text{middle}\right)\approx${T.toFixed(4)}$.`] }; } });

add({ id: 'n-simpson', n: "Simpson's rule", c: 'num', pre: ['n-trap'],
  idea: X`With an even number $n$ of strips: $\int_a^bf\approx\frac h3\left(f_0+4f_1+2f_2+4f_3+\dots+4f_{n-1}+f_n\right)$. The error is $O(h^4)$, and it is exact for cubics. Give 4 d.p.`,
  why: ["Why is Simpson's rule exact for cubics even though it fits parabolas?", ['The cubic part of the error is odd about each strip pair’s midpoint, so it cancels', 'Because cubics are parabolas', 'It is not exact for cubics'], 0],
  gen() { const [fs_, F, tex] = pick(QF), a = rnd(0, 2), n = pick([2, 4]), b = a + pick([1, 2]), h = (b - a) / n, ys = Array.from({ length: n + 1 }, (_, i) => F(a + i * h)), S = h / 3 * ys.reduce((s, y, i) => s + y * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2), 0);
    return { chk: { k: 'simp', f: fs_, a, b, n }, q: X`Use Simpson's rule with ${n} strips to estimate $\int_{${a}}^{${b}}${tex}\,dx$ to 4 d.p.`, a: A.dp(S, 4), steps: [X`$h=${h}$, values: $${ys.map(y => d4(y)).join(',\\ ')}$, weights $1,4,${n === 4 ? '2,4,' : ''}1$.`, X`$\frac{${h}}{3}(\dots)\approx${S.toFixed(4)}$.`] }; } });

const ODEF = [['x+y', (x, y) => x + y, X`x+y`], ['x*y', (x, y) => x * y, X`xy`], ['y-x^2', (x, y) => y - x * x, X`y-x^2`], ['2*x-y', (x, y) => 2 * x - y, X`2x-y`], ['y', (x, y) => y, X`y`]];
add({ id: 'n-euler', n: "Euler's method", c: 'num', pre: ['c2-sep'],
  idea: X`For $y'=f(x,y)$: $y_{n+1}=y_n+h\,f(x_n,y_n)$, stepping along the tangent. The global error is $O(h)$: halving $h$ roughly halves the error. Give 4 d.p.`,
  why: ["Why is Euler's method first order?", ['Each step makes an O(h²) error, and there are O(1/h) steps, giving O(h) overall', 'Because it uses one function evaluation', 'Because h is small'], 0],
  gen() { const [fs_, F, tex] = pick(ODEF), y0 = rnd(1, 2), h = pick([0.1, 0.2, 0.5]), n = rnd(2, 3); let x = 0, y = y0; const rows = [];
    for (let i = 0; i < n; i++) { const yn = y + h * F(x, y); rows.push(X`$y_{${i + 1}}=${d6(y)}+${h}\cdot f(${d6(x)},${d6(y)})=${d6(yn)}$.`); y = yn; x = +(x + h).toFixed(10); }
    return { chk: { k: 'euler', f: fs_, y0, h, n }, q: X`Use Euler's method with $h=${h}$ for ${n} steps on $y'=${tex}$, $y(0)=${y0}$. Give $y_{${n}}$ to 4 d.p.`, a: A.dp(y, 4), steps: rows };
  } });

add({ id: 'n-rk', n: 'Runge–Kutta (RK4)', c: 'num', pre: ['n-euler'],
  idea: X`$k_1=f(x_n,y_n)$, $k_2=f(x_n+\frac h2,y_n+\frac h2k_1)$, $k_3=f(x_n+\frac h2,y_n+\frac h2k_2)$, $k_4=f(x_n+h,y_n+hk_3)$; $y_{n+1}=y_n+\frac h6(k_1+2k_2+2k_3+k_4)$. Fourth-order accurate. Give 6 d.p.`,
  why: ['Why does RK4 sample the slope four times per step?', ["Weighting slopes at the start, middle and end matches the Taylor expansion of the solution up to h⁴", 'To average out rounding errors', 'Each sample is a separate Euler step that is then discarded'], 0],
  gen() { const [fs_, F, tex] = pick(ODEF), y0 = rnd(1, 2), h = pick([0.1, 0.2, 0.5]), x = 0, k1 = F(x, y0), k2 = F(x + h / 2, y0 + h / 2 * k1), k3 = F(x + h / 2, y0 + h / 2 * k2), k4 = F(x + h, y0 + h * k3), y1 = y0 + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
    return { chk: { k: 'rk', f: fs_, y0, h }, q: X`Take one RK4 step with $h=${h}$ for $y'=${tex}$, $y(0)=${y0}$. Give $y_1$ to 6 d.p.`, a: A.dp(y1, 6), steps: [X`$k_1=${d6(k1)}$, $k_2=${d6(k2)}$, $k_3=${d6(k3)}$, $k_4=${d6(k4)}$.`, X`$y_1=${y0}+\frac{${h}}6(k_1+2k_2+2k_3+k_4)\approx${y1.toFixed(6)}$.`] }; } });

add({ id: 'n-lu', n: 'LU decomposition', c: 'num', pre: ['l2-gauss', 'mat-mul'],
  idea: X`$A=LU$ with $L$ unit lower triangular and $U$ upper triangular. The multipliers used in Gaussian elimination are the entries of $L$: $l_{ij}=\frac{\text{entry being eliminated}}{\text{pivot}}$. Enter l21, l31, l32.`,
  why: ['Why factor A = LU instead of just solving once?', ['The factorisation is reused: each new right-hand side then costs only two cheap triangular solves', 'Because L and U are smaller than A', 'It is more accurate in every case'], 0],
  gen() { const L = [[1, 0, 0], [rnd(-3, 3), 1, 0], [rnd(-3, 3), rnd(-3, 3), 1]], U = [[nz(1, 4) * pick([1, -1]), rnd(-3, 3), rnd(-3, 3)], [0, nz(1, 4) * pick([1, -1]), rnd(-3, 3)], [0, 0, nz(1, 4)]], M_ = mul(L, U), l = [L[1][0], L[2][0], L[2][1]];
    return { chk: { k: 'lu', A: M_ }, q: X`Find the LU decomposition (no pivoting, $L$ unit lower triangular) of $${mt(M_)}$. Enter $l_{21}, l_{31}, l_{32}$.`, a: A.list(l, X`l_{21}=${l[0]},\ l_{31}=${l[1]},\ l_{32}=${l[2]}`), steps: [X`$l_{21}=\frac{${M_[1][0]}}{${M_[0][0]}}=${l[0]}$, $l_{31}=\frac{${M_[2][0]}}{${M_[0][0]}}=${l[1]}$.`, X`After eliminating column 1, the (2,2) pivot is $${U[1][1]}$ and the entry below it is $${M_[2][1] - l[1] * U[0][1]}$, so $l_{32}=${l[2]}$.`, X`$U=${mt(U)}$.`] }; } });

add({ id: 'n-cond', n: 'Condition numbers', c: 'num', pre: ['eigen', 'l2-posdef'],
  idea: X`$\kappa(A)=\|A\|\,\|A^{-1}\|$. For a symmetric matrix in the 2-norm, $\kappa_2=\frac{|\lambda|_{\max}}{|\lambda|_{\min}}$. Relative errors in $\mathbf b$ can be amplified by up to $\kappa$ in the solution of $A\mathbf x=\mathbf b$.`,
  why: ['What does a huge condition number warn you about?', ['Small changes in the data can cause large changes in the solution, so digits of accuracy are lost', 'The matrix is not square', 'The determinant is large'], 0],
  gen() { const b = nz(-6, 6), a = Math.abs(b) + rnd(1, 6), [p, q] = red(a + Math.abs(b), a - Math.abs(b));
    return { q: X`Find the 2-norm condition number of $${mt([[a, b], [b, a]])}$.`, a: A.fr(p, q), steps: [X`Eigenvalues: $${a}\pm${Math.abs(b)}$, i.e. $${a + Math.abs(b)}$ and $${a - Math.abs(b)}$.`, X`$\kappa_2=\frac{${a + Math.abs(b)}}{${a - Math.abs(b)}}=${ft(p, q)}$.`] }; } });

const FMTS = [['half precision', 11], ['single precision', 24], ['double precision', 53]];
add({ id: 'n-float', n: 'Floating-point arithmetic', c: 'num', pre: ['bin-dec', 'neg-frac-pow'],
  idea: X`A binary float with $p$ significand bits (including the hidden bit) stores $\pm1.b_1\dots b_{p-1}\times2^e$. Machine epsilon (gap from 1 to the next float) is $2^{1-p}$; in $[2^e,2^{e+1})$ consecutive floats are $2^{e+1-p}$ apart. Answers like 2^-52 are fine.`,
  why: ['Why does 0.1 + 0.2 not equal 0.3 exactly in floating point?', ['0.1, 0.2 and 0.3 have infinite binary expansions, so each is rounded before adding', 'Because addition is not commutative', 'Because of a hardware bug'], 0],
  gen() { const [nm, p] = pick(FMTS);
    if (Math.random() < .5) return { q: `In IEEE ${nm} (p = ${p} significand bits), what is machine epsilon?`, a: { ...A.num(2 ** (1 - p), X`2^{${1 - p}}`, `2^(${1 - p})`), rtol: 1e-9 }, steps: [X`The next float after $1$ is $1+2^{-(p-1)}$.`, X`$\varepsilon=2^{${1 - p}}$.`] };
    const e = rnd(1, 20); return { q: X`In IEEE ${nm} (p = ${p}), what is the spacing between consecutive floats in $[2^{${e}},2^{${e + 1}})$?`, a: { ...A.num(2 ** (e + 1 - p), X`2^{${e + 1 - p}}`, `2^(${e + 1 - p})`), rtol: 1e-9 }, steps: [X`Spacing $=2^{e}\cdot\varepsilon=2^{${e}}\cdot2^{${1 - p}}$.`, X`$=2^{${e + 1 - p}}$.`] }; } });

add({ id: 'n-interp', n: 'Polynomial interpolation', c: 'num', pre: ['sim-eq', 'func-eval'],
  idea: X`Through $n+1$ points with distinct $x$ there is exactly one polynomial of degree at most $n$. Lagrange form: $p(x)=\sum_i y_i\prod_{j\ne i}\frac{x-x_j}{x_i-x_j}$.`,
  why: ['Why is the interpolating polynomial unique?', ['The difference of two such polynomials has degree ≤ n but n + 1 roots, so it is zero', 'Because the points are equally spaced', 'It is not unique'], 0],
  gen() { let xs; do xs = [rnd(-2, 3), rnd(-2, 3), rnd(-2, 3)]; while (new Set(xs).size < 3); const ys = xs.map(() => rnd(-5, 8)); let xq; do xq = Q(rnd(-6, 8), 2); while (xs.some(x => qv(xq) === x));
    let s = Q(0); for (let i = 0; i < 3; i++) { let t = Q(ys[i]); for (let j = 0; j < 3; j++) if (j !== i) t = qm(t, qd(qs(xq, Q(xs[j])), Q(xs[i] - xs[j]))); s = qa(s, t); }
    return { chk: { k: 'interp', xs, ys, x: qv(xq) }, q: X`Find the value at $x=${qt(xq)}$ of the quadratic through $${xs.map((x, i) => `(${x},${ys[i]})`).join(',\\ ')}$.`, a: A.fr(...s), steps: [X`Lagrange: $p(x)=\sum y_i L_i(x)$ with $L_i(x)=\prod_{j\ne i}\frac{x-x_j}{x_i-x_j}$.`, X`$p\left(${qt(xq)}\right)=${qt(s)}$.`] }; } });

add({ id: 'n-order', n: 'Order of convergence', c: 'num', pre: ['log-laws', 'n-newton'],
  idea: X`If errors satisfy $e_{n+1}\approx Ce_n^p$, the method has order $p$. Estimate $p\approx\frac{\ln(e_{n+1}/e_n)}{\ln(e_n/e_{n-1})}$. Bisection is order 1; Newton is order 2.`,
  why: ['What does order 2 mean in practice?', ['The number of correct digits roughly doubles each iteration', 'Two iterations per correct digit', 'The error halves each step'], 0],
  gen() { const p = pick([1, 2, 3]), e = p === 1 ? [0.1, 0.05, 0.025] : p === 2 ? [1e-2, 1e-4, 1e-8] : [1e-1, 1e-3, 1e-9];
    return { q: X`Successive errors are $${e.map(x => x.toExponential(0).replace('e', '\\times10^{').replace(/$/, '}')).join(',\\ ')}$. Estimate the order of convergence.`, a: A.num(p), steps: [X`$p\approx\frac{\ln(e_2/e_1)}{\ln(e_1/e_0)}=\frac{\ln(${e[2] / e[1]})}{\ln(${e[1] / e[0]})}=${p}$.`.replace(/\d\.\d{10,}e-\d+/g, m => (+m).toExponential(2))] }; } });

add({ id: 'n-power', n: 'Power iteration', c: 'num', pre: ['mat-vec', 'eigen'],
  idea: X`Repeatedly multiplying $\mathbf x_{k+1}=A\mathbf x_k$ (and normalising) aligns $\mathbf x$ with the eigenvector of the eigenvalue of largest modulus. The Rayleigh quotient $\frac{\mathbf x^\top A\mathbf x}{\mathbf x^\top\mathbf x}$ estimates that eigenvalue.`,
  why: ['Why does power iteration find the dominant eigenvector?', ['Writing x₀ in the eigenbasis, Aᵏ scales each component by λᵏ, so the largest |λ| wins', 'Because A is symmetric', 'It finds the smallest eigenvalue'], 0],
  gen() { const { M: M_ } = eigMat(), x0 = pick([[1, 0], [1, 1], [0, 1]]), x1 = [dot(M_[0], x0), dot(M_[1], x0)];
    if (Math.random() < .5) { const x2 = [dot(M_[0], x1), dot(M_[1], x1)]; return { q: X`For $A=${mt(M_)}$ and $\mathbf x_0=${vt(x0)}$, compute $A^2\mathbf x_0$ (no normalising).`, a: A.list(x2, vt(x2)), steps: [X`$A\mathbf x_0=${vt(x1)}$.`, X`$A^2\mathbf x_0=${vt(x2)}$.`] }; }
    const Ax = [dot(M_[0], x1), dot(M_[1], x1)], [n, d] = red(dot(x1, Ax), dot(x1, x1)); if (!dot(x1, x1)) return this.gen();
    return { q: X`For $A=${mt(M_)}$, $\mathbf x_1=A${vt(x0)}$. Compute the Rayleigh quotient $\frac{\mathbf x_1^\top A\mathbf x_1}{\mathbf x_1^\top\mathbf x_1}$.`, a: A.fr(n, d), steps: [X`$\mathbf x_1=${vt(x1)}$, $A\mathbf x_1=${vt(Ax)}$.`, X`$\frac{${dot(x1, Ax)}}{${dot(x1, x1)}}=${ft(n, d)}$.`] }; } });

add({ id: 'n-jacobi', n: 'Jacobi iteration', c: 'num', pre: ['l2-gauss'],
  idea: X`Solve each equation for its diagonal variable using the previous iterate: $x_i^{(k+1)}=\frac{1}{a_{ii}}\left(b_i-\sum_{j\ne i}a_{ij}x_j^{(k)}\right)$. It converges for strictly diagonally dominant matrices. Enter x, y, z.`,
  why: ['How does Gauss–Seidel differ from Jacobi?', ['It uses each newly updated component immediately within the same sweep', 'It uses a different matrix', 'It solves exactly in one step'], 0],
  gen() { const M_ = [0, 1, 2].map(i => [0, 1, 2].map(j => i === j ? 0 : rnd(-2, 2))); M_.forEach((r, i) => r[i] = r.reduce((s, x) => s + Math.abs(x), 0) + rnd(1, 4)); const b = [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], x0 = [rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)], x1 = [0, 1, 2].map(i => Q(b[i] - M_[i].reduce((s, a, j) => s + (j === i ? 0 : a * x0[j]), 0), M_[i][i]));
    return { chk: { k: 'jacobi', A: M_, b, x0 }, q: X`One Jacobi step for $${M_.map((r, i) => lin3(r) + '=' + b[i]).join(',\\ ')}$ from $\mathbf x^{(0)}=${vt(x0)}$.`, a: listQ(x1, true, vt(x1.map(qt))), steps: [0, 1, 2].map(i => X`$x_${i + 1}^{(1)}=\frac{${b[i]}-(${M_[i].map((a, j) => j === i ? null : `${pn(a)}\\cdot${pn(x0[j])}`).filter(Boolean).join('+')})}{${M_[i][i]}}=${qt(x1[i])}$.`) }; } });

add({ id: 'n-cdiff', n: 'Finite differences', c: 'num', pre: ['tangent', 'expand'],
  idea: X`Forward difference $\frac{f(x+h)-f(x)}h$ has error $O(h)$; central difference $\frac{f(x+h)-f(x-h)}{2h}$ has error $O(h^2)$. Too small an $h$ amplifies rounding error.`,
  why: ['Why is the central difference more accurate?', ['The h² terms of the Taylor expansions cancel, leaving an error of order h²', 'It uses two points instead of one', 'Because it is symmetric, it is exact'], 0],
  gen() { const a = rnd(-3, 3), [hn, hd] = pick([[1, 2], [1, 10], [1, 4], [1, 5]]);
    if (Math.random() < .6) { const [n, d] = qa(Q(3 * a * a), Q(hn * hn, hd * hd)); return { q: X`Compute the central difference approximation to $f'(${a})$ for $f(x)=x^3$ with $h=${ft(hn, hd)}$ exactly.`, a: A.fr(n, d), steps: [X`$\frac{(a+h)^3-(a-h)^3}{2h}=\frac{6a^2h+2h^3}{2h}=3a^2+h^2$.`, X`$=${3 * a * a}+${ft(hn * hn, hd * hd)}=${ft(n, d)}$ (true value ${3 * a * a}).`] }; }
    const [n, d] = qa(Q(2 * a), Q(hn, hd)); return { q: X`Compute the forward difference approximation to $f'(${a})$ for $f(x)=x^2$ with $h=${ft(hn, hd)}$ exactly.`, a: A.fr(n, d), steps: [X`$\frac{(a+h)^2-a^2}{h}=2a+h$.`, X`$=${2 * a}+${ft(hn, hd)}=${ft(n, d)}$ (error $h$).`] }; } });

/* ---------- Optimisation ---------- */
const CONV = [[X`e^{${'3'}x}\text{ on }\mathbb R`, 0, X`f''=9e^{3x}>0`], [X`-\ln x\text{ on }(0,\infty)`, 0, X`f''=\frac1{x^2}>0`], [X`\ln x\text{ on }(0,\infty)`, 1, X`f''=-\frac1{x^2}<0`], [X`x^3\text{ on }\mathbb R`, 2, X`f''=6x\text{ changes sign}`], [X`x^4\text{ on }\mathbb R`, 0, X`f''=12x^2\ge0`], [X`\sqrt x\text{ on }(0,\infty)`, 1, X`f''=-\tfrac14x^{-3/2}<0`], [X`\frac1x\text{ on }(0,\infty)`, 0, X`f''=\frac2{x^3}>0`], [X`\sin x\text{ on }\mathbb R`, 2, X`f''=-\sin x\text{ changes sign}`], [X`x\ln x\text{ on }(0,\infty)`, 0, X`f''=\frac1x>0`], [X`|x|\text{ on }\mathbb R`, 0, X`\text{the chord between any two points lies on or above the graph}`], [X`x^2+xy+y^2\text{ on }\mathbb R^2`, 0, X`\text{Hessian }\begin{pmatrix}2&1\\1&2\end{pmatrix}\text{ is positive definite}`], [X`x^2-y^2\text{ on }\mathbb R^2`, 2, X`\text{Hessian has eigenvalues }2,-2`]];
add({ id: 'o-convex', n: 'Convex functions', c: 'opt', pre: ['nature', 'diff-std'],
  idea: X`$f$ is convex if every chord lies on or above the graph. For twice-differentiable $f$: convex iff $f''\ge0$ (or Hessian positive semidefinite) on the domain. Convex functions have no local minima except global ones.`,
  why: ['Why do optimisers love convex functions?', ['Every local minimum is global, so descent methods cannot get stuck in a bad valley', 'They are always differentiable', 'They have no minimum'], 0],
  gen() { const [t, k, why] = pick(CONV); return { q: X`Is $f(x)=${t}$ convex, concave, or neither?`.replace('f(x)=x^2+xy', 'f(x,y)=x^2+xy').replace('f(x)=x^2-y^2', 'f(x,y)=x^2-y^2'), a: A.mc(['Convex', 'Concave', 'Neither'], k), steps: [X`$${why}$.`, ['Convex.', 'Concave.', 'Neither.'][k]] }; },
  proofs: [{ s: X`Prove that a local minimum of a convex function $f:\mathbb R^n\to\mathbb R$ is a global minimum.`, m: X`Let $x^*$ be a local minimum: $f(x^*)\le f(x)$ for $|x-x^*|<r$. Suppose some $y$ has $f(y)<f(x^*)$. For $t\in(0,1)$, convexity gives $f(x^*+t(y-x^*))\le(1-t)f(x^*)+tf(y)<f(x^*)$. For small $t$ the point $x^*+t(y-x^*)$ lies within $r$ of $x^*$, contradicting local minimality.`, r: ['States the local-minimum hypothesis with a neighbourhood', 'Assumes a point with a strictly smaller value', 'Applies the convexity inequality along the segment', 'Takes t small to land inside the neighbourhood and get a contradiction'] }] });

add({ id: 'o-gd', n: 'Gradient descent', c: 'opt', pre: ['c2-grad', 'o-convex'],
  idea: X`$\mathbf x_{k+1}=\mathbf x_k-\eta\nabla f(\mathbf x_k)$. For an $L$-smooth convex $f$ (gradient Lipschitz constant $L$), a step size $\eta<\frac2L$ ensures convergence; for $f=a(x-p)^2+b(y-q)^2$, $L=2\max(a,b)$.`,
  why: ['What goes wrong if the step size is too large?', ['The iterates overshoot the minimum and can oscillate or diverge', 'Convergence becomes slower but still guaranteed', 'Nothing'], 0],
  gen() { const a = rnd(1, 5), b = rnd(1, 5), p = rnd(-3, 3), q = rnd(-3, 3), fT = X`f(x,y)=${a === 1 ? '' : a}(x ${sg(-p)})^2+${b === 1 ? '' : b}(y ${sg(-q)})^2`.replace('(x - 0)', 'x').replace('(x + 0)', 'x').replace('(y - 0)', 'y').replace('(y + 0)', 'y');
    if (Math.random() < .5) { const [en, ed] = pick([[1, 10], [1, 4], [1, 20], [1, 8]]), x0 = [rnd(-3, 3), rnd(-3, 3)], g = [2 * a * (x0[0] - p), 2 * b * (x0[1] - q)], x1 = [qs(Q(x0[0]), Q(en * g[0], ed)), qs(Q(x0[1]), Q(en * g[1], ed))];
      return { q: X`One gradient descent step on $${fT}$ from $(${x0.join(',')})$ with $\eta=${ft(en, ed)}$.`, a: listQ(x1, true, vt(x1.map(qt))), steps: [X`$\nabla f(${x0.join(',')})=${vt(g)}$.`, X`$\mathbf x_1=${vt(x0)}-${ft(en, ed)}${vt(g)}=${vt(x1.map(qt))}$.`] }; }
    return { q: X`For $${fT}$, what is the supremum of step sizes $\eta$ for which gradient descent converges from every start?`, a: A.fr(1, Math.max(a, b)), steps: [X`Along each axis the update multiplies the error by $1-2a\eta$ or $1-2b\eta$; need $|1-2c\eta|<1$ for both.`, X`So $\eta<\frac{1}{\max(${a},${b})}=${ft(1, Math.max(a, b))}$.`] }; } });

add({ id: 'o-newton', n: "Newton's method for optimisation", c: 'opt', pre: ['nature', 'n-newton'],
  idea: X`To minimise $f$, apply Newton–Raphson to $f'$: $x_{k+1}=x_k-\frac{f'(x_k)}{f''(x_k)}$. In several variables $\mathbf x_{k+1}=\mathbf x_k-H^{-1}\nabla f$. On a quadratic it lands on the minimiser in one step.`,
  why: ['Why does Newton’s method minimise a quadratic in exactly one step?', ['It minimises the local quadratic model, which for a quadratic is the function itself', 'Because the step size is 1', 'It does not'], 0],
  gen() { const k = nz(-6, 6), x0 = nz(-3, 3), [n, d] = qs(Q(x0), Q(x0 ** 3 - k, 3 * x0 * x0));
    return { q: X`One Newton step to minimise $f(x)=\frac{x^4}{4}${k < 0 ? '+' : '-'}${Math.abs(k)}x$ from $x_0=${x0}$.`, a: A.fr(n, d), steps: [X`$f'=x^3${k < 0 ? '+' : '-'}${Math.abs(k)}$, $f''=3x^2$.`, X`$x_1=${x0}-\frac{${x0 ** 3 - k}}{${3 * x0 * x0}}=${ft(n, d)}$.`] }; } });

add({ id: 'o-qp', n: 'Quadratic minimisation', c: 'opt', pre: ['o-gd', 'inv2', 'l2-posdef'],
  idea: X`For $f(\mathbf x)=\frac12\mathbf x^\top A\mathbf x-\mathbf b^\top\mathbf x$ with $A$ symmetric positive definite, $\nabla f=A\mathbf x-\mathbf b$, so the unique minimiser solves $A\mathbf x=\mathbf b$, and $f_{\min}=-\frac12\mathbf b^\top A^{-1}\mathbf b$.`,
  why: ['Why must A be positive definite for a unique minimum?', ['Otherwise f is unbounded below in some direction or flat along one', 'Because A must be invertible only', 'Any symmetric A works'], 0],
  gen() { let a, b, c; do { a = rnd(1, 5); b = rnd(-3, 3); c = rnd(1, 5); } while (a * c - b * b <= 0); const bv = [rnd(-6, 6), rnd(-6, 6)], D = a * c - b * b, x = [Q(c * bv[0] - b * bv[1], D), Q(-b * bv[0] + a * bv[1], D)];
    if (Math.random() < .6) return { q: X`Minimise $\frac12\mathbf x^\top${mt([[a, b], [b, c]])}\mathbf x-${vt(bv)}^\top\mathbf x$. Enter the minimiser.`, a: listQ(x, true, vt(x.map(qt))), steps: [X`Solve $A\mathbf x=\mathbf b$; $\det A=${D}$.`, X`$\mathbf x^*=\frac1{${D}}${mt([[c, -b], [-b, a]])}${vt(bv)}=${vt(x.map(qt))}$.`] };
    const fm = qm(Q(-1, 2), qa(qm(Q(bv[0]), x[0]), qm(Q(bv[1]), x[1])));
    return { q: X`Find the minimum value of $\frac12\mathbf x^\top${mt([[a, b], [b, c]])}\mathbf x-${vt(bv)}^\top\mathbf x$.`, a: A.fr(...fm), steps: [X`$\mathbf x^*=${vt(x.map(qt))}$.`, X`$f_{\min}=-\frac12\mathbf b^\top\mathbf x^*=${qt(fm)}$.`] }; } });

add({ id: 'o-lagrange', n: 'Lagrange multipliers', c: 'opt', pre: ['c2-grad', 'sim-eq'],
  idea: X`At an optimum of $f$ subject to $g=c$, the gradients are parallel: $\nabla f=\lambda\nabla g$. Solve these equations together with the constraint.`,
  why: [X`Why must $\nabla f$ be parallel to $\nabla g$ at a constrained optimum?`, ['Otherwise f has a component along the constraint curve and you could move along it to improve f', 'Because both gradients are zero there', 'Because λ must be positive'], 0],
  gen() { const f = rnd(0, 2);
    if (f === 0) { const s = 2 * rnd(2, 10); return { q: X`Maximise $xy$ subject to $x+y=${s}$.`, a: A.num(s * s / 4), steps: [X`$\nabla(xy)=(y,x)=\lambda(1,1)$ gives $x=y=${s / 2}$.`, X`Maximum $=${s * s / 4}$.`] }; }
    if (f === 1) { const a = nz(-5, 5), b = nz(-5, 5), c = nz(-10, 10); return { q: X`Minimise $x^2+y^2$ subject to $${lin3([a, b], ['x', 'y'])}=${c}$.`, a: A.fr(c * c, a * a + b * b), steps: [X`$(2x,2y)=\lambda(${a},${b})$, so $(x,y)=t(${a},${b})$ with $t=\frac{${c}}{${a * a + b * b}}$.`, X`$x^2+y^2=\frac{${c * c}}{${a * a + b * b}}$.`] }; }
    const [a, b, h] = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), r = rnd(1, 4);
    return { q: X`Maximise $${a}x+${b}y$ subject to $x^2+y^2=${r * r}$.`, a: A.num(r * h), steps: [X`$(${a},${b})=2\lambda(x,y)$: the optimum is along $(${a},${b})$.`, X`$(x,y)=\frac{${r}}{${h}}(${a},${b})$ gives $${r}\cdot${h}=${r * h}$.`] }; } });

add({ id: 'o-lp', n: 'Linear programming', c: 'opt', pre: ['sim-eq', 'ineq'],
  idea: X`A linear objective over a polygon (feasible region) attains its maximum at a vertex. Find the vertices where constraint lines meet, check feasibility, and evaluate the objective at each.`,
  why: ['Why must the optimum of a linear program occur at a vertex?', ['A linear function on a segment is maximised at an endpoint, so moving towards a corner never makes it worse', 'Because the region is a triangle', 'It occurs at the centre'], 0],
  gen() { const c = [rnd(1, 6), rnd(1, 6)], C = [[rnd(1, 5), rnd(1, 5), rnd(8, 30)], [rnd(1, 5), rnd(1, 5), rnd(8, 30)]], lines = [[1, 0, 0], [0, 1, 0], ...C], vs = [];
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const [a1, b1, d1] = lines[i], [a2, b2, d2] = lines[j], D = a1 * b2 - a2 * b1; if (!D) continue; const x = Q(d1 * b2 - d2 * b1, D), y = Q(a1 * d2 - a2 * d1, D); if (qv(x) < -1e-12 || qv(y) < -1e-12) continue; if (C.every(([a, b, d]) => a * qv(x) + b * qv(y) <= d + 1e-9)) vs.push([x, y]); }
    const val = v => qa(qm(Q(c[0]), v[0]), qm(Q(c[1]), v[1])); let best = vs[0]; for (const v of vs) if (qv(val(v)) > qv(val(best))) best = v; const uniq = vs.filter((v, i) => vs.findIndex(w => qv(w[0]) === qv(v[0]) && qv(w[1]) === qv(v[1])) === i);
    return { chk: { k: 'lp', c, C }, q: X`Maximise $${c[0]}x+${c[1]}y$ subject to $x,y\ge0$, $${lin3(C[0].slice(0, 2), ['x', 'y'])}\le${C[0][2]}$, $${lin3(C[1].slice(0, 2), ['x', 'y'])}\le${C[1][2]}$. Enter the maximum value.`, a: A.fr(...val(best)), steps: [X`Feasible vertices: $${uniq.map(v => `(${qt(v[0])},${qt(v[1])})`).join(',\\ ')}$.`, X`Objective values: $${uniq.map(v => qt(val(v))).join(',\\ ')}$; the maximum is $${qt(val(best))}$.`] }; } });

add({ id: 'o-kkt', n: 'KKT conditions', c: 'opt', pre: ['o-lagrange', 'ineq'],
  idea: X`For $\min f$ subject to $g\le0$: $\nabla f+\mu\nabla g=\mathbf0$, $g\le0$, $\mu\ge0$, and complementary slackness $\mu g=0$: either the constraint is inactive ($\mu=0$) or it is tight. Enter the optimum, then $\mu$.`,
  why: [X`What does complementary slackness $\mu g=0$ say?`, ['A constraint can only push back (μ > 0) when it is active (g = 0)', 'Both μ and g must be zero', 'μ must be negative'], 0],
  gen() { if (Math.random() < .5) { const a = rnd(-5, 6), b = rnd(-4, 5), x = Math.min(a, b), mu = a > b ? 2 * (a - b) : 0;
      return { q: X`Minimise $(x ${sg(-a)})^2$ subject to $x\le${b}$. Enter $x^*, \mu$.`.replace('(x - 0)', 'x').replace('(x + 0)', 'x'), a: A.list([x, mu], X`x^*=${x},\ \mu=${mu}`), steps: [a <= b ? X`The unconstrained minimum $x=${a}$ is feasible, so the constraint is inactive and $\mu=0$.` : X`$x=${a}$ violates $x\le${b}$, so the constraint is active: $x^*=${b}$.`, X`$2(x^*-${pn(a)})+\mu=0\Rightarrow\mu=${mu}$.`] }; }
    const a = rnd(0, 6), c = rnd(0, 6), s = rnd(-2, 6), act = a + c > s, t = Q(Math.max(0, a + c - s), 2), xs = [qs(Q(a), act ? t : Q(0)), qs(Q(c), act ? t : Q(0))], mu = act ? qm(Q(2), t) : Q(0);
    return { q: X`Minimise $(x-${a})^2+(y-${c})^2$ subject to $x+y\le${s}$. Enter $x^*, y^*, \mu$.`, a: listQ([...xs, mu], true, X`(${qt(xs[0])},${qt(xs[1])}),\ \mu=${qt(mu)}`), steps: [act ? X`$(${a},${c})$ is infeasible, so project onto $x+y=${s}$: move by $t=${qt(t)}$ in each coordinate.` : X`$(${a},${c})$ is feasible: $\mu=0$.`, X`Stationarity: $2(x-${a})+\mu=0$ gives $\mu=${qt(mu)}$.`] }; } });

/* ---------- Robotics & control ---------- */
const ANG = [0, 30, 45, 60, 90, 120, 135, 150, 180, -30, -45, -60, -90, -120, -150];
const cs_ = d => [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)];
const exT = v => (exact(v) || [d6(v) + '', d6(v) + ''])[0];
const R2 = d => { const [c, s] = cs_(d); return [[exT(c), exT(-s)], [exT(s), exT(c)]]; };
add({ id: 'r-rot2', n: '2D rotations', c: 'rob', pre: ['mat-vec', 'trig-exact'],
  idea: X`Rotating by $\theta$ anticlockwise: $R(\theta)=\begin{pmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{pmatrix}$. Rotation matrices are orthogonal ($R^{-1}=R^\top=R(-\theta)$) with determinant 1. Give 3 d.p. or exact.`,
  why: [X`Why is $R(\theta)^{-1}=R(\theta)^\top$?`, ['Its columns are orthonormal, so RᵀR = I; geometrically the transpose rotates back by −θ', 'Because all matrices satisfy this', 'Because det R = 0'], 0],
  gen() { const d = pick(ANG.filter(x => x)), p = [nz(-4, 4), rnd(-4, 4)], [c, s] = cs_(d), r = [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
    return { q: X`Rotate the point $(${p.join(',')})$ by $${d}^\circ$ about the origin.`, a: A.list(r, `(${d4(r[0])},\\ ${d4(r[1])})`, r.map(v => v.toFixed(4)).join(', '), true, .0006), steps: [X`$R(${d}^\circ)=${mt(R2(d))}$.`, X`$R${vt(p)}\approx${vt(r.map(v => d4(v)))}$.`] }; } });

const RX = d => { const [c, s] = cs_(d).map(Math.round); return [[1, 0, 0], [0, c, -s], [0, s, c]]; }, RY = d => { const [c, s] = cs_(d).map(Math.round); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; }, RZ = d => { const [c, s] = cs_(d).map(Math.round); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
const RA = { x: RX, y: RY, z: RZ };
add({ id: 'r-rot3', n: '3D rotations', c: 'rob', pre: ['r-rot2', 'mat-mul'],
  idea: X`$R_z(\theta)$ rotates in the $xy$-plane leaving $z$ fixed; similarly $R_x$, $R_y$ (note $R_y$ has $+\sin$ in the top right). Compositions apply right to left, and order matters: $R_xR_z\neq R_zR_x$ in general.`,
  why: ['Why do 3D rotations not commute, unlike 2D ones?', ['Rotations about different axes move each other’s axes; try rotating a book 90° about two axes in both orders', 'They do commute', 'Because 3×3 matrices are bigger'], 0],
  gen() { const v = rv(3).map(x => Math.max(-4, Math.min(4, x))), a1 = pick(['x', 'y', 'z']), d1 = pick([90, -90, 180]);
    if (Math.random() < .5) { const r = math_mv(RA[a1](d1), v); return { chk: { k: 'rot3', ops: [[a1, d1]], v }, q: X`Compute $R_${a1}(${d1}^\circ)${vt(v)}$.`, a: A.list(r, vt(r)), steps: [X`$R_${a1}(${d1}^\circ)=${mt(RA[a1](d1))}$.`, X`Result: $${vt(r)}$.`] }; }
    let a2; do a2 = pick(['x', 'y', 'z']); while (a2 === a1); const d2 = pick([90, -90]), r = math_mv(RA[a1](d1), math_mv(RA[a2](d2), v));
    return { chk: { k: 'rot3', ops: [[a1, d1], [a2, d2]], v }, q: X`Compute $R_${a1}(${d1}^\circ)\,R_${a2}(${d2}^\circ)${vt(v)}$ (apply the right-hand rotation first).`, a: A.list(r, vt(r)), steps: [X`$R_${a2}(${d2}^\circ)${vt(v)}=${vt(math_mv(RA[a2](d2), v))}$.`, X`Then $R_${a1}(${d1}^\circ)$: $${vt(r)}$.`] }; } });
function math_mv(M_, v) { return M_.map(r => r.reduce((s, x, i) => s + x * v[i], 0)); }

add({ id: 'r-homog', n: 'Homogeneous transforms', c: 'rob', pre: ['r-rot2', 'inv2'],
  idea: X`A pose in the plane is $T=\begin{pmatrix}R&\mathbf t\\\mathbf0^\top&1\end{pmatrix}$: a point in frame $B$ maps to frame $A$ by $\mathbf p_A=R\mathbf p_B+\mathbf t$. The inverse is $\mathbf p_B=R^\top(\mathbf p_A-\mathbf t)$.`,
  why: ['Why add a 1 to the coordinates?', ['It lets rotation and translation combine into one matrix multiplication, so chains of frames are matrix products', 'To normalise the vector', 'Because of perspective'], 0],
  gen() { const d = pick([0, 90, 180, -90]), [c, s] = cs_(d).map(Math.round), R_ = [[c, -s], [s, c]], t = [rnd(-5, 5), rnd(-5, 5)];
    if (Math.random() < .5) { const pB = [rnd(-4, 4), rnd(-4, 4)], pA = [c * pB[0] - s * pB[1] + t[0], s * pB[0] + c * pB[1] + t[1]];
      return { q: X`Frame $B$ sits at $(${t.join(',')})$ in frame $A$, rotated $${d}^\circ$. A point has $B$-coordinates $(${pB.join(',')})$. Find its $A$-coordinates.`, a: A.list(pA, vt(pA)), steps: [X`$R=${mt(R_)}$, $R\mathbf p_B=${vt([c * pB[0] - s * pB[1], s * pB[0] + c * pB[1]])}$.`, X`Add $\mathbf t$: $${vt(pA)}$.`] }; }
    const pA = [rnd(-6, 6), rnd(-6, 6)], dd = [pA[0] - t[0], pA[1] - t[1]], pB = [c * dd[0] + s * dd[1], -s * dd[0] + c * dd[1]];
    return { q: X`Frame $B$ sits at $(${t.join(',')})$ in frame $A$, rotated $${d}^\circ$. A point has $A$-coordinates $(${pA.join(',')})$. Find its $B$-coordinates.`, a: A.list(pB, vt(pB)), steps: [X`$\mathbf p_A-\mathbf t=${vt(dd)}$.`, X`$R^\top${vt(dd)}=${vt(pB)}$.`] }; } });

add({ id: 'r-fk', n: 'Forward kinematics', c: 'rob', pre: ['r-rot2'],
  idea: X`For a planar 2-link arm: $x=L_1\cos\theta_1+L_2\cos(\theta_1+\theta_2)$, $y=L_1\sin\theta_1+L_2\sin(\theta_1+\theta_2)$, where $\theta_2$ is measured relative to link 1. Give 3 d.p. or exact.`,
  why: ['Why does the second link use θ₁ + θ₂?', ['The second joint angle is relative to link 1, so its absolute angle adds both', 'Because the links are equal', 'It uses only θ₂'], 0],
  gen() { const L1 = rnd(1, 4), L2 = rnd(1, 4), t1 = pick(ANG), t2 = pick(ANG.filter(x => x)), [c1, s1] = cs_(t1), [c12, s12] = cs_(t1 + t2), p = [L1 * c1 + L2 * c12, L1 * s1 + L2 * s12];
    return { q: X`A planar arm has $L_1=${L1}$, $L_2=${L2}$, $\theta_1=${t1}^\circ$, $\theta_2=${t2}^\circ$. Find the end-effector position.`, a: A.list(p, `(${d4(p[0])},\\ ${d4(p[1])})`, p.map(v => v.toFixed(4)).join(', '), true, .0006), steps: [X`$\theta_1+\theta_2=${t1 + t2}^\circ$.`, X`$x=${L1}\cos${t1}^\circ+${L2}\cos${t1 + t2}^\circ\approx${d4(p[0])}$, $y\approx${d4(p[1])}$.`] }; } });

add({ id: 'r-ik', n: 'Inverse kinematics', c: 'rob', pre: ['r-fk', 'vec-angle'],
  idea: X`For a 2-link arm reaching $(x,y)$: the law of cosines gives $\cos\theta_2=\frac{x^2+y^2-L_1^2-L_2^2}{2L_1L_2}$. There are usually two solutions (elbow up and elbow down, $\pm\theta_2$). Give degrees to 1 d.p.`,
  why: ['When does the inverse kinematics have no solution?', [X`When $|\cos\theta_2|>1$: the target is further than $L_1+L_2$ or closer than $|L_1-L_2|$`, 'When x is negative', 'It always has exactly one solution'], 0],
  gen() { const L1 = rnd(2, 5), L2 = rnd(1, 4), t2 = pick([30, 45, 60, 90, 120, 135, 150]), t1 = pick(ANG), [c1, s1] = cs_(t1), [c12, s12] = cs_(t1 + t2), x = +(L1 * c1 + L2 * c12).toFixed(3), y = +(L1 * s1 + L2 * s12).toFixed(3), cth = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2), th = Math.acos(Math.max(-1, Math.min(1, cth))) * 180 / Math.PI;
    return { q: X`A 2-link arm with $L_1=${L1}$, $L_2=${L2}$ must reach $(${x},${y})$. Find the elbow angle $\theta_2\in(0^\circ,180^\circ)$ to 1 d.p.`, a: A.dp(th, 1), steps: [X`$\cos\theta_2=\frac{${x}^2+${y}^2-${L1 * L1}-${L2 * L2}}{${2 * L1 * L2}}\approx${cth.toFixed(4)}$.`, X`$\theta_2\approx${th.toFixed(1)}^\circ$.`] }; } });

add({ id: 'r-jac', n: 'Manipulator Jacobians', c: 'rob', pre: ['r-fk', 'c2-partial', 'det2'],
  idea: X`The Jacobian maps joint velocities to end-effector velocity: $\dot{\mathbf p}=J(\boldsymbol\theta)\dot{\boldsymbol\theta}$. For the planar 2-link arm, $\det J=L_1L_2\sin\theta_2$, so the arm is singular when fully stretched or folded ($\theta_2=0^\circ$ or $180^\circ$).`,
  why: ['What happens physically at a singularity?', ['The end effector loses the ability to move in some direction, and the joint speeds needed nearby blow up', 'The arm moves faster', 'Nothing changes'], 0],
  gen() { const L1 = rnd(1, 4), L2 = rnd(1, 4);
    if (Math.random() < .3) return { q: X`For a planar 2-link arm with $L_1=${L1}$, $L_2=${L2}$, at which elbow angles $\theta_2$ is the Jacobian singular?`, a: A.mc([X`$0^\circ$ and $180^\circ$`, X`$90^\circ$ only`, X`$45^\circ$ and $135^\circ$`, 'Never'], 0), steps: [X`$\det J=${L1 * L2}\sin\theta_2=0$.`, X`So $\theta_2=0^\circ$ or $180^\circ$.`] };
    const t2 = pick([30, 45, 60, 90, 120, 135, 150, -30, -60, -90]), s = Math.sin(t2 * Math.PI / 180), [st, ss] = exact(s);
    return { q: X`For a planar 2-link arm with $L_1=${L1}$, $L_2=${L2}$, find $\det J$ at $\theta_2=${t2}^\circ$.`, a: A.num(L1 * L2 * s, X`${L1 * L2}\cdot${st}`, `${L1 * L2}*(${ss})`), steps: [X`$\det J=L_1L_2\sin\theta_2=${L1 * L2}\sin${t2}^\circ$.`, X`$=${L1 * L2}\cdot${st}\approx${d4(L1 * L2 * s)}$.`] }; } });

add({ id: 'r-skew', n: 'Skew-symmetric matrices', c: 'rob', pre: ['fm-cross'],
  idea: X`$[\boldsymbol\omega]_\times=\begin{pmatrix}0&-\omega_z&\omega_y\\\omega_z&0&-\omega_x\\-\omega_y&\omega_x&0\end{pmatrix}$ satisfies $[\boldsymbol\omega]_\times\mathbf v=\boldsymbol\omega\times\mathbf v$. These matrices form $\mathfrak{so}(3)$, the tangent space of rotations; angular velocity lives here.`,
  why: [X`Why is $[\boldsymbol\omega]_\times$ skew-symmetric?`, [X`Differentiating $R^\top R=I$ gives $\dot R^\top R+R^\top\dot R=0$, so $R^\top\dot R$ is skew-symmetric`, 'By coincidence', 'Because cross products are commutative'], 0],
  gen() { const w = rv(3).map(x => Math.max(-4, Math.min(4, x))), S = [[0, -w[2], w[1]], [w[2], 0, -w[0]], [-w[1], w[0], 0]];
    if (Math.random() < .5) return { q: X`Write $[\boldsymbol\omega]_\times$ for $\boldsymbol\omega=${vt(w)}$, row by row.`, a: A.list(S.flat(), mt(S)), steps: [X`$${mt(S)}$.`] };
    const v = rv(3).map(x => Math.max(-4, Math.min(4, x))), r = cross(w, v); return { q: X`With $\boldsymbol\omega=${vt(w)}$, compute $[\boldsymbol\omega]_\times${vt(v)}$.`, a: A.list(r, vt(r)), steps: [X`$[\boldsymbol\omega]_\times=${mt(S)}$.`, X`Product $=\boldsymbol\omega\times\mathbf v=${vt(r)}$.`] }; } });

const QR = [[1, 2, 2], [2, 1, -2], [2, -2, 1]];
add({ id: 'r-rodrigues', n: 'Rotation angle from a matrix', c: 'rob', pre: ['r-rot3', 'eigen'],
  idea: X`Every 3D rotation is a rotation by some angle $\theta$ about an axis (Euler's theorem). The trace is basis-independent: $\operatorname{tr}R=1+2\cos\theta$, so $\theta=\cos^{-1}\frac{\operatorname{tr}R-1}{2}$. The axis is the eigenvector with eigenvalue 1.`,
  why: [X`Why is $\operatorname{tr}R=1+2\cos\theta$ for any axis?`, [X`In a basis aligned with the axis, R is the identity on the axis plus a 2D rotation, with trace $1+2\cos\theta$; trace is unchanged by change of basis`, 'Because the diagonal holds cosines in any basis', 'It only holds for the z-axis'], 0],
  gen() { if (Math.random() < .35) { const Pm = Math.random() < .5 ? [[0, 0, 1], [1, 0, 0], [0, 1, 0]] : [[0, 1, 0], [0, 0, 1], [1, 0, 0]]; return { chk: { k: 'rotang', R: Pm }, q: X`Find the rotation angle (degrees) of $R=${mt(Pm)}$.`, a: A.num(120), steps: [X`$\operatorname{tr}R=0$.`, X`$\cos\theta=\frac{0-1}2=-\frac12$, so $\theta=120^\circ$.`] }; }
    const ax_ = pick(['x', 'y', 'z']), d = pick([90, 180]), Rm = RA[ax_](d), M9 = mul(mul(QR, Rm), QR), Rr = M9.map(r => r.map(x => x / 9)), tr = Rr[0][0] + Rr[1][1] + Rr[2][2];
    return { chk: { k: 'rotang', R: Rr }, q: X`Find the rotation angle (degrees) of $R=\frac19${mt(M9)}$.`, a: A.num(d), steps: [X`$\operatorname{tr}R=${ft(Math.round(tr * 9), 9)}$.`, X`$\cos\theta=\frac{${ft(Math.round(tr * 9), 9)}-1}{2}=${ft(Math.round((tr - 1) * 9), 18)}$, so $\theta=${d}^\circ$.`] }; } });

const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const qT = q => `(${q.join(',\\ ')})`;
add({ id: 'r-quat', n: 'Quaternion multiplication', c: 'rob', pre: ['fm-complex', 'fm-cross'],
  idea: X`$q=(w,\mathbf v)$ with $i^2=j^2=k^2=ijk=-1$. Product: $(w_1,\mathbf v_1)(w_2,\mathbf v_2)=(w_1w_2-\mathbf v_1\cdot\mathbf v_2,\ w_1\mathbf v_2+w_2\mathbf v_1+\mathbf v_1\times\mathbf v_2)$. Not commutative. Enter w, x, y, z.`,
  why: ['Why is quaternion multiplication not commutative?', ['The cross-product term changes sign when the order swaps', 'Because w comes first', 'It is commutative'], 0],
  gen() { const a = [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)], b = [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)], r = qmul(a, b);
    return { chk: { k: 'quat', a, b }, q: X`Compute $q_1q_2$ for $q_1=${qT(a)}$, $q_2=${qT(b)}$ (as $(w,x,y,z)$).`, a: A.list(r, qT(r)), steps: [X`$w=${a[0]}\cdot${pn(b[0])}-\mathbf v_1\cdot\mathbf v_2=${r[0]}$.`, X`$\mathbf v=${a[0]}\mathbf v_2+${pn(b[0])}\mathbf v_1+\mathbf v_1\times\mathbf v_2=${vt(r.slice(1))}$.`] }; } });

add({ id: 'r-quatrot', n: 'Rotations with quaternions', c: 'rob', pre: ['r-quat', 'r-rot3'],
  idea: X`A rotation by $\theta$ about unit axis $\mathbf u$ is $q=\left(\cos\frac\theta2,\ \sin\frac\theta2\,\mathbf u\right)$, and it rotates $\mathbf v$ by $q\,(0,\mathbf v)\,q^{*}$. Note $q$ and $-q$ give the same rotation. Give 3 d.p. or exact.`,
  why: ['Why the half-angle θ/2?', ['The rotation uses q twice (q v q*), so each copy contributes half the angle', 'To keep q a unit vector', 'Historical convention only'], 0],
  gen() { const ax_ = pick([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
    if (Math.random() < .5) { const d = pick([60, 90, 120, 180]), c = Math.cos(d * Math.PI / 360), s = Math.sin(d * Math.PI / 360), q = [c, ...ax_.map(u => u * s)];
      return { q: X`Write the unit quaternion for a rotation of $${d}^\circ$ about $${vt(ax_)}$ (as $(w,x,y,z)$, $w\ge0$).`, a: A.list(q, `(${q.map(x => exT(x)).join(',\\ ')})`, q.map(x => x.toFixed(5)).join(', '), true, .0006), steps: [X`$\left(\cos${d / 2}^\circ,\ \sin${d / 2}^\circ\,\mathbf u\right)$.`, X`$=(${q.map(x => exT(x)).join(',\\ ')})$.`] }; }
    const d = pick([90, -90, 180]), v = rv(3).map(x => Math.max(-4, Math.min(4, x))), name = ax_[0] ? 'x' : ax_[1] ? 'y' : 'z', r = math_mv(RA[name](d), v), c = Math.cos(d * Math.PI / 360), s = Math.sin(d * Math.PI / 360);
    return { chk: { k: 'qrot', ax: ax_, d, v }, q: X`Rotate $${vt(v)}$ by $${d}^\circ$ about the $${name}$-axis using $q\,(0,\mathbf v)\,q^*$.`, a: A.list(r, vt(r)), steps: [X`$q=\left(${exT(c)},\ ${exT(s)}\,\mathbf e_${name}\right)$.`, X`$q(0,\mathbf v)q^*$ gives $${vt(r)}$ (the same as $R_${name}(${d}^\circ)\mathbf v$).`] }; } });

add({ id: 'r-laplace', n: 'Laplace transforms', c: 'rob', pre: ['integ-std', 'c2-improper'],
  idea: X`$\mathcal L\{f\}(s)=\int_0^\infty e^{-st}f(t)\,dt$. Key pairs: $e^{at}\mapsto\frac1{s-a}$, $t^n\mapsto\frac{n!}{s^{n+1}}$, $\sin\omega t\mapsto\frac\omega{s^2+\omega^2}$, $\cos\omega t\mapsto\frac s{s^2+\omega^2}$, and $e^{at}f(t)\mapsto F(s-a)$. Enter an expression in s.`,
  why: ['Why do engineers use Laplace transforms for linear ODEs?', ['Derivatives become multiplication by s, turning differential equations into algebra', 'Because time becomes discrete', 'It removes initial conditions'], 0],
  gen() { const f = rnd(0, 4), k = nz(-4, 4), a = nz(-3, 3), w = rnd(1, 5), n = rnd(1, 4);
    if (f === 0) return { chk: { k: 'lap', f: `${k}*e^(${a}*t)`, s0: 5 }, q: X`Find $\mathcal L\{${ck(k)}e^{${ax(a, 't')}}\}$.`, a: A.ex(`${k}/(s - (${a}))`, X`\frac{${k}}{s ${sg(-a)}}`, null, 's'), steps: [X`$\mathcal L\{e^{at}\}=\frac1{s-a}$.`, X`$\frac{${k}}{s ${sg(-a)}}$.`] };
    if (f === 1) return { chk: { k: 'lap', f: `${k}*t^${n}`, s0: 5 }, q: X`Find $\mathcal L\{${ck(k)}t^{${n}}\}$.`, a: A.ex(`${k * fact(n)}/s^${n + 1}`, X`\frac{${k * fact(n)}}{s^{${n + 1}}}`, null, 's'), steps: [X`$\mathcal L\{t^n\}=\frac{n!}{s^{n+1}}$, $${n}!=${fact(n)}$.`, X`$\frac{${k * fact(n)}}{s^{${n + 1}}}$.`] };
    if (f === 2) return { chk: { k: 'lap', f: `${k}*sin(${w}*t)`, s0: 5 }, q: X`Find $\mathcal L\{${ck(k)}\sin ${ax(w, 't')}\}$.`, a: A.ex(`${k * w}/(s^2 + ${w * w})`, X`\frac{${k * w}}{s^2+${w * w}}`, null, 's'), steps: [X`$\frac{\omega}{s^2+\omega^2}$ with $\omega=${w}$, times ${k}.`] };
    if (f === 3) return { chk: { k: 'lap', f: `${k}*cos(${w}*t)`, s0: 5 }, q: X`Find $\mathcal L\{${ck(k)}\cos ${ax(w, 't')}\}$.`, a: A.ex(`${k}*s/(s^2 + ${w * w})`, X`\frac{${ck(k)}s}{s^2+${w * w}}`, null, 's'), steps: [X`$\frac{s}{s^2+\omega^2}$ with $\omega=${w}$, times ${k}.`] };
    return { chk: { k: 'lap', f: `e^(${a}*t)*sin(${w}*t)`, s0: 6 }, q: X`Find $\mathcal L\{e^{${ax(a, 't')}}\sin ${ax(w, 't')}\}$.`, a: A.ex(`${w}/((s - (${a}))^2 + ${w * w})`, X`\frac{${w}}{(s ${sg(-a)})^2+${w * w}}`, null, 's'), steps: [X`Shift: $\mathcal L\{e^{at}f\}=F(s-a)$ with $F=\frac{${w}}{s^2+${w * w}}$.`, X`$\frac{${w}}{(s ${sg(-a)})^2+${w * w}}$.`] }; } });

const polesPick = () => { if (Math.random() < .5) { let r1, r2; do { r1 = rnd(-5, 3); r2 = rnd(-5, 3); } while (r1 === r2); return { roots: [[r1, 0], [r2, 0]], p: -(r1 + r2), q: r1 * r2 }; } const al = rnd(-4, 2), be = rnd(1, 4); return { roots: [[al, be], [al, -be]], p: -2 * al, q: al * al + be * be }; };
add({ id: 'r-poles', n: 'Poles and stability', c: 'rob', pre: ['r-laplace', 'fm-cquad'],
  idea: X`The poles of $G(s)$ are the roots of its denominator. A continuous-time system is (asymptotically) stable iff every pole has negative real part. Complex poles give oscillation; their real part sets the decay rate.`,
  why: ['Why does a pole with positive real part mean instability?', [X`Each pole $p$ contributes a term $e^{pt}$ to the response, which grows if $\operatorname{Re}p>0$`, 'Because the gain is negative', 'Positive poles are stable'], 0],
  gen() { const { roots, p, q } = polesPick(), K = rnd(1, 9), den = P([1, p, q], 's'), st = roots.every(r => r[0] < 0);
    if (Math.random() < .5) return { q: X`Find the poles of $G(s)=\frac{${K}}{${den}}$.`, a: A.cx(roots, roots.map(r => cxt(r[0], r[1])).join(',\\ '), roots.map(r => cxs(r[0], r[1])).join(', ')), steps: [X`Solve $${den}=0$.`, X`Poles: $${roots.map(r => cxt(r[0], r[1])).join(',\\ ')}$.`] };
    return { q: X`Is $G(s)=\frac{${K}}{${den}}$ stable?`, a: A.mc(['Stable', 'Not stable'], st ? 0 : 1), steps: [X`Poles: $${roots.map(r => cxt(r[0], r[1])).join(',\\ ')}$.`, st ? 'All real parts negative: stable.' : 'A pole has real part ≥ 0: not stable.'] }; } });

add({ id: 'r-first', n: 'First-order systems', c: 'rob', pre: ['r-poles', 'c2-ifactor'],
  idea: X`$G(s)=\frac{K}{\tau s+1}$: gain $K$, time constant $\tau$. Step response $y(t)=K(1-e^{-t/\tau})$ reaches about 63.2% of its final value at $t=\tau$. Write $\frac{b}{s+a}$ as $\frac{b/a}{s/a+1}$. Enter K, τ.`,
  why: ['What does the time constant τ tell you?', ['How quickly the response settles: after τ it has covered about 63% of the way, after about 4τ it is within 2%', 'The final value', 'The overshoot'], 0],
  gen() { const a = rnd(1, 8), b = rnd(1, 12);
    if (Math.random() < .6) return { q: X`For $G(s)=\frac{${b}}{s+${a}}$, find the DC gain $K$ and time constant $\tau$.`, a: listQ([Q(b, a), Q(1, a)], true, X`K=${ft(b, a)},\ \tau=${ft(1, a)}`), steps: [X`$\frac{${b}}{s+${a}}=\frac{${ft(b, a)}}{${ft(1, a)}s+1}$.`, X`$K=${ft(b, a)}$, $\tau=${ft(1, a)}$.`] };
    const v = b / a * (1 - Math.exp(-1)); return { q: X`$G(s)=\frac{${b}}{s+${a}}$ receives a unit step. Find the output at $t=\tau$, to 4 significant figures.`, a: A.rel(v, X`${ft(b, a)}(1-e^{-1})`, `(${b}/${a})*(1-e^(-1))`), steps: [X`$y(t)=${ft(b, a)}(1-e^{-${a}t})$ and $\tau=${ft(1, a)}$.`, X`$y(\tau)=${ft(b, a)}(1-e^{-1})\approx${v.toPrecision(4)}$.`] }; } });

add({ id: 'r-second', n: 'Second-order systems', c: 'rob', pre: ['r-first'],
  idea: X`$G(s)=\frac{\omega_n^2}{s^2+2\zeta\omega_ns+\omega_n^2}$: natural frequency $\omega_n$, damping ratio $\zeta$. Underdamped ($\zeta<1$) responses overshoot by $100e^{-\pi\zeta/\sqrt{1-\zeta^2}}\%$.`,
  why: ['What happens as ζ increases from 0 to 1?', ['Oscillation and overshoot shrink; at ζ = 1 (critical damping) there is none', 'The system becomes unstable', 'The natural frequency increases'], 0],
  gen() { if (Math.random() < .5) { const wn = rnd(1, 6), p = rnd(1, 2 * wn * 2 - 1); return { q: X`For the characteristic polynomial $s^2+${p}s+${wn * wn}$, find $\omega_n$ and $\zeta$.`, a: listQ([Q(wn), Q(p, 2 * wn)], true, X`\omega_n=${wn},\ \zeta=${ft(p, 2 * wn)}`), steps: [X`$\omega_n^2=${wn * wn}\Rightarrow\omega_n=${wn}$.`, X`$2\zeta\omega_n=${p}\Rightarrow\zeta=${ft(p, 2 * wn)}$.`] }; }
    const z = pick([.2, .3, .4, .5, .6, .7]), v = 100 * Math.exp(-Math.PI * z / Math.sqrt(1 - z * z));
    return { q: X`A second-order system has $\zeta=${z}$. Find the percentage overshoot of its step response, to 2 d.p.`, a: A.dp(v, 2), steps: [X`$100e^{-\pi\cdot${z}/\sqrt{1-${z}^2}}$.`, X`$\approx${v.toFixed(2)}\%$.`] }; } });

add({ id: 'r-fvt', n: 'Steady state and the final value theorem', c: 'rob', pre: ['r-poles'],
  idea: X`If the system is stable, $\lim_{t\to\infty}y(t)=\lim_{s\to0}sY(s)$. For a unit step input $Y=G(s)/s$, so the steady state is $G(0)$. With unity feedback and gain $K_p$, the step error is $\frac1{1+K_pG(0)}$.`,
  why: ['Why must the system be stable to use the final value theorem?', ['If it is unstable y(t) has no limit, but the formula would still return a (meaningless) number', 'Because s must be positive', 'It works for any system'], 0],
  gen() { if (Math.random() < .5) { const a1 = rnd(1, 8), a0 = rnd(1, 12), b1 = rnd(0, 5), b0 = rnd(1, 12); return { q: X`Find the steady-state unit-step response of $G(s)=\frac{${P([b1, b0], 's')}}{s^2+${a1}s+${a0}}$.`, a: A.fr(b0, a0), steps: [X`Denominator coefficients are positive, so it is stable.`, X`$G(0)=\frac{${b0}}{${a0}}=${ft(b0, a0)}$.`] }; }
    const a = rnd(1, 6), b = rnd(1, 6), K = rnd(1, 10); return { q: X`Plant $G(s)=\frac{${b}}{s+${a}}$ is under unity feedback with proportional gain $K_p=${K}$. Find the steady-state error for a unit step.`, a: A.fr(a, a + K * b), steps: [X`$G(0)=${ft(b, a)}$.`, X`$e_{ss}=\frac1{1+${K}\cdot${ft(b, a)}}=${ft(a, a + K * b)}$.`] }; } });

add({ id: 'r-ss', n: 'State-space stability', c: 'rob', pre: ['eigen', 'r-poles'],
  idea: X`For $\dot{\mathbf x}=A\mathbf x$: stable iff every eigenvalue of $A$ has negative real part. For $\mathbf x_{k+1}=A\mathbf x_k$: stable iff every eigenvalue has $|\lambda|<1$.`,
  why: ['Why do eigenvalues decide stability?', [X`In the eigenbasis each mode evolves as $e^{\lambda t}$ (or $\lambda^k$), so it decays exactly when the stated condition holds`, 'Because the trace is negative', 'Because A is invertible'], 0],
  gen() { const disc = Math.random() < .5, P_ = pick(UNI); let l1, l2; if (disc) { l1 = rnd(-3, 3) / 2; l2 = rnd(-3, 3) / 2; } else { l1 = rnd(-4, 2); l2 = rnd(-4, 2); } const M_ = mul(mul(P_, [[l1, 0], [0, l2]]), inv2i(P_)), st = disc ? Math.abs(l1) < 1 && Math.abs(l2) < 1 : l1 < 0 && l2 < 0;
    return { q: X`Is the ${disc ? 'discrete-time system $\\mathbf x_{k+1}' : 'continuous-time system $\\dot{\\mathbf x}'}=${mt(M_.map(r => r.map(x => ft(Math.round(x * 2), 2))))}\mathbf x${disc ? '_k' : ''}$ stable?`, a: A.mc(['Stable', 'Not stable'], st ? 0 : 1), steps: [X`Eigenvalues: $${ft(l1 * 2, 2)}$ and $${ft(l2 * 2, 2)}$.`, disc ? (st ? 'Both inside the unit circle: stable.' : 'One has |λ| ≥ 1: not stable.') : (st ? 'Both negative: stable.' : 'One is ≥ 0: not stable.')] }; } });

add({ id: 'r-ctrb', n: 'Controllability', c: 'rob', pre: ['r-ss', 'det2'],
  idea: X`$\dot{\mathbf x}=A\mathbf x+B\mathbf u$ is controllable iff the controllability matrix $\mathcal C=[B\ \ AB\ \ \cdots\ \ A^{n-1}B]$ has full rank. For $n=2$ with one input: $\det[B\ \ AB]\neq0$.`,
  why: ['What does an uncontrollable system mean physically?', ['Some direction of the state cannot be influenced by the input at all', 'The system is unstable', 'The input is too weak'], 0],
  gen() { const M_ = rm(2, -3, 3); let B = [rnd(-2, 2), rnd(-2, 2)]; if (Math.random() < .3) { const { l1, M: E } = eigMat(); M_.splice(0, 2, ...E); const r0 = [E[0][0] - l1, E[0][1]], r1 = [E[1][0], E[1][1] - l1], row = (r0[0] || r0[1]) ? r0 : r1; B = [row[1], -row[0]]; }
    if (B.every(x => !x)) B = [1, 0]; const AB = [dot(M_[0], B), dot(M_[1], B)], d = B[0] * AB[1] - B[1] * AB[0];
    if (Math.random() < .5) return { q: X`For $A=${mt(M_)}$, $B=${vt(B)}$, find $\det[B\ \ AB]$.`, a: A.num(d), steps: [X`$AB=${vt(AB)}$.`, X`$\det${mt([[B[0], AB[0]], [B[1], AB[1]]])}=${d}$.`] };
    return { q: X`Is $\dot{\mathbf x}=${mt(M_)}\mathbf x+${vt(B)}u$ controllable?`, a: A.mc(['Controllable', 'Not controllable'], d ? 0 : 1), steps: [X`$AB=${vt(AB)}$, $\det[B\ \ AB]=${d}$.`, d ? 'Non-zero: controllable.' : 'Zero: not controllable.'] }; } });

add({ id: 'r-kalman', n: 'The 1D Kalman filter', c: 'rob', pre: ['p2-condgauss'],
  idea: X`Predict: $\hat x^-=a\hat x+bu$, $P^-=a^2P+Q$. Update with measurement $z$ (noise variance $R$): gain $K=\frac{P^-}{P^-+R}$, $\hat x=\hat x^-+K(z-\hat x^-)$, $P=(1-K)P^-$. Enter the mean, then the variance.`,
  why: ['Why does the Kalman gain lie between 0 and 1?', ['It weighs the measurement against the prediction by their relative certainty', 'Because it is a probability', 'It can exceed 1'], 0],
  gen() { if (Math.random() < .6) { const mu = rnd(-10, 10), Pv = rnd(1, 9), z = mu + nz(-6, 6), R = rnd(1, 9), K = Q(Pv, Pv + R), m = qa(Q(mu), qm(K, Q(z - mu))), Pn = qm(qs(Q(1), K), Q(Pv));
      return { q: X`Prior: mean ${mu}, variance ${Pv}. Measurement $z=${z}$ with noise variance ${R}. Find the updated mean and variance.`, a: listQ([m, Pn], true, X`\hat x=${qt(m)},\ P=${qt(Pn)}`), steps: [X`$K=\frac{${Pv}}{${Pv}+${R}}=${qt(K)}$.`, X`$\hat x=${mu}+${qt(K)}(${z}-${pn(mu)})=${qt(m)}$, $P=(1-${qt(K)})\cdot${Pv}=${qt(Pn)}$.`] }; }
    const a = pick([1, 2, -1]), b = rnd(0, 3), u = rnd(-3, 3), mu = rnd(-5, 5), Pv = rnd(1, 6), Qv = rnd(1, 4), m = a * mu + b * u, Pm = a * a * Pv + Qv;
    return { q: X`Model $x_{k+1}=${a === 1 ? '' : a === -1 ? '-' : a}x_k+${b}u_k+w_k$ with $\operatorname{Var}w=${Qv}$. Current estimate: mean ${mu}, variance ${Pv}; input $u=${u}$. Predict the next mean and variance.`, a: A.list([m, Pm], X`\hat x^-=${m},\ P^-=${Pm}`), steps: [X`$\hat x^-=${a}\cdot${pn(mu)}+${b}\cdot${pn(u)}=${m}$.`, X`$P^-=${a}^2\cdot${Pv}+${Qv}=${Pm}$.`] }; } });

add({ id: 'r-pcontrol', n: 'Proportional control and pole placement', c: 'rob', pre: ['r-first', 'r-fvt'],
  idea: X`For plant $\frac1{s+a}$ under unity feedback with gain $K$, the closed loop is $\frac{K}{s+a+K}$, with pole at $s=-(a+K)$. Choosing $K$ places the pole; stability needs $a+K>0$.`,
  why: ['Why can feedback stabilise an unstable plant?', ['Feedback moves the closed-loop pole; enough gain pushes it into the left half-plane', 'Because it removes the plant', 'It cannot'], 0],
  gen() { const a = nz(-5, 5);
    if (Math.random() < .5) { const p = rnd(Math.max(1, -a + 1), 10); return { q: X`Plant $\frac1{s ${sg(a)}}$ with unity feedback and gain $K$. Choose $K$ so the closed-loop pole is at $s=-${p}$.`, a: A.num(p - a), steps: [X`Closed-loop pole: $s=-(${a}+K)$.`, X`$${a}+K=${p}\Rightarrow K=${p - a}$.`] }; }
    return { q: X`Plant $\frac1{s ${sg(a)}}$ with unity feedback and gain $K$. What is the infimum of gains that make the loop stable?`, a: A.num(-a), steps: [X`Pole at $-(${a}+K)$; need $${a}+K>0$.`, X`$K>${-a}$.`] }; } });
