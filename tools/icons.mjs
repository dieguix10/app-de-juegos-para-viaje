// Compone el icono de la app: el dado de tools/blender/icono.webp sobre azul. Uso: node tools/icons.mjs
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const img = 'data:image/webp;base64,' + fs.readFileSync(new URL('./blender/icono.webp', import.meta.url)).toString('base64');
const html = (s, k) => `<body style="margin:0;width:${s}px;height:${s}px;overflow:hidden;position:relative;background:radial-gradient(90% 80% at 28% 12%,#7FA2FF,transparent 70%),radial-gradient(80% 70% at 90% 100%,#7A35F5,transparent 75%),linear-gradient(160deg,#4C7BFF,#2F4BFF 55%,#3A2BE8)">
<div style="position:absolute;left:50%;top:${50 + 36 * k}%;width:${70 * k}%;height:${15 * k}%;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,#0B0A5ACC,transparent)"></div>
<img src="${img}" style="position:absolute;left:50%;top:49%;width:${103 * k}%;transform:translate(-50%,-50%);filter:saturate(1.28) contrast(1.04) drop-shadow(0 ${s * .02}px ${s * .03}px #0B0A5A66)">`;
const b = await chromium.launch(), p = await b.newPage();
for (const [n, s, k] of [['180', 180, .96], ['192', 192, .96], ['512', 512, .96], ['512m', 512, .78]]) { await p.setViewportSize({ width: s, height: s }); await p.setContent(html(s, k)); await p.waitForFunction(() => document.images[0].complete); await p.screenshot({ path: `src/icons/${n}.png` }); }
await b.close();
