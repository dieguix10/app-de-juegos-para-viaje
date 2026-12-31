// Utilidades pequeñas que comparten la portada y todos los juegos.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = n => Array.from({ length: n }, (_, i) => i);
export const TAU = Math.PI * 2;

/** h('div.clase', {onclick, style:{}}, hijos…) → elemento */
export function h(tag, props, ...kids) {
  const [t, ...cls] = tag.split('.');
  const e = document.createElement(t || 'div');
  if (cls.length) e.className = cls.join(' ');
  if (props) for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'style' && typeof v === 'object') for (const s in v) s.startsWith('--') ? e.style.setProperty(s, v[s]) : (e.style[s] = v[s]);
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'class') e.className += ' ' + v;
    else if (k === 'data') Object.assign(e.dataset, v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  add(e, kids);
  return e;
}
function add(e, kids) { for (const k of kids) if (Array.isArray(k)) add(e, k); else if (k != null && k !== false) e.append(k); }

export function rng(seed) {
  let a = seed | 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const rnd = (a, b) => a + Math.random() * (b - a);
export const irnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
export function shuffle(a, r = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const mmss = s => { s = Math.floor(s); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
export const today = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
export const norm = s => s.normalize('NFD').replace(/([^nN\u0300-\u036f]|[nN](?!\u0303))[\u0300-\u036f]+/g, '$1').normalize('NFC');
/** Mezcla dos colores #rrggbb */
export function mix(a, b, t) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const c = s => Math.round(lerp(A >> s & 255, B >> s & 255, t));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}
