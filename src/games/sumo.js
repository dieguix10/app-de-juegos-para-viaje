import { stage, rr, circ, txt, vgrad, glow, sombra, mez } from '../core/engine.js';
import { TAU, rnd, clamp } from '../core/util.js';
import { COL, cara, sitios, deQuien, boton, rondas, flecha } from '../core/juntos.js';
export default api => {
  const n = api.opts.jug + 2; let P = [], Z = [], R = 160, R0 = 160, cx = 180, cy = 330, t = 0, est = null, prox = 6, dedos = {}, r;
  const S = stage(api, {
    minH: 560, maxH: 800, resize(S) { Z = sitios(n, S); cy = S.H / 2; R0 = Math.min(168, (S.H - 184) / 2 - 16); if (!t) R = R0; },
    down(x, y, id) { const i = deQuien(n, S, x, y); dedos[id] = i; const p = P[i]; if (p && !p.on) { p.on = true; if (r.fase === 'juega' && !p.fuera) { api.sfx.jump(); S.burst(p.x - Math.cos(p.a) * 18, p.y - Math.sin(p.a) * 18, ['#FFF3D6', '#E9B66A'], 7, { v: 70, g: 40 }); } } },
    up(x, y, id) { const i = dedos[id]; delete dedos[id]; if (i != null && !Object.values(dedos).includes(i) && P[i]) { P[i].on = false; P[i].d *= -1; } },
    update(dt) {
      r.paso(dt); if (r.fase === 'cuenta') { for (const p of P) p.a += p.d * dt * 1.5; return; } t += dt;
      if (t > 9) R = Math.max(R0 * .42, R - dt * 4.2);
      if (r.fase === 'juega' && (prox -= dt) < 0 && !est) { const a = rnd(0, TAU), q = rnd(0, R * .6); est = { x: cx + Math.cos(a) * q, y: cy + Math.sin(a) * q, t: 0 }; prox = 99; api.sfx.note(7, .1); }
      if (est) est.t += dt;
      for (const p of P) {
        if (p.fuera) { p.cae += dt; p.x += p.vx * dt * .6; p.y += p.vy * dt * .6; continue; }
        p.g = Math.max(0, p.g - dt); p.k += ((p.g ? 1.42 : 1) - p.k) * Math.min(1, dt * 9); p.golpe = Math.max(0, p.golpe - dt * 3);
        if (p.on) { const a = p.g ? 520 : 640; p.vx += Math.cos(p.a) * a * dt; p.vy += Math.sin(p.a) * a * dt; p.paso += dt * 14; } else p.a += p.d * 3.5 * dt;
        const f = Math.exp(-2.3 * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt;
        if (est && Math.hypot(p.x - est.x, p.y - est.y) < 21 * p.k + 13) { S.burst(est.x, est.y, ['#FFC629', '#fff'], 18); est = null; prox = 9; p.g = 6; api.sfx.coin(); }
        if (Math.hypot(p.x - cx, p.y - cy) > R + 7) { p.fuera = true; p.cae = 0; api.sfx.whoosh(); api.vib(25); S.shake(5); }
      }
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = P[i], b = P[j]; if (a.fuera || b.fuera) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = 21 * (a.k + b.k); if (d >= m) continue; const nx = dx / d, ny = dy / d, ma = a.k ** 3.2, mb = b.k ** 3.2, q = (m - d) / (ma + mb); a.x -= nx * q * mb; a.y -= ny * q * mb; b.x += nx * q * ma; b.y += ny * q * ma; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const J = -(1.95 * v - 46) / (1 / ma + 1 / mb); a.vx -= J / ma * nx; a.vy -= J / ma * ny; b.vx += J / mb * nx; b.vy += J / mb * ny; if (v < -40) { api.sfx.hit(); api.vib(12); a.golpe = b.golpe = 1; S.shake(clamp(-v / 60, 1, 6)); S.burst(a.x + nx * 21 * a.k, a.y + ny * 21 * a.k, ['#fff', '#FFE27A'], clamp(-v / 22, 4, 16) | 0, { v: 150 }); } } }
      const v = P.filter(p => !p.fuera); if (r.fase === 'juega' && v.length <= 1) r.gana(v.length ? P.indexOf(v[0]) : -1, 1700);
    },
    draw(c, S) {
      S.cielo(c, vgrad(c, S.y0, S.y1, '#FF5C8A', '#7A2BD6')); S.capa('rayos', 1, c => { c.save(); c.translate(cx, cy); for (let i = 0; i < 18; i++) { c.rotate(TAU / 18); c.fillStyle = i % 2 ? '#ffffff12' : '#ffffff05'; c.beginPath(); c.moveTo(0, 0); c.lineTo(600, -52); c.lineTo(600, 52); c.fill(); } c.restore(); glow(c, cx, cy, 300, '#ffd0a0', .4); });
      sombra(c, cx, cy + 26, R * 1.32, R * 1.24, .6, '#3a0640'); c.fillStyle = '#7E1B4C'; circ(c, cx, cy + 15, R + 7); c.fill(); c.fillStyle = vgrad(c, cy, cy + R + 14, '#D98A3E', '#A8571F'); circ(c, cx, cy + 9, R + 6); c.fill();
      const g = c.createRadialGradient(cx - R * .3, cy - R * .4, R * .1, cx, cy, R * 1.15); g.addColorStop(0, '#FFE9BC'); g.addColorStop(1, '#F0B765'); c.fillStyle = g; circ(c, cx, cy, R + 6); c.fill(); c.lineWidth = 9; c.strokeStyle = '#D99A48'; circ(c, cx, cy + 1.5, R - 7); c.stroke(); c.strokeStyle = '#FFF8E6'; circ(c, cx, cy, R - 7); c.stroke(); c.lineWidth = 2; c.strokeStyle = '#D9A45A66'; for (const q of [.72, .5, .28]) { circ(c, cx, cy, R * q); c.stroke(); } c.fillStyle = '#FFFFFFB0'; for (const s of [-1, 1]) { rr(c, cx - 16, cy + s * 20 - 2.5, 32, 5, 2.5); c.fill(); }
      if (est) { const b = 1 + .1 * Math.sin(est.t * 6), e = Math.min(1, est.t * 4); glow(c, est.x, est.y, 34, '#fff0a0', .9); c.save(); c.translate(est.x, est.y); c.rotate(Math.sin(est.t * 3) * .25); c.scale(b * e, b * e); c.fillStyle = '#E88A00'; for (const [q, col] of [[2.5, '#D97A00'], [0, '#FFC629']]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, l = i % 2 ? 7 : 15; c.lineTo(Math.cos(a) * l, Math.sin(a) * l + q); } c.fill(); } c.restore(); }
      const o = P.map((p, i) => [p, i]).sort((a, b) => (b[0].fuera ? 1 : 0) - (a[0].fuera ? 1 : 0) || a[0].y - b[0].y);
      for (const [p, i] of o) { if (p.fuera) { const k = Math.max(0, 1 - p.cae * 1.5); if (k > 0) cara(api, c, i, p.x, p.y, 62 * k * p.k, { rot: p.cae * 7, a: k }); continue; } sombra(c, p.x, p.y + 19 * p.k, 30 * p.k, 13 * p.k, .5, '#5a2400'); c.strokeStyle = COL[i]; c.lineWidth = 3.5; c.globalAlpha = .9; circ(c, p.x, p.y + 4, 24 * p.k); c.stroke(); c.globalAlpha = 1; const L = 36 * p.k + (p.on ? 5 : 0); flecha(c, p.x + Math.cos(p.a) * L, p.y + 3 + Math.sin(p.a) * L + 1.5, 10, p.a, '#00000038'); flecha(c, p.x + Math.cos(p.a) * L, p.y + 3 + Math.sin(p.a) * L, 10, p.a, p.on ? '#fff' : COL[i]); cara(api, c, i, p.x, p.y - 7 * p.k - (p.on ? Math.abs(Math.sin(p.paso)) * 5 : 0), 60 * p.k, { rot: (p.on ? Math.sin(p.paso) * .1 : 0) + p.golpe * .3 * Math.sin(t * 40) }); }
      Z.forEach((z, i) => boton(c, api, z, i, { on: P[i].on, off: P[i].fuera && r.fase === 'juega', pts: r.pts[i], meta: r.meta })); r.pinta(c);
    },
  });
  const nueva = () => { t = 0; R = R0; est = null; prox = 5; P = Array.from({ length: n }, (_, i) => { const a = (n === 2 ? [90, -90] : n === 3 ? [135, 45, -90] : [135, 45, -45, -135])[i] * Math.PI / 180, q = R0 * .56; return { x: cx + Math.cos(a) * q, y: cy + Math.sin(a) * q, vx: 0, vy: 0, a: a + Math.PI, d: i % 2 ? 1 : -1, on: Object.values(dedos).includes(i), g: 0, k: 1, golpe: 0, paso: 0, fuera: false, cae: 0 }; }); };
  nueva(); r = rondas(api, S, { n, meta: n === 2 ? 5 : 4, nueva }); r.empieza(); S.r = r; S.P = () => P; S.bot = () => { P.forEach(p => { if (Math.random() < .06) { p.on = !p.on; if (!p.on) p.d *= -1; } }); }; return S.start();
};
