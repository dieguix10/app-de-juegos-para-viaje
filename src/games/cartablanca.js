import { tapete, shuffle, range } from '../core/tapete.js';
import { freecell } from '../core/soluciona.js';
const W = 41.5, H = 60, X = i => 3.5 + i * 44.6, rj = s => s % 2;
export default api => {
  const card = i => [i / 13 | 0, i % 13 + 1], piles = [...range(4).map(i => ({ x: X(i) - 1, y: 6, k: 'free' })), ...range(4).map(i => ({ x: X(i + 4) + 1, y: 6, k: 'base', s: i })), ...range(8).map(i => ({ x: X(i), y: 82, k: 'col' }))], ok = (a, b) => { const [s, r] = card(a), [S, R] = card(b); return rj(s) !== rj(S) && r === R + 1; };
  const S = tapete(api, {
    n: 52, w: W, h: H, card, piles, fan: .42, deal(G) { let d, k = 0; do d = shuffle(range(52)); while (k++ < 8 && !freecell({ c: range(8).map(q => d.filter((_, i) => i % 8 === q)), l: [null, null, null, null], f: [0, 0, 0, 0] }, { ms: 120 })); G.up = Array(52).fill(1); d.forEach((c, i) => G.P[8 + i % 8].push(c)); },
    pick(G, p, i) { const L = G.P[p]; if (p < 8) return i === L.length - 1 && p < 4; for (let k = i; k < L.length - 1; k++) if (!ok(L[k], L[k + 1])) return false; return true; },
    drop(G, ids, f, t) { const [s, r] = card(ids[0]), top = G.P[t].at(-1); if (t < 4) return ids.length === 1 && top == null; if (t < 8) return ids.length === 1 && t - 4 === s && (top == null ? r === 1 : card(top)[1] === r - 1); const fr = range(4).filter(i => !G.P[i].length).length, em = range(8).filter(i => !G.P[8 + i].length && 8 + i !== t).length; if (ids.length > (fr + 1) * 2 ** em) return false; return top == null || ok(top, ids[0]); },
    score(G, f, i, t, tap) { const [, r] = card(G.P[f][i]); if (t >= 4 && t < 8) return 90 - r; if (t < 4) return f < 4 ? -99 : tap ? 1 : 3; if (!G.P[t].length) return i === 0 && f >= 8 ? -99 : f < 4 ? (tap ? 8 : 6) : tap ? 5 : 8; return f < 4 ? 60 : i === 0 ? 70 : i > 0 && ok(G.P[f][i - 1], G.P[f][i]) ? (tap ? 10 : -1) : 40 + G.P[t].length; },
    solve: G => freecell({ c: range(8).map(k => G.P[8 + k]), l: range(4).map(k => G.P[k][0] ?? null), f: range(4).map(k => G.P[4 + k].length) }),
    after() {}, won: G => range(4).every(i => G.P[4 + i].length === 13), autoReady: G => range(8).every(k => G.P[8 + k].every((c, i, a) => !i || card(a[i - 1])[1] >= card(c)[1])), autoStep(G) { for (const f of [0, 1, 2, 3, 8, 9, 10, 11, 12, 13, 14, 15]) { const c = G.P[f].at(-1); if (c == null) continue; const [s, r] = card(c); if (G.P[4 + s].length === r - 1) return [f, G.P[f].length - 1, 4 + s]; } return null; },
  }); return S;
};
