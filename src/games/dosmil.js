import { stage, rr, txt } from '../core/engine.js';
import { lerp, clamp } from '../core/util.js';
const COL = { 2: ['#FFF3DC', '#7A5630'], 4: ['#FFE3B0', '#7A5630'], 8: ['#FFC27A', '#fff'], 16: ['#FFA04D', '#fff'], 32: ['#FF7F3F', '#fff'], 64: ['#F2592B', '#fff'], 128: ['#F2B705', '#fff'], 256: ['#17A66A', '#fff'], 512: ['#0FA7A0', '#fff'], 1024: ['#1467E0', '#fff'], 2048: ['#D9261C', '#fff'], 4096: ['#7B3FC4', '#fff'], 8192: ['#D6327A', '#fff'] };
export default api => {
  const N = api.opts.tam ? 5 : 4, P = 14, GAP = N === 5 ? 8 : 10, SZ = (360 - P * 2 - GAP * (N + 1)) / N; let g, T = [], id = 0, score = 0, hist = [], undo = 3, best = 0, over = false, reached = false, oy = 0; api.theme('#FFE2A8', '#5E4220');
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
      c.fillStyle = '#FFE2A8'; c.fillRect(-9, -9, 380, S.H + 20); const w = 360 - P * 2; c.fillStyle = '#C99655'; rr(c, P, oy + 5, w, w, 18); c.fill(); c.fillStyle = '#E3B676'; rr(c, P, oy, w, w, 18); c.fill(); c.fillStyle = '#D3A260'; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { rr(c, X(x), Y(y), SZ, SZ, 11); c.fill(); }
      for (const t of T.slice().sort((a, b) => b.dead - a.dead)) { const e = ease(t.a); if (t.dead && e >= 1) continue; const x = X(lerp(t.fx, t.x, e)), y = Y(lerp(t.fy, t.y, e)), s = t.born ? clamp((t.a - .4) / .6, 0, 1) : t.pop ? 1 + Math.sin(clamp((t.a - .4) / .6, 0, 1) * Math.PI) * .14 : 1; if (s <= 0) continue; const [f, k] = COL[t.pop && t.a < .5 ? t.v / 2 : t.v] || ['#17151C', '#fff']; c.save(); c.translate(x + SZ / 2, y + SZ / 2); c.scale(s, s); c.fillStyle = '#0002'; rr(c, -SZ / 2, -SZ / 2 + 4, SZ, SZ, 11); c.fill(); c.fillStyle = f; rr(c, -SZ / 2, -SZ / 2, SZ, SZ, 11); c.fill(); const v = '' + (t.pop && t.a < .5 ? t.v / 2 : t.v); txt(c, v, 0, 2, SZ * [0, .62, .58, .5, .4, .33][v.length], k); c.restore(); }
      if (score === 0) txt(c, 'Desliza para mover las fichas', 180, oy + w + 34, 22, '#7A5630');
    },
  });
  void g; if (api.resume?.t) { load(api.resume); undo = api.resume.u; reached = api.resume.r; ub.text(`Deshacer (${undo})`); } else { spawn(); spawn(); best = Math.max(...T.map(t => t.v)); } hud(); S.bot = () => { S.n = (S.n || 0) + 1; if (S.n % 14 === 0) move('LDRD'[Math.random() * 4 | 0]); if (S.n % 97 === 0) move('U'); }; return S.start();
};
