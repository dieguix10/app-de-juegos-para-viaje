import fs from 'fs';import{mulberry,shuf}from'./rng.mjs';
const r=mulberry(99);
function queens(n){const c=[];const go=y=>{if(y==n)return true;for(const x of shuf([...Array(n).keys()],r)){if(c.includes(x)||(y&&Math.abs(c[y-1]-x)<2))continue;c.push(x);if(go(y+1))return true;c.pop()}return false};go(0);return c}
function sol(n,g,lim=2){let k=0,first=null,other=null;const c=[],used=new Uint8Array(n);const go=(y,cols)=>{if(k>=lim)return;if(y==n){k++;if(!first)first=c.slice();else other=c.slice();return}
  for(let x=0;x<n;x++){if(cols>>x&1||(y&&Math.abs(c[y-1]-x)<2))continue;const z=g[y*n+x];if(used[z])continue;used[z]=1;c.push(x);go(y+1,cols|1<<x);c.pop();used[z]=0}};go(0,0);return[k,first,other]}
const L=[];for(const[n,q]of[[5,6],[6,12],[7,16],[8,18],[9,8]]){let k=0,t=0;const S=new Set();while(k<q){t++;const Q=queens(n),g=new Int8Array(n*n).fill(-1);Q.forEach((x,y)=>g[y*n+x]=y);
  const bias=Q.map(()=>.15+r());let left=n*n-n;while(left){const c=r()*n*n|0;if(g[c]<0)continue;if(r()>bias[g[c]])continue;const x=c%n,y=c/n|0,d=[[1,0],[-1,0],[0,1],[0,-1]][r()*4|0],X=x+d[0],Y=y+d[1];if(X<0||Y<0||X>=n||Y>=n||g[Y*n+X]>=0)continue;g[Y*n+X]=g[c];left--}
  // reparar hasta que la solución sea única
  let ok=false;for(let it=0;it<120;it++){const[c,a,b]=sol(n,g);if(c==1){ok=true;break}const alt=[a,b].find(s=>s&&s.some((x,y)=>x!=Q[y]));if(!alt)break;
   const ys=shuf([...Array(n).keys()].filter(y=>alt[y]!=Q[y]),r);let done=false;for(const y of ys){const cell=y*n+alt[y],old=g[cell];const nbs=shuf([[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[alt[y]+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n).map(([a,b])=>g[b*n+a]).filter(z=>z!=old),r);
    for(const z of nbs){g[cell]=z;// conexión de la región vieja
     const cs=[];for(let i=0;i<n*n;i++)if(g[i]==old)cs.push(i);const s=new Set([cs[0]]),K=[cs[0]];while(K.length){const c=K.pop(),x=c%n;for(const q of[x?c-1:-1,x<n-1?c+1:-1,c-n,c+n])if(q>=0&&q<n*n&&g[q]==old&&!s.has(q)){s.add(q);K.push(q)}}
     if(s.size==cs.length){done=true;break}g[cell]=old}if(done)break}if(!done)break}
  if(!ok)continue;const s=[...g].map(z=>z.toString(36)).join('');if(S.has(s))continue;S.add(s);k++;L.push([n,s])}console.log('reinas',n,t)}
fs.writeFileSync('../src/data/reinas.js','export default '+JSON.stringify(L)+'\n');
