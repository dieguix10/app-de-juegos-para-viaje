import { h, shuffle, rnd, irnd } from '../core/util.js';
import { avatar, podio } from '../core/juntos.js';
import { tone, noise } from '../core/audio.js';
import { COSAS, SILABAS } from '../data/grupo.js';
import { reunir, pantalla, boton, oscuro } from '../core/grupo.js';
const VID = 3;
export default api => {
  let J = [], vid = [], i = 0, orden = [], temas = shuffle([...COSAS]), sil = shuffle([...SILABAS]), id = 0, q = 0, tot = 1, u = 0, tic = 0; const viva = () => J.map((_, k) => k).filter(k => vid[k] > 0), vidas = k => h('div.vidas', { 'aria-label': `${vid[k]} vidas` }, Array.from({ length: VID }, (_, j) => h('i', { class: j < vid[k] ? 'on' : '' })));
  const reto = () => { const s = api.opts.modo === 1 || (api.opts.modo === 2 && Math.random() < .42); if (s) { if (!sil.length) sil = shuffle([...SILABAS]); return ['Una palabra que contenga', sil.pop()]; } if (!temas.length) temas = shuffle([...COSAS]); return ['Di una palabra del tema', temas.pop()]; };
  const sig = k => { do k = (k + 1) % J.length; while (vid[k] <= 0); return k; };
  function lista() { const p = J[i]; api.theme(p.c, '#fff', oscuro(p.c)); pantalla(api, 'pasar', h('p', null, 'Empieza'), h('div.ficha-j', null, avatar(api, p.a, 170)), h('h2', null, p.n), vidas(i), h('p', null, 'Verás un tema o una sílaba. Di algo que encaje y pasa el móvil. No vale repetir.'), h('div.gpie', null, boton('Encender la mecha', () => { api.sfx.shoot(); enciende(); }, 'fuerte'))); }
  function enciende() {
    const [a, b] = reto(); tot = q = rnd(16, 24) + Math.min(24, viva().length * rnd(3, 5)); u = performance.now(); tic = 0; const nom = h('h2'), cara = h('div.ficha-j'), W = Math.min(210, api.root.clientHeight * .3), bom = h('div.late', { style: { ...api.ge.css('bomba', W), backgroundRepeat: 'no-repeat', flex: 'none' } }), s = h('div.gcarta.abierta', { style: { maxHeight: '178px', minHeight: '140px' } }, h('div.frente', null, h('small', null, a), h('h3', { style: b.length < 5 ? { fontSize: '62px' } : b.length > 22 ? { fontSize: '30px' } : {} }, b)));
    const pinta = () => { const p = J[i]; api.theme(p.c, '#fff', oscuro(p.c)); nom.textContent = p.n; }; const pas = boton('¡Dicha! Pasar', () => { if (api.paused) return; i = sig(i); api.sfx.whoosh(); api.vib(10); pinta(); }, 'fuerte'); pas.style.minHeight = '92px'; pas.style.fontSize = '27px';
    pantalla(api, 'mecha', nom, s, h('div', { style: { flex: 1, display: 'grid', placeItems: 'center', minHeight: 0 } }, bom), h('div.gpie', null, pas)); pinta(); void cara;
    clearInterval(id); id = setInterval(() => { const n = performance.now(), dt = (n - u) / 1000; u = n; if (api.paused || api.over) return; q -= dt; tic -= dt; const k = 1 - q / tot; if (tic <= 0) { tic = k < .55 ? .8 : k < .8 ? .5 : k < .93 ? .28 : .15; tone(k > .8 ? 1400 : 980, .035, { type: 'square', v: .09 }); bom.style.animationDuration = tic + 's'; } if (q <= 0) { clearInterval(id); boom(b); } }, 50);
  }
  function boom(b) {
    api.sfx.boom(); noise(.9, { f: 500, to: 40, v: .5 }); api.vib(200); const k = i, p = J[k]; vid[k]--; const f = vid[k] <= 0; if (f) orden.unshift(k); api.theme('#F23B3B', '#fff', '#7A0F3C'); const e = pantalla(api, 'pasar', h('p', null, `Con «${b}»`), h('div.ficha-j', null, avatar(api, p.a, 180)), h('h2', null, '¡Bum!'), h('p', null, f ? `${p.n} se queda fuera.` : `${p.n} pierde una vida.`), vidas(k), h('div.gpie', null, boton('Seguir', () => { const v = viva(); if (v.length < 2) return acaba(); i = vid[k] > 0 ? k : sig(k); lista(); }, 'fuerte'))); e.animate?.([{ transform: 'translate(10px,-8px)' }, { transform: 'translate(-12px,6px)' }, { transform: 'translate(8px,8px)' }, { transform: 'translate(-5px,-4px)' }, { transform: 'none' }], { duration: 420 });
  }
  const acaba = () => { const o = [...viva(), ...orden]; podio(api, vid.map(v => v > 0 ? `${v} ${v === 1 ? 'vida' : 'vidas'}` : 'Fuera'), { orden: o, nombres: J.map(p => p.n), caras: J.map(p => p.a), colores: J.map(p => p.c), delay: 300 }); };
  api.theme('#F23B3B', '#fff', '#A3164C'); reunir(api, { min: 2, max: 12, titulo: '¿Quién se atreve?' }, l => { J = l; vid = J.map(() => VID); i = irnd(0, J.length - 1); lista(); });
  return { destroy() { clearInterval(id); }, clock: false, corta() { q = .05; } };
};
