import fs from 'fs';import{mulberry,shuf}from'./rng.mjs';
const r=mulberry(777),t0=Date.now(),found=[];
function room(w,h){const g=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x&&y&&x<w-1&&y<h-1?1:0));
 const n=2+r()*((w*h)/9)|0;for(let i=0;i<n;i++){const x=1+r()*(w-2)|0,y=1+r()*(h-2)|0;g[y][x]=0;if(r()<.35&&x+1<w-1)g[y][x+1]=0}
 const F=[];g.forEach((q,y)=>q.forEach((c,x)=>c&&F.push(y*w+x)));if(F.length<w*h*.32)return null;
 const s=new Set([F[0]]),Q=[F[0]];while(Q.length){const c=Q.pop();for(const d of[1,-1,w,-w])if(g[(c+d)/w|0]?.[(c+d)%w]&&!s.has(c+d)){s.add(c+d);Q.push(c+d)}}
 return s.size==F.length?{w,h,g:g.flat(),F}:null}
function solve(R,k){const{w,g,F}=R,goals=shuf(F.slice(),r).slice(0,k).sort((a,b)=>a-b),D=[1,-1,w,-w];
 const reach=(b,p)=>{const s=new Uint8Array(g.length),Q=[p];s[p]=1;let m=p;while(Q.length){const c=Q.pop();if(c<m)m=c;for(const d of D){const n=c+d;if(g[n]&&!s[n]&&!b.includes(n)){s[n]=1;Q.push(n)}}}return[s,m]};
 const seen=new Map();let Q=[];const add=(b,p,d,line,last)=>{const[s,m]=reach(b,p);const k=b.join()+'|'+m;if(seen.has(k))return;seen.set(k,1);Q.push({b,p:m,d,s,line,last})};
 for(const f of F)if(!goals.includes(f))add(goals,f,0,0,-1);
 let best=null;for(let q=0;q<Q.length;q++){if(Q.length>90000)return null;const e=Q[q];if(!best||e.line>best.line||(e.line==best.line&&e.d>best.d))best=e;
  for(let i=0;i<k;i++)for(const d of D){const c=e.b[i],p=c+d,p2=c+2*d;if(e.s[p]&&g[p2]&&!e.b.includes(p2)){const b=e.b.slice();b[i]=p;b.sort((x,y)=>x-y);add(b,p2,e.d+1,e.line+(e.last==i*10+D.indexOf(d)?0:1),b.indexOf(p)*10+D.indexOf(d))}}}
 return best&&{goals,...best}}
const cfg=[[6,6,2],[7,6,2],[7,7,2],[7,7,3],[8,7,3],[8,8,3],[8,7,4]];
while(Date.now()-t0<200e3){const[w,h,k]=cfg[r()*cfg.length|0],R=room(w,h);if(!R)continue;const s=solve(R,k);if(!s||s.d<6)continue;
 const og=s.goals.filter(x=>s.b.includes(x)).length;if(og>k/2)continue;
 let str='';for(let i=0;i<w*h;i++){const G=s.goals.includes(i),B=s.b.includes(i),P=s.p==i;str+=!R.g[i]?'#':B?(G?'*':'$'):P?(G?'+':'@'):G?'.':' '}
 found.push({sc:s.line*2+s.d*.6+k*3,k,w,str,d:s.d})}
found.sort((a,b)=>a.sc-b.sc);const seen=new Set(),L=[];const N=50;const uniq=found.filter(f=>!seen.has(f.str)&&seen.add(f.str));
for(let i=0;i<N;i++){const t=Math.pow(i/(N-1),.8);L.push(uniq[Math.min(uniq.length-1,Math.floor((.12+.88*t)*(uniq.length-1))-0)])}
const U=[...new Set(L)];const topN=uniq.slice(-12);for(const x of topN)if(!U.includes(x)&&U.length<56)U.push(x);U.sort((a,b)=>a.sc-b.sc);
const row=f=>f.str.match(new RegExp('.{'+f.w+'}','g')).join('|');
fs.writeFileSync('../src/data/almacen.js','export default '+JSON.stringify(U.slice(-50).map(f=>[f.d,row(f)]),null,0).replaceAll('],[','],\n[')+'\n');
console.log('almacen',found.length,U.length,U.map(x=>x.d).join(' '));
