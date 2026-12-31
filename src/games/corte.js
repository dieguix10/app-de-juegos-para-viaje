import { stage, txt, circ, glow, sombra, vgrad, cartel } from '../core/engine.js';
import { rnd, pick, TAU, clamp, mmss } from '../core/util.js';
// [radio, piel, pulpa, jugo]
const F = [[36, '#1FA64A', '#FF3550', '#FF6B7F'], [26, '#FF8A12', '#FFA53D', '#FFD08A'], [26, '#FF2E3C', '#FFF3D6', '#FFD9A0'], [23, '#8A6433', '#8FDC3F', '#C6F27E'], [23, '#FFD61F', '#FFE86B', '#FFF4B0'], [23, '#7A3DF0', '#D99CF5', '#B06BE8'], [28, '#7A4A26', '#FFFFFF', '#E9EEF5'], [26, '#FF9A7A', '#FFCF8A', '#FFB45C']];
export default api => {
  const timed = api.opts.modo === 1; let fr = [], halves = [], spl = [], trail = new Map(), score = 0, miss = 0, wave = 1.1, n = 0, dead = false, left = 60, combo = [], ct = 0, flash = 0;
  const hud = () => api.hud(timed ? { Frutas: score, Tiempo: mmss(Math.ceil(left)) } : { Frutas: score, Fallos: miss + '/3' });
  function toss() { n++; const d = clamp(n / 40, 0, 1), k = 1 + (Math.random() * (1.6 + d * 3.4) | 0); for (let i = 0; i < k; i++) api.after(i * rnd(60, 240), () => { if (dead) return; const x = rnd(50, 310), f = Math.random() * F.length | 0; fr.push({ x, y: S.H + 40, vx: (180 - x) * rnd(.2, .75) + rnd(-20, 20), vy: -Math.sqrt(2 * 620 * (S.H * rnd(.6, .86))), a: 0, va: rnd(-4, 4), f, r: F[f][0] }); api.sfx.whoosh(); }); if (Math.random() < .12 + d * .4) api.after(rnd(100, 600), () => { if (!dead) fr.push({ x: rnd(70, 290), y: S.H + 40, vx: rnd(-60, 60), vy: -Math.sqrt(2 * 620 * (S.H * rnd(.6, .8))), a: 0, va: 2, f: -1, r: 23 }); }); wave = rnd(1.05, 1.7) - d * .5; }
  function cut(f, ang) {
    if (f.f < 0) { flash = 1; S.shake(18); S.burst(f.x, f.y, ['#FFC629', '#FF7A2F', '#fff', '#17151C'], 50, { v: 300, l: .9 }); api.sfx.boom(); api.vib(60); fr = fr.filter(g => g !== f); if (timed) { score = Math.max(0, score - 10); S.say(f.x, f.y, '−10', '#fff', 34); hud(); } else finish('Eso era una bomba.'); return; }
    const c = F[f.f]; for (const s of [-1, 1]) halves.push({ x: f.x, y: f.y, vx: f.vx + Math.cos(ang + s * Math.PI / 2) * 85, vy: f.vy * .5 + Math.sin(ang + s * Math.PI / 2) * 85, a: ang, va: s * rnd(1, 3.5), f: f.f, s, r: f.r }); spl.push({ x: f.x, y: f.y, c: c[2] === '#FFFFFF' ? '#EAF0FA' : c[2], l: 5, s: rnd(.8, 1.3), a: rnd(0, 6) }); if (spl.length > 14) spl.shift(); S.burst(f.x, f.y, [c[2], c[3], c[2]], 20, { v: 210, g: 700, r: 3.600 }); fr = fr.filter(g => g !== f); score++; combo.push(f); ct = .22; api.sfx.card(); api.sfx.pop(combo.length * 2 - 6); api.vib(8); hud();
  }
  function finish(t) { if (dead) return; dead = true; api.end({ score, text: t, delay: 1100 }); }
  const S = stage(api, {
    down(x, y, id) { trail.set(id, [{ x, y, t: S.t }]); },
    move(x, y, dx, dy, id) { const T = trail.get(id); if (!T || dead) return; T.push({ x, y, t: S.t }); if (Math.hypot(dx, dy) < 3) return; const x0 = x - dx, y0 = y - dy, L = dx * dx + dy * dy; for (const f of fr.slice()) { const u = clamp(((f.x - x0) * dx + (f.y - y0) * dy) / L, 0, 1); if (Math.hypot(x0 + dx * u - f.x, y0 + dy * u - f.y) < f.r) cut(f, Math.atan2(dy, dx)); if (dead) break; } }, up(x, y, id) { trail.delete(id); },
    update(dt) {
      flash *= Math.pow(.01, dt); if (ct > 0 && (ct -= dt) <= 0) { if (combo.length >= 3) { score += combo.length; const f = combo.at(-1); S.say(clamp(f.x, 70, 290), f.y - 30, `¡${combo.length} de un tajo! +${combo.length}`, '#FFE27A', 28); api.sfx.coin(); hud(); } combo = []; }
      for (const L of [fr, halves]) for (const f of L) { f.vy += 620 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt; } halves = halves.filter(f => f.y < S.H + 60); for (const s of spl) s.l -= dt; spl = spl.filter(s => s.l > 0);
      for (const f of fr) if (f.y > S.H + 50 && f.vy > 0) { f.gone = 1; if (f.f >= 0 && !dead && !timed) { miss++; api.sfx.bad(); S.say(clamp(f.x, 30, 330), S.H - 40, '✕', '#FF5A4D', 44); hud(); if (miss >= 3) finish('Tres frutas al suelo.'); } } fr = fr.filter(f => !f.gone); for (const T of trail.values()) while (T.length && S.t - T[0].t > .13) T.shift();
      if (dead) return; if (timed) { const o = Math.ceil(left); left -= dt; if (Math.ceil(left) !== o) { hud(); if (left < 5) api.sfx.tick(); } if (left <= 0) finish('Se acabó el minuto.'); } if ((wave -= dt) <= 0) toss();
    },
    draw(c, S) {
      const sp = api.sp; glow(c, 180, S.H * .4, 330, '#7dffe0', .35);
      for (const s of spl) { c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.scale(s.s, s.s); c.globalAlpha = Math.min(.85, s.l * .3); c.fillStyle = s.c; c.beginPath(); c.ellipse(0, 0, 27, 21, 0, 0, TAU); c.fill(); for (const [x, y, a, b] of [[27, 12, 10, 7], [-28, -9, 8, 6], [9, -27, 7, 10], [-14, 24, 6, 8], [38, -10, 4, 4], [-38, 12, 4, 3]]) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); } c.restore(); } c.globalAlpha = 1;
      for (const h of halves) { c.save(); c.translate(h.x, h.y); c.rotate(h.a); if (h.s > 0) c.rotate(Math.PI); c.save(); c.beginPath(); c.rect(-70, -70, 140, 71); c.clip(); sp?.draw(c, 'e' + h.f, 0, 0, h.r * 2.7); c.restore(); sp?.draw(c, 'm' + h.f, 0, 0, h.r * 2.26, { sy: .42 }); c.restore(); }
      for (const o of fr) { sombra(c, o.x + 10, o.y + 22, o.r * 1.2, o.r * .8, .22, '#02302c'); if (o.f < 0) { glow(c, o.x, o.y, 46, '#ff2f4a', .45 + Math.sin(S.t * 12) * .2); sp?.draw(c, 'bomba', o.x, o.y, 66, { rot: o.a }); glow(c, o.x + Math.cos(o.a - 1.24) * 32, o.y + Math.sin(o.a - 1.24) * 32, 15 + rnd(0, 6), '#ffd34d', 1); } else sp?.draw(c, 'e' + o.f, o.x, o.y, o.r * 2.7, { rot: o.a }); }
      for (const T of trail.values()) { if (T.length < 2) continue; for (const [w, col] of [[20, '#8FFFE433'], [12, '#CFFFF499'], [6, '#fff']]) { c.fillStyle = col; c.beginPath(); const L = [], Rr = []; T.forEach((p, i) => { const q = T[Math.min(i + 1, T.length - 1)], o = T[Math.max(i - 1, 0)], a = Math.atan2(q.y - o.y, q.x - o.x) + 1.57, k = w * i / T.length / 2 + .3; L.push([p.x + Math.cos(a) * k, p.y + Math.sin(a) * k]); Rr.unshift([p.x - Math.cos(a) * k, p.y - Math.sin(a) * k]); }); L.concat(Rr).forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.fill(); } }
      if (S.t < 1.8) cartel(c, timed ? '60 segundos' : 'Desliza para cortar', 180, S.H * .36, 24); if (flash > .03) { c.fillStyle = `rgba(255,255,255,${flash})`; c.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); }
    },
  });
  hud(); S.bot = () => { const f = fr.find(f => f.f >= 0 && f.y < S.H - 60 && f.vy > -160); if (f) { cut(f, rnd(-.6, .6)); } }; return S.start();
};
