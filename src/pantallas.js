// Las pantallas de fuera del juego: Inicio, Juegos, Retos, Perfil y la ficha de cada juego.
import { h, $, fmt, mmss, today, rng, pick, shuffle, clamp } from './core/util.js';
import { app, saveApp, game, saveGame, getSave, putSave, wipe } from './core/store.js';
import { sfx, vib } from './core/audio.js';
import { GAMES, LINES, MODOS, byId, cuantos, line, goal } from './catalog.js';
import { icon } from './icons.js';
import { root, reduced, theme, isDark, chrome, cov, cvars, pic, mascota, nStars, total, stars, go, toast, sheet, horas } from './ui.js';
import { dailyList, streak } from './retos.js';
import { play } from './partida.js';
import { cargar } from './core/sprites.js';

let tab = 'inicio', query = ''; const pos = {};
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const abrir = g => e => { sfx.tap(); go(() => ficha(g), $('.cov', e.currentTarget)); };
const RITMO = { r: ['bolt', 'Rápido'], m: ['clock', 'Unos 10 min'], c: ['cup2', 'Con calma'] };

/* ── armazón ── */
function pantalla(k, ...kids) {
  tab = k; const v = h('div.view', { class: 'v-' + k }, kids);
  root.replaceChildren(v, tabs()); v.scrollTop = pos[k] || 0; v.addEventListener('scroll', () => { pos[k] = v.scrollTop; v.classList.toggle('bajo', v.scrollTop > 8); }, { passive: true });
  chrome(isDark() ? '#12111C' : '#F3F2FA'); return v;
}
function tabs() {
  const T = [['inicio', 'Inicio', 'home', home], ['juegos', 'Juegos', 'games', juegos], ['multi', 'Multijugador', 'users', multi], ['retos', 'Retos', 'cup', retos], ['perfil', 'Perfil', 'user', perfil]], i = T.findIndex(t => t[0] === tab), en = i => ({ '--x': i > 2 ? i + .45 : i, '--w': i === 2 ? 1.45 : 1 }); // la pestaña central es más ancha
  return h('nav.tabs', { style: en(i) }, h('i.luz'), T.map(([k, n, ic, f], j) => h('button', { 'aria-current': tab === k ? 'page' : null, onclick: () => { sfx.tap(); if (tab === k) { const v = $('.view', root); v?.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); return; } f(); const l = $('.tabs', root); if (l && !reduced) { const pon = i => Object.entries(en(i)).forEach(([k, v]) => l.style.setProperty(k, v)); pon(i); requestAnimationFrame(() => requestAnimationFrame(() => pon(j))); } } }, h('span', { html: icon(ic, tab === k) }), n)));
}
export const volver = () => ({ inicio: home, juegos, multi, retos, perfil })[tab]();
const cab = (t, ...der) => h('header.cab', null, h('h1', null, t), der);

/** Etiqueta con las personas que pueden jugar */
const gente = g => { const [a, b] = cuantos(g), t = b === 99 ? a + '+' : a === b ? a : a + '-' + b; return h('span.gente', { html: icon('users'), 'aria-label': `Para ${g.j || 2} jugadores` }, t); };
/** Tarjeta de un juego: ilustración, nombre y estrellas. Los de varias personas llevan su etiqueta */
function carta(g, clic) {
  const m = typeof clic === 'function'; return h('button.carta', { style: cvars(g.id), onclick: m ? clic : abrir(g), 'aria-label': g.n }, h('span.pic', null, pic(g.id), (m || g.l === 'amigos') && gente(g), getSave(g.id) && h('span.medias', { title: 'Partida a medias' }, h('i', { html: icon('play', true) }))), h('b', null, g.n), stars(nStars(g.id)));
}

