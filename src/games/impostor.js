import { h, shuffle, pick, irnd } from '../core/util.js';
import { icon } from '../icons.js';
import { avatar, podio } from '../core/juntos.js';
import { TEMAS } from '../data/grupo.js';
import { reunir, pasar, pantalla, boton, reloj, marcador, COLG, oscuro } from '../core/grupo.js';
export default api => {
  let J = [], pts = [], R = null, rel = null, ronda = 0; const usadas = new Set(), RON = 3, BG = ['#5B2CF0', '#fff', '#2E1296'];
  const quien = i => h('div.ficha-j', null, avatar(api, J[i].a, 150));
  function nueva() { ronda++; const t = pick(Object.keys(TEMAS)), L = TEMAS[t].filter(p => !usadas.has(p)), p = pick(L.length ? L : TEMAS[t]); usadas.add(p); const o = shuffle(J.map((_, i) => i)), k = J.length > 7 ? 2 : 1; R = { t, p, imp: o.slice(0, k), primero: pick(J.map((_, i) => i)) }; reparte(0); }
  function reparte(i) { if (i >= J.length) return habla(); pasar(api, J[i], { s: 'Verás tu carta. Que nadie más mire.' }, () => carta(i)); }
  function carta(i) {
    const soy = R.imp.includes(i); let vista = false; const seguir = boton(i === J.length - 1 ? 'Ya está, a jugar' : 'Vista. Tapar y pasar', () => { api.sfx.ok(); reparte(i + 1); }, 'fuerte'); seguir.style.visibility = 'hidden';
    const c = h('button.gcarta', { 'aria-label': 'Ver mi carta', onclick: () => { c.classList.toggle('abierta'); api.sfx.card(); api.vib(10); if (!vista) { vista = true; seguir.style.visibility = ''; } } }, h('div.dorso', null, h('i', { html: icon('ojo') }), h('h3', null, 'Toca para verla')), h('div.frente', null, soy ? [avatar(api, 0, 110), h('h3', { style: { color: '#E82E3F' } }, 'Eres el impostor'), h('small', null, api.opts.pista ? `El tema es: ${R.t.toLowerCase()}` : 'Disimula y descubre la palabra')] : [h('small', null, R.t), h('h3', null, R.p), h('small', null, 'Guárdala en secreto')]));
    pantalla(api, 'vercarta', h('h2', null, J[i].n), c, h('div.gpie', null, seguir));
  }
  function habla() {
    api.theme(...BG); const n = h('div.seg-n'), b = h('i'), T = Math.min(300, 60 + J.length * 25); rel?.para();
    pantalla(api, 'habla', h('p', null, `Ronda ${ronda} de ${RON}`), quien(R.primero), h('h2', null, `Empieza ${J[R.primero].n}`), h('p', null, 'Decid una pista cada uno, por turnos. Después, hablad: ¿quién no sabe la palabra?'), n, h('div.greloj', null, b), h('div.gpie', null, boton('Votar', () => { rel.para(); vota(); }, 'fuerte')));
    rel = reloj(api, T, q => { n.textContent = `${Math.floor(q / 60)}:${String(Math.ceil(q) % 60).padStart(2, '0')}`; b.style.transform = `scaleX(${q / T})`; }, () => { api.sfx.horn(); vota(); });
  }
  function vota() { let s = new Set(); const k = R.imp.length, ok = boton('Descubrir', () => fin([...s]), 'fuerte'); ok.disabled = true; api.theme('#8C2CE0', '#fff', '#3C1296'); const g = h('div.votos', null, J.map((p, i) => h('button', { 'aria-pressed': 'false', onclick: e => { api.sfx.tick(); if (s.has(i)) s.delete(i); else { if (s.size >= k) s.delete([...s][0]); s.add(i); } [...g.children].forEach((x, j) => x.setAttribute('aria-pressed', String(s.has(j)))); ok.disabled = s.size !== k; void e; } }, avatar(api, p.a, 76), h('span', null, p.n)))); pantalla(api, 'vota', h('h2', null, k > 1 ? '¿Quiénes son los impostores?' : '¿Quién es el impostor?'), h('p', null, k > 1 ? 'Contad tres y señalad. Marcad a los dos más votados.' : 'Contad tres y señalad todos a la vez. Marcad a la persona más votada.'), g, h('div.gpie', null, ok)); }
  function fin(v) {
    const a = v.filter(i => R.imp.includes(i)), bien = a.length === R.imp.length; api.sfx.roll(); api.theme(bien ? '#17A864' : '#E82E4A', '#fff', bien ? '#0A6A5A' : '#8E0F4C'); const nom = R.imp.map(i => J[i].n).join(' y ');
    const sigue = adiv => { const g = adiv ? 'imp' : bien ? 'todos' : 'imp'; J.forEach((_, i) => { const imp = R.imp.includes(i); if (g === 'todos' && !imp) pts[i]++; if (g === 'imp' && imp) pts[i] += adiv && bien ? 1 : 2; }); ronda >= RON ? acaba() : marcador(api, J, pts, { titulo: `Ronda ${ronda} de ${RON}`, texto: g === 'todos' ? 'Un punto para cada persona que no era impostora.' : `${nom} se lleva${R.imp.length > 1 ? 'n' : ''} los puntos.`, boton: 'Otra palabra' }, nueva); };
    api.after(420, () => { bien ? api.sfx.win() : api.sfx.lose(); }); pantalla(api, 'pasar', h('p', null, bien ? '¡Lo habéis pillado!' : `No era ${v.map(i => J[i].n).join(' ni ')}…`), h('div.ficha-j', null, R.imp.map(i => avatar(api, J[i].a, R.imp.length > 1 ? 130 : 170))), h('h2', null, R.imp.length > 1 ? `Eran ${nom}` : `Era ${nom}`), h('p', null, bien ? `Última oportunidad: si ${nom} acierta la palabra, se salva.` : `La palabra era «${R.p}».`), h('div.gpie', null, bien ? [boton('No la acierta', () => { api.toast(`La palabra era «${R.p}»`, 2600); sigue(false); }, 'fuerte'), boton('¡La acierta!', () => { api.toast(`Sí, era «${R.p}»`, 2600); sigue(true); })] : boton('Seguir', () => sigue(false), 'fuerte')));
  }
  const acaba = () => podio(api, pts, { nombres: J.map(p => p.n), caras: J.map(p => p.a), colores: J.map(p => p.c), delay: 300 });
  api.theme(...BG); reunir(api, { min: 3, max: 12 }, l => { J = l; pts = J.map(() => 0); nueva(); }); void irnd; void COLG; void oscuro;
  return { destroy() { rel?.para(); }, clock: false };
};
