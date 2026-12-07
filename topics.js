/* Gradient: topic graph and problem generators.
   Every problem is generated in code with its answer computed, so practice is unlimited and answers are exact. */
const X = String.raw;
const BS = "\\";
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const nz = (a, b) => { let v; do v = rnd(a, b); while (v === 0); return v; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
const red = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return [n / g, d / g]; };
const ft = (n, d = 1) => { [n, d] = red(n, d); return d === 1 ? `${n}` : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`; };
const fs = (n, d = 1) => { [n, d] = red(n, d); return d === 1 ? `${n}` : `${n}/${d}`; };
const pn = v => v < 0 ? `(${v})` : `${v}`;
const sg = v => v < 0 ? `- ${-v}` : `+ ${v}`;
const fact = n => n <= 1 ? 1 : n * fact(n - 1);
const nCr = (n, r) => Math.round(fact(n) / (fact(r) * fact(n - r)));
const ck = k => k === 1 ? '' : k === -1 ? '-' : `${k}`;                 // coefficient in tex
const cf = (n, d) => { [n, d] = red(n, d); return d === 1 ? ck(n) : ft(n, d); }; // fractional coefficient in tex
const ax = (a, v = 'x') => `${ck(a)}${v}`;
function terms(ts, v = 'x', str = false) {
  let s = '';
  for (const t of ts) {
    let [n, d] = red(t.n, t.d || 1); if (!n) continue;
    const neg = n < 0; n = Math.abs(n); const p = t.p;
    let body;
    if (str) { const c = d === 1 ? `${n}` : `(${n}/${d})`; body = p === 0 ? c : (c === '1' ? '' : c + '*') + v + (p === 1 ? '' : p > 0 ? `^${p}` : `^(${p})`); }
    else { const c = d === 1 ? (n === 1 && p !== 0 ? '' : `${n}`) : `\\frac{${n}}{${d}}`; body = p === 0 ? (d === 1 ? `${n}` : c) : c + v + (p === 1 ? '' : `^{${p}}`); }
    s += s ? (neg ? ' - ' : ' + ') + body : (neg ? '-' : '') + body;
  }
  return s || '0';
}
const P = (cs, v = 'x') => terms(cs.map((n, i) => ({ n, p: cs.length - 1 - i })), v);
const Ps = (cs, v = 'x') => terms(cs.map((n, i) => ({ n, p: cs.length - 1 - i })), v, true);
const pev = (cs, x) => cs.reduce((s, c) => s * x + c, 0);
const mt = rows => `\\begin{pmatrix}${rows.map(r => r.join(' & ')).join(' \\\\ ')}\\end{pmatrix}`;
const vt = v => mt(v.map(x => [x]));

const A = {
  num: (v, show, ans, tol) => ({ t: 'num', v, show: show ?? `${v}`, ans: ans ?? `${v}`, tol }),
  fr: (n, d = 1) => { const [a, b] = red(n, d); return { t: 'num', v: a / b, show: ft(a, b), ans: fs(a, b), lowest: true }; },
  dp: (v, dp = 3) => ({ t: 'num', v, show: v.toFixed(dp), ans: v.toFixed(dp), tol: 0.6 * 10 ** -dp, dp }),
  ex: (v, show, form, vr) => ({ t: 'expr', v, show, ans: v, form, vr }),
  anti: (v, show, pos) => ({ t: 'anti', v, show: show + ' + C', ans: v, pos }),
  list: (vals, show, ans, ordered = true, tol) => ({ t: 'list', v: vals, show, ans: ans ?? vals.join(', '), ordered, tol }),
  mc: (opts, i) => ({ t: 'mc', opts, v: i, show: opts[i] }),
  txt: (v, show) => ({ t: 'text', v: `${v}`, show: show ?? `\\texttt{${v}}`, ans: `${v}`, binary: /^[01]+$/.test(`${v}`) }),
  surd: (k, m) => ({ t: 'surd', k, m, show: `${k === 1 ? '' : k}\\sqrt{${m}}`, ans: `${k}sqrt(${m})` }),
  ineq: (op, n, d = 1) => ({ t: 'ineq', op, v: n / d, show: `x ${({ '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge' })[op]} ${ft(n, d)}`, ans: `x ${op} ${fs(n, d)}` })
};
const matAns = (rows, f = false) => A.list(rows.flat().map(([n, d]) => n / d), mt(rows.map(r => r.map(([n, d]) => ft(n, d)))), rows.flat().map(([n, d]) => fs(n, d)).join(', '));

const STAGES = ['GCSE', 'A-level', 'Further Maths', 'Undergraduate', 'Postgraduate'];
const COURSES = [
  { id: 'found', n: 'Foundations', d: 'Number sense, fractions, powers and surds', st: 0, lvl: 'GCSE' },
  { id: 'alg', n: 'Algebra', d: 'Expressions, equations and quadratics', st: 0, lvl: 'GCSE' },
  { id: 'func', n: 'Functions', d: 'Lines, functions, logs, trig and sequences', st: 1, lvl: 'A-level' },
  { id: 'calc', n: 'Calculus', d: 'Limits, differentiation and integration', st: 1, lvl: 'A-level' },
  { id: 'prob', n: 'Probability & statistics', d: 'Probability, Bayes, random variables', st: 1, lvl: 'A-level' },
  { id: 'lin', n: 'Linear algebra', d: 'Vectors, matrices and eigenvalues', st: 2, lvl: 'Further Maths' },
  { id: 'fm', n: 'Further Maths', d: 'Complex numbers, series, hyperbolics, 3D geometry', st: 2, lvl: 'Further Maths' },
  { id: 'disc', n: 'Discrete maths', d: 'Number bases, modular arithmetic, logic, counting', st: 3, lvl: 'Undergrad year 1' },
  { id: 'proof', n: 'Proof & logic', d: 'Quantifiers, direct proof, contradiction, induction, functions', st: 3, lvl: 'Undergrad year 1' },
  { id: 'calc2', n: 'Calculus II', d: 'Integration techniques, ODEs, multivariable calculus', st: 3, lvl: 'Undergrad year 1' },
  { id: 'lin2', n: 'Linear algebra II', d: 'Elimination, rank, eigenvectors, projections, SVD', st: 3, lvl: 'Undergrad years 1–2' },
  { id: 'prob2', n: 'Probability II', d: 'Continuous distributions, Gaussians, Markov chains, MLE', st: 3, lvl: 'Undergrad year 2' },
  { id: 'num', n: 'Numerical methods', d: 'Root finding, quadrature, ODE solvers, floating point, LU', st: 3, lvl: 'Undergrad year 2' },
  { id: 'ana', n: 'Real analysis', d: 'Limits with ε, suprema, series, continuity, uniform convergence', st: 3, lvl: 'Undergrad year 2' },
  { id: 'alg2', n: 'Abstract algebra', d: 'Groups, permutations, Lagrange, homomorphisms, Sylow, rings', st: 3, lvl: 'Undergrad years 2–3' },
  { id: 'opt', n: 'Optimisation', d: 'Convexity, gradient methods, Lagrange, LP, KKT', st: 3, lvl: 'Undergrad year 3' },
  { id: 'cx', n: 'Complex analysis', d: 'Holomorphic functions, residues, contour integrals', st: 3, lvl: 'Undergrad year 3' },
  { id: 'topo', n: 'Metric spaces & topology', d: 'Metrics, open sets, compactness, connectedness', st: 3, lvl: 'Undergrad year 3' },
  { id: 'rob', n: 'Robotics & control', d: 'Rotations, transforms, kinematics, quaternions, control, Kalman', st: 4, lvl: 'MSc' },
  { id: 'meas', n: 'Measure & functional analysis', d: 'Lebesgue measure, convergence theorems, Lp, Hilbert spaces', st: 4, lvl: 'MSc / PhD prep' }
];

const TOPICS = [];
const add = t => TOPICS.push(t);

/* ---------- Foundations ---------- */
add({ id: 'int-ops', n: 'Negative numbers', c: 'found', pre: [],
  idea: X`Same signs multiply or divide to a positive, different signs to a negative. Subtracting a negative adds: $a-(-b)=a+b$. Multiplication and division come before addition and subtraction.`,
  why: [X`Why is $(-3)\times(-4)$ positive?`, ['Multiplying by a negative reverses direction on the number line, and two reversals point back to positive', 'Two negatives always add to a positive', 'The minus signs cancel because they are written next to each other'], 0],
  gen() {
    if (Math.random() < .5) {
      let a = nz(-9, 9), b = nz(-9, 9); const c = nz(-20, 20); if (a > 0 && b > 0) a = -a; const p = a * b;
      return { q: X`Calculate $${a}\times${pn(b)} ${sg(c)}$.`, a: A.num(p + c),
        steps: [X`Multiply first: $${a}\times${pn(b)}=${p}$ (${(a < 0) === (b < 0) ? 'same signs give a positive' : 'different signs give a negative'}).`, X`Then $${p} ${sg(c)} = ${p + c}$.`] };
    }
    const a = nz(-9, 9), b = nz(-9, -1), c = nz(-12, 12), p = a * b;
    return { q: X`Calculate $${p}\div${pn(b)} - ${pn(c)}$.`, a: A.num(a - c),
      steps: [X`Divide first: $${p}\div${pn(b)}=${a}$.`, X`Subtracting $${pn(c)}$: $${a}-${pn(c)} = ${a - c}$${c < 0 ? ' (subtracting a negative adds)' : ''}.`] };
  } });

add({ id: 'bidmas', n: 'Order of operations', c: 'found', pre: ['int-ops'],
  idea: X`Evaluate brackets first, then powers, then multiplication and division (left to right), then addition and subtraction (left to right). Note $-3^2=-9$ but $(-3)^2=9$.`,
  why: [X`In $2+3\times4$, why do we multiply first?`, ['It is a convention, so every expression has exactly one agreed meaning', 'Multiplication always gives bigger numbers', 'Because it is further left'], 0],
  gen() {
    const f = rnd(0, 2);
    if (f === 0) { const a = nz(-10, 10), b = rnd(2, 5), c = rnd(1, 9), d = rnd(1, 9), br = c - d, v = a + b * br * br;
      return { q: X`Evaluate $${a} + ${b}\times(${c}-${d})^2$.`, a: A.num(v), steps: [X`Brackets: $${c}-${d}=${br}$.`, X`Power: $${pn(br)}^2=${br * br}$.`, X`Multiply: $${b}\times${br * br}=${b * br * br}$.`, X`Add: $${a}+${b * br * br}=${v}$.`] }; }
    if (f === 1) { const a = nz(-9, 9), b = rnd(1, 9), c = rnd(2, 6), d = rnd(2, 6), v = (a + b) * c - d * d;
      return { q: X`Evaluate $(${a}+${b})\times${c}-${d}^2$.`, a: A.num(v), steps: [X`Brackets: $${a}+${b}=${a + b}$.`, X`Power: $${d}^2=${d * d}$.`, X`Multiply: $${pn(a + b)}\times${c}=${(a + b) * c}$.`, X`Subtract: $${(a + b) * c}-${d * d}=${v}$.`] }; }
    const e = rnd(2, 6), b = e * rnd(1, 3), c = rnd(2, 9), a = rnd(-10, 20), v = a - b * c / e;
    return { q: X`Evaluate $${a}-${b}\times${c}\div${e}$.`, a: A.num(v), steps: [X`Multiplication and division left to right: $${b}\times${c}=${b * c}$, then $${b * c}\div${e}=${b * c / e}$.`, X`Subtract: $${a}-${b * c / e}=${v}$.`] };
  } });

add({ id: 'frac-simplify', n: 'Simplifying fractions', c: 'found', pre: ['int-ops'],
  idea: X`Divide numerator and denominator by their highest common factor (HCF). The value is unchanged because you are dividing by $\frac{g}{g}=1$.`,
  why: ['Why does dividing top and bottom by the same number keep the value?', [X`It is the same as dividing by $\frac{g}{g}=1$`, 'Division always preserves value', 'Because the numbers get smaller'], 0],
  gen() {
    let p, q; do { p = rnd(1, 15); q = rnd(2, 16); } while (gcd(p, q) !== 1 || p === q);
    const k = rnd(2, 9), n = p * k, d = q * k;
    return { q: X`Simplify $\frac{${n}}{${d}}$ fully.`, a: A.fr(p, q), steps: [X`The HCF of ${n} and ${d} is ${k}.`, X`$\frac{${n}\div${k}}{${d}\div${k}}=${ft(p, q)}$.`] };
  } });

add({ id: 'frac-add', n: 'Adding and subtracting fractions', c: 'found', pre: ['frac-simplify'],
  idea: X`Rewrite both fractions over a common denominator (the lowest common multiple of the denominators is neatest), then add or subtract the numerators. Simplify at the end.`,
  why: [X`Why is $\frac12+\frac13$ not $\frac25$?`, ['The pieces are different sizes, so both must be rewritten in same-size pieces first', 'Fractions cannot be added', 'You only add numerators when denominators are prime'], 0],
  gen() {
    let b, d; do { b = rnd(2, 10); d = rnd(2, 10); } while (b === d);
    const a = rnd(1, b + 3), c = rnd(1, d + 3), s = Math.random() < .5 ? 1 : -1, L = lcm(b, d), an = a * L / b, cn = c * L / d, r = an + s * cn;
    return { q: X`Calculate $\frac{${a}}{${b}} ${s > 0 ? '+' : '-'} \frac{${c}}{${d}}$.`, a: A.fr(r, L),
      steps: [X`Lowest common denominator: $\mathrm{lcm}(${b},${d})=${L}$.`, X`$\frac{${a}}{${b}}=\frac{${an}}{${L}}$ and $\frac{${c}}{${d}}=\frac{${cn}}{${L}}$.`, X`$\frac{${an} ${s > 0 ? '+' : '-'} ${cn}}{${L}}=\frac{${r}}{${L}}=${ft(r, L)}$.`] };
  } });

add({ id: 'frac-mul', n: 'Multiplying and dividing fractions', c: 'found', pre: ['frac-simplify'],
  idea: X`Multiply numerators together and denominators together: $\frac ab\times\frac cd=\frac{ac}{bd}$. To divide, multiply by the reciprocal: $\frac ab\div\frac cd=\frac ab\times\frac dc$.`,
  why: [X`Why does dividing by $\frac cd$ equal multiplying by $\frac dc$?`, [X`Because $\frac cd\times\frac dc=1$, multiplying by the reciprocal exactly undoes multiplying by $\frac cd$`, 'It is an arbitrary rule', 'Division and multiplication are the same operation'], 0],
  gen() {
    const a = rnd(1, 9), b = rnd(2, 10), c = rnd(1, 9), d = rnd(2, 10);
    if (Math.random() < .5) return { q: X`Calculate $\frac{${a}}{${b}}\times\frac{${c}}{${d}}$.`, a: A.fr(a * c, b * d), steps: [X`$\frac{${a}\times${c}}{${b}\times${d}}=\frac{${a * c}}{${b * d}}$.`, X`Simplify: $${ft(a * c, b * d)}$.`] };
    return { q: X`Calculate $\frac{${a}}{${b}}\div\frac{${c}}{${d}}$.`, a: A.fr(a * d, b * c), steps: [X`Multiply by the reciprocal: $\frac{${a}}{${b}}\times\frac{${d}}{${c}}$.`, X`$=\frac{${a * d}}{${b * c}}=${ft(a * d, b * c)}$.`] };
  } });

add({ id: 'percent', n: 'Percentages', c: 'found', pre: ['frac-mul'],
  idea: X`A change of $p\%$ multiplies by $1\pm\frac{p}{100}$. Percentage change $=\frac{\text{new}-\text{old}}{\text{old}}\times100$. To reverse a change, divide by the multiplier.`,
  why: ['After a 20% rise a price is 96. Why is the original not 96 − 0.2 × 96?', [X`The 20% was of the original, so $96=1.2\times\text{original}$; divide by 1.2`, 'Percentages cannot be reversed', 'Because 96 is not a round number'], 0],
  gen() {
    const o = 20 * rnd(2, 20), p = pick([5, 10, 15, 20, 25, 30, 35, 40]), up = Math.random() < .5, m = up ? 100 + p : 100 - p, nw = o * m / 100, f = rnd(0, 2);
    if (f === 0) return { q: `${up ? 'Increase' : 'Decrease'} ${o} by ${p}%.`, a: A.num(nw), steps: [X`Multiplier: $${up ? '1+' : '1-'}${p / 100}=${m / 100}$.`, X`$${o}\times${m / 100}=${nw}$.`] };
    if (f === 1) return { q: `A price changes from ${o} to ${nw}. What is the percentage ${up ? 'increase' : 'decrease'}? (Enter the number only.)`, a: A.num(p), steps: [X`Change $=${Math.abs(nw - o)}$.`, X`$\frac{${Math.abs(nw - o)}}{${o}}\times100=${p}$.`] };
    return { q: `After a ${p}% ${up ? 'increase' : 'decrease'}, a price is ${nw}. What was the original price?`, a: A.num(o), steps: [X`The new price is $${m / 100}\times$ the original.`, X`Original $=${nw}\div${m / 100}=${o}$.`] };
  } });

add({ id: 'powers', n: 'Laws of exponents', c: 'found', pre: ['int-ops'],
  idea: X`$x^a\cdot x^b=x^{a+b}$, $\frac{x^a}{x^b}=x^{a-b}$, $(x^a)^b=x^{ab}$. Each law follows from counting factors of $x$.`,
  why: [X`Why is $x^3\cdot x^4=x^7$?`, ['It is 3 factors of x times 4 more factors of x: 7 factors in total', 'Exponents multiply', 'Because 3 + 4 is the base'], 0],
  gen() {
    const f = rnd(0, 2), a = rnd(2, 9), b = rnd(2, 9), c = rnd(1, 9);
    if (f === 0) return { q: X`Write $\frac{x^{${a}}\cdot x^{${b}}}{x^{${c}}}$ as $x^n$. Enter $n$.`, a: A.num(a + b - c), steps: [X`Multiply: add exponents, $${a}+${b}=${a + b}$.`, X`Divide: subtract, $${a + b}-${c}=${a + b - c}$.`] };
    if (f === 1) return { q: X`Write $(x^{${a}})^{${b}}$ as $x^n$. Enter $n$.`, a: A.num(a * b), steps: [X`A power of a power multiplies exponents: $${a}\times${b}=${a * b}$.`] };
    return { q: X`Write $\frac{x^{${a}}}{(x^{${b}})^{${c}}}$ as $x^n$. Enter $n$.`, a: A.num(a - b * c), steps: [X`$(x^{${b}})^{${c}}=x^{${b * c}}$.`, X`$${a}-${b * c}=${a - b * c}$.`] };
  } });

add({ id: 'neg-frac-pow', n: 'Negative and fractional exponents', c: 'found', pre: ['powers', 'frac-mul'],
  idea: X`$a^{-n}=\frac1{a^n}$ and $a^{p/q}=\left(\sqrt[q]{a}\right)^p$. Take the root first to keep numbers small.`,
  why: [X`Why is $a^{-n}=\frac1{a^n}$?`, [X`Each step down in the exponent divides by $a$, so continuing below $a^0=1$ gives reciprocals`, 'Negative exponents make the number negative', 'It is defined that way for no reason'], 0],
  gen() {
    const q = pick([2, 2, 3]), r = q === 2 ? rnd(2, 9) : rnd(2, 5), b = r ** q; let p; do p = nz(-3, 3); while (Math.abs(p) === q);
    const val = p > 0 ? A.fr(r ** p, 1) : A.fr(1, r ** -p);
    return { q: X`Evaluate $${b}^{${ft(p, q)}}$.`, a: val, steps: [X`${q === 2 ? 'Square' : 'Cube'} root first: $\sqrt${q === 3 ? '[3]' : ''}{${b}}=${r}$.`, X`Power ${Math.abs(p)}: $${r}^{${Math.abs(p)}}=${r ** Math.abs(p)}$.`, ...(p < 0 ? [X`Negative exponent means reciprocal: $${ft(1, r ** -p)}$.`] : [])] };
  } });

add({ id: 'surds', n: 'Simplifying surds', c: 'found', pre: ['powers'],
  idea: X`Pull out square factors: $\sqrt{a^2b}=a\sqrt b$. Look for the largest square that divides the number. Type answers like 3sqrt(5).`,
  why: [X`Why does $\sqrt{ab}=\sqrt a\sqrt b$ for $a,b\ge0$?`, [X`Squaring $\sqrt a\sqrt b$ gives $ab$, and both sides are non-negative`, 'Square roots distribute over everything, including sums', X`Because $\sqrt{a+b}=\sqrt a+\sqrt b$`], 0],
  gen() {
    const m = pick([2, 3, 5, 6, 7, 10, 11, 13]), k = rnd(2, 9), n = k * k * m;
    return { q: X`Simplify $\sqrt{${n}}$.`, a: A.surd(k, m), steps: [X`$${n}=${k * k}\times${m}$ and ${k * k} is a perfect square.`, X`$\sqrt{${n}}=\sqrt{${k * k}}\sqrt{${m}}=${k}\sqrt{${m}}$.`] };
  } });

/* ---------- Algebra ---------- */
add({ id: 'expand', n: 'Expanding brackets', c: 'alg', pre: ['int-ops', 'powers'],
  idea: X`Multiply every term in the first bracket by every term in the second, then collect like terms: $(x+a)(x+b)=x^2+(a+b)x+ab$.`,
  why: [X`Why does $(x+2)(x+3)$ give four products before collecting?`, ['Each term in the first bracket multiplies each term in the second (the distributive law)', 'Because there are four numbers', 'Only the first and last terms multiply'], 0],
  gen() {
    const a = pick([1, 1, 2, 3]), c = pick([1, 1, 2, 3]), b = nz(-9, 9), d = nz(-9, 9), r = [a * c, a * d + b * c, b * d];
    return { q: X`Expand and simplify $(${P([a, b])})(${P([c, d])})$.`, a: A.ex(Ps(r), P(r), 'expanded'),
      steps: [X`Products: $${ax(a)}\cdot ${ax(c)}=${a * c === 1 ? '' : a * c}x^2$, $${ax(a)}\cdot ${pn(d)}=${a * d}x$, $${pn(b)}\cdot ${ax(c)}=${b * c}x$, $${pn(b)}\cdot ${pn(d)}=${b * d}$.`, X`Collect: $${P(r)}$.`] };
  } });

add({ id: 'lin-eq', n: 'Linear equations', c: 'alg', pre: ['bidmas', 'frac-simplify'],
  idea: X`Do the same operation to both sides. Collect $x$ terms on one side, numbers on the other, then divide by the coefficient of $x$.`,
  why: [X`Why may you subtract $3x$ from both sides of an equation?`, ['Doing the same operation to both sides keeps them equal', 'It moves the term across by a special rule', 'Because 3x is small'], 0],
  gen() {
    if (Math.random() < .3) { const m = rnd(2, 9), b = nz(-9, 9), r = nz(-40, 40);
      return { q: X`Solve $${m}(x ${sg(b)})=${r}$.`, a: A.fr(r - m * b, m), steps: [X`Divide by ${m}: $x ${sg(b)}=${ft(r, m)}$.`, X`$x=${ft(r, m)} ${sg(-b)}=${ft(r - m * b, m)}$.`] }; }
    let a, c; do { a = nz(-9, 9); c = nz(-9, 9); } while (a === c);
    const b = nz(-12, 12), d = Math.random() < .7 ? (a - c) * nz(-9, 9) + b : nz(-20, 20), k = a - c, r = d - b;
    return { q: X`Solve $${P([a, b])}=${P([c, d])}$.`, a: A.fr(r, k), steps: [X`Subtract $${ax(c)}$ from both sides: $${P([k, b])}=${d}$.`, X`Subtract ${pn(b)}: $${ax(k)}=${r}$.`, X`Divide by ${pn(k)}: $x=${ft(r, k)}$.`] };
  } });

add({ id: 'factorise', n: 'Factorising quadratics', c: 'alg', pre: ['expand'],
  idea: X`$x^2+bx+c=(x+p)(x+q)$ where $p+q=b$ and $pq=c$. For $ax^2+bx+c$, find two numbers multiplying to $ac$ and adding to $b$, split the middle term, then group.`,
  why: [X`To factorise $x^2+5x+6$, why look for numbers multiplying to 6 and adding to 5?`, [X`Because $(x+p)(x+q)=x^2+(p+q)x+pq$, so $p+q$ and $pq$ must match`, 'Because 6 is the largest coefficient', 'It is just guessing'], 0],
  gen() {
    const p = nz(-9, 9), q = nz(-9, 9);
    if (Math.random() < .7) { const r = [1, p + q, p * q];
      return { q: X`Factorise $${P(r)}$.`, a: A.ex(`(x + ${pn(p)})*(x + ${pn(q)})`, X`(x ${sg(p)})(x ${sg(q)})`, 'factored'), steps: [X`Find two numbers with product ${p * q} and sum ${p + q}: ${p} and ${q}.`, X`$${P(r)}=(x ${sg(p)})(x ${sg(q)})$.`] }; }
    const pp = pick([-9, -7, -5, -3, -1, 1, 3, 5, 7, 9]), r = [2, 2 * q + pp, pp * q];
    return { q: X`Factorise $${P(r)}$.`, a: A.ex(`(2x + ${pn(pp)})*(x + ${pn(q)})`, X`(2x ${sg(pp)})(x ${sg(q)})`, 'factored'),
      steps: [X`$ac=${2 * pp * q}$: find numbers with product ${2 * pp * q} and sum ${2 * q + pp}: ${2 * q} and ${pp}.`, X`Split: $2x^2 ${sg(2 * q)}x ${sg(pp)}x ${sg(pp * q)}=2x(x ${sg(q)}) ${sg(pp)}(x ${sg(q)})$.`, X`$=(2x ${sg(pp)})(x ${sg(q)})$.`] };
  } });

add({ id: 'quad-solve', n: 'Solving quadratics by factorising', c: 'alg', pre: ['factorise'],
  idea: X`Rearrange to $=0$, factorise, then use the zero-product rule: if $AB=0$ then $A=0$ or $B=0$. Enter both roots separated by a comma.`,
  why: [X`Why does $(x-2)(x+5)=0$ mean $x=2$ or $x=-5$?`, ['If a product is zero, at least one factor must be zero', 'Both factors must be zero', X`You can divide both sides by $(x-2)$`], 0],
  gen() {
    let r1, r2; do { r1 = nz(-9, 9); r2 = nz(-9, 9); } while (r1 === r2);
    const b = -(r1 + r2), c = r1 * r2, eq = Math.random() < .5 ? X`${P([1, b, c])}=0` : X`${P([1, b, 0])}=${-c}`;
    return { q: X`Solve $${eq}$.`, a: A.list([r1, r2], X`x=${r1}\text{ or }x=${r2}`, `${r1}, ${r2}`, false),
      steps: [X`Write as $${P([1, b, c])}=0$.`, X`Factorise: $(x ${sg(-r1)})(x ${sg(-r2)})=0$.`, X`So $x=${r1}$ or $x=${r2}$.`] };
  } });

add({ id: 'quad-formula', n: 'The quadratic formula', c: 'alg', pre: ['quad-solve', 'surds'],
  idea: X`For $ax^2+bx+c=0$: $x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$. The discriminant $b^2-4ac$ tells you how many real roots there are. Give roots to 3 d.p. or exactly.`,
  why: [X`What does the discriminant $b^2-4ac$ tell you?`, ['How many real roots: positive gives two, zero gives one, negative gives none', 'The sum of the roots', 'The y-intercept'], 0],
  gen() {
    let a, b, c, D; do { a = rnd(1, 3); b = nz(-9, 9); c = nz(-9, 9); D = b * b - 4 * a * c; } while (D <= 0 || Number.isInteger(Math.sqrt(D)));
    const x1 = (-b + Math.sqrt(D)) / (2 * a), x2 = (-b - Math.sqrt(D)) / (2 * a);
    return { q: X`Solve $${P([a, b, c])}=0$, giving roots to 3 decimal places.`, a: A.list([x1, x2], X`x=\frac{${-b}\pm\sqrt{${D}}}{${2 * a}}\approx ${x1.toFixed(3)},\ ${x2.toFixed(3)}`, `${x1.toFixed(3)}, ${x2.toFixed(3)}`, false, .0006),
      steps: [X`$a=${a},\ b=${b},\ c=${c}$.`, X`Discriminant: $${pn(b)}^2-4(${a})(${c})=${D}$.`, X`$x=\frac{${-b}\pm\sqrt{${D}}}{${2 * a}}$, so $x\approx${x1.toFixed(3)}$ or $x\approx${x2.toFixed(3)}$.`] };
  } });

add({ id: 'complete-square', n: 'Completing the square', c: 'alg', pre: ['expand'],
  idea: X`$x^2+bx+c=\left(x+\tfrac b2\right)^2+c-\left(\tfrac b2\right)^2$. The turning point of $y=(x+p)^2+q$ is $(-p,\,q)$.`,
  why: [X`Why subtract $p^2$ after writing $(x+p)^2$?`, [X`Because $(x+p)^2$ contains an extra $p^2$ that was not in the original`, 'To make the square bigger', 'We do not; we add it'], 0],
  gen() {
    const p = nz(-7, 7), c = nz(-15, 15), q = c - p * p;
    return { q: X`Write $${P([1, 2 * p, c])}$ in the form $(x+p)^2+q$. Enter $p, q$.`, a: A.list([p, q], X`(x ${sg(p)})^2 ${sg(q)}`, `${p}, ${q}`),
      steps: [X`Half the $x$ coefficient: $p=${p}$.`, X`$(x ${sg(p)})^2=${P([1, 2 * p, p * p])}$, which has an extra ${p * p}.`, X`$q=${c}-${p * p}=${q}$.`] };
  } });

add({ id: 'sim-eq', n: 'Simultaneous linear equations', c: 'alg', pre: ['lin-eq'],
  idea: X`Eliminate one variable: scale the equations so one variable has matching coefficients, then add or subtract. Solve for the other variable and substitute back. Enter $x, y$.`,
  why: ['Why does subtracting one equation from another give a valid new equation?', ['Equal amounts taken from equal amounts leave equal amounts', 'Because the variables cancel automatically', 'It only works if the coefficients are 1'], 0],
  gen() {
    let a1, b1, a2, b2; do { a1 = nz(-5, 5); b1 = nz(-5, 5); a2 = nz(-5, 5); b2 = nz(-5, 5); } while (a1 * b2 - a2 * b1 === 0);
    const x = nz(-6, 6), y = nz(-6, 6), c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y, det = a1 * b2 - a2 * b1;
    const e = (a, b) => `${ax(a)} ${b < 0 ? '-' : '+'} ${ax(Math.abs(b), 'y')}`;
    return { q: X`Solve $${e(a1, b1)}=${c1}$ and $${e(a2, b2)}=${c2}$. Enter $x, y$.`, a: A.list([x, y], X`x=${x},\ y=${y}`, `${x}, ${y}`),
      steps: [X`Multiply the first by ${pn(b2)} and the second by ${pn(b1)} so the $y$ terms match.`, X`Subtract: $(${a1 * b2}-${pn(a2 * b1)})x=${c1 * b2}-${pn(c2 * b1)}$, so $${det}x=${c1 * b2 - c2 * b1}$ and $x=${x}$.`, X`Substitute: $${a1}(${x}) ${b1 < 0 ? '-' : '+'} ${ax(Math.abs(b1), 'y')}=${c1}$ gives $y=${y}$.`] };
  } });

add({ id: 'ineq', n: 'Linear inequalities', c: 'alg', pre: ['lin-eq'],
  idea: X`Solve like an equation, but when you multiply or divide both sides by a negative number, reverse the inequality sign. Type answers like x >= -2.`,
  why: ['Why does dividing by a negative number flip an inequality?', [X`Multiplying by a negative reverses order: $2<3$ but $-2>-3$`, 'It does not; only multiplying does', 'Because negatives are smaller'], 0],
  gen() {
    const k = nz(-9, 9), a = nz(-6, 6), b = nz(-10, 10), c = a * k + b, op = pick(['<', '>', '<=', '>=']), fl = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' }, o2 = a < 0 ? fl[op] : op, tx = { '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge' };
    return { q: X`Solve $${P([a, b])} ${tx[op]} ${c}$.`, a: A.ineq(o2, k),
      steps: [X`Subtract ${pn(b)}: $${ax(a)} ${tx[op]} ${c - b}$.`, X`Divide by ${pn(a)}${a < 0 ? ', which is negative, so the sign flips' : ''}: $x ${tx[o2]} ${k}$.`] };
  } });

/* ---------- Functions ---------- */
add({ id: 'gradient', n: 'Gradient between two points', c: 'func', pre: ['frac-simplify'],
  idea: X`$m=\frac{y_2-y_1}{x_2-x_1}$, the change in $y$ per unit change in $x$.`,
  why: [X`Why is the gradient $\frac{\Delta y}{\Delta x}$?`, ['It measures rise per unit of run, which is the same between any two points on a straight line', 'It measures the length of the line', 'Because x comes before y'], 0],
  gen() {
    let x1, x2; do { x1 = rnd(-9, 9); x2 = rnd(-9, 9); } while (x1 === x2);
    const y1 = rnd(-9, 9), y2 = rnd(-9, 9);
    return { q: X`Find the gradient of the line through $(${x1},${y1})$ and $(${x2},${y2})$.`, a: A.fr(y2 - y1, x2 - x1), steps: [X`$\frac{${y2}-${pn(y1)}}{${x2}-${pn(x1)}}=\frac{${y2 - y1}}{${x2 - x1}}=${ft(y2 - y1, x2 - x1)}$.`] };
  } });

add({ id: 'line-eq', n: 'Equation of a straight line', c: 'func', pre: ['gradient', 'lin-eq'],
  idea: X`Find the gradient $m$, then substitute a point into $y=mx+c$ to find $c$. Enter the right-hand side, e.g. 2x - 3.`,
  why: [X`After finding $m$, why substitute a point to find $c$?`, [X`The line passes through that point, so its coordinates satisfy $y=mx+c$`, X`$c$ is always 0`, 'To check the gradient'], 0],
  gen() {
    const half = Math.random() < .3, mn = nz(-5, 5) * (half ? 1 : 1), md = half ? 2 : 1; if (half && mn % 2 === 0) return this.gen();
    const c = nz(-8, 8); let x1, x2; do { x1 = rnd(-4, 4) * md; x2 = rnd(-4, 4) * md; } while (x1 === x2);
    const y1 = mn * x1 / md + c, y2 = mn * x2 / md + c;
    return { q: X`Find the equation of the line through $(${x1},${y1})$ and $(${x2},${y2})$. Give $y=\dots$`, a: A.ex(`(${mn}/${md})*x + ${pn(c)}`, X`y=${cf(mn, md)}x ${sg(c)}`),
      steps: [X`$m=\frac{${y2 - y1}}{${x2 - x1}}=${ft(mn, md)}$.`, X`Substitute $(${x1},${y1})$: $${y1}=${ft(mn, md)}(${x1})+c$, so $c=${c}$.`, X`$y=${cf(mn, md)}x ${sg(c)}$.`] };
  } });

add({ id: 'func-eval', n: 'Evaluating functions', c: 'func', pre: ['bidmas'],
  idea: X`Replace every $x$ with the input, in brackets. Brackets matter: $(-3)^2=9$ but $-3^2=-9$.`,
  why: [X`Why write $f(-3)$ as $2(-3)^2$ rather than $2\cdot-3^2$?`, [X`$-3^2$ means $-(3^2)=-9$, but the input is $-3$, so we need $(-3)^2=9$`, 'They are the same', 'Brackets are optional'], 0],
  gen() {
    const a = nz(-4, 4), b = nz(-9, 9), c = nz(-9, 9), k = nz(-5, 5), v = a * k * k + b * k + c;
    return { q: X`$f(x)=${P([a, b, c])}$. Find $f(${k})$.`, a: A.num(v), steps: [X`$f(${k})=${a}(${k})^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}(${k}) ${sg(c)}$.`, X`$=${a * k * k} ${sg(b * k)} ${sg(c)}=${v}$.`] };
  } });

add({ id: 'composite', n: 'Composite functions', c: 'func', pre: ['func-eval', 'expand'],
  idea: X`$f(g(x))$ means apply $g$ first, then feed the result into $f$. Substitute the whole expression $g(x)$ wherever $f$ has $x$.`,
  why: [X`In $f(g(x))$, which function acts first?`, [X`$g$: its output becomes the input of $f$`, X`$f$, because it is written first`, 'They act at the same time'], 0],
  gen() {
    const a = nz(-5, 5), b = nz(-9, 9), c = nz(-9, 9), sq = Math.random() < .5, d = nz(-6, 6), fFirst = Math.random() < .5;
    const f = P([a, b]), g = sq ? P([1, 0, c]) : P([d, c]);
    if (fFirst) { const r = sq ? [a, 0, a * c + b] : [a * d, a * c + b];
      return { q: X`$f(x)=${f}$ and $g(x)=${g}$. Find $f(g(x))$.`, a: A.ex(Ps(r), P(r)), steps: [X`$f(g(x))=${a}\left(${g}\right) ${sg(b)}$.`, X`$=${P(r)}$.`] }; }
    const r = sq ? [a * a, 2 * a * b, b * b + c] : [d * a, d * b + c];
    return { q: X`$f(x)=${f}$ and $g(x)=${g}$. Find $g(f(x))$.`, a: A.ex(Ps(r), P(r)), steps: [sq ? X`$g(f(x))=(${f})^2 ${sg(c)}$.` : X`$g(f(x))=${d}(${f}) ${sg(c)}$.`, X`$=${P(r)}$.`] };
  } });

add({ id: 'inverse', n: 'Inverse functions', c: 'func', pre: ['lin-eq'],
  idea: X`Write $y=f(x)$, rearrange to make $x$ the subject, then swap the letters. The inverse undoes $f$: $f^{-1}(f(x))=x$.`,
  why: ['Why does rearranging and swapping x and y give the inverse?', ['The inverse undoes f, so its inputs and outputs trade places', 'It reflects the graph in the x-axis', X`It always gives $\frac1{f(x)}$`], 0],
  gen() {
    let a; do a = nz(-6, 6); while (Math.abs(a) === 1); const b = nz(-9, 9);
    return { q: X`$f(x)=${P([a, b])}$. Find $f^{-1}(x)$.`, a: A.ex(`(x - ${pn(b)})/(${a})`, X`\frac{x ${sg(-b)}}{${a}}`),
      steps: [X`$y=${P([a, b])}\Rightarrow ${a}x=y ${sg(-b)}\Rightarrow x=\frac{y ${sg(-b)}}{${a}}$.`, X`Swap: $f^{-1}(x)=\frac{x ${sg(-b)}}{${a}}$.`] };
  } });

add({ id: 'log-eval', n: 'Evaluating logarithms', c: 'func', pre: ['neg-frac-pow'],
  idea: X`$\log_b N$ asks: what power of $b$ gives $N$? So $\log_b b^k=k$, including negative and fractional $k$.`,
  why: [X`What question does $\log_2 8$ answer?`, ['What power of 2 gives 8?', 'What is 8 divided by 2?', 'What is 2 to the power 8?'], 0],
  gen() {
    const b = pick([2, 3, 4, 5, 10]);
    if (Math.random() < .2) return { q: X`Evaluate $\log_{${b}}\sqrt{${b}}$.`, a: A.fr(1, 2), steps: [X`$\sqrt{${b}}=${b}^{1/2}$.`, X`So the answer is $\frac12$.`] };
    let k; do k = rnd(-3, 4); while (b ** Math.abs(k) > 1000);
    const N = k >= 0 ? `${b ** k}` : X`\frac{1}{${b ** -k}}`;
    return { q: X`Evaluate $\log_{${b}}${N}$.`, a: A.num(k), steps: [k >= 0 ? X`$${b ** k}=${b}^{${k}}$.` : X`$\frac1{${b ** -k}}=${b}^{${k}}$.`, X`So $\log_{${b}}${N}=${k}$.`] };
  } });

add({ id: 'log-laws', n: 'Laws of logarithms', c: 'func', pre: ['log-eval'],
  idea: X`$\log_b M+\log_b N=\log_b(MN)$, $\log_b M-\log_b N=\log_b\frac MN$, $k\log_b M=\log_b M^k$. Combine first, then evaluate.`,
  why: [X`Why does $\log_b(MN)=\log_b M+\log_b N$?`, ['Multiplying powers of b adds their exponents, and logs are exponents', 'Logs distribute over multiplication like brackets', X`Because $\log(M+N)=\log M\cdot\log N$`], 0],
  gen() {
    if (Math.random() < .5) { const [b, k, m, n] = pick([[6, 2, 4, 9], [10, 2, 4, 25], [10, 2, 20, 5], [10, 3, 8, 125], [10, 3, 40, 25], [12, 2, 16, 9], [15, 2, 9, 25], [6, 3, 8, 27], [10, 4, 16, 625]]);
      return { q: X`Evaluate $\log_{${b}}${m}+\log_{${b}}${n}$.`, a: A.num(k), steps: [X`Combine: $\log_{${b}}(${m}\times${n})=\log_{${b}}${m * n}$.`, X`$${m * n}=${b}^{${k}}$, so the answer is ${k}.`] }; }
    const b = pick([2, 3, 5]), k = rnd(1, 4), s = pick([3, 5, 6, 7, 11].filter(v => v !== b)), m = s * b ** k;
    return { q: X`Evaluate $\log_{${b}}${m}-\log_{${b}}${s}$.`, a: A.num(k), steps: [X`Combine: $\log_{${b}}\frac{${m}}{${s}}=\log_{${b}}${b ** k}$.`, X`$=${k}$.`] };
  } });

add({ id: 'exp-eq', n: 'Exponential equations', c: 'func', pre: ['log-laws'],
  idea: X`Isolate the power, then take logs of both sides: $a^x=c\Rightarrow x\ln a=\ln c\Rightarrow x=\frac{\ln c}{\ln a}$.`,
  why: [X`Why take logs of both sides of $3^x=20$?`, [X`The log brings the exponent down: $x\ln 3=\ln 20$`, 'Logs remove the 3', 'It is needed to square both sides'], 0],
  gen() {
    const a = pick([2, 3, 5, 7]); let c; do c = rnd(6, 90); while (Number.isInteger(Math.log(c) / Math.log(a) + 1e-12) || Math.abs(Math.log(c) / Math.log(a) - Math.round(Math.log(c) / Math.log(a))) < 1e-9);
    const k = Math.random() < .4 ? rnd(2, 5) : 1, rhs = c * k, x = Math.log(c) / Math.log(a);
    return { q: X`Solve $${k > 1 ? k : ''}\cdot ${a}^x=${rhs}$ to 3 decimal places.`.replace('$\\cdot', '$'), a: A.dp(x),
      steps: [...(k > 1 ? [X`Divide by ${k}: $${a}^x=${c}$.`] : []), X`Take logs: $x\ln${a}=\ln${c}$.`, X`$x=\frac{\ln${c}}{\ln${a}}\approx${x.toFixed(3)}$.`] };
  } });

const EXACT = [[0, '0', '0'], [.5, X`\frac{1}{2}`, '1/2'], [Math.SQRT2 / 2, X`\frac{\sqrt{2}}{2}`, 'sqrt(2)/2'], [Math.sqrt(3) / 2, X`\frac{\sqrt{3}}{2}`, 'sqrt(3)/2'], [1, '1', '1'], [Math.sqrt(3), X`\sqrt{3}`, 'sqrt(3)'], [Math.sqrt(3) / 3, X`\frac{\sqrt{3}}{3}`, 'sqrt(3)/3']];
const exact = v => { for (const [n, t, s] of EXACT) { if (Math.abs(v - n) < 1e-9) return [t, s]; if (Math.abs(v + n) < 1e-9) return ['-' + t, '-' + s]; } return null; };
add({ id: 'trig-exact', n: 'Exact trig values', c: 'func', pre: ['surds'],
  idea: X`Know $30^\circ,45^\circ,60^\circ$: $\sin30^\circ=\frac12$, $\sin45^\circ=\frac{\sqrt2}2$, $\sin60^\circ=\frac{\sqrt3}2$ (cosine reverses the order). For other angles use the reference angle and the sign in that quadrant (on the unit circle, $\cos$ is $x$ and $\sin$ is $y$).`,
  why: [X`Why is $\sin150^\circ=\sin30^\circ$?`, ['On the unit circle, 150° and 30° are at the same height (y-coordinate)', 'Because 150 is a multiple of 30', 'Sine repeats every 120°'], 0],
  gen() {
    const fn = pick(['sin', 'cos', 'tan']); let d; do d = pick([0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]); while (fn === 'tan' && (d === 90 || d === 270));
    const r = d * Math.PI / 180, v = fn === 'sin' ? Math.sin(r) : fn === 'cos' ? Math.cos(r) : Math.tan(r), [t, s] = exact(v);
    const ref = d <= 90 ? d : d <= 180 ? 180 - d : d <= 270 ? d - 180 : 360 - d, quad = d < 90 ? 1 : d < 180 ? 2 : d < 270 ? 3 : 4;
    return { q: X`Find the exact value of $${BS}${fn}\,${d}^\circ$.`, a: A.num(v, t, s),
      steps: [d % 90 === 0 ? X`${d}° lies on an axis: the unit-circle point is $(${Math.round(Math.cos(r))},${Math.round(Math.sin(r))})$.` : X`Reference angle ${ref}°, quadrant ${quad}, where $${BS}${fn}$ is ${v > 0 ? 'positive' : 'negative'}.`, X`$${BS}${fn}\,${d}^\circ=${t}$.`] };
  } });

add({ id: 'radians', n: 'Radians', c: 'func', pre: ['frac-simplify'],
  idea: X`$180^\circ=\pi$ radians. Multiply degrees by $\frac{\pi}{180}$ to get radians; multiply radians by $\frac{180}{\pi}$ to get degrees. Type pi for $\pi$.`,
  why: [X`Why is $180^\circ=\pi$ radians?`, [X`A half-turn sweeps an arc of length $\pi$ on a circle of radius 1`, X`Because $\pi$ is about 180`, 'Radians are degrees divided by 3.14'], 0],
  gen() {
    const d = 15 * rnd(1, 24), [n, m] = red(d, 180), tex = (n === 1 ? '' : n) + X`\pi`, rt = m === 1 ? tex : X`\frac{${tex}}{${m}}`;
    if (Math.random() < .5) return { q: X`Convert $${d}^\circ$ to radians.`, a: A.num(d * Math.PI / 180, rt, `${n}*pi/${m}`), steps: [X`$${d}\times\frac{\pi}{180}=\frac{${d}\pi}{180}$.`, X`Simplify: $${rt}$.`] };
    return { q: X`Convert $${rt}$ radians to degrees.`, a: A.num(d), steps: [X`$${rt}\times\frac{180}{\pi}=${d}$.`] };
  } });

add({ id: 'arith-seq', n: 'Arithmetic sequences', c: 'func', pre: ['lin-eq'],
  idea: X`An arithmetic sequence adds a common difference $d$ each time: $u_n=a+(n-1)d=dn+(a-d)$. Enter the nth term in terms of n.`,
  why: [X`Why is the coefficient of $n$ the common difference?`, ['Each step up in n adds d once more', 'It is the first term', 'Because sequences start at n = 0'], 0],
  gen() {
    const a = nz(-10, 15), d = nz(-7, 9), t = [0, 1, 2, 3].map(i => a + i * d);
    return { q: X`Find the $n$th term of $${t.join(',\\ ')},\dots$`, a: A.ex(Ps([d, a - d], 'n'), X`u_n=${P([d, a - d], 'n')}`, null, 'n'),
      steps: [X`Common difference $d=${d}$, first term $a=${a}$.`, X`$u_n=${a}+(n-1)(${d})=${P([d, a - d], 'n')}$.`] };
  } });

add({ id: 'geo-series', n: 'Geometric series', c: 'func', pre: ['powers', 'arith-seq', 'frac-add'],
  idea: X`A geometric sequence multiplies by a ratio $r$. The sum of the first $n$ terms is $S_n=\frac{a(r^n-1)}{r-1}$ for $r\neq1$.`,
  why: [X`Where does $S_n=\frac{a(r^n-1)}{r-1}$ come from?`, [X`Writing out $rS_n-S_n$ cancels every middle term, leaving $ar^n-a$`, 'Adding the first and last terms, then halving', 'It is the arithmetic series formula'], 0],
  gen() {
    const a = rnd(1, 5), r = pick([2, 3, -2, .5]), n = r === 3 ? rnd(4, 6) : rnd(4, 8);
    let num, den, rt; if (r === .5) { num = a * (2 ** n - 1); den = 2 ** (n - 1); rt = X`\frac12`; } else { num = a * (r ** n - 1); den = r - 1; rt = `${r}`; }
    const t = [0, 1, 2].map(i => ft(a * (r === .5 ? 1 : r ** i), r === .5 ? 2 ** i : 1));
    return { q: X`Find the sum of the first ${n} terms of $${t.join(' + ').replace(/\+ -/g, '- ')} + \dots$`, a: A.fr(num, den),
      steps: [X`$a=${a}$, $r=${rt}$, $n=${n}$.`, X`$S_{${n}}=\frac{${a}\left(${r < 0 ? `(${r})` : rt}^{${n}}-1\right)}{${rt}-1}=${ft(num, den)}$.`] };
  } });

/* ---------- Calculus ---------- */
add({ id: 'limits', n: 'Limits by factorising', c: 'calc', pre: ['factorise', 'func-eval'],
  idea: X`If substituting gives $\frac00$, factorise and cancel the common factor (allowed because $x\neq a$ near the limit), then substitute.`,
  why: [X`Why can we cancel $(x-a)$ when finding $\lim_{x\to a}$?`, [X`The limit only looks at $x$ near $a$, never equal to it, so $x-a\neq0$`, X`Because $\frac00=1$`, 'Cancelling is always allowed'], 0],
  gen() {
    const a = nz(-5, 5), b = nz(-6, 6), num = [1, b - a, -a * b];
    return { q: X`Find $\displaystyle\lim_{x\to ${a}}\frac{${P(num)}}{x ${sg(-a)}}$.`, a: A.num(a + b),
      steps: [X`Substituting gives $\frac00$.`, X`Factorise: $\frac{(x ${sg(-a)})(x ${sg(b)})}{x ${sg(-a)}}=x ${sg(b)}$.`, X`Substitute $x=${a}$: $${a + b}$.`] };
  } });

add({ id: 'diff-power', n: 'Differentiating powers', c: 'calc', pre: ['powers', 'neg-frac-pow'],
  idea: X`$\frac{d}{dx}kx^n=knx^{n-1}$ for any real $n$. Rewrite roots and reciprocals as powers first: $\frac1{x^2}=x^{-2}$, $\sqrt x=x^{1/2}$.`,
  why: [X`Why does the power rule work for $\frac1x$?`, [X`$\frac1x=x^{-1}$, so the same rule gives $-x^{-2}$`, 'It does not apply to fractions', X`Because $\frac1x$ has no exponent`], 0],
  gen() {
    const f = rnd(0, 2), k = nz(-9, 9);
    if (f === 0) { const n = rnd(2, 7); return { f: `${k}*x^${n}`, q: X`Differentiate $${ck(k)}x^{${n}}$.`, a: A.ex(`${k * n}*x^(${n - 1})`, X`${k * n}x^{${n - 1}}`.replace('x^{1}', 'x')), steps: [X`Bring down ${n}, reduce the power by 1: $${k}\cdot ${n}x^{${n - 1}}=${k * n}x^{${n - 1}}$.`] }; }
    if (f === 1) { const m = rnd(1, 3); return { f: `${k}/x^${m}`, q: X`Differentiate $\frac{${k}}{x^{${m}}}$.`, a: A.ex(`${-m * k}*x^(${-m - 1})`, X`${-m * k}x^{${-m - 1}}`), steps: [X`Rewrite: $${k}x^{${-m}}$.`, X`Power rule: $${k}\cdot(${-m})x^{${-m - 1}}=${-m * k}x^{${-m - 1}}$.`] }; }
    return { f: `${k}*sqrt(x)`, q: X`Differentiate $${ck(k)}\sqrt{x}$.`, a: A.ex(`(${k}/2)*x^(-1/2)`, X`${cf(k, 2)}x^{-1/2}`), steps: [X`Rewrite: $${ck(k)}x^{1/2}$.`, X`Power rule: $${ft(k, 2)}x^{-1/2}=\frac{${k}}{2\sqrt x}$.`] };
  } });

add({ id: 'diff-poly', n: 'Differentiating polynomials', c: 'calc', pre: ['diff-power'],
  idea: X`Differentiate term by term. Constants vanish: their rate of change is 0.`,
  why: ['Why does the constant term disappear when differentiating?', ['A constant does not change, so its rate of change is 0', 'Constants are always zero', 'It moves into the x term'], 0],
  gen() {
    const deg = pick([3, 3, 4]), cs = Array.from({ length: deg + 1 }, (_, i) => i === 0 ? nz(-6, 6) : rnd(-9, 9)), d = cs.slice(0, -1).map((c, i) => c * (deg - i));
    return { q: X`Differentiate $${P(cs)}$.`, a: A.ex(Ps(d), P(d)), steps: [X`Term by term: multiply each coefficient by its power and lower the power by 1.`, X`$f'(x)=${P(d)}$.`] };
  } });

