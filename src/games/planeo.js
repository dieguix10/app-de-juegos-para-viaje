import { stage, rr, circ, txt, vgrad } from '../core/engine.js';
import { clamp, rnd, irnd, TAU, lerp } from '../core/util.js';
// Paletas por tramo: día, tarde, noche, amanecer
const PAL = [['#6FC3F5', '#D9F1FF', '#8DB7DE', '#4A78B8', '#3B66A6', '#CDE8FF'], ['#FF9A6B', '#FFE0A8', '#D9848A', '#8A4A7A', '#74396A', '#FFE08A'], ['#101A4A', '#3E3F86', '#2B2F6E', '#1B1F4F', '#141740', '#FFD66B'], ['#7E8FE0', '#FFCBB8', '#A58FC8', '#5C5AA0', '#4D4B8C', '#FFF0C0']];
export default api => {
  let y, v, ang, pipes, stars, x0, score, dead, on, t = 0, trail, pal = 0, mixT = 0, cd = 0; const BX = 96;
  api.theme('#6FC3F5', '#0E2A4A');
  function reset() { y = S.H * .42; v = 0; ang = 0; pipes = []; stars = []; x0 = 0; score = 0; dead = false; on = false; trail = []; cd = 1.1; api.hud({ Puntos: 0, Récord: api.best() }); }
  const flap = () => { if (dead) return; on = true; v = -258; api.sfx.jump(); for (let i = 0; i < 3; i++) trail.push({ x: BX - 14, y: y + rnd(-3, 6), l: .5 }); };
  const S = stage(api, {
    down: flap, space: flap,
    update(dt) {
      t += dt; trail = trail.filter(p => (p.l -= dt) > 0); for (const p of trail) p.x -= 150 * dt; if (mixT < 1) mixT = Math.min(1, mixT + dt * .6);
      if (dead) { v += 900 * dt; y = Math.min(y + v * dt, S.H - 20); ang += 5 * dt; return; } if (!on) { y = S.H * .42 + Math.sin(t * 3) * 7; ang = Math.sin(t * 3 + 1) * .08; x0 += 60 * dt; return; }
      const sp = 138 + Math.min(score, 60) * 1.1; x0 += sp * dt; v += 780 * dt; y += v * dt; ang = clamp(v / 520, -.45, .9);
      if ((cd -= sp * dt / 150) <= 0) { const gap = Math.max(118, 168 - score * .9), last = pipes.at(-1)?.g ?? S.H / 2, g = clamp(last + rnd(-160, 160), 80 + gap / 2, S.H - 90 - gap / 2); cd = 1.12; pipes.push({ x: 390, g, gap, w: irnd(50, 62), s: irnd(0, 99) }); if (Math.random() < .45) stars.push({ x: 390 + 105, y: clamp(g + rnd(-70, 70), 60, S.H - 90) }); }
      for (const p of pipes) { p.x -= sp * dt; if (!p.ok && p.x + p.w < BX) { p.ok = 1; add(1); api.sfx.note(score % 5 + 2, .12); } if (BX + 13 > p.x && BX - 13 < p.x + p.w && (y - 8 < p.g - p.gap / 2 || y + 8 > p.g + p.gap / 2)) die(); }
      for (const s of stars) { s.x -= sp * dt; if (!s.k && Math.hypot(s.x - BX, s.y - y) < 27) { s.k = 1; add(2); S.burst(s.x, s.y, ['#FFC629', '#fff'], 14); S.say(s.x, s.y - 14, '+2', '#fff', 24); api.sfx.coin(); } }
      pipes = pipes.filter(p => p.x > -80); stars = stars.filter(s => s.x > -20 && !s.k); if (y > S.H - 26 || y < -30) die();
    },
    draw(c, S) {
      const A = PAL[pal % 4], B = PAL[(pal + 3) % 4], m = i => { const a = parseInt(B[i].slice(1), 16), b = parseInt(A[i].slice(1), 16), f = s => Math.round(lerp(a >> s & 255, b >> s & 255, pal ? mixT : 1)); return `rgb(${f(16)},${f(8)},${f(0)})`; };
      c.fillStyle = vgrad(c, 0, S.H, m(0), m(1)); c.fillRect(-12, -12, 390, S.H + 24); if (pal % 4 === 2) { c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { c.globalAlpha = (.3 + (i % 5) / 8) * mixT; c.fillRect(i * 97 % 360, i * 53 % (S.H * .6), 1.800, 1.800); } c.globalAlpha = 1; }
      c.fillStyle = pal % 4 === 2 ? '#F3F2FF' : '#FFF3C4'; circ(c, 290, 110, 28); c.fill();
      c.fillStyle = '#fff'; c.globalAlpha = pal % 4 === 2 ? .12 : .75; for (let i = 0; i < 5; i++) { const x = ((i * 130 - x0 * .15) % 520 + 520) % 520 - 80, yy = 70 + i * 61 % 200; c.beginPath(); c.ellipse(x, yy, 34, 10, 0, 0, TAU); c.ellipse(x + 12, yy - 7, 18, 11, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
      for (const [sp, col, hh, w] of [[.25, m(2), 150, 38], [.5, m(3), 92, 46]]) { const o = x0 * sp; c.fillStyle = col; for (let i = Math.floor(o / w) - 1; i * w - o < 380; i++) { const q = Math.abs(Math.sin(i * 12.9) * 43.7) % 1, h = hh * (.45 + q * .8); c.fillRect(i * w - o, S.H - h, w - 4 + q * 5, h); if (q > .7) c.fillRect(i * w - o + w / 2 - 2, S.H - h - 18, 3, 18); } }
      for (const p of pipes) { const T = p.g - p.gap / 2, Bt = p.g + p.gap / 2; for (const [y0, h, up] of [[-12, T + 12, 1], [Bt, S.H - Bt + 12, 0]]) { c.fillStyle = m(4); c.fillRect(p.x, y0, p.w, h); c.fillStyle = '#0002'; c.fillRect(p.x + p.w - 9, y0, 9, h); c.fillStyle = m(3); c.fillRect(p.x - 4, up ? T - 12 : Bt, p.w + 8, 12); c.fillStyle = '#fff3'; c.fillRect(p.x - 4, up ? T - 12 : Bt, p.w + 8, 3); c.fillStyle = m(5); for (let k = 0; k * 19 + 24 < h; k++) for (let q = 0; q < 3; q++) if ((p.s + k * 7 + q * 3) % 5) c.fillRect(p.x + 7 + q * 14, up ? T - 32 - k * 19 : Bt + 22 + k * 19, 7, 9); } }
      for (const s of stars) { c.save(); c.translate(s.x, s.y); c.rotate(Math.sin(t * 3) * .3); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 6 : 13; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#FFC629'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.restore(); }
      c.strokeStyle = '#fff'; c.lineWidth = 2; for (const p of trail) { c.globalAlpha = p.l; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - 14, p.y); c.stroke(); } c.globalAlpha = 1;
      c.save(); c.translate(BX, y); c.rotate(ang); const P = (d, f) => { c.fillStyle = f; c.beginPath(); d.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.fill(); }; P([[-20, -3], [24, -7], [-4, 13], [-8, 4]], '#fff'); P([[-8, 4], [24, -7], [-11, 15]], '#C3D2E6'); P([[-11, 15], [-8, 4], [-4, 9]], '#8FA6C4'); P([[-20, -3], [24, -7], [-15, -11]], '#EEF4FB'); c.restore();
      if (!on) txt(c, 'Toca para volar', 180, S.H * .6, 28, '#fff');
    },
  });
  function add(n) { const a = Math.floor(score / 15); score += n; if (Math.floor(score / 15) !== a) { pal++; mixT = 0; api.theme(PAL[pal % 4][0], pal % 4 === 2 ? '#fff' : '#0E2A4A'); } api.hud({ Puntos: score, Récord: Math.max(score, api.best()) }); }
  function die() { if (dead) return; dead = true; v = -200; S.shake(10); S.burst(BX, y, ['#fff', '#C3D2E6'], 18, { sq: true }); api.sfx.hit(); api.vib(40); api.end({ score }); }
  reset(); S.bot = () => { if (!on) flap(); const p = pipes.find(p => p.x + p.w > BX - 14); if (y > (p ? p.g + 22 : S.H * .5) && v > -60) flap(); }; void rr; return S.start();
};
