// Retos del día y racha. Los tres retos dependen solo de la fecha y nunca son de los juegos para varios: todos los móviles ven los mismos.
import { today, rng, pick, shuffle } from './core/util.js';
import { app } from './core/store.js';
import { GAMES, LINES, goal } from './catalog.js';
export function dailyList(d = today()) {
  const r = rng(d * 7 + 13), ls = shuffle(LINES.map(l => l.id).filter(l => l !== 'amigos'), r).slice(0, 3);
  return ls.map((l, i) => {
    const g = pick(GAMES.filter(g => g.l === l && g.id !== 'minigolf'), r); const k = g.s[0][0];
    if (g.lv && k === 'l') return { g, t: 'Completa un nivel', f: x => x.win };
    if (k === 'p') { const j = i === 2 ? 1 : 0; const [t, f] = goal(g, j); return { g, t, f }; }
    if (k === 'f') { const [t, f] = goal(g, 0); return { g, t, f }; }
    return { g, t: 'Gana una partida', f: x => x.win };
  });
}
export function streak() { let n = 0; const d = new Date(); if (!app.days[today(d)]) d.setDate(d.getDate() - 1); while (app.days[today(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
