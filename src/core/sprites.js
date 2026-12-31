// Dibujos en 3D de cada juego: una lámina por juego (img/s/<id>.webp) con sus recortes en sprites.json.
import F from '../sprites.json';
const M = new Map(), OTRA = { burbujas: 'bolas', cables: 'bolas', trazo: 'bolas', codigo: 'bolas', parejas: 'mahjong' }; // juegos que comparten lámina
/** Devuelve la lámina del juego (o null si no tiene). `carga` se resuelve cuando se puede dibujar. */
export function cargar(id) {
  id = OTRA[id] || id;
  if (!F[id]) return null; if (M.has(id)) return M.get(id);
  const img = new Image(), f = F[id].f, S = { img, f, lista: false, has: n => n in f,
    /** Dibuja el recorte n centrado en (x, y) con ancho w */
    draw(c, n, x, y, w, { rot = 0, a = 1, flip = false, sy = 1 } = {}) {
      const r = f[n]; if (!r || !S.lista) return; const hh = w * r[3] / r[2]; if (a !== 1) { c.save(); c.globalAlpha *= a; }
      if (rot || flip || sy !== 1) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(flip ? -1 : 1, sy); c.drawImage(img, r[0], r[1], r[2], r[3], -w / 2, -hh / 2, w, hh); c.restore(); } else c.drawImage(img, r[0], r[1], r[2], r[3], x - w / 2, y - hh / 2, w, hh);
      if (a !== 1) c.restore();
    },
    /** Estilo para usar el recorte como fondo de un elemento de w píxeles de ancho */
    css(n, w) { const r = f[n], k = w / r[2]; return { width: w + 'px', height: r[3] * k + 'px', backgroundImage: `url(img/s/${id}.webp)`, backgroundSize: `${F[id].w * k}px ${F[id].h * k}px`, backgroundPosition: `${-r[0] * k}px ${-r[1] * k}px` }; },
  };
  S.carga = new Promise(ok => { const fin = () => ok(S); img.onload = () => { S.lista = true; (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(fin); }; img.onerror = () => { M.delete(id); fin(); }; setTimeout(fin, 6000); });
  img.src = `img/s/${id}.webp`; M.set(id, S); return S;
}