add({ id: 'tangent', n: 'Gradient at a point', c: 'calc', pre: ['diff-poly', 'func-eval'],
  idea: X`The gradient of the curve at $x=a$ is $f'(a)$: differentiate, then substitute.`,
  why: [X`What does $f'(2)$ represent geometrically?`, ['The gradient of the tangent to the curve at x = 2', 'The y-value at x = 2', 'The area under the curve up to 2'], 0],
  gen() {
    const cs = [nz(-3, 3), rnd(-6, 6), rnd(-9, 9), rnd(-9, 9)], d = [3 * cs[0], 2 * cs[1], cs[2]], k = nz(-3, 3);
    return { q: X`Find the gradient of $y=${P(cs)}$ at $x=${k}$.`, a: A.num(pev(d, k)), steps: [X`$\frac{dy}{dx}=${P(d)}$.`, X`At $x=${k}$: $${pev(d, k)}$.`] };
  } });

add({ id: 'tangent-line', n: 'Equation of a tangent', c: 'calc', pre: ['tangent', 'line-eq'],
  idea: X`At $x=a$, the tangent passes through $(a,f(a))$ with gradient $f'(a)$: $y-f(a)=f'(a)(x-a)$.`,
  why: ['Why does the tangent line use the derivative at one point?', ["The tangent's slope equals the curve's instantaneous slope at that point", 'The derivative is the tangent line itself', 'Because tangents are horizontal'], 0],
  gen() {
    const cs = [nz(-3, 3), rnd(-6, 6), rnd(-9, 9)], k = nz(-3, 3), y0 = pev(cs, k), m = 2 * cs[0] * k + cs[1], c = y0 - m * k;
    return { q: X`Find the equation of the tangent to $y=${P(cs)}$ at $x=${k}$. Give $y=\dots$`, a: A.ex(Ps([m, c]), X`y=${P([m, c])}`),
      steps: [X`Point: $f(${k})=${y0}$.`, X`Gradient: $f'(x)=${P([2 * cs[0], cs[1]])}$, so $f'(${k})=${m}$.`, X`$y-${pn(y0)}=${m}(x-${pn(k)})\Rightarrow y=${P([m, c])}$.`] };
  } });

