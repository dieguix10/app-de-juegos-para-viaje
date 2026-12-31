import { stage, vgrad, circ, glow, sombra, cartel, mez, rr } from '../core/engine.js';
import { clamp } from '../core/util.js';
const COL = ['#12BFA2', '#FF4B4B', '#FFC02E', '#FFFFFF', '#3F7BFF', '#FF77B4'], BH = 30;
const SKY = [['#FFDDA6', '#FF8356'], ['#FFD2BC', '#FF7AA2'], ['#FFCBE4', '#A48AFF'], ['#C4E4FF', '#5A8AFF'], ['#7F6BFF', '#2D2AB8'], ['#40309A', '#0A0838']];
export default api => {
  let bl, mov, cam, camT, score, dead, perf, debris, t = 0, dir; api.theme('#FF8356', '#fff');
  function reset() { bl = [{ x: 105, w: 150, c: 0 }]; cam = camT = 0; score = 0; dead = false; perf = 0; debris = []; dir = 1; next(); api.hud({ Pisos: 0, Récord: api.best() }); }
  function next() { const w = bl.at(-1).w; dir *= -1; mov = { x: dir > 0 ? -w : 360, w, c: bl.length % COL.length, v: dir * (150 + Math.min(score, 70) * 3.2) }; }
  const Y = i => S.H - 90 - (i + 1) * BH + cam;
  function drop() {
    if (dead) return; const p = bl.at(-1), m = mov, d = m.x - p.x, i = bl.length;
    if (Math.abs(d) < 5) { m.x = p.x; perf++; if (perf % 8 === 0) { m.w = Math.min(150, m.w + 16); m.x -= 8; S.say(180, Y(i) - 26, '¡Crece!', '#fff', 30); } else S.say(m.x + m.w / 2, Y(i) - 14, perf > 1 ? '×' + perf : 'Perfecto', '#fff', 24); api.sfx.note(Math.min(perf, 12)); api.vib(15); S.ring = { y: i, l: .4, x: m.x, w: m.w }; }
    else { const L = Math.max(m.x, p.x), R = Math.min(m.x + m.w, p.x + p.w); if (R - L <= 0) { debris.push({ ...m, i, y: 0, vy: 0, a: 0, va: d > 0 ? 2 : -2, vx: m.v * .2 }); mov = null; dead = true; api.sfx.lose(); api.vib(40); camT = 0; S.t2 = 0; api.end({ score, delay: 1700 }); return; }
      debris.push(d > 0 ? { x: R, w: m.x + m.w - R, c: m.c, i, y: 0, vy: 0, a: 0, va: 2.5, vx: 40 } : { x: m.x, w: L - m.x, c: m.c, i, y: 0, vy: 0, a: 0, va: -2.5, vx: -40 }); m.x = L; m.w = R - L; perf = 0; api.sfx.place(); S.shake(2.500); }
    bl.push({ x: m.x, w: m.w, c: m.c }); score++; camT = Math.max(0, bl.length * BH - S.H * .42); next(); api.hud({ Pisos: score, Récord: Math.max(score, api.best()) }); api.theme(mixSky(0), '#fff');
  }
  const mixSky = k => { const q = clamp(score / 14, 0, SKY.length - 1.001), i = Math.floor(q); return mez(SKY[i][1 - k], SKY[i + 1][1 - k], Math.round((q - i) * 40) / 40); };
  const block = (c, x, y, w, i, col) => {
    const f = COL[col], r = Math.min(7, w / 2), bl = col === 3, g = c.createLinearGradient(x, 0, x + Math.max(w, 1), 0); g.addColorStop(0, mez(f, '#ffffff', .2)); g.addColorStop(.3, f); g.addColorStop(1, mez(f, '#2a1040', bl ? .16 : .2)); c.fillStyle = mez(f, '#2a1040', .34); rr(c, x, y, w, BH, r); c.fill(); c.fillStyle = g; rr(c, x, y, w, BH - 3, r); c.fill(); if (w < 8) return; c.fillStyle = '#ffffff80'; rr(c, x + 4, y + 2, w - 8, 3, 1.5); c.fill();
    const n = Math.floor((w - 10) / 20), o = (w - n * 20 + 7) / 2; for (let k = 0; k < n; k++) { const X = x + o + k * 20, on = (i * 3 + k * 5) % 7; c.fillStyle = mez(f, '#2a1040', .42); rr(c, X - 1, y + 8, 15, 15, 4); c.fill(); c.fillStyle = on === 0 ? '#FFE48A' : on === 3 ? '#8FD6FF' : '#D6F1FF'; rr(c, X, y + 9, 13, 13, 3.2); c.fill(); c.fillStyle = '#ffffffb0'; rr(c, X + 2, y + 11, 3, 6, 1.5); c.fill(); }
  };
  const S = stage(api, {
    down: drop, space: drop,
    update(dt) { t += dt; cam += (camT - cam) * Math.min(1, dt * (dead ? 1.6 : 6)); if (mov) { mov.x += mov.v * dt; if (mov.x > 360 - mov.w * .3 && mov.v > 0) mov.v *= -1; if (mov.x < -mov.w * .7 && mov.v < 0) mov.v *= -1; } for (const d of debris) { d.vy += 900 * dt; d.y += d.vy * dt; d.a += d.va * dt; d.x += d.vx * dt; } debris = debris.filter(d => d.y < 1200); if (S.ring && (S.ring.l -= dt) <= 0) S.ring = null; },
    draw(c, S) {
      const h = cam / BH / 14, sp = api.sp; S.cielo(c, vgrad(c, S.y0, S.y1, mixSky(0), mixSky(1))); if (h > 2.3) { c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.globalAlpha = clamp((h - 2.3) * .7, 0, 1) * (.3 + .7 * Math.abs(Math.sin(i + t * .7))); circ(c, i * 71 % 360, S.y0 + (i * 113 + cam * .1) % (S.y1 - S.y0), i % 6 ? .9 : 1.7); c.fill(); } c.globalAlpha = 1; }
      glow(c, 74, 130 + cam * .12, 170, '#fff1b8', .8); c.fillStyle = '#FFF6CF'; circ(c, 74, 130 + cam * .12, 31); c.fill();
      for (let i = 0; i < 9; i++) { const y = -i * 170 + 200 + cam * .45, x = ((i * 137 + t * (6 + i)) % 520) - 80; if (y > S.y0 - 60 && y < S.H + 60) sp?.draw(c, 'nube', x, y, 104 + i * 23 % 40, { a: .9 }); }
      const base = mixSky(1); for (const [k, col, hh] of [[.35, '#FF9A78', 170], [.6, '#F0705F', 112]]) { for (let i = 0; i < 9; i++) { const q = (i * 37 % 10) / 10, X = i * 44 - 10, y = S.H - hh * (.5 + q) + cam * k; if (y > S.H) continue; c.fillStyle = vgrad(c, y, y + 200, mez(col, '#ffffff', .22), col); rr(c, X, y, 39, 600, 7); c.fill(); c.fillStyle = '#ffffff2e'; for (let r = 0; r < 4; r++) for (let u = 0; u < 2; u++) { rr(c, X + 8 + u * 14, y + 13 + r * 18, 9, 10, 3); c.fill(); } } } void base;
      const gy = S.H - 90 + cam; if (gy < S.y1 + 10) { c.fillStyle = vgrad(c, gy, gy + 90, '#6FD66B', '#2FA85A'); rr(c, -20, gy, 400, 900, 14); c.fill(); c.fillStyle = '#B6F2A0'; rr(c, -12, gy + 2, 384, 4, 2); c.fill(); sombra(c, 180, gy + 12, 130, 16, .4); for (const x of [26, 330, 62]) { sombra(c, x + 5, gy + 5, 26, 7, .35); sp?.draw(c, 'arbol', x, gy - 22, 62); } }
      if (bl.length > 1) { const y0 = Y(bl.length - 1); void y0; }
      bl.forEach((b, i) => { const y = Y(i); if (y < S.H + 20 && y > -BH) { block(c, b.x, y, b.w, i, b.c); const a = bl[i + 1]; if (a) { c.fillStyle = '#1a083022'; c.fillRect(Math.max(b.x, a.x), y, Math.min(b.x + b.w, a.x + a.w) - Math.max(b.x, a.x), 5); } } }); for (const d of debris) { c.save(); c.translate(d.x + d.w / 2, Y(d.i) + d.y + BH / 2); c.rotate(d.a); block(c, -d.w / 2, -BH / 2, d.w, d.i, d.c); c.restore(); }
      if (S.ring) { const r = S.ring, k = 1 - r.l / .4; c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = 4 * (1 - k) + 1; rr(c, r.x - k * 18, Y(r.y) - k * 11, r.w + k * 36, BH + k * 22, 8 + k * 10); c.stroke(); c.globalAlpha = 1; }
      if (mov) { const y = Y(bl.length), X = mov.x + mov.w / 2; c.strokeStyle = '#3A2350'; c.lineWidth = 3; c.beginPath(); c.moveTo(X, y - 24); c.lineTo(X, S.y0 - 20); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(X, y - 16); c.lineTo(mov.x + 8, y + 2); c.moveTo(X, y - 16); c.lineTo(mov.x + mov.w - 8, y + 2); c.stroke(); c.fillStyle = '#C98500'; rr(c, X - 12, y - 28, 24, 15, 6); c.fill(); c.fillStyle = '#FFC93C'; rr(c, X - 12, y - 29, 24, 12, 6); c.fill(); block(c, mov.x, y, mov.w, bl.length, mov.c); }
      if (!score && !dead) cartel(c, 'Toca para soltar el piso', 180, S.H * .4);
    },
  });
  reset(); S.bot = () => { if (mov && Math.abs(mov.x - bl.at(-1).x) < 4) drop(); }; return S.start();
};
