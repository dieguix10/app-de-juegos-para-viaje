import { cartel, stage, circ, rr, glow, sombra, vgrad, tablero, mez } from '../core/engine.js';
import { irnd, TAU, lerp, rnd } from '../core/util.js';
const N = 15, C = 24;
const FR = [['#FF2E3C', '#FFB0B8'], ['#7A3DF0', '#C9A8FF'], ['#FF8A12', '#FFD29A'], ['#FF3560', '#FFB6C6']];
export default api => {
  const base = [.2, .145, .105][api.opts.dif], wall = !api.opts.muro; let rows = 22, oy = 0, sn, prev, dir, q, food, gold, score, acc, dead, grow, pulse = 0, eat = [], started;
  api.theme('#FFC93C', '#3A2300', '#F6A51A');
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
  function die() { dead = true; S.shake(9); api.sfx.hit(); api.vib(40); const k = ['#22C36F', '#0F8A4F', '#9BF0BF']; sn.forEach((s, i) => i % 2 || S.burst(s[0] * C + C / 2, oy + s[1] * C + C / 2, k, 5)); api.end({ score, kv: [['de largo', sn.length]] }); }
  const S = stage(api, {
    resize(S) { rows = Math.floor((S.H - 16) / C); oy = (S.H - rows * C) / 2; }, swipe: turn, swipeMin: 14,
    update(dt) { pulse += dt; if (dead || !started) return; if (gold && (gold.t -= dt) <= 0) gold = null; const st = Math.max(base * .55, base - score * .0011); acc += dt; if (acc >= st) { acc -= st; step(); } S.f = Math.min(acc / st, 1); },
    draw(c, S) {
      S.capa('campo', rows + '|' + wall, c => {
        c.save(); rr(c, wall ? 1 : -9, oy, wall ? 358 : 378, rows * C, wall ? 20 : 0); c.shadowColor = '#8a4b0066'; c.shadowBlur = 22 * S.k; c.shadowOffsetY = 8 * S.k; c.fillStyle = '#FFE9A8'; c.fill(); c.restore(); c.save(); rr(c, wall ? 1 : -9, oy, wall ? 358 : 378, rows * C, wall ? 20 : 0); c.clip(); c.fillStyle = vgrad(c, oy, oy + rows * C, '#FFF1C2', '#FFE39A'); c.fillRect(-9, oy, 380, rows * C);
        for (let y = 0; y < rows; y++) for (let x = y % 2; x < N; x += 2) { c.fillStyle = '#F9C95255'; rr(c, x * C + 1, oy + y * C + 1, C - 2, C - 2, 7); c.fill(); }
        glow(c, 60, oy + 40, 260, '#ffffff', .55); if (wall) { c.lineWidth = 9; c.strokeStyle = '#C97A12'; rr(c, 1, oy + 1.5, 358, rows * C, 20); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#F0A32B'; rr(c, 1, oy, 358, rows * C - 1, 20); c.stroke(); c.lineWidth = 1.5; c.strokeStyle = '#FFE0A0'; rr(c, 0, oy - 1.5, 360, rows * C, 21); c.stroke(); } c.restore();
      });
      const sp = api.sp, fruit = (p, n, s) => { const x = p[0] * C + C / 2, b = Math.sin(pulse * 4), y = oy + p[1] * C + C / 2; sombra(c, x + 2, y + 12, 13 * s, 6, .5, '#7a3e00'); sp?.draw(c, n, x, y - 3 + b * 1.4, 33 * s, { rot: b * .06 }); };
      if (gold && (gold.t > 2 || Math.sin(pulse * 18) > 0)) { glow(c, gold[0] * C + 12, oy + gold[1] * C + 12, 34, '#ffffff', .8 + Math.sin(pulse * 6) * .2); fruit(gold, 'oro', 1.18 + Math.sin(pulse * 6) * .07); } fruit(food, 'f' + food.k, 1);
      const f = dead ? 1 : S.f || 0, P = sn.map((s, i) => { const a = prev[i] || s; return Math.abs(a[0] - s[0]) + Math.abs(a[1] - s[1]) > 1 ? s : (i === 0 || i === sn.length - 1) ? [lerp(a[0], s[0], f), lerp(a[1], s[1], f)] : s; });
      if (P.length > 1) { const last = sn.length - 1; P[last] = Math.abs(prev[last][0] - sn[last][0]) + Math.abs(prev[last][1] - sn[last][1]) > 1 ? sn[last] : [lerp(prev[last][0], sn[last][0], f), lerp(prev[last][1], sn[last][1], f)]; }
      const pts = P.map(p => [p[0] * C + C / 2, oy + p[1] * C + C / 2]); c.lineCap = c.lineJoin = 'round'; const n = pts.length, salta = i => Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) > C * 1.6;
      // cuerpo: del último tramo hacia la cabeza, cada tramo un poco más ancho al principio
      const cola = []; if (n > 1) { let L = 0; const tot = Math.min(4, n - 1) * C; for (let i = n - 1; i > 0 && L < tot; i--) { if (salta(i)) { L += C; continue; } for (let k = 0; k < 1 && L < tot; k += .14) { cola.push([lerp(pts[i][0], pts[i - 1][0], k), lerp(pts[i][1], pts[i - 1][1], k), .3 + .7 * Math.min(1, L / tot) ** .7]); L += C * .14; } } }
      const Z = Math.max(1, n - 4), path = (w, col, dx, dy) => { c.fillStyle = c.strokeStyle = col; if (col.length < 8) for (const [x, y, k] of cola) { circ(c, x + dx * k, y + dy * k, w * k / 2); c.fill(); } c.lineWidth = w; c.beginPath(); for (let i = 0; i < Z; i++) !i || salta(i) ? c.moveTo(pts[i][0] + dx, pts[i][1] + dy) : c.lineTo(pts[i][0] + dx, pts[i][1] + dy); if (Z > 1) c.stroke(); };
      if (!dead || S.parts.length) {
        for (let i = 0; i < n; i++) sombra(c, pts[i][0] + 3, pts[i][1] + 8, 17, 13, .3, '#7a3e00'); path(21, '#0B7440', 0, 1.5); path(19, '#1DBB6A', 0, 0); for (let i = 1; i < n - 1; i++) if (i % 2) { c.fillStyle = '#13A05A'; circ(c, pts[i][0], pts[i][1], 6.200 * Math.min(1, .5 + (n - i) / 8)); c.fill(); } for (const e of eat) if (pts[e]) { c.fillStyle = '#1DBB6A'; circ(c, pts[e][0], pts[e][1], 13); c.fill(); c.fillStyle = '#5FE79B'; circ(c, pts[e][0] - 2, pts[e][1] - 3, 7); c.fill(); }
        path(8.5, '#45D585', -1.2, -3); path(3, '#C9FFE0', -2, -5);
        const [hx, hy] = pts[0], d = q[0] && f > .7 ? q[0] : dir, a = Math.atan2(d[1], d[0]); if (Math.sin(pulse * 5) > .55 && !dead) { c.save(); c.translate(hx, hy); c.rotate(a); c.strokeStyle = '#FF2E54'; c.lineWidth = 2.600; c.beginPath(); c.moveTo(13, 0); c.lineTo(21, 0); c.lineTo(25, -3.5); c.moveTo(21, 0); c.lineTo(25, 3.5); c.stroke(); c.restore(); }
        c.save(); c.translate(hx, hy); c.rotate(a); c.fillStyle = '#0B7440'; rr(c, -12, -12.5, 29, 27, 13); c.fill(); c.fillStyle = '#22C772'; rr(c, -11, -13, 27, 25, 12); c.fill(); c.restore(); glow(c, hx - 2, hy - 6, 13, '#d8ffe8', .75);
        c.save(); c.translate(hx, hy); c.rotate(a); for (const s of [-1, 1]) { c.fillStyle = '#0B744066'; circ(c, 4.500, s * 7 + .8, 6.300); c.fill(); c.fillStyle = '#fff'; circ(c, 4.500, s * 7, 5.800); c.fill(); c.fillStyle = '#1B1730'; if (dead) { c.lineWidth = 2; c.strokeStyle = '#1B1730'; c.beginPath(); c.moveTo(2, s * 7 - 2.5); c.lineTo(7, s * 7 + 2.5); c.moveTo(7, s * 7 - 2.5); c.lineTo(2, s * 7 + 2.5); c.stroke(); } else if (pulse % 3.4 < .12) { rr(c, 3.5, s * 7 - 5, 2, 10, 1); c.fill(); } else { circ(c, 6.200, s * 7, 3.200); c.fill(); c.fillStyle = '#fff'; circ(c, 7.200, s * 7 - 1, 1.100); c.fill(); } } c.restore();
      }
      if (!started) cartel(c, 'Desliza para empezar', 180, S.H * .3);
    },
  });
  reset(); void rnd; return S.start();
};
