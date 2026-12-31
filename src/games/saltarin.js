import { stage, vgrad, circ, glow, sombra, cartel, mez } from '../core/engine.js';
import { clamp, rnd, pick } from '../core/util.js';
const SKY = [['#FF8DBB', '#FFD9C2'], ['#8FA0FF', '#FFD6F0'], ['#4FB4FF', '#D2F1FF'], ['#6B4FE0', '#F08FD0'], ['#120E4A', '#5A35B8']];
export default api => {
  let x, y, vx, vy, top, pl, foes, cam, dead, tx = null, face = 1, score, t = 0, squash = 0, jet = 0, gen; api.theme('#FF8DBB', '#fff');
  const G = 1150, J = -590;
  function reset() { x = 180; y = 0; vx = 0; vy = J; cam = 0; top = 0; dead = false; score = 0; pl = [{ x: 180, y: 40, w: 90, k: 0 }]; foes = []; gen = 40; while (gen > -900) add(); api.hud({ Metros: 0, Récord: api.best() }); }
  function add() { const h = -gen / 10, d = clamp(h / 2200, 0, 1); gen -= rnd(58, 78 + d * 58); const r = Math.random(), k = r < .1 + d * .24 ? 1 : r < .2 + d * .3 && h > 60 ? 2 : 0; const p = { x: rnd(38, 322), y: gen, w: rnd(66, 80) - d * 18, k, v: k === 1 ? pick([-1, 1]) * rnd(40, 70 + d * 60) : 0 }; if (k !== 2 && Math.random() < .08) p.s = 1; else if (k === 0 && Math.random() < .018) p.j = 1; pl.push(p); if (k === 2) pl.push({ x: (p.x + 150) % 300 + 30, y: gen + rnd(-14, 14), w: 66, k: 0, v: 0 }); if (h > 140 && Math.random() < .05 + d * .06) foes.push({ x: rnd(40, 320), y: gen - 44, b: rnd(0, 6), k: Math.random() < .5 ? 0 : 1 }); }
  const S = stage(api, {
    down(a) { S.on = true; }, move(a, b, dx) { tx = (tx ?? x) + dx * 1.7; }, up() { tx = null; }, key(k, d) { S.kd = d ? (k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : S.kd) : 0; },
    update(dt) {
      t += dt; squash *= Math.pow(.002, dt); if (dead) { vy += G * dt; y += vy * dt; return; }
      if (tx != null) { const d = tx - x; vx = clamp(d * 14, -520, 520); } else vx = S.kd ? S.kd * 300 : vx * Math.pow(.02, dt); const ox = x; x += vx * dt; if (tx != null && Math.abs(tx - ox) < .5) vx = 0; if (Math.abs(vx) > 20) face = Math.sign(vx); if (x < -16) { x += 392; if (tx != null) tx += 392; } if (x > 376) { x -= 392; if (tx != null) tx -= 392; }
      if (jet > 0) { jet -= dt; vy = -900; if (Math.random() < .7) S.burst(x, y - cam + S.H * .62 + 8, ['#FFC629', '#FF7A2F', '#fff'], 2, { v: 60, g: 500 }); } else vy += G * dt; const py = y; y += vy * dt;
      for (const p of pl) { if (p.v) { p.x += p.v * dt; if (p.x < p.w / 2 || p.x > 360 - p.w / 2) p.v *= -1; } if (p.f) { p.f += dt; p.y += 260 * p.f * dt * 3; continue; } if (vy > 0 && py + 18 <= p.y + 2 && y + 18 >= p.y && Math.abs(x - p.x) < p.w / 2 + 11) { if (p.j) { jet = 1.9; p.j = 0; api.sfx.whoosh(); api.vib(30); S.say(180, S.H * .4, '¡Cohete!', '#fff', 32); } y = p.y - 18; if (p.k === 2) { p.f = .01; api.sfx.card(); vy = J * .96; } else if (p.s && Math.abs(x - p.x - 14) < 26) { vy = J * 1.62; p.b = .3; api.sfx.jump(); api.sfx.coin(); api.vib(15); } else { vy = J; api.sfx.pop(rnd(-2, 2) | 0); } squash = 1; for (let i = 0; i < 4; i++) S.parts.push({ x: x + rnd(-14, 14), y: p.y - cam + S.H * .62, vx: rnd(-50, 50), vy: rnd(-40, 0), r: 4, L: .4, l: .4, c: '#fff', g: 0, a: 0, va: 0 }); break; } if (p.b) p.b = Math.max(0, p.b - dt); }
      for (const f of foes) { f.x += Math.sin(t * 1.6 + f.b) * 46 * dt; if (Math.hypot(f.x - x, f.y - y) < 30) { if (jet > 0 || (vy > 0 && y < f.y - 6)) { S.burst(f.x, f.y - cam + S.H * .62, ['#8C3DFF', '#D3B4FF', '#fff'], 18); f.y = 1e6; vy = J * 1.15; api.sfx.hit(); api.vib(20); } else die(); } }
      if (y < top) { top = y; score = Math.floor(-top / 10); api.hud({ Metros: score, Récord: Math.max(score, api.best()) }); } const ct = Math.min(cam, y); cam += (ct - cam) * Math.min(1, dt * 12); while (gen > cam - S.H - 80) add(); pl = pl.filter(p => p.y < cam + S.H * .45 + 40); foes = foes.filter(f => f.y < cam + S.H * .5); if (y > cam + S.H * .42) die();
    },
    draw(c, S) {
      const q = clamp(-cam / 6500, 0, SKY.length - 1.001), i = q | 0, u = Math.round((q - i) * 40) / 40, m = k => mez(SKY[i][k], SKY[i + 1][k], u), sp = api.sp; if (S.cq !== i * 100 + u) { S.cq = i * 100 + u; api.theme(m(0), '#fff'); } S.cielo(c, vgrad(c, S.y0, S.y1, m(0), m(1))); glow(c, 60, 30, 260, '#ffffff', .4); if (q > 2.6) { c.fillStyle = '#fff'; for (let k = 0; k < 50; k++) { c.globalAlpha = Math.min(1, (q - 2.6) * .6); circ(c, k * 71 % 360, ((k * 113 - cam * .08) % S.y1 + S.y1) % (S.y1 - S.y0) + S.y0, k % 6 ? .9 : 1.8); c.fill(); } c.globalAlpha = 1; }
      for (let k = 0; k < 8; k++) { const yy = ((k * 137 - cam * .3) % (S.H + 220) + S.H + 220) % (S.H + 220) - 120; sp?.draw(c, 'n0', k * 83 % 360, yy, 110 + k * 13 % 60, { a: .3 }); }
      const O = S.H * .62 - cam;
      for (const p of pl) { const a = p.y + O; if (a > S.H + 60 || a < S.y0 - 70) continue; const al = p.f ? clamp(1 - p.f * 2.2, 0, 1) : 1; sombra(c, p.x, a + 26, p.w * .5, 9, .22 * al, '#3a1060'); sp?.draw(c, p.k === 2 ? 'n2' : p.k === 1 ? 'n1' : 'n0', p.x, a + 9, p.w * 1.24, { a: al, sy: p.b ? 1 - p.b * .5 : 1 });
        if (p.s) sp?.draw(c, 'muelle', p.x + 14, a - 13 - (p.b ? 6 : 0), 32, { sy: p.b ? 1.35 : 1 }); if (p.j) { glow(c, p.x, a - 24, 34, '#fff3b0', .7); sp?.draw(c, 'cohete', p.x, a - 26, 52, { rot: Math.sin(t * 4) * .07 }); } }
      for (const f of foes) { const a = f.y + O + Math.sin(t * 4 + f.b) * 4; sombra(c, f.x, a + 26, 18, 6, .3, '#3a1060'); sp?.draw(c, 'b' + f.k, f.x, a, f.k ? 56 : 48, { rot: Math.sin(t * 3 + f.b) * .1, flip: x < f.x }); }
      const a = y + O, st = clamp(-vy / 1600, -.12, .2); c.save(); c.translate(x, a - 2); if (dead) c.rotate(t * 6); if (jet > 0) sp?.draw(c, 'cohete', -face * 13, 6, 46); c.rotate(clamp(vx / 1800, -.22, .22)); c.scale(face * (1 + squash * .28 - st * .6), 1 - squash * .3 + st); sp?.draw(c, 'zorro', 0, 0, 58); c.restore();
      if (t < 3) cartel(c, 'Arrastra a los lados', 180, S.H * .8);
    },
  });
  function die() { if (dead) return; dead = true; vy = Math.min(vy, -300); api.sfx.bad(); api.vib(40); S.shake(8); api.end({ score }); }
  reset(); S.bot = () => { const c = pl.filter(p => !p.f && p.y > y + 5 && p.y < y + 330).sort((a, b) => a.y - b.y)[0]; tx = c && vy > -100 ? c.x : x; }; return S.start();
};
