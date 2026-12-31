import { h, shuffle } from '../core/util.js';
import { avatar, podio } from '../core/juntos.js';
import { PROHIBIDAS } from '../data/grupo.js';
import { pantalla, boton, reloj, pasar } from '../core/grupo.js';
export default api => {
  const SEG = [45, 60, 90][api.opts.tpo], RON = 4, E = [{ n: 'Equipo Zorro', a: 0, c: '#F2452F' }, { n: 'Equipo Pingüino', a: 1, c: '#2F6BF5' }]; let m = shuffle([...PROHIBIDAS]), pts = [0, 0], turno = 0, rel = null, ant = null;
  const equipos = () => h('div.equipos', null, E.map((e, i) => h('div', { class: turno % 2 === i ? 'on' : '' }, avatar(api, e.a, 74), e.n.slice(7), h('b', null, pts[i]))));
  function portada() { api.theme('#F5821E', '#fff', '#DB4A2C'); pantalla(api, 'reunir', h('h2', null, turno ? `Ronda ${(turno >> 1) + 1} de ${RON}` : 'Haced dos equipos'), h('p', null, turno ? '' : 'Repartíos como queráis. Quien explica no puede decir la palabra ni las cuatro prohibidas.'), equipos(), ant && h('p', null, ant), h('div.gpie', null, boton(`Le toca al ${E[turno % 2].n}`, () => { api.sfx.ok(); pasar(api, E[turno % 2], { t: 'Explica alguien del', s: 'Coge el móvil. El otro equipo se pone detrás y vigila.', b: 'Empezar' }, juega); }, 'fuerte'))); }
  function juega() {
    const e = turno % 2, C = E[e].c; api.theme(C, '#fff', e ? '#1B2FA8' : '#A3164C'); let bien = 0, mal = 0, pas = 0, c = null; const n = h('b'), b = h('i'), bar = h('div.greloj', null, b), car = h('div.gcarta.abierta'), lista = [];
    const saca = () => { if (!m.length) m = shuffle([...PROHIBIDAS]); c = m.pop(); car.replaceChildren(h('div.frente', null, h('h3', null, c[0]), h('div.prohib', null, c[1].map(x => h('span', null, x))))); car.animate?.([{ transform: 'translateX(60px) rotate(5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,1.3,.4,1)' }); pinta(); }, pinta = () => { n.textContent = bien - mal; p2.textContent = pas < 3 ? `Paso (${3 - pas})` : 'Sin pasos'; p2.disabled = pas >= 3; }, vale = k => { if (api.paused) return; lista.push([c[0], k]); if (k > 0) { bien++; api.sfx.coin(); } else if (k < 0) { mal++; api.sfx.bad(); api.vib(50); } else { pas++; api.sfx.whoosh(); } saca(); };
    const p2 = boton('Paso', () => vale(0)); pantalla(api, 'juega', bar, h('p', null, 'Puntos de este turno: ', n), car, h('div.gpie', null, boton('¡Acertada!', () => vale(1), 'bien'), h('div.gpie.dos', null, p2, boton('Prohibida', () => vale(-1), 'mal')))); saca();
    rel = reloj(api, SEG, q => { b.style.transform = `scaleX(${q / SEG})`; bar.classList.toggle('prisa', q < 10); }, () => { api.sfx.horn(); api.vib(80); pts[e] += bien - mal; const ok = lista.filter(l => l[1] > 0).map(l => l[0]); ant = `${E[e].n}: ${bien - mal} ${Math.abs(bien - mal) === 1 ? 'punto' : 'puntos'}${ok.length ? `. ${ok.slice(0, 5).join(', ')}${ok.length > 5 ? '…' : ''}` : ''}`; turno++; if (turno >= RON * 2) { if (pts[0] === pts[1]) { ant += '. ¡Empate! Una ronda más.'; } else return acaba(); } portada(); });
  }
  const acaba = () => podio(api, pts, { nombres: E.map(e => e.n), caras: [0, 1], colores: E.map(e => e.c), title: `¡Gana el ${E[pts[0] > pts[1] ? 0 : 1].n}!`, delay: 300 });
  portada(); return { destroy() { rel?.para(); }, clock: false };
};
