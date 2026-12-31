// Guardado local. Si el navegador lo bloquea, todo sigue en memoria.
const K = 'ventanilla:', mem = {}; // prefijo de la primera versión: se mantiene para no perder partidas
function read(k) { try { return JSON.parse(localStorage.getItem(K + k)); } catch { return null; } }
function write(k, v) { try { v == null ? localStorage.removeItem(K + k) : localStorage.setItem(K + k, JSON.stringify(v)); } catch { /* sin espacio o bloqueado */ } }

export const app = Object.assign({ sound: true, vib: true, theme: 'auto', days: {}, seen: {} }, read('app'));
export const saveApp = () => write('app', app);

const blank = () => ({ plays: 0, wins: 0, streak: 0, best: {}, levels: {}, stamps: [0, 0, 0], last: 0, time: 0, opts: {}, fav: false, level: 0 });
export function game(id) { return mem[id] ??= Object.assign(blank(), read('g:' + id)); }
export const saveGame = id => write('g:' + id, mem[id]);
export const getSave = id => read('s:' + id);
export const putSave = (id, v) => write('s:' + id, v);
export function wipe() { try { Object.keys(localStorage).filter(k => k.startsWith(K)).forEach(k => localStorage.removeItem(k)); } catch { /* nada */ } }