/* ── inicio ── */
function destacados() {
  const r = rng(today() * 31 + 5), l = shuffle([...GAMES], r), ya = new Set(), out = [];
  for (const g of l) { if (out.length >= 7) break; const last = out[out.length - 1]; if (last && (last.l === g.l || cerca(cov(last.id).c, cov(g.id).c))) continue; if (ya.has(g.l) && ya.size < 6) continue; ya.add(g.l); out.push(g); }
  return out;
}
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const cerca = (a, b) => { const A = rgb(a), B = rgb(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) < 120; };
function carrusel(amb) {
  const L = destacados(), T = L.map(g => rgb(cov(g.id).t));
  const cards = L.map((g, i) => h('button.dest', { style: cvars(g.id), onclick: abrir(g), 'aria-label': g.n }, pic(g.id, true), i === 0 && h('span.sello', null, 'Juego del día'), h('span.pie', null, h('span', null, h('b', null, g.n), h('small', null, g.d)), h('i', { html: icon('play', true) }))));
  const rail = h('div.carril', null, cards), dots = h('div.puntos', { 'aria-hidden': 'true' }, L.map(() => h('i'))); let raf = 0;
  const pinta = () => {
    raf = 0; const w = cards[1].offsetLeft - cards[0].offsetLeft; if (!w) return; const x = clamp(rail.scrollLeft / w, 0, L.length - 1), a = Math.floor(x), b = Math.min(L.length - 1, a + 1), k = x - a;
    amb.style.setProperty('--amb', `rgb(${T[a].map((v, i) => Math.round(v + (T[b][i] - v) * k)).join()})`);
    cards.forEach((c, i) => { const d = clamp(i - x, -1, 1); c.style.setProperty('--d', d.toFixed(3)); }); [...dots.children].forEach((e, i) => e.classList.toggle('on', Math.round(x) === i));
  };
  rail.addEventListener('scroll', () => { pos.carril = rail.scrollLeft; raf ||= requestAnimationFrame(pinta); }, { passive: true });
  requestAnimationFrame(() => { if (pos.carril) rail.scrollLeft = pos.carril; pinta(); }); new ResizeObserver(() => { raf ||= requestAnimationFrame(pinta); }).observe(rail);
  amb.style.setProperty('--amb', cov(L[0].id).t); return [rail, dots];
}
function seguir() {
  const L = GAMES.filter(g => getSave(g.id) || game(g.id).last).sort((a, b) => (getSave(b.id) ? 1 : 0) - (getSave(a.id) ? 1 : 0) || game(b.id).last - game(a.id).last).slice(0, 10); if (!L.length) return null;
  const txt = g => { const st = game(g.id), n = Object.keys(st.levels).length; if (getSave(g.id)) return 'Partida a medias'; if (g.lv && g.id !== 'panal') return `Nivel ${Math.min(st.level + 1, g.lv)} de ${g.lv}`; void n; const s = nStars(g.id); return s ? `${s} de 3 estrellas` : `${st.plays} ${st.plays === 1 ? 'partida' : 'partidas'}`; };
  return [titulo('Sigue jugando'), h('div.fila', null, L.map(g => h('button.sigue', { style: cvars(g.id), onclick: abrir(g) }, pic(g.id), h('span', null, h('b', null, g.n), h('small', null, txt(g))), h('i', { html: icon('play', true) }))))];
}
const titulo = (t, act) => h('div.tit', null, h('h2', null, t), act);
function retosMini() {
  const L = dailyList(), done = app.days[today()] || 0, n = [0, 1, 2].filter(i => done >> i & 1).length;
  return h('button.rmini', { onclick: () => { sfx.tap(); retos(); } }, h('span.trio', null, L.map((x, i) => h('span', { class: done >> i & 1 ? 'ok' : '' }, pic(x.g.id), done >> i & 1 && h('i', { html: icon('check') })))), h('span.t', null, h('b', null, n === 3 ? 'Retos completados' : 'Retos de hoy'), h('small', null, n === 3 ? 'Mañana hay tres nuevos' : n ? `Te ${n === 2 ? 'queda 1' : 'quedan 2'}` : L.map(x => x.g.n).join(', '))), anillo(n / 3, n + '/3'));
}
const anillo = (k, t, s = 52) => h('span.anillo', { style: { width: s + 'px', height: s + 'px' }, html: `<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="22" fill="none" stroke="currentColor" stroke-opacity=".16" stroke-width="6"/><circle cx="26" cy="26" r="22" fill="none" stroke="var(--oro)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(138.2 * k).toFixed(1)} 200" transform="rotate(-90 26 26)" ${k ? '' : 'opacity="0"'}/></svg><b>${t}</b>` });

