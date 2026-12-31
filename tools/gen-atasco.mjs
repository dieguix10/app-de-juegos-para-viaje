import fs from 'fs';import{mulberry}from'./rng.mjs';
// Aparcamiento 6x6. Vehículo: [horizontal, línea, largo]; estado: posiciones.
const r=mulberry(20261);const out={};let tries=0;const t0=Date.now();
function gen(){
 const g=Array(36).fill(0),V=[];const put=(h,l,p,n)=>{for(let i=0;i<n;i++){const c=h?l*6+p+i:(p+i)*6+l;if(g[c])return false}
  for(let i=0;i<n;i++)g[h?l*6+p+i:(p+i)*6+l]=1;V.push([h,l,n,p]);return true};
 put(1,2,r()*4|0,2);const N=6+(r()*7|0);let k=0;
 while(V.length<N&&k++<200){const h=r()<.45?1:0,n=r()<.68?2:3,l=r()*6|0,p=r()*(7-n)|0;if(h&&l==2)continue;put(h,l,p,n)}
 return V}
function explore(V){
 const n=V.length,key=p=>{let s=0;for(let i=0;i<n;i++)s=s*5+p[i];return s};
 const start=V.map(v=>v[3]),idx=new Map([[key(start),0]]),S=[start],adj=[];
 for(let q=0;q<S.length;q++){if(S.length>60000)return null;const p=S[q],g=new Uint8Array(36);
  for(let i=0;i<n;i++){const[h,l,m]=V[i];for(let j=0;j<m;j++)g[h?l*6+p[i]+j:(p[i]+j)*6+l]=1}
  const a=[];for(let i=0;i<n;i++){const[h,l,m]=V[i];
   for(const d of[-1,1]){let x=p[i];while(1){const c=d<0?x-1:x+m;if(c<0||c>5||g[h?l*6+c:c*6+l])break;x+=d;const np=p.slice();np[i]=x;const kk=key(np);let id=idx.get(kk);if(id===undefined){id=S.length;idx.set(kk,id);S.push(np)}a.push(id)}}}
  adj.push(a)}
 const D=new Int32Array(S.length).fill(-1),Q=[];S.forEach((p,i)=>{if(p[0]==4){D[i]=0;Q.push(i)}});
 if(!Q.length)return null;for(let q=0;q<Q.length;q++)for(const b of adj[Q[q]])if(D[b]<0){D[b]=D[Q[q]]+1;Q.push(b)}
 let bi=0;for(let i=0;i<S.length;i++)if(D[i]>D[bi])bi=i;return{d:D[bi],p:S[bi]}}
const want=60,by={};
while(Date.now()-t0<150e3){tries++;const V=gen(),e=explore(V);if(!e||e.d<5)continue;
 const s=V.map((v,i)=>(v[0]?'h':'v')+v[1]+e.p[i]+v[2]).join('');(by[e.d]??=new Set()).add(s)}
const ds=Object.keys(by).map(Number).sort((a,b)=>a-b);let L=[];const max=ds.at(-1);
for(const d of ds){const per=d<12?3:d<20?3:3;L.push(...[...by[d]].sort((a,b)=>a.length-b.length).slice(0,per).map(s=>[d,s]))}
while(L.length>want){const i=1+(L.length-2)*Math.random()|0;L.splice(i,1)}
fs.writeFileSync('../src/data/atasco.js','// [movimientos mínimos, vehículos]\nexport default '+JSON.stringify(L)+'\n');
console.log('atasco',tries,L.length,L.map(x=>x[0]).join(' '));
