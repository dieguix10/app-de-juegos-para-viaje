import { stage, rr, txt, tablero, pieza, glow, cartel } from '../core/engine.js';
import { lerp, clamp } from '../core/util.js';
const COL = { 2: ['#FFFFFF', '#8A3B12'], 4: ['#FFE8B4', '#8A3B12'], 8: ['#FFC73D', '#7A3300'], 16: ['#FF9A33', '#fff'], 32: ['#FF6E4F', '#fff'], 64: ['#FF3D60', '#fff'], 128: ['#FF5CB4', '#fff'], 256: ['#B65CFF', '#fff'], 512: ['#6D6AFF', '#fff'], 1024: ['#2D97FF', '#fff'], 2048: ['#12C79A', '#fff'], 4096: ['#0E8F9C', '#fff'], 8192: ['#3A2A6E', '#fff'] };
export default api => {
  const N = api.opts.tam ? 5 : 4, P = 14, GAP = N === 5 ? 8 : 10, SZ = (360 - P * 2 - GAP * (N + 1)) / N; let g, T = [], id = 0, score = 0, hist = [], undo = 3, best = 0, over = false, reached = false, oy = 0;
  const put = (v, x, y) => T.push({ id: ++id, v, x, y, fx: x, fy: y, a: 0, born: 1, dead: 0 }), at = (x, y) => T.find(t => !t.dead && t.x === x && t.y === y);
  const spawn = () => { const e = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!at(x, y)) e.push([x, y]); if (e.length) put(Math.random() < .9 ? 2 : 4, ...e[Math.random() * e.length | 0]); };
  const snap = () => ({ s: score, t: T.filter(t => !t.dead).map(t => [t.v, t.x, t.y]) }), hud = () => api.hud({ Puntos: score, Récord: Math.max(score, api.best()), Mayor: best });
  const load = s => { score = s.s; T = []; s.t.forEach(t => put(...t)); best = Math.max(...T.map(t => t.v)); };
  function move(d) {
    if (over) return; const [dx, dy] = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[d], before = snap(); let mv = false, gain = 0; T = T.filter(t => !t.dead); for (const t of T) { t.fx = t.x; t.fy = t.y; t.a = 0; t.born = 0; t.m = false; t.pop = 0; }
    const ord = T.slice().sort((a, b) => dx ? (dx > 0 ? b.x - a.x : a.x - b.x) : (dy > 0 ? b.y - a.y : a.y - b.y)); for (const t of ord) { for (;;) { const x = t.x + dx, y = t.y + dy; if (x < 0 || y < 0 || x >= N || y >= N) break; const o = at(x, y); if (o) { if (o.v === t.v && !o.m) { t.x = x; t.y = y; t.dead = 1; o.v *= 2; o.m = true; o.pop = 1; gain += o.v; mv = true; } break; } t.x = x; t.y = y; mv = true; } }
    if (!mv) return; hist.push(before); if (hist.length > 20) hist.shift(); score += gain; spawn(); best = Math.max(...T.map(t => t.v)); if (gain) { api.sfx.note(clamp(Math.log2(best) - 2, 0, 12)); api.vib(8); for (const t of T) if (t.pop && t.v >= 128) S.burst(X(t.x) + SZ / 2, Y(t.y) + SZ / 2, COL[t.v]?.[0] || '#17151C', 12); } else api.sfx.card(); hud(); if (best >= 2048 && !reached) { reached = true; api.confetti(); api.sfx.win(); api.toast('¡2048! Puedes seguir jugando', 2600); }
    const full = T.filter(t => !t.dead); if (full.length === N * N && !full.some(t => [[1, 0], [0, 1]].some(([a, b]) => at(t.x + a, t.y + b)?.v === t.v))) { over = true; api.end({ score, tile: best, kv: [['ficha mayor', best]], delay: 1000 }); } else api.save({ ...snap(), u: undo, r: reached }); S.wake();
  }
  const X = x => P + GAP + x * (SZ + GAP), Y = y => oy + GAP + y * (SZ + GAP), ease = t => 1 - (1 - t) ** 3;
  const [ub] = api.tools([{ icon: 'undo', label: 'Deshacer (3)', on() { if (!hist.length || !undo || over) return; undo--; load(hist.pop()); ub.text(`Deshacer (${undo})`); hud(); S.wake(); } }, { icon: 'flag', label: 'Terminar', on() { over = true; api.end({ score, tile: best, kv: [['ficha mayor', best]], delay: 100 }); } }]);
  const S = stage(api, {
    lazy: true, minH: 480, swipe: move, swipeMin: 24, swipeNext: 0, resize(S) { oy = (S.H - (360 - P * 2)) / 2; }, update(dt) { for (const t of T) t.a = Math.min(1, t.a + dt * 8); },
    draw(c, S) {
      const w = 360 - P * 2; S.capa('mesa', N, c => { glow(c, 70, 40, 260, '#ffe08a', .55); tablero(c, P, oy, w, w, 20, '#FFB25A', '#A8400F', 6); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.fillStyle = '#7A2A08'; rr(c, X(x), Y(y), SZ, SZ, SZ * .2); c.fill(); c.fillStyle = '#C25A20'; rr(c, X(x), Y(y) + 2.5, SZ, SZ - 2.5, SZ * .2); c.fill(); } });
      for (const t of T.slice().sort((a, b) => b.dead - a.dead)) { const e = ease(t.a); if (t.dead && e >= 1) continue; const x = X(lerp(t.fx, t.x, e)), y = Y(lerp(t.fy, t.y, e)), s = t.born ? clamp((t.a - .4) / .6, 0, 1) : t.pop ? 1 + Math.sin(clamp((t.a - .4) / .6, 0, 1) * Math.PI) * .16 : 1; if (s <= 0) continue; const vv = t.pop && t.a < .5 ? t.v / 2 : t.v, [f, k] = COL[vv] || ['#1B1730', '#fff']; c.save(); c.translate(x + SZ / 2, y + SZ / 2); c.scale(s, s); if (vv >= 128) glow(c, 0, 0, SZ * .85, f, .55); c.fillStyle = '#4a150033'; rr(c, -SZ / 2 + 1, -SZ / 2 + 5, SZ, SZ, SZ * .2); c.fill(); pieza(c, -SZ / 2, -SZ / 2, SZ, SZ, SZ * .2, f, { p: SZ * .085, luz: vv < 8 ? .3 : .26, canto: vv < 4 ? '#D9B79A' : undefined }); const v = '' + vv, z = SZ * [0, .64, .58, .48, .39, .32][v.length]; if (k === '#fff') txt(c, v, 0, -SZ * .02 + 2, z, '#1a083040'); txt(c, v, 0, -SZ * .02, z, k); c.restore(); }
    },
  });
  void g; if (api.resume?.t) { load(api.resume); undo = api.resume.u; reached = api.resume.r; ub.text(`Deshacer (${undo})`); } else { spawn(); spawn(); best = Math.max(...T.map(t => t.v)); } hud(); S.bot = () => { S.n = (S.n || 0) + 1; if (S.n % 14 === 0) move('LDRD'[Math.random() * 4 | 0]); if (S.n % 97 === 0) move('U'); }; return S.start();
};
