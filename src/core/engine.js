// Escenario de lienzo para los juegos de acción: 360 unidades de ancho siempre, alto variable.
import { clamp, TAU, rnd } from './util.js';

export function stage(api, o) {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  cv.className = 'stage'; api.root.append(cv);
  const S = { W: 360, H: 640, ctx, cv, t: 0, parts: [], texts: [], shakeA: 0, paused: false, speed: 1 };
  let k = 1, dead = false, raf = 0, last = 0, acc = 0, awake = 1;
  // Con lazy:true el bucle se duerme cuando no pasa nada: ahorra batería en los juegos tranquilos.
  S.wake = (t = .7) => { awake = Math.max(awake, S.t + t); if (!raf && !dead && last) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  function size() {
    const w = api.root.clientWidth, H = api.root.clientHeight; if (!w || !H) return;
    const minH = o.minH || 540, maxH = o.maxH || 800;
    const cw = Math.min(w, H * 360 / minH), dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    S.H = clamp(H * 360 / cw, minH, maxH); k = cw / 360;
    cv.style.width = cw + 'px'; cv.style.height = S.H * k + 'px';
    cv.width = Math.round(cw * dpr); cv.height = Math.round(S.H * k * dpr); S.k = cv.width / 360;
    o.resize?.(S);
    if (last) render(); S.wake();
  }
  const ro = new ResizeObserver(size); ro.observe(api.root); size();

  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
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
    ctx.setTransform(S.k, 0, 0, S.k, 0, 0); ctx.save();
    if (S.shakeA > .2) ctx.translate(rnd(-1, 1) * S.shakeA, rnd(-1, 1) * S.shakeA);
    o.draw(ctx, S);
    for (const p of S.parts) { ctx.globalAlpha = clamp(p.l / p.L * 1.4, 0, 1); ctx.fillStyle = p.c; if (p.sq) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); ctx.restore(); } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (p.l / p.L * .7 + .3), 0, TAU); ctx.fill(); } }
    for (const p of S.texts) { ctx.globalAlpha = clamp(p.l * 2.5, 0, 1); ctx.fillStyle = p.c; ctx.font = `800 ${p.s}px "Barlow Condensed",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.t, p.x, p.y); }
    ctx.globalAlpha = 1; ctx.restore(); o.over?.(ctx, S);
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
  S.say = (x, y, t, c = '#fff', s = 20) => S.texts.push({ x, y, t, c, s, l: .9 });
  S.shake = a => { S.shakeA = Math.max(S.shakeA, a); };
  S.destroy = () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', key); removeEventListener('keyup', keyup); cv.remove(); };
  S.pause = () => { S.paused = true; ptr.clear(); }; S.resume = () => { S.paused = false; S.wake(); };
  S.start = () => { raf = requestAnimationFrame(frame); return S; };
  return S;
}

export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
export function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); }
export function txt(c, s, x, y, size, color, { w = 800, al = 'center', bl = 'middle', f = 'Barlow Condensed' } = {}) { c.font = `${w} ${size}px "${f}",sans-serif`; c.fillStyle = color; c.textAlign = al; c.textBaseline = bl; c.fillText(s, x, y); }
export function vgrad(c, y0, y1, ...cols) { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; }
