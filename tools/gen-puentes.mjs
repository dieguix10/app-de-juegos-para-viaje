import fs from 'fs';import{mulberry,shuf}from'./rng.mjs';
const r=mulberry(31337);
function make(w,h,n){const I=[[r()*w|0,r()*h|0]],g=new Map([[I[0].join(),0]]),B=[];const occ=new Set([I[0].join()]);let t=0;
 while(I.length<n&&t++<600){const i=r()*I.length|0,[x,y]=I[i],[dx,dy]=[[1,0],[-1,0],[0,1],[0,-1]][r()*4|0],L=2+(r()*4|0);let ok=true;const P=[];for(let k=1;k<=L;k++){const X=x+dx*k,Y=y+dy*k;if(X<0||Y<0||X>=w||Y>=h||occ.has(X+','+Y)){ok=false;break}P.push(X+','+Y)}
  if(!ok)continue;const X=x+dx*L,Y=y+dy*L;let adj=false;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(g.has((X+a)+','+(Y+b)))adj=true;if(adj)continue;P.forEach(p=>occ.add(p));g.set(X+','+Y,I.length);B.push([i,I.length,r()<.45?2:1]);I.push([X,Y])}
 if(I.length<n)return null;
 // puentes extra para cerrar ciclos
 const E=edges(I);for(const e of shuf(E.slice(),r)){if(B.some(b=>(b[0]==e[0]&&b[1]==e[1])||(b[0]==e[1]&&b[1]==e[0])))continue;if(B.some(b=>cross(I,b,e)))continue;if(r()<.35)B.push([e[0],e[1],r()<.4?2:1])}
 const d=I.map(()=>0);B.forEach(b=>{d[b[0]]+=b[2];d[b[1]]+=b[2]});if(d.some(v=>v>8))return null;return I.map((p,i)=>[...p,d[i]])}
export function edges(I){const E=[];I.forEach(([x,y],i)=>{let R=-1,D=-1;I.forEach(([X,Y],j)=>{if(Y==y&&X>x&&(R<0||X<I[R][0]))R=j;if(X==x&&Y>y&&(D<0||Y<I[D][1]))D=j});if(R>=0)E.push([i,R]);if(D>=0)E.push([i,D])});return E}
export function cross(I,a,b){const h=e=>I[e[0]][1]==I[e[1]][1];if(h(a)==h(b))return false;const[H,V]=h(a)?[a,b]:[b,a];const y=I[H[0]][1],x=I[V[0]][0];const x1=Math.min(I[H[0]][0],I[H[1]][0]),x2=Math.max(I[H[0]][0],I[H[1]][0]),y1=Math.min(I[V[0]][1],I[V[1]][1]),y2=Math.max(I[V[0]][1],I[V[1]][1]);return x>x1&&x<x2&&y>y1&&y<y2}
function count(I){const E=edges(I),X=E.map((a,i)=>E.map((b,j)=>i!=j&&cross(I,a,b)?j:-1).filter(j=>j>=0)),v=E.map(()=>-1),inc=I.map((_,i)=>E.map((e,j)=>e.includes(i)?j:-1).filter(j=>j>=0));let c=0,nodes=0;
 const go=()=>{if(c>1||++nodes>40000){if(nodes>40000)c=9;return}
  let bi=-1,bs=1e9;for(let i=0;i<I.length;i++){let s=I[i][2],mx=0,f=0;for(const j of inc[i])if(v[j]>=0)s-=v[j];else{mx+=X[j].some(q=>v[q]>0)?0:2;f++}if(s<0||s>mx)return;if(f){const sl=(mx-s)*10+f;if(sl<bs){bs=sl;bi=i}}}
  if(bi<0){const s=new Set([0]),Q=[0];while(Q.length){const a=Q.pop();for(const j of inc[a])if(v[j]>0){const b=E[j][0]==a?E[j][1]:E[j][0];if(!s.has(b)){s.add(b);Q.push(b)}}}if(s.size==I.length)c++;return}
  const j=inc[bi].find(j=>v[j]<0);for(const k of[2,1,0]){if(k&&X[j].some(q=>v[q]>0))continue;v[j]=k;go();v[j]=-1}};go();return c}
const L=[];for(const[w,h,n,q]of[[5,6,6,6],[6,8,9,12],[7,9,13,16],[7,10,17,14],[8,11,21,12]]){let k=0,t=0;const S=new Set();while(k<q){t++;const I=make(w,h,n);if(!I||count(I)!=1)continue;const s=I.map(p=>p.map(z=>z.toString(36)).join('')).join('');if(S.has(s))continue;S.add(s);k++;L.push([w,h,s])}console.log('puentes',w,h,n,t)}
fs.writeFileSync('../src/data/puentes.js','export default '+JSON.stringify(L)+'\n');