const cubicSP = () => { let p, q; do { p = rnd(-4, 4); q = rnd(-4, 4); } while (p === q || (p + q) % 2); const c = rnd(-9, 9); return { p, q, cs: [1, -3 * (p + q) / 2, 3 * p * q, c] }; };
add({ id: 'stationary', n: 'Stationary points', c: 'calc', pre: ['diff-poly', 'quad-solve'],
  idea: X`Stationary points are where $f'(x)=0$: the tangent is horizontal. Differentiate, set to zero, solve.`,
  why: [X`Why do stationary points satisfy $f'(x)=0$?`, ['The tangent there is horizontal, so its gradient is 0', 'Because f(x) = 0 there', 'They are where the curve crosses the x-axis'], 0],
  gen() {
    const { p, q, cs } = cubicSP(), d = [3, 3 * cs[1] / 1 * 2 / 3 * 1, cs[2]].map((v, i) => i === 1 ? -3 * (p + q) : v);
    return { q: X`Find the $x$-coordinates of the stationary points of $y=${P(cs)}$.`, a: A.list([p, q], X`x=${p}\text{ and }x=${q}`, `${p}, ${q}`, false),
      steps: [X`$\frac{dy}{dx}=${P(d)}=3(${P([1, -(p + q), p * q])})$.`, X`$=3(x ${sg(-p)})(x ${sg(-q)})=0$, so $x=${p}$ or $x=${q}$.`] };
  } });

