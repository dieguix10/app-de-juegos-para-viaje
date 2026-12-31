// Varios en el mismo móvil: colores, botones de cada persona, rondas y podio.
import { rr, circ, txt, mez, glow } from './engine.js';
import { h } from './util.js';
export const COL = ['#FF4A36', '#2F7BFF', '#1FB457', '#FFB40A'], NOM = ['Rojo', 'Azul', 'Verde', 'Amarillo'], PI = Math.PI;
/** Personaje i centrado en (x, y); size es el alto de un personaje normal */
export const cara = (api, c, i, x, y, size, o) => { const n = 'a' + i, f = api.ge?.f[n]; if (f) api.ge.draw(c, n, x, y, size * f[2] / 200, o); };
/** Personaje como elemento de la página */
export const avatar = (api, i, size = 64) => { const f = api.ge.f['a' + i], w = size * f[2] / 200; return h('span.av', { style: { width: size + 'px', height: size + 'px' } }, h('i', { style: { ...api.ge.css('a' + i, w), left: (size - w) / 2 + 'px', top: (size - w * f[3] / f[2]) / 2 + 'px' } })); };
/** Sitio de cada persona alrededor del móvil: abajo del derecho y arriba del revés */
export function sitios(n, S, alto = 88, m = 6) {
  const a = S.H - alto - m, W = 360 - m * 2, w = (360 - m * 3) / 2, f = (x, y, w, rot) => ({ x, y, w, h: alto, rot, cx: x + w / 2, cy: y + alto / 2 });
  return n === 2 ? [f(m, a, W, 0), f(m, m, W, PI)] : n === 3 ? [f(m, a, w, 0), f(m * 2 + w, a, w, 0), f(m, m, W, PI)] : [f(m, a, w, 0), f(m * 2 + w, a, w, 0), f(m * 2 + w, m, w, PI), f(m, m, w, PI)];
}
/** De quién es el dedo: cada persona manda en su lado o en su esquina entera */
export const deQuien = (n, S, x, y) => y > S.H / 2 ? (n > 2 && x > 180 ? 1 : 0) : n === 2 ? 1 : n === 3 ? 2 : x > 180 ? 2 : 3;
/** Botón grande con el personaje. fn pinta lo demás en coordenadas propias, ya girado */
export function boton(c, api, z, i, { on = false, off = false, pts = null, meta = 0, fn } = {}) {
  c.save(); c.translate(z.cx, z.cy); if (z.rot) c.rotate(z.rot); if (off) c.globalAlpha = .38; const w = z.w, H = z.h, y = -H / 2 + (on ? 5 : 0);
  if (on) glow(c, 0, 0, w * .62, COL[i], .8, H * .95); { const a = H - (on ? 5 : 0), p = on ? 3 : 9; c.fillStyle = mez(COL[i], '#1a0a38', .34); rr(c, -w / 2, y, w, a, 30); c.fill(); const g = c.createLinearGradient(0, y, 0, y + a); g.addColorStop(0, mez(COL[i], '#ffffff', on ? .42 : .24)); g.addColorStop(.6, COL[i]); c.fillStyle = g; rr(c, -w / 2, y, w, a - p, 30); c.fill(); c.strokeStyle = '#ffffff66'; c.lineWidth = 1.6; rr(c, -w / 2 + 1.6, y + 1.6, w - 3.2, a - p - 3.2, 28.5); c.stroke(); }
  if (fn) fn(c, w, H, on ? 4 : 0); else { cara(api, c, i, -w / 2 + 44, (on ? 4 : 0) - 2, 62); }
  if (pts != null) { if (meta && meta <= 7) { const g = Math.min(19, (w - 100) / meta), x0 = fn ? -g * (meta - 1) / 2 : 38 - g * (meta - 1) / 2; for (let k = 0; k < meta; k++) { c.fillStyle = k < pts ? '#fff' : '#00000030'; circ(c, x0 + k * g, on ? 2 : -3, g * .34); c.fill(); } } else txt(c, pts, fn ? 0 : w / 2 - 44, on ? 2 : -2, 44, '#fff', { w: 900 }); }
  c.restore();
}
/** Texto que se lee desde los dos lados del móvil */
export function aDosLados(c, S, s, size, col = '#fff', d = 46, borde = '#1B173099') { for (const r of [0, PI]) { c.save(); c.translate(180, S.H / 2); c.rotate(r); c.font = `900 ${size * .86}px Gabarito,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (borde) { c.lineWidth = size * .16; c.strokeStyle = borde; c.strokeText(s, 0, d); } c.fillStyle = col; c.fillText(s, 0, d); c.restore(); } }
/** Cuenta atrás y rondas. nueva() prepara la ronda; llama a r.gana(i) (o r.gana(-1) si es empate) */
export function rondas(api, S, { n, meta, nueva, alFinal }) {
  const r = { n, meta, pts: Array(n).fill(0), fase: 'cuenta', t: 0, num: 0, ult: -1,
    empieza() { r.num++; r.fase = 'cuenta'; r.t = 2.4; nueva(r); api.sfx.tick(); },
    paso(dt) { if (r.fase !== 'cuenta') return; const a = Math.ceil(r.t / .8); r.t -= dt; const b = Math.ceil(r.t / .8); if (b !== a) { if (b > 0) api.sfx.tick(); else { r.fase = 'juega'; api.sfx.ok(); r.ya = .5; } } },
    suma(i, k = 1) { r.pts[i] = Math.max(0, r.pts[i] + k); },
    gana(i, espera = 1500) { if (r.fase === 'fin') return; r.fase = 'pausa'; r.ult = i; if (i >= 0) { r.suma(i); api.sfx.stamp(); api.vib(30); } r.cierra(espera); },
    cierra(espera = 1500) { r.fase = 'pausa'; const m = Math.max(...r.pts), l = r.pts.flatMap((p, i) => p === m ? [i] : []); if (m >= meta && l.length === 1) { r.fase = 'fin'; api.sfx.horn(); alFinal?.(); podio(api, r.pts, { delay: espera }); } else api.after(espera, () => r.empieza()); },
    pinta(c) { if (r.fase === 'cuenta') { const k = Math.ceil(r.t / .8), f = 1 - (r.t / .8 - Math.floor(r.t / .8)); aDosLados(c, S, k > 0 ? k : '', 104 - f * 26, '#fff', 40, '#2A124Ccc'); } else if (r.ya > 0) { r.ya -= 1 / 60; aDosLados(c, S, '¡Ya!', 78, '#fff', 40, '#2A124Ccc'); } },
  }; return r;
}
/** Clasificación final de una partida entre varios */
export function podio(api, pts, { nombres = NOM, caras = pts.map((_, i) => i), colores = COL, unidad = ['punto', 'puntos'], title, text, delay = 1500, orden } = {}) {
  const o = orden || pts.map((_, i) => i).sort((a, b) => pts[b] - pts[a]), empate = pts[o[0]] === pts[o[1]] && !orden;
  api.end({ title: title || (empate ? '¡Empate!' : `¡Gana ${nombres[o[0]]}!`), text, delay, extra: h('ol.podio', null, o.map((i, k) => h('li', { style: { '--k': colores[i % colores.length] } }, h('b', null, empate && pts[i] === pts[o[0]] ? 1 : k + 1), avatar(api, caras[i], 46), h('span', null, nombres[i]), pts[i] != null && h('i', null, typeof pts[i] === 'string' ? pts[i] : `${pts[i]} ${pts[i] === 1 ? unidad[0] : unidad[1]}`)))) });
}
export const flecha = (c, x, y, r, a, col) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(r, 0); c.lineTo(-r * .55, -r * .85); c.quadraticCurveTo(-r * .15, 0, -r * .55, r * .85); c.closePath(); c.fill(); c.restore(); };
export { rr, circ, txt, mez };
