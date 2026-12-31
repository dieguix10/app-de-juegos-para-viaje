// Arranque de Recreo: gestos globales, primera pantalla y copia sin conexión.
import { app, saveApp, game } from './core/store.js';
import { unlock } from './core/audio.js';
import { GAMES, byId } from './catalog.js';
import { theme, toast } from './ui.js';
import { play, actual } from './partida.js';
import { home, juegos, retos, perfil, ficha, ponOffline } from './pantallas.js';

theme();
addEventListener('pointerdown', unlock, true); addEventListener('touchend', unlock, true); addEventListener('keydown', unlock, true);
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

/* ── arranque ── */
window.__v = { play: (id, o, lv) => { const s = game(id); byId[id].o.forEach(q => { s.opts[q[0]] ??= q[3]; }); Object.assign(s.opts, o); if (lv != null) s.level = lv; play(byId[id]); }, get cur() { return actual(); }, byId, GAMES, home, juegos, retos, perfil, ficha: id => ficha(byId[id]) };
home();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const ready = () => { ponOffline(); if (!app.seen.off) { app.seen.off = 1; saveApp(); if (!actual()) toast('Lista: ya funciona sin conexión', 3200); } };
  navigator.serviceWorker.register('sw.js').then(reg => {
    const offer = w => { if (!navigator.serviceWorker.controller) return; const go = () => { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); w.postMessage('skip'); }; if (!actual() && performance.now() < 4000) go(); else if (!actual()) toast('Hay una versión nueva. Toca para actualizar', 8000, go); };
    if (reg.waiting) offer(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); if (w.state === 'activated') ready(); }); });
    navigator.serviceWorker.ready.then(ready);
  }).catch(() => {});
}