add({ id: 'nature', n: 'Nature of stationary points', c: 'calc', pre: ['stationary'],
  idea: X`At a stationary point, $f''>0$ means a local minimum (the gradient increases through zero) and $f''<0$ means a local maximum.`,
  why: [X`Why does $f''>0$ at a stationary point mean a minimum?`, ['The gradient is increasing through zero, so it goes from negative to positive', 'Because the second derivative is the height', 'A positive number always means a minimum'], 0],
  gen() {
    const { p, q, cs } = cubicSP(), s = 3 * (p - q);
    return { q: X`$y=${P(cs)}$ has a stationary point at $x=${p}$. Is it a local maximum or minimum?`, a: A.mc(['A local maximum', 'A local minimum'], s > 0 ? 1 : 0),
      steps: [X`$f''(x)=${P([6, -3 * (p + q)])}$.`, X`$f''(${p})=${s}$, which is ${s > 0 ? 'positive, so a minimum' : 'negative, so a maximum'}.`] };
  } });

add({ id: 'diff-std', n: 'Derivatives of exp, ln and trig', c: 'calc', pre: ['diff-power', 'exp-eq', 'trig-exact'],
  idea: X`$\frac{d}{dx}e^{ax}=ae^{ax}$, $\frac{d}{dx}\ln(ax)=\frac1x$, $\frac{d}{dx}\sin(ax)=a\cos(ax)$, $\frac{d}{dx}\cos(ax)=-a\sin(ax)$ (angles in radians). Type e^(2x), ln(x), sin(x).`,
  why: [X`Why is $\frac{d}{dx}\ln(5x)=\frac1x$, the same as for $\ln x$?`, [X`$\ln(5x)=\ln5+\ln x$, and the constant $\ln5$ differentiates to 0`, 'Because the 5 cancels with x', 'Logs ignore coefficients'], 0],
  gen() {
    const f = rnd(0, 3), k = nz(-6, 6), a = nz(-5, 5), A_ = ax(a);
    if (f === 0) return { f: `${k}*e^(${a}*x)`, q: X`Differentiate $${ck(k)}e^{${A_}}$.`, a: A.ex(`${k * a}*e^(${a}*x)`, X`${ck(k * a)}e^{${A_}}`), steps: [X`$\frac{d}{dx}e^{${A_}}=${ck(a)}e^{${A_}}$.`, X`Times ${k}: $${ck(k * a)}e^{${A_}}$.`] };
    if (f === 1) { const b = rnd(2, 9); return { f: `${k}*log(${b}*x)`, q: X`Differentiate $${ck(k)}\ln(${b}x)$.`, a: A.ex(`${k}/x`, X`\frac{${k}}{x}`), steps: [X`$\ln(${b}x)=\ln${b}+\ln x$; the constant vanishes.`, X`So the derivative is $\frac{${k}}{x}$.`] }; }
    if (f === 2) return { f: `${k}*sin(${a}*x)`, q: X`Differentiate $${ck(k)}\sin(${A_})$.`, a: A.ex(`${k * a}*cos(${a}*x)`, X`${ck(k * a)}\cos(${A_})`), steps: [X`$\frac{d}{dx}\sin(${A_})=${ck(a)}\cos(${A_})$.`, X`Times ${k}: $${ck(k * a)}\cos(${A_})$.`] };
    return { f: `${k}*cos(${a}*x)`, q: X`Differentiate $${ck(k)}\cos(${A_})$.`, a: A.ex(`${-k * a}*sin(${a}*x)`, X`${ck(-k * a)}\sin(${A_})`), steps: [X`$\frac{d}{dx}\cos(${A_})=${ck(-a)}\sin(${A_})$.`, X`Times ${k}: $${ck(-k * a)}\sin(${A_})$.`] };
  } });

