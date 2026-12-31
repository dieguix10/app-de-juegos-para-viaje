// Teclado español en pantalla, también atiende al teclado físico.
import { icon } from '../icons.js';
const F = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'];
export function teclado(api, on, { enter = 'OK' } = {}) {
  const { h } = api, K = {}, hit = k => { if (api.paused || api.over) return; api.sfx.tap(); api.vib(5); on(k); };
  const key = (k, c, cls, lab) => { const b = h('button', { class: cls, 'aria-label': lab || k, onpointerdown: e => { e.preventDefault(); hit(k); }, onclick: e => { if (!e.detail) hit(k); } }); if (c.startsWith('<')) b.innerHTML = c; else b.textContent = c.toUpperCase(); K[k] = b; return b; };
  const el = api.pad(h('div.kb', null, F.map((r, i) => h('div', null, i === 2 && enter && key('enter', enter, 'w', 'Enviar'), [...r].map(c => key(c, c)), i === 2 && key('del', icon('erase'), 'w', 'Borrar')))));
  const kd = e => { if (e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); if (k === 'enter') { e.preventDefault(); if (enter) hit('enter'); } else if (k === 'backspace') hit('del'); else if (/^[a-zñ]$/.test(k)) hit(k); }; addEventListener('keydown', kd);
  return { el, K, mark(k, bg, ink = '#fff') { const b = K[k]; if (b) { b.style.background = bg || ''; b.style.color = bg ? ink : ''; } }, destroy() { removeEventListener('keydown', kd); } };
}
export const css = (api, s) => api.root.append(api.h('style', null, s));
