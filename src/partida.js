// Una partida: barra superior, zona de juego, herramientas, pausa y final. Cada juego recibe `api` y devuelve su instancia.
import { h, $, fmt, mmss, today, clamp } from './core/util.js';
import { app, saveApp, game, saveGame, putSave } from './core/store.js';
import { sfx, vib } from './core/audio.js';
import { goal, esDos } from './catalog.js';
import { icon } from './icons.js';
import { root, isDark, chrome, cvars, pic, mascota, nStars, stars, toast, sheet, confetti, contar } from './ui.js';
import { dailyList } from './retos.js';
import { ficha } from './pantallas.js';
import { cargar } from './core/sprites.js';
import RUN from './games/index.js';
import PAL from './paleta.js';
import { trama } from './core/trama.js';

// La pantalla no se apaga mientras se juega (iOS 16.4 o posterior)
let luz = null; const despierto = si => { if (!si) { luz?.release?.().catch(() => {}); luz = null; } else if (!luz || luz.released) navigator.wakeLock?.request('screen').then(l => { if (current) luz = l; else l.release().catch(() => {}); }).catch(() => {}); };
let current = null; export const actual = () => current;
export function play(g, { resume = null } = {}) {
  current?.kill(); const st = game(g.id); let t0 = performance.now(), used = 0, paused = false, over = false, inst = null, saves = false, menu = null, timers = new Set(), tick = null, base = resume?.time || 0;
  const hud = h('div.hud'), area = h('div.area'), tools = h('div.tools'), hudM = new Map();
  const V = h('div.play', { data: { game: g.id }, style: cvars(g.id) }, h('div.bar', null, h('button', { 'aria-label': 'Salir', html: icon('back'), onclick: () => (over || saves || api.time() < 6) ? quit() : pauseMenu(true) }), hud, h('button', { 'aria-label': 'Pausa', html: icon('pause'), onclick: () => pauseMenu() })), area, tools);
  const flush = () => { if (!paused) { used += (performance.now() - t0) / 1000; } t0 = performance.now(); };
  const setPause = p => { if (p === paused) return; flush(); paused = p; p ? inst?.pause?.() : inst?.resume?.(); };
  const kill = () => { if (!V.isConnected && !current) return; flush(); st.time += used; used = 0; st.last = Date.now(); saveGame(g.id); inst?.destroy?.(); clearInterval(tick); timers.forEach(clearTimeout); timers.clear(); document.removeEventListener('visibilitychange', vis); despierto(false); mq.removeEventListener('change', giro); current = null; };
  const quit = () => { kill(); ficha(g, true); };
  const again = () => { kill(); putSave(g.id, null); play(g); };
  const vis = () => { if (document.hidden) { api.onhide?.(); if (!over && !menu) pauseMenu(); } else despierto(true); };
  document.addEventListener('visibilitychange', vis);
  const mq = matchMedia('(orientation:landscape) and (max-height:480px) and (pointer:coarse)'); let gi = null;
  const giro = () => { if (mq.matches && !gi) { V.append(gi = h('div.giro', null, h('i'), 'Gira el móvil')); setPause(true); } else if (!mq.matches && gi) { gi.remove(); gi = null; if (!menu) setPause(false); } };
  mq.addEventListener('change', giro);
  function pauseMenu(leaving) {
    if (menu) return; setPause(true); const close = () => { menu?.remove(); menu = null; if (!gi) setPause(false); };
    const snd = h('button.btn.alt.sm', { onclick: () => { app.sound = !app.sound; saveApp(); lab(); sfx.ok(); } }), lab = () => { snd.innerHTML = icon(app.sound ? 'sound' : 'mute') + (app.sound ? 'Con sonido' : 'Sin sonido'); }; lab();
    menu = sheet([h('div.cabeza', null, pic(g.id), h('div', null, h('h2', null, leaving ? '¿Dejas la partida?' : over ? g.n : 'En pausa'), h('p.sub', null, leaving ? 'Este juego no guarda partidas a medias.' : g.n + (g.lv && g.id !== 'panal' ? `, nivel ${api.level + 1}` : '')))),
      !leaving && h('ol.how', null, g.how.map((t, i) => h('li', null, h('b', null, i + 1), h('span', null, t)))),
      h('div.btns', null, h('button.btn', { onclick: close }, over ? 'Volver al tablero' : 'Seguir jugando'), h('div.two', null, h('button.btn.alt.sm', { onclick: () => { menu = null; again(); } }, 'Empezar de nuevo'), h('button.btn.alt.sm', { onclick: () => { menu = null; quit(); } }, 'Salir')), snd)], { close: () => { menu = null; if (!gi) setPause(false); }, host: V });
  }
  const api = {
    g, root: area, el: V, opts: { ...st.opts }, level: clamp(st.level, 0, (g.lv || 1) - 1), st, h, sfx, vib, icon, resume, sound: sfx,
    dark: isDark(), sp: null, pad(el) { el.classList.add('pad'); V.insertBefore(el, tools); return el; },
    toast: (t, ms) => toast(t, ms), sheet: (c, o) => sheet(c, { host: V, ...o }),
    best: () => st.best[Object.values(api.opts).join()] ?? 0,
    time: () => base + used + (paused || over ? 0 : (performance.now() - t0) / 1000),
    hud(o) { for (const k in o) { let e = hudM.get(k); if (o[k] === null) { e?.remove(); hudM.delete(k); continue; } if (!e) { e = h('div', null, k, h('b')); hudM.set(k, e); hud.append(e); } const s = typeof o[k] === 'number' ? fmt(o[k]) : o[k]; const b = e.lastChild; if (b.textContent !== s) { const antes = b.textContent; b.textContent = s; if (antes && k !== 'Tiempo' && k !== 'Quedan' || antes && k === 'Quedan' && !s.includes(':')) b.animate?.([{ transform: 'scale(1.32)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,1.5,.4,1)' }); } } },
    clock() { const f = () => { if (!paused && !over) api.hud({ Tiempo: mmss(api.time()) }); }; f(); tick = setInterval(f, 250); },
    tools(list) { tools.replaceChildren(...list.map(b => { const e = h('button', { onclick: ev => { if (paused) return; sfx.tap(); b.on(ev); }, 'aria-label': b.label }, h('span', { html: icon(b.icon) }), h('span', null, b.label)); b.el = e; b.text = s => { e.lastChild.textContent = s; }; return e; })); tools.classList.remove('notools'); return list; },
    theme(bg, ink, bg2) { V.style.setProperty('--pbg', bg); V.style.setProperty('--pbg2', bg2 || bg); V.style.setProperty('--pink', ink); chrome(bg); },
    save(d) { saves = true; if (!over) putSave(g.id, { ...d, time: api.time(), lv: api.level, opts: api.opts }); }, clearSave() { putSave(g.id, null); },
    after(ms, f) { const id = setTimeout(() => { timers.delete(id); if (paused) api.after(120, f); else f(); }, ms); timers.add(id); return id; }, cancel(id) { clearTimeout(id); timers.delete(id); },
    wait: ms => new Promise(r => api.after(ms, r)), get over() { return over; }, get paused() { return paused; }, confetti,
    /** Cierra la partida. r: {win, score, title, text, kv:[[etiqueta, valor]], nostats} */
    end(r) {
      if (over) return; r.time ??= api.time(); flush(); over = true; r.opts = api.opts; r.level = api.level; putSave(g.id, null); const dos = two(); let rec = false, news = [];
      if (!r.nostats) {
        st.plays++; if (!dos) {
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
  const two = () => esDos(g, api.opts);
  function showEnd(r, rec, news) {
    const lv = g.lv && g.id !== 'panal', last = api.level >= (g.lv || 0) - 1; $('.toast', root)?.remove();
    const title = r.title || (r.win === true ? (lv ? 'Nivel superado' : '¡Has ganado!') : r.win === false ? 'Esta vez no' : 'Fin de la partida');
    const n = h('b'), cuenta = r.score != null && !lv && h('div.score', null, n, h('small', null, r.unit ?? g.u ?? '')); let s;
    s = sheet([h('div.arriba', null, h('span.foto', null, pic(g.id)), mascota(r.win === false && !rec ? 'uy' : 'fiesta', 92)), h('h2', null, title), r.text && h('p.sub', null, r.text), cuenta, rec && h('div.rec', null, 'Nuevo récord'), r.extra,
      r.kv?.length > 0 && h('div.nums', null, r.kv.map(([k, v]) => h('div', null, h('b', null, typeof v === 'number' ? fmt(v) : v), h('small', null, k)))),
      !r.nostats && !two() && h('div.gana', null, stars(nStars(g.id), 'xl')),
      news.map(i => h('div.nuevo', null, h('i', { class: i === 'd' ? 'd' : '', html: icon(i === 'd' ? 'cup' : 'star', true) }), h('span', null, h('b', null, i === 'd' ? 'Reto del día superado' : 'Estrella nueva'), h('small', null, i === 'd' ? 'Mañana hay más' : goal(g, i)[0])))),
      h('div.btns', null, lv && r.win && !last ? h('button.btn', { onclick: again }, 'Siguiente nivel') : h('button.btn', { onclick: () => { if (lv && r.win) st.level = api.level; again(); } }, r.again || (lv && !r.win ? 'Reintentar' : 'Otra vez')),
        h('div.two', null, h('button.btn.alt.sm', { onclick: () => s.remove() }, 'Ver el tablero'), h('button.btn.alt.sm', { onclick: quit }, 'Salir')))], { host: V, close: null, cls: 'fin' });
    if (cuenta) contar(n, r.score, fmt);
  }
  tools.classList.add('notools'); const me = current = { kill, api, get inst() { return inst; } };
  if (resume?.opts) api.opts = { ...api.opts, ...resume.opts }; if (resume?.lv != null) api.level = resume.lv;
  { const [a, b, k = '#fff'] = PAL[g.id]; api.theme(a, k, b); const t = trama(g.id, k !== '#fff'); if (t) V.prepend(h('div.trama', { style: { backgroundImage: t } })); else V.classList.add('libre'); } root.replaceChildren(V); V.scrollTop = 0;
  const arranca = () => { if (current !== me) return; t0 = performance.now(); inst = RUN[g.id](api) || null; if (inst?.clock !== false && g.rec === 'time') api.clock(); if (paused) inst?.pause?.(); giro(); };
  const sp = cargar(g.id), ge = g.l === 'amigos' || g.id === 'ritmo' ? cargar('gente') : null; api.sp = sp; api.ge = ge; const faltan = [sp, ge].filter(x => x && !x.lista);
  if (faltan.length) Promise.all(faltan.map(x => x.carga)).then(arranca); else arranca();
  despierto(true);
}
