// Guarda la aplicación entera en la primera visita. Después todo sale de la copia local.
// Al actualizar solo se descargan los archivos que han cambiado: los demás se copian de la versión anterior.
const V = 'recreo-__VERSION__', FILES = __FILES__, MIA = k => /^(recreo|ventanilla)-/.test(k), LISTA = './__lista';
const antigua = async () => (await caches.keys()).some(k => k.startsWith('ventanilla-'));
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V), viejas = []; for (const k of await caches.keys()) if (k.startsWith('recreo-') && k !== V) { const o = await caches.open(k), m = await o.match(LISTA); if (m) viejas.push([o, await m.json()]); }
  const cola = Object.entries(FILES), uno = async ([f, h]) => {
    for (const [o, l] of viejas) if (l[f] === h) { const r = await o.match(f); if (r) return c.put(f, r); }
    for (let i = 0; ; i++) { try { const r = await fetch(f, { cache: 'reload' }); if (!r.ok) throw new Error(f); await c.put(f, r); return; } catch (x) { if (i > 3) throw x; await new Promise(z => setTimeout(z, 600 * (i + 1))); } }
  };
  await Promise.all(Array.from({ length: 8 }, async () => { while (cola.length) await uno(cola.shift()); }));
  await c.put(LISTA, new Response(JSON.stringify(FILES)));
  if (await antigua()) await self.skipWaiting(); // la primera versión no sabe cambiarse sola si la descarga tarda: se sustituye desde aquí
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { const a = await antigua(); for (const k of await caches.keys()) if (MIA(k) && k !== V) await caches.delete(k); await self.clients.claim(); if (a) for (const w of await self.clients.matchAll({ type: 'window' })) w.navigate(w.url).catch(() => {}); })()));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(V); const m = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }); if (m) return m; try { return await fetch(e.request); } catch { return (e.request.mode === 'navigate' && await c.match('./')) || Response.error(); } })());
});
