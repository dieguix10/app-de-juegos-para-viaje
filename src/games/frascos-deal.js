import { rng, shuffle } from '../core/util.js';
/** Reparto de un nivel: lista de frascos; cada uno es una lista de colores de abajo arriba. */
export function deal(level, seed) { const r = rng(seed), n = Math.min(12, level < 2 ? 3 : level < 6 ? 4 : 5 + Math.floor((level - 6) / 11)); const a = []; for (let c = 0; c < n; c++) for (let k = 0; k < 4; k++) a.push(c.toString(16)); shuffle(a, r); const T = []; for (let i = 0; i < n; i++) T.push(a.slice(i * 4, i * 4 + 4)); T.push([], []); return T; }
