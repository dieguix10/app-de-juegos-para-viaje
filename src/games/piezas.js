import { stage, rr, txt, glow, tablero, mez } from '../core/engine.js';
import { shuffle, clamp } from '../core/util.js';
const SH = { I: [[0, 1], [1, 1], [2, 1], [3, 1]], O: [[1, 0], [2, 0], [1, 1], [2, 1]], T: [[1, 0], [0, 1], [1, 1], [2, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[0, 0], [0, 1], [1, 1], [2, 1]], L: [[2, 0], [0, 1], [1, 1], [2, 1]] };
const COL = { I: ['#38C6FF'], O: ['#FFC21A'], T: ['#C25BFF'], S: ['#23CF85'], Z: ['#FF3D4A'], J: ['#5C82FF'], L: ['#FF8A1F'] };
const W = 10, H = 20, SZ = { I: 4, O: 0 };
export default api => {
  let B, cur, hold, held, bag = [], next = [], score = 0, lines = 0, lvl = [1, 5, 9][api.opts.ini], fall = 0, lock = 0, clear = null, dead = false, ax = 0, ay = 0, combo = 0, cs = 26, ox = 8, oy = 8, flash = [], b2b = false;
  B = Array.from({ length: H }, () => Array(W).fill(null));
  const draw7 = () => { if (!bag.length) bag = shuffle(Object.keys(SH)); return bag.pop(); };
  const cells = (p, x = p.x, y = p.y, b = p.b) => b.map(([a, d]) => [a + x, d + y]);
  const fits = c => c.every(([x, y]) => x >= 0 && x < W && y < H && (y < 0 || !B[y][x]));
  function spawn(k) { k ||= next.shift(); while (next.length < 3) next.push(draw7()); cur = { k, x: 3, y: k === 'I' ? -1 : 0, b: SH[k].map(c => c.slice()) }; fall = 0; lock = 0; if (!fits(cells(cur))) { cur.y--; if (!fits(cells(cur))) lose(); } }
  function lose() { dead = true; api.sfx.boom(); S.shake(10); api.end({ score, kv: [['filas', lines], ['nivel', lvl]] }); }
  function rot() { if (!cur || clear || dead || cur.k === 'O') return; const n = SZ[cur.k] || 3, b = cur.b.map(([x, y]) => [n - 1 - y, x]); for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [-2, 0], [2, 0], [0, -2]]) if (fits(cells(cur, cur.x + dx, cur.y + dy, b))) { cur.b = b; cur.x += dx; cur.y += dy; lock = 0; api.sfx.tap(); return; } }
  function mv(d) { if (!cur || clear || dead) return false; if (fits(cells(cur, cur.x + d))) { cur.x += d; lock = 0; api.sfx.tick(); return true; } return false; }
  function down(soft) { if (!cur || clear || dead) return false; if (fits(cells(cur, cur.x, cur.y + 1))) { cur.y++; fall = 0; if (soft) score++; return true; } return false; }
  function drop() { if (!cur || clear || dead) return; let n = 0; const c0 = cells(cur); while (down()) n++; score += n * 2; for (const [x, y] of c0) flash.push({ x, y, h: n, l: .18, c: COL[cur.k][0] }); S.shake(4); api.sfx.hit(); api.vib(); put(); }
  function doHold() { if (held || !cur || clear || dead) return; const k = cur.k; api.sfx.card(); if (hold) spawn(hold); else spawn(); hold = k; held = true; }
  function put() {
    for (const [x, y] of cells(cur)) { if (y < 0) return lose(); B[y][x] = cur.k; } api.sfx.place(); held = false; cur = null;
    const full = B.map((r, y) => r.every(Boolean) ? y : -1).filter(y => y >= 0);
    if (full.length) { clear = { ys: full, t: 0 }; const n = full.length, pts = [0, 100, 300, 500, 800][n] * lvl * (n === 4 && b2b ? 1.5 : 1) + combo * 50 * lvl; b2b = n === 4; score += Math.round(pts); lines += n; combo++; S.say(ox + W * cs / 2, oy + full[0] * cs, n === 4 ? '¡Cuádruple!' : '+' + Math.round(pts), '#fff', n === 4 ? 34 : 24); n === 4 ? (api.sfx.win(), S.shake(8)) : [0, 1, 2].slice(0, n).forEach(i => api.sfx.note(i + combo + 2)); api.vib(20);
      full.forEach(y => { for (let x = 0; x < W; x++) S.burst(ox + (x + .5) * cs, oy + (y + .5) * cs, COL[B[y][x]][0], 2, { sq: true, v: 160 }); });
      const nl = Math.max([1, 5, 9][api.opts.ini], 1 + Math.floor(lines / 10)); if (nl > lvl) { lvl = nl; api.toast('Nivel ' + lvl, 900); } } else { combo = 0; spawn(); }
    hud();
  }
  const hud = () => api.hud({ Puntos: score, Filas: lines, Nivel: lvl });
  const blk = (c, x, y, s, k, a = 1) => api.sp?.draw(c, k, x + s / 2, y + s / 2, s, { a });
  const S = stage(api, {
    resize(S) { cs = Math.min(26.5, (S.H - 16) / H); oy = (S.H - cs * H) / 2; ox = 10; },
    key(k, d) { if (d && (k === 'c' || k === 'Shift')) doHold(); }, swipe() {}, swipeMin: 1e9, space: drop,
    down() { ax = ay = 0; S.mv = false; }, tap() { if (!S.mv) rot(); },
    move(x, y, dx, dy, id, p) { ax += dx; ay += dy; while (Math.abs(ax) > 21) { S.mv = true; mv(Math.sign(ax)); ax -= Math.sign(ax) * 21; ay *= .4; } if (Math.abs(y - p.sy) > Math.abs(x - p.sx)) while (ay > 22) { S.mv = true; if (performance.now() - p.t > 190) { down(true); hud(); } ay -= 22; } },
    up(x, y, id, p) { const dt = performance.now() - p.t, dy = y - p.sy, dx = Math.abs(x - p.sx); if (dt < 260 && dy > 45 && dy > dx * 1.4) { S.mv = true; drop(); } else if (dt < 320 && dy < -40 && -dy > dx * 1.4) { S.mv = true; doHold(); } },
    update(dt) {
      flash = flash.filter(f => (f.l -= dt) > 0); if (dead) return;
      if (clear) { clear.t += dt; if (clear.t > .28) { B = B.filter((r, y) => !clear.ys.includes(y)); while (B.length < H) B.unshift(Array(W).fill(null)); clear = null; spawn(); } return; }
      if (!cur) return; const sp = Math.max(.045, .8 * Math.pow(.82, lvl - 1)); fall += dt; if (!fits(cells(cur, cur.x, cur.y + 1))) { lock += dt; if (lock > .5) put(); } else if (fall > sp) down();
    },
    draw(c, S) {
      const w = W * cs, h = H * cs, px = ox + w + 13, pw = 360 - px - 6;
      S.capa('mesa', cs, c => { glow(c, 40, 60, 240, '#7a6bff', .5); tablero(c, ox, oy, w, h, 10, '#5B4BFF', '#130E4E', 5); c.fillStyle = '#ffffff0b'; for (let x = 0; x < W; x += 2) c.fillRect(ox + x * cs, oy, cs, h); c.strokeStyle = '#ffffff10'; c.lineWidth = 1; c.beginPath(); for (let y = 1; y < H; y++) { c.moveTo(ox, oy + y * cs); c.lineTo(ox + w, oy + y * cs); } c.stroke(); for (const [y, hh, t] of [[oy - 2, 178, 'Siguientes'], [oy + 214, 64, 'Guardada']]) { c.fillStyle = '#130E4E99'; rr(c, px, y + 20, pw, hh, 16); c.fill(); c.strokeStyle = '#ffffff24'; c.lineWidth = 1.5; c.stroke(); txt(c, t, px + pw / 2, y + 9, 15, '#fff', { w: 700 }); } });
      B.forEach((r, y) => r.forEach((k, x) => { if (!k) return; const cl = clear?.ys.includes(y); if (cl) { const t = clear.t / .28; c.globalAlpha = 1 - t; glow(c, ox + (x + .5) * cs, oy + (y + .5) * cs, cs * (1 + t), '#ffffff', 1); c.fillStyle = '#fff'; rr(c, ox + x * cs, oy + y * cs + cs * t / 2, cs, cs * (1 - t), 4); c.fill(); c.globalAlpha = 1; } else blk(c, ox + x * cs, oy + y * cs, cs, k); }));
      for (const f of flash) { const y0 = oy + Math.max(0, f.y) * cs, hh = f.h * cs; if (hh < 1) continue; const g = c.createLinearGradient(0, y0, 0, y0 + hh); g.addColorStop(0, f.c + '00'); g.addColorStop(1, f.c); c.globalAlpha = Math.min(1, f.l * 4) * .7; c.fillStyle = g; c.fillRect(ox + f.x * cs + 1, y0, cs - 2, hh); c.globalAlpha = 1; }
      if (cur) { let g = 0; while (fits(cells(cur, cur.x, cur.y + g + 1))) g++; c.lineWidth = 2; if (g) for (const [x, y] of cells(cur, cur.x, cur.y + g)) if (y >= 0) { c.fillStyle = COL[cur.k][0] + '30'; rr(c, ox + x * cs + 2, oy + y * cs + 2, cs - 4, cs - 4, 6); c.fill(); c.strokeStyle = COL[cur.k][0] + 'b0'; c.stroke(); } for (const [x, y] of cells(cur)) if (y >= 0) blk(c, ox + x * cs, oy + y * cs, cs, cur.k, lock > .3 ? .8 : 1); }
      const mini = (k, y, a = 1) => { const s = 16, b = SH[k], mx = Math.max(...b.map(q => q[0])), mn = Math.min(...b.map(q => q[0])), my = Math.min(...b.map(q => q[1])); b.forEach(([x, z]) => blk(c, px + pw / 2 + (x - mn - (mx - mn + 1) / 2) * s, y + (z - my) * s, s, k, a)); };
      next.slice(0, 3).forEach((k, i) => mini(k, oy + 38 + i * 54)); if (hold) mini(hold, oy + 252, held ? .35 : 1);
      if (S.t < 7 && lines === 0) { c.globalAlpha = clamp(7 - S.t, 0, 1); [['Toca', 'girar'], ['Abajo', 'soltar'], ['Arriba', 'guardar']].forEach(([a, b], i) => { txt(c, a, px + pw / 2, oy + 306 + i * 42, 16, '#fff'); txt(c, b, px + pw / 2, oy + 322 + i * 42, 14, '#D8D4FF', { w: 600 }); }); c.globalAlpha = 1; } void mez;
    },
  });
  while (next.length < 3) next.push(draw7()); spawn(); hud(); const key = e => { if (S.paused) return; if (e.key === 'ArrowLeft') mv(-1); if (e.key === 'ArrowRight') mv(1); if (e.key === 'ArrowDown') { down(true); hud(); } if (e.key === 'ArrowUp') rot(); }; addEventListener('keydown', key);
  S.start(); const d = S.destroy; S.destroy = () => { removeEventListener('keydown', key); d(); }; S.bot = { mv, rot, drop }; return S;
};