export function home() {
  const amb = h('div.amb');
  pantalla('inicio', amb,
    h('header.marca', null, mascota('hola', 46), h('h1', null, 'Recreo'), h('button.pastilla', { onclick: () => { sfx.tap(); perfil(); }, 'aria-label': `${total()} estrellas de ${GAMES.length * 3}` }, h('i', { html: icon('star', true) }), h('b', null, total()))),
    carrusel(amb),
    h('div.wrap', null, isIOS && !standalone() && !app.seen.install && h('button.aviso', { onclick: installSheet }, h('i', { html: icon('down') }), h('span', null, h('b', null, 'Instálala en tu iPhone'), h('small', null, 'Tendrá su icono y funcionará sin internet'))), retosMini()),
    seguir(), juntos(), estrenos(),
    LINES.filter(l => l.id !== 'amigos').map((l, i) => [titulo(l.n, h('button.todos', { onclick: () => { sfx.tap(); app.filter = l.id; saveApp(); pos.juegos = 0; juegos(); } }, 'Ver ' + GAMES.filter(g => g.l === l.id).length, h('i', { html: icon('next') }))), h('div.fila', null, orden(l.id).map(carta)), i === 1 && azar()]));
}
const todos = (f, n) => h('button.todos', { onclick: () => { sfx.tap(); app.filter = f; saveApp(); pos.juegos = 0; juegos(); } }, 'Ver ' + n, h('i', { html: icon('next') }));
/** Juegos recién llegados que aún no se han probado; la fila desaparece cuando ya se conocen */
function estrenos() { const N = GAMES.filter(g => g.nw && g.l !== 'amigos'), L = orden(null, N.filter(g => !game(g.id).plays)); return L.length > 2 && [titulo('Recién llegados', todos('nuevos', GAMES.filter(g => g.nw).length)), h('div.fila', null, L.map(carta))]; }
/** Los personajes asomándose */
function pandilla(e) { const G = cargar('gente'); return h('div.cara', { 'aria-hidden': 'true' }, [['a5', 74, -8], ['a1', 92, 0], ['a0', 108, 0], ['a2', 90, 0], ['a3', 72, 8]].map(([k, w, r], i) => h('i', { style: { ...G.css(k, w * e), '--r': r + 'deg', '--n': i } }))); }
/** Bloque especial: un móvil para todos */
function juntos() {
  return h('section.juntos', null, pandilla(1), h('div.tit', null, h('div', null, h('h2', null, 'Multijugador'), h('p', null, 'Un solo móvil para todos')), h('button.todos', { onclick: () => { sfx.tap(); pos.multi = 0; multi(); } }, 'Ver todos', h('i', { html: icon('next') }))), h('div.fila', null, orden('amigos').map(carta)));
}
/** Primero lo que aún no se ha probado, en un orden que cambia cada día */
function orden(l, L = GAMES.filter(g => g.l === l)) { const r = rng(today() + (l || 'nuevos').length * 97); return shuffle(L, r); }
function azar() {
  const b = (k, t, s) => h('button.tiempo', { class: 't-' + k, onclick: () => sorteo(GAMES.filter(g => g.t === k && g.l !== 'amigos')) }, h('i', { html: icon(RITMO[k][0], k === 'r') }), h('b', null, t), h('small', null, s));
  return h('div.wrap', null, h('div.elige', null, h('h2', null, '¿Cuánto rato tienes?'), h('p', null, 'Di el tiempo y te saco un juego.'), h('div.tres', null, b('r', '2 min', 'Algo rápido'), b('m', '10 min', 'Una partida'), b('c', 'Sin prisa', 'Para pensar'))));
}
function sorteo(L, abre = ficha) {
  sfx.whoosh(); const fin = pick(L); if (reduced) return abre(fin);
  const im = h('div.ruleta'), d = h('div.dimmer.centro', null, im); root.append(d); let i = 0; const q = shuffle([...L]).slice(0, 9).concat(fin);
  const f = () => { if (!d.isConnected) return; const g = q[i]; im.replaceChildren(h('div.gira', { style: cvars(g.id) }, pic(g.id), h('b', null, g.n))); sfx.tick(); if (++i < q.length) setTimeout(f, 55 + i * i * 2.6); else { im.firstChild.classList.add('fin'); sfx.ok(); setTimeout(() => { if (d.isConnected) go(() => abre(fin), $('.cov', im)); }, 520); } }; f();
}