add({ id: 'chain', n: 'The chain rule', c: 'calc', pre: ['diff-std', 'composite'],
  idea: X`$\frac{d}{dx}f(g(x))=f'(g(x))\cdot g'(x)$: differentiate the outer function leaving the inside alone, then multiply by the derivative of the inside.`,
  why: ['Why multiply by the derivative of the inner function?', ['Rates multiply: (outer change per unit of inner) × (inner change per unit of x)', 'To make the answer bigger', 'Because inner functions have no derivative'], 0],
  gen() {
    const f = rnd(0, 4);
    if (f === 0) { const a = nz(-4, 4), b = nz(-6, 6), n = rnd(2, 6), inn = P([a, b]);
      return { f: `(${Ps([a, b])})^${n}`, q: X`Differentiate $(${inn})^{${n}}$.`, a: A.ex(`${n * a}*(${Ps([a, b])})^(${n - 1})`, X`${n * a}(${inn})^{${n - 1}}`.replace('^{1}', '')), steps: [X`Outer: $${n}(\cdot)^{${n - 1}}$; inner derivative: ${a}.`, X`$${n}(${inn})^{${n - 1}}\cdot ${pn(a)}=${n * a}(${inn})^{${n - 1}}$.`] }; }
    if (f === 1) { const k = nz(-3, 3);
      return { f: `e^(${k}*x^2)`, q: X`Differentiate $e^{${ck(k)}x^2}$.`, a: A.ex(`${2 * k}*x*e^(${k}*x^2)`, X`${ck(2 * k)}xe^{${ck(k)}x^2}`), steps: [X`Outer: $e^{u}$ stays $e^{u}$; inner derivative: $${2 * k}x$.`, X`$${ck(2 * k)}xe^{${ck(k)}x^2}$.`] }; }
    if (f === 2) { const k = nz(-3, 3);
      return { f: `sin(${k}*x^2)`, q: X`Differentiate $\sin(${ck(k)}x^2)$.`, a: A.ex(`${2 * k}*x*cos(${k}*x^2)`, X`${ck(2 * k)}x\cos(${ck(k)}x^2)`), steps: [X`Outer: $\sin u\to\cos u$; inner derivative: $${2 * k}x$.`, X`$${ck(2 * k)}x\cos(${ck(k)}x^2)$.`] }; }
    if (f === 3) { const a = rnd(1, 6), b = rnd(1, 9), inn = P([a, b]);
      return { f: `sqrt(${Ps([a, b])})`, q: X`Differentiate $\sqrt{${inn}}$.`, a: A.ex(`${a}/(2*sqrt(${Ps([a, b])}))`, X`\frac{${a}}{2\sqrt{${inn}}}`), steps: [X`Write as $(${inn})^{1/2}$. Outer derivative: $\frac12(\cdot)^{-1/2}$; inner: ${a}.`, X`$\frac{${a}}{2\sqrt{${inn}}}$.`] }; }
    const c = rnd(1, 9);
    return { f: `log(x^2+${c})`, q: X`Differentiate $\ln(x^2+${c})$.`, a: A.ex(`2*x/(x^2+${c})`, X`\frac{2x}{x^2+${c}}`), steps: [X`Outer: $\ln u\to\frac1u$; inner derivative: $2x$.`, X`$\frac{2x}{x^2+${c}}$.`] };
  } });

add({ id: 'product', n: 'The product rule', c: 'calc', pre: ['diff-std'],
  idea: X`$(uv)'=u'v+uv'$. Label $u$ and $v$, differentiate each, then combine.`,
  why: [X`Why is $(uv)'$ not simply $u'v'$?`, ['Both factors change: a u-by-v rectangle grows along both sides, giving u′v + uv′', "It is; that's the product rule", 'Because derivatives cannot be multiplied'], 0],
  gen() {
    const f = rnd(0, 2), n = rnd(1, 4), a = nz(-3, 3), xn = n === 1 ? 'x' : `x^{${n}}`, xm = n - 1 === 0 ? '' : n - 1 === 1 ? 'x' : `x^{${n - 1}}`, A_ = ax(a);
    if (f === 0) return { f: `x^${n}*e^(${a}*x)`, q: X`Differentiate $${xn}e^{${A_}}$.`, a: A.ex(`${n}*x^(${n - 1})*e^(${a}*x) + ${a}*x^(${n})*e^(${a}*x)`, X`${ck(n)}${xm}e^{${A_}} ${a < 0 ? '-' : '+'} ${ck(Math.abs(a))}${xn}e^{${A_}}`.replace(/^1e/, 'e')),
      steps: [X`$u=${xn}$, $u'=${ck(n)}${xm || (n === 1 ? '1' : '')}$; $v=e^{${A_}}$, $v'=${ck(a)}e^{${A_}}$.`, X`$u'v+uv'=${ck(n)}${xm}e^{${A_}} ${a < 0 ? '-' : '+'} ${ck(Math.abs(a))}${xn}e^{${A_}}$.`] };
    if (f === 1) return { f: `x^${n}*sin(${a}*x)`, q: X`Differentiate $${xn}\sin(${A_})$.`, a: A.ex(`${n}*x^(${n - 1})*sin(${a}*x) + ${a}*x^(${n})*cos(${a}*x)`, X`${ck(n)}${xm}\sin(${A_}) ${a < 0 ? '-' : '+'} ${ck(Math.abs(a))}${xn}\cos(${A_})`),
      steps: [X`$u=${xn}$, $v=\sin(${A_})$, $v'=${ck(a)}\cos(${A_})$.`, X`$u'v+uv'=${ck(n)}${xm}\sin(${A_}) ${a < 0 ? '-' : '+'} ${ck(Math.abs(a))}${xn}\cos(${A_})$.`] };
    return { f: `x^${n}*log(x)`, q: X`Differentiate $${xn}\ln x$.`, a: A.ex(`${n}*x^(${n - 1})*log(x) + x^(${n - 1})`, X`${ck(n)}${xm}\ln x + ${xm || '1'}`),
      steps: [X`$u=${xn}$, $v=\ln x$, $v'=\frac1x$.`, X`$u'v+uv'=${ck(n)}${xm}\ln x+${xn}\cdot\frac1x=${ck(n)}${xm}\ln x+${xm || '1'}$.`] };
  } });

add({ id: 'quotient', n: 'The quotient rule', c: 'calc', pre: ['product'],
  idea: X`$\left(\frac uv\right)'=\frac{u'v-uv'}{v^2}$. Order matters on the top.`,
  why: [X`In $\frac{u'v-uv'}{v^2}$, why does the order on top matter?`, ['Subtraction is not commutative; swapping gives the negative', 'It does not matter', 'Because v is squared'], 0],
  gen() {
    if (Math.random() < .7) { let a, b, c, d; do { a = nz(-5, 5); b = nz(-9, 9); c = nz(-4, 4); d = nz(-9, 9); } while (a * d - b * c === 0);
      const D = a * d - b * c, den = P([c, d]);
      return { f: `(${Ps([a, b])})/(${Ps([c, d])})`, q: X`Differentiate $\frac{${P([a, b])}}{${den}}$.`, a: A.ex(`${D}/(${Ps([c, d])})^2`, X`\frac{${D}}{(${den})^2}`),
        steps: [X`$u'=${a}$, $v'=${c}$.`, X`Top: $${a}(${den})-${pn(c)}(${P([a, b])})=${D}$.`, X`$\frac{${D}}{(${den})^2}$.`] }; }
    return pick([
      { f: 'sin(x)/x', q: X`Differentiate $\frac{\sin x}{x}$.`, a: A.ex('(x*cos(x) - sin(x))/x^2', X`\frac{x\cos x-\sin x}{x^2}`), steps: [X`$u=\sin x$, $u'=\cos x$; $v=x$, $v'=1$.`, X`$\frac{x\cos x-\sin x}{x^2}$.`] },
      { f: 'e^x/x', q: X`Differentiate $\frac{e^x}{x}$.`, a: A.ex('e^x*(x-1)/x^2', X`\frac{e^x(x-1)}{x^2}`), steps: [X`$u=e^x$, $u'=e^x$; $v=x$, $v'=1$.`, X`$\frac{xe^x-e^x}{x^2}=\frac{e^x(x-1)}{x^2}$.`] }]);
  } });

add({ id: 'integ-power', n: 'Integrating polynomials', c: 'calc', pre: ['diff-poly', 'frac-mul'],
  idea: X`$\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$ for $n\neq-1$: raise the power by one, divide by the new power. Integrate term by term. You may leave out $+C$ when typing.`,
  why: [X`Why add $+C$ to an indefinite integral?`, ['Every constant differentiates to 0, so there is a whole family of antiderivatives', 'C stands for "correct"', 'To make the units match'], 0],
  gen() {
    const cs = [rnd(-8, 8), rnd(-9, 9), rnd(-9, 9), nz(-9, 9)], ts = cs.map((c, i) => ({ n: c, d: 4 - i, p: 4 - i })), withInv = Math.random() < .3, k = nz(-6, 6);
    if (withInv) ts.push({ n: -k, p: -1 });
    return { q: X`Find $\displaystyle\int\left(${P(cs)}${withInv ? (k < 0 ? ' - ' : ' + ') + X`\frac{${Math.abs(k)}}{x^2}` : ''}\right)dx$.`, a: A.anti(terms(ts, 'x', true), terms(ts)),
      steps: [X`Raise each power by 1 and divide by the new power.`, ...(withInv ? [X`$\frac{${k}}{x^2}=${k}x^{-2}$ integrates to $\frac{${k}x^{-1}}{-1}=${-k}x^{-1}$.`] : []), X`$${terms(ts)}+C$.`] };
  } });

add({ id: 'integ-def', n: 'Definite integrals', c: 'calc', pre: ['integ-power', 'frac-add'],
  idea: X`$\int_a^b f(x)\,dx=F(b)-F(a)$ where $F$ is any antiderivative. The constant cancels.`,
  why: [X`Why does $+C$ not matter in a definite integral?`, ['It appears in both F(b) and F(a) and cancels', 'Definite integrals have C = 0 by definition', 'C is too small to matter'], 0],
  gen() {
    const cs = [rnd(-3, 3), rnd(-6, 6), rnd(-6, 6), nz(-6, 6)]; let a, b; do { a = rnd(-3, 3); b = rnd(-2, 4); } while (b <= a);
    const F12 = x => cs.reduce((s, c, i) => s + 12 * c * x ** (4 - i) / (4 - i), 0), v = F12(b) - F12(a), ts = cs.map((c, i) => ({ n: c, d: 4 - i, p: 4 - i }));
    return { q: X`Evaluate $\displaystyle\int_{${a}}^{${b}}\left(${P(cs)}\right)dx$.`, a: A.fr(v, 12),
      steps: [X`$F(x)=${terms(ts)}$.`, X`$F(${b})=${ft(F12(b), 12)}$, $F(${a})=${ft(F12(a), 12)}$.`, X`$F(${b})-F(${a})=${ft(v, 12)}$.`] };
  } });

