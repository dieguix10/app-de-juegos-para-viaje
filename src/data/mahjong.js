// Mesas de mahjong. Cada rectángulo: [x, y, columnas, filas, capa], en medias fichas.
const R = (x, y, w, h, z = 0) => { const L = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) L.push([x + i * 2, y + j * 2, z]); return L; };
export const MESAS = [
  [...R(2, 4, 6, 6), ...R(4, 6, 4, 4, 1), ...R(6, 8, 2, 2, 2)],
  [...R(0, 0, 8, 1), ...R(2, 2, 6, 2), ...R(4, 6, 4, 2), ...R(2, 10, 6, 2), ...R(0, 14, 8, 1), ...R(4, 2, 4, 2, 1), ...R(6, 6, 2, 2, 1), ...R(4, 10, 4, 2, 1)],
  [...R(4, 0, 4, 9), ...R(0, 6, 2, 3), ...R(12, 6, 2, 3), ...R(5, 2, 3, 2, 1), ...R(5, 12, 3, 2, 1), ...R(4, 7, 4, 2, 1), ...R(6, 8, 2, 1, 2)],
  [...R(0, 0, 3, 3), ...R(10, 0, 3, 3), ...R(0, 12, 3, 3), ...R(10, 12, 3, 3), ...R(4, 6, 4, 3), ...R(1, 1, 2, 2, 1), ...R(11, 1, 2, 2, 1), ...R(1, 13, 2, 2, 1), ...R(11, 13, 2, 2, 1), ...R(5, 7, 3, 2, 1)],
  [...R(6, 0, 2, 1), ...R(4, 2, 4, 1), ...R(2, 4, 6, 1), ...R(0, 6, 8, 3), ...R(2, 12, 6, 1), ...R(4, 14, 4, 1), ...R(6, 16, 2, 1), ...R(4, 5, 4, 4, 1), ...R(6, 7, 2, 2, 2)],
  [...R(0, 0, 8, 2), ...R(0, 4, 2, 5), ...R(12, 4, 2, 5), ...R(0, 14, 8, 2), ...R(6, 6, 2, 3), ...R(1, 1, 7, 1, 1), ...R(1, 15, 7, 1, 1), ...R(6, 7, 2, 2, 1)],
  [...R(0, 2, 8, 8), ...R(2, 4, 6, 6, 1).filter(([x, y]) => (x / 2 + y / 2) % 2 || (x > 3 && x < 11 && y > 5 && y < 13)), ...R(6, 8, 2, 2, 2)],
  [...R(1, 0, 1, 9), ...R(5, 0, 1, 9), ...R(9, 0, 1, 9), ...R(13, 0, 1, 9), ...R(3, 3, 1, 2), ...R(7, 3, 1, 2), ...R(11, 3, 1, 2), ...R(3, 11, 1, 2), ...R(7, 11, 1, 2), ...R(11, 11, 1, 2), ...R(1, 2, 1, 7, 1), ...R(13, 2, 1, 7, 1), ...R(5, 4, 1, 5, 1), ...R(9, 4, 1, 5, 1)],
  [...R(0, 0, 8, 9), ...R(1, 1, 7, 8, 1).filter(([x, y]) => x < 4 || x > 10 || y < 4 || y > 12), ...R(5, 6, 3, 3, 1).slice(0, 8)],
  [...R(2, 0, 2, 2), ...R(10, 0, 2, 2), ...R(0, 4, 8, 3), ...R(2, 10, 6, 2), ...R(4, 14, 4, 1), ...R(6, 16, 2, 1), ...R(1, 5, 7, 2, 1), ...R(3, 9, 5, 2, 1), ...R(4, 6, 4, 2, 2), ...R(6, 7, 2, 1, 3)],
  [...R(0, 1, 8, 8), ...R(1, 2, 7, 7, 1), ...R(2, 3, 6, 6, 2), ...R(4, 5, 4, 4, 3), ...R(6, 7, 2, 2, 4)],
  [...R(4, 0, 4, 2), ...R(2, 4, 6, 6), ...R(0, 6, 1, 4), ...R(14, 6, 1, 4), ...R(4, 16, 4, 1), ...R(4, 5, 4, 5, 1), ...R(6, 1, 2, 1, 1), ...R(5, 7, 3, 3, 2), ...R(6, 9, 2, 1, 3)],
].map(L => { const v = new Set(), o = L.filter(p => { const k = p.join(); return v.has(k) ? false : v.add(k); }); if (o.length % 2) o.pop(); return o; });
const tapa = (a, b) => b[2] > a[2] && Math.abs(a[0] - b[0]) < 2 && Math.abs(a[1] - b[1]) < 2;
/** ¿Se puede coger la ficha i? viva(j) dice qué fichas siguen en la mesa */
export const libre = (M, i, viva) => { const a = M[i]; let iz = false, de = false; for (let j = 0; j < M.length; j++) { if (j === i || !viva(j)) continue; const b = M[j]; if (tapa(a, b)) return false; if (b[2] === a[2] && Math.abs(b[1] - a[1]) < 2) { if (b[0] === a[0] - 2) iz = true; if (b[0] === a[0] + 2) de = true; } } return !(iz && de); };
/** Reparte dibujos por parejas desmontando la mesa: así siempre hay solución. `pares` es la lista de dibujos */
export function reparte(M, quedan, pares, az) { for (let v = 0; v < 400; v++) { const V = new Set(quedan), R = {}, P = [...pares]; for (let i = P.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; } const orden = []; while (V.size) { const L = [...V].filter(i => libre(M, i, j => V.has(j))); if (L.length < 2) break; const peso = L.map(i => [i, M[i][2] * .35 + az()]).sort((a, b) => b[1] - a[1]), a = peso[0][0], b = peso[1][0], k = P.pop(); R[a] = R[b] = k; V.delete(a); V.delete(b); orden.push([a, b]); } if (!V.size) return { R, orden }; } return null; }