/* ── todos los juegos ── */
const FILTROS = [['todos', 'Todos'], ['fav', 'Favoritos'], ['nuevos', 'Nuevos'], ...LINES.filter(l => l.id !== 'amigos').map(l => [l.id, l.n]), ['r', 'Rápidos'], ['c', 'Con calma']];
export function juegos() {
  if (!FILTROS.some(f => f[0] === app.filter)) app.filter = 'todos';
  const grid = h('div.listas'), n = h('span.cuenta');
  const ok = g => query ? norm(g.n + ' ' + g.d + ' ' + line(g.l).n).includes(norm(query)) : app.filter === 'todos' || (app.filter === 'fav' && game(g.id).fav) || (app.filter === 'nuevos' && g.nw) || app.filter === g.t || app.filter === g.l;
  const fill = () => { const L = GAMES.filter(ok); const A = L.filter(g => g.l !== 'amigos'), B = L.filter(g => g.l === 'amigos'), T = !query && app.filter === 'todos', sub = (t, k) => h('div.sub2', null, h('h2', null, t), h('span', null, k)); n.textContent = L.length; const R = Q => h('div.rejilla', null, Q.map(g => carta(g))); grid.replaceChildren(...[T && puerta(), A.length && B.length ? sub('Para una persona', A.length) : null, A.length ? R(A) : null, B.length && !T ? [sub('Multijugador', B.length), R(B)] : null].flat().filter(Boolean)); if (!L.length) grid.append(h('div.vacio', null, mascota('duda', 120), h('b', null, query ? 'No encuentro ese juego' : 'Aún no tienes favoritos'), h('p', null, query ? 'Prueba con otra palabra.' : 'Toca la estrella en la ficha de un juego y lo verás aquí.'))); };
  const chips = h('div.chips', null, FILTROS.map(([k, t]) => h('button.chip', { 'aria-pressed': String(app.filter === k), onclick: e => { sfx.tick(); app.filter = k; query = inp.value = ''; saveApp(); for (const b of chips.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); fill(); } }, t)));
  const inp = h('input', { id: 'buscar', type: 'search', value: query, placeholder: 'Buscar', autocomplete: 'off', 'aria-label': 'Buscar un juego', oninput: e => { query = e.target.value.trim(); fill(); } });
  fill(); pantalla('juegos', cab('Juegos', n), h('div.wrap', null, h('label.busca', { html: icon('search') }, inp)), h('div.pega', null, chips), h('div.wrap', null, grid));
  const a = $('[aria-pressed=true]', chips); requestAnimationFrame(() => { if (a) chips.scrollLeft = a.offsetLeft - chips.clientWidth / 2 + a.offsetWidth / 2; });
}