add({ id: 'area', n: 'Area under and between curves', c: 'calc', pre: ['integ-def', 'quad-solve'],
  idea: X`Find where the curves meet (the limits), then integrate (top curve − bottom curve) between them.`,
  why: ['Why integrate (top curve − bottom curve)?', ['Each thin strip has height top − bottom; adding up strips gives the area between', 'Because the bottom curve is negative', 'To cancel the +C'], 0],
  gen() {
    if (Math.random() < .5) { const m = rnd(1, 6);
      return { q: X`Find the area enclosed between $y=x^2$ and $y=${ax(m)}$.`, a: A.fr(m ** 3, 6), steps: [X`Intersections: $x^2=${ax(m)}\Rightarrow x=0$ or $x=${m}$.`, X`Line is on top: $\int_0^{${m}}(${ax(m)}-x^2)\,dx=\left[${cf(m, 2)}x^2-\tfrac{x^3}{3}\right]_0^{${m}}$.`, X`$=${ft(m ** 3, 2)}-${ft(m ** 3, 3)}=${ft(m ** 3, 6)}$.`] }; }
    let r1, r2; do { r1 = rnd(-4, 3); r2 = rnd(-3, 5); } while (r2 <= r1); const k = rnd(1, 3), cs = [-k, k * (r1 + r2), -k * r1 * r2], w = r2 - r1;
    return { q: X`Find the area enclosed by $y=${P(cs)}$ and the $x$-axis.`, a: A.fr(k * w ** 3, 6),
      steps: [X`Roots: $${P(cs)}=${ck(-k)}(x ${sg(-r1)})(x ${sg(-r2)})$, so $x=${r1}$ and $x=${r2}$. The curve is above the axis between them.`, X`$\int_{${r1}}^{${r2}}\left(${P(cs)}\right)dx=${ft(k * w ** 3, 6)}$.`] };
  } });

add({ id: 'integ-std', n: 'Integrating exp, trig and 1/x', c: 'calc', pre: ['integ-power', 'diff-std'],
  idea: X`$\int e^{ax}dx=\frac1ae^{ax}$, $\int\sin(ax)dx=-\frac1a\cos(ax)$, $\int\cos(ax)dx=\frac1a\sin(ax)$, $\int\frac1x dx=\ln|x|$, each $+C$. Check by differentiating.`,
  why: [X`Why is $\int e^{3x}dx=\frac13e^{3x}+C$ and not $3e^{3x}$?`, [X`Differentiating $e^{3x}$ multiplies by 3, so integrating must divide by 3`, 'Integration always multiplies', 'Because 3 is in the exponent'], 0],
  gen() {
    const f = rnd(0, 3), k = nz(-8, 8), a = nz(-4, 4), A_ = ax(a);
    if (f === 0) return { g: `${k}*e^(${a}*x)`, q: X`Find $\int ${ck(k)}e^{${A_}}\,dx$.`, a: A.anti(`(${k}/${a})*e^(${a}*x)`, X`${cf(k, a)}e^{${A_}}`), steps: [X`$\int e^{${A_}}dx=${cf(1, a)}e^{${A_}}$.`, X`Times ${k}: $${cf(k, a)}e^{${A_}}+C$.`] };
    if (f === 1) return { g: `${k}*sin(${a}*x)`, q: X`Find $\int ${ck(k)}\sin(${A_})\,dx$.`, a: A.anti(`(${-k}/${a})*cos(${a}*x)`, X`${cf(-k, a)}\cos(${A_})`), steps: [X`$\int\sin(${A_})dx=${cf(-1, a)}\cos(${A_})$.`, X`Times ${k}: $${cf(-k, a)}\cos(${A_})+C$.`] };
    if (f === 2) return { g: `${k}*cos(${a}*x)`, q: X`Find $\int ${ck(k)}\cos(${A_})\,dx$.`, a: A.anti(`(${k}/${a})*sin(${a}*x)`, X`${cf(k, a)}\sin(${A_})`), steps: [X`$\int\cos(${A_})dx=${cf(1, a)}\sin(${A_})$.`, X`Times ${k}: $${cf(k, a)}\sin(${A_})+C$.`] };
    return { g: `${k}/x`, q: X`Find $\int\frac{${k}}{x}\,dx$ (for $x>0$).`, a: A.anti(`${k}*log(x)`, X`${ck(k)}\ln x`, true), steps: [X`$\int\frac1x dx=\ln|x|$, which is $\ln x$ for $x>0$.`, X`$${ck(k)}\ln x+C$.`] };
  } });

add({ id: 'integ-sub', n: 'Integration by substitution', c: 'calc', pre: ['integ-std', 'chain'],
  idea: X`Spot an inner function $u$ whose derivative appears as a factor. Then $\int f(u)\,u'\,dx=\int f(u)\,du$. It is the chain rule in reverse.`,
  why: [X`In $\int2x(x^2+1)^3dx$, why is $u=x^2+1$ a good choice?`, [X`Its derivative $2x$ is already a factor, so $du$ replaces $2x\,dx$`, 'Because it is the largest part', 'Substitution always picks the bracket'], 0],
  gen() {
    const f = rnd(0, 3);
    if (f === 0) { const a = rnd(1, 4), b = nz(-5, 5), n = rnd(2, 5), inn = P([a, 0, b]);
      return { g: `${2 * a}*x*(${Ps([a, 0, b])})^${n}`, q: X`Find $\int ${2 * a}x(${inn})^{${n}}\,dx$.`, a: A.anti(`(${Ps([a, 0, b])})^(${n + 1})/${n + 1}`, X`\frac{(${inn})^{${n + 1}}}{${n + 1}}`), steps: [X`Let $u=${inn}$, so $du=${2 * a}x\,dx$.`, X`$\int u^{${n}}du=\frac{u^{${n + 1}}}{${n + 1}}$, so the answer is $\frac{(${inn})^{${n + 1}}}{${n + 1}}+C$.`] }; }
    if (f === 1) { const a = nz(-3, 3);
      return { g: `x*e^(${a}*x^2)`, q: X`Find $\int xe^{${ck(a)}x^2}\,dx$.`, a: A.anti(`e^(${a}*x^2)/(${2 * a})`, X`${cf(1, 2 * a)}e^{${ck(a)}x^2}`), steps: [X`Let $u=${ck(a)}x^2$, so $du=${2 * a}x\,dx$ and $x\,dx=\frac{du}{${2 * a}}$.`, X`$\frac{1}{${2 * a}}\int e^u du=${cf(1, 2 * a)}e^{${ck(a)}x^2}+C$.`] }; }
    if (f === 2) { const n = rnd(2, 5);
      return { g: `cos(x)*sin(x)^${n}`, q: X`Find $\int\cos x\,\sin^{${n}}x\,dx$.`, a: A.anti(`sin(x)^(${n + 1})/${n + 1}`, X`\frac{\sin^{${n + 1}}x}{${n + 1}}`), steps: [X`Let $u=\sin x$, so $du=\cos x\,dx$.`, X`$\int u^{${n}}du=\frac{\sin^{${n + 1}}x}{${n + 1}}+C$.`] }; }
    const b = nz(-4, 4), c = Math.floor(b * b / 4) + rnd(1, 6), den = P([1, b, c]);
    return { g: `(${Ps([2, b])})/(${Ps([1, b, c])})`, q: X`Find $\int\frac{${P([2, b])}}{${den}}\,dx$.`, a: A.anti(`log(${Ps([1, b, c])})`, X`\ln(${den})`), steps: [X`Let $u=${den}$; then $du=(${P([2, b])})dx$.`, X`$\int\frac{du}{u}=\ln|u|$, and $u>0$ always here, so $\ln(${den})+C$.`] };
  } });

/* ---------- Linear algebra ---------- */
const rv = n => Array.from({ length: n }, () => rnd(-6, 6));
add({ id: 'vec-add', n: 'Vector arithmetic', c: 'lin', pre: ['int-ops'],
  idea: X`Add vectors and multiply by scalars component by component: $k\mathbf u+m\mathbf v$ has components $ku_i+mv_i$. Enter components separated by commas.`,
  why: [X`Geometrically, what is $\mathbf u+\mathbf v$?`, ['Follow u, then v from its tip: the arrow from start to finish', 'The longer of the two vectors', 'A vector perpendicular to both'], 0],
  gen() {
    const n = pick([2, 3]), u = rv(n), v = rv(n), k = nz(-3, 3), m = nz(-3, 3), r = u.map((x, i) => k * x + m * v[i]);
    return { q: X`$\mathbf u=${vt(u)}$, $\mathbf v=${vt(v)}$. Find $${ck(k)}\mathbf u ${m < 0 ? '-' : '+'} ${ck(Math.abs(m))}\mathbf v$.`, a: A.list(r, vt(r)),
      steps: [X`$${ck(k)}\mathbf u=${vt(u.map(x => k * x))}$, $${ck(m)}\mathbf v=${vt(v.map(x => m * x))}$.`, X`Add: $${vt(r)}$.`] };
  } });

add({ id: 'vec-mag', n: 'Magnitude of a vector', c: 'lin', pre: ['vec-add', 'surds'],
  idea: X`$|\mathbf v|=\sqrt{v_1^2+v_2^2+\dots}$, Pythagoras in each dimension. Exact answers like sqrt(29) are fine.`,
  why: [X`Why is the magnitude of $\begin{pmatrix}3\\4\end{pmatrix}$ equal to 5?`, ['Pythagoras: the components are perpendicular legs of a right triangle', '3 + 4 − 2 = 5', 'Magnitude is the largest component plus one'], 0],
  gen() {
    let v; do v = rv(pick([2, 3])); while (v.every(x => !x));
    const s = v.reduce((t, x) => t + x * x, 0), r = Math.sqrt(s), ex = Number.isInteger(r);
    return { q: X`Find $\left|${vt(v)}\right|$.`, a: A.num(r, ex ? `${r}` : X`\sqrt{${s}}`, ex ? `${r}` : `sqrt(${s})`), steps: [X`$\sqrt{${v.map(x => pn(x) + '^2').join('+')}}=\sqrt{${s}}${ex ? '=' + r : ''}$.`] };
  } });

add({ id: 'dot', n: 'Dot product', c: 'lin', pre: ['vec-add'],
  idea: X`$\mathbf u\cdot\mathbf v=\sum u_iv_i$. It is zero exactly when non-zero vectors are perpendicular.`,
  why: [X`What does $\mathbf u\cdot\mathbf v=0$ tell you, for non-zero vectors?`, ['They are perpendicular', 'They are parallel', 'One of them is the zero vector'], 0],
  gen() {
    const n = pick([2, 3]), u = rv(n), v = rv(n), r = u.reduce((s, x, i) => s + x * v[i], 0);
    return { q: X`Find ${vt(u).replace(/^/, '$')}\cdot ${vt(v)}$.`, a: A.num(r), steps: [X`$${u.map((x, i) => pn(x) + '\\cdot' + pn(v[i])).join('+')}=${r}$.`] };
  } });

add({ id: 'vec-angle', n: 'Angle between vectors', c: 'lin', pre: ['dot', 'vec-mag', 'trig-exact'],
  idea: X`$\cos\theta=\frac{\mathbf u\cdot\mathbf v}{|\mathbf u||\mathbf v|}$, then $\theta=\cos^{-1}(\dots)$. Give degrees to 1 d.p.`,
  why: [X`Why does $\frac{\mathbf u\cdot\mathbf v}{|\mathbf u||\mathbf v|}$ give $\cos\theta$?`, [X`Because $\mathbf u\cdot\mathbf v=|\mathbf u||\mathbf v|\cos\theta$`, 'Because the dot product is an area', 'It only works for unit vectors'], 0],
  gen() {
    let u, v; do { u = rv(2); v = rv(2); } while (u.every(x => !x) || v.every(x => !x));
    const d = u[0] * v[0] + u[1] * v[1], su = u[0] ** 2 + u[1] ** 2, sv = v[0] ** 2 + v[1] ** 2, th = Math.acos(Math.max(-1, Math.min(1, d / Math.sqrt(su * sv)))) * 180 / Math.PI;
    return { q: X`Find the angle between $${vt(u)}$ and $${vt(v)}$, in degrees to 1 d.p.`, a: A.dp(th, 1),
      steps: [X`$\mathbf u\cdot\mathbf v=${d}$, $|\mathbf u|=\sqrt{${su}}$, $|\mathbf v|=\sqrt{${sv}}$.`, X`$\cos\theta=\frac{${d}}{\sqrt{${su}}\sqrt{${sv}}}$, so $\theta\approx${th.toFixed(1)}^\circ$.`] };
  } });

const rm = (n, lo = -5, hi = 5) => Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(lo, hi)));
const mul = (A_, B) => A_.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
const det2 = m => m[0][0] * m[1][1] - m[0][1] * m[1][0];
add({ id: 'mat-add', n: 'Matrix addition and scaling', c: 'lin', pre: ['vec-add'],
  idea: X`Add matrices of the same size entry by entry; a scalar multiplies every entry. Enter entries row by row, separated by commas.`,
  why: ['Why can you only add matrices of the same size?', ['Addition is entry by entry, so every entry needs a partner', 'Because of the determinant', 'You can add any two matrices'], 0],
  gen() {
    const a = rm(2), b = rm(2), k = nz(-3, 3), r = a.map((row, i) => row.map((x, j) => k * x + b[i][j]));
    return { q: X`$A=${mt(a)}$, $B=${mt(b)}$. Find $${ck(k)}A+B$.`, a: A.list(r.flat(), mt(r)), steps: [X`$${ck(k)}A=${mt(a.map(r => r.map(x => k * x)))}$.`, X`Add $B$ entry by entry: $${mt(r)}$.`] };
  } });

add({ id: 'mat-vec', n: 'Matrix times vector', c: 'lin', pre: ['dot', 'mat-add'],
  idea: X`Each entry of $A\mathbf v$ is the dot product of a row of $A$ with $\mathbf v$. Equivalently, $A\mathbf v$ is a combination of the columns of $A$ weighted by the entries of $\mathbf v$.`,
  why: [X`What is each entry of $A\mathbf v$?`, ['The dot product of a row of A with v', 'The sum of a column of A', "The product of A's diagonal"], 0],
  gen() {
    const n = pick([2, 2, 3]), a = rm(n, -4, 4), v = rv(n).map(x => Math.max(-4, Math.min(4, x))), r = a.map(row => row.reduce((s, x, i) => s + x * v[i], 0));
    return { q: X`Find $${mt(a)}${vt(v)}$.`, a: A.list(r, vt(r)), steps: a.map((row, i) => X`Row ${i + 1}: $${row.map((x, j) => pn(x) + '\\cdot' + pn(v[j])).join('+')}=${r[i]}$.`) };
  } });

add({ id: 'mat-mul', n: 'Matrix multiplication', c: 'lin', pre: ['mat-vec'],
  idea: X`$(AB)_{ij}$ is row $i$ of $A$ dotted with column $j$ of $B$. In general $AB\neq BA$.`,
  why: [X`Is $AB=BA$ in general?`, ['No: matrix multiplication is not commutative', 'Yes, always', 'Only for 2×2 matrices'], 0],
  gen() {
    const a = rm(2, -4, 4), b = rm(2, -4, 4), sw = Math.random() < .3, [L, R] = sw ? [b, a] : [a, b], r = mul(L, R);
    return { q: X`$A=${mt(a)}$, $B=${mt(b)}$. Find $${sw ? 'BA' : 'AB'}$.`, a: A.list(r.flat(), mt(r)),
      steps: [X`Entry (1,1): row 1 · column 1 $=${L[0][0]}\cdot ${pn(R[0][0])}+${pn(L[0][1])}\cdot ${pn(R[1][0])}=${r[0][0]}$.`, X`Likewise for the others: $${mt(r)}$.`] };
  } });

