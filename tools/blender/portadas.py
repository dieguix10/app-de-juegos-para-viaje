# Portadas: cov/*.png (y pre/ si falta) -> img/c, img/t y covers.json
import sys,os,json,colorsys
from viva import viva
def hondo(c,blanco):
    h,s,v=colorsys.rgb_to_hsv(*[x/255 for x in c]); s=min(.95,s*1.24)
    for _ in range(30):
        q=[x*255 for x in colorsys.hsv_to_rgb(h,s,v)]
        if not blanco or 1.05/(lum(q)+.05)>=2.9: break
        v*=.98
    return [round(x) for x in q]
from PIL import Image,ImageEnhance,ImageFilter
# donde el color medio de la portada no sirve
FIJO=dict(dosmil=dict(c='#F0830F',b='#F07F0A',t='#F0830F'),cuatro=dict(c='#F7A81B',b='#F9B528',t='#F7A81B',i='#1B1730'),damas=dict(c='#0FA887',b='#0B9A7B',t='#0FA887'),hockey=dict(c='#4A66E8',b='#4060E4',t='#4A66E8'),reversi=dict(c='#E0487F',b='#E2457F',t='#E0487F'))
cov,pre,out,js=sys.argv[1:5]; ids=sys.argv[5:]; J={}
hx=lambda c:'#%02x%02x%02x'%tuple(int(round(max(0,min(255,v)))) for v in c)
def med(im,b): r=im.crop(b).resize((1,1),Image.BOX); return r.getpixel((0,0))
def lum(c): v=[(x/255)/12.92 if x/255<=.04045 else ((x/255+.055)/1.055)**2.4 for x in c]; return .2126*v[0]+.7152*v[1]+.0722*v[2]
TIN=dict(invasores='#5a63ff',planetas='#7a4dff',comepuntos='#3f6bff',joyas='#a24bff',cuatro='#F29B22',damas='#20B698',hockey='#5672EA')
for g in ids:
    f=next((p for p in (f'{cov}/{g}.png',f'{cov}/{g}_e.png',f'{pre}/{g}.png',f'{pre}/{g}_e.png') if os.path.exists(p)),None)
    if not f: print('falta',g); J[g]=dict(c='#ff8a00',b='#e07000',t='#ff8a00',i='#fff'); continue
    im=viva(Image.open(f).convert('RGB'),1.28,1.02); W,H=im.size
    t=[med(im,(0,0,W//9,H//4)),med(im,(W-W//9,0,W,H//4))]; c=max(t,key=lum) if abs(lum(t[0])-lum(t[1]))<.25 else t[0]; b=med(im,(0,int(H*.95),W,H)); m=med(im,(0,int(H*.0),W//12,int(H*.7)))
    w=1.05/(lum(m)+.05); m,b=(hondo(q,w>=1.95) for q in (m,b)); J[g]=dict(c=hx(m),b=hx(b),t=TIN.get(g,hx(m)),i='#fff' if w>=1.95 else '#1B1730'); J[g].update(FIJO.get(g,{}))
    if W<700: im=im.resize((720,900),Image.LANCZOS)
    im.save(f'{out}/c/{g}.webp',quality=80,method=6); im.resize((320,400),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,60,2)).save(f'{out}/t/{g}.webp',quality=80,method=6)
json.dump(J,open(js,'w'),separators=(',',':'))
print(len(J),{d:sum(os.path.getsize(f'{out}/{d}/{x}') for x in os.listdir(f'{out}/{d}'))//1024 for d in('c','t')}); print({k:(v['c'],v['b'],v['i']) for k,v in J.items()})
