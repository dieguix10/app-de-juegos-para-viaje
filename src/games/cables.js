import { stage, circ, rr, txt } from '../core/engine.js';
import { clamp } from '../core/util.js';
import LV from '../data/cables.js';
const COL = ['#F0483A', '#FFC629', '#4FB4FF', '#2BC384', '#FF8A2B', '#F76FA8', '#A071EE', '#E9E4F2', '#B07A45', '#17D6D0'];
export default api => {
  const [n, s] = LV[api.level], pr = s.match(/..../g).map(q => [parseInt(q.slice(0, 2), 36), parseInt(q.slice(2), 36)]), C = 344 / n, OX = 8; let oy = 0, paths = pr.map(() => []), cur = -1, moves = 0, done = false, t = 0, fin = {}, hist = []; api.theme('#17181F', '#fff');
  const end = c => pr.findIndex(p => p.includes(c)), own = c => paths.findIndex(p => p.includes(c)), cell = (x, y) => { const a = Math.floor((x - OX) / C), b = Math.floor((y - oy) / C); return a >= 0 && b >= 0 && a < n && b < n ? b * n + a : -1; }, linked = i => paths[i].length > 1 && pr[i].includes(paths[i][0]) && pr[i].includes(paths[i].at(-1)) && paths[i][0] !== paths[i].at(-1);
  const rs = api.resume?.s; if (rs) ({ paths, moves } = rs); const hud = () => { api.hud({ Nivel: api.level + 1, Unidos: `${pr.filter((_, i) => linked(i)).length}/${pr.length}`, Lleno: Math.round(paths.reduce((s, p) => s + (p.length > 1 ? p.length : 0), 0) / (n * n) * 100) + '%' }); if (!done) api.save({ s: { paths, moves } }); }; hud();
  function start(c) { if (done || c < 0) return; const e = end(c), o = own(c); if (e < 0 && o < 0) return; hist.push(paths.map(p => p.slice())); if (hist.length > 40) hist.shift(); cur = e >= 0 ? e : o; if (e >= 0) paths[cur] = [c]; else paths[cur] = paths[cur].slice(0, paths[cur].indexOf(c) + 1); moves++; api.sfx.tick(); }
  function go(c) {
    if (cur < 0 || c < 0) return; const p = paths[cur]; let last = p.at(-1), guard = 0; while (last !== c && guard++ < 12) { const x = last % n, y = last / n | 0, X = c % n, Y = c / n | 0, dx = X - x, dy = Y - y; const o = Math.abs(dx) >= Math.abs(dy) ? [[Math.sign(dx), 0], [0, Math.sign(dy)]] : [[0, Math.sign(dy)], [Math.sign(dx), 0]]; let ok = false; for (const [a, b] of o) { if (!a && !b) continue; const q = (y + b) * n + x + a; if (step(p, q)) { ok = true; break; } } if (!ok) return; last = p.at(-1); } hud(); if (pr.every((_, i) => linked(i)) && paths.reduce((s, p) => s + p.length, 0) === n * n) win(); else if (pr.every((_, i) => linked(i)) && !S.told) { S.told = 1; api.toast('Faltan casillas por ocupar'); }
  }
  function step(p, q) { const i = p.indexOf(q); if (i >= 0) { p.length = i + 1; return true; } if (linked(cur)) return false; const e = end(q); if (e >= 0 && e !== cur) return false; const o = own(q); if (o >= 0 && o !== cur) { paths[o] = paths[o].slice(0, paths[o].indexOf(q)); api.sfx.card(); } p.push(q); if (e === cur) { api.sfx.ok(); api.vib(15); fin[cur] = t; } else api.sfx.brick(p.length % 14); return true; }
  function win() { done = true; cur = -1; pr.forEach((_, i) => { fin[i] = t + i * .06; }); S.wake(1.5); api.end({ win: true, kv: [['trazos', moves]], delay: 900 }); }
  api.tools([{ icon: 'undo', label: 'Deshacer', on() { if (done || !hist.length) return; paths = hist.pop(); hud(); S.wake(); } }, { icon: 'restart', label: 'Reiniciar', on() { if (done) return; paths = pr.map(() => []); hist = []; hud(); S.wake(); } }]);
  const S = stage(api, {
    lazy: true, minH: 440, resize(S) { oy = (S.H - C * n) / 2; }, down(x, y) { start(cell(x, y)); }, move(x, y) { go(cell(x, y)); S.fx = x; S.fy = y; }, up() { if (cur >= 0 && paths[cur].length === 1) paths[cur] = []; cur = -1; hud(); }, update(dt) { t += dt; },
    draw(c, S) {
      c.fillStyle = '#17181F'; c.fillRect(-9, -9, 380, S.H + 20); c.fillStyle = '#20222C'; rr(c, OX - 4, oy - 4, C * n + 8, C * n + 8, 12); c.fill(); for (let i = 0; i < n * n; i++) { const x = OX + i % n * C, y = oy + (i / n | 0) * C, o = own(i); c.fillStyle = o >= 0 && paths[o].length > 1 ? COL[o] : '#2A2D3A'; c.globalAlpha = o >= 0 && paths[o].length > 1 ? .2 : 1; rr(c, x + 1.500, y + 1.500, C - 3, C - 3, 6); c.fill(); c.globalAlpha = 1; }
      const P = i => [OX + (i % n + .5) * C, oy + ((i / n | 0) + .5) * C]; c.lineCap = c.lineJoin = 'round'; paths.forEach((p, i) => { if (p.length < 2) return; const L = () => { c.beginPath(); p.forEach((q, k) => k ? c.lineTo(...P(q)) : c.moveTo(...P(q))); }; const k = fin[i] != null ? clamp(1 - (t - fin[i]) / .5, 0, 1) : 0; c.save(); c.translate(0, 2); c.strokeStyle = '#0006'; c.lineWidth = C * .36; L(); c.stroke(); c.restore(); c.strokeStyle = COL[i]; c.lineWidth = C * (.33 + (t >= (fin[i] ?? 1e9) ? k * .16 : 0)); L(); c.stroke(); c.strokeStyle = '#fff5'; c.lineWidth = C * .07; c.save(); c.translate(-C * .06, -C * .07); L(); c.stroke(); c.restore(); });
      pr.forEach((p, i) => p.forEach(q => { const [x, y] = P(q); c.fillStyle = COL[i]; circ(c, x, y, C * .33); c.fill(); c.fillStyle = '#17181F'; circ(c, x, y, C * .13); c.fill(); if (linked(i)) { c.fillStyle = '#fff'; circ(c, x, y, C * .1); c.fill(); } }));
    },
  });
  void txt; return S.start();
};
