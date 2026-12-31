import { M } from '../motor/index.js';
let w, n = 0; const P = new Map();
/** Pide una jugada al hilo de la máquina; si el navegador no deja usarlo, piensa aquí mismo. */
export function pensar(j, st, dif) {
  if (w === undefined) { try { w = new Worker('ia.js'); w.onmessage = e => { P.get(e.data.id)?.ok(e.data.r); P.delete(e.data.id); }; w.onerror = () => { w = null; for (const [, q] of P) q.ok(M[q.j](q.st, q.dif)); P.clear(); }; } catch { w = null; } }
  return new Promise(ok => { if (!w) { setTimeout(() => ok(M[j](st, dif)), 30); return; } const id = ++n; P.set(id, { ok, j, st, dif }); w.postMessage({ id, j, st, dif }); });
}
