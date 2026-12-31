import { stage, rr, circ, txt } from '../core/engine.js';
import { rng, clamp } from '../core/util.js';
// Genera un camino que recorre todas las casillas libres: parte de uno al azar y lo baraja por sus extremos.
function make(L) {
  const r = rng(L * 7717 + 5), w = clamp(3 + (L / 9 | 0), 3, 8), h = clamp(4 + (L / 8 | 0), 4, 10), want = Math.floor(w * h * (.72 + r() * .16)); let best = [];
  for (let k = 0; k < 60 && best.length < want; k++) { let p = [Math.floor(r() * w * h)]; const on = new Set(p); const nb = c => { const x = c % w, y = c / w | 0, o = []; if (x) o.push(c - 1); if (x < w - 1) o.push(c + 1); if (y) o.push(c - w); if (y < h - 1) o.push(c + w); return o; }; for (let i = 0; i < w * h * 40 && p.length < want; i++) { if (r() < .5) p.reverse(); const e = p.at(-1), o = nb(e), f = o.filter(c => !on.has(c)); if (f.length && r() < .92) { const c = f.sort((a, b) => nb(a).filter(q => !on.has(q)).length - nb(b).filter(q => !on.has(q)).length)[r() < .7 ? 0 : r() * f.length | 0]; p.push(c); on.add(c); } else { const c = o.filter(c => on.has(c) && c !== p.at(-2)); if (c.length) { const i = p.indexOf(c[r() * c.length | 0]); p = p.slice(0, i + 1).concat(p.slice(i + 1).reverse()); } } } if (p.length > best.length) best = p; }
  return { w, h, p: best };
}
const PAL = [['#FF6B57', '#FF8372', '#fff'], ['#1467E0', '#3C82EA', '#FFE27A'], ['#0B8A53', '#2BA36C', '#FFF3B8'], ['#7B3FC4', '#9460D4', '#FFC629'], ['#D6327A', '#E25A96', '#FFF']];
export default api => {
  const { w, h, p: sol } = make(api.level), [BG, CE, LN] = PAL[Math.floor(api.level / 5) % 5]; let C, ox, oy, path = [sol[0]], done = false, t = 0, hintN = 0; const S0 = new Set(sol); api.theme(BG, '#fff'); const hud = () => api.hud({ Nivel: api.level + 1, Casillas: `${path.length}/${sol.length}` }); hud();
  const cell = (x, y) => { const a = Math.floor((x - ox) / C), b = Math.floor((y - oy) / C); return a >= 0 && b >= 0 && a < w && b < h ? b * w + a : -1; }, adj = (a, b) => Math.abs(a % w - b % w) + Math.abs((a / w | 0) - (b / w | 0)) === 1;
  function go(c) { if (done || c < 0 || !S0.has(c)) return; const i = path.indexOf(c); if (i >= 0) { if (i < path.length - 1) { path.length = i + 1; api.sfx.tick(); hud(); } return; } if (!adj(path.at(-1), c)) return; path.push(c); api.sfx.brick(path.length % 14); hud(); if (path.length === sol.length) { done = true; S.wake(1.5); api.vib(20); api.end({ win: true }); } }
  api.tools([{ icon: 'restart', label: 'Reiniciar', on() { if (!done) { path = [sol[0]]; hud(); S.wake(); } } }, { icon: 'hint', label: 'Pista', on() { if (done) return; let i = 0; while (path[i] === sol[i] && i < path.length) i++; hintN = Math.min(Math.max(hintN, i) + 3, sol.length); path = sol.slice(0, Math.min(hintN, sol.length - 1)); hud(); S.wake(); } }]);
  const S = stage(api, {
    lazy: true, minH: 440, resize(S) { C = Math.min(340 / w, (S.H - 40) / h, 74); ox = (360 - C * w) / 2; oy = (S.H - C * h) / 2; }, down(x, y) { go(cell(x, y)); }, move(x, y, dx, dy) { const n = Math.ceil(Math.hypot(dx, dy) / (C * .4)) || 1; for (let i = 1; i <= n; i++) go(cell(x - dx + dx * i / n, y - dy + dy * i / n)); }, update(dt) { t += dt; },
    draw(c, S) {
      c.fillStyle = BG; c.fillRect(-9, -9, 380, S.H + 20); const g = C * .06; for (const q of S0) { const x = ox + q % w * C, y = oy + (q / w | 0) * C, on = path.includes(q); c.fillStyle = '#0002'; rr(c, x + g, y + g + 3, C - 2 * g, C - 2 * g, C * .2); c.fill(); c.fillStyle = on ? '#ffffff66' : CE; rr(c, x + g, y + g, C - 2 * g, C - 2 * g, C * .2); c.fill(); }
      const P = i => [ox + (i % w + .5) * C, oy + ((i / w | 0) + .5) * C]; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = LN; c.lineWidth = C * .36; c.beginPath(); path.forEach((q, i) => i ? c.lineTo(...P(q)) : c.moveTo(...P(q))); c.lineTo(...P(path.at(-1))); c.stroke(); const [a, b] = P(path[0]); c.fillStyle = LN; circ(c, a, b, C * .3); c.fill(); c.fillStyle = BG; circ(c, a, b, C * .14); c.fill(); if (!done && path.length > 1) { const [x, y] = P(path.at(-1)); c.fillStyle = BG; circ(c, x, y, C * .08); c.fill(); } if (api.level === 0 && path.length === 1) txt(c, 'Arrastra desde el punto', 180, oy + h * C + 34, 24, '#fff');
    },
  });
  S.bot = () => { if ((S.n = (S.n || 0) + 1) % 8 === 0 && path.length < sol.length) go(sol[path.length]); }; return S.start();
};
