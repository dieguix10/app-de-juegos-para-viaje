// Cartas españolas sobre la mesa: posiciones con animación, giro y tamaño.
import { naipe, limpiar } from './naipes.js';
export const W = 96, H = 148, NUM = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12], palo = c => c / 10 | 0, idx = c => c % 10, num = c => NUM[c % 10];
export function mesa(S0) {
  limpiar(); const C = Array.from({ length: 40 }, () => ({ x: 180, y: -120, s: .6, a: 0, f: 0, X: 180, Y: -120, Q: .6, A: 0, U: 0, z: 0, d: 0, on: false })); let zz = 1; const M = {
    C, put(i, x, y, { s = 1, a = 0, up = 1, d = 0, now = false, z } = {}) { const c = C[i]; if (c.X !== x || c.Y !== y || !c.on) c.z = z ?? zz++; if (z != null) c.z = z; Object.assign(c, { X: x, Y: y, Q: s, A: a, U: up, d, on: true }); if (now) Object.assign(c, { x, y, s, a, f: up, d: 0 }); }, top() { return zz++; },
    upd(dt) { let mv = false; for (const c of C) { if (!c.on) continue; if (c.d > 0) { c.d -= dt; mv = true; continue; } const k = 1 - Math.pow(.00002, dt); if (Math.abs(c.X - c.x) + Math.abs(c.Y - c.y) > .5 || Math.abs(c.U - c.f) > .01) mv = true; c.x += (c.X - c.x) * k; c.y += (c.Y - c.y) * k; c.s += (c.Q - c.s) * k; c.a += (c.A - c.a) * k; const g = dt * 5; c.f += Math.max(-g, Math.min(g, c.U - c.f)); } return mv; },
    draw(c, S, mark) { C.map((k, i) => [k, i]).filter(q => q[0].on).sort((a, b) => a[0].z - b[0].z).forEach(([k, i]) => { if (k.y > S.H + 120 || k.y < -160) return; c.save(); c.translate(k.x, k.y); c.rotate(k.a); c.scale(k.s, k.s); const m = mark?.(i); if (m) { c.fillStyle = m; c.beginPath(); c.roundRect(-W / 2 - 5, -H / 2 - 5, W + 10, H + 11, 13); c.fill(); } naipe(c, S, 'e', palo(i), num(i), -W / 2, -H / 2, W, H, k.f); c.restore(); }); },
    hit(x, y, ids) { let b = -1, z = -1; for (const i of ids) { const k = C[i], q = Math.abs(k.A) > .8, w = (q ? H : W) * k.Q / 2 + 2, h = (q ? W : H) * k.Q / 2 + 2; if (Math.abs(x - k.X) < w && Math.abs(y - k.Y) < h && k.z > z) { z = k.z; b = i; } } return b; },
  }; void S0; return M;
}
