import { tapete, shuffle, range } from '../core/tapete.js';
import { klondike } from '../core/soluciona.js';
import { rng, pick } from '../core/util.js';
import SE from '../data/solitario.js';
const W = 47, H = 68, X = i => 4 + i * 50.8, rj = s => s % 2;
export default api => {
  const n = api.opts.dif ? 3 : 1, card = i => [i / 13 | 0, i % 13 + 1], piles = [{ x: X(6), y: 6, k: 'stock' }, { x: X(4) - 0, y: 6, k: 'waste', off: 1 }, ...range(4).map(i => ({ x: X(i), y: 6, k: 'base', s: i })), ...range(7).map(i => ({ x: X(i), y: 90, k: 'col' }))];
  return tapete(api, {
    n: 52, w: W, h: H, card, piles, re: true, layout(h, p) { p[1].x = X(4) + 4; },
    deal(G) { const vis = api.st.vis ||= [], sd = pick(SE[n].filter(q => !vis.includes(q))); vis.push(sd); if (vis.length > 150) vis.shift(); const d = shuffle(range(52), rng(sd)); G.up = Array(52).fill(0); for (let i = 0; i < 7; i++) for (let j = i; j < 7; j++) { const c = d.pop(); G.P[6 + j].push(c); if (i === j) G.up[c] = 1; } G.P[0] = d; },
    pick(G, p, i) { if (p === 0) return false; if (p < 6) return i === G.P[p].length - 1; return !!G.up[G.P[p][i]]; },
    drop(G, ids, f, t) { if (t < 2) return false; const [s, r] = card(ids[0]), top = G.P[t].at(-1); if (t < 6) return ids.length === 1 && t - 2 === s && (top == null ? r === 1 : card(top)[1] === r - 1); if (top == null) return r === 13; const [S, R] = card(top); return G.up[top] && rj(S) !== rj(s) && R === r + 1; },
    score(G, f, i, t, tap) { const c = G.P[f][i], [, r] = card(c); if (t < 6) return f >= 6 || f === 1 ? (tap ? 60 : r < 3 ? 95 : 55) : -99; if (f > 1 && f < 6) return tap ? 5 : -1; const turns = f >= 6 && i > 0 && !G.up[G.P[f][i - 1]]; if (f >= 6 && i === 0 && r === 13) return -1; if (f === 1) return r === 13 ? 70 : 50; return turns ? 80 - i : i === 0 ? 45 : tap ? 10 : -1; },
    tap(G, p, i, go) { if (p !== 0) return false; if (!G.P[0].length && !G.P[1].length) return true; G.push(); if (G.P[0].length) { for (let k = 0; k < n && G.P[0].length; k++) { const c = G.P[0].at(-1); G.moveTo(0, G.P[0].length - 1, 1, k); G.up[c] = 1; } } else { G.P[0] = G.P[1].reverse(); G.P[1] = []; G.P[0].forEach(c => { G.up[c] = 0; }); api.sfx.whoosh(); } go(); return true; },
    solve(G) { const t = range(7).map(k => G.P[6 + k]), l = klondike({ t, nd: t.map(a => a.filter(c => !G.up[c]).length), s: G.P[0], w: G.P[1], f: range(4).map(i => G.P[2 + i].length) }, n, { ms: 500 }); const sim = t.map(a => a.length); let w = G.P[1].length, s = G.P[0].length; return l && l.map(m => { if (m[0] === 's') { if (s) { const q = Math.min(n, s); s -= q; w += q; } else { s = w; w = 0; } return ['s']; } if (m[0] === 'w') { w--; sim[m[1]]++; return [1, w, 6 + m[1]]; } if (m[0] === 't') { const q = sim[m[1]] - m[2]; sim[m[1]] -= q; sim[m[3]] += q; return [6 + m[1], m[2], 6 + m[3]]; } if (m[1] < 0) { w--; return [1, w, 2 + m[2]]; } return [6 + m[1], --sim[m[1]], 2 + m[2]]; }); },
    stockHint: G => G.P[0].length + G.P[1].length > 0, after(G) { for (let k = 6; k < 13; k++) { const c = G.P[k].at(-1); if (c != null) G.up[c] = 1; } }, won: G => range(4).every(i => G.P[2 + i].length === 13),
    autoReady: G => !G.P[0].length && G.P[1].length < 2 && range(7).every(k => G.P[6 + k].every(c => G.up[c])), autoStep(G) { for (const f of [1, 6, 7, 8, 9, 10, 11, 12]) { const c = G.P[f].at(-1); if (c == null) continue; const [s, r] = card(c); if (G.P[2 + s].length === r - 1) return [f, G.P[f].length - 1, 2 + s]; } return null; },
  });
};
