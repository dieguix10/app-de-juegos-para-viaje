// Sonidos sintetizados con WebAudio: no hay ni un archivo de audio que descargar.
import { app } from './store.js';
let ac, master, noiseBuf;
export function unlock() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = .5;
    const c = ac.createDynamicsCompressor(); master.connect(c); c.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
function env(g, t, a, d, v) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
export function tone(f, d = .12, { type = 'sine', v = .25, to, at = 0, a = .004 } = {}) {
  if (!app.sound || !ac || ac.state !== 'running') return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  env(g, t, a, d, v); o.connect(g); g.connect(master); o.start(t); o.stop(t + a + d + .05);
}
export function noise(d = .15, { v = .2, f = 1200, to, q = .8, at = 0, type = 'lowpass' } = {}) {
  if (!app.sound || !ac || ac.state !== 'running') return;
  const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q;
  env(g, t, .003, d, v); s.connect(b); b.connect(g); g.connect(master); s.start(t, Math.random() * .5); s.stop(t + d + .05);
}
const N = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
export const scale = i => 392 * 2 ** (N[Math.max(0, Math.min(N.length - 1, i))] / 12);
export const sfx = {
  tap: () => tone(520, .05, { type: 'triangle', v: .14 }),
  place: () => { noise(.05, { f: 900, v: .22 }); tone(190, .07, { type: 'triangle', v: .28 }); },
  card: () => noise(.07, { f: 3200, to: 900, v: .16, type: 'bandpass' }),
  pop: (i = 0) => tone(420 * 2 ** (i / 12), .09, { to: 760 * 2 ** (i / 12), v: .22 }),
  note: (i, v = .2) => tone(scale(i), .22, { type: 'triangle', v }),
  coin: () => { tone(988, .07, { type: 'square', v: .08 }); tone(1319, .18, { type: 'square', v: .08, at: .07 }); },
  ok: () => { tone(587, .1, { type: 'triangle' }); tone(880, .18, { type: 'triangle', at: .08 }); },
  bad: () => { tone(200, .16, { type: 'sawtooth', v: .1, to: 130 }); },
  jump: () => tone(300, .14, { type: 'square', v: .07, to: 620 }),
  hit: () => { noise(.08, { f: 1800, to: 300, v: .3 }); tone(160, .08, { v: .3, to: 80 }); },
  brick: (i = 0) => tone(330 * 2 ** ((i % 14) / 12), .07, { type: 'square', v: .08 }),
  boom: () => { noise(.4, { f: 900, to: 60, v: .45 }); tone(110, .35, { to: 35, v: .4 }); },
  shoot: () => tone(900, .1, { type: 'square', v: .05, to: 200 }),
  whoosh: () => noise(.18, { f: 500, to: 3500, v: .16, type: 'bandpass' }),
  tick: () => tone(1200, .025, { type: 'square', v: .05 }),
  roll: () => { for (let i = 0; i < 5; i++) noise(.03, { f: 2400, v: .16, at: i * .05 + Math.random() * .02 }); },
  stamp: () => { noise(.1, { f: 500, v: .5 }); tone(90, .14, { v: .5, to: 50 }); },
  horn: () => { for (const f of [311, 370, 466]) tone(f, .6, { type: 'sawtooth', v: .05, a: .05 }); },
  win: () => [0, 2, 3, 5, 8].forEach((n, i) => tone(scale(n), .3, { type: 'triangle', v: .22, at: i * .09 })),
  lose: () => [440, 392, 330, 262].forEach((f, i) => tone(f, .24, { type: 'triangle', v: .18, at: i * .12 })),
};
// iPhone no tiene navigator.vibrate; el interruptor nativo de iOS 17.4+ da un toque háptico al pulsar su etiqueta.
let sw;
export function vib(ms = 10) {
  if (!app.vib) return;
  if (navigator.vibrate) { try { navigator.vibrate(ms); } catch { /* nada */ } return; }
  if (!sw) { sw = document.createElement('label'); sw.style.cssText = 'position:fixed;left:-99px;opacity:0;pointer-events:none'; sw.setAttribute('aria-hidden', 'true'); const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; sw.append(i); document.body.append(sw); }
  sw.click();
}
