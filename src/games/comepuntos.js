import { stage, txt, circ, glow, sombra, vgrad, cartel } from '../core/engine.js';
import { TAU, clamp } from '../core/util.js';
const HALF = ['##########', '#........#', '#o##.###.#', '#.........', '#.##.#.###', '#....#...#', '####.###.#', '   #.#    ', '####.# ##-', '    .  #  ', '####.# ###', '   #.#    ', '####.# ###', '#........#', '#.##.###.#', '#....#....', '#.##.#.###', '#........P', '#.##.###.#', '#o.#.....#', '##.#.#.###', '#....#...#', '#.######.#', '#.........', '##########'];
const M = HALF.map(r => r + [...r.slice(0, 9)].reverse().join('')), W = 19, R = M.length, C = 360 / W, DIR = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] };
const wall = (x, y) => { x = (x + W) % W; const c = M[y]?.[x]; return c === '#' || c === '-' || c === undefined; };
// distancias a la puerta para que los ojos vuelvan por el camino corto
const HOME = [9, 7], DM = (() => { const d = Array.from({ length: R }, () => Array(W).fill(99)), q = [HOME]; d[7][9] = 0; for (const [x, y] of q) for (const k in DIR) { const X = (x + DIR[k][0] + W) % W, Y = y + DIR[k][1]; if (!wall(X, Y) && d[Y][X] === 99) { d[Y][X] = d[y][x] + 1; q.push([X, Y]); } } return d; })();
const GC = ['#FF2F4A', '#FF7AC8', '#1FD0E0', '#FFB01F'], CORNER = [[17, 1], [1, 1], [17, 23], [1, 23]], FRU = ['#E8392B', '#FF7A2F', '#7B3FC4', '#17A66A'];
export default api => {
  let dots, left, pac, gh, lvl = 0, score = 0, lives = 3, want, fright = 0, chain = 0, clock = 0, scatter, state, st, oy = 0, fruit = null, eaten = 0, layer = null, mouth = 0;
  const hud = () => api.hud({ Puntos: score, Nivel: lvl, Vidas: lives });
  function level() { lvl++; dots = M.map(r => [...r].map(c => c === '.' ? 1 : c === 'o' ? 2 : 0)); left = dots.flat().filter(Boolean).length; eaten = 0; fruit = null; spawn(); hud(); }
  function spawn() { pac = { x: 9, y: 17, d: 'L', p: 0, mv: false }; want = 'L'; gh = GC.map((c, i) => ({ i, x: 9, y: 7, d: i % 2 ? 'R' : 'L', p: 0, s: i ? 'casa' : 'ok', w: [0, 2, 6, 10][i] / (1 + lvl * .12), hx: 9 + [0, 0, -1, 1][i] })); fright = 0; clock = 0; state = 'listos'; st = 1.8; }
  const step = (e, v, dt, pickDir) => { e.p += v * dt; while (e.p >= 1) { e.p -= 1; e.x = (e.x + DIR[e.d][0] + W) % W; e.y += DIR[e.d][1]; if (pickDir(e) === false) { e.p = 0; return; } } };
  const open = (e, d) => !wall(e.x + DIR[d][0], e.y + DIR[d][1]), opp = { L: 'R', R: 'L', U: 'D', D: 'U' };
  function pacAt(e) {
    const k = dots[e.y][e.x]; if (k) { dots[e.y][e.x] = 0; left--; eaten++; score += k === 2 ? 50 : 10; if (k === 2) { fright = Math.max(2, 7 - lvl * .45); chain = 0; for (const g of gh) if (g.s === 'ok') turnBack(g); api.sfx.ok(); api.vib(15); } else api.sfx.brick(eaten % 2 ? 0 : 3); if (eaten === 60 || eaten === 130) fruit = { t: 9, k: (lvl - 1) % 4 }; hud(); if (!left) { state = 'limpio'; st = 1.8; api.sfx.win(); } }
    if (fruit && e.x === 9 && e.y === 11) { score += 200 * lvl; S.say(180, oy + 11.5 * C, '+' + 200 * lvl, '#FFC629', 24); api.sfx.coin(); fruit = null; hud(); } if (open(e, want)) e.d = want; if (!open(e, e.d)) { e.mv = false; return false; }
  }
  const turnBack = g => { if (g.p > 0) { g.x = (g.x + DIR[g.d][0] + W) % W; g.y += DIR[g.d][1]; g.p = 1 - g.p; } g.d = opp[g.d]; };
  function ghAt(g) {
    if (g.s === 'ojos') { if (g.x === HOME[0] && g.y === HOME[1]) { g.s = 'casa'; g.w = 1.2; g.p = 0; return false; } let b = 99, d = g.d; for (const k in DIR) if (open(g, k)) { const v = DM[g.y + DIR[k][1]][(g.x + DIR[k][0] + W) % W]; if (v < b) { b = v; d = k; } } g.d = d; return; }
    const ops = Object.keys(DIR).filter(k => k !== opp[g.d] && open(g, k)); if (!ops.length) { g.d = opp[g.d]; return; } if (fright > 0 || Math.random() < Math.max(.02, .16 - lvl * .03)) { g.d = ops[Math.random() * ops.length | 0]; return; }
    let t = CORNER[g.i]; if (!scatter) { const [dx, dy] = DIR[pac.d], r = gh[0]; t = [[pac.x, pac.y], [pac.x + dx * 4, pac.y + dy * 4], [2 * (pac.x + dx * 2) - r.x, 2 * (pac.y + dy * 2) - r.y], Math.hypot(g.x - pac.x, g.y - pac.y) > 6 ? [pac.x, pac.y] : CORNER[3]][g.i]; } let b = 1e9; for (const k of ops) { const v = (g.x + DIR[k][0] - t[0]) ** 2 + (g.y + DIR[k][1] - t[1]) ** 2; if (v < b) { b = v; g.d = k; } }
  }
  const pos = e => [(e.x + DIR[e.d][0] * e.p + .5) * C, oy + (e.y + DIR[e.d][1] * e.p + .5) * C];
  function turn(d) { want = d; if (d === opp[pac.d] && pac.mv) turnBack(pac); else if (!pac.mv && open(pac, d)) { pac.d = d; pac.mv = true; } }
  const S = stage(api, {
    swipe: turn, swipeMin: 13, resize(S) { oy = Math.max(6, (S.H - R * C) / 2 - 14); layer = null; },
    update(dt) {
      if (state === 'listos') { if ((st -= dt) <= 0) { state = 'juego'; pac.mv = open(pac, pac.d); } return; } if (state === 'limpio') { if ((st -= dt) <= 0) level(); return; } if (state === 'muerto') { if ((st -= dt) <= 0) { if (lives > 0) spawn(); else state = 'fin'; } return; } if (state === 'fin') return; if (S.frz > 0) { S.frz -= dt; return; }
      clock += dt; const ph = clock % 27; scatter = ph < Math.max(2, 7 - lvl); fright -= dt; if (fruit && (fruit.t -= dt) <= 0) fruit = null; const v = 7.2 + Math.min(lvl, 8) * .22; if (pac.mv) { mouth += dt * 13; step(pac, v, dt, pacAt); if (!pac.mv) mouth = 1; } else if (open(pac, want)) { pac.d = want; pac.mv = true; }
      const [px, py] = pos(pac); for (const g of gh) { if (g.s === 'casa') { if ((g.w -= dt) <= 0) { g.s = 'ok'; g.x = 9; g.y = 7; g.p = 0; g.d = Math.random() < .5 ? 'L' : 'R'; } continue; } const tun = g.y === 9 && (g.x < 4 || g.x > 14); step(g, g.s === 'ojos' ? 15 : fright > 0 ? 4.2 : tun ? 4.2 : (6.1 + Math.min(lvl, 9) * .24 + (g.i === 0 && left < 40 ? .6 : 0)), dt, ghAt); if (g.s !== 'ok') continue; const [gx, gy] = pos(g); if (Math.hypot(gx - px, gy - py) < C * .7) { if (fright > 0) { chain++; const p = 100 * 2 ** chain; score += p; hud(); g.s = 'ojos'; S.say(gx, gy, '' + p, '#7CF0FF', 24); S.frz = .35; api.sfx.coin(); api.vib(20); } else { lives--; hud(); state = 'muerto'; st = 1.7; api.sfx.lose(); api.vib(50); S.shake(6); if (lives <= 0) api.end({ score, delay: 1700, kv: [['nivel', lvl]] }); return; } } }
    },
    draw(c, S) {
      const sp = api.sp, flash = state === 'limpio' && (st * 6 | 0) % 2 ? 1 : 0;
      S.capa('laberinto', flash, c => {
        const seg = new Path2D(); for (let y = 0; y < R; y++) for (let x = 0; x < W; x++) { if (M[y][x] !== '#') continue; const cx = (x + .5) * C, cy = oy + (y + .5) * C, f = (a, b) => M[y + b]?.[x + a] === '#'; seg.moveTo(cx, cy); seg.lineTo(cx, cy); if (f(1, 0)) { seg.moveTo(cx, cy); seg.lineTo(cx + C, cy); } if (f(0, 1)) { seg.moveTo(cx, cy); seg.lineTo(cx, cy + C); } }
        glow(c, 180, S.H * .45, 340, '#3f6bff', .45); c.lineCap = c.lineJoin = 'round'; const t = (w, col, dy) => { c.save(); c.translate(0, dy); c.strokeStyle = col; c.lineWidth = w; c.stroke(seg); c.restore(); };
        c.save(); c.shadowColor = '#02042c'; c.shadowBlur = 10 * S.k; c.shadowOffsetY = 6 * S.k; t(12, '#121C8C', 3); c.restore(); t(12, flash ? '#8FA8FF' : '#1B2CC4', 2); t(12, flash ? '#fff' : '#3557FF', -1); t(6, flash ? '#fff' : '#5C80FF', -2.2); t(1.8, flash ? '#fff' : '#C3D2FF', -3.6);
        c.lineWidth = 5; c.strokeStyle = '#C93F86'; c.beginPath(); c.moveTo(9 * C + 1, oy + 8.5 * C + 1.5); c.lineTo(10 * C - 1, oy + 8.5 * C + 1.5); c.stroke(); c.strokeStyle = '#FF9CCB'; c.beginPath(); c.moveTo(9 * C + 1, oy + 8.5 * C); c.lineTo(10 * C - 1, oy + 8.5 * C); c.stroke();
      });
      for (let y = 0; y < R; y++) for (let x = 0; x < W; x++) { const k = dots[y][x]; if (!k) continue; const X = (x + .5) * C, Y = oy + (y + .5) * C; if (k === 2) { const r = 6 + Math.sin(S.t * 7) * 1.1; glow(c, X, Y, 19, '#ffe9a8', .8); c.fillStyle = '#FFD24A'; circ(c, X, Y + .8, r); c.fill(); c.fillStyle = '#FFF4CF'; circ(c, X - 1, Y - 1, r * .72); c.fill(); } else { c.fillStyle = '#FFE7B8'; circ(c, X, Y, 2.300); c.fill(); } }
      if (fruit) { const X = 9.5 * C, Y = oy + 11.5 * C; glow(c, X, Y, 26, '#ffffff', .35); sp?.draw(c, 'z' + fruit.k % 5, X, Y - 1, 31, { rot: Math.sin(S.t * 4) * .12 }); }
      const [px, py] = pos(pac), dy = state === 'muerto' ? clamp(1 - st / 1.3, 0, 1) : 0; if (state !== 'fin' && dy < 1) { const k = dy ? 3 : state === 'listos' ? 1 : Math.min(3, Math.round(Math.abs(Math.sin(mouth)) * 3.2)); glow(c, px, py, 27, '#ff9a2f', .4); sp?.draw(c, 'm' + k, px, py - 1, 40 * (1 - dy), { rot: dy ? dy * 9 : { L: 0, R: 0, U: -Math.PI / 2, D: Math.PI / 2 }[pac.d], flip: pac.d === 'L' }); }
      if (!dy && state !== 'fin') for (const g of gh) { let X, Y; if (g.s === 'casa') { X = (g.hx + .5) * C; Y = oy + 9.5 * C + Math.sin(S.t * 5 + g.i) * 3; } else [X, Y] = pos(g); const bl = fright > 0 && g.s === 'ok', w = bl && fright < 1.8 && (S.t * 7 | 0) % 2, u = 35 / 2.4, b = Math.sin(S.t * 9 + g.i) * .7; Y += b; if (g.s !== 'ojos') { glow(c, X, Y + 2, 25, bl ? '#3a4dff' : GC[g.i], .38); sp?.draw(c, bl ? (w ? 'fb' : 'fa') : 'f' + g.i, X, Y, 35); } if (!bl) { const [dx, dY] = DIR[g.d]; for (const e of [-.33, .33]) { if (g.s === 'ojos') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(X + e * u, Y - .22 * u, 4, 4.700, 0, 0, TAU); c.fill(); } c.fillStyle = '#1B1766'; circ(c, X + e * u + dx * 1.600, Y - .22 * u + dY * 2, 2.300); c.fill(); c.fillStyle = '#fff'; circ(c, X + e * u + dx * 1.600 + .8, Y - .22 * u + dY * 2 - .9, .8); c.fill(); } } }
      if (state === 'listos') cartel(c, '¡Listos!', 180, oy + 11.5 * C, 17); for (let i = 0; i < lives - 1; i++) sp?.draw(c, 'm1', 24 + i * 28, oy + R * C + 18, 30);
    },
  });
  level(); S.bot = () => { if (Math.random() < .1) turn('LRUD'[Math.random() * 4 | 0]); }; void layer; return S.start();
};
