// Buscadores de solución para el solitario y la carta blanca. Cartas 0..51: palo = c/13, valor = c%13.
const V = c => c % 13, P = c => c / 13 | 0, RJ = c => (c / 13 | 0) & 1;
/** Partida simulada con algo de azar. g: {t:[7 columnas], nd:[tapadas], s: mazo, w: descarte, f:[4]}. Devuelve la lista de jugadas si gana. */
function juega(g, n, R) {
  const t = g.t.map(a => a.slice()), nd = g.nd.slice(); let s = g.s.slice(), w = g.w.slice(); const f = g.f.slice(); let idle = 0; const first = [], rec = m => { first.push(m); }; const seq = R() * 30;
  for (let st = 0; st < 420; st++) {
    if (f[0] + f[1] + f[2] + f[3] === 52) return first; let b = null, bv = -1; const cand = (v, m) => { v += R() * (18 + seq); if (v > bv) { bv = v; b = m; } }; const lo = c => { const r = V(c), k = RJ(c); let m = 99; for (let q = 0; q < 4; q++) if ((q & 1) !== k) m = Math.min(m, f[q]); return r <= m + 1; };
    const tops = []; if (w.length) tops.push([-1, w[w.length - 1]]); for (let k = 0; k < 7; k++) if (t[k].length) tops.push([k, t[k][t[k].length - 1]]);
    for (const [k, c] of tops) if (f[P(c)] === V(c)) cand(lo(c) ? 200 : k >= 0 && t[k].length - 1 === nd[k] && nd[k] ? 58 : 26, ['f', k, P(c)]);
    const emp = t.some(a => !a.length); if (w.length) { const c = w[w.length - 1]; for (let j = 0; j < 7; j++) { const a = t[j]; if (a.length ? RJ(a[a.length - 1]) !== RJ(c) && V(a[a.length - 1]) === V(c) + 1 : V(c) === 12) cand(V(c) === 12 ? 48 : 36, ['w', j]); } }
    let kw = w.some(c => V(c) === 12) || s.some(c => V(c) === 12); for (let k = 0; k < 7; k++) if (nd[k] && t[k].slice(nd[k]).some(c => V(c) === 12)) kw = true;
    for (let k = 0; k < 7; k++) { const a = t[k]; if (!a.length) continue; for (let i = nd[k]; i < a.length; i++) { const c = a[i]; if (V(c) === 12 && i === 0) continue; for (let j = 0; j < 7; j++) { if (j === k) continue; const q = t[j]; if (!(q.length ? RJ(q[q.length - 1]) !== RJ(c) && V(q[q.length - 1]) === V(c) + 1 : V(c) === 12)) continue; if (i === nd[k]) { if (i > 0) cand(52 + nd[k] * 2, ['t', k, i, j]); else if (kw && !emp) cand(34, ['t', k, i, j]); } else { const p = a[i - 1]; if (f[P(p)] === V(p)) cand(30, ['t', k, i, j]); } } } }
    if (s.length + w.length) cand(idle > (s.length + w.length) / n + 2 ? -99 : 22, ['s']); if (!b || bv < 0) return null; rec(b);
    if (b[0] === 's') { idle++; if (s.length) for (let q = 0; q < n && s.length; q++) w.push(s.pop()); else { s = w.reverse(); w = []; } continue; }
    if (b[0] === 'f') { const c = b[1] < 0 ? w.pop() : t[b[1]].pop(); f[P(c)]++; idle = 0; } else if (b[0] === 'w') { t[b[1]].push(w.pop()); idle = 0; } else { t[b[3]].push(...t[b[1]].splice(b[2])); if (b[2] !== nd[b[1]] && b[2]) idle++; else idle = 0; }
    for (let k = 0; k < 7; k++) if (nd[k] && t[k].length === nd[k]) nd[k]--;
  }
  return null;
}
export function klondike(g, n, { ms = 250, max = 1e9, R = Math.random } = {}) { const t0 = performance.now(); for (let i = 0; i < max && performance.now() - t0 < ms; i++) { const m = juega(g, n, R); if (m) return m; } return null; }