add({ id: 'det2', n: '2×2 determinants', c: 'lin', pre: ['mat-add'],
  idea: X`$\det\begin{pmatrix}a&b\\c&d\end{pmatrix}=ad-bc$. Its absolute value is the area scale factor of the transformation; its sign says whether orientation flips.`,
  why: [X`What does $|\det A|$ measure for a 2×2 matrix?`, ['The area scale factor of the transformation', 'The length of the first row', 'The number of solutions'], 0],
  gen() { const m = rm(2, -9, 9), d = det2(m); return { q: X`Find $\det${mt(m)}$.`, a: A.num(d), steps: [X`$ad-bc=${m[0][0]}\cdot ${pn(m[1][1])}-${pn(m[0][1])}\cdot ${pn(m[1][0])}=${d}$.`] }; } });

add({ id: 'inv2', n: '2×2 inverses', c: 'lin', pre: ['det2', 'mat-mul', 'frac-mul'],
  idea: X`$\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1}=\frac1{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$: swap the diagonal, negate the off-diagonal, divide by the determinant. Fractions like 3/2 are fine.`,
  why: [X`Why does a matrix with $\det A=0$ have no inverse?`, ['It squashes the plane onto a line or point, losing information that cannot be recovered', 'Because you would divide by the trace', 'Every matrix has an inverse'], 0],
  gen() {
    let m, d; do { m = rm(2, -5, 5); d = det2(m); } while (!d || Math.abs(d) > 8);
    const adj = [[m[1][1], -m[0][1]], [-m[1][0], m[0][0]]], rows = adj.map(r => r.map(x => [x, d]));
    return { q: X`Find the inverse of $${mt(m)}$.`, a: matAns(rows), steps: [X`$\det=${d}$.`, X`Swap and negate: $${mt(adj)}$.`, X`Divide by ${d}: $${mt(rows.map(r => r.map(([n, q]) => ft(n, q))))}$.`] };
  } });

add({ id: 'det3', n: '3×3 determinants', c: 'lin', pre: ['det2'],
  idea: X`Expand along the first row with signs $+,-,+$: $\det A=a_{11}M_{11}-a_{12}M_{12}+a_{13}M_{13}$, where $M_{1j}$ is the 2×2 determinant left after deleting row 1 and column $j$.`,
  why: ['In cofactor expansion along row 1, why do the signs alternate +, −, +?', [X`They follow the checkerboard pattern $(-1)^{i+j}$`, 'Because the middle entry is always negative', 'To cancel rounding errors'], 0],
  gen() {
    const m = rm(3, -3, 4), M = j => det2([0, 1, 2].filter(c => c !== j).map(c => [m[1][c], m[2][c]]).reduce((acc, [x, y]) => (acc[0].push(x), acc[1].push(y), acc), [[], []]));
    const ms = [M(0), M(1), M(2)], d = m[0][0] * ms[0] - m[0][1] * ms[1] + m[0][2] * ms[2];
    return { q: X`Find $\det${mt(m)}$.`, a: A.num(d), steps: [X`Minors: $M_{11}=${ms[0]}$, $M_{12}=${ms[1]}$, $M_{13}=${ms[2]}$.`, X`$${m[0][0]}(${ms[0]})-${pn(m[0][1])}(${ms[1]})+${pn(m[0][2])}(${ms[2]})=${d}$.`] };
  } });

add({ id: 'mat-solve', n: 'Solving systems with matrices', c: 'lin', pre: ['inv2', 'sim-eq'],
  idea: X`Write the system as $A\mathbf x=\mathbf b$. If $\det A\neq0$, then $\mathbf x=A^{-1}\mathbf b$. Enter $x, y$.`,
  why: [X`If $A\mathbf x=\mathbf b$ and $A$ is invertible, why is $\mathbf x=A^{-1}\mathbf b$?`, [X`Multiplying both sides on the left by $A^{-1}$ leaves $I\mathbf x=\mathbf x$`, X`Because $\mathbf bA^{-1}$ is the same thing`, 'You divide both sides by A'], 0],
  gen() {
    let m, d; do { m = rm(2, -5, 5); d = det2(m); } while (!d);
    const x = nz(-6, 6), y = nz(-6, 6), b = [m[0][0] * x + m[0][1] * y, m[1][0] * x + m[1][1] * y];
    return { q: X`Solve $${mt(m)}\begin{pmatrix}x\\y\end{pmatrix}=${vt(b)}$. Enter $x, y$.`, a: A.list([x, y], X`x=${x},\ y=${y}`, `${x}, ${y}`),
      steps: [X`$\det A=${d}$, $A^{-1}=\frac1{${d}}${mt([[m[1][1], -m[0][1]], [-m[1][0], m[0][0]]])}$.`, X`$A^{-1}\mathbf b=\frac1{${d}}${vt([x * d, y * d])}=${vt([x, y])}$.`] };
  } });

add({ id: 'eigen', n: 'Eigenvalues (2×2)', c: 'lin', pre: ['det2', 'quad-solve'],
  idea: X`Eigenvalues solve $\det(A-\lambda I)=0$. For 2×2 this is $\lambda^2-(\operatorname{tr}A)\lambda+\det A=0$.`,
  why: [X`Why do eigenvalues solve $\det(A-\lambda I)=0$?`, [X`$A\mathbf v=\lambda\mathbf v$ with $\mathbf v\neq\mathbf 0$ needs $A-\lambda I$ to be non-invertible`, 'Because eigenvalues are always the diagonal entries', 'The determinant of any matrix is zero'], 0],
  gen() {
    let l1, l2; do { l1 = rnd(-5, 6); l2 = rnd(-5, 6); } while (l1 === l2);
    const a = rnd(-4, 6), d = l1 + l2 - a, bc = a * d - l1 * l2; let b, c;
    if (bc === 0) { b = nz(-4, 4); c = 0; } else { const ds = []; for (let i = 1; i <= Math.abs(bc); i++) if (bc % i === 0) ds.push(i, -i); b = pick(ds.filter(x => Math.abs(x) <= 12).concat(ds.length ? [] : [1])); c = bc / b; }
    const tr = a + d, dt = a * d - b * c;
    return { q: X`Find the eigenvalues of $${mt([[a, b], [c, d]])}$.`, a: A.list([l1, l2], X`\lambda=${l1},\ ${l2}`, `${l1}, ${l2}`, false),
      steps: [X`$\operatorname{tr}A=${tr}$, $\det A=${dt}$.`, X`$${P([1, -tr, dt], '\\lambda ')}=0$.`, X`$(\lambda ${sg(-l1)})(\lambda ${sg(-l2)})=0$, so $\lambda=${l1}$ or $${l2}$.`] };
  } });

/* ---------- Discrete maths ---------- */
add({ id: 'bin-dec', n: 'Binary to decimal', c: 'disc', pre: ['powers'],
  idea: X`Binary place values are powers of 2: $\dots,16,8,4,2,1$. Add the place values where there is a 1.`,
  why: ['Why does each binary place value double?', ['Base 2: each place is worth 2 times the place to its right', 'Binary digits can only be 0 or 1', 'Because computers use 8 bits'], 0],
  gen() {
    const n = rnd(33, 255), b = n.toString(2), parts = [...b].map((d, i) => d === '1' ? 2 ** (b.length - 1 - i) : 0).filter(Boolean);
    return { q: X`Convert $${b}_2$ to decimal.`, a: A.num(n), steps: [X`Place values with a 1: $${parts.join('+')}$.`, X`$=${n}$.`] };
  } });

add({ id: 'dec-bin', n: 'Decimal to binary', c: 'disc', pre: ['bin-dec'],
  idea: X`Repeatedly divide by 2 and record remainders; read them from last to first. Or subtract the largest power of 2 that fits, repeatedly.`,
  why: ['In repeated division by 2, why read the remainders from last to first?', ['The first remainder is the 1s place (least significant) and the last is the highest place', 'Because division goes upwards', 'It does not matter'], 0],
  gen() {
    const n = rnd(20, 255), b = n.toString(2), rems = []; let m = n; while (m) { rems.push(`${m}=2\\cdot ${Math.floor(m / 2)}+${m % 2}`); m = Math.floor(m / 2); }
    return { q: X`Convert ${n} to binary.`, a: A.txt(b), steps: [X`$${rems.join(',\\ ')}$.`, X`Remainders from last to first: $${b}_2$.`] };
  } });

add({ id: 'hex-dec', n: 'Hexadecimal', c: 'disc', pre: ['bin-dec'],
  idea: X`Hex digits are $0$–$9$ then $A{=}10,\dots,F{=}15$, with place values $1,16,256,\dots$. One hex digit is exactly 4 bits.`,
  why: ['Why does one hex digit correspond to exactly 4 bits?', [X`Because $16=2^4$`, 'Because hex uses letters', 'Because a byte has 4 bits'], 0],
  gen() {
    const n = rnd(26, 4095), h = n.toString(16).toUpperCase(), parts = [...h].map((d, i) => `${parseInt(d, 16)}\\cdot ${16 ** (h.length - 1 - i)}`);
    return { q: X`Convert $\texttt{${h}}_{16}$ to decimal.`, a: A.num(n), steps: [X`$${parts.join('+')}$.`, X`$=${n}$.`] };
  } });

add({ id: 'mod', n: 'Modular arithmetic', c: 'disc', pre: ['int-ops'],
  idea: X`$a\bmod n$ is the remainder $r$ with $a=qn+r$ and $0\le r<n$, even for negative $a$. You can reduce before multiplying: $(ab)\bmod n=((a\bmod n)(b\bmod n))\bmod n$.`,
  why: [X`Why is $-7\bmod 3=2$ rather than $-1$?`, [X`The remainder must lie in $\{0,1,2\}$: $-7=3\cdot(-3)+2$`, 'Mod just ignores the sign', 'Negative numbers have no remainder'], 0],
  gen() {
    const n = rnd(3, 13), m = (a) => ((a % n) + n) % n;
    if (Math.random() < .5) { const a = nz(-60, 99), q = Math.floor(a / n); return { q: X`Find $${a}\bmod ${n}$.`, a: A.num(m(a)), steps: [X`$${a}=${n}\cdot ${pn(q)}+${m(a)}$.`, X`Remainder: ${m(a)}.`] }; }
    const a = rnd(10, 99), b = rnd(10, 99);
    return { q: X`Find $(${a}\times${b})\bmod ${n}$.`, a: A.num(m(a * b)), steps: [X`$${a}\bmod ${n}=${m(a)}$, $${b}\bmod ${n}=${m(b)}$.`, X`$${m(a)}\times${m(b)}=${m(a) * m(b)}$, and $${m(a) * m(b)}\bmod ${n}=${m(a * b)}$.`] };
  } });

add({ id: 'gcd', n: 'GCD and the Euclidean algorithm', c: 'disc', pre: ['mod'],
  idea: X`$\gcd(a,b)=\gcd(b,a\bmod b)$. Repeat until the remainder is 0; the last non-zero remainder is the GCD.`,
  why: [X`Why does $\gcd(a,b)=\gcd(b,a\bmod b)$?`, [X`Any common divisor of $a$ and $b$ also divides $a-qb$, and vice versa`, 'Because the remainder is smaller', 'Only when b is prime'], 0],
  gen() {
    let p, q; do { p = rnd(2, 30); q = rnd(2, 30); } while (gcd(p, q) !== 1 || p === q);
    const g = rnd(2, 15); let a = g * Math.max(p, q), b = g * Math.min(p, q); const st = []; let x = a, y = b;
    while (y) { st.push(`${x}=${Math.floor(x / y)}\\cdot ${y}+${x % y}`); [x, y] = [y, x % y]; }
    return { q: X`Find $\gcd(${a},${b})$.`, a: A.num(g), steps: [X`$${st.join(',\\ ')}$.`, X`Last non-zero remainder: ${g}.`] };
  } });

add({ id: 'mod-inv', n: 'Modular inverses', c: 'disc', pre: ['gcd'],
  idea: X`The inverse of $a$ mod $n$ is $s$ with $as\equiv1\pmod n$. It exists iff $\gcd(a,n)=1$. The extended Euclidean algorithm finds $s,t$ with $as+nt=1$.`,
  why: [X`Why does $a$ have an inverse mod $n$ only when $\gcd(a,n)=1$?`, [X`Bézout: $as+nt=1$ has integer solutions exactly when the gcd is 1`, 'Because n must be prime', 'Every number has an inverse'], 0],
  gen() {
    const n = pick([7, 11, 13, 17, 19, 23, 26, 29]); let a; do a = rnd(2, n - 1); while (gcd(a, n) !== 1);
    let s = 1; while ((a * s) % n !== 1) s++;
    const t = (1 - a * s) / n;
    return { q: X`Find the inverse of ${a} modulo ${n}.`, a: A.num(s), steps: [X`Run the Euclidean algorithm on ${n} and ${a}, then back-substitute.`, X`This gives $${a}\cdot ${s}+${n}\cdot ${pn(t)}=1$.`, X`So $${a}^{-1}\equiv${s}\pmod{${n}}$. Check: $${a}\cdot ${s}=${a * s}=${n}\cdot ${(a * s - 1) / n}+1$.`] };
  } });

