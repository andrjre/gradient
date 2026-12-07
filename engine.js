/* Gradient: learning engine. Answer checking, FSRS scheduling, implicit repetition, task planning, placement. */
const M = typeof math !== 'undefined' ? math : require('mathjs');
const { TOPICS: TL, COURSES: CL, STAGES: SL } = typeof TOPICS !== 'undefined' ? { TOPICS, COURSES, STAGES } : require('./topics.js');
const TOP = {}; TL.forEach(t => { TOP[t.id] = t; t.kids = []; });
TL.forEach(t => t.pre.forEach(p => TOP[p].kids.push(t.id)));
const depthMemo = {};
const depth = id => depthMemo[id] ?? (depthMemo[id] = TOP[id].pre.length ? 1 + Math.max(...TOP[id].pre.map(depth)) : 0);
TL.forEach(t => { t.depth = depth(t.id); t.xp = 8 + 2 * Math.min(t.depth, 6); });

/* Ancestors with implicit-repetition weights: each prerequisite edge passes on half the credit. */
const ancMemo = {};
function ancestors(id) {
  if (ancMemo[id]) return ancMemo[id];
  const w = new Map(), st = [[id, 1]];
  while (st.length) { const [x, cw] = st.pop(); for (const p of TOP[x].pre) { const nw = cw * .5; if (nw >= .1 && nw > (w.get(p) || 0)) { w.set(p, nw); st.push([p, nw]); } } }
  return (ancMemo[id] = w);
}
const allAnc = id => { const s = new Set(), st = [id]; while (st.length) for (const p of TOP[st.pop()].pre) if (!s.has(p)) { s.add(p); st.push(p); } return s; };
const allDesc = id => { const s = new Set(), st = [id]; while (st.length) for (const k of TOP[st.pop()].kids) if (!s.has(k)) { s.add(k); st.push(k); } return s; };

/* ---------- Answer checking ---------- */
const SCOPE = { ln: Math.log };
function norm(s) {
  return String(s).trim().replace(/[−–]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/\*\*/g, '^')
    .replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([0-9.]+|[a-z])/g, 'sqrt($1)').replace(/\s*\+\s*[cC]\s*$/, '');
}
const real = v => { if (typeof v === 'number') return v; if (v && typeof v.re === 'number') return Math.abs(v.im) < 1e-10 ? v.re : NaN; if (v && typeof v.valueOf === 'function' && typeof v.valueOf() === 'number') return v.valueOf(); return NaN; };
function evalNum(s) { try { return real(M.evaluate(norm(s), { ...SCOPE })); } catch (e) { return NaN; } }
const close = (a, b, tol) => tol != null ? Math.abs(a - b) <= tol + 1e-12 : Math.abs(a - b) <= 1e-9 + 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
const PTS = [0.37, 0.81, 1.23, 1.71, 2.29, 2.93, 3.61, -0.53, -1.37, -2.11, -2.87];

function checkExpr(user, truth, v = 'x', anti = false, pos = false) {
  let cu, ct; try { cu = M.compile(norm(user)); ct = M.compile(truth); } catch (e) { return { invalid: true, msg: "Couldn't read that expression." }; }
  let n = 0; const diffs = [];
  for (const p of PTS) {
    if (pos && p <= 0) continue;
    let tv, uv; try { tv = real(ct.evaluate({ ...SCOPE, [v]: p })); } catch (e) { continue; }
    if (!isFinite(tv)) continue;
    try { uv = real(cu.evaluate({ ...SCOPE, [v]: p })); } catch (e) { return { invalid: true, msg: `Couldn't evaluate that. Use ${v} as the variable.` }; }
    if (!isFinite(uv)) return { ok: false };
    if (anti) diffs.push([uv - tv, tv]); else if (!close(uv, tv)) return { ok: false };
    n++;
  }
  if (n < 4) return { invalid: true, msg: "Couldn't check that expression." };
  if (anti) { const d0 = diffs[0][0]; if (!diffs.every(([d, t]) => Math.abs(d - d0) <= 1e-7 * Math.max(1, Math.abs(t), Math.abs(d0)))) return { ok: false }; }
  return { ok: true };
}

