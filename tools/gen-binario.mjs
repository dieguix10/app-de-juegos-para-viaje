import fs from 'fs';import{mulberry,shuf}from'./rng.mjs';
const r=mulberry(1010);
function mk(n){const rows=[];for(let m=0;m<1<<n;m++){let b=0;for(let i=0;i<n;i++)b+=m>>i&1;if(b!=n/2)continue;let ok=true;for(let i=0;i<n-2;i++){const t=m>>i&7;if(t==0||t==7){ok=false;break}}if(ok)rows.push(m)}return rows}
const R={6:mk(6),8:mk(8),10:mk(10)};
function full(n){const g=[];const cnt=Array(n).fill(0);let nodes=0;const go=y=>{if(nodes++>4000)return false;if(y==n){const cols=new Set();for(let x=0;x<n;x++){let c=0;for(let y=0;y<n;y++)c|=(g[y]>>x&1)<<y;cols.add(c)}return cols.size==n}
  for(let t=0;t<60;t++){const m=R[n][r()*R[n].length|0];if(g.includes(m))continue;let ok=true;for(let x=0;x<n&&ok;x++){const b=m>>x&1;if(y>1&&(g[y-1]>>x&1)==b&&(g[y-2]>>x&1)==b)ok=false;const c=cnt[x]+b;if(c>n/2||y+1-c>n/2)ok=false}if(!ok)continue;
   g.push(m);for(let x=0;x<n;x++)cnt[x]+=m>>x&1;if(go(y+1))return true;g.pop();for(let x=0;x<n;x++)cnt[x]-=m>>x&1}return false};return go(0)?g:null}
function count(n,G){ // G: array -1/0/1
 const cand=[];for(let y=0;y<n;y++){let mk=0,v=0;for(let x=0;x<n;x++)if(G[y*n+x]>=0){mk|=1<<x;v|=G[y*n+x]<<x}cand.push(R[n].filter(m=>(m&mk)==v))}
 let c=0,nodes=0;const g=[],cnt=Array(n).fill(0);const go=y=>{if(c>1)return;if(nodes++>60000){c=9;return}if(y==n){const s=new Set();for(let x=0;x<n;x++){let q=0;for(let y=0;y<n;y++)q|=(g[y]>>x&1)<<y;s.add(q)}if(s.size==n)c++;return}
  for(const m of cand[y]){if(g.includes(m))continue;let ok=true;for(let x=0;x<n&&ok;x++){const b=m>>x&1;if(y>1&&(g[y-1]>>x&1)==b&&(g[y-2]>>x&1)==b)ok=false;const k=cnt[x]+b;if(k>n/2||y+1-k>n/2)ok=false}if(!ok)continue;g.push(m);for(let x=0;x<n;x++)cnt[x]+=m>>x&1;go(y+1);g.pop();for(let x=0;x<n;x++)cnt[x]-=m>>x&1}};go(0);return c}
const L=[];for(const[n,q,keep]of[[6,18,0],[8,26,0],[10,16,.3]]){for(let k=0;k<q;){const f=full(n);if(!f)continue;const G=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)G.push(f[y]>>x&1);const sol=G.slice();let min=Math.floor(n*n*(keep||.26+.14*(1-k/q)));let left=n*n;for(const i of shuf([...G.keys()],r)){if(left<=min)break;const o=G[i];G[i]=-1;if(count(n,G)!=1)G[i]=o;else left--}
  L.push([n,G.map((v,i)=>v<0?(sol[i]?'b':'a'):v).join('')]);k++}console.log('binario',n)}
fs.writeFileSync('../src/data/binario.js','// 0/1 dados; a/b = hueco cuya solución es 0/1\nexport default '+JSON.stringify(L)+'\n');
