import { stage, circ, rr } from '../core/engine.js';
import { irnd, TAU, lerp, rnd } from '../core/util.js';
const N = 15, C = 24;
const FR = [['#E8392B', '#FF9C8C'], ['#7B3FC4', '#C79BFF'], ['#FF7A2F', '#FFC08F'], ['#F76FA8', '#FFD0E4']];
export default api => {
  const base = [.2, .145, .105][api.opts.dif], wall = !api.opts.muro; let rows = 22, oy = 0, sn, prev, dir, q, food, gold, score, acc, dead, grow, pulse = 0, eat = [], started;
  api.theme('#8CC63F', '#12361B');
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const free = () => { let p; do p = [irnd(0, N - 1), irnd(0, rows - 1)]; while (sn.some(s => same(s, p)) || (food && same(food, p)) || (gold && same(gold, p))); return p; };
  function reset() { const y = rows >> 1; sn = [[5, y], [4, y], [3, y], [2, y]]; prev = sn.map(s => s.slice()); dir = [1, 0]; q = []; food = null; gold = null; food = [10, y]; food.k = 0; score = 0; acc = 0; dead = false; grow = 0; started = false; api.hud({ Puntos: 0, Récord: api.best() }); }
  function turn(d) { if (dead) return; started = true; const v = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[d], l = q.at(-1) || dir; if ((l[0] === -v[0] && l[1] === -v[1]) || same(l, v) || q.length > 2) return; q.push(v); api.sfx.tick(); }
  function step() {
    if (q.length) dir = q.shift(); let h = [sn[0][0] + dir[0], sn[0][1] + dir[1]];
    if (wall ? h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= rows : false) return die(); h = [(h[0] + N) % N, (h[1] + rows) % rows];
    if (sn.slice(0, grow ? undefined : -1).some(s => same(s, h))) return die();
    prev = sn.map(s => s.slice()); sn.unshift(h); if (grow) { grow--; prev.push(prev.at(-1)); } else sn.pop();
    const X = h[0] * C + C / 2, Y = oy + h[1] * C + C / 2;
    if (same(h, food)) { score++; grow++; S.burst(X, Y, FR[food.k], 12); api.sfx.pop(score % 12); api.vib(); food = free(); food.k = irnd(0, 3); if (score % 6 === 0 && !gold) { gold = free(); gold.t = 7; } eat.push(0); }
    else if (gold && same(h, gold)) { score += 5; grow += 2; S.burst(X, Y, ['#FFC629', '#fff'], 24); S.say(X, Y - 14, '+5', '#7A4E00', 26); api.sfx.coin(); gold = null; eat.push(0); }
    api.hud({ Puntos: score, Récord: Math.max(score, api.best()) }); eat = eat.map(e => e + 1).filter(e => e < sn.length);
  }
  function die() { dead = true; S.shake(9); api.sfx.hit(); api.vib(40); const k = ['#17A66A', '#0B5B3A', '#7EE0A8']; sn.forEach((s, i) => i % 2 || S.burst(s[0] * C + C / 2, oy + s[1] * C + C / 2, k, 5)); api.end({ score, kv: [['de largo', sn.length]] }); }
  const S = stage(api, {
    resize(S) { rows = Math.floor((S.H - 4) / C); oy = (S.H - rows * C) / 2; }, swipe: turn, swipeMin: 14,
    update(dt) { pulse += dt; if (dead || !started) return; if (gold && (gold.t -= dt) <= 0) gold = null; const st = Math.max(base * .55, base - score * .0011); acc += dt; if (acc >= st) { acc -= st; step(); } S.f = Math.min(acc / st, 1); },
    draw(c, S) {
      c.fillStyle = '#8CC63F'; c.fillRect(-9, -9, 380, S.H + 20); c.fillStyle = '#A9D95A'; c.fillRect(0, oy, 360, rows * C); c.fillStyle = '#B7E36B'; for (let y = 0; y < rows; y++) for (let x = y % 2; x < N; x += 2) c.fillRect(x * C, oy + y * C, C, C);
      if (wall) { c.strokeStyle = '#4C7F1F'; c.lineWidth = 4; c.strokeRect(1, oy, 358, rows * C); }
      const fruit = (p, col, hi, s) => { const x = p[0] * C + C / 2, y = oy + p[1] * C + C / 2 + Math.sin(pulse * 4) * 1.2; c.fillStyle = '#0002'; c.beginPath(); c.ellipse(x, y + 10, 7 * s, 2.500, 0, 0, TAU); c.fill(); c.fillStyle = col; circ(c, x, y, 9 * s); c.fill(); c.fillStyle = hi; circ(c, x - 3 * s, y - 3 * s, 2.600 * s); c.fill(); c.strokeStyle = '#5B3412'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 7 * s); c.quadraticCurveTo(x + 1, y - 11 * s, x + 4, y - 12 * s); c.stroke(); };
      fruit(food, FR[food.k][0], FR[food.k][1], 1); if (gold && (gold.t > 2 || Math.sin(pulse * 18) > 0)) fruit(gold, '#FFC629', '#fff', 1.15 + Math.sin(pulse * 6) * .08);
      const f = dead ? 1 : S.f || 0, P = sn.map((s, i) => { const a = prev[i] || s; return Math.abs(a[0] - s[0]) + Math.abs(a[1] - s[1]) > 1 ? s : (i === 0 || i === sn.length - 1) ? [lerp(a[0], s[0], f), lerp(a[1], s[1], f)] : s; });
      if (P.length > 1) { const last = sn.length - 1; P[last] = Math.abs(prev[last][0] - sn[last][0]) + Math.abs(prev[last][1] - sn[last][1]) > 1 ? sn[last] : [lerp(prev[last][0], sn[last][0], f), lerp(prev[last][1], sn[last][1], f)]; }
      const pts = P.map(p => [p[0] * C + C / 2, oy + p[1] * C + C / 2]); c.lineCap = c.lineJoin = 'round';
      const path = (w, col, dy) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => { const b = pts[i - 1]; if (!i || Math.hypot(p[0] - b[0], p[1] - b[1]) > C * 1.6) c.moveTo(p[0], p[1] + dy); else c.lineTo(p[0], p[1] + dy); }); c.stroke(); };
      if (!dead || S.parts.length) { path(19, '#0B5B3A55', 4); path(19, '#0B5B3A', 1); path(16, '#17A66A', 0); c.fillStyle = '#5FD69A'; pts.forEach((p, i) => { if (i % 2 && i < pts.length - 1) { circ(c, p[0], p[1], 3); c.fill(); } }); c.fillStyle = '#17A66A'; for (const e of eat) if (pts[e]) { circ(c, pts[e][0], pts[e][1], 11); c.fill(); }
        const [hx, hy] = pts[0], d = q[0] && f > .7 ? q[0] : dir, a = Math.atan2(d[1], d[0]); c.save(); c.translate(hx, hy); c.rotate(a); c.fillStyle = '#17A66A'; rr(c, -9, -11, 23, 22, 10); c.fill(); if (Math.sin(pulse * 5) > .55 && !dead) { c.strokeStyle = '#E8392B'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 0); c.lineTo(20, 0); c.lineTo(23, -3); c.moveTo(20, 0); c.lineTo(23, 3); c.stroke(); } for (const s of [-1, 1]) { c.fillStyle = '#fff'; circ(c, 5, s * 6, 4); c.fill(); c.fillStyle = '#12161C'; if (dead) { c.lineWidth = 1.5; c.strokeStyle = '#12161C'; c.beginPath(); c.moveTo(3, s * 6 - 2); c.lineTo(7, s * 6 + 2); c.moveTo(7, s * 6 - 2); c.lineTo(3, s * 6 + 2); c.stroke(); } else { circ(c, 6.500, s * 6, 2); c.fill(); } } c.restore(); }
      if (!started) { c.fillStyle = '#12361Bcc'; rr(c, 70, S.H * .3, 220, 44, 22); c.fill(); c.fillStyle = '#fff'; c.font = '600 17px Barlow'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Desliza para empezar', 180, S.H * .3 + 22); }
    },
  });
  reset(); void rnd; return S.start();
};
