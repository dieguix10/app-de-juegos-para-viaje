// Hilo aparte para que la máquina piense sin congelar la pantalla.
import { M } from './motor/index.js';
onmessage = e => { const { id, j, st, dif } = e.data; postMessage({ id, r: M[j](st, dif) }); };