/** Entrada al apartado de varias personas desde la lista de juegos */
const puerta = () => h('button.puerta', { onclick: () => { sfx.tap(); pos.multi = 0; multi(); } }, h('span', null, h('b', null, 'Multijugador'), h('small', null, `${MODOS.flatMap(m => m[2]).length} juegos para varios`)), pandilla(.52), h('i', { html: icon('next') }));

/* ── multijugador ── */
let sois = 0;
export function multi() {
  const cabe = g => { const [a, b] = cuantos(g); return !sois || (sois === 5 ? b >= 5 : a <= sois && b >= sois); };
  /** Abre la ficha ya preparada para varias personas */
  const pon = g => ficha(g, false, getSave(g.id) ? null : g.two ? Object.fromEntries(g.o.flatMap(([k, , v]) => { const i = v.findIndex(x => /^Dos /.test(x)); return i < 0 ? [] : [[k, i]]; })) : sois > 1 && sois < 5 && g.o.some(o => o[0] === 'jug') ? { jug: sois - 2 } : null);
  const clic = g => e => { sfx.tap(); go(() => pon(g), $('.cov', e.currentTarget)); }, todosM = () => MODOS.flatMap(m => m[2]).map(id => byId[id]).filter(cabe);
  const lista = h('div.wrap.modos'), fill = () => lista.replaceChildren(...MODOS.map(([t, d, ids], i) => { const L = ids.map(id => byId[id]).filter(cabe); return L.length ? h('section', null, h('h2', null, t), h('p', null, d), h('div.rejilla', { class: i < 3 ? 'grande' : '' }, L.map(g => carta(g, clic(g))))) : null; }).filter(Boolean));
  const seg = h('div.sois', { role: 'group', 'aria-label': 'Cuántos sois' }, [[0, 'Todos'], [2, '2'], [3, '3'], [4, '4'], [5, '5 o más']].map(([k, t]) => h('button', { 'aria-pressed': String(sois === k), onclick: e => { sois = k; sfx.tick(); for (const b of seg.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); fill(); } }, t)));
  fill(); pantalla('multi', h('header.mhero', null, h('h1', null, 'Multijugador'), h('p', null, 'Un solo móvil para todos'), pandilla(.98)), h('div.wrap', null, h('div.cuantos', null, h('h3', null, '¿Cuántos sois?'), seg, h('button.btn', { onclick: () => sorteo(todosM(), pon) }, h('i', { html: icon('mezcla') }), 'Elige por nosotros'))), lista);
  chrome('#FF5C8A');
}

/* ── retos ── */
export function retos() {
  const L = dailyList(), done = app.days[today()] || 0, now = new Date(), s = streak(), n = [0, 1, 2].filter(i => done >> i & 1).length;
  const sem = []; for (let i = 6; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i); const m = app.days[today(d)] || 0, q = [0, 1, 2].filter(b => m >> b & 1).length; sem.push(h('div', { class: (i ? '' : 'hoy ') + 'q' + q }, h('i', { html: q ? icon(q === 3 ? 'star' : 'check', q === 3) : '' }), 'DLMXJVS'[d.getDay()])); }
  pantalla('retos', cab('Retos'),
    h('div.wrap', null,
      h('div.racha', null, h('div', null, h('span.num', null, s), h('b', null, s === 1 ? 'día seguido' : 'días seguidos'), h('p', null, s ? (done ? '¡Hoy ya cuenta!' : 'Haz un reto hoy para no perderla.') : 'Supera un reto y empieza tu racha.')), mascota(n === 3 ? 'fiesta' : 'hola', 124), h('div.sem', null, sem)),
      h('div.tit.in', null, h('h2', null, 'Hoy'), h('span.mut', null, now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }))),
      h('div.lista', null, L.map((x, i) => h('button.reto', { style: cvars(x.g.id), class: done >> i & 1 ? 'ok' : '', onclick: abrir(x.g) }, h('span.pic', null, pic(x.g.id)), h('span.t', null, h('small', null, line(x.g.l).n), h('b', null, x.g.n), h('span', null, x.t)), h('i', { html: icon(done >> i & 1 ? 'check' : 'play', !(done >> i & 1)) })))),
      h('p.nota', null, 'Mañana salen otros tres, siempre de categorías distintas.')), azar());
}

