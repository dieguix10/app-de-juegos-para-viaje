# Portadas de los veinte juegos nuevos
from gente import *; from e2 import *; from e3 import *
from e2 import WD,planeta
import e1,e2,e3
BC=['#ffc21a','#2f6bff','#ff2f3d','#7a3df0','#ff7a1f','#16a05a','#a3202e','#1c1830']
def bola_b(n,loc,r=.5,rot=(0,0,0)):
    c=BC[(n-1)%8]; w=mat('#fffaf0',.12,coat=1); m=mat(c,.12,coat=1); O=[sph(0,0,0,r,w if n>8 else m)]
    if n>8: O.append(lathe([(r*1.003*math.cos(R(a)),r*1.003*math.sin(R(a))) for a in range(-34,35,4)],m))
    O.append(lathe([(r*1.006*math.sin(R(a)),r*1.006*math.cos(R(a))) for a in range(0,29,4)],w,(0,0,0),(90,0,0))); O.append(text(str(n),r*.62,.02,mat(NEG,.3),(0,-r*1.0,0),(90,0,0),.003))
    return group(O,loc,rot)
def billar():
    studio('#0fa36b',rim='#ffe6a0'); O=[box(0,0,-.15,5.4,7.6,.3,mat('#17b87a',.75,coat=0),.05)]
    for x in(-1,1): O.append(box(x*2.95,0,.05,.62,8.4,.62,WD('#8a4a22'),.16)); O.append(box(x*2.58,0,.12,.2,7.6,.34,mat('#0d8f5c',.7,coat=0),.08))
    O.append(box(0,4.1,.05,6.5,.62,.62,WD('#8a4a22'),.16)); O.append(box(0,3.74,.12,5.2,.2,.34,mat('#0d8f5c',.7,coat=0),.08))
    for x in(-1,1): O+= [cyl(x*2.5,3.68,.2,.42,.5,mat('#15101f',.7,coat=0),.05),tor(x*2.5,3.68,.4,.44,.07,mat('#ffb81f',.2,1))]
    group(O,(0,.6,.2),(0,0,-14)); k=.55
    for x,y,n,a in((-.9,1.9,9,(10,0,-10)),(.25,1.65,3,(-6,0,14)),(1.35,1.4,6,(8,0,-20)),(-.35,.75,1,(-10,0,12)),(.8,.55,14,(12,20,6)),(.15,-.35,8,(-8,0,0))): bola_b(n,(x,y,.38+k),k,a)
    sph(-.75,-1.55,.38+k,k,mat('#fffaf0',.08,coat=1)); group([cyl(0,0,0,.075,5.2,WD('#e0a35a'),.02,(0,90,0),.12),cyl(2.72,0,0,.078,.24,mat('#ffffff',.3),.02,(0,90,0)),cyl(2.88,0,0,.074,.09,mat('#2f6bff',.7),.02,(0,90,0))],(-3.3,-3.6,1.55),(0,10,38))
    cam(34,0,15.2,(0,.1,.75))
def bolo(loc,s=1,rot=(0,0,0)):
    w=mat('#ffffff',.14,coat=1); r=mat('#ff2f3d',.2,coat=1); p=suave([(0,0),(.26,.0),(.36,.3),(.5,.85),(.46,1.35),(.27,1.85),(.2,2.15),(.24,2.45),(.31,2.75),(.24,3.05),(0,3.16)],8)
    def zona(a,b): 
        q=[(u[0]*1.012+.004,u[1]) for u in p if a<=u[1]<=b]; return lathe(q,r)
    return group([lathe(p,w),zona(1.92,2.08),zona(2.18,2.34)],loc,rot,s)
def bola_bolos(loc,r,c='#7a2df0',rot=(0,0,0)):
    O=[sph(0,0,0,r,mat(c,.06,coat=1))]
    for x,z in((-.2,.42),(.2,.42),(.02,.06)): O.append(cyl(x*r,-r*math.sqrt(max(.05,1-(x*x+z*z)))+.01,z*r,.115*r,.06,mat('#1a0a38',.6,coat=0),.01,(90,0,0)))
    return group(O,loc,rot)
def bolos():
    studio('#ff5a2e',rim='#fff3c4'); O=[box((i-3.5)*.72,2.2,-.06,.7,12,.16,WD('#f0b566' if i%2 else '#e8a551'),.02) for i in range(8)]
    for s in(-1,1): O.append(box(s*3.2,2.2,-.02,.4,12,.36,mat('#7a2df0',.3,coat=.7),.08))
    s=.95; bolo((-.05,2.3,.02),s); bolo((-1.25,2.9,.02),s); bolo((1.45,3.0,.02),s*1.0,(0,16,0)); bolo((-1.75,1.1,1.05),s,(12,-58,0)); bolo((1.25,1.1,1.35),s,(-20,46,10)); bola_bolos((-.1,-.75,1.02),1.02,'#2f55ff',(-14,0,12)); cam(13,0,15.6,(0,0,1.7))
def balon(loc,r,rot=(0,0,0)):
    k=mat('#2a1408',.6,coat=0); g=.022*r/.9; O=[sph(0,0,0,r,mat('#ff7a1a',.42,coat=.25))]
    for a in((0,0,0),(90,0,0)): O.append(tor(0,0,0,r,g,k,a))
    for s in(-1,1): h=.62*r; O.append(tube([(s*(r*.62-r*.22*math.cos(t)**2*0+0),-math.sqrt(r*r-h*h)*math.cos(t),math.sqrt(r*r-h*h)*math.sin(t)) for t in [2*pi*i/48 for i in range(49)]],g,k,smooth=False))
    return group(O,loc,rot)
def red(loc,r=.95,h=1.15,n=12):
    w=mat('#ffffff',.6,coat=0); O=[]; f=lambda t: r*(1-.42*t+.08*t*t)
    for d in(-1,1):
        for i in range(n): O.append(tube([(f(t)*math.cos(2*pi*i/n+d*t*1.05),f(t)*math.sin(2*pi*i/n+d*t*1.05),-h*t) for t in [j/5 for j in range(6)]],.028,w))
    return group(O,loc)
