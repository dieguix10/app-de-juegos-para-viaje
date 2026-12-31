// Escenario de lienzo para los juegos de acción: 360 unidades de ancho siempre, alto variable.
import { clamp, TAU, rnd } from './util.js';

export function stage(api, o) {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  cv.className = 'stage'; api.el.prepend(cv); api.root.classList.add('lienzo');
  const S = { W: 360, H: 640, ctx, cv, t: 0, parts: [], texts: [], shakeA: 0, paused: false, speed: 1 };
  const capas = new Map(); let k = 1, dead = false, raf = 0, last = 0, acc = 0, awake = 1;
  // Con lazy:true el bucle se duerme cuando no pasa nada: ahorra batería en los juegos tranquilos.
  S.wake = (t = .7) => { awake = Math.max(awake, S.t + t); if (!raf && !dead && last) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  function size() {
    const w = api.root.clientWidth, H = api.root.clientHeight; if (!w || !H) return;
    const minH = o.minH || 540, maxH = o.maxH || 800;
    // El juego ocupa la zona central (360 × S.H), pero el lienzo llega hasta los bordes de la pantalla: x0, y0, x1, y1
    const VW = api.el.clientWidth, VH = api.el.clientHeight, cw = Math.min(w, H * 360 / minH), dpr = Math.min(window.devicePixelRatio || 1, VW > 600 ? 2 : 2.5);
    S.H = clamp(H * 360 / cw, minH, maxH); k = cw / 360; S.x0 = -(api.root.offsetLeft + (w - cw) / 2) / k; S.y0 = -(api.root.offsetTop + (H - S.H * k) / 2) / k; S.x1 = S.x0 + VW / k; S.y1 = S.y0 + VH / k;
    cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr); S.k = k * dpr;
    cv.zona = { k, x0: S.x0, y0: S.y0, H: S.H }; o.resize?.(S); // zona: la usan las pruebas para saber dónde tocar
    if (last) render(); S.wake();
  }
  const ro = new ResizeObserver(size); ro.observe(api.root); ro.observe(api.el); size();

  const pos = e => { const r = cv.getBoundingClientRect(), q = k * (r.width / cv.clientWidth || 1); return [(e.clientX - r.left) / q + S.x0, (e.clientY - r.top) / q + S.y0]; };
  const ptr = new Map();
  const down = e => { if (S.paused) return; e.preventDefault(); const [x, y] = pos(e); try { cv.setPointerCapture(e.pointerId); } catch { /* nada */ } ptr.set(e.pointerId, { x, y, sx: x, sy: y, t: performance.now(), sw: false }); S.wake(); o.down?.(x, y, e.pointerId); };
  const move = e => {
    const p = ptr.get(e.pointerId); if (!p) return; const [x, y] = pos(e); const dx = x - p.x, dy = y - p.y; S.wake(); o.move?.(x, y, dx, dy, e.pointerId, p); p.x = x; p.y = y;
    if (o.swipe && !(p.sw && o.swipeNext === 0)) { const X = x - p.sx, Y = y - p.sy; if (Math.hypot(X, Y) > (p.sw && o.swipeNext || o.swipeMin || 18)) { p.sw = true; o.swipe(Math.abs(X) > Math.abs(Y) ? (X > 0 ? 'R' : 'L') : (Y > 0 ? 'D' : 'U')); p.sx = x; p.sy = y; } }
  };
  const up = e => { const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(e.pointerId); S.wake(1); const [x, y] = pos(e); if (!p.sw && Math.hypot(x - p.sx, y - p.sy) < 12) o.tap?.(x, y); o.up?.(x, y, e.pointerId, p); };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const key = e => { if (S.paused) return; S.wake(); const d = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' }[e.key]; if (d) { e.preventDefault(); o.swipe?.(d); } o.key?.(e.key, true); if (e.key === ' ') { e.preventDefault(); o.tap?.(180, S.H / 2); o.space?.(); } };
  const keyup = e => o.key?.(e.key, false);
  addEventListener('keydown', key); addEventListener('keyup', keyup);

  function render() {
    ctx.setTransform(S.k, 0, 0, S.k, -S.x0 * S.k, -S.y0 * S.k); ctx.clearRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); ctx.save();
    if (S.shakeA > .2) ctx.translate(rnd(-1, 1) * S.shakeA, rnd(-1, 1) * S.shakeA); ctx.save(); recorta();
    o.draw(ctx, S);
    for (const p of S.parts) { ctx.globalAlpha = clamp(p.l / p.L * 1.4, 0, 1); ctx.fillStyle = p.c; if (p.sq) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); ctx.restore(); } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (p.l / p.L * .7 + .3), 0, TAU); ctx.fill(); } }
    for (const p of S.texts) { ctx.globalAlpha = clamp(p.l * 2.5, 0, 1); const q = p.L - p.l, e = q < .16 ? .5 + q / .16 * .65 : q < .26 ? 1.15 - (q - .16) * 1.5 : 1; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(e, e); ctx.font = `800 ${p.s * .86}px Gabarito,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = p.s * .2; ctx.strokeStyle = p.o; ctx.strokeText(p.t, 0, p.s * .03); ctx.fillStyle = p.c; ctx.fillText(p.t, 0, 0); ctx.restore(); }
    ctx.globalAlpha = 1; ctx.restore(); ctx.restore(); o.over?.(ctx, S);
  }
  function frame(now) {
    if (dead) return; if (o.lazy && !S.paused && S.t > awake && !S.parts.length && !S.texts.length) { raf = 0; return; } raf = requestAnimationFrame(frame);
    if (S.paused) { last = now; return; }
    let dt = Math.min((now - (last || now)) / 1000, .05) * S.speed; last = now;
    if (o.step) { acc += dt; let n = 0; while (acc >= o.step && n++ < 16) { S.t += o.step; o.update(o.step, S); acc -= o.step; if (dead) return; } } else { S.t += dt; o.update?.(dt, S); }
    if (dead) return;
    S.shakeA *= Math.pow(.001, dt);
    for (const p of S.parts) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.a += p.va * dt; } S.parts = S.parts.filter(p => p.l > 0);
    for (const p of S.texts) { p.l -= dt; p.y -= 34 * dt; } S.texts = S.texts.filter(p => p.l > 0);
    render();
  }
  S.burst = (x, y, c, n = 10, { v = 120, r = 3, l = .5, g = 260, sq = false } = {}) => { if (S.parts.length > 260) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * (.3 + Math.random() * .8); S.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: r * (.6 + Math.random() * .8), L: l, l: l * (.6 + Math.random() * .4), c: Array.isArray(c) ? c[i % c.length] : c, g, sq, a: Math.random() * 6, va: rnd(-8, 8) }); } };
  S.say = (x, y, t, c = '#fff', s = 20, o = '#1B173066') => S.texts.push({ x, y, t, c, s, o, l: .95, L: .95 });
  // En pantallas anchas la acción se queda en su columna, pero los fondos (S.capa y S.cielo) llegan a los bordes
  const ancha = () => S.x0 < -14 && !o.lazy, recorta = () => { if (ancha()) { ctx.beginPath(); ctx.rect(0, S.y0, 360, S.y1 - S.y0); ctx.clip(); } }, libre = f => { if (!ancha()) return f(); ctx.restore(); f(); ctx.save(); recorta(); };
  /** Capa fija ya dibujada (fondos y tableros): se pinta una vez y se reutiliza hasta que cambie la clave o el tamaño */
  S.capa = (id, key, fn, m = 12) => { const z = `${key}|${S.k}|${S.H}|${S.x0}|${S.y0}`; let L = capas.get(id); if (!L || L.z !== z) { const q = L?.q || document.createElement('canvas'); q.width = Math.ceil((S.x1 - S.x0 + m * 2) * S.k); q.height = Math.ceil((S.y1 - S.y0 + m * 2) * S.k); const x = q.getContext('2d'); x.setTransform(S.k, 0, 0, S.k, (m - S.x0) * S.k, (m - S.y0) * S.k); fn(x, S); capas.set(id, L = { q, z }); } libre(() => ctx.drawImage(L.q, S.x0 - m, S.y0 - m, L.q.width / S.k, L.q.height / S.k)); };
  /** Pinta todo el lienzo, también lo que queda bajo la barra */
  S.cielo = (c, f) => { const p = () => { c.fillStyle = f; c.fillRect(S.x0 - 20, S.y0 - 20, S.x1 - S.x0 + 40, S.y1 - S.y0 + 40); }; c === ctx ? libre(p) : p(); };
  S.shake = a => { S.shakeA = Math.max(S.shakeA, a); };
  S.destroy = () => { dead = true; cancelAnimationFrame(raf); capas.clear(); ro.disconnect(); removeEventListener('keydown', key); removeEventListener('keyup', keyup); cv.remove(); };
  S.pause = () => { S.paused = true; ptr.clear(); }; S.resume = () => { S.paused = false; S.wake(); };
  S.start = () => { raf = requestAnimationFrame(frame); return S; };
  return S;
}

export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
export function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); }
export function txt(c, s, x, y, size, color, { w = 800, al = 'center', bl = 'middle', f } = {}) { c.font = `${w} ${f ? size : size * .86}px ${f ? `"${f}"` : 'Gabarito'},sans-serif`; c.fillStyle = color; c.textAlign = al; c.textBaseline = bl; c.fillText(s, x, y); }
export function vgrad(c, y0, y1, ...cols) { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; }

// ——— Color y volumen ———
const hx = h => { h = h.slice(1); if (h.length < 6) h = [...h].map(q => q + q).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }, MZ = new Map();
/** Mezcla dos colores #rrggbb */
export function mez(a, b, t) { const k = a + b + t; let r = MZ.get(k); if (!r) { const A = hx(a), B = hx(b); r = '#' + A.map((q, i) => Math.round(q + (B[i] - q) * t).toString(16).padStart(2, '0')).join(''); if (MZ.size > 3000) MZ.clear(); MZ.set(k, r); } return r; }
export const cla = (a, t = .25) => mez(a, '#ffffff', t), osc = (a, t = .25) => mez(a, '#140a2e', t);
const LUZ = new Map();
/** Mancha difuminada (sombra o resplandor), ya dibujada en una textura */
export function glow(c, x, y, rx, col = '#000000', a = 1, ry = rx) { let q = LUZ.get(col); if (!q) { q = document.createElement('canvas'); q.width = q.height = 96; const z = q.getContext('2d'), g = z.createRadialGradient(48, 48, 0, 48, 48, 48), [r, v, b] = hx(col); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(${r},${v},${b},${(1 - i / 8) ** 1.7})`); z.fillStyle = g; z.fillRect(0, 0, 96, 96); LUZ.set(col, q); } const o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(q, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = o; }
export const sombra = (c, x, y, rx, ry = rx * .35, a = .38, col = '#150a30') => glow(c, x, y, rx, col, a, ry);
/** Pieza en relieve: canto inferior, cara con degradado y brillo arriba */
export function pieza(c, x, y, w, h, r, col, { p = Math.max(2, h * .1), luz = .22, canto, borde } = {}) {
  c.fillStyle = canto || osc(col, .3); rr(c, x, y, w, h, r); c.fill(); c.fillStyle = vgrad(c, y, y + h - p, cla(col, luz), col, osc(col, .05)); rr(c, x, y, w, h - p, r); c.fill();
  c.save(); rr(c, x, y, w, h - p, r); c.clip(); c.strokeStyle = borde || '#ffffff70'; c.lineWidth = Math.max(1, w * .035); rr(c, x + c.lineWidth * .4, y + c.lineWidth * .5, w - c.lineWidth * .8, h, r); c.stroke(); c.restore();
}
/** Tablero: sombra suave alrededor, marco y fondo hundido */
export function tablero(c, x, y, w, h, r, marco, fondo, g = 7) {
  c.save(); c.shadowColor = '#0d052666'; c.shadowBlur = 26 * (c.getTransform().a || 1); c.shadowOffsetY = 10 * (c.getTransform().a || 1); c.fillStyle = marco; rr(c, x - g, y - g, w + g * 2, h + g * 2 + 5, r + g); c.fill(); c.restore();
  c.fillStyle = osc(marco, .28); rr(c, x - g, y - g, w + g * 2, h + g * 2 + 5, r + g); c.fill(); c.fillStyle = vgrad(c, y - g, y + h + g, cla(marco, .2), marco); rr(c, x - g, y - g, w + g * 2, h + g * 2, r + g); c.fill();
  c.fillStyle = fondo; rr(c, x, y, w, h, r); c.fill(); c.save(); rr(c, x, y, w, h, r); c.clip(); c.shadowColor = '#0d0526aa'; c.shadowBlur = 10 * (c.getTransform().a || 1); c.shadowOffsetY = 3 * (c.getTransform().a || 1); c.strokeStyle = osc(marco, .3); c.lineWidth = 2; rr(c, x - 1, y - 1, w + 2, h + 2, r + 1); c.stroke(); c.restore();
}
/** Fondo con degradado y luces suaves de color */
export function fondo(c, S, a, b, luces = []) { S.cielo(c, vgrad(c, S.y0, S.y1, a, b)); for (const [x, y, r, col, al = .5] of luces) glow(c, x * 360, y * S.H, r, col, al); }
/** Aviso en una cápsula, para las instrucciones del principio */
export function cartel(c, s, x, y, size = 21, col = '#1B1730', fd = '#ffffff') { c.font = `800 ${size * .86}px Gabarito,sans-serif`; const w = c.measureText(s).width + size * 1.9, h = size * 2.15; c.save(); c.shadowColor = '#160a3050'; c.shadowBlur = 20 * (c.getTransform().a || 1); c.shadowOffsetY = 7 * (c.getTransform().a || 1); c.fillStyle = fd; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.restore(); txt(c, s, x, y + size * .04, size, col); }
const ESF = new Map();
/** Bola brillante de cualquier color */
export function esfera(c, x, y, r, col) {
  let q = ESF.get(col); if (!q) { q = document.createElement('canvas'); q.width = q.height = 132; const z = q.getContext('2d'); z.translate(66, 66); let g = z.createRadialGradient(-18, -22, 4, 0, 0, 64); g.addColorStop(0, mez(col, '#ffffff', .42)); g.addColorStop(.45, col); g.addColorStop(.86, mez(col, '#1a0a38', .3)); g.addColorStop(1, mez(col, '#1a0a38', .12)); z.fillStyle = g; z.beginPath(); z.arc(0, 0, 64, 0, TAU); z.fill(); z.fillStyle = '#ffffffd8'; z.beginPath(); z.ellipse(-21, -29, 16, 10, -.7, 0, TAU); z.fill(); z.fillStyle = '#ffffff66'; z.beginPath(); z.ellipse(3, -44, 6, 4, .1, 0, TAU); z.fill(); ESF.set(col, q); }
  c.drawImage(q, x - r * 1.03, y - r * 1.03, r * 2.06, r * 2.06);
}
/** Tubo brillante que sigue un camino (función que traza el camino en c) */
export function tubo(c, w, col, traza, k = 1) { c.lineCap = c.lineJoin = 'round'; for (const [q, f, dx, dy] of [[1.02, mez(col, '#1a0a38', .38), 0, .07], [.94, col, 0, 0], [.42, mez(col, '#ffffff', .3), -.1, -.14], [.14, mez(col, '#ffffff', .75), -.15, -.22]]) { c.save(); c.translate(dx * w, dy * w); c.strokeStyle = f; c.lineWidth = w * q * k; c.beginPath(); traza(c); c.stroke(); c.restore(); } }
