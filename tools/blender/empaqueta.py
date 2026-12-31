import sys,os,json
from PIL import Image
from viva import viva
src,out,js=sys.argv[1:4]; os.makedirs(out,exist_ok=True); F={}; T=0
for g in sorted(os.listdir(src)):
    if g=='m': continue
    I=[(f[:-4],viva(Image.open(f'{src}/{g}/{f}').convert('RGBA'),1.25 if g=='ajedrez' else 1.55)) for f in sorted(os.listdir(f'{src}/{g}'))]; I.sort(key=lambda q:(-q[1].height,q[0])); A=sum((i.width+4)*(i.height+4) for _,i in I); W=max(int(A**.5*1.08),max(i.width for _,i in I)+4); W=(W+7)//8*8
    x=y=2; h=0; R={}
    for n,i in I:
        if x+i.width+2>W: x=2; y+=h+4; h=0
        R[n]=[x,y,i.width,i.height]; x+=i.width+4; h=max(h,i.height)
    H=y+h+2; S=Image.new('RGBA',(W,H),(0,0,0,0))
    for n,i in I: S.paste(i,tuple(R[n][:2]))
    S.save(f'{out}/{g}.webp',quality=86,alpha_quality=92,method=6); T+=os.path.getsize(f'{out}/{g}.webp'); F[g]=dict(w=W,h=H,f=R)
json.dump(F,open(js,'w'),separators=(',',':')); print(len(F),'láminas',T//1024,'KB')
