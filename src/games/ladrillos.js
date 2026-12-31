import { stage, rr, circ, txt, glow, sombra, vgrad, cartel, mez } from '../core/engine.js';
import { clamp, rnd, pick, TAU } from '../core/util.js';
const C = { a: '#FF3D3A', b: '#FFBF1A', c: '#FFFFFF', d: '#38A6FF', e: '#1FC77C', f: '#FF6FB5', g: '#9B5BFF', X: '#7A819C' };
const LV = [
  ['aaaaaaaaa', 'bbbbbbbbb', 'ccccccccc', 'ddddddddd'], ['...aaa...', '..abbba..', '.abbcbba.', 'abbcccbba', '.abbcbba.', '..abbba..', '...aaa...'],
  ['d.d.d.d.d', '.e.e.e.e.', 'd.d.d.d.d', '.e.e.e.e.', 'd.d.d.d.d', '.f.f.f.f.'], ['ggggggggg', 'g.......g', 'g.bbbbb.g', 'g.bXXXb.g', 'g.bbbbb.g', 'g.......g', 'ggg...ggg'],
  ['.aa...aa.', 'aaaa.aaaa', 'aaaaaaaaa', 'aafaaafaa', '.aaaaaaa.', '..aaaaa..', '...aaa...', '....a....'], ['eeeXeXeee', 'ddd.d.ddd', 'ccc.c.ccc', 'bbb.b.bbb', 'aaa.a.aaa', 'X.X...X.X'],
  ['..ddddd..', '.dcddcdd.', 'ddddddddd', '.fffffff.', '..f.f.f..', '.b..b..b.'], ['abcdefgab', 'bcdefgabc', 'cdXfgXbcd', 'defgabcde', 'efXabXdef', 'fgabcdefg'],
];
const PW = { M: ['#FF3D5E', '×3'], L: ['#2F7BFF', '↔'], R: ['#FF4FA0', '⇡'], S: ['#12B76A', '…'], V: ['#FFC21A', '+1'] };
export default api => {
  let lvl = 0, bricks, balls, caps, shots, px = 180, pw = 66, lives = 3, score = 0, stuck, wide = 0, laser = 0, slow = 0, lt = 0, dead = false, combo = 0, T = 34, PY;
  const hud = () => api.hud({ Puntos: score, Nivel: lvl + 1, Vidas: lives });
  const speed = () => (255 + Math.min(lvl, 14) * 13) * (slow > 0 ? .68 : 1);
  function build() { const m = LV[lvl % LV.length], hp2 = lvl >= LV.length; bricks = []; m.forEach((r, y) => [...r].forEach((k, x) => { if (k !== '.') bricks.push({ x: 9 + x * 38, y: T + y * 19, w: 36, h: 17, k, hp: k === 'X' ? 1e9 : hp2 && (x + y) % 2 ? 2 : 1, hit: 0 }); })); caps = []; shots = []; reset(); }
  function reset() { balls = [{ x: px, y: 0, vx: 0, vy: 0 }]; stuck = true; wide = laser = slow = 0; combo = 0; }
  function launch() { if (!stuck || dead) return; stuck = false; const a = rnd(-.5, .5) - Math.PI / 2; balls[0].vx = Math.cos(a) * speed(); balls[0].vy = Math.sin(a) * speed(); api.sfx.jump(); }
  function hit(b, d = 1) {
    b.hit = .12; if (b.k === 'X') { api.sfx.tick(); return; } b.hp -= d; if (b.hp > 0) { api.sfx.brick(2); return; }
    bricks.splice(bricks.indexOf(b), 1); combo++; const p = 10 * (lvl + 1) + combo * 2; score += p; S.burst(b.x + 18, b.y + 8, C[b.k], 8, { sq: true, r: 3.500 }); api.sfx.brick(combo); if (Math.random() < .15) caps.push({ x: b.x + 18, y: b.y + 8, k: pick([...'MLRSMLRSV']) }); hud();
    if (!bricks.some(b => b.k !== 'X')) { score += 200 * (lvl + 1); api.sfx.win(); api.confetti(); balls = []; stuck = false; S.next = 1.3; S.say(180, S.H / 2, 'Muro derribado', '#FFC629', 38); hud(); }
  }
  function power(k) {
    api.sfx.coin(); api.vib(); S.say(px, PY - 26, { M: 'Multibola', L: 'Pala larga', R: 'Láser', S: 'Bola lenta', V: 'Vida extra' }[k], '#fff', 22);
    if (k === 'M') { const n = []; for (const b of balls) { const a = Math.atan2(b.vy, b.vx), s = speed(); for (const d of [-.35, .35]) n.push({ x: b.x, y: b.y, vx: Math.cos(a + d) * s, vy: Math.sin(a + d) * s }); } balls = balls.concat(n).slice(0, 12); if (stuck) launch(); } if (k === 'L') wide = 14; if (k === 'R') laser = 9; if (k === 'S') slow = 9; if (k === 'V') lives++; hud();
  }
  const S = stage(api, {
    resize(S) { PY = S.H - 74; }, down() {}, move(x, y, dx) { px = clamp(px + dx * 1.25, pw / 2 + 4, 356 - pw / 2); }, tap: launch, key(k, d) { if (k === 'ArrowLeft') S.kd = d ? -1 : 0; if (k === 'ArrowRight') S.kd = d ? 1 : 0; }, step: 1 / 240,
    update(dt) {
      if (S.next) { S.next -= dt; if (S.next <= 0) { S.next = 0; lvl++; build(); hud(); } } if (dead) return; if (S.kd) px = clamp(px + S.kd * 420 * dt, pw / 2 + 4, 356 - pw / 2);
      pw += ((wide > 0 ? 104 : 66) - pw) * .04; wide -= dt; laser -= dt; slow -= dt; for (const b of bricks) if (b.hit > 0) b.hit -= dt;
      if (laser > 0 && (lt -= dt) <= 0) { lt = .32; shots.push({ x: px - pw / 2 + 6, y: PY }, { x: px + pw / 2 - 6, y: PY }); api.sfx.shoot(); }
      for (const s of shots) { s.y -= 520 * dt; const b = bricks.find(b => s.x > b.x && s.x < b.x + b.w && s.y > b.y && s.y < b.y + b.h); if (b) { hit(b); s.y = -99; } } shots = shots.filter(s => s.y > 0);
      for (const k of caps) { k.y += 118 * dt; if (k.y > PY - 8 && k.y < PY + 16 && Math.abs(k.x - px) < pw / 2 + 14) { power(k.k); k.y = 1e4; } } caps = caps.filter(k => k.y < S.H + 20);
      if (stuck) { balls[0].x = px; balls[0].y = PY - 8; return; }
      for (const b of balls) {
        const sp = speed(), m = Math.hypot(b.vx, b.vy) || 1; b.vx *= sp / m; b.vy *= sp / m; if (Math.abs(b.vy) < sp * .16) b.vy = Math.sign(b.vy || 1) * sp * .2;
        b.x += b.vx * dt; if (b.x < 7) { b.x = 7; b.vx = Math.abs(b.vx); api.sfx.tick(); } if (b.x > 353) { b.x = 353; b.vx = -Math.abs(b.vx); api.sfx.tick(); } let h = bricks.find(k => b.x > k.x - 6 && b.x < k.x + k.w + 6 && b.y > k.y - 6 && b.y < k.y + k.h + 6); if (h) { b.x -= b.vx * dt; b.vx *= -1; hit(h); }
        b.y += b.vy * dt; if (b.y < 7) { b.y = 7; b.vy = Math.abs(b.vy); api.sfx.tick(); } h = bricks.find(k => b.x > k.x - 6 && b.x < k.x + k.w + 6 && b.y > k.y - 6 && b.y < k.y + k.h + 6); if (h) { b.y -= b.vy * dt; b.vy *= -1; hit(h); }
        if (b.vy > 0 && b.y > PY - 7 && b.y < PY + 9 && Math.abs(b.x - px) < pw / 2 + 6) { const a = clamp((b.x - px) / (pw / 2), -1, 1) * 1.08 - Math.PI / 2; b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.y = PY - 8; combo = 0; api.sfx.place(); api.vib(5); }
      }
      const n = balls.length; balls = balls.filter(b => b.y < S.H + 12); if (n && !balls.length && !S.next) { lives--; hud(); S.shake(9); api.sfx.bad(); api.vib(40); if (lives <= 0) { dead = true; api.end({ score, kv: [['nivel', lvl + 1]] }); } else reset(); }
    },
    draw(c, S) {
      const sp = api.sp, sem = (c, n, x, y, w, h) => { const f = sp?.f[n]; if (f) c.drawImage(sp.img, f[0], f[1], f[2], f[3], x - w / 2, y - h / 2, w, h); }; glow(c, 60, S.H * .3, 280, '#ff7a5c', .5); glow(c, 320, S.H * .75, 260, '#7a3dff', .45);
      for (const b of bricks) { c.fillStyle = '#2a083033'; rr(c, b.x + 3, b.y + 6, b.w, b.h, 6); c.fill(); }
      for (const b of bricks) { const X = b.x + b.w / 2, Y = b.y + b.h / 2; sem(c, 'l' + b.k, X, Y, b.w * 1.035, b.h * 1.09); if (b.hp === 2) { c.fillStyle = '#ffffffd0'; for (const q of [-.28, 0, .28]) { circ(c, X + q * b.w, Y, 2.300); c.fill(); } } if (b.hit > 0) { c.globalAlpha = .75; c.fillStyle = '#fff'; rr(c, b.x, b.y, b.w, b.h, 6); c.fill(); c.globalAlpha = 1; } }
      for (const k of caps) { const [f, t] = PW[k.k]; glow(c, k.x, k.y, 28, f, .7); c.fillStyle = mez(f, '#2a0830', .3); rr(c, k.x - 18, k.y - 9, 36, 21, 10.5); c.fill(); c.fillStyle = vgrad(c, k.y - 10, k.y + 9, mez(f, '#ffffff', .35), f); rr(c, k.x - 18, k.y - 10, 36, 19, 9.5); c.fill(); txt(c, t, k.x, k.y, 16, k.k === 'V' ? '#1B1730' : '#fff'); }
      for (const s of shots) { glow(c, s.x, s.y + 6, 13, '#ff4fa0', .9, 20); c.fillStyle = '#FFE3F1'; rr(c, s.x - 2, s.y, 4, 14, 2); c.fill(); }
      sombra(c, px + 2, PY + 17, pw * .58, 10, .5); if (laser > 0) glow(c, px, PY + 6, pw * .7, '#ff4fa0', .5, 30); sem(c, laser > 0 ? 'palal' : 'pala', px, PY + 6.5, pw * 1.04, 21);
      for (const b of balls) { if (!stuck) for (let i = 1; i < 6; i++) { c.globalAlpha = .26 - i * .04; c.fillStyle = '#FFE9C7'; circ(c, b.x - b.vx * .008 * i, b.y - b.vy * .008 * i, 7 - i * .8); c.fill(); } c.globalAlpha = 1; glow(c, b.x, b.y, 18, '#ffffff', .5); sp?.draw(c, 'bola', b.x, b.y, 15.5); }
      if (stuck && !dead) cartel(c, 'Toca para lanzar', 180, PY - 60);
    },
  });
  build(); hud(); void TAU; S.bot = () => { if (stuck) launch(); const b = balls.filter(b => b.vy > 0).sort((a, b) => b.y - a.y)[0]; if (b) px = clamp(b.x + rnd(-20, 20), pw / 2, 360 - pw / 2); }; return S.start();
};
