import { stage, circ, rr, glow, sombra, vgrad, mez } from '../core/engine.js';
import { lerp, TAU } from '../core/util.js';
import LV from '../data/almacen.js';

export default api => {
  const [min, m] = LV[api.level], M = m.split('|'), h = M.length, w = M[0].length; const rs = api.resume?.s; let W, G, B, p, face = 'D', hist = [], moves = 0, push = 0, C, ox, oy, t = 1, walk = 0, done = false, wind = 0; const at = (x, y) => M[y]?.[x] ?? '#'; const hud = () => { api.hud({ Nivel: api.level + 1, Pasos: moves, Empujes: push }); api.save({ s: { p: [p.x, p.y], face, b: B.map(b => [b.x, b.y, b.k]), moves, push, hist: hist.slice(-200) } }); };
  const goal = (x, y) => G.some(g => g[0] === x && g[1] === y), box = (x, y) => B.find(b => b.x === x && b.y === y);
  function load() { W = []; G = []; B = []; M.forEach((r, y) => [...r].forEach((k, x) => { if (k === '#') W.push([x, y]); if ('.*+'.includes(k)) G.push([x, y]); if ('$*'.includes(k)) B.push({ x, y, fx: x, fy: y, k: B.length % 4, on: k === '*' }); if ('@+'.includes(k)) p = { x, y, fx: x, fy: y }; })); hist = []; moves = push = 0; done = false; t = 1; hud(); } load(); if (rs) { [p.x, p.y] = [p.fx, p.fy] = rs.p; B = rs.b.map(([x, y, k]) => ({ x, y, fx: x, fy: y, k, on: goal(x, y) })); ({ face, moves, push, hist } = rs); hud(); }
  
  function go(d) {
    if (done) return false; const [dx, dy] = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[d]; face = d; const X = p.x + dx, Y = p.y + dy; if (at(X, Y) === '#') return false; const b = box(X, Y); if (b && (at(X + dx, Y + dy) === '#' || box(X + dx, Y + dy))) { api.sfx.tick(); wind = .15; return false; }
    hist.push({ p: [p.x, p.y], f: d, u: push, b: B.map(b => [b.x, b.y]) }); for (const q of [p, ...B]) { q.fx = q.x; q.fy = q.y; } t = 0; walk++; p.x = X; p.y = Y; moves++; if (b) { b.x += dx; b.y += dy; push++; const o = b.on; b.on = goal(b.x, b.y); if (b.on && !o) { api.sfx.ok(); api.vib(15); S.burst(ox + (b.x + .5) * C, oy + (b.y + .5) * C, ['#2BE08A', '#fff'], 14); } else api.sfx.place(); } else api.sfx.tick(); hud(); if (B.every(b => b.on)) { done = true; api.end({ win: true, kv: [['pasos', moves], ['empujes', push], ['mínimo de empujes', min]] }); } S.wake(); return true;
  }
  api.tools([{ icon: 'undo', label: 'Deshacer', on() { if (done || !hist.length) return; const s = hist.pop(); for (const q of [p, ...B]) { q.fx = q.x; q.fy = q.y; } [p.x, p.y] = s.p; B.forEach((b, i) => { [b.x, b.y] = s.b[i]; b.on = goal(b.x, b.y); }); moves = Math.max(0, moves - 1); push = s.u; t = 0; hud(); S.wake(); } }, { icon: 'restart', label: 'Reiniciar', on() { load(); S.wake(); } }]);
  const S = stage(api, {
    lazy: true, minH: 440, swipe: go, swipeMin: 26, swipeNext: 62, resize(S) { C = Math.min(350 / w, (S.H - 30) / h, 62); ox = (360 - C * w) / 2; oy = (S.H - C * h) / 2; }, update(dt) { t = Math.min(1, t + dt * 9); wind = Math.max(0, wind - dt); },
    draw(c, S) {
      const X = x => ox + x * C, Y = y => oy + y * C, sp = api.sp; const near = (x, y) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (at(x + a, y + b) !== '#') return true; return false; };
      S.capa('nave', api.level, c => { glow(c, 60, 40, 280, '#ffffff', .35); const Q = W.filter(([x, y]) => near(x, y)); for (const [x, y] of Q) sombra(c, X(x) + C / 2 + 3, Y(y) + C * .75, C * 1.5, C * 1.3, .3, '#3a1400'); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) !== '#') { c.fillStyle = (x + y) % 2 ? '#FFE3BC' : '#FFEED4'; c.fillRect(X(x) - .3, Y(y) - .3, C + .6, C + .6); } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) !== '#') { if (at(x, y - 1) === '#') { c.fillStyle = vgrad(c, Y(y), Y(y) + C * .4, '#7a340055', '#7a340000'); c.fillRect(X(x), Y(y), C, C * .4); } if (at(x - 1, y) === '#') { const q = c.createLinearGradient(X(x), 0, X(x) + C * .22, 0); q.addColorStop(0, '#7a340040'); q.addColorStop(1, '#7a340000'); c.fillStyle = q; c.fillRect(X(x), Y(y), C * .22, C); } }
        for (const [x, y] of G) { c.fillStyle = '#F0B36A'; rr(c, X(x) + C * .12, Y(y) + C * .12, C * .76, C * .76, C * .2); c.fill(); c.fillStyle = '#FFD08A'; rr(c, X(x) + C * .12, Y(y) + C * .16, C * .76, C * .72, C * .2); c.fill(); c.fillStyle = '#FF7A2E'; circ(c, X(x) + C / 2, Y(y) + C / 2, C * .17); c.fill(); c.fillStyle = '#FFD08A'; circ(c, X(x) + C / 2, Y(y) + C / 2, C * .08); c.fill(); }
        for (const [x, y] of Q) sp?.draw(c, 'muro', X(x) + C / 2, Y(y) + C / 2, C * 1.0); });
      const e = t * t * (3 - 2 * t), items = [...B.map(b => ({ y: lerp(b.fy, b.y, e), x: lerp(b.fx, b.x, e), b })), { y: lerp(p.fy, p.y, e) + .01, x: lerp(p.fx, p.x, e) }].sort((a, b) => a.y - b.y);
      for (const q of items) { const x = X(q.x) + C / 2, y = Y(q.y) + C / 2; if (q.b) { sombra(c, x + 2, y + C * .3, C * .98, C * .6, .5, '#5a2400'); if (q.b.on) glow(c, x, y, C * .8, '#4dffa0', .55); sp?.draw(c, q.b.on ? 'cajaok' : 'caja', x, y - C * .04, C * 1.24); } else { const s = t < 1 ? Math.abs(Math.sin(t * Math.PI)) : 0; sombra(c, x + 1, y + C * .36, C * .7, C * .3, .5, '#5a2400'); sp?.draw(c, 'm' + face, x, y - C * (.12 + s * .06), C * 1.3, { rot: t < 1 ? Math.sin(t * Math.PI) * (walk % 2 ? .07 : -.07) : 0 }); } }
    },
  });
  return S.start();
};