def canasta():
    studio('#2f7bff',rim='#ffd9a0'); group([box(0,0,0,3.9,.16,2.7,mat('#ffffff',.15,coat=1),.12),box(0,-.1,-.35,1.5,.04,1.15,mat('#ff3d3a',.3),.02),box(0,-.115,-.35,1.24,.04,.9,mat('#ffffff',.2,coat=1),.02)]+[box(0,-.02,z,3.96,.2,.1,mat('#ff3d3a',.3,coat=.6),.04) for z in(-1.32,1.32)]+[box(x,-.02,0,.1,.2,2.7,mat('#ff3d3a',.3,coat=.6),.04) for x in(-1.93,1.93)],(0,1.5,3.35),(0,0,-10))
    tor(0,.05,2.55,1.0,.075,mat('#ff5a1f',.25,coat=1)); red((0,.05,2.52),.98,1.35); box(0,1.15,2.5,.5,.5,.16,mat('#ff5a1f',.3,coat=.7),.05,(0,0,-10)); balon((.2,-.25,3.75),.82,(24,-18,10)); 
    for x,z,a in((-1.25,1.2,20),(1.4,1.0,-24)): e2.estrella((x,-1.2,z),.3,'#ffc21a',(84,0,a),.16)
    cam(6,0,15.8,(0,0,2.55))
def deportivo(loc=(0,0,0),rot=0,s=1,c='#ff2f3d',ruedas=0):
    m=mat(c,.14,coat=1); g=mat('#141a2b',.05,coat=1); k=mat('#15151b',.6,coat=0); w=mat('#ffffff',.2,coat=1); O=[]
    P=[(-1.12,.0),(-1.16,.34),(-1.0,.44),(-.45,.46),(.35,.4),(1.0,.3),(1.2,.12),(1.18,.0)]
    O.append(shape(P[::-1],1.06,m,(0,0,.2),(90,0,0),.1,False)); O.append(shape([(-.78,.0),(-.5,.36),(.05,.38),(.55,.0)][::-1],.8,g,(-.02,0,.6),(90,0,0),.1)); O.append(shape([(-.55,.0),(-.46,.09),(.02,.1),(.1,.0)][::-1],.72,m,(-.02,0,.92),(90,0,0),.04))
    for y in(-.16,.16): O.append(box(.78,y,.62,.62,.1,.03,w,.01,(0,7,0))); O.append(box(-.24,y,1.03,.5,.1,.02,w,.01)); O.append(box(-.86,y,.665,.3,.1,.03,w,.01))
    O+= [box(-1.08,0,.98,.3,1.12,.07,m,.03)]+[box(-1.05,y,.82,.1,.07,.3,k,.02) for y in(-.36,.36)]
    for x in(-.68,.72):
        for y in(-.5,.5): O+= [cyl(x,y,.26,.27,.24,k,.07,(90,0,0)),cyl(x,y*1.25,.26,.16,.03,mat('#e8ecf5',.2,1),.01,(90,0,0))]
    for y in(-.34,.34): O+= [box(-1.16,y,.46,.04,.3,.13,mat('#ff2030',.3,em=1.6),.03),sph(1.1,y,.4,.1,mat('#fff6d8',.3,em=1.4),(.6,1.3,.8))]
    O.append(box(-1.15,0,.3,.05,.6,.14,k,.02)); O+= [cyl(-1.18,y,.24,.05,.1,mat('#dfe4ee',.2,1),.02,(0,90,0)) for y in(-.16,.16)]
    return group(O,loc,(0,0,rot),s)
def hoja_p(L=1.5,w=.3,c='#1fae4d',cae=1.0):
    v=[];F=[]; n=14; m=[(-1,-.35),(-.5,-.1),(0,.08),(.5,-.1),(1,-.35)]
    for i in range(n+1):
        t=i/n; x=L*(t-.18*t*t); z=.55*t-cae*1.5*t*t; q=w*math.sin(pi*min(1,t*.93+.07))**.7*(1 if i%2 or i in(0,n) else .72)
        for a,b in m: v.append((x,a*q,z+b*q))
    for i in range(n):
        for j in range(4): F.append((i*5+j,(i+1)*5+j,(i+1)*5+j+1,i*5+j+1))
    o=link(mesh(v,F),mat(c,.42,coat=.3),smooth=False); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.04; return o
def palmera(loc,s=1,rot=0):
    O=[tube([(0,0,0),(.1,0,.9),(.05,0,1.8),(-.12,0,2.6)],.11,WD('#b5793e'),smooth=True)]
    for i in range(9): O.append(group([hoja_p(1.65,.27,'#1fae4d' if i%2 else '#38c964',.62+.2*(i%2))],(-.12,0,2.6),(0,0,i*40+12)))
    for i in range(3): O.append(sph(-.12+.17*math.cos(i*2.1),.17*math.sin(i*2.1),2.45,.13,WD('#7a4a22')))
    return group(O,loc,(0,0,rot),s)
