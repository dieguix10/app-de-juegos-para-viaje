import { stage, rr, circ, txt, tablero, glow, sombra, vgrad } from '../core/engine.js';
import { clamp, lerp } from '../core/util.js';
import LV from '../data/atasco.js';

export default api => {
  const [min, s] = LV[api.level], V0 = s.match(/.{4}/g).map((q, i) => ({ h: q[0] === 'h', l: +q[1], p: +q[2], n: +q[3], i })), C = 54, OX = 18; let V = V0.map(v => ({ ...v, d: v.p })), oy = 0, moves = 0, drag = null, hist = [], done = false, out = 0; const rs = api.resume?.s; if (rs) { V.forEach((v, i) => { v.p = v.d = rs.v[i]; }); moves = rs.moves; hist = rs.hist; } const hud = () => { api.hud({ Nivel: api.level + 1, Pasos: moves, Mínimo: min }); api.save({ s: { v: V.map(v => v.p), moves, hist: hist.slice(-200) } }); }; hud();
  const occ = (x, y, me) => x < 0 || y < 0 || x > 5 || y > 5 || V.some(v => v !== me && (v.h ? y === v.l && x >= v.p && x < v.p + v.n : x === v.l && y >= v.p && y < v.p + v.n)), lim = v => { let a = v.p, b = v.p; while (!occ(v.h ? a - 1 : v.l, v.h ? v.l : a - 1, v)) a--; while (!occ(v.h ? b + v.n : v.l, v.h ? v.l : b + v.n, v)) b++; return [a, b]; };
  function win() { done = true; api.sfx.horn(); S.wake(2); api.end({ win: true, title: moves <= min ? '¡Perfecto!' : null, kv: [['movimientos', moves], ['mínimo', min]], delay: 1100 }); }
  api.tools([{ icon: 'undo', label: 'Deshacer', on() { if (done || !hist.length) return; const q = hist.pop(); V.forEach((v, i) => { v.p = q[i]; }); moves--; hud(); S.wake(); } }, { icon: 'restart', label: 'Reiniciar', on() { if (done) return; V.forEach((v, i) => { v.p = V0[i].p; }); hist = []; moves = 0; hud(); S.wake(); } }]);
  const S = stage(api, {
    lazy: true, minH: 440, resize(S) { oy = (S.H - C * 6) / 2; }, down(x, y) { if (done) return; const a = (x - OX) / C, b = (y - oy) / C, v = V.find(v => v.h ? b >= v.l && b < v.l + 1 && a >= v.p && a < v.p + v.n : a >= v.l && a < v.l + 1 && b >= v.p && b < v.p + v.n); if (v) { drag = { v, o: v.h ? a - v.p : b - v.p, L: lim(v) }; api.sfx.tick(); } }, move(x, y) { if (!drag) return; const { v, o, L } = drag; const q = (v.h ? (x - OX) / C : (y - oy) / C) - o; const mx = v.i === 0 && L[1] === 4 ? 5.500 : L[1]; v.d = clamp(q, L[0], mx); if (v.i === 0 && v.d > 4.500) { hist.push(V.map(v => v.p)); v.p = 4; moves++; hud(); drag = null; win(); } },
    up() { if (!drag) return; const { v } = drag, n = clamp(Math.round(v.d), ...drag.L); if (n !== v.p) { hist.push(V.map(v => v.p)); v.p = n; moves++; api.sfx.place(); api.vib(6); hud(); if (v.i === 0 && n === 4) win(); } drag = null; }, update(dt) { for (const v of V) if (drag?.v !== v && !(done && !v.i)) v.d = lerp(v.d, v.p, Math.min(1, dt * 18)); if (done) { out += dt; V[0].d += dt * (2 + out * 16); } },
    draw(c, S) {
      const w = C * 6; S.capa('mesa', 1, c => { glow(c, 60, 40, 280, '#ffffff', .4); c.fillStyle = '#2C3350'; c.fillRect(OX + w - 4, oy + 2 * C - 4, 60, C + 8); tablero(c, OX, oy, w, w, 18, '#F2F5FF', '#2C3350', 9); for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { c.fillStyle = '#39426A'; rr(c, OX + x * C + 2, oy + y * C + 2, C - 4, C - 4, 10); c.fill(); } c.fillStyle = '#2C3350'; c.fillRect(OX + w - 2, oy + 2 * C + 2, 60, C - 4); glow(c, OX + w + 18, oy + 2.5 * C, 60, '#ffd23d', .5); });
      c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#FFD23D'; c.lineWidth = 4.5; for (let k = 0; k < 2; k++) { const x = OX + w - 3 + k * 11; c.beginPath(); c.moveTo(x, oy + 2.5 * C - 8); c.lineTo(x + 7, oy + 2.5 * C); c.lineTo(x, oy + 2.5 * C + 8); c.stroke(); }
      const sp = api.sp; for (const v of V) { const Lg = v.n * C, cx = OX + (v.h ? v.d * C + Lg / 2 : (v.l + .5) * C), cy = oy + (v.h ? (v.l + .5) * C : v.d * C + Lg / 2), k = v.i === 0 ? 0 : (v.i - 1) % 10 + 1, big = v.n === 3; sombra(c, cx + 3, cy + 6, (v.h ? Lg : C) * 1.02, (v.h ? C : Lg) * 1.02, .55, '#0c1230'); v.h ? sp?.draw(c, (big ? 't' : 'c') + k, cx, cy, Lg * 1.02) : sp?.draw(c, (big ? 'w' : 'v') + k, cx, cy, C * (big ? 1.07 : 1.02)); }
    },
  });
  void circ; return S.start();
};