const LOGIC = [
  { t: X`(P\to Q)\land R`, f: (P, Q, R) => (!P || Q) && R, s: [[X`P\to Q`, (P, Q) => !P || Q]] },
  { t: X`\lnot P\lor(Q\land R)`, f: (P, Q, R) => !P || (Q && R), s: [[X`\lnot P`, P => !P], [X`Q\land R`, (P, Q, R) => Q && R]] },
  { t: X`(P\leftrightarrow Q)\to R`, f: (P, Q, R) => (P !== Q) || R, s: [[X`P\leftrightarrow Q`, (P, Q) => P === Q]] },
  { t: X`\lnot(P\land Q)\lor\lnot R`, f: (P, Q, R) => !(P && Q) || !R, s: [[X`P\land Q`, (P, Q) => P && Q], [X`\lnot R`, (P, Q, R) => !R]] },
  { t: X`(P\lor Q)\to\lnot R`, f: (P, Q, R) => !(P || Q) || !R, s: [[X`P\lor Q`, (P, Q) => P || Q], [X`\lnot R`, (P, Q, R) => !R]] },
  { t: X`P\to(Q\to R)`, f: (P, Q, R) => !P || !Q || R, s: [[X`Q\to R`, (P, Q, R) => !Q || R]] },
  { t: X`\lnot(P\to Q)`, f: (P, Q) => P && !Q, s: [[X`P\to Q`, (P, Q) => !P || Q]] }
];
const TF = b => b ? X`\top` : X`\bot`;
add({ id: 'logic', n: 'Propositional logic', c: 'disc', pre: [],
  idea: X`$\lnot$ flips; $\land$ needs both; $\lor$ needs at least one; $P\to Q$ is false only when $P$ is true and $Q$ is false; $P\leftrightarrow Q$ is true when both have the same value. Evaluate inner parts first.`,
  why: [X`When is $P\to Q$ false?`, ['Only when P is true and Q is false', 'Whenever P is false', 'When both are false'], 0],
  gen() {
    const L = pick(LOGIC), P_ = Math.random() < .5, Q = Math.random() < .5, R = Math.random() < .5, v = L.f(P_, Q, R);
    return { q: X`With $P=${TF(P_)}$, $Q=${TF(Q)}$, $R=${TF(R)}$ ($\top$ = true, $\bot$ = false), is $${L.t}$ true or false?`, a: A.mc(['True', 'False'], v ? 0 : 1),
      steps: [...L.s.map(([t, f]) => X`$${t}$ is ${f(P_, Q, R) ? 'true' : 'false'}.`), X`So $${L.t}$ is ${v ? 'true' : 'false'}.`] };
  } });

add({ id: 'sets', n: 'Sets and inclusion–exclusion', c: 'disc', pre: ['int-ops'],
  idea: X`$|A\cup B|=|A|+|B|-|A\cap B|$. Elements in both sets were counted twice, so subtract them once. Elements in neither $=$ total $-|A\cup B|$.`,
  why: [X`Why subtract $|A\cap B|$ in $|A\cup B|=|A|+|B|-|A\cap B|$?`, ['Elements in both sets were counted twice', 'To remove elements in neither set', 'Because intersections are negative'], 0],
  gen() {
    const N = rnd(30, 60); let a, b, c; do { a = rnd(8, 35); b = rnd(8, 35); c = rnd(2, Math.min(a, b) - 1); } while (a + b - c > N);
    const s = pick([['study maths', 'study computing'], ['play football', 'play chess'], ['use Linux', 'use Windows']]);
    return { q: `In a group of ${N} people, ${a} ${s[0]}, ${b} ${s[1]}, and ${c} do both. How many do neither?`, a: A.num(N - (a + b - c)), steps: [X`$|A\cup B|=${a}+${b}-${c}=${a + b - c}$.`, X`Neither: $${N}-${a + b - c}=${N - a - b + c}$.`] };
  } });

add({ id: 'count-perm', n: 'Permutations', c: 'disc', pre: ['int-ops'],
  idea: X`Arranging $r$ of $n$ distinct items in order: $n(n-1)\cdots(n-r+1)=\frac{n!}{(n-r)!}$. Arranging all $n$: $n!$.`,
  why: ['Why is the number of podium orders from 8 runners 8 × 7 × 6?', ['8 choices for gold, then 7 left for silver, then 6 for bronze', 'Because it is 8 + 7 + 6', 'Because order does not matter'], 0],
  gen() {
    if (Math.random() < .5) { const n = rnd(5, 12), r = rnd(2, 4), v = fact(n) / fact(n - r), f = Array.from({ length: r }, (_, i) => n - i);
      return { q: `In how many ways can ${r} different prizes be given to ${r} of ${n} people (one prize each)?`, a: A.num(v), steps: [X`Choices shrink by one each time: $${f.join('\\times')}$.`, X`$=${v}$.`] }; }
    const w = pick(['MATH', 'PRIME', 'GRAPH', 'LOGIC', 'VECTOR', 'FIELD']);
    return { q: `How many different arrangements are there of the letters of ${w}?`, a: A.num(fact(w.length)), steps: [X`${w.length} distinct letters: $${w.length}!$.`, X`$=${fact(w.length)}$.`] };
  } });

add({ id: 'count-comb', n: 'Combinations', c: 'disc', pre: ['count-perm', 'frac-simplify'],
  idea: X`Choosing $r$ of $n$ when order does not matter: $\binom nr=\frac{n!}{r!(n-r)!}$. Count ordered selections, then divide by the $r!$ orders of each group.`,
  why: [X`Why is $\binom nr=\frac{n!}{r!(n-r)!}$?`, [X`Count ordered selections, then divide by the $r!$ orderings of each group`, 'It counts ordered lists', 'Because order matters in a committee'], 0],
  gen() {
    const n = rnd(6, 15), r = rnd(2, 5), v = nCr(n, r);
    return { q: `How many ways are there to choose a team of ${r} from ${n} people?`, a: A.num(v), steps: [X`$\binom{${n}}{${r}}=\frac{${n}!}{${r}!\,${n - r}!}=\frac{${Array.from({ length: r }, (_, i) => n - i).join('\\cdot')}}{${r}!}$.`, X`$=${v}$.`] };
  } });

/* ---------- Probability & statistics ---------- */
add({ id: 'prob-basic', n: 'Independent events', c: 'prob', pre: ['frac-mul'],
  idea: X`For independent events $P(A\cap B)=P(A)P(B)$. $P(\text{at least one})=1-P(\text{none})$. With equally likely outcomes, $P=\frac{\text{favourable}}{\text{total}}$.`,
  why: ['Why is P(at least one) = 1 − P(neither)?', ['"At least one" is the complement of "none", and an event and its complement have probabilities summing to 1', 'Probabilities of any two events add to 1', 'Because it equals P(A) + P(B)'], 0],
  gen() {
    const f = rnd(0, 2), a = rnd(1, 9), b = rnd(1, 9);
    if (f === 0) return { q: X`$A$ and $B$ are independent with $P(A)=${a / 10}$ and $P(B)=${b / 10}$. Find $P(A\cap B)$.`, a: A.fr(a * b, 100), steps: [X`$${a / 10}\times${b / 10}=${a * b / 100}$.`] };
    if (f === 1) return { q: X`$A$ and $B$ are independent with $P(A)=${a / 10}$ and $P(B)=${b / 10}$. Find the probability that at least one occurs.`, a: A.fr(100 - (10 - a) * (10 - b), 100), steps: [X`$P(\text{neither})=${(10 - a) / 10}\times${(10 - b) / 10}=${(10 - a) * (10 - b) / 100}$.`, X`$1-${(10 - a) * (10 - b) / 100}=${(100 - (10 - a) * (10 - b)) / 100}$.`] };
    const s = rnd(2, 12), c = 6 - Math.abs(s - 7);
    return { q: `Two fair dice are rolled. What is the probability that the total is ${s}?`, a: A.fr(c, 36), steps: [X`There are 36 equally likely outcomes; ${c} give a total of ${s}.`, X`$\frac{${c}}{36}=${ft(c, 36)}$.`] };
  } });

add({ id: 'prob-cond', n: 'Conditional probability', c: 'prob', pre: ['prob-basic'],
  idea: X`$P(A\mid B)=\frac{P(A\cap B)}{P(B)}$: restrict attention to outcomes where $B$ happened. From a table, divide the cell by the total of the $B$ column.`,
  why: ['Why does conditioning on B change the denominator?', ['We restrict attention to outcomes where B happened', 'Because B is smaller', 'It does not; only the numerator changes'], 0],
  gen() {
    const t = [[rnd(5, 40), rnd(5, 40)], [rnd(5, 40), rnd(5, 40)]], colB = t[0][0] + t[1][0];
    return { q: X`Survey: of people who revise (column $B$), ${t[0][0]} passed and ${t[1][0]} failed; of those who do not, ${t[0][1]} passed and ${t[1][1]} failed. Find $P(\text{pass}\mid B)$.`,
      a: A.fr(t[0][0], colB), steps: [X`People in $B$: $${t[0][0]}+${t[1][0]}=${colB}$.`, X`$\frac{${t[0][0]}}{${colB}}=${ft(t[0][0], colB)}$.`] };
  } });

add({ id: 'bayes', n: "Bayes' theorem", c: 'prob', pre: ['prob-cond'],
  idea: X`$P(D\mid +)=\frac{P(+\mid D)P(D)}{P(+\mid D)P(D)+P(+\mid D^c)P(D^c)}$. When $D$ is rare, false positives from the large healthy group can dominate.`,
  why: ['Why can a positive result from an accurate test still mean the condition is unlikely?', ['When the condition is rare, false positives from the large healthy group can outnumber true positives', 'Accurate tests are always right', 'Because sensitivity equals specificity'], 0],
  gen() {
    const p = pick([.01, .02, .05, .1]), s = pick([.9, .95, .99]), f = pick([.02, .05, .1]), num = p * s, den = num + (1 - p) * f, v = num / den;
    return { q: X`A condition affects ${p * 100}% of people. A test detects it ${s * 100}% of the time, but also gives a positive for ${f * 100}% of people without it. If someone tests positive, what is the probability they have the condition? (3 d.p.)`, a: A.dp(v),
      steps: [X`True positives: $${p}\times${s}=${+num.toFixed(5)}$.`, X`False positives: $${+(1 - p).toFixed(2)}\times${f}=${+((1 - p) * f).toFixed(5)}$.`, X`$\frac{${+num.toFixed(5)}}{${+num.toFixed(5)}+${+((1 - p) * f).toFixed(5)}}\approx${v.toFixed(3)}$.`] };
  } });

const dist = () => { const k = rnd(3, 4); let xs; do xs = Array.from({ length: k }, () => rnd(-3, 10)); while (new Set(xs).size < k); xs.sort((a, b) => a - b); let ps; do ps = Array.from({ length: k }, () => rnd(1, 5)); while (ps.reduce((a, b) => a + b) !== 10); return [xs, ps]; };
const dtab = (xs, ps) => X`\begin{array}{c|${'c'.repeat(xs.length)}}x&${xs.join('&')}\\\hline P(X=x)&${ps.map(p => p / 10).join('&')}\end{array}`;
add({ id: 'expect', n: 'Expected value', c: 'prob', pre: ['prob-basic'],
  idea: X`$E[X]=\sum x\,P(X=x)$: the long-run average over many repetitions.`,
  why: [X`What does $E[X]$ mean?`, ['The long-run average value over many repetitions', 'The most likely value', 'The middle value'], 0],
  gen() {
    const [xs, ps] = dist(), s = xs.reduce((t, x, i) => t + x * ps[i], 0);
    return { q: X`Find $E[X]$ for $${dtab(xs, ps)}$`, a: A.fr(s, 10), steps: [X`$${xs.map((x, i) => pn(x) + '(' + ps[i] / 10 + ')').join('+')}$.`, X`$=${s / 10}$.`] };
  } });

add({ id: 'variance', n: 'Variance', c: 'prob', pre: ['expect', 'powers'],
  idea: X`$\operatorname{Var}(X)=E[X^2]-E[X]^2$, where $E[X^2]=\sum x^2P(X=x)$. Standard deviation is $\sqrt{\operatorname{Var}}$.`,
  why: [X`Why is $\operatorname{Var}(X)=E[X^2]-E[X]^2$ never negative?`, [X`It equals $E[(X-\mu)^2]$, an average of squares`, 'Because probabilities are positive', 'It can be negative for skewed data'], 0],
  gen() {
    const [xs, ps] = dist(), s1 = xs.reduce((t, x, i) => t + x * ps[i], 0), s2 = xs.reduce((t, x, i) => t + x * x * ps[i], 0);
    return { q: X`Find $\operatorname{Var}(X)$ for $${dtab(xs, ps)}$`, a: A.fr(10 * s2 - s1 * s1, 100),
      steps: [X`$E[X]=${s1 / 10}$, $E[X^2]=${s2 / 10}$.`, X`$\operatorname{Var}=${s2 / 10}-${pn(s1 / 10)}^2=${+((10 * s2 - s1 * s1) / 100).toFixed(4)}$.`] };
  } });

add({ id: 'mean-median', n: 'Mean and median', c: 'prob', pre: ['int-ops', 'frac-simplify'],
  idea: X`Mean $=\frac{\text{sum}}{n}$. Median: sort, then take the middle value (or the mean of the two middle values when $n$ is even). Enter mean, median.`,
  why: ['Why is the median robust to outliers?', ['It depends only on the middle position, not on how extreme the end values are', 'It averages all the values', 'It ignores the middle'], 0],
  gen() {
    const n = pick([7, 8]), d = Array.from({ length: n }, () => rnd(1, 30)), s = [...d].sort((a, b) => a - b), sum = d.reduce((a, b) => a + b), med2 = n % 2 ? 2 * s[(n - 1) / 2] : s[n / 2 - 1] + s[n / 2];
    return { q: X`Find the mean and median of $${d.join(',\\ ')}$.`, a: A.list([sum / n, med2 / 2], X`\text{mean }${ft(sum, n)},\ \text{median }${ft(med2, 2)}`, `${fs(sum, n)}, ${fs(med2, 2)}`),
      steps: [X`Sum $=${sum}$, so mean $=\frac{${sum}}{${n}}=${ft(sum, n)}$.`, X`Sorted: $${s.join(',\\ ')}$. Median $=${ft(med2, 2)}$.`] };
  } });

add({ id: 'binomial', n: 'Binomial distribution', c: 'prob', pre: ['count-comb', 'prob-basic'],
  idea: X`For $X\sim B(n,p)$: $P(X=k)=\binom nk p^k(1-p)^{n-k}$. The binomial coefficient counts the orders in which the $k$ successes can occur.`,
  why: [X`Why multiply by $\binom nk$?`, ['It counts the different orders in which the k successes can occur', 'It normalises the probabilities', 'Because the trials are dependent'], 0],
  gen() {
    const n = rnd(5, 10), k = rnd(1, n - 1), p = pick([.2, .3, .4, .5, .6]), v = nCr(n, k) * p ** k * (1 - p) ** (n - k);
    return { q: X`$X\sim B(${n},${p})$. Find $P(X=${k})$ to 4 d.p.`, a: A.dp(v, 4), steps: [X`$\binom{${n}}{${k}}(${p})^{${k}}(${+(1 - p).toFixed(1)})^{${n - k}}$.`, X`$=${nCr(n, k)}\times${+(p ** k).toPrecision(6)}\times${+((1 - p) ** (n - k)).toPrecision(6)}\approx${v.toFixed(4)}$.`] };
  } });

if (typeof module !== 'undefined') module.exports = { TOPICS, COURSES, STAGES };