/* ── perfil y ajustes ── */
const RANGO = [[0, 'Recién llegado'], [5, 'Aficionado'], [15, 'Jugador fino'], [30, 'Experto'], [60, 'Maestro'], [100, 'Leyenda'], [150, 'Mito'], [GAMES.length * 3, 'Perfecto']];
let buscar = null; export const ponBuscar = f => { buscar = f; };
export let offline = false; export const ponOffline = () => { offline = true; const e = $('#off'); if (e) e.replaceChildren(...offTxt()); };
const offTxt = () => [h('i', { class: offline ? 'si' : '', html: icon(offline ? 'check' : 'down') }), h('span', null, offline ? 'Lista sin conexión' : 'Descargando', h('small', null, offline ? `Los ${GAMES.length} juegos están guardados en este móvil.` : 'serviceWorker' in navigator ? 'Espera unos segundos con internet.' : 'Este navegador no permite guardarla. Prueba en Safari.'))];
export function perfil() {
  const n = total(), pl = GAMES.filter(g => game(g.id).plays).length, tm = GAMES.reduce((s, g) => s + game(g.id).time, 0), w = GAMES.reduce((s, g) => s + game(g.id).wins, 0), r = RANGO.filter(x => x[0] <= n).pop(), sig = RANGO[RANGO.indexOf(r) + 1];
  const sw = (k, t, s, f) => { const b = h('span.sw', { role: 'switch', 'aria-checked': String(app[k]) }); return h('button.set', { onclick: () => { app[k] = !app[k]; b.setAttribute('aria-checked', String(app[k])); saveApp(); f?.(); sfx.ok(); } }, h('span', null, t, s && h('small', null, s)), b); };
  const th = h('div.seg', null, [['auto', 'Auto'], ['claro', 'Claro'], ['oscuro', 'Oscuro']].map(([k, t]) => h('button', { 'aria-pressed': String(app.theme === k), onclick: () => { app.theme = k; saveApp(); theme(); perfil(); } }, t)));
  pantalla('perfil', cab('Perfil'), h('div.wrap', null,
    h('div.rango', null, mascota(n >= 30 ? 'fiesta' : 'hola', 104), h('div', null, h('h2', null, r[1]), h('p', null, sig ? `Te faltan ${sig[0] - n} estrellas para ${sig[1]}` : `Tienes las ${GAMES.length * 3} estrellas`), h('div.barra', null, h('i', { style: { width: (sig ? (n - r[0]) / (sig[0] - r[0]) : 1) * 100 + '%' } })))),
    h('div.nums', null, [[n, `estrellas de ${GAMES.length * 3}`], [pl, 'juegos probados'], [w, w === 1 ? 'victoria' : 'victorias'], [horas(tm), 'jugando']].map(([a, b]) => h('div', null, h('b', null, a), h('small', null, b)))),
    h('div.tit.in', null, h('h2', null, 'Tus estrellas')),
    LINES.map(l => { const G = GAMES.filter(g => g.l === l.id), k = G.reduce((s, g) => s + nStars(g.id), 0); return h('details.col', { open: k > 0 }, h('summary', null, h('b', null, l.n), h('span', null, `${k} de ${G.length * 3}`), h('div.barra', null, h('i', { style: { width: k / G.length / 3 * 100 + '%' } }))), h('div.minis', null, G.map(g => h('button', { class: nStars(g.id) ? '' : 'no', 'aria-label': g.n, onclick: abrir(g) }, pic(g.id), stars(nStars(g.id)))))); }),
    h('div.tit.in', null, h('h2', null, 'Ajustes')),
    h('div.grupo', null, sw('sound', 'Sonido', 'El interruptor de silencio del iPhone también manda.'), sw('vib', 'Vibración', null, () => vib(15)), h('div.set', null, h('span', null, 'Aspecto'), th)),
    h('div.grupo', null, h('div.set.off', { id: 'off' }, offTxt()), h('button.set', { onclick: installSheet }, h('span', null, 'Instalar en el iPhone', h('small', null, 'Cómo ponerla en la pantalla de inicio')), h('i', { html: icon('next') })), h('button.set', { onclick: () => buscar ? buscar() : location.reload() }, h('span', null, 'Buscar actualización', h('small', null, `Tienes la versión ${VERSION}`)), h('i', { html: icon('down') }))),
    h('div.grupo', null, h('button.set', { onclick: borrar }, h('span', null, 'Borrar mi progreso'), h('i', { html: icon('trash') }))),
    h('p.nota', null, 'Todo se guarda solo en este dispositivo: sin cuentas, sin anuncios y sin enviar nada a ningún servidor.'),
    h('p.nota', null, 'Tipografía Gabarito (OFL). Banderas de country-flag-icons (MIT). Diccionario an-array-of-spanish-words (MIT) y frecuencias de FrequencyWords (CC BY-SA 4.0).')));
}
function borrar() { const s = sheet([h('h2', null, '¿Borrar todo?'), h('p.sub', null, 'Se pierden récords, estrellas, niveles y partidas a medias. No se puede deshacer.'), h('div.btns', null, h('button.btn.rojo', { onclick: () => { wipe(); location.reload(); } }, 'Borrar todo'), h('button.btn.alt', { onclick: () => s.remove() }, 'Conservarlo'))]); }
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => navigator.standalone === true || matchMedia('(display-mode:standalone)').matches;
function installSheet() {
  const li = (a, b) => h('li', null, h('b', null, a), h('span', null, b));
  const s = sheet([h('h2', null, 'Llévala en tu iPhone'), h('p.sub', null, 'Se instala desde Safari, sin App Store, y después funciona sin internet.'), h('ol.pasos', null, li('1', 'Abre esta página en Safari y espera a ver «Lista sin conexión» en Perfil.'), li('2', 'Toca Compartir (el cuadrado con la flecha hacia arriba).'), li('3', 'Elige «Añadir a pantalla de inicio» y confirma.'), li('4', 'Ábrela una vez desde el icono nuevo antes de quedarte sin internet.')), h('div.btns', null, h('button.btn', { onclick: () => { s.remove(); app.seen.install = 1; saveApp(); $('.aviso', root)?.remove(); } }, 'Entendido'))]);
}

