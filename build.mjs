// Compila src/ → dist/. Sin dependencias en la app final: un HTML, un CSS, dos JS, la tipografía, los iconos y las imágenes.
import { build } from 'esbuild'; import fs from 'node:fs'; import crypto from 'node:crypto'; import path from 'node:path';
import { GAMES } from './src/catalog.js'; const { version } = JSON.parse(fs.readFileSync('package.json'));
const D = 'dist'; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D);
const have = GAMES.filter(g => fs.existsSync(`src/games/${g.id}.js`));
fs.writeFileSync('src/games/index.js', '// Generado por build.mjs\n' + have.map(g => `import ${g.id} from './${g.id}.js';`).join('\n') + `\nexport default { ${have.map(g => g.id).join(', ')} };\n`);
if (have.length < GAMES.length) console.log('Faltan', GAMES.length - have.length, 'juegos');
await build({ entryPoints: ['src/app.js'], define: { VERSION: JSON.stringify(version) }, bundle: true, minify: true, format: 'esm', target: ['safari16'], outfile: `${D}/app.js`, loader: { '.txt': 'text', '.json': 'json' }, legalComments: 'none' });
await build({ entryPoints: ['src/ia.js'], bundle: true, minify: true, format: 'iife', target: ['safari16'], outfile: `${D}/ia.js`, legalComments: 'none' });
await build({ entryPoints: ['src/style.css'], minify: true, target: ['safari16'], outfile: `${D}/app.css`, external: ['*.woff2'], bundle: true });
for (const f of ['index.html', 'manifest.webmanifest']) fs.copyFileSync('src/' + f, `${D}/${f}`);
for (const d of ['fonts', 'icons', 'img']) fs.cpSync('src/' + d, `${D}/${d}`, { recursive: true });
fs.writeFileSync(`${D}/.nojekyll`, '');
const files = []; const walk = p => { for (const f of fs.readdirSync(p).sort()) { const q = path.join(p, f); if (fs.statSync(q).isDirectory()) walk(q); else if (!f.startsWith('.')) files.push(path.relative(D, q)); } }; walk(D);
const hash = crypto.createHash('sha1'); for (const f of files) hash.update(f).update(fs.readFileSync(`${D}/${f}`)); const v = hash.digest('hex').slice(0, 10);
fs.writeFileSync(`${D}/sw.js`, fs.readFileSync('src/sw.js', 'utf8').replace('__VERSION__', v).replace('__FILES__', JSON.stringify(Object.fromEntries(files.map(f => [f === 'index.html' ? './' : f, crypto.createHash('sha1').update(fs.readFileSync(`${D}/${f}`)).digest('hex').slice(0, 8)])))));
console.log('dist', v, files.length, 'archivos', (files.reduce((s, f) => s + fs.statSync(`${D}/${f}`).size, 0) / 1024 | 0) + ' KB');
