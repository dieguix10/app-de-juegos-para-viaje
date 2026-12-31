import fs from 'fs';import{mulberry,shuf}from'./rng.mjs';
const r=mulberry(4242);
function make(n,maxc){ // rellena la cuadrícula con caminos que no se tocan a sí mismos
 const g=new Int8Array(n*n).fill(-1),P=[];const nb=c=>{const x=c%n,y=c/n|0,o=[];if(x)o.push(c-1);if(x<n-1)o.push(c+1);if(y)o.push(c-n);if(y<n-1)o.push(c+n);return o};
 const free=()=>{let b=[],bd=9;for(let c=0;c<n*n;c++)if(g[c]<0){const d=nb(c).filter(q=>g[q]<0).length;if(d<bd){bd=d;b=[c]}else if(d==bd)b.push(c)}return b.length?b[r()*b.length|0]:-1};
 let c;while((c=free())>=0){const id=P.length;if(id>=maxc)return null;const p=[c];g[c]=id;const max=n+2+(r()*n*1.6|0);
  while(p.length<max){const h=p.at(-1);const o=nb(h).filter(q=>g[q]<0&&nb(q).filter(z=>g[z]==id).length==1);if(!o.length)break;
   o.sort((a,b)=>nb(a).filter(q=>g[q]<0).length-nb(b).filter(q=>g[q]<0).length);const q=r()<.7?o[0]:o[r()*o.length|0];g[q]=id;p.push(q)}
  if(p.length<3)return null;P.push(p)}
 return P}
function count(n,P,lim=2){ // cuenta soluciones que llenan el tablero (poda sencilla)
 const g=new Int8Array(n*n).fill(-1),k=P.length,E=P.map(p=>[p[0],p.at(-1)]);E.forEach((e,i)=>{g[e[0]]=i;g[e[1]]=i});let c=0,nodes=0;
 const nb=[];for(let i=0;i<n*n;i++){const x=i%n,y=i/n|0,o=[];if(x)o.push(i-1);if(x<n-1)o.push(i+1);if(y)o.push(i-n);if(y<n-1)o.push(i+n);nb.push(o)}
 const heads=E.map(e=>e[0]),done=Array(k).fill(false);
 const ok=()=>{for(let i=0;i<n*n;i++)if(g[i]<0){let f=0;for(const q of nb[i]){if(g[q]<0)f++;else for(let j=0;j<k;j++)if(!done[j]&&(heads[j]==q||E[j][1]==q)){f++;break}}if(f<2)return false}
  // cada pareja debe poder alcanzarse
  for(let j=0;j<k;j++)if(!done[j]){const s=new Uint8Array(n*n),Q=[heads[j]];s[heads[j]]=1;let hit=false;while(Q.length&&!hit){const a=Q.pop();for(const q of nb[a]){if(q==E[j][1]){hit=true;break}if(!s[q]&&g[q]<0){s[q]=1;Q.push(q)}}}if(!hit)return false}
  return true};
 const go=()=>{if(++nodes>30000){c=99;return}if(c>=lim)return;let bj=-1,bo=null;for(let j=0;j<k;j++)if(!done[j]){const o=nb[heads[j]].filter(q=>g[q]<0||q==E[j][1]);if(!bo||o.length<bo.length){bo=o;bj=j}}
  if(bj<0){for(let i=0;i<n*n;i++)if(g[i]<0)return;c++;return}
  const h=heads[bj];for(const q of bo){if(q==E[bj][1]){done[bj]=true;if(ok())go();done[bj]=false}else{g[q]=bj;heads[bj]=q;if(ok())go();g[q]=-1;heads[bj]=h}if(c>=lim)return}};
 go();return c}
const L=[];const plan=[[5,12,5],[6,22,6],[7,26,8],[8,22,9],[9,8,10]];const t0=Date.now();
for(const[n,q,mc]of plan){let k=0,t=0;const S=new Set(),st=Date.now();while(k<q){t++;const P=make(n,mc);if(!P||P.length<n-2)continue;const uniq=Date.now()-st<60e3;if(uniq&&count(n,P)!=1)continue;
  const s=P.map(p=>p[0].toString(36).padStart(2,0)+p.at(-1).toString(36).padStart(2,0)).join('');if(S.has(s))continue;S.add(s);k++;L.push([n,s])}console.log(n,k,t)}
fs.writeFileSync('../src/data/cables.js','// [tamaño, parejas de extremos en base 36]\nexport default '+JSON.stringify(L)+'\n');console.log('cables',L.length,(Date.now()-t0)/1e3);
