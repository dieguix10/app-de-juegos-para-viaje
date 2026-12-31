import { h, $, fmt, mmss, today, rng, pick, shuffle, clamp, TAU, rnd } from './core/util.js';
import { app, saveApp, game, saveGame, getSave, putSave, wipe } from './core/store.js';
import { sfx, unlock, vib } from './core/audio.js';
import { GAMES, LINES, byId, line, goal } from './catalog.js';
import { art, artBg, icon } from './art.js';
import { scenery } from './core/scenery.js';
import RUN from './games/index.js';

const root = $('#app'), reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mq = matchMedia('(prefers-color-scheme:dark)');
let tab = 'juegos', scn = null, current = null, scrollY = 0, query = '';

/* ── tema ── */
function theme() { const d = app.theme === 'oscuro' || (app.theme === 'auto' && mq.matches); document.documentElement.classList.toggle('dark', d); }
mq.addEventListener?.('change', theme); theme();
const meta = $('meta[name=theme-color]'), chrome = c => { meta.content = c; };
addEventListener('pointerdown', unlock, true); addEventListener('touchend', unlock, true); addEventListener('keydown', unlock, true);
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

/* ── piezas de interfaz ── */
export function toast(t, ms = 1900, act) { $('.toast', root)?.remove(); const e = h('div.toast', { role: 'status', onclick: act, class: act ? 'act' : '' }, t); root.append(e); setTimeout(() => e.remove(), ms); }
export function sheet(content, { close, host = root } = {}) {
  const d = h('div.dimmer', { onclick: e => { if (e.target === d && close !== false) { d.remove(); close?.(); } } }, h('div.sheet', { role: 'dialog' }, content));
  host.append(d); return d;
}
function confetti() {
  if (reduced) return; const cv = h('canvas.confetti'); root.append(cv); const W = cv.width = cv.clientWidth, H = cv.height = cv.clientHeight, c = cv.getContext('2d');
  const cols = ['#E8392B', '#FFC629', '#1467E0', '#17A66A', '#F76FA8', '#7CCBF5'], P = Array.from({ length: 110 }, (_, i) => ({ x: W * (i % 2 ? .1 : .9), y: H * .62, vx: (i % 2 ? 1 : -1) * rnd(60, 430), vy: rnd(-820, -300), a: rnd(0, 6), w: rnd(-9, 9), s: rnd(4, 8), c: cols[i % 6] }));
  let l = 0; const f = t => { const dt = Math.min((t - (l || t)) / 1000, .04); l = t; c.clearRect(0, 0, W, H); let n = 0; for (const p of P) { p.vy += 900 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; if (p.y < H + 20) n++; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, Math.cos(p.a * 1.7)); c.fillStyle = p.c; c.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); c.restore(); } n ? requestAnimationFrame(f) : cv.remove(); }; requestAnimationFrame(f);
}
let uid = 0;
export function stampSvg(g, n, ts) {
  const c = n === 3 ? '#C88A00' : line(g.l).c, id = 'st' + (++uid), rot = n ? ((g.num * 37) % 25) - 12 : 0;
  if (!n) return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="2" stroke-dasharray="5 6"/><text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-family="Barlow Condensed" font-weight="800" font-size="30" fill="currentColor" fill-opacity=".28">${g.num}</text></svg>`;
  const d = new Date(ts || Date.now()), f = `${d.getDate()}·${d.getMonth() + 1}·${String(d.getFullYear()).slice(2)}`, name = g.n.toUpperCase();
  return `<svg viewBox="0 0 100 100"><g transform="rotate(${rot} 50 50)"><defs><path id="${id}" d="M50 50m-36.500 0a36.500 36.500 0 0 1 73 0"/><path id="${id}b" d="M50 50m-42 0a42 42 0 0 0 84 0"/><clipPath id="${id}c"><circle cx="50" cy="50" r="29"/></clipPath></defs><circle cx="50" cy="50" r="47" fill="${c}"/>${n > 1 ? `<circle cx="50" cy="50" r="44.500" fill="none" stroke="#fff" stroke-width="1.4"/>` : ''}${n > 2 ? `<circle cx="50" cy="50" r="31.500" fill="none" stroke="#FFE27A" stroke-width="2.500"/>` : `<circle cx="50" cy="50" r="30.500" fill="none" stroke="#fff" stroke-width="1.500"/>`}<g clip-path="url(#${id}c)"><svg x="21" y="21" width="58" height="58" viewBox="0 0 100 100">${art(g.id)}</svg></g><g font-family="Barlow Condensed" font-weight="800" fill="#fff"><text font-size="${name.length > 12 ? 8.500 : 10}" letter-spacing=".6"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${name}</textPath></text><text font-size="9" letter-spacing="1"><textPath href="#${id}b" startOffset="50%" text-anchor="middle">${f}</textPath></text></g></g></svg>`;
}
const nStamps = id => game(id).stamps.filter(Boolean).length;
const total = () => GAMES.reduce((s, g) => s + nStamps(g.id), 0);

function tile(g) {
  const n = nStamps(g.id), sv = getSave(g.id);
  return h('button.tile', { style: { '--c': line(g.l).c }, onclick: () => { sfx.tap(); ficha(g); }, 'aria-label': g.n },
    h('span.pic', { html: art(g.id) }), sv && h('span.cont', { html: icon('play', true), title: 'Partida a medias' }), h('b', null, g.n),
    h('span.marks', { 'aria-hidden': 'true' }, [0, 1, 2].map(i => h('i', { class: i < n ? 'on' : '' }))));
}

/* ── portada ── */
const FILTERS = [['todos', 'Todos'], ['fav', 'Favoritos'], ['dos', 'Dos jugadores'], ['r', 'Rápidos'], ['c', 'Con calma']];
const VEH = [['tren', 'Tren'], ['avion', 'Avión'], ['coche', 'Coche'], ['barco', 'Barco']];
function tripInfo() {
  const t = app.trip; if (!t) return null; const now = Date.now(), left = t.end - now, k = clamp((now - t.start) / (t.end - t.start), 0, 1);
  const m = Math.ceil(left / 60000), hh = Math.floor(m / 60), e = new Date(t.end);
  return { k, over: left <= 0, left: hh ? `${hh} h ${m % 60} min` : `${m} min`, at: `${e.getHours()}:${String(e.getMinutes()).padStart(2, '0')}` };
}
function tripStrip() {
  const i = tripInfo(), v = app.vehicle;
  if (!i) return h('button.trip', { onclick: tripSheet }, h('span.row', null, h('b', null, '¿Cuánto dura tu viaje?'), h('span', null, 'Ponlo aquí')), h('span.rail', { style: { display: 'block' } }, h('em', { style: { left: '15px' }, html: icon(v) })));
  return h('button.trip', { onclick: tripSheet }, h('span.row', null, h('b', null, i.over ? 'Has llegado. ¿Otro viaje?' : `Quedan ${i.left}`), h('span', null, i.over ? '' : `Llegas a las ${i.at}`)),
    h('span.rail', { style: { display: 'block' } }, h('i', { style: { width: i.k * 100 + '%' } }), h('em', { style: { left: `calc(15px + (100% - 30px) * ${i.k})` }, html: icon(v) })));
}
function tripSheet() {
  let H = 2, M = 0, v = app.vehicle; if (app.trip && app.trip.end > Date.now()) { const m = Math.max(5, Math.round((app.trip.end - Date.now()) / 300000) * 5); H = Math.floor(m / 60); M = m % 60; }
  const out = h('div.score', { style: { textAlign: 'center' } }), arr = h('p.sub', { style: { textAlign: 'center' } });
  const upd = d => { let m = clamp(H * 60 + M + d, 5, 24 * 60); H = Math.floor(m / 60); M = m % 60; out.textContent = `${H} h ${String(M).padStart(2, '0')}`; const e = new Date(Date.now() + m * 60000); arr.textContent = `Llegarás a las ${e.getHours()}:${String(e.getMinutes()).padStart(2, '0')}`; };
  const vs = h('div.seg', null, VEH.map(([k, n]) => h('button', { 'aria-pressed': String(k === v), onclick: e => { v = k; for (const b of vs.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, n)));
  const b = (t, d) => h('button.btn.alt.sm', { onclick: () => { sfx.tick(); upd(d); } }, t);
  const s = sheet([h('h2', null, 'Tu viaje'), h('p.sub', null, 'La ventanilla te dirá cuánto queda.'), h('div', { style: { height: '16px' } }), vs, out, arr,
    h('div.btns', null, h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '8px' } }, b('−1 h', -60), b('−5', -5), b('+5', 5), b('+1 h', 60)),
      h('button.btn', { onclick: () => { app.vehicle = v; app.trip = { start: Date.now(), end: Date.now() + (H * 60 + M) * 60000 }; saveApp(); s.remove(); sfx.horn(); home(); } }, 'En marcha'),
      h('button.btn.alt.sm', { onclick: () => { app.vehicle = v; app.trip = null; saveApp(); s.remove(); home(); } }, app.trip ? 'Quitar el viaje' : 'Solo cambiar el paisaje'))]);
  upd(0);
}
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => navigator.standalone === true || matchMedia('(display-mode:standalone)').matches;
function installSheet() {
  const li = (a, b) => h('div.newst', null, h('b', { style: { font: '800 34px var(--cond)', width: '30px', textAlign: 'center' } }, a), h('div', null, b));
  const s = sheet([h('h2', null, 'Llévala en tu iPhone'), h('p.sub', null, 'Se instala desde Safari, sin App Store, y después funciona en modo avión.'), li('1', 'Abre esta página en Safari y espera a ver «Lista sin conexión» en Ajustes.'), li('2', 'Toca Compartir (el cuadrado con la flecha hacia arriba).'), li('3', 'Elige «Añadir a pantalla de inicio» y confirma.'), li('4', 'Ábrela una vez desde el icono nuevo antes de quedarte sin internet.'), h('div.btns', null, h('button.btn', { onclick: () => { s.remove(); app.seen.install = 1; saveApp(); home(); } }, 'Entendido'))]);
}

function match(g) { const f = app.filter; if (query) return norm2(g.n + ' ' + g.d).includes(norm2(query)); return f === 'todos' || (f === 'fav' && game(g.id).fav) || (f === 'dos' && g.two) || f === g.t; }
const norm2 = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function home() {
  leave(); tab = 'juegos'; chrome('#D9261C');
  const cv = h('canvas', { 'aria-label': 'Paisaje que pasa por la ventanilla', role: 'img' });
  const win = h('button.win', { class: app.vehicle, style: { display: 'block', width: '100%' }, onclick: () => { sfx.horn(); scn?.boost(); }, 'aria-label': 'Ventanilla. Toca para tocar la bocina' }, cv);
  const list = h('div');
  const recent = GAMES.filter(g => game(g.id).last || getSave(g.id)).sort((a, b) => game(b.id).last - game(a.id).last).slice(0, 8);
  const strip = h('div', null, tripStrip());
  const chips = h('div.chips', null, FILTERS.map(([k, n]) => h('button.chip', { 'aria-pressed': String(app.filter === k), onclick: e => { app.filter = k; query = ''; inp.value = ''; saveApp(); for (const b of $('.chips', v).children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); fill(); } }, n)));
  const inp = h('input', { id: 'buscar', type: 'search', placeholder: 'Buscar un juego', autocomplete: 'off', 'aria-label': 'Buscar un juego', style: { width: '100%', height: '46px', borderRadius: '23px', border: 0, background: 'var(--soft)', padding: '0 18px', outline: 'none', userSelect: 'text', webkitUserSelect: 'text' }, oninput: e => { query = e.target.value.trim(); fill(); } });
  function fill() {
    const out = [];
    if (recent.length && app.filter === 'todos' && !query) out.push(h('div.sec', null, h('h2', null, 'Sigue jugando')), h('div.rowx', null, recent.map(tile)));
    for (const l of LINES) { const gs = GAMES.filter(g => g.l === l.id && match(g)); if (gs.length) out.push(h('div.sec', { style: { '--c': l.c } }, h('span.dot'), h('h2', null, l.n), h('small', null, l.d)), h('div.grid', null, gs.map(tile))); }
    if (!out.length) out.push(h('p.empty', null, query ? 'Ningún juego se llama así.' : 'Marca juegos con la estrella y los tendrás aquí.'));
    list.replaceChildren(...out);
  }
  const v = h('div.view', null,
    h('div.cabin', null, h('div.wrap', null, h('div.top', null, h('h1', null, 'Ventanilla'), h('button.pill', { onclick: () => passport(), 'aria-label': 'Sellos del pasaporte', html: icon('pass') + total() + ' / 150' })), win, strip)),
    h('div.wrap', null,
      isIOS && !standalone() && !app.seen.install && h('button.newst', { style: { width: '100%', textAlign: 'left', marginTop: '16px' }, onclick: installSheet }, h('div', { html: icon('down') }), h('div', null, 'Instálala para jugar sin internet', h('small', null, 'Tres toques desde Safari'))),
      chips, h('div', { style: { padding: '10px 0 0' } }, inp), list));
  fill(); root.replaceChildren(v, tabs()); v.scrollTop = scrollY; v.addEventListener('scroll', () => { scrollY = v.scrollTop; scrollY > 420 ? scn.stop() : scn.start(); }, { passive: true });
  scn = scenery(cv, () => app.vehicle, reduced); scn.start();
  const iv = setInterval(() => { if (!strip.isConnected) return clearInterval(iv); strip.replaceChildren(tripStrip()); }, 20000);
}
function leave() { scn?.stop(); scn = null; }
function tabs() {
  const T = [['juegos', 'Juegos', 'games', home], ['hoy', 'Hoy', 'day', daily], ['pasaporte', 'Pasaporte', 'pass', passport], ['ajustes', 'Ajustes', 'gear', settings]];
  return h('nav.tabs', null, T.map(([k, n, i, f]) => h('button', { 'aria-current': tab === k ? 'page' : null, onclick: () => { sfx.tap(); if (tab === k && k === 'juegos') scrollY = 0; f(); } }, h('span', { html: icon(i) }), n)));
}

/* ── retos del día ── */
function dailyList(d = today()) {
  const r = rng(d * 7 + 13), ls = shuffle(LINES.map(l => l.id), r).slice(0, 3);
  return ls.map((l, i) => {
    const g = pick(GAMES.filter(g => g.l === l && g.id !== 'minigolf'), r); const k = g.s[0][0];
    if (g.lv && k === 'l') return { g, t: 'Completa un nivel', f: x => x.win };
    if (k === 'p') { const j = i === 2 ? 1 : 0; const [t, f] = goal(g, j); return { g, t, f }; }
    if (k === 'f') { const [t, f] = goal(g, 0); return { g, t, f }; }
    return { g, t: 'Gana una partida', f: x => x.win };
  });
}
function streak() { let n = 0; const d = new Date(); if (!app.days[today(d)]) d.setDate(d.getDate() - 1); while (app.days[today(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
export function daily() {
  leave(); tab = 'hoy'; chrome('#0B8A53'); const L = dailyList(), done = app.days[today()] || 0, now = new Date();
  const wk = []; for (let i = 6; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i); const m = app.days[today(d)] || 0, n = [0, 1, 2].filter(b => m >> b & 1).length; wk.push(h('div', { class: i ? '' : 'hoy' }, h('i', { class: n === 3 ? 'f' : n ? 'p' : '' }, n || ''), 'DLMXJVS'[d.getDay()])); }
  const sur = (k, t, s) => h('button.big', { onclick: () => { sfx.whoosh(); ficha(pick(GAMES.filter(g => g.t === k))); } }, h('b', null, t), s);
  root.replaceChildren(h('div.view', null,
    h('div.head', { style: { '--hc': '#0B8A53' } }, h('div.wrap', null, h('h1', null, 'Retos de hoy'), h('p', null, now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase()) + (streak() > 1 ? `. Llevas ${streak()} días seguidos.` : '.')))),
    h('div.wrap', null, h('div.board', null, L.map((x, i) => h('button.dep', { class: done >> i & 1 ? 'done' : '', onclick: () => { sfx.tap(); ficha(x.g); } }, h('span.pic', { html: art(x.g.id) }), h('span', { style: { color: 'inherit' } }, h('b', null, x.g.n), h('span', null, x.t)), h('span.go', { html: icon(done >> i & 1 ? 'check' : 'next') })))),
      h('div.week', null, wk), h('p.note', null, 'Mañana salen otros tres, siempre de líneas distintas.'),
      h('div.sec', null, h('h2', null, 'Elige por mí')), h('div.three', null, sur('r', '2 min', 'Algo rápido'), sur('m', '10 min', 'Una partida'), sur('c', 'Sin prisa', 'Para pensar')))), tabs());
}

/* ── pasaporte ── */
export function passport() {
  leave(); tab = 'pasaporte'; chrome('#7A1F3D'); const n = total(), played = GAMES.filter(g => game(g.id).plays).length, tm = GAMES.reduce((s, g) => s + game(g.id).time, 0);
  root.replaceChildren(h('div.view', null,
    h('div.head', { style: { '--hc': '#7A1F3D' } }, h('div.wrap', null, h('h1', null, 'Pasaporte'), h('p', null, 'Cada juego guarda tres sellos. Con el tercero, el tuyo se vuelve dorado.'), h('div.prog', null, h('i', { style: { width: n / 1.5 + '%' } })))),
    h('div.wrap', null, h('div.three', { style: { marginTop: '16px' } }, h('div.big', null, h('b', null, n), 'sellos'), h('div.big', null, h('b', null, played + '/50'), 'visitados'), h('div.big', null, h('b', null, tm < 3600 ? Math.round(tm / 60) + ' min' : (tm / 3600).toFixed(1).replace('.', ',') + ' h'), 'jugando')),
      LINES.map(l => { const gs = GAMES.filter(g => g.l === l.id); return [h('div.sec', { style: { '--c': l.c } }, h('span.dot'), h('h2', null, l.n), h('small', null, gs.reduce((s, g) => s + nStamps(g.id), 0) + ' de ' + gs.length * 3)), h('div.stamps', null, gs.map(g => { const st = game(g.id); return h('button.stamp', { 'aria-label': g.n, onclick: () => ficha(g), html: stampSvg(g, nStamps(g.id), Math.max(...st.stamps)) }); }))]; }))), tabs());
}

/* ── ajustes ── */
let offline = false;
export function settings() {
  leave(); tab = 'ajustes'; chrome('#3B3846');
  const sw = (k, t, s, f) => { const b = h('span.sw', { role: 'switch', 'aria-checked': String(app[k]) }); return h('button.set', { onclick: () => { app[k] = !app[k]; b.setAttribute('aria-checked', String(app[k])); saveApp(); f?.(); sfx.ok(); } }, h('span', null, t, s && h('small', null, s)), b); };
  const th = h('div.seg', { style: { flex: 1.4 } }, [['auto', 'Auto'], ['claro', 'Claro'], ['oscuro', 'Oscuro']].map(([k, n]) => h('button', { 'aria-pressed': String(app.theme === k), onclick: () => { app.theme = k; saveApp(); theme(); settings(); } }, n)));
  root.replaceChildren(h('div.view', null, h('div.head', { style: { '--hc': '#3B3846' } }, h('div.wrap', null, h('h1', null, 'Ajustes'))),
    h('div.wrap', null, h('div.board', null, sw('sound', 'Sonido', 'El interruptor de silencio del iPhone también manda.'), sw('vib', 'Vibración', null, () => vib(15)), h('div.set', null, h('span', null, 'Aspecto'), th)),
      h('div.board', null, h('div.set', { id: 'off' }, offTxt()), h('button.set', { onclick: installSheet }, h('span', null, 'Instalar en el iPhone', h('small', null, 'Pasos para tenerla en la pantalla de inicio')), h('span', { style: { flex: 'none' }, html: icon('next') }))),
      h('div.board', null, h('button.set', { onclick: () => { const s = sheet([h('h2', null, '¿Borrar todo?'), h('p.sub', null, 'Se pierden récords, sellos, niveles y partidas a medias. No se puede deshacer.'), h('div.btns', null, h('button.btn', { onclick: () => { wipe(); location.reload(); } }, 'Borrar todo'), h('button.btn.alt', { onclick: () => s.remove() }, 'Conservarlo'))]); } }, h('span', null, 'Borrar mi progreso'), h('span', { style: { flex: 'none' }, html: icon('trash') }))),
      h('p.note', null, 'Todo se guarda solo en este dispositivo: no hay cuentas, anuncios ni conexión con ningún servidor.'),
      h('p.note', null, 'Tipografía Barlow (OFL). Banderas de country-flag-icons (MIT). Diccionario an-array-of-spanish-words (MIT) y frecuencias de FrequencyWords (CC BY-SA 4.0).'))), tabs());
}
const offTxt = () => h('span', null, offline ? 'Lista sin conexión' : 'Descargando para jugar sin conexión', h('small', null, offline ? 'Los 50 juegos están guardados. Ya puedes poner el modo avión.' : 'serviceWorker' in navigator ? 'Espera unos segundos con internet.' : 'Este navegador no permite guardarla. Prueba en Safari.'));

/* ── ficha ── */
const sum = (g, st) => { const k = Object.values(st.opts).join(); const b = st.best[k]; return b == null ? '—' : g.rec === 'time' ? mmss(b) : fmt(b); };
export function ficha(g, from) {
  leave(); const st = game(g.id), l = line(g.l), old = $('.ficha', root); chrome(artBg(g.id));
  g.o.forEach(o => { st.opts[o[0]] ??= o[3]; if (st.opts[o[0]] >= o[2].length) st.opts[o[0]] = o[3]; });
  const done = Object.keys(st.levels).length, isLv = g.lv && g.id !== 'panal'; let lev = clamp(st.level, 0, (g.lv || 1) - 1); const sv = getSave(g.id);
  const best = h('b'), upBest = () => { best.textContent = sum(g, st); };
  const start = (resume) => { sfx.ok(); if (isLv && !resume) { st.level = lev; saveGame(g.id); } if (!resume) putSave(g.id, null); play(g, { resume: resume ? sv : null }); };
  const fav = h('button.round', { style: { right: '16px' }, 'aria-label': 'Favorito', html: icon('star', st.fav), onclick: () => { st.fav = !st.fav; saveGame(g.id); fav.innerHTML = icon('star', st.fav); sfx.tap(); if (st.fav) toast('Guardado en favoritos'); } });
  const lv = isLv && h('div.levels', { role: 'group', 'aria-label': 'Niveles' }, Array.from({ length: g.lv }, (_, i) => h('button', { class: st.levels[i] ? 'ok' : '', 'aria-pressed': String(i === lev), onclick: e => { lev = i; for (const b of lv.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); sfx.tick(); } }, i + 1)));
  const v = h('div.ficha', { style: { '--c': l.c } },
    h('div.hero', { style: { background: artBg(g.id) } }, h('div', { style: { height: '100%', display: 'contents' }, html: art(g.id) })),
    h('button.round', { style: { left: '16px' }, 'aria-label': 'Volver', html: icon('back'), onclick: () => { sfx.tap(); ({ juegos: home, hoy: daily, pasaporte: passport, ajustes: settings })[tab](); } }), fav,
    h('div.body', null, h('h1', null, g.n), h('p.d', null, g.d),
      isLv && [h('h3', null, `Niveles: ${done} de ${g.lv}`), lv],
      g.o.map(([k, t, vs]) => { const s = h('div.seg', null, vs.map((n, i) => h('button', { 'aria-pressed': String(st.opts[k] === i), onclick: e => { st.opts[k] = i; saveGame(g.id); sfx.tick(); for (const b of s.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); upBest(); } }, n))); return [h('h3', null, t), s]; }),
      h('h3', null, 'Sellos'), h('div.goals', null, [0, 1, 2].map(i => h('div', null, h('i', { class: st.stamps[i] ? 'on' : '', html: st.stamps[i] ? icon('check') : '' }), goal(g, i)[0]))),
      h('h3', null, 'Cómo se juega'), h('ul.how', null, g.how.map(t => h('li', null, t))),
      st.plays > 0 && [h('h3', null, 'Tus números'), h('div.stats', null, !isLv && g.s[0][0] !== 'w' && h('div', null, best, g.rec === 'max' ? 'récord' : 'mejor'), g.rec === 'time' && h('div', null, best, 'mejor tiempo'), h('div', null, h('b', null, st.plays), 'partidas'), st.wins > 0 && h('div', null, h('b', null, st.wins), 'victorias'), h('div', null, h('b', null, st.time < 3600 ? Math.max(1, Math.round(st.time / 60)) + ' min' : (st.time / 3600).toFixed(1).replace('.', ',') + ' h'), 'jugados'))]),
    h('div.foot', null, sv ? [h('button.btn.alt', { onclick: () => start(false) }, 'Nueva'), h('button.btn', { onclick: () => start(true) }, 'Continuar')] : h('button.btn', { onclick: () => start(false) }, 'Jugar')));
  upBest(); if (old || from) v.style.animation = 'none'; root.replaceChildren(v);
  if (lv) { const b = lv.children[lev]; requestAnimationFrame(() => { lv.scrollLeft = b.offsetLeft - lv.clientWidth / 2; }); }
}

/* ── partida ── */
export function play(g, { resume = null } = {}) {
  current?.kill(); const st = game(g.id), l = line(g.l); let t0 = performance.now(), used = 0, paused = false, over = false, inst = null, saves = false, menu = null, timers = new Set(), tick = null, base = resume?.time || 0;
  const hud = h('div.hud'), area = h('div.area'), tools = h('div.tools'), hudM = new Map();
  const V = h('div.play', { data: { game: g.id } }, h('div.bar', null, h('button', { 'aria-label': 'Salir', html: icon('back'), onclick: () => (over || saves || api.time() < 6) ? quit() : pauseMenu(true) }), hud, h('button', { 'aria-label': 'Pausa', html: icon('pause'), onclick: () => pauseMenu() })), area, tools);
  const flush = () => { if (!paused) { used += (performance.now() - t0) / 1000; } t0 = performance.now(); };
  const setPause = p => { if (p === paused) return; flush(); paused = p; p ? inst?.pause?.() : inst?.resume?.(); };
  const kill = () => { if (!V.isConnected && !current) return; flush(); st.time += used; used = 0; st.last = Date.now(); saveGame(g.id); inst?.destroy?.(); clearInterval(tick); timers.forEach(clearTimeout); timers.clear(); document.removeEventListener('visibilitychange', vis); mq.removeEventListener('change', giro); current = null; };
  const quit = () => { kill(); ficha(g, true); };
  const again = () => { kill(); putSave(g.id, null); play(g); };
  const vis = () => { if (document.hidden) { api.onhide?.(); if (!over && !menu) pauseMenu(); } };
  document.addEventListener('visibilitychange', vis);
  const mq = matchMedia('(orientation:landscape) and (max-height:480px) and (pointer:coarse)'); let gi = null;
  const giro = () => { if (mq.matches && !gi) { V.append(gi = h('div.giro', null, h('i'), 'Gira el móvil')); setPause(true); } else if (!mq.matches && gi) { gi.remove(); gi = null; if (!menu) setPause(false); } };
  mq.addEventListener('change', giro);
  function pauseMenu(leaving) {
    if (menu) return; setPause(true); const close = () => { menu?.remove(); menu = null; if (!gi) setPause(false); };
    const snd = h('button.btn.alt.sm', { onclick: () => { app.sound = !app.sound; saveApp(); lab(); sfx.ok(); } }), lab = () => { snd.innerHTML = icon(app.sound ? 'sound' : 'mute') + (app.sound ? 'Con sonido' : 'Sin sonido'); }; lab();
    menu = sheet([h('h2', null, leaving ? '¿Dejas la partida?' : over ? g.n : 'En pausa'), h('p.sub', null, leaving ? 'Este juego no guarda partidas a medias.' : g.n + (g.lv && g.id !== 'panal' ? `, nivel ${api.level + 1}` : '')),
      !leaving && h('ul.how', { style: { marginTop: '16px', '--c': l.c } }, g.how.map(t => h('li', null, t))),
      h('div.btns', null, h('button.btn', { onclick: close }, over ? 'Volver al tablero' : 'Seguir jugando'), h('div.two', null, h('button.btn.alt.sm', { onclick: () => { menu = null; again(); } }, 'Empezar de nuevo'), h('button.btn.alt.sm', { onclick: () => { menu = null; quit(); } }, 'Salir')), snd)], { close: () => { menu = null; if (!gi) setPause(false); }, host: V });
  }
  const api = {
    g, root: area, el: V, opts: { ...st.opts }, level: clamp(st.level, 0, (g.lv || 1) - 1), st, h, sfx, vib, icon, resume, sound: sfx,
    dark: document.documentElement.classList.contains('dark'), pad(el) { el.classList.add('pad'); V.insertBefore(el, tools); return el; },
    toast: (t, ms) => toast(t, ms), sheet: (c, o) => sheet(c, { host: V, ...o }),
    best: () => st.best[Object.values(api.opts).join()] ?? 0,
    time: () => base + used + (paused || over ? 0 : (performance.now() - t0) / 1000),
    hud(o) { for (const k in o) { let e = hudM.get(k); if (o[k] === null) { e?.remove(); hudM.delete(k); continue; } if (!e) { e = h('div', null, k, h('b')); hudM.set(k, e); hud.append(e); } const s = typeof o[k] === 'number' ? fmt(o[k]) : o[k]; if (e.lastChild.textContent !== s) e.lastChild.textContent = s; } },
    clock() { const f = () => { if (!paused && !over) api.hud({ Tiempo: mmss(api.time()) }); }; f(); tick = setInterval(f, 250); },
    tools(list) { tools.replaceChildren(...list.map(b => { const e = h('button', { onclick: ev => { if (paused) return; sfx.tap(); b.on(ev); }, 'aria-label': b.label }, h('span', { html: icon(b.icon) }), h('span', null, b.label)); b.el = e; b.text = s => { e.lastChild.textContent = s; }; return e; })); tools.classList.remove('notools'); return list; },
    theme(bg, ink) { V.style.setProperty('--pbg', bg); V.style.setProperty('--pink', ink); V.style.background = bg; chrome(bg); },
    save(d) { saves = true; if (!over) putSave(g.id, { ...d, time: api.time(), lv: api.level, opts: api.opts }); }, clearSave() { putSave(g.id, null); },
    after(ms, f) { const id = setTimeout(() => { timers.delete(id); if (paused) api.after(120, f); else f(); }, ms); timers.add(id); return id; }, cancel(id) { clearTimeout(id); timers.delete(id); },
    wait: ms => new Promise(r => api.after(ms, r)), get over() { return over; }, get paused() { return paused; }, confetti,
    /** Cierra la partida. r: {win, score, title, text, kv:[[etiqueta, valor]], nostats} */
    end(r) {
      if (over) return; r.time ??= api.time(); flush(); over = true; r.opts = api.opts; r.level = api.level; putSave(g.id, null); const two = g.two && api.opts.modo === (g.id === 'dados' ? 2 : 1); let rec = false, news = [];
      if (!r.nostats) {
        st.plays++; if (!two) {
          if (r.win === true) { st.wins++; st.streak++; } else if (r.win === false) st.streak = 0;
          const k = Object.values(api.opts).join(), v = g.rec === 'time' ? (r.win ? Math.round(r.time) : null) : (g.rec === 'min' && !(r.win || r.done)) ? null : r.score;
          if (v != null) { const b = st.best[k]; if (b == null || (g.rec === 'max' ? v > b : v < b)) { rec = b != null || v > 0; st.best[k] = v; if (b == null && st.plays === 1) rec = false; } }
          if (g.lv && r.win && g.id !== 'panal') { st.levels[api.level] = 1; st.level = (api.level + 1) % g.lv; }
          for (let i = 0; i < 3; i++) if (!st.stamps[i] && goal(g, i)[1](r, st)) { st.stamps[i] = Date.now(); news.push(i); }
          dailyList().forEach((x, i) => { if (x.g === g && x.f(r, st) && !((app.days[today()] || 0) >> i & 1)) { app.days[today()] = (app.days[today()] || 0) | 1 << i; saveApp(); news.push('d'); } });
        }
        saveGame(g.id);
      }
      setTimeout(() => { if (current !== me) return; r.win === false && !rec ? sfx.lose() : sfx.win(); if (r.win || rec || news.length) confetti(); showEnd(r, rec, news); if (news.length) setTimeout(sfx.stamp, 480); }, r.delay ?? 700);
    },
  };
  function showEnd(r, rec, news) {
    const lv = g.lv && g.id !== 'panal', last = api.level >= (g.lv || 0) - 1; $('.toast', root)?.remove();
    const title = r.title || (r.win === true ? (lv ? 'Nivel superado' : '¡Has ganado!') : r.win === false ? 'Esta vez no' : 'Fin de la partida');
    let s; s = sheet([h('h2', null, title), r.text && h('p.sub', null, r.text), r.score != null && !lv && h('div.score', null, fmt(r.score), h('small', null, r.unit ?? g.u ?? '')), rec && h('div.rec', null, 'Nuevo récord'), r.extra,
      r.kv?.length > 0 && h('div.kv', null, r.kv.map(([k, v]) => h('div', null, h('b', null, typeof v === 'number' ? fmt(v) : v), k))),
      news.map(i => i === 'd' ? h('div.newst', null, h('span', { style: { color: '#0B8A53', display: 'grid', placeItems: 'center' }, html: icon('day') }), h('div', null, 'Reto del día superado', h('small', null, 'Mañana hay más'))) : h('div.newst', null, h('span', { html: stampSvg(g, nStamps(g.id), Date.now()) }), h('div', null, 'Sello nuevo en tu pasaporte', h('small', null, goal(g, i)[0])))),
      h('div.btns', null, lv && r.win && !last ? h('button.btn', { onclick: again }, 'Siguiente nivel') : h('button.btn', { onclick: () => { if (lv && r.win) st.level = api.level; again(); } }, r.again || (lv && !r.win ? 'Reintentar' : 'Otra vez')),
        h('div.two', null, h('button.btn.alt.sm', { onclick: () => s.remove() }, 'Ver el tablero'), h('button.btn.alt.sm', { onclick: quit }, 'Salir')))], { host: V, close: null }); s.firstChild.style.setProperty('--c', l.c);
  }
  tools.classList.add('notools'); const me = current = { kill, api, get inst() { return inst; } };
  if (resume?.opts) api.opts = { ...api.opts, ...resume.opts }; if (resume?.lv != null) api.level = resume.lv;
  root.replaceChildren(V); inst = RUN[g.id](api) || null; if (inst?.clock !== false && g.rec === 'time') api.clock(); giro();
}

/* ── arranque ── */
window.__v = { play: (id, o, lv) => { const s = game(id); byId[id].o.forEach(q => { s.opts[q[0]] ??= q[3]; }); Object.assign(s.opts, o); if (lv != null) s.level = lv; play(byId[id]); }, get cur() { return current; }, byId, GAMES, home, daily, passport, settings, ficha: id => ficha(byId[id]) };
document.addEventListener('visibilitychange', () => { if (document.hidden) scn?.stop(); else if (tab === 'juegos' && scn) scn.start(); });
home();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const ready = () => { offline = true; const e = $('#off'); if (e) e.replaceChildren(offTxt()); if (!app.seen.off) { app.seen.off = 1; saveApp(); if (!current) toast('Lista: ya funciona sin conexión', 3200); } };
  navigator.serviceWorker.register('sw.js').then(reg => {
    const offer = w => { if (!navigator.serviceWorker.controller) return; const go = () => { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); w.postMessage('skip'); }; if (!current && performance.now() < 4000) go(); else if (!current) toast('Hay una versión nueva. Toca para actualizar', 8000, go); };
    if (reg.waiting) offer(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); if (w.state === 'activated') ready(); }); });
    navigator.serviceWorker.ready.then(ready);
  }).catch(() => {});
}
void TAU;