function check(spec, raw) {
  const s = String(raw ?? '').trim();
  if (spec.t === 'mc') return { ok: Number(raw) === spec.v };
  if (spec.t === 'order') { if (!raw || !raw.length) return { invalid: true, msg: 'Tap the steps in order first.' }; }
  if (!s) return { invalid: true, msg: 'Enter an answer first.' };
  switch (spec.t) {
    case 'num': {
      const v = evalNum(s); if (!isFinite(v)) return { invalid: true, msg: "Couldn't read that number." };
      const ok = spec.rtol ? Math.abs(v - spec.v) <= spec.rtol * Math.max(1e-300, Math.abs(spec.v)) : close(v, spec.v, spec.tol);
      if (ok && spec.lowest) { const m = norm(s).match(/^(-?\d+)\s*\/\s*(-?\d+)$/); if (m && Math.abs(gcdE(+m[1], +m[2])) > 1) return { ok: false, msg: 'Right value, but simplify the fraction fully.' }; }
      if (!ok && spec.dp && close(v, spec.v, 0.6 * 10 ** -(spec.dp - 1))) return { ok: false, msg: `Close: check your rounding to ${spec.dp} decimal place${spec.dp > 1 ? 's' : ''}.` };
      return { ok };
    }
    case 'expr': {
      const n = norm(s);
      if (spec.form === 'expanded' && /\([^()]*x[^()]*\)|\([^()]*[+\-][^()]*\)\s*\^/.test(n.replace(/\(([^()x]*)\)/g, '$1'))) return { invalid: true, msg: 'Expand fully: no brackets in the answer.' };
      if (spec.form === 'factored' && !/\)\s*\*?\s*\(|\)\s*\^\s*2/.test(n)) return { invalid: true, msg: 'Give the answer as a product of brackets.' };
      return checkExpr(n, spec.v, spec.vr || 'x');
    }
    case 'anti': return checkExpr(s, spec.v, 'x', true, spec.pos);
    case 'list': {
      const parts = s.split(/[,;]/).map(p => p.trim()).filter(Boolean), vals = parts.map(evalNum);
      if (vals.some(v => !isFinite(v))) return { invalid: true, msg: "Couldn't read one of the values." };
      if (vals.length !== spec.v.length) return { invalid: true, msg: `Enter ${spec.v.length} values separated by commas.` };
      const a = spec.ordered ? vals : [...vals].sort((x, y) => x - y), b = spec.ordered ? spec.v : [...spec.v].sort((x, y) => x - y);
      return { ok: a.every((v, i) => close(v, b[i], spec.tol)) };
    }
    case 'cx': {
      const parts = s.split(/[,;]/).map(p => p.trim()).filter(Boolean), vals = parts.map(cval);
      if (vals.some(v => !v)) return { invalid: true, msg: "Couldn't read one of the values. Type complex numbers like 3 - 2i." };
      if (vals.length !== spec.v.length) return { invalid: true, msg: `Enter ${spec.v.length} value${spec.v.length > 1 ? 's' : ''} separated by commas.` };
      const eq = (u, t) => close(u[0], t[0], spec.tol) && close(u[1], t[1], spec.tol);
      if (spec.ordered) return { ok: vals.every((u, i) => eq(u, spec.v[i])) };
      const left = spec.v.slice(); for (const u of vals) { const j = left.findIndex(t => eq(u, t)); if (j < 0) return { ok: false }; left.splice(j, 1); } return { ok: true };
    }
    case 'dir': {
      const vals = s.split(/[,;]/).map(p => p.trim()).filter(Boolean).map(evalNum);
      if (vals.some(v => !isFinite(v))) return { invalid: true, msg: "Couldn't read one of the components." };
      if (vals.length !== spec.v.length) return { invalid: true, msg: `Enter ${spec.v.length} components separated by commas.` };
      if (vals.every(v => Math.abs(v) < 1e-12)) return { ok: false, msg: 'The zero vector is never an answer here.' };
      const sc = Math.max(...vals.map(Math.abs)) * Math.max(...spec.v.map(Math.abs));
      for (let i = 0; i < vals.length; i++) for (let j = 0; j < vals.length; j++) if (Math.abs(vals[i] * spec.v[j] - vals[j] * spec.v[i]) > 1e-7 * sc) return { ok: false };
      return { ok: true };
    }
    case 'order': {
      const seq = Array.isArray(raw) ? raw : String(raw).split(',').map(Number);
      if (seq.length !== spec.items.length) return { invalid: true, msg: 'Place every step before checking.' };
      return { ok: seq.every((v, i) => +v === i) };
    }
    case 'text': {
      let u = s.replace(/\s+/g, '').toLowerCase(), t = spec.v.toLowerCase();
      if (spec.binary) { u = u.replace(/^0+(?=.)/, ''); t = t.replace(/^0+(?=.)/, ''); }
      return { ok: u === t };
    }
    case 'surd': {
      const n = norm(s).replace(/[\s*]/g, ''), m = n.match(/^(\d*)sqrt\((\d+)\)$/);
      if (m) { const k = m[1] ? +m[1] : 1; if (k === spec.k && +m[2] === spec.m) return { ok: true }; }
      const v = evalNum(s); if (!isFinite(v)) return { invalid: true, msg: "Couldn't read that. Type it like 3sqrt(5)." };
      if (close(v, spec.k * Math.sqrt(spec.m))) return { ok: false, msg: 'Right value, but not fully simplified: write it as k·sqrt(m) with m as small as possible.' };
      return { ok: false };
    }
    case 'ineq': {
      const n = norm(s).replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/\s+/g, ''), fl = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
      let m = n.match(/^x(<=|>=|<|>)(.+)$/), op, v;
      if (m) { op = m[1]; v = evalNum(m[2]); } else if ((m = n.match(/^(.+?)(<=|>=|<|>)x$/))) { op = fl[m[2]]; v = evalNum(m[1]); }
      else return { invalid: true, msg: 'Type it like x < 3 or x >= -2.' };
      if (!isFinite(v)) return { invalid: true, msg: "Couldn't read the number." };
      if (close(v, spec.v) && op !== spec.op) return { ok: false, msg: 'Right boundary, wrong inequality sign.' };
      return { ok: close(v, spec.v) && op === spec.op };
    }
  }
  return { invalid: true };
}
function cval(s) { try { const v = M.evaluate(norm(s), { ...SCOPE }); if (typeof v === 'number') return isFinite(v) ? [v, 0] : null; if (v && typeof v.re === 'number') return [v.re, v.im]; } catch (e) { } return null; }
function gcdE(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
function previewTex(spec, raw) {
  const s = String(raw || '').trim(); if (!s || spec.t === 'mc' || spec.t === 'order') return '';
  const one = p => { try { return M.parse(norm(p)).toTex({ parenthesis: 'auto', implicit: 'hide' }); } catch (e) { return null; } };
  if (spec.t === 'text') return `\\texttt{${s.replace(/[^0-9a-zA-Z]/g, '')}}`;
  if (spec.t === 'ineq') { const m = norm(s).replace(/≤/g, '<=').replace(/≥/g, '>=').match(/^(.*?)(<=|>=|<|>)(.*)$/); if (!m) return null; const a = one(m[1]), b = one(m[3]); return a && b ? `${a} ${({ '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge' })[m[2]]} ${b}` : null; }
  if (spec.t === 'list' || spec.t === 'cx' || spec.t === 'dir') { const ps = s.split(/[,;]/).filter(p => p.trim()).map(one); return ps.every(Boolean) ? ps.join(',\\ ') : null; }
  const t = one(s); return t && spec.t === 'anti' ? t + ' + C' : t;
}

/* ---------- FSRS-4.5 memory model (time in days) ---------- */
const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5, FACTOR = 19 / 81, DAY = 864e5, TARGET = 0.9;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const retr = (t, S) => (1 + FACTOR * t / S) ** DECAY;
const initS = g => W[g - 1];
const initD = g => clamp(W[4] - (g - 3) * W[5], 1, 10);
const nextD = (D, g) => clamp(W[7] * initD(3) + (1 - W[7]) * (D - W[6] * (g - 3)), 1, 10);
const sRecall = (D, S, R, g) => S * (1 + Math.exp(W[8]) * (11 - D) * S ** -W[9] * (Math.exp(W[10] * (1 - R)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
const sForget = (D, S, R) => Math.min(S, W[11] * D ** -W[12] * ((S + 1) ** W[13] - 1) * Math.exp(W[14] * (1 - R)));

const Engine = {
  st: null, now: () => Date.now(),
  fresh() { return { v: 1, updatedAt: 0, topics: {}, days: {}, total: 0, goal: 40, focus: 'all', placed: false, sinceQuiz: 0, cal: { 1: [0, 0], 2: [0, 0], 3: [0, 0] }, log: [], weak: {}, proofs: {}, paperDay: '', errors: [] }; },
  ts(id) { return this.st.topics[id]; },
  learned(id) { const s = this.st.topics[id]; return !!(s && s.S); },
  unlocked(id) { return TOP[id].pre.every(p => this.learned(p)); },
  R(id) { const s = this.st.topics[id]; if (!s || !s.S) return 0; return retr(Math.max(0, (this.now() - s.last) / DAY), s.S); },
  dueAt(id) { const s = this.st.topics[id]; return s && s.S ? s.last + s.S * DAY : Infinity; },
  due(id) { return this.learned(id) && this.R(id) < TARGET; },
  status(id) { return this.learned(id) ? (this.due(id) ? 'due' : 'learned') : this.unlocked(id) ? 'open' : 'locked'; },
  /* Propagate credit (or a mild penalty) to prerequisites: Fractional Implicit Repetition. */
  implicit(id, passed) {
    const t = this.now();
    for (const [a, w] of ancestors(id)) {
      const s = this.st.topics[a]; if (!s || !s.S) continue; const r = this.R(a);
      if (passed) { const full = sRecall(s.D, s.S, r, 3); s.S += w * (full - s.S); s.last += w * (t - s.last); }
      else if (r < TARGET) s.S = Math.max(0.2, s.S * (1 - 0.5 * w));
    }
  },
  learn(id, g) {
    const t = this.now(); this.st.topics[id] = { S: initS(g), D: initD(g), last: t, reps: 1, lapses: 0, at: t };
    this.implicit(id, true);
  },
  review(id, g) {
    const s = this.st.topics[id]; if (!s || !s.S) return this.learn(id, Math.max(g, 1));
    const r = this.R(id);
    if (g === 1) { s.S = sForget(s.D, s.S, r); s.lapses++; } else s.S = sRecall(s.D, s.S, r, g);
    s.D = nextD(s.D, g); s.last = this.now(); s.reps++;
    this.implicit(id, g > 1);
  },
  place(id) { if (!this.learned(id)) this.st.topics[id] = { S: 2 + Math.random() * 5, D: 5.5, last: this.now(), reps: 0, lapses: 0, placed: true }; },
  dayKey(t = this.now()) { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  addXP(n, type, id, extra = {}) {
    n = Math.round(n); const k = this.dayKey(); this.st.days[k] = Math.max(0, (this.st.days[k] || 0) + n); this.st.total = Math.max(0, this.st.total + n);
    if ((type === 'lesson' || type === 'proof' || type === 'paper') && n > 0) this.st.sinceQuiz += n; if (type === 'quiz') this.st.sinceQuiz = 0;
    this.st.log.unshift({ t: this.now(), type, id, xp: n, ...extra }); this.st.log.length = Math.min(this.st.log.length, 300);
  },
  logError(x) { const L = this.st.errors = this.st.errors || []; const i = L.findIndex(r => r.k === x.k); if (i >= 0) Object.assign(L[i], x); else { L.unshift({ t: this.now(), ...x }); if (L.length > 400) L.length = 400; } },
  calib(conf, ok) { const c = this.st.cal[conf]; if (c) { c[0]++; if (ok) c[1]++; } },
  streak() { let n = 0; const d = new Date(this.now()); if ((this.st.days[this.dayKey(+d)] || 0) < this.st.goal) d.setDate(d.getDate() - 1);
    while ((this.st.days[this.dayKey(+d)] || 0) >= this.st.goal) { n++; d.setDate(d.getDate() - 1); } return n; },
  /* Plan: reviews chosen to cover as many due topics as possible (review compression), interleaved with new lessons. */
  plan() {
    const learnedIds = TL.map(t => t.id).filter(id => this.learned(id)), due = new Set(learnedIds.filter(id => this.due(id)));
    const urg = id => Math.max(0, TARGET - this.R(id)) + 0.02, reviews = [], rem = new Set(due);
    while (rem.size && reviews.length < 5) {
      let best = null, bs = 0, cover = [];
      for (const x of learnedIds) {
        let sc = 0; const cv = [];
        if (rem.has(x)) { sc += urg(x); cv.push(x); }
        for (const [a, w] of ancestors(x)) if (rem.has(a)) { sc += w * urg(a); if (w >= .25) cv.push(a); }
        if (sc > bs) { bs = sc; best = x; cover = cv; }
      }
      if (!best) break;
      if (!cover.length) { const top = [...rem].sort((a, b) => this.R(a) - this.R(b))[0]; best = top; cover = [top]; }
      cover.forEach(c => rem.delete(c));
      reviews.push({ type: 'review', id: best, covers: cover.filter(c => c !== best), why: cover.includes(best) ? `Retention ${Math.round(this.R(best) * 100)}%` : 'Reviews prerequisites implicitly' });
    }
    const focus = this.st.focus, open = TL.filter(t => !this.learned(t.id) && this.unlocked(t.id))
      .sort((a, b) => ((b.c === focus) - (a.c === focus)) || (this.st.weak[a.id] || 0) - (this.st.weak[b.id] || 0) || a.depth - b.depth || allDesc(b.id).size - allDesc(a.id).size)
      .slice(0, 4).map(t => ({ type: 'lesson', id: t.id, why: t.kids.length ? `Unlocks ${t.kids.length} topic${t.kids.length > 1 ? 's' : ''}` : 'New topic' }));
    const out = [];
    if (this.st.sinceQuiz >= 150 && learnedIds.length >= 4) out.push({ type: 'quiz', why: 'Mixed, unaided retrieval of recent topics' });
    const backlog = reviews.filter(r => this.R(r.id) < .8).length >= 3, now = this.now(), PR = this.st.proofs || {};
    const pf = TL.filter(t => t.proofs && this.learned(t.id)).filter(t => { const r = PR[t.id]; return !r || (r.best < 3 && now - r.last > 3 * DAY) || now - r.last > 30 * DAY; }).sort((a, b) => !!PR[a.id] - !!PR[b.id] || a.depth - b.depth)[0];
    const L = [...open], Rv = [...reviews];
    while (L.length || Rv.length) { if (Rv.length && (backlog || !L.length || out.length % 2 === 0)) out.push(Rv.shift()); if (L.length) out.push(L.shift()); }
    const wl = TL.filter(t => t.word && this.learned(t.id));
    if (wl.length >= 2 && this.st.paperDay !== this.dayKey()) out.unshift({ type: 'paper', why: `${Math.min(4, wl.length)} word problems from your learned topics, worked on paper` });
    if (pf) out.splice(Math.min(2, out.length), 0, { type: 'proof', id: pf.id, why: PR[pf.id] ? `Best score so far ${PR[pf.id].best}/4` : 'Write a proof, marked against a rubric' });
    return out;
  },
  paperSet(n = 4) {
    const ids = TL.filter(t => t.word && this.learned(t.id)).map(t => t.id), wts = ids.map(id => 1.1 - this.R(id)), out = [];
    while (out.length < Math.min(n, ids.length)) { let r = Math.random() * wts.reduce((a, b) => a + b, 0); let i = 0; while ((r -= wts[i]) > 0 && i < ids.length - 1) i++; out.push(ids[i]); ids.splice(i, 1); wts.splice(i, 1); }
    return out;
  },
  quizSet(n = 6) {
    const ids = TL.map(t => t.id).filter(id => this.learned(id)), wts = ids.map(id => 1.1 - this.R(id)), out = [];
    while (out.length < Math.min(n, ids.length)) { let r = Math.random() * wts.reduce((a, b) => a + b, 0); let i = 0; while ((r -= wts[i]) > 0) i++; out.push(ids[i]); ids.splice(i, 1); wts.splice(i, 1); }
    return out;
  },
  /* Adaptive placement: each answer settles a topic and, by the graph, its ancestors (if right) or descendants (if wrong). */
  diag: null,
  diagStart(courses) { const pool = new Set(TL.filter(t => courses.includes(t.c)).map(t => t.id)); this.diag = { U: pool, known: new Set(), unknown: new Set(), n: 0 }; },
  diagNext() {
    const D = this.diag; if (!D.U.size || D.n >= 40) return null; let best = null, bs = -1;
    for (const u of D.U) { const a = [...allAnc(u)].filter(x => D.U.has(x)).length, d = [...allDesc(u)].filter(x => D.U.has(x)).length, sc = Math.min(a + 1, d + 1) * 100 + a + d + Math.random(); if (sc > bs) { bs = sc; best = u; } }
    return best;
  },
  diagAnswer(id, ok) {
    const D = this.diag; D.n++;
    if (ok) { for (const x of [id, ...allAnc(id)]) { D.known.add(x); D.U.delete(x); } }
    else { for (const x of [id, ...allDesc(id)]) { D.unknown.add(x); D.U.delete(x); } }
  },
  diagFinish() { for (const id of this.diag.known) this.place(id); this.st.placed = true; const k = this.diag.known.size; this.diag = null; return k; }
};

if (typeof module !== 'undefined') module.exports = { Engine, TOP, TL, CL, SL, check, previewTex, ancestors, allAnc, allDesc, retr, sRecall, sForget, initS };
