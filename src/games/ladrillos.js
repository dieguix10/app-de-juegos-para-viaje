import { stage, rr, circ, txt } from '../core/engine.js';
import { clamp, rnd, pick, TAU } from '../core/util.js';
const C = { a: ['#F0483A', '#B8241A'], b: ['#FFC629', '#D99100'], c: ['#fff', '#CFC9DA'], d: ['#4FB4FF', '#1C78CC'], e: ['#2BC384', '#0F8A57'], f: ['#F76FA8', '#C92C72'], g: ['#9B6BE8', '#6334B0'], X: ['#8A8FA6', '#5B6078'] };
const LV = [
  ['aaaaaaaaa', 'bbbbbbbbb', 'ccccccccc', 'ddddddddd'], ['...aaa...', '..abbba..', '.abbcbba.', 'abbcccbba', '.abbcbba.', '..abbba..', '...aaa...'],
  ['d.d.d.d.d', '.e.e.e.e.', 'd.d.d.d.d', '.e.e.e.e.', 'd.d.d.d.d', '.f.f.f.f.'], ['ggggggggg', 'g.......g', 'g.bbbbb.g', 'g.bXXXb.g', 'g.bbbbb.g', 'g.......g', 'ggg...ggg'],
  ['.aa...aa.', 'aaaa.aaaa', 'aaaaaaaaa', 'aafaaafaa', '.aaaaaaa.', '..aaaaa..', '...aaa...', '....a....'], ['eeeXeXeee', 'ddd.d.ddd', 'ccc.c.ccc', 'bbb.b.bbb', 'aaa.a.aaa', 'X.X...X.X'],
  ['..ddddd..', '.dcddcdd.', 'ddddddddd', '.fffffff.', '..f.f.f..', '.b..b..b.'], ['abcdefgab', 'bcdefgabc', 'cdXfgXbcd', 'defgabcde', 'efXabXdef', 'fgabcdefg'],
];
const PW = { M: ['#E8392B', '×3'], L: ['#1467E0', '↔'], R: ['#D6327A', '⇡'], S: ['#0B8A53', '…'], V: ['#FFC629', '+1'] };
export default api => {
  let lvl = 0, bricks, balls, caps, shots, px = 180, pw = 66, lives = 3, score = 0, stuck, wide = 0, laser = 0, slow = 0, lt = 0, dead = false, combo = 0, T = 34, PY;
  api.theme('#2A1B55', '#fff'); const hud = () => api.hud({ Puntos: score, Nivel: lvl + 1, Vidas: lives });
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
      c.fillStyle = '#2A1B55'; c.fillRect(-12, -12, 390, S.H + 24); c.fillStyle = '#32215F'; for (let y = 0; y < S.H; y += 40) for (let x = (y / 40 % 2) * 40; x < 360; x += 80) c.fillRect(x, y, 40, 40);
      for (const b of bricks) { const [f, d] = C[b.k]; c.fillStyle = d; rr(c, b.x, b.y, b.w, b.h, 4); c.fill(); c.fillStyle = b.hit > 0 ? '#fff' : f; rr(c, b.x, b.y, b.w, b.h - 4, 4); c.fill(); if (b.hp === 2) { c.fillStyle = d; rr(c, b.x + 6, b.y + 5, b.w - 12, 3, 1.500); c.fill(); } if (b.k === 'X') { c.fillStyle = '#5B6078'; circ(c, b.x + 5, b.y + 6, 1.600); c.fill(); circ(c, b.x + b.w - 5, b.y + 6, 1.600); c.fill(); } }
      for (const k of caps) { c.fillStyle = PW[k.k][0]; rr(c, k.x - 16, k.y - 9, 32, 18, 9); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); txt(c, PW[k.k][1], k.x, k.y + .5, 15, k.k === 'V' ? '#17151C' : '#fff'); }
      c.fillStyle = '#FF7AB2'; for (const s of shots) { rr(c, s.x - 1.500, s.y, 3, 13, 1.500); c.fill(); }
      c.fillStyle = '#0005'; rr(c, px - pw / 2, PY + 4, pw, 13, 6.500); c.fill(); c.fillStyle = laser > 0 ? '#F76FA8' : '#FFC629'; rr(c, px - pw / 2, PY, pw, 13, 6.500); c.fill(); c.fillStyle = '#fff8'; rr(c, px - pw / 2 + 8, PY + 2.500, pw - 16, 3, 1.500); c.fill();
      for (const b of balls) { if (!stuck) for (let i = 1; i < 5; i++) { c.globalAlpha = .16 - i * .03; c.fillStyle = '#fff'; circ(c, b.x - b.vx * .008 * i, b.y - b.vy * .008 * i, 6 - i * .7); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#fff'; circ(c, b.x, b.y, 6.500); c.fill(); }
      if (stuck && !dead) txt(c, 'Toca para lanzar', 180, PY - 60, 24, '#fff');
    },
  });
  build(); hud(); void TAU; S.bot = () => { if (stuck) launch(); const b = balls.filter(b => b.vy > 0).sort((a, b) => b.y - a.y)[0]; if (b) px = clamp(b.x + rnd(-20, 20), pw / 2, 360 - pw / 2); }; return S.start();
};
