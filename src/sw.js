// Guarda la aplicación entera en la primera visita. Después todo sale de la copia local.
const V = 'ventanilla-__VERSION__', FILES = __FILES__;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V);
  await Promise.all(FILES.map(async f => { for (let i = 0; ; i++) { try { const r = await fetch(f, { cache: 'reload' }); if (!r.ok) throw new Error(f); await c.put(f, r); return; } catch (x) { if (i > 2) throw x; await new Promise(z => setTimeout(z, 600 * (i + 1))); } } }));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('ventanilla-') && k !== V) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(V); const m = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }); if (m) return m; try { return await fetch(e.request); } catch { return (await c.match('./')) || Response.error(); } })());
});