/** Carta blanca: búsqueda por prioridad. st: {c:[8 columnas], l:[libres], f:[4]}. Devuelve la lista de jugadas [origen, índice, destino] (0-3 huecos, 4-7 bases, 8-15 columnas) */
export function freecell(st, { ms = 900, nodos = 60000 } = {}) {
  const t0 = performance.now(), seen = new Set(), B = []; const key = s => s.c.map(a => a.join()).sort().join('|') + '/' + [...s.l].sort((a, b) => a - b).join(); const ok = (a, b) => RJ(a) !== RJ(b) && V(a) === V(b) + 1;
  const run = a => { let i = a.length - 1; while (i > 0 && ok(a[i - 1], a[i])) i--; return i; };
  const h = s => { let v = (52 - s.f[0] - s.f[1] - s.f[2] - s.f[3]) * 4 + s.l.filter(x => x != null).length * 3; for (const a of s.c) { if (!a.length) { v -= 5; continue; } for (let i = 1; i < a.length; i++) if (!ok(a[i - 1], a[i])) v += 1.200; const nx = new Set(); for (let q = 0; q < 4; q++) if (s.f[q] < 13) nx.add(q * 13 + s.f[q]); a.forEach((c, i) => { if (nx.has(c)) v += (a.length - 1 - i) * 1.5; }); } return v; };
  const push = (s, v) => { const k = Math.max(0, Math.min(799, v * 2 | 0)); (B[k] ||= []).push(s); if (k < lo) lo = k; }; let lo = 0; const auto = s => { let ch = true; while (ch) { ch = false; const go = (c, src, i) => { const q = P(c); if (s.f[q] !== V(c)) return false; let m = 99; for (let z = 0; z < 4; z++) if ((z & 1) !== RJ(c)) m = Math.min(m, s.f[z]); if (V(c) > m + 1) return false; s.f[q]++; s.p = { m: [src, i, 4 + q], p: s.p }; return true; }; for (let k = 0; k < 8; k++) { const a = s.c[k]; if (a.length && go(a[a.length - 1], 8 + k, a.length - 1)) { s.c[k] = a.slice(0, -1); ch = true; } } for (let k = 0; k < 4; k++) if (s.l[k] != null && go(s.l[k], k, 0)) { s.l[k] = null; ch = true; } } return s; };
  const s0 = auto({ c: st.c.map(a => a.slice()), l: st.l.slice(), f: st.f.slice(), p: null, g: 0 }); push(s0, h(s0)); seen.add(key(s0)); let n = 0;
  while (n++ < nodos) {
    while (lo < 800 && !B[lo]?.length) lo++; if (lo >= 800) return null; const s = B[lo].pop(); if (s.f[0] + s.f[1] + s.f[2] + s.f[3] === 52) { const o = []; for (let p = s.p; p; p = p.p) o.push(p.m); return o.reverse(); } if (n % 256 === 0 && performance.now() - t0 > ms) return null;
    const fr = s.l.filter(x => x == null).length, em = s.c.filter(a => !a.length).length, add = (c, l, f, m) => { const q = auto({ c, l, f, p: { m, p: s.p }, g: s.g + 1 }), k = key(q); if (seen.has(k)) return; seen.add(k); push(q, h(q) + q.g * .15); };
    for (let k = 0; k < 8; k++) { const a = s.c[k]; if (!a.length) continue; const top = a[a.length - 1], i0 = run(a); if (s.f[P(top)] === V(top)) { const c = s.c.slice(), f = s.f.slice(); c[k] = a.slice(0, -1); f[P(top)]++; add(c, s.l.slice(), f, [8 + k, a.length - 1, 4 + P(top)]); } if (fr) { const c = s.c.slice(), l = s.l.slice(), j = l.indexOf(null) >= 0 ? l.indexOf(null) : l.findIndex(x => x == null); c[k] = a.slice(0, -1); l[j] = top; add(c, l, s.f.slice(), [8 + k, a.length - 1, j]); } let ec = false; for (let j = 0; j < 8; j++) { if (j === k) continue; const b = s.c[j]; if (!b.length) { if (ec || !i0) continue; ec = true; for (const i of new Set([i0, a.length - 1])) if (a.length - i <= (fr + 1) * 2 ** (em - 1)) { const c = s.c.slice(); c[k] = a.slice(0, i); c[j] = a.slice(i); add(c, s.l.slice(), s.f.slice(), [8 + k, i, 8 + j]); } } else for (let i = i0; i < a.length; i++) if (ok(b[b.length - 1], a[i])) { if (a.length - i <= (fr + 1) * 2 ** em) { const c = s.c.slice(); c[k] = a.slice(0, i); c[j] = b.concat(a.slice(i)); add(c, s.l.slice(), s.f.slice(), [8 + k, i, 8 + j]); } break; } } }
    for (let k = 0; k < 4; k++) { const x = s.l[k]; if (x == null) continue; if (s.f[P(x)] === V(x)) { const l = s.l.slice(), f = s.f.slice(); l[k] = null; f[P(x)]++; add(s.c.slice(), l, f, [k, 0, 4 + P(x)]); } let ec = false; for (let j = 0; j < 8; j++) { const b = s.c[j]; if (!b.length ? ec : !ok(b[b.length - 1], x)) continue; if (!b.length) ec = true; const c = s.c.slice(), l = s.l.slice(); l[k] = null; c[j] = b.concat(x); add(c, l, s.f.slice(), [k, 0, 8 + j]); } }
  }
  return null;
}
