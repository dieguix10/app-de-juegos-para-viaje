// Juegos de grupo: quién juega, a quién le toca y el reloj del turno.
import { h } from './util.js';
import { app, saveApp } from './store.js';
import { icon } from '../icons.js';
import { avatar } from './juntos.js';
export const COLG = ['#FF4A36', '#2F7BFF', '#1FB457', '#F2A200', '#F2609B', '#8C3DFF', '#A0602F', '#5B5F86', '#6F86B8', '#0FA89A', '#A47BF0', '#3B3357'], ANI = ['Zorro', 'Pingüino', 'Rana', 'Pollo', 'Cerdo', 'Pulpo', 'Oso', 'Panda', 'Koala', 'Dragón', 'Conejo', 'Gato'];
export const pantalla = (api, cls, ...k) => { const e = h('div.corro', { class: cls }, k); api.root.replaceChildren(e); return e; };
export const boton = (t, on, cls = '', ic) => h('button.gbtn', { class: cls, onclick: e => { on(e); } }, ic && h('i', { html: icon(ic) }), t);
/** Lista de jugadores con nombre y personaje. Se recuerda entre juegos */
export function reunir(api, { min = 3, max = 12, titulo = '¿Quién juega?', boton: bt = 'Empezar' }, listo) {
  let G = (app.grupo || []).slice(0, max); const libre = () => { for (let i = 0; i < 12; i++) if (!G.some(p => p.a === i)) return i; return 0; }; while (G.length < min) { const a = libre(); G.push({ a, n: '' }); }
  const lista = h('div.jugs'), mas = boton('Añadir jugador', () => { if (G.length < max) { api.sfx.pop(G.length); G.push({ a: libre(), n: '' }); pinta(); lista.scrollTop = 1e4; } }, 'suave', 'mas'), go = boton(bt, () => { app.grupo = G.map(p => ({ a: p.a, n: p.n.trim() })); saveApp(); api.sfx.ok(); document.activeElement?.blur?.(); listo(G.map(p => ({ a: p.a, n: p.n.trim() || ANI[p.a], c: COLG[p.a] }))); }, 'fuerte');
  function pinta() { mas.disabled = G.length >= max; lista.replaceChildren(...G.map((p, i) => h('div.jug', { style: { '--k': COLG[p.a] } }, h('button.cambia', { 'aria-label': 'Cambiar personaje', onclick: () => { let a = p.a; do a = (a + 1) % 12; while (G.some((q, j) => j !== i && q.a === a)); p.a = a; api.sfx.tick(); pinta(); } }, avatar(api, p.a, 52)), h('input', { type: 'text', maxLength: 14, value: p.n, placeholder: ANI[p.a], autocomplete: 'off', autocapitalize: 'words', spellcheck: false, enterKeyHint: 'done', 'aria-label': `Nombre del jugador ${i + 1}`, oninput: e => { p.n = e.target.value; }, onkeydown: e => { if (e.key === 'Enter') e.target.blur(); } }), G.length > min && h('button.fuera', { 'aria-label': 'Quitar', html: icon('close'), onclick: () => { G.splice(i, 1); api.sfx.tap(); pinta(); } })))); }
  pinta(); pantalla(api, 'reunir', h('h2', null, titulo), h('p', null, 'Escribid los nombres o jugad con los personajes. Tocad uno para cambiarlo.'), lista, h('div.gpie', null, mas, go));
}
/** «Pásale el móvil a…»: tapa la pantalla con el color de quien toca */
export function pasar(api, p, { t = 'Pásale el móvil a', s = 'Que nadie más mire.', b = 'Ya lo tengo' } = {}, sigue) { api.theme(p.c, '#fff', mezcla(p.c)); api.sfx.whoosh(); pantalla(api, 'pasar', h('p', null, t), h('div.ficha-j', null, avatar(api, p.a, 190)), h('h2', null, p.n), h('p', null, s), h('div.gpie', null, boton(b, () => { api.sfx.ok(); sigue(); }, 'fuerte'))); }
const mezcla = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), d = [38, 8, 78]; return '#' + v.map((x, i) => Math.round(x * .62 + d[i] * .38).toString(16).padStart(2, '0')).join(''); };
export const oscuro = mezcla;
/** Reloj que respeta la pausa. tic(segundos que quedan) y fin() */
export function reloj(api, seg, tic, fin) { let q = seg, u = performance.now(), v = true, s = Math.ceil(seg); const id = setInterval(() => { const n = performance.now(); if (!v) return; if (!api.paused && !api.over) { q -= (n - u) / 1000; const k = Math.ceil(q); if (k !== s) { s = k; if (k <= 5 && k > 0) api.sfx.tick(); } tic(Math.max(0, q)); if (q <= 0) { v = false; clearInterval(id); fin(); } } u = n; }, 100); tic(q); return { para() { v = false; clearInterval(id); }, get q() { return q; } }; }
/** Marcador entre rondas */
export function marcador(api, J, pts, { titulo = 'Así vais', texto, boton: b = 'Seguir', extra }, sigue) { api.theme('#5B2CF0', '#fff', '#2E1296'); const o = J.map((_, i) => i).sort((a, c) => pts[c] - pts[a]); pantalla(api, 'marcador', h('h2', null, titulo), texto && h('p', null, texto), extra, h('ol.podio.claro', null, o.map((i, k) => h('li', { style: { '--k': J[i].c } }, h('b', null, k + 1), avatar(api, J[i].a, 46), h('span', null, J[i].n), h('i', null, pts[i])))), h('div.gpie', null, boton(b, () => { api.sfx.ok(); sigue(); }, 'fuerte'))); }
