import { stage, txt, vgrad, circ } from '../core/engine.js';
import { clamp, TAU, mix } from '../core/util.js';
const COL = [['#0FA7A0', '#FFE9C7'], ['#E8392B', '#FFE9C7'], ['#FFC629', '#fff'], ['#FFE9C7', '#D9786A'], ['#1467E0', '#CDE8FF'], ['#F76FA8', '#fff']], BH = 30;
const SKY = [['#FFD9B8', '#FF9E8A'], ['#BFE6FF', '#FFD9C0'], ['#5EB2F2', '#BFE6FF'], ['#2B5FC0', '#7FBDF2'], ['#141C55', '#3B4FA8'], ['#080A26', '#1B1F55']];
export default api => {
  let bl, mov, cam, camT, score, dead, perf, debris, t = 0, dir; api.theme('#FF9E8A', '#4A1410');
  function reset() { bl = [{ x: 105, w: 150, c: 0 }]; cam = camT = 0; score = 0; dead = false; perf = 0; debris = []; dir = 1; next(); api.hud({ Pisos: 0, Récord: api.best() }); }
  function next() { const w = bl.at(-1).w; dir *= -1; mov = { x: dir > 0 ? -w : 360, w, c: bl.length % COL.length, v: dir * (150 + Math.min(score, 70) * 3.2) }; }
  const Y = i => S.H - 90 - (i + 1) * BH + cam;
  function drop() {
    if (dead) return; const p = bl.at(-1), m = mov, d = m.x - p.x, i = bl.length;
    if (Math.abs(d) < 5) { m.x = p.x; perf++; if (perf % 8 === 0) { m.w = Math.min(150, m.w + 16); m.x -= 8; S.say(180, Y(i) - 26, '¡Crece!', '#fff', 30); } else S.say(m.x + m.w / 2, Y(i) - 14, perf > 1 ? '×' + perf : 'Perfecto', '#fff', 24); api.sfx.note(Math.min(perf, 12)); api.vib(15); S.ring = { y: i, l: .4, x: m.x, w: m.w }; }
    else { const L = Math.max(m.x, p.x), R = Math.min(m.x + m.w, p.x + p.w); if (R - L <= 0) { debris.push({ ...m, i, y: 0, vy: 0, a: 0, va: d > 0 ? 2 : -2, vx: m.v * .2 }); mov = null; dead = true; api.sfx.lose(); api.vib(40); camT = 0; S.t2 = 0; api.end({ score, delay: 1700 }); return; }
      debris.push(d > 0 ? { x: R, w: m.x + m.w - R, c: m.c, i, y: 0, vy: 0, a: 0, va: 2.5, vx: 40 } : { x: m.x, w: L - m.x, c: m.c, i, y: 0, vy: 0, a: 0, va: -2.5, vx: -40 }); m.x = L; m.w = R - L; perf = 0; api.sfx.place(); S.shake(2.500); }
    bl.push({ x: m.x, w: m.w, c: m.c }); score++; camT = Math.max(0, bl.length * BH - S.H * .42); next(); api.hud({ Pisos: score, Récord: Math.max(score, api.best()) }); api.theme(mixSky(0), score > 38 ? '#fff' : '#4A1410');
  }
  const mixSky = k => { const q = clamp(score / 14, 0, SKY.length - 1.001), i = Math.floor(q); const m = mix(SKY[i][1 - k], SKY[i + 1][1 - k], q - i); return m; };
  const block = (c, x, y, w, i, col) => { const [f, win] = COL[col]; c.fillStyle = f; c.fillRect(x, y, w, BH); c.fillStyle = '#0002'; c.fillRect(x + w - Math.min(16, w * .2), y, Math.min(16, w * .2), BH); c.fillRect(x, y + BH - 3, w, 3); c.fillStyle = '#fff5'; c.fillRect(x, y, w, 3); c.fillStyle = win; const n = Math.floor((w - 8) / 18), o = (w - n * 18 + 7) / 2; for (let k = 0; k < n; k++) { c.fillRect(x + o + k * 18, y + 9, 11, 13); if ((i * 3 + k * 5) % 7 === 0) { c.fillStyle = '#5B3A22'; c.fillRect(x + o + k * 18, y + 18, 11, 4); c.fillStyle = win; } } };
  const S = stage(api, {
    down: drop, space: drop,
    update(dt) { t += dt; cam += (camT - cam) * Math.min(1, dt * (dead ? 1.6 : 6)); if (mov) { mov.x += mov.v * dt; if (mov.x > 360 - mov.w * .3 && mov.v > 0) mov.v *= -1; if (mov.x < -mov.w * .7 && mov.v < 0) mov.v *= -1; } for (const d of debris) { d.vy += 900 * dt; d.y += d.vy * dt; d.a += d.va * dt; d.x += d.vx * dt; } debris = debris.filter(d => d.y < 1200); if (S.ring && (S.ring.l -= dt) <= 0) S.ring = null; },
    draw(c, S) {
      const h = cam / BH / 14; c.fillStyle = vgrad(c, 0, S.H, mixSky(0), mixSky(1)); c.fillRect(-12, -12, 390, S.H + 24); if (h > 2.3) { c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.globalAlpha = clamp((h - 2.3) * .7, 0, 1) * (.3 + .7 * Math.abs(Math.sin(i + t * .7))); c.fillRect(i * 71 % 360, (i * 113 + cam * .1) % S.H, 1.900, 1.900); } c.globalAlpha = 1; }
      c.fillStyle = '#FFF0C8'; circ(c, 70, 130 + cam * .12, 34); c.fill();
      c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const y = -i * 170 + 200 + cam * .45, x = ((i * 137 + t * (6 + i)) % 480) - 60; if (y > -40 && y < S.H + 40) { c.globalAlpha = .8; c.beginPath(); c.ellipse(x, y, 40, 11, 0, 0, TAU); c.ellipse(x + 12, y - 8, 21, 13, 0, 0, TAU); c.fill(); } } c.globalAlpha = 1;
      for (const [sp, col, hh] of [[.35, '#E98C7C', 150], [.6, '#C96B60', 100]]) { c.fillStyle = col; for (let i = 0; i < 9; i++) { const q = (i * 37 % 10) / 10; c.fillRect(i * 44 - 10, S.H - hh * (.5 + q) + cam * sp, 38, 600); } }
      c.fillStyle = '#8A4038'; c.fillRect(-12, S.H - 90 + cam, 390, 900); c.fillStyle = '#A55248'; c.fillRect(-12, S.H - 90 + cam, 390, 8);
      bl.forEach((b, i) => { const y = Y(i); if (y < S.H + 20 && y > -BH) block(c, b.x, y, b.w, i, b.c); }); for (const d of debris) { c.save(); c.translate(d.x + d.w / 2, Y(d.i) + d.y + BH / 2); c.rotate(d.a); block(c, -d.w / 2, -BH / 2, d.w, d.i, d.c); c.restore(); }
      if (S.ring) { const r = S.ring, k = 1 - r.l / .4; c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(r.x - k * 16, Y(r.y) - k * 9, r.w + k * 32, BH + k * 18); c.globalAlpha = 1; }
      if (mov) { const y = Y(bl.length); c.strokeStyle = '#17151C'; c.lineWidth = 2; c.beginPath(); c.moveTo(mov.x + mov.w / 2, y); c.lineTo(mov.x + mov.w / 2, -20); c.stroke(); block(c, mov.x, y, mov.w, bl.length, mov.c); }
      if (!score && !dead) txt(c, 'Toca para soltar el piso', 180, S.H - 46, 24, '#fff');
    },
  });
  reset(); S.bot = () => { if (mov && Math.abs(mov.x - bl.at(-1).x) < 4) drop(); }; return S.start();
};
