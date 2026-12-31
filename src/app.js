// Arranque de Recreo: gestos globales, primera pantalla y copia sin conexión.
import { app, saveApp, game } from './core/store.js';
import { unlock } from './core/audio.js';
import { GAMES, byId } from './catalog.js';
import { theme, toast } from './ui.js';
import { play, actual } from './partida.js';
import { home, juegos, multi, retos, perfil, ficha, ponOffline, ponBuscar } from './pantallas.js';

theme();
addEventListener('pointerdown', unlock, true); addEventListener('touchend', unlock, true); addEventListener('keydown', unlock, true);
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

/* ── arranque ── */
window.__v = { play: (id, o, lv) => { const s = game(id); byId[id].o.forEach(q => { s.opts[q[0]] ??= q[3]; }); Object.assign(s.opts, o); if (lv != null) s.level = lv; play(byId[id]); }, get cur() { return actual(); }, byId, GAMES, home, juegos, multi, retos, perfil, ficha: id => ficha(byId[id]) };
home();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const ready = () => { ponOffline(); if (!app.seen.off) { app.seen.off = 1; saveApp(); if (!actual()) toast('Lista: ya funciona sin conexión', 3200); } };
  // La versión nueva entra sola al abrir la app o al volver a ella; con una partida delante, espera a que termine.
  let nueva = null; const aplica = () => { if (!nueva) return; const w = nueva; nueva = null; navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); w.postMessage('skip'); };
  navigator.serviceWorker.register('sw.js').then(reg => {
    const lista = w => { if (!navigator.serviceWorker.controller) return; nueva = w; if (actual()) return; if (performance.now() < 10000) aplica(); else toast('Hay una versión nueva. Toca para actualizar', 8000, aplica); };
    const sigue = w => w?.addEventListener('statechange', () => { if (w.state === 'installed') lista(w); if (w.state === 'activated') ready(); });
    if (reg.waiting) lista(reg.waiting); else sigue(reg.installing);
    reg.addEventListener('updatefound', () => sigue(reg.installing));
    let ult = Date.now(); document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (nueva && !actual()) return aplica(); if (Date.now() - ult > 6e4) { ult = Date.now(); reg.update().catch(() => {}); } });
    ponBuscar(async () => { if (nueva) return aplica(); toast('Buscando…', 1500); try { await reg.update(); if (reg.installing || reg.waiting) toast('Descargando la versión nueva…', 6000); else toast('Ya tienes la última versión', 2500); } catch { toast('Hace falta internet para buscarla', 2500); } });
    navigator.serviceWorker.ready.then(ready);
  }).catch(() => {});
}
