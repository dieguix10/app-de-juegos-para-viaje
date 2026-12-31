// Piezas de interfaz que comparten todas las pantallas.
import { h, $, clamp, rnd } from './core/util.js';
import { app, game } from './core/store.js';
import { GAMES, byId } from './catalog.js';
import { icon } from './icons.js';
import COV from './covers.json';

export const root = $('#app'), reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mq = matchMedia('(prefers-color-scheme:dark)'), meta = $('meta[name=theme-color]');
export const isDark = () => document.documentElement.classList.contains('dark');
export function theme() { document.documentElement.classList.toggle('dark', app.theme === 'oscuro' || (app.theme === 'auto' && mq.matches)); }
mq.addEventListener?.('change', theme);
export const chrome = c => { meta.content = c; };

/* ── portadas ── */
export const cov = id => COV[id];                       // { c: color, b: color de abajo, t: tinte, i: tinta }
export const cvars = id => ({ '--c': COV[id].c, '--cb': COV[id].b, '--ci': COV[id].i, '--ct': COV[id].t });
export const pic = (id, big) => h('img.cov', { src: `img/${big ? 'c' : 't'}/${id}.webp`, alt: '', decoding: 'async', loading: big ? 'eager' : 'lazy', draggable: false, style: { background: COV[id].c } });
export const mascota = (n = 'hola', w = 96) => h('img.masc', { src: `img/m/${n}.webp`, alt: '', width: w, height: w, draggable: false });

/* ── estrellas ── */
export const nStars = id => game(id).stamps.filter(Boolean).length;
export const total = () => GAMES.reduce((s, g) => s + nStars(g.id), 0);
export const stars = (n, cls = '') => h('span.stars', { class: cls, 'aria-label': `${n} de 3 estrellas` }, [0, 1, 2].map(i => h('i', { class: i < n ? 'on' : '', html: icon('star', true) })));

/* ── transición entre pantallas ── */
export function go(f, from) {
  if (reduced || !document.startViewTransition || document.hidden) return f();
  if (from) from.style.viewTransitionName = 'cov';
  const t = document.startViewTransition(() => { if (from) from.style.viewTransitionName = ''; f(); }); t.ready.catch(() => {}); t.finished.catch(() => {});
}

export function toast(t, ms = 1900, act) { $('.toast', root)?.remove(); const e = h('div.toast', { role: 'status', onclick: act, class: act ? 'act' : '' }, t); root.append(e); setTimeout(() => { e.classList.add('fuera'); setTimeout(() => e.remove(), 220); }, ms); }
export function sheet(content, { close, host = root, cls = '' } = {}) {
  const d = h('div.dimmer', { onclick: e => { if (e.target === d && close !== false) { d.remove(); close?.(); } } }, h('div.sheet', { role: 'dialog', class: cls }, close !== false && h('span.asa'), content));
  host.append(d); return d;
}
export function confetti(cols = ['#FF4A5E', '#FFC21A', '#2F8BFF', '#1FD08A', '#FF7AB0', '#A24BFF']) {
  if (reduced) return; const cv = h('canvas.confetti'); root.append(cv); const q = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight, c = cv.getContext('2d'); cv.width = W * q; cv.height = H * q;
  const P = Array.from({ length: 130 }, (_, i) => ({ x: W * (i % 2 ? -.02 : 1.02), y: H * .7, vx: (i % 2 ? 1 : -1) * rnd(90, 560), vy: rnd(-1050, -380), a: rnd(0, 6), w: rnd(-9, 9), s: rnd(4, 8), k: i % 3, c: cols[i % cols.length] }));
  let l = 0; const f = t => {
    const dt = Math.min((t - (l || t)) / 1000, .04); l = t; c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H); let n = 0;
    for (const p of P) { p.vy += 1000 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; if (p.y < H + 20) n++; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; if (p.k === 0) { c.beginPath(); c.arc(0, 0, p.s * .7, 0, 7); c.fill(); } else { c.scale(1, Math.cos(p.a * 1.7)); c.beginPath(); c.roundRect(-p.s, -p.s * .5, p.s * 2, p.s, p.k === 1 ? p.s * .5 : 2); c.fill(); } c.restore(); }
    n && cv.isConnected ? requestAnimationFrame(f) : cv.remove();
  }; requestAnimationFrame(f);
}
/** Cuenta de 0 a n dentro de un elemento */
export function contar(e, n, f, ms = 700) { if (reduced || n < 3) { e.textContent = f(n); return; } const t0 = performance.now(); const s = t => { const k = clamp((t - t0) / ms, 0, 1); e.textContent = f(Math.round(n * (1 - Math.pow(1 - k, 3)))); if (k < 1 && e.isConnected) requestAnimationFrame(s); }; e.textContent = f(0); requestAnimationFrame(s); }
export const horas = s => s < 3600 ? Math.max(s > 0 ? 1 : 0, Math.round(s / 60)) + ' min' : (s / 3600).toFixed(1).replace('.', ',') + ' h';
void byId;