def carrera():
    studio('#ff7a3d',rim='#ffe9b0'); sph(.9,11,4.6,2.0,mat('#ffe27a',.5,em=.9)); L=[];n=26
    def tira(w0,w1,z,c,a=0,b=n,st=1):
        v=[];F=[]; f=lambda y: -.012*(y+4)**2*1.0+.35
        for i in range(n+1): y=-5+i*.62; v+= [(f(y)+w0,y,z),(f(y)+w1,y,z)]
        F=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n) if st==1 or (i//st)%2==0]; return link(mesh(v,F),c,smooth=False)
    tira(-9,9,.02,mat('#ffb45a',.8,coat=0)); tira(-2.35,2.35,.05,mat('#4a4668',.6,coat=.1)); 
    for a in(-2.6,2.2): tira(a,a+.4,.07,mat('#ffffff',.5)); tira(a,a+.4,.075,mat('#ff2f3d',.5),st=2)
    tira(-.08,.08,.07,mat('#ffffff',.5),st=2)
    deportivo((-.05,-1.15,.06),66,1.5); coche('#2f8bff',(1.0,3.3,.06),78,1.0); palmera((-2.6,1.2,0),1.25,20); palmera((2.75,1.6,0),1.05,-60); palmera((-3.2,4.8,0),1.15,120); palmera((2.4,6.5,0),1.2,0); cam(16,0,15.4,(0,0,1.45))
def pez(t=0,loc=(0,0,0),rot=(0,0,0),s=1):
    C=[('#8fb8ff','#5a86f0'),('#ff7a1f','#ffffff'),('#ffd23f','#ff9a1f'),('#2f6bd8','#1c3f9e'),('#ff5a8a','#ffc2d6'),('#ffc21a','#ff8a00')][t]; m=mat(C[0],.16,coat=1); b=mat(C[1],.3,coat=.7); cl=mat('#ffffff',.3,coat=.6); L,H=[(1.25,.58),(1.0,.72),(1.0,.95),(1.5,.72),(1.05,.8),(1.15,.75)][t]; O=[sph(0,0,0,1,m,(L,.5,H))]
    O.append(sph(.05*L,-.05,-.22*H,.94,cl if t!=1 else m,(L*.9,.5,H*.8)))
    O.append(shape([(0,-.12),(-.55,-.62),(-.72,-.55),(-.5,0),(-.72,.55),(-.55,.62),(0,.12)][::-1],.12,b,(-L*.9,0,0),(90,0,0),.04,True)); O.append(shape([(-.5,0),(-.35,.42),(.1,.5),(.45,0)][::-1],.1,b,(-.05*L,0,H*.82),(90,0,0),.04,True)); O.append(shape([(-.05,.1),(-.5,-.02),(-.42,-.3),(-.05,-.12)][::-1],.08,b,(.1*L,-.5,-.1*H),(70,0,0),.03,True))
    if t==1:
        for x in(-.42,.22): q=math.sqrt(1-(x/L)**2); O.append(lathe([(1.02*q,-.1),(1.035*q,-.05),(1.035*q,.05),(1.02*q,.1)],b,(x,0,0),(0,90,0),sc=(H,.5*1.02,1)))
    if t==2:
        for i in range(26):
            random.seed(i); a=random.uniform(20,160); f=random.uniform(100,260); x,y,z=math.cos(R(a)),math.sin(R(a))*math.cos(R(f)),math.sin(R(a))*math.sin(R(f)); O.append(lathe([(.05,0),(0,.2)],b,(x*L,y*.5,z*H),Vector((x,y*1.6,z)).to_track_quat('Z','Y').to_euler() and [math.degrees(q) for q in Vector((x,y*1.6,z)).to_track_quat('Z','Y').to_euler()]))
    e=.2 if t!=3 else .17; O+= [sph(L*.58,-.36,H*.24,e,mat('#ffffff',.1,coat=1),(1,.6,1)),sph(L*.6,-.46,H*.25,e*.58,mat(NEG,.1,coat=1),(1,.6,1)),sph(L*.62,-.54,H*.33,e*.2,mat('#ffffff',.2,em=1)),tube([(L*.92,-.2,-.12*H),(L*.76,-.36,-.24*H),(L*.62,-.42,-.2*H)],.03,mat('#3a1a30',.4))]
    return group(O,loc,rot,s)
def barca(loc,rot=(0,0,0),s=1,quien=1):
    H=[(-1.5,-.5),(.9,-.5),(1.5,-.28),(1.75,0),(1.5,.28),(.9,.5),(-1.5,.5)]; O=[shape(H,.62,mat('#ff3d3a',.25,coat=.9),(0,0,.1),bev=.14),shape([(x*1.03,y*1.08) for x,y in H],.12,mat('#ffffff',.3,coat=.6),(0,0,.42),bev=.05),shape([(x*.86,y*.72) for x,y in H],.05,WD('#c98a4a'),(0,0,.5),bev=.02)]
    O.append(animal(quien,(-.35,0,1.12),.72,(0,0,34))); O.append(tube([(.05,-.42,1.05),(.9,-.42,1.9),(1.9,-.42,2.25)],.04,WD('#8a5528'))); return group(O,loc,rot,s)
def pesca():
    studio('#22a8f0',rim='#fff3c4'); n=70; v=[];F=[]
    f=lambda x,y: .1*(math.sin(x*1.7+y*.7)+.7*math.sin(y*2.1-x*.9)); 
    for i in range(n+1):
        for j in range(24): x=-9+18*i/n; y=.4+j*.5; v.append((x,y,2.75+f(x,y)))
    for i in range(n):
        for j in range(23): a=i*24+j; F.append((a,a+24,a+25,a+1))
    m0=len(v); 
    for i in range(n+1): x=-9+18*i/n; v.append((x,.4,2.75+f(x,.4))); v.append((x,.4,-6))
    for i in range(n): a=m0+2*i; F.append((a,a+1,a+3,a+2))
    link(mesh(v,F),mat('#0f63d8',.08,coat=1)); barca((-.35,.9,2.95),(0,-4,-8),1.0,1); x0=1.42; tube([(x0,.1,5.0),(x0,-.1,2.7),(x0,-.2,1.75)],.022,mat('#ffffff',.3,em=.4),smooth=False); tube([(x0,-.2,1.75),(x0,-.2,1.35),(x0-.16,-.2,1.12),(x0-.36,-.2,1.24),(x0-.34,-.2,1.42)],.05,mat('#e6ebf5',.12,1))
    box(0,1,-.0,20,14,.3,mat('#ffd48a',.8,coat=0),.05); pez(1,(-.45,-.5,1.82),(0,-8,0),.88); pez(2,(-1.55,-.6,.72),(0,6,0),.5); pez(4,(1.35,-.9,.75),(0,6,0),.5); [tube([(x,-.4,.1),(x+.12,-.4,.5),(x-.05,-.4,.9)],.06,mat('#22c55e',.4)) for x in(-.35,-.1,.2)]
    for i in range(12): random.seed(i+3); sph(random.uniform(-2.2,2.2),-.6,random.uniform(-.8,2.2),random.uniform(.04,.11),mat('#ffffff',.05,coat=1,al=.55),n=20)
    cam(8,0,15.8,(0,0,2.0))
def mosca(loc,s=1,c='#ffd23f'):
    w=mat('#e6f7ff',.1,coat=1,al=.6); return group([sph(0,0,0,.3,mat('#3a2f5a',.2,coat=1),(1.2,1,1)),sph(-.18,0,-.06,.27,mat(c,.3,em=1.4)),sph(.02,-.16,.34,.26,w,(.6,.3,1.1),(24,-24,0)),sph(.02,.16,.34,.26,w,(.6,.3,1.1),(-24,-24,0)),sph(.3,-.16,.1,.11,mat('#ff3d3a',.1,coat=1)),sph(.3,.16,.1,.11,mat('#ff3d3a',.1,coat=1))],loc,(0,0,0),s)
def nenufar(loc,r=1,rot=0): return group([shape([(0,0)]+[(math.cos(R(a)),math.sin(R(a))) for a in range(16,345,8)],.1,mat('#2fb84f',.35,coat=.6),bev=.04)]+[tube([(0,0,.06),(.45*math.cos(R(a)),.45*math.sin(R(a)),.07),(.85*math.cos(R(a)),.85*math.sin(R(a)),.05)],.018,mat('#7fe08a',.5)) for a in range(40,340,40)],loc,(0,0,rot),r)
def flor(loc,s=1,c='#ff6fb0',rot=(0,0,0)):
    O=[sph(.42*math.cos(R(a)),.42*math.sin(R(a)),.05,.32,mat(c,.35,coat=.6),(1.2,.75,.42),(0,-18,a)) for a in range(0,360,60)]+[sph(0,0,.14,.24,mat('#ffc21a',.3,coat=.7),(1,1,.7))]; return group(O,loc,rot,s)
def rana():
    studio('#22c7a0',rim='#fff3c4'); link(mesh([(-9,-9,.02),(9,-9,.02),(9,12,.02),(-9,12,.02)],[(0,1,2,3)]),mat('#0b7fb8',.05,coat=1)); nenufar((-.55,-.5,.1),1.55,30); nenufar((2.1,1.8,.08),.9,120); nenufar((-2.4,2.6,.08),1.0,-40); flor((1.75,-1.5,.2),.8,'#ff6fb0',(10,0,0)); 
    animal(2,(-.6,-.35,1.35),1.12,(-6,0,24)); tube([(-.42,-1.28,1.22),(.4,-1.5,1.9),(1.15,-1.2,3.0),(1.35,-.9,3.62)],.1,mat('#ff4a7a',.25,coat=.9)); sph(1.37,-.88,3.72,.2,mat('#ff4a7a',.25,coat=.9)); mosca((1.45,-1.0,3.95),1.25); mosca((-1.55,.6,4.0),.8)
    for x,y,h in((-2.3,.8,2.6),(-2.0,1.4,3.3),(2.5,1.2,2.8)): tube([(x,y,0),(x+.1,y,h)],.05,mat('#1f8f3f',.5)); cyl(x+.1,y,h+.25,.14,.8,mat('#8a4a22',.7,coat=0),.12)
    cam(13,0,15.4,(0,0,1.95))
def nota(loc,c,s=1,rot=(0,0,0),doble=False):
    m=mat(c,.18,coat=1); O=[sph(0,0,0,.36,m,(1.2,.7,.9),(0,-20,0)),cyl(.34,0,.72,.065,1.5,m,.03)]
    if doble: O+= [sph(1.1,0,.12,.36,m,(1.2,.7,.9),(0,-20,0)),cyl(1.44,0,.84,.065,1.5,m,.03),shape([(.28,1.3),(1.5,1.42),(1.5,1.72),(.28,1.6)],.16,m,(0,0,0),(90,0,0),.04)]
    else: O.append(shape([(.3,1.5),(.62,1.2),(.86,.8),(.72,.62),(.6,.9),(.3,1.08)],.13,m,(0,0,0),(90,0,0),.04,True))
    return group(O,loc,rot,s)
def ritmo():
    studio('#8a2df0',rim='#ff9ae0'); C=['#ff3d6e','#ffb81f','#1fc98a','#2f9bff']; O=[box(0,.7,-.1,5.0,3.0,.5,mat('#2a1470',.25,coat=.9),.16)]
    for i in range(7): O.append(box(-1.98+i*.66,-.2 if i!=3 else -.2,.3 if i!=3 else .2,.62,2.5,.4,mat('#ffffff' if i not in(1,3,5) else [0,C[0],0,C[1],0,C[2]][i],.12,coat=1),.1))
    for i in(0,1,3,4,5): O.append(box(-1.65+i*.66,.35,.62,.38,1.5,.42,mat('#1c1238',.15,coat=1),.09))
    group(O,(0,-.2,.75),(24,0,-10)); nota((-1.45,.9,2.6),C[0],1.0,(0,-8,0),True); nota((1.0,.7,2.9),C[1],1.05,(0,12,0)); nota((.1,1.4,4.1),C[3],.72,(0,-6,0)); e2.estrella((1.95,1.2,2.2),.26,'#ffffff',(84,0,10),.14); cam(17,0,15,(0,0,2.1))
def canon(rot=0,c='#ff4a36',nv=0):
    m=mat(c,.2,coat=1); k=mat('#3a4468',.2,.5,coat=.6); return group([sph(0,0,.32,.46,m,(1,1,.8)),group([cyl(.42,0,0,.2,.95,k,.05,(0,90,0),.24),tor(.9,0,0,.2,.06,mat('#ffc21a',.2,.6),(0,90,0)),cyl(.92,0,0,.13,.02,mat('#0c0c18',.8),.005,(0,90,0))],(0,0,.4),(0,-14,0)),cyl(0,0,.7,.13,.1,mat('#ffc21a',.2,.6),.03)],(0,0,0),(0,0,rot))
def peana(c='#e8ecf8',h=.5): return [cyl(0,0,h/2,.62,h,mat(c,.4,coat=.4),.08,n=8),cyl(0,0,.06,.74,.12,mat('#8a94b8',.5),.04,n=8)]
def castillo(loc,s=1,rot=0):
    w=mat('#fff3e0',.45,coat=.2); r=mat('#2f6bff',.25,coat=.8); O=[box(0,0,.7,1.5,1.1,1.4,w,.06)]+[box(x*.5,-.52,1.5,.26,.16,.26,w,.04) for x in(-1,0,1)]+[box(0,-.56,.42,.52,.1,.84,WD('#8a4a22'),.05)]
    for x in(-1,1): O+= [cyl(x*.85,-.3,1.0,.42,2.0,w,.05),lathe([(.56,0),(.3,.45),(0,1.0)],r,(x*.85,-.3,2.0)),box(x*.85,-.72,1.35,.16,.06,.34,mat('#2a2440',.5),.03)]
    O+= [cyl(0,0,3.1,.03,1.1,mat('#5a5a70',.4),.01),shape([(0,0),(.7,.2),(0,.45)],.05,mat('#ffc21a',.35,coat=.5),(0,0,3.2),(90,0,0),.015)]; return group(O,loc,(0,0,rot),s)
def torres():
    studio('#6cc93a',rim='#fff3c4'); v=[]; tube([(-4.5,-.6,.02),(-2.2,-.9,.02),(-.8,-1.5,.02),(1.0,-1.6,.02),(2.0,-.4,.02),(1.2,1.0,.02),(.0,1.8,.02),(-.4,3.2,.02),(-.4,4.2,.02)],.62,mat('#f2cf8a',.8,coat=0)).scale=(1,1,.12)
    castillo((-.5,4.0,0),1.0,0); group(peana()+[canon(-64,'#ff4a36')],(-1.05,.35,0),(0,0,0),1.35); group(peana('#d8f2ff',.7)+[gema(2,(0,0,1.15),(0,0,0),.55,'#39c6ff')],(1.75,2.6,0),(0,0,0),1.05)
    spr_b('#8c3dff',(.45,-1.75,.5),.55); spr_b('#ff4fa0',(-1.0,-1.75,.45),.48); spr_b('#ffb81f',(1.85,-.55,.45),.5); arbol(-2.4,1.9,.9); arbol(2.75,.9,.8); arbol(-2.3,-2.4,.7,'#2fbf5a'); sph(.15,-.95,1.25,.17,mat('#2a2440',.2,coat=1)); cam(27,0,16,(0,.2,1.2))
def spr_b(c,loc,s=1,rot=0):
    g=mat(c,.22,coat=.9); return group([sph(0,0,0,.85,g,(1,.95,.92))]+[lathe([(.17,0),(.09,.22),(0,.46)],mat('#fff3d6',.3,coat=.6),(q*.45,0,.6),(0,q*26,0)) for q in(-1,1)]+[sph(q*.36,-.12,-.78,.22,g,(1,1.2,.7)) for q in(-1,1)]+ojos(0,.14,-.76,.23,.52)+[tube([(-.22,-.84,-.3),(0,-.88,-.22),(.22,-.84,-.3)],.045,mat('#2a1030',.4)),box(-.27,-.86,.42,.32,.08,.08,mat(NEG,.4),.03,(0,20,0)),box(.27,-.86,.42,.32,.08,.08,mat(NEG,.4),.03,(0,-20,0))],loc,(0,0,rot),s)
def loseta(loc,rot,ic,s=1):
    O=[box(0,.16,0,1.5,.36,1.95,mat('#12a06a',.25,coat=.9),.14,seg=6),box(0,-.12,0,1.5,.4,1.95,mat('#fffaf0',.2,coat=1),.14,seg=6)]
    if ic: O.append(ic())
    return group(O,loc,rot,s)
def _ic(f,s=.52,y=-.42): return lambda: group([o for o in f()],(0,y,0),(0,0,0),(s,s*.55,s))
def _nuevos(f):
    """ejecuta f y devuelve los objetos sueltos que ha creado"""
    a=set(bpy.context.scene.collection.objects); f(); return [o for o in bpy.context.scene.collection.objects if o not in a and o.parent is None]
def mahjong():
    import spr as Z; studio('#e8364a',rim='#ffe6a0')
    for x,z in((-1.62,.98),(0,.98),(1.62,.98)): loseta((x,.6,z),(0,0,0),_ic(lambda f=[Z.fr_naranja,lambda: animal(7),lambda: planeta(3,(0,0,0),.72,(14,0,10))][int(x/1.6+1.1)]: _nuevos(f)),1.02)
    for x,z in((-.82,3.0),(.82,3.0)): loseta((x,.62,z),(0,0,0),_ic(lambda f=[Z.fr_fresa,lambda: gema(1,(0,0,0),(68,0,0),.95)][x>0]: _nuevos(f)),1.02)
    loseta((-1.35,-1.35,.72),(-34,-10,-14),_ic(lambda: _nuevos(Z.fr_fresa)),1.0); loseta((1.4,-1.4,.75),(-38,12,16),_ic(lambda: _nuevos(lambda: animal(0))),1.0); cam(12,0,15.8,(0,0,1.95))
def parejas():
    import spr as Z; studio('#ff9a1f',rim='#ffffff'); 
    def ct(loc,rot,ic=None,c='#7a3df0'):
        O=[box(0,.05,0,1.7,.1,2.2,mat(c,.25,coat=.8),.05),box(0,-.05,0,1.7,.1,2.2,mat('#ffffff',.25,coat=.8),.05)] if ic else [box(0,0,0,1.7,.2,2.2,mat(c,.22,coat=.9),.08)]+[e2.estrella((0,-.12,0),.55,'#ffffff',(90,0,0),.08,m=mat('#c4a4ff',.3,coat=.6))]
        if ic: O.append(ic())
        return group(O,loc,rot,1.08)
    k=_ic(lambda: _nuevos(lambda: animal(2)),.68,-.45); ct((-1.0,.0,3.25),(0,-9,-10),k); ct((1.05,-.1,3.1),(0,10,12),k); ct((-1.0,.9,.98),(0,4,-6)); ct((1.1,-.5,1.0),(0,-7,26),None,'#ff3d6e'); 
    for x,z in((-2.1,1.9),(2.2,4.4),(0,4.9)): e2.estrella((x,-.6,z),.24,'#ffffff',(84,0,14),.14)
    cam(8,0,15.8,(0,0,2.25))
# ── para varios ──
def chapa(loc,c,rot=(0,0,0),s=1,n=21):
    m=mat(c,.16,.35,coat=1); v=[];F=[]; pr=[(0,.0),(.74,.0),(.84,-.04),(.92,-.14),(1.0,-.34)]; N=n*8
    for i in range(N):
        a=2*pi*i/N; 
        for j,(r,z) in enumerate(pr): q=(1+.055*math.cos(a*n)*(j-2)/2) if j>2 else 1; v.append((r*q*math.cos(a),r*q*math.sin(a),z))
    for i in range(N):
        for j in range(4): F.append((i*5+j,((i+1)%N)*5+j,((i+1)%N)*5+j+1,i*5+j+1))
    o=link(mesh(v,F),m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.05
    return group([o,cyl(0,0,.012,.66,.02,mat('#ffffff',.25,coat=.8),.005),e2.estrella((0,0,.03),.46,c,(0,0,90),.03,m=mat(c,.25,coat=.8))],loc,rot,s)
def futbol(loc,r,rot=(0,0,0)):
    w=mat('#ffffff',.22,coat=.8); k=mat('#1c1830',.3,coat=.6); O=[sph(0,0,0,r,w)]; g=(1+5**.5)/2; V=[]
    for a in(-1,1):
        for b in(-g,g): V+= [(0,a,b),(a,b,0),(b,0,a)]
    for p in V:
        d=Vector(p).normalized(); q=[math.degrees(x) for x in d.to_track_quat('Z','Y').to_euler()]; O.append(lathe([(0,r*1.008)]+[(r*1.008*math.sin(R(t)),r*1.008*math.cos(R(t))) for t in(6,12,17,20.5)],k,(0,0,0),q,n=5,sharp=20))
    return group(O,loc,rot)
def chapas():
    studio('#22b04a',rim='#fff3c4'); w=mat('#ffffff',.5)
    for i in range(6): box(0,-4+i*2.2,.01,16,1.1,.02,mat('#2fc75c',.8,coat=0),.002)
    O=[cyl(x,0,1.1,.07,2.2,w,.02) for x in(-1.7,1.7)]+[cyl(0,0,2.2,.07,3.5,w,.02,(0,90,0))]
    for i in range(12): O.append(cyl(-1.6+i*.29,.5,1.1,.012,2.3,w,.003,(20,0,0),n=6))
    for i in range(8): O.append(cyl(0,.5-(.4-i*.12)*.9+.0,.1+i*.29,.012,3.3,w,.003,(0,90,0),n=6))
    group(O,(0,3.2,0)); chapa((-1.05,-.9,.55),'#ff2f3d',(26,-10,10),1.12); chapa((1.3,.35,.42),'#2f6bff',(20,8,-16),1.0); chapa((-1.75,1.9,.36),'#2f6bff',(8,0,30),.85); futbol((.55,-1.2,.72),.62,(20,10,30)); 
    for i in range(7): random.seed(i); sph(-.1+random.uniform(-1,1),-1.6+random.uniform(-.4,.4),random.uniform(.08,.5),random.uniform(.04,.1),mat('#bff5a8',.8,coat=0),n=14)
    cam(27,0,14.8,(0,.1,1.0))
def tanque(loc,c,rot=(0,0,0),s=1,ang=35):
    m=mat(c,.2,coat=1); k=mat('#2b2745',.5,coat=.2); g=mat('#8f97b8',.3,.4); O=[shape([(-1.05,.0),(-1.2,.24),(-1.0,.5),(1.0,.5),(1.2,.24),(1.05,.0)][::-1],1.1,k,(0,0,0),(90,0,0),.12),shape([(-1.05,0),(-.9,.36),(.85,.36),(1.12,0)][::-1],.9,m,(0,0,.46),(90,0,0),.1),sph(-.05,0,.86,.52,m,(1,.85,.72)),cyl(-.15,0,1.24,.18,.1,m,.03)]
    for i in range(5): O+= [cyl(-.84+i*.42,-.58,.24,.19,.1,g,.04,(90,0,0)),cyl(-.84+i*.42,-.64,.24,.08,.06,mat('#ffc21a',.3,.4),.02,(90,0,0))]
    if ang is not None: O.append(group([cyl(.72,0,0,.12,1.3,g,.03,(0,90,0),.14),cyl(1.36,0,0,.17,.24,k,.04,(0,90,0))],(-.02,0,.98),(0,-ang,0)))
    return group(O,loc,rot,s)
def tanques():
    studio('#5b3df0',rim='#ffb0f0'); 
    def colina(f,c,y,d=2.2): shape([(-6,-4)]+[(x/4,f(x/4)) for x in range(-24,25)][::1]+[(6,-4)],d,mat(c,.75,coat=0),(0,y,0),(90,0,0),.08)
    colina(lambda x: 1.0+.55*math.sin(x*1.1+2.4)+.12*math.sin(x*3),'#ff9a3d',0.6); colina(lambda x: 1.9+.7*math.sin(x*.9+.4),'#ff6a4a',3.6,1.5)
    tanque((-1.35,-.05,1.42),'#22c55e',(0,6,0),.88,48); tanque((1.55,-.05,.9),'#ffc21a',(0,-10,180),.82,42); 
    for i in range(7): t=(i+1)/9; sph(-.55+t*2.1,-.2,2.7+t*2.9-3.4*t*t,.055+.01*i,mat('#ffffff',.3,em=1.2))
    sph(1.25,-.25,3.2,.2,mat('#1c1830',.15,coat=1))
    for r,c,e,q,k in((.95,'#ff4a1f',.7,0,0),(.68,'#ff9a1f',1.2,.12,14),(.4,'#ffe27a',2.2,.24,5)): shape([(math.cos(R(i*18+k))*(r if i%2==0 else r*.55),math.sin(R(i*18+k))*(r if i%2==0 else r*.55)) for i in range(20)],.16,mat(c,.4,em=e),(.1,-.75-q,1.45),(90,0,0),.05)
    box(0,-6,0,40,12.6,.1,mat('#ff9a3d',.75,coat=0),.01); cam(8,0,15.6,(0,0,2.25))
def sumo():
    studio('#ff4f7a',rim='#ffe6a0'); cyl(0,.3,.35,2.75,.7,mat('#ffce7a',.45,coat=.3),.16); tor(0,.3,.72,2.35,.13,mat('#fff6e0',.6,coat=.1)); cyl(0,.3,.1,2.95,.3,mat('#c23a5a',.4,coat=.4),.1)
    animal(0,(-.92,-.2,1.66),1.02,(4,12,62)); animal(1,(.95,-.1,1.66),1.02,(4,-12,-62)); 
    for i in range(6): a=R(30+i*24); group([lathe([(.07,0),(0,.42)],mat('#ffffff',.3,em=.5))],(math.cos(a)*.75,-.6,2.75+math.sin(a)*.55),(0,90-math.degrees(a),0))
    for q in(-1,1): sph(q*1.9,-1.1,.9,.2,mat('#ffffff',.8,coat=0)); sph(q*2.15,-1.0,1.0,.14,mat('#ffffff',.8,coat=0))
    animal(3,(0,2.6,1.5),.8,(0,0,0)); cam(15,0,15.4,(0,0,1.75))
def circuito():
    studio('#ffc21a',rim='#ffffff'); P=[(3.4*math.cos(t)*(1-.0),2.5*math.sin(t)+.35*math.sin(2*t)) for t in [2*pi*i/80 for i in range(80)]]; nrm=[]
    for i in range(80): a=Vector(P[(i+1)%80])-Vector(P[i-1]); a.normalize(); nrm.append((-a.y,a.x))
    def banda(a,b,z,h,c,st=0):
        v=[];F=[]
        for (x,y),(nx,ny) in zip(P,nrm): v+= [(x+nx*a,y+ny*a,z),(x+nx*b,y+ny*b,z),(x+nx*a,y+ny*a,z+h),(x+nx*b,y+ny*b,z+h)]
        for i in range(80):
            if st and (i//2)%2: continue
            j=(i+1)%80; F+= [(i*4+2,i*4+3,j*4+3,j*4+2),(i*4,i*4+2,j*4+2,j*4),(i*4+1,j*4+1,j*4+3,i*4+3)]
        return link(mesh(v,F),c,smooth=False)
    O=[banda(-.95,.95,0,.18,mat('#3a3658',.5,coat=.3)),banda(-1.12,-.93,0,.24,mat('#ffffff',.3,coat=.5)),banda(.93,1.12,0,.24,mat('#ffffff',.3,coat=.5)),banda(-1.125,-.925,0,.245,mat('#ff2f3d',.3,coat=.5),1),banda(.925,1.125,0,.245,mat('#ff2f3d',.3,coat=.5),1)]
    for q in(-.42,.42): O+= [banda(q-.035,q+.035,0,.185,mat('#0c0a18',.6)),banda(q-.11,q-.06,0,.184,mat('#cfd6e6',.2,1)),banda(q+.06,q+.11,0,.184,mat('#cfd6e6',.2,1))]
    group(O,(0,1.0,.5),(12,0,-16)); deportivo((-.75,-1.45,.5),4,1.15,'#ff2f3d'); deportivo((1.55,-.72,.72),16,1.1,'#2f6bff'); e2.palo if False else None
    arbol(0,1.6,1.0); arbol(1.0,1.9,.7); arbol(-.9,1.7,.75); cam(26,0,15.6,(0,.2,.95))
def estelas():
    studio('#1a1150',rim='#7ff0ff',key=850); T=[('#ff4a36',0,[(-2.8,2.5),(-1.2,2.7),(-.2,1.6),(-1.2,.4),(-1.25,-.9)]),('#2f9bff',1,[(2.8,3.4),(1.0,3.5),(1.4,2.0),(2.1,.9),(1.2,-.4)]),('#ffc21a',3,[(-2.9,.6),(-2.3,-.6),(-.4,-1.9),(1.2,-2.0),(1.9,-2.0)]),('#2be07a',2,[(.2,5.2),(-1.2,4.6),(-2.0,3.8),(-.2,3.2),(.45,2.6)])]
    for c,k,P in T[:3]+T[3:]: tube([(x,y,.3) for x,y in P],.17,mat(c,.3,em=1.6)); x,y=P[-1]; animal(k,(x,y,.92),.68,(0,0,8 if x<0 else -8))
    for i in range(9): box(-4+i,.8,.01,.02,14,.01,mat('#6a5cff',.4,em=.6),.002)
    for i in range(12): box(0,-5+i,.01,14,.02,.01,mat('#6a5cff',.4,em=.6),.002)
    cam(38,0,14.6,(0,.35,.7))
def reflejos():
    studio('#12b5d8',rim='#fff3c4'); cyl(0,-.3,.35,1.5,.7,mat('#ffffff',.2,coat=1),.16); cyl(0,-.3,.75,1.2,.3,mat('#2a2440',.3,coat=.6),.08); lathe([(0,.62),(.4,.6),(.8,.46),(1.02,.2),(1.05,-.1),(0,-.1)][::-1],mat('#ff2f3d',.1,coat=1),(0,-.3,.98))
    animal(0,(-1.65,.55,1.25),.95,(6,10,38)); animal(3,(1.7,.55,1.25),.95,(6,-10,-38)); animal(2,(0,2.2,1.4),1.0,(4,0,0))
    for s,c in((-1,0),(1,3)): tube([(s*1.45,-.1,1.35),(s*1.05,-.5,1.85),(s*.55,-.55,1.85)],.17,mat(COL[c],.28,coat=.8)); sph(s*.5,-.55,1.82,.25,mat(COL[c],.28,coat=.8))
    group([shape([(-.28,1.0),(.3,1.0),(.08,.25),(.42,.25),(-.22,-.95),(-.02,-.1),(-.4,-.1)][::-1],.26,mat('#ffc21a',.15,.2,coat=1),(0,0,0),(90,0,0),.06)],(.05,-.3,4.05),(0,8,0),.95); cam(13,0,15.4,(0,0,2.0))
def impostor():
    studio('#5a2df0',rim='#ff9ae0'); 
    for x,y,s in((-1.55,2.2,.95),(0,2.7,.95),(1.55,2.2,.95)): animal(1,(x,y,1.1+.35),s,(0,0,x*-10))
    animal(0,(0,-.5,1.32),1.28,(0,0,0)); k=mat('#17131f',.2,coat=.9); a=[(.0,.1),(.2,.26),(.62,.3),(.86,.12),(.8,-.18),(.52,-.34),(.2,-.24),(.0,-.06)]; M=a+[(-x,y) for x,y in a[::-1]][1:-1]
    group([shape(M,.12,k,(0,0,0),(90,0,0),.04,True)]+[sph(q*.4,-.06,.0,.2,mat('#ffffff',.1,coat=1),(1.25,.5,1)) for q in(-1,1)]+[sph(q*.4+.07,-.15,.0,.11,mat(NEG,.1,coat=1),(1,.5,1)) for q in(-1,1)],(0,-1.64,1.62),(0,0,0),1.05)
    group([tor(0,0,0,.6,.1,mat('#ffc21a',.2,.7),(90,0,0)),cyl(0,0,0,.56,.05,mat('#dff4ff',.03,coat=1,al=.35),.01,(90,0,0)),cyl(0,0,-1.05,.1,.9,mat('#8a3a1f',.3,coat=.8),.04)],(1.72,-1.5,1.5),(0,24,-10),.95); text('?',1.3,.28,mat('#ffc21a',.15,.2,coat=1),(0,1.0,4.05),(84,0,-6),.05); cam(10,0,15.4,(0,0,2.0))
def sindecirlo():
    studio('#ff8a1f',rim='#ffffff'); animal(3,(-.55,-.3,1.4),1.35,(0,0,14)); t=mat('#ff2f3d',.4,coat=.4); group([box(0,0,0,.95,.08,.24,t,.03,(0,28,0)),box(0,-.02,0,.95,.08,.24,t,.03,(0,-28,0))],(-.23,-1.88,1.3),(8,0,14))
    P=[]; w,h,r=2.3,1.5,.42
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180)): P+= [(cx+r*math.cos(R(a0+15*q)),cy+r*math.sin(R(a0+15*q))) for q in range(7)]
    P+= [(-.75,-h/2),(-.95,-h/2-.5),(-.2,-h/2)]+[(w/2-r+r*math.cos(R(270+15*q)),-h/2+r+r*math.sin(R(270+15*q))) for q in range(7)]
    group([shape(P,.26,mat('#ffffff',.2,coat=1),(0,0,0),(90,0,0),.07)]+[cyl(x*.55,-.16,0,.16,.12,mat(c,.2,coat=1),.05,(90,0,0)) for x,c in((-1,'#ff3d6e'),(0,'#ffb81f'),(1,'#2f8bff'))],(.75,.6,3.95),(0,-5,-10),1.12); animal(5,(1.75,1.5,1.2),.85,(0,0,-22)); cam(9,0,15.4,(0,0,2.25))
def pinta():
    studio('#1fc2a8',rim='#ffffff'); animal(5,(-.25,.0,1.6),1.4,(0,0,6)); 
    def pincel(loc,rot,c): group([cyl(0,0,0,.07,1.5,mat('#ffc21a',.25,coat=.8),.03,(0,0,0),.09),cyl(0,0,.84,.12,.26,mat('#dfe4ee',.2,1),.03),lathe([(.12,0),(.17,.18),(.1,.42),(0,.6)],mat(c,.35,coat=.6),(0,0,.96))],loc,rot)
    pincel((-1.75,-.6,2.35),(0,-28,0),'#ff3d6e'); pincel((1.45,-.7,2.55),(0,24,0),'#2f8bff'); sph(-1.5,-.62,1.75,.24,mat(COL[5],.28,coat=.8)); sph(1.2,-.72,1.95,.24,mat(COL[5],.28,coat=.8))
    group([shape([(1.25*math.cos(t)*(1+.12*math.cos(2*t+.6)),.85*math.sin(t)) for t in [2*pi*i/20 for i in range(20)]],.14,WD('#f0c07a'),(0,0,0),(0,0,0),.05,True,holes=[[(.62+.17*math.cos(t),-.3+.17*math.sin(t)) for t in [2*pi*i/12 for i in range(12)]][::-1]])]+[sph(x,y,.08,.2,mat(c,.15,coat=1),(1.1,1,.5)) for x,y,c in((-.75,.1,'#ff3d6e'),(-.35,.48,'#ffc21a'),(.2,.52,'#22c55e'),(.72,.25,'#2f8bff'),(-.5,-.38,'#ffffff'))],(.55,-1.75,.75),(52,0,-8),1.05)
    group([tube([(-1.6,0,.0),(-.9,0,.55),(-.1,0,.1),(.7,0,.6),(1.6,0,.25)],.13,mat('#ff7a1f',.2,coat=1))],(.1,1.6,4.05)); e2.estrella((1.75,.8,3.6),.3,'#ffc21a',(84,0,12),.15); cam(12,0,15.4,(0,0,2.0))
def bomba_e():
    studio('#ff3d3a',rim='#ffe6a0'); bomba((-.1,-.7,1.35),1.22,(0,0,8)); animal(4,(-1.75,1.4,1.25),1.0,(0,0,24)); animal(2,(1.75,1.4,1.3),1.0,(0,0,-24)); animal(6,(0,2.6,1.55),1.0,(0,0,0)); cam(12,0,15.4,(0,0,2.05))
