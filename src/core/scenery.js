// El paisaje de la ventanilla: capas con distinta velocidad, pintadas según la hora real.
import { TAU, clamp, lerp } from './util.js';
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const noise = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + s * 57), hash(i + 1 + s * 57), u); };
const hexa = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, t) => { const A = hexa(a), B = hexa(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
// hora → [cielo alto, cielo bajo, tinte de las capas, cantidad de tinte, sol/luna]
const SKY = [[0, '#0B1440', '#2A3A7A', '#0E1A45', .72], [5.5, '#1C2A66', '#6D5B9A', '#1B2350', .62], [7, '#5AA0E0', '#FFC29A', '#8A6A9A', .28], [9, '#3E9BEA', '#C9ECFF', '#CFE9FF', .06], [17, '#3E9BEA', '#D6EEFF', '#FFE3B0', .08], [19.5, '#4C6FC4', '#FF9E6B', '#B0567A', .3], [21, '#1C2768', '#A35C8C', '#2B2560', .58], [24, '#0B1440', '#2A3A7A', '#0E1A45', .72]];
function sky(hr) { let i = 0; while (SKY[i + 1][0] < hr) i++; const a = SKY[i], b = SKY[i + 1], t = (hr - a[0]) / (b[0] - a[0]); return { top: blend(a[1], b[1], t), low: blend(a[2], b[2], t), tint: blend(a[3], b[3], t), k: lerp(a[4], b[4], t) }; }

export function scenery(cv, getMode, reduced) {
  const c = cv.getContext('2d'); let W = 0, H = 0, x = 4000 * Math.random(), v = 1, raf = 0, last = 0, on = false, boost = 0;
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); if (W) draw(0); }
  const ro = new ResizeObserver(size); ro.observe(cv);
  function draw(dt) {
    if (!W) return;
    const now = new Date(), hr = now.getHours() + now.getMinutes() / 60, S = sky(hr), mode = getMode(), night = hr < 6.5 || hr > 20.5;
    boost *= Math.pow(.4, dt); x += dt * (mode === 'barco' ? 14 : mode === 'avion' ? 26 : 62) * (v + boost);
    const T = col => blend(col, S.tint, S.k);
    let g = c.createLinearGradient(0, 0, 0, H * .72); g.addColorStop(0, S.top); g.addColorStop(1, S.low); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (night) { c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { c.globalAlpha = .35 + .6 * hash(i * 3.3); c.fillRect(hash(i) * W, hash(i + 90) * H * .55, 1.6, 1.6); } c.globalAlpha = 1; }
    // sol o luna
    const dp = night ? ((hr + 24 - 20.5) % 24) / 10 : (hr - 6.5) / 14, sx = lerp(W * .1, W * .9, dp), sy = H * (.48 - Math.sin(dp * Math.PI) * .32);
    c.globalAlpha = .25; c.fillStyle = night ? '#CFD8FF' : '#FFF3C0'; c.beginPath(); c.arc(sx, sy, 34, 0, TAU); c.fill(); c.globalAlpha = 1; c.fillStyle = night ? '#F3F2FF' : '#FFF6D0'; c.beginPath(); c.arc(sx, sy, 19, 0, TAU); c.fill();
    if (night) { c.fillStyle = '#D5D8F2'; for (const [a, b, r] of [[-6, -4, 4], [5, 5, 5], [6, -8, 2.500]]) { c.beginPath(); c.arc(sx + a, sy + b, r, 0, TAU); c.fill(); } }
    const cloud = (px, py, s, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(px, py, 34 * s, 9 * s, 0, 0, TAU); c.ellipse(px - 10 * s, py - 7 * s, 15 * s, 11 * s, 0, 0, TAU); c.ellipse(px + 9 * s, py - 5 * s, 18 * s, 9 * s, 0, 0, TAU); c.fill(); };
    const clouds = (sp, y0, gap, s, col) => { const o = x * sp, i0 = Math.floor((o - 80) / gap); for (let i = i0; i * gap < o + W + 80; i++) if (hash(i * 1.7 + s) > .25) cloud(i * gap - o + hash(i) * gap * .5, y0 + hash(i + 7) * H * .16, s * (.7 + hash(i + 3) * .6), col); };
    const ridge = (sp, base, amp, sc, seed, col, sharp) => { const o = x * sp; c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= W + 6; i += 6) { let n = noise((i + o) / sc, seed) + .4 * noise((i + o) / sc * 2.7, seed + 4); if (sharp) n = Math.abs(n - .7) * 1.5; c.lineTo(i, base - n * amp); } c.lineTo(W, H); c.fill(); };
    const items = (sp, gap, seed, prob, fn) => { const o = x * sp, i0 = Math.floor((o - 90) / gap); for (let i = i0; i * gap < o + W + 90; i++) { const q = hash(i * 2.3 + seed); if (q < prob) fn(i * gap - o + hash(i + seed) * gap * .6, q / prob, i); } };

    if (mode === 'avion') {
      clouds(.2, H * .12, 190, .8, T('#EAF6FF'));
      ridge(.12, H * .78, 26, 160, 2, T('#8CB3DA'));
      for (let k = 0; k < 4; k++) { const o = x * (.5 + k * .5), yy = H * (.72 + k * .09); c.fillStyle = T(['#CFE4F7', '#DCECFA', '#EDF6FD', '#FFFFFF'][k]); c.beginPath(); c.moveTo(0, H); const st = 46 + k * 12, off = o % st; for (let i = Math.floor(o / st) - 1; i * st - o < W + st; i++) c.ellipse(i * st - o, yy + hash(i + k * 9) * 12, st * .72, 20 + hash(i * 3 + k) * 12, 0, Math.PI, TAU); c.lineTo(W, H); c.fill(); void off; }
      // ala
      c.fillStyle = T('#D8DEE9'); c.beginPath(); c.moveTo(W * 1.02, H * .99); c.lineTo(W * .3, H * .6); c.lineTo(W * .24, H * .6); c.lineTo(W * .5, H * 1.02); c.fill();
      c.fillStyle = T('#AEB8CB'); c.beginPath(); c.moveTo(W * .5, H * 1.02); c.lineTo(W * .24, H * .6); c.lineTo(W * .275, H * .6); c.lineTo(W * .62, H * 1.02); c.fill();
      c.fillStyle = '#D9261C'; c.beginPath(); c.moveTo(W * .24, H * .605); c.lineTo(W * .19, H * .43); c.lineTo(W * .225, H * .43); c.lineTo(W * .31, H * .605); c.fill();
      if (night && (Date.now() / 700 | 0) % 2) { c.fillStyle = '#FF5A4D'; c.beginPath(); c.arc(W * .205, H * .42, 3.500, 0, TAU); c.fill(); }
      return;
    }
    clouds(.06, H * .1, 210, .95, T('#FFFFFF')); clouds(.12, H * .2, 260, .6, T('#F1F8FF'));
    if (mode === 'barco') {
      const y = H * .6, bob = Math.sin(Date.now() / 1100) * 4;
      c.save(); c.translate(0, bob); ridge(.1, y + 4, 60, 150, 11, T('#7FA9C9'), true); items(.16, 330, 5, .55, (px, q) => { c.fillStyle = T('#F4F1EA'); for (let k = 0; k < 6; k++) c.fillRect(px + k * 9, y - 8 - hash(k + q * 9) * 16, 8, 30); c.fillStyle = T('#E07A5F'); for (let k = 0; k < 6; k += 2) c.fillRect(px + k * 9, y - 10 - hash(k + q * 9) * 16, 8, 3); });
      const sea = c.createLinearGradient(0, y, 0, H); sea.addColorStop(0, T('#3FA7DE')); sea.addColorStop(1, T('#0C5C9E')); c.fillStyle = sea; c.fillRect(-10, y, W + 20, H);
      items(.35, 280, 21, .5, (px, q) => { const yy = y + 14 + q * 10; c.fillStyle = T('#FFFFFF'); c.beginPath(); c.moveTo(px, yy - 40); c.lineTo(px + 20, yy - 6); c.lineTo(px, yy - 6); c.fill(); c.fillStyle = T('#D9261C'); c.beginPath(); c.moveTo(px - 2, yy - 34); c.lineTo(px - 14, yy - 6); c.lineTo(px - 2, yy - 6); c.fill(); c.fillStyle = T('#5B3A22'); c.beginPath(); c.moveTo(px - 18, yy - 3); c.lineTo(px + 24, yy - 3); c.lineTo(px + 17, yy + 5); c.lineTo(px - 11, yy + 5); c.fill(); });
      c.strokeStyle = T('#BFE6FA'); c.lineCap = 'round'; for (let k = 0; k < 26; k++) { const d = hash(k * 5.1), yy = y + 10 + d * d * (H - y), o = x * (.3 + d * 2), px = ((hash(k) * (W + 120) - o) % (W + 120) + W + 120) % (W + 120) - 60; c.globalAlpha = .3 + d * .5; c.lineWidth = 1 + d * 2; c.beginPath(); c.moveTo(px, yy); c.quadraticCurveTo(px + 8 + d * 12, yy - 3 - d * 3, px + 18 + d * 26, yy); c.stroke(); } c.globalAlpha = 1; c.restore(); return;
    }
    // tren y coche
    const biome = noise(x / 2600, 71), sea = biome > .62;
    ridge(.05, H * .62, 84, 120, 1, T('#A9C6E4'), true); ridge(.09, H * .64, 58, 95, 3, T('#86B0CF'), true);
    ridge(.17, H * .66, 34, 150, 5, T('#7CC08B'));
    if (sea) { c.fillStyle = T('#49AEDD'); c.fillRect(0, H * .63, W, H * .14); c.fillStyle = T('#8FD3F0'); for (let k = 0; k < 9; k++) c.fillRect(((hash(k) * W * 1.4 - x * .22) % (W * 1.4) + W * 1.4) % (W * 1.4) - 40, H * (.65 + k * .012), 34, 1.6); }
    items(.22, 210, 31, .55, (px, q, i) => { const y = H * .69; for (let k = 0; k < 4 + q * 3; k++) { const w = 15 + hash(i + k) * 9, hh = 12 + hash(i * k + 2) * 12, xx = px + k * 19; c.fillStyle = T('#FFF4E2'); c.fillRect(xx, y - hh, w, hh + 8); c.fillStyle = T(['#D9534A', '#C8623E', '#E07A5F'][k % 3]); c.beginPath(); c.moveTo(xx - 3, y - hh); c.lineTo(xx + w / 2, y - hh - 9); c.lineTo(xx + w + 3, y - hh); c.fill(); c.fillStyle = night ? '#FFD66B' : T('#7C93B0'); c.fillRect(xx + w / 2 - 2, y - hh + 5, 4, 4); } if (q > .5) { c.fillStyle = T('#F3E3CC'); c.fillRect(px + 30, y - 46, 10, 46); c.fillStyle = T('#7A8CA8'); c.beginPath(); c.moveTo(px + 28, y - 46); c.lineTo(px + 35, y - 62); c.lineTo(px + 42, y - 46); c.fill(); } });
    ridge(.3, H * .75, 26, 170, 8, T('#5DB368'));
    items(.36, 34, 41, .55, (px, q, i) => { const y = H * .76 - noise((px + x * .3) / 170, 8) * 20, s = .7 + q * .6; if (hash(i) > .5) { c.fillStyle = T('#2F8A55'); c.beginPath(); c.moveTo(px, y - 26 * s); c.lineTo(px + 8 * s, y + 4); c.lineTo(px - 8 * s, y + 4); c.fill(); } else { c.fillStyle = T('#3F9C4E'); c.beginPath(); c.arc(px, y - 8 * s, 10 * s, 0, TAU); c.fill(); } });
    // campos en franjas
    const o = x * .75; c.fillStyle = T('#8ED06A'); c.fillRect(0, H * .8, W, H); for (let i = Math.floor(o / 130) - 1; i * 130 - o < W + 130; i++) { c.fillStyle = T(['#F2CF63', '#A8DB6E', '#74BE55', '#E9B94E'][((i % 4) + 4) % 4]); c.beginPath(); c.moveTo(i * 130 - o + 26, H * .8); c.lineTo(i * 130 - o + 130, H * .8); c.lineTo(i * 130 - o + 104, H * .9); c.lineTo(i * 130 - o - 4, H * .9); c.fill(); }
    c.fillStyle = T('#55A544'); c.fillRect(0, H * .895, W, H);
    items(1.25, 150, 61, .6, (px, q) => { const y = H * .97, s = 1 + q * .5; c.fillStyle = T('#7A5330'); c.fillRect(px - 3, y - 26 * s, 6, 40); c.fillStyle = T('#2F8A3E'); c.beginPath(); c.arc(px, y - 40 * s, 21 * s, 0, TAU); c.fill(); c.fillStyle = T('#4BAA4C'); c.beginPath(); c.arc(px - 5, y - 46 * s, 13 * s, 0, TAU); c.fill(); });
    if (mode === 'coche') { c.fillStyle = T('#5B5E6D'); c.fillRect(0, H * .95, W, H * .05); c.fillStyle = T('#D9DCE6'); c.fillRect(0, H * .9, W, 5); items(3.2, 120, 0, 1, px => c.fillRect(px, H * .9, 5, 16)); return; }
    c.strokeStyle = T('#3C3A48'); c.lineWidth = 1.2; const gp = 340, po = x * 2.4; for (let i = Math.floor(po / gp) - 1; i * gp - po < W + gp; i++) { const px = i * gp - po; c.fillStyle = T('#5A4636'); c.fillRect(px - 3, H * .16, 7, H); c.fillRect(px - 15, H * .22, 31, 4); for (const d of [-12, 12]) { c.beginPath(); c.moveTo(px + d, H * .22); c.quadraticCurveTo(px + gp / 2, H * .36, px + gp + d, H * .22); c.stroke(); } }
  }
  function frame(t) { if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min((t - (last || t)) / 1000, .05); if (t - last < 15) return; last = t; draw(dt); }
  return { start() { if (reduced) { size(); return; } if (!on) { on = true; last = 0; raf = requestAnimationFrame(frame); } }, stop() { on = false; cancelAnimationFrame(raf); }, boost() { boost = clamp(boost + 3, 0, 7); } };
}