/* ── ficha ── */
const marca = (g, st) => { const b = st.best[Object.values(st.opts).join()]; return b == null ? '—' : g.rec === 'time' ? mmss(b) : fmt(b); };
export function ficha(g, sinAnim, pre) {
  const st = game(g.id), C = cov(g.id); chrome(C.c);
  g.o.forEach(o => { st.opts[o[0]] ??= o[3]; if (st.opts[o[0]] >= o[2].length) st.opts[o[0]] = o[3]; });
  const antes = pre && { ...st.opts }; if (pre) Object.assign(st.opts, pre);
  const done = Object.keys(st.levels).length, isLv = g.lv && g.id !== 'panal'; let lev = clamp(st.level, 0, (g.lv || 1) - 1); const sv = getSave(g.id);
  const best = h('b'), pon = () => { best.textContent = marca(g, st); };
  const start = re => { sfx.ok(); if (isLv && !re) { st.level = lev; saveGame(g.id); } if (!re) putSave(g.id, null); play(g, { resume: re ? sv : null }); };
  const jugar = h('span'), lab = () => { jugar.textContent = isLv ? `Jugar nivel ${lev + 1}` : 'Jugar'; };
  const fav = h('button.redondo.der', { 'aria-label': 'Favorito', 'aria-pressed': String(!!st.fav), html: icon('star', st.fav), onclick: () => { st.fav = !st.fav; saveGame(g.id); fav.innerHTML = icon('star', st.fav); fav.setAttribute('aria-pressed', String(st.fav)); sfx.tap(); if (st.fav) toast('Guardado en favoritos'); } });
  const lv = isLv && h('div.levels', { role: 'group', 'aria-label': 'Niveles' }, Array.from({ length: g.lv }, (_, i) => h('button', { class: st.levels[i] ? 'ok' : '', 'aria-pressed': String(i === lev), onclick: e => { lev = i; for (const b of lv.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); sfx.tick(); lab(); } }, i + 1)));
  const hero = h('div.hero', null, pic(g.id, true), h('div.rot', null, h('h1', null, g.n), h('p', null, g.d)));
  const v = h('div.ficha', { style: cvars(g.id), class: sinAnim ? 'quieta' : '' }, hero,
    h('button.redondo.izq', { 'aria-label': 'Volver', html: icon('back'), onclick: () => { sfx.tap(); if (antes) Object.assign(st.opts, antes); go(volver); } }), fav,
    h('div.panel', null,
      h('div.meta', null, h('span', null, line(g.l).n), h('span', { html: icon(RITMO[g.t][0], g.t === 'r') }, RITMO[g.t][1]), (g.j || g.two) && h('span', { html: icon('users') }, g.j ? `${g.j} jugadores` : '1 o 2 jugadores')),
      h('div.goals', null, [0, 1, 2].map(i => h('div', { class: st.stamps[i] ? 'on' : '' }, h('i', { html: icon('star', true) }), h('span', null, goal(g, i)[0])))),
      isLv && h('section', null, h('h3', null, 'Niveles', h('small', null, `${done} de ${g.lv}`)), lv),
      g.o.map(([k, t, vs]) => { const s = h('div.seg', null, vs.map((n, i) => h('button', { 'aria-pressed': String(st.opts[k] === i), onclick: e => { st.opts[k] = i; saveGame(g.id); sfx.tick(); for (const b of s.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); pon(); } }, n))); return h('section', null, h('h3', null, t), s); }),
      st.plays > 0 && h('section', null, h('h3', null, 'Tus números'), h('div.nums', null, !isLv && !'wn'.includes(g.s[0][0]) && h('div', null, best, h('small', null, g.rec === 'max' ? 'récord' : 'mejor')), g.rec === 'time' && h('div', null, best, h('small', null, 'mejor tiempo')), h('div', null, h('b', null, st.plays), h('small', null, st.plays === 1 ? 'partida' : 'partidas')), st.wins > 0 && h('div', null, h('b', null, st.wins), h('small', null, st.wins === 1 ? 'victoria' : 'victorias')), h('div', null, h('b', null, horas(st.time)), h('small', null, 'jugando')))),
      h('section', null, h('h3', null, 'Cómo se juega'), h('ol.how', null, g.how.map((t, i) => h('li', null, h('b', null, i + 1), h('span', null, t)))))),
    h('div.foot', null, sv ? [h('button.btn.alt', { onclick: () => start(false) }, 'Nueva'), h('button.btn', { onclick: () => start(true) }, h('i', { html: icon('play', true) }), 'Continuar')] : h('button.btn', { onclick: () => start(false) }, h('i', { html: icon('play', true) }), jugar)));
  pon(); lab(); root.replaceChildren(v);
  if (!reduced) v.addEventListener('scroll', () => { const y = v.scrollTop; hero.style.setProperty('--y', clamp(y, -120, 600)); }, { passive: true });
  if (lv) { const b = lv.children[lev]; requestAnimationFrame(() => { lv.scrollLeft = b.offsetLeft - lv.clientWidth / 2; }); }
}
