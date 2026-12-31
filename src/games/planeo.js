import { stage, rr, circ, txt, vgrad, glow, sombra, cartel, mez } from '../core/engine.js';
import { clamp, rnd, irnd } from '../core/util.js';
// Paletas por tramo: día, tarde, noche, amanecer
const PAL = [['#4FB2F7', '#D4F0FF', '#9FCBF2', '#5E93E8', '#4A7FE0', '#E3F4FF'], ['#FF7E67', '#FFD98F', '#F0A07E', '#C0568F', '#A8447F', '#FFE9A0'], ['#141A66', '#5A3FB0', '#3E3A9A', '#2A2478', '#221C66', '#FFD66B'], ['#8A7BF0', '#FFC4B4', '#BE9BDD', '#7F68CC', '#6D58BC', '#FFF3C8']];
export default api => {
  let y, v, ang, pipes, stars, x0, score, dead, on, t = 0, trail, pal = 0, mixT = 0, cd = 0; const BX = 96;
  api.theme(PAL[0][0], '#fff');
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
      const A = PAL[pal % 4], B = PAL[(pal + 3) % 4], m = i => mez(B[i], A[i], pal ? Math.round(mixT * 24) / 24 : 1), noche = pal % 4 === 2, sp = api.sp;
      S.cielo(c, vgrad(c, S.y0, S.H, m(0), m(1))); if (noche) { c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { c.globalAlpha = (.3 + (i % 5) / 8) * mixT; circ(c, i * 97 % 360, S.y0 + i * 53 % (S.H * .6), i % 7 ? .9 : 1.7); c.fill(); } c.globalAlpha = 1; }
      glow(c, 286, 112, 150, noche ? '#c9c4ff' : '#fff2b8', .75); c.fillStyle = noche ? '#F6F4FF' : '#FFF6CF'; circ(c, 286, 112, 27); c.fill(); if (noche) { c.fillStyle = '#DAD6F5'; circ(c, 278, 105, 5); c.fill(); circ(c, 295, 118, 7); c.fill(); circ(c, 284, 125, 3.5); c.fill(); }
      for (let i = 0; i < 5; i++) { const x = ((i * 130 - x0 * .15) % 620 + 620) % 620 - 120, yy = 76 + i * 71 % 210; sp?.draw(c, 'nube', x, yy, 96 + i * 17 % 50, { a: noche ? .28 : .92 }); }
      for (const [k, col, hh, w] of [[.25, 2, 170, 40], [.5, 3, 104, 48]]) { const o = x0 * k, C1 = m(col); for (let i = Math.floor(o / w) - 1; i * w - o < 380; i++) { const q = Math.abs(Math.sin(i * 12.9) * 43.7) % 1, h = hh * (.45 + q * .8), X = i * w - o, Yy = S.H - h, W = w - 5 + q * 5; c.fillStyle = vgrad(c, Yy, S.H, mez(C1, '#ffffff', .18), C1); rr(c, X, Yy, W, h + S.y1 - S.H + 20, 7); c.fill(); if (q > .7) { rr(c, X + w / 2 - 3, Yy - 18, 3, 20, 1.5); c.fill(); } c.fillStyle = '#ffffff24'; for (let r = 0; r < 4; r++) for (let u = 0; u < 2; u++) { rr(c, X + 9 + u * 15, Yy + 13 + r * 17, 8, 9, 2.5); c.fill(); } } }
      const EDI = noche ? ['#5D54D8', '#8A4FD0', '#3F7BE0'] : ['#FF7E5F', '#FFC23D', '#8E6BF5', '#2FC79A', '#FF6FA5'];
      for (const p of pipes) { const T = p.g - p.gap / 2, Bt = p.g + p.gap / 2, col = EDI[p.s % EDI.length], os = mez(col, '#2a1550', .28); for (const [y0, h, up] of [[S.y0 - 12, T + 12 - S.y0, 1], [Bt, S.y1 - Bt + 12, 0]]) { const g = c.createLinearGradient(p.x, 0, p.x + p.w, 0); g.addColorStop(0, mez(col, '#ffffff', .22)); g.addColorStop(.35, col); g.addColorStop(1, os); c.fillStyle = '#1a104022'; rr(c, p.x + 7, y0 + (up ? 0 : 6), p.w, h, 8); c.fill(); c.fillStyle = g; rr(c, p.x, y0, p.w, h, 7); c.fill();
        c.fillStyle = noche ? '#FFE08A' : '#FFFFFFD8'; for (let k = 0; k * 23 + 34 < h; k++) for (let q = 0; q < 3; q++) if ((p.s + k * 7 + q * 3) % 6) { const ww = (p.w - 22) / 3; c.globalAlpha = noche ? .95 : .85; rr(c, p.x + 7 + q * (ww + 4), up ? T - 42 - k * 23 : Bt + 26 + k * 23, ww, 13, 3.5); c.fill(); } c.globalAlpha = 1;
        const yy = up ? T - 16 : Bt; c.fillStyle = os; rr(c, p.x - 6, yy, p.w + 12, 17, 7); c.fill(); c.fillStyle = mez(col, '#ffffff', .3); rr(c, p.x - 6, yy, p.w + 12, 13, 6.5); c.fill(); c.fillStyle = '#ffffff66'; rr(c, p.x - 1, yy + 2, p.w + 2, 3, 1.5); c.fill(); } }
      for (const s of stars) { glow(c, s.x, s.y, 30, '#fff3b0', .8); sp?.draw(c, 'estrella', s.x, s.y, 37 + Math.sin(t * 5) * 2, { rot: Math.sin(t * 3) * .22 }); }
      for (const p of trail) { c.globalAlpha = p.l * 1.4; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - 16, p.y); c.stroke(); } c.globalAlpha = 1;
      sombra(c, BX - 2, y + 26, 26, 8, .3); sp?.draw(c, 'avion', BX, y, 78, { rot: ang });
      if (!on) cartel(c, 'Toca para volar', 180, S.H * .62);
    },
  });
  function add(n) { const a = Math.floor(score / 15); score += n; if (Math.floor(score / 15) !== a) { pal++; mixT = 0; api.theme(PAL[pal % 4][0], '#fff'); } api.hud({ Puntos: score, Récord: Math.max(score, api.best()) }); }
  function die() { if (dead) return; dead = true; v = -200; S.shake(10); S.burst(BX, y, ['#fff', '#C3D2E6'], 18, { sq: true }); api.sfx.hit(); api.vib(40); api.end({ score }); }
  reset(); S.bot = () => { if (!on) flap(); const p = pipes.find(p => p.x + p.w > BX - 14); if (y > (p ? p.g + 22 : S.H * .5) && v > -60) flap(); }; return S.start();
};
