// Bolas que ruedan de verdad: cada una guarda su orientación y se pinta píxel a píxel con luz y brillo.
const MALLA = new Map();
function malla(D) {
  let m = MALLA.get(D); if (m) return m; const R = D / 2 - .5, X = [], Y = [], Z = [], P = [], A = [], L = [], S = [], l = [-.42, -.58, .7];
  for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) { const x = (i + .5 - D / 2) / R, y = (j + .5 - D / 2) / R, d = Math.hypot(x, y); if (d > 1 + 1 / R) continue; const q = d > .999 ? .999 / d : 1, nx = x * q, ny = y * q, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); X.push(nx); Y.push(ny); Z.push(nz); P.push((j * D + i) * 4); A.push(Math.round(255 * Math.min(1, Math.max(0, (1 + .5 / R - d) * R)))); const k = Math.max(0, nx * l[0] + ny * l[1] + nz * l[2]), rz = 2 * k * nz - l[2]; L.push(.5 + .62 * k); S.push(210 * Math.max(0, rz) ** 26 + 26 * (1 - nz) ** 3); }
  m = { X: Float32Array.from(X), Y: Float32Array.from(Y), Z: Float32Array.from(Z), P: Uint32Array.from(P), A: Uint8Array.from(A), L: Float32Array.from(L), S: Float32Array.from(S) }; MALLA.set(D, m); return m;
}
/** tex(x, y, z) devuelve el color 0xRRGGBB de ese punto de la superficie; brillo entre 0 y 1 */
export function rodante(tex, brillo = 1) {
  const q = document.createElement('canvas'), z = q.getContext('2d'); let D = 0, img = null, sucio = true, M = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const o = {
    get M() { return M; }, set M(v) { M = v; sucio = true; },
    /** Rueda una distancia (dx, dy) con radio r */
    rueda(dx, dy, r) { const d = Math.hypot(dx, dy); if (d < 1e-4) return; const a = d / r, c = Math.cos(a), s = Math.sin(a), ux = dx / d, uy = dy / d; for (let k = 0; k < 3; k++) { const x = M[k], y = M[3 + k], w = M[6 + k], p = x * ux + y * uy, np = p * c + w * s, nw = -p * s + w * c; M[k] = x + (np - p) * ux; M[3 + k] = y + (np - p) * uy; M[6 + k] = nw; } sucio = true; },
    azar() { for (let i = 0; i < 4; i++) o.rueda(Math.random() * 6 - 3, Math.random() * 6 - 3, 1); return o; },
    draw(c, x, y, r, k = 2) {
      const d = Math.max(12, Math.min(260, Math.round(r * 2 * k))); if (d !== D) { D = d; q.width = q.height = D; img = z.createImageData(D, D); sucio = true; }
      if (sucio) { const m = malla(D), b = img.data, [a0, a1, a2, a3, a4, a5, a6, a7, a8] = M, n = m.X.length; for (let i = 0; i < n; i++) { const X = m.X[i], Y = m.Y[i], Z = m.Z[i], t = tex(a0 * X + a3 * Y + a6 * Z, a1 * X + a4 * Y + a7 * Z, a2 * X + a5 * Y + a8 * Z), p = m.P[i], l = m.L[i], s = m.S[i] * brillo; b[p] = (t >> 16) * l + s; b[p + 1] = (t >> 8 & 255) * l + s; b[p + 2] = (t & 255) * l + s * 1.04; b[p + 3] = m.A[i]; } z.putImageData(img, 0, 0); sucio = false; }
      c.drawImage(q, x - r, y - r, r * 2, r * 2);
    },
  }; return o;
}
const hex = c => parseInt(c.slice(1), 16), CIF = new Map();
function cifra(n) { let a = CIF.get(n); if (a) return a; const q = document.createElement('canvas'); q.width = q.height = 48; const z = q.getContext('2d'); z.font = `800 ${n > 9 ? 31 : 38}px Gabarito,sans-serif`; z.textAlign = 'center'; z.textBaseline = 'middle'; z.fillText(n, 24, 26); const d = z.getImageData(0, 0, 48, 48).data; a = new Uint8Array(2304); for (let i = 0; i < 2304; i++) a[i] = d[i * 4 + 3]; CIF.set(n, a); return a; }
const mz = (a, b, t) => ((a >> 16) + ((b >> 16) - (a >> 16)) * t << 16) | ((a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t << 8) | ((a & 255) + ((b & 255) - (a & 255)) * t);
export const BILLAR = ['#FFF8EC', '#FFC21A', '#2F6BFF', '#FF2F3D', '#7A3DF0', '#FF7A1F', '#16A05A', '#A3202E', '#1C1830'];
/** Bola de billar: 0 blanca, 1–7 lisas, 8 negra, 9–15 rayadas */
export function bolaBillar(n) { const b = 0xFFF8EC, c = hex(BILLAR[n > 8 ? n - 8 : n]), g = n ? cifra(n) : null, k = 0x1C1830, ry = n > 8; return rodante((x, y, z) => { if (!n) return (Math.abs(x) > .985 || Math.abs(y) > .985 || Math.abs(z) > .985) ? 0xFF5A6A : b; const q = x > 0 ? x : -x; if (q > .885) { const u = (y / .47 + 1) * 24 | 0, v = ((x > 0 ? z : -z) / .47 + 1) * 24 | 0, a = u >= 0 && v >= 0 && u < 48 && v < 48 ? g[v * 48 + u] / 255 : 0; return a ? mz(b, k, a) : b; } return ry && (z > .56 || z < -.56) ? b : c; }); }
export const balonBasket = () => { const o = 0xFF7A1A, k = 0x3A1A08; return rodante((x, y, z) => { const a = Math.abs; return a(x) < .028 || a(y) < .028 || a(a(z) - .62 - .1 * a(y)) < .026 ? k : (Math.sin(x * 60) * Math.sin(y * 60) * Math.sin(z * 60) > .35 ? 0xF06C10 : o); }, .35); };
export const balonFutbol = () => { const g = (1 + 5 ** .5) / 2, l = Math.hypot(1, g), V = []; for (const a of [-1, 1]) for (const b of [-g, g]) V.push([0, a / l, b / l], [a / l, b / l, 0], [b / l, 0, a / l]); return rodante((x, y, z) => { let m = -1, s = -1, t = -1; for (const v of V) { const d = x * v[0] + y * v[1] + z * v[2]; if (d > m) { t = s; s = m; m = d; } else if (d > s) { t = s; s = d; } else if (d > t) t = d; } return m > .925 ? 0x231D3A : m - s < .035 && m < .9 ? 0xB9BED6 : 0xFFFFFF; }, .7); };
export const bolaBolos = (a, b) => { const A = hex(a), B = hex(b), H = [[.2, .3], [-.2, .3], [0, -.08]]; return rodante((x, y, z) => { if (z > .6) for (const [u, v] of H) if ((x - u) ** 2 + (y - v) ** 2 < .0125) return 0x120A26; const n = Math.sin(x * 5 + Math.sin(y * 4 + z * 3) * 1.8) + Math.sin(z * 6 - y * 3); return mz(A, B, Math.min(1, Math.max(0, n * .32 + .4))); }, 1.15); };
