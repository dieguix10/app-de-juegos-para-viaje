# Láminas de cada juego: cada recorte se hace con cámara ortográfica y fondo transparente.
import sys,os; sys.path.insert(0,'.')
from pz import *; import e1,e2,e3
from e1 import *; from e2 import *; from e3 import *
from e2 import _parche,_crater,_dir
L=[]
def S(g,n,f,sc,el=8,az=0,px=160,z=0,key=900,ratio=1): L.append((g,n,f,sc,el,az,px,z,key,ratio))
M=mat
# frutas
def fr_manzana(c='#ff2e3c'): return lambda: manzana((0,0,0),1,c)
def fr_ciruela(): sph(0,0,-.05,.85,M('#7a3df0',.2,coat=1),(1,1,1.05)); tube([(0,0,.75),(.05,0,.98),(.16,0,1.12)],.05,M('#6b3e1c',.6)); shape([(0,0),(.25,.2),(.6,.22),(.4,-.02)],.05,M('#35c24a',.4),(.1,0,.85),(80,-10,0),.02,True)
def fr_naranja(): sph(0,0,-.05,.88,M('#ff8a12',.28,coat=1),(1.02,1,.98)); shape([(0,0),(.25,.2),(.7,.24),(.45,-.04)],.06,M('#2fb545',.4),(0,-.1,.78),(70,-10,0),.02,True); shape([(0,0),(-.2,.2),(-.55,.2),(-.4,-.04)],.06,M('#259a3a',.4),(0,-.1,.78),(70,10,0),.02,True)
def fr_fresa():
    p=suave([(0,-.95),(.22,-.82),(.55,-.35),(.78,.15),(.72,.5),(.4,.68),(0,.7)]); lathe(p,M('#ff3560',.18,coat=1))
    for i in range(38):
        z=-.72+1.2*(i+.5)/38; a=i*2.399; q=next((u[0]+(v[0]-u[0])*(z-u[1])/((v[1]-u[1]) or 1) for u,v in zip(p,p[1:]) if min(u[1],v[1])<=z<=max(u[1],v[1])),.5)
        sph(q*math.cos(a),q*math.sin(a),z,.045,M('#ffe08a',.4),(.6,.6,1.3),n=10)
    shape([(math.cos(R(i*36))*(.62 if i%2==0 else .25),math.sin(R(i*36))*(.62 if i%2==0 else .25)) for i in range(10)],.08,M('#2fb545',.4),(0,-.05,.7),(14,0,0),.03); cyl(0,0,.86,.05,.25,M('#2fb545',.5),.02)
S('serpiente','f0',fr_manzana(),2.3,z=.08,px=120); S('serpiente','f1',fr_ciruela,2.3,z=.08,px=120); S('serpiente','f2',fr_naranja,2.3,z=.08,px=120); S('serpiente','f3',fr_fresa,2.3,z=.0,px=120)
S('serpiente','oro',lambda: manzana((0,0,0),1,M('#ffc832',.2,.45,coat=1)) ,2.3,z=.08,px=120)
# planeo
def pl_avion(): avion((0,0,0),(8,-12,84),1.15,'#ffffff')
S('planeo','avion',pl_avion,3.6,el=14,px=220)
def nub(c): return lambda: nube((0,0,0),1.0,c)
S('planeo','nube',nub('#ffffff'),2.5,el=6,px=220,ratio=.6); S('planeo','estrella',lambda: estrella((0,0,0),1,'#ffb81f',(88,0,0),.42,5,.52,M('#ffc832',.2,.35,coat=1)),2.2,el=6,px=120)
# saltarín
def zorro():
    m=mat('#ff8a1f',.28,coat=.8); sph(0,0,0,.88,m,(1,.92,1.06))
    for s in(-1,1): lathe([(.3,0),(.2,.35),(0,.72)],m,(s*.5,.05,.6),(0,s*20,0)); lathe([(.17,0),(.1,.25),(0,.45)],mat('#ffd9b0',.4),(s*.51,-.07,.62),(8,s*20,0)); sph(s*.42,-.2,-.93,.24,m,(1,1.2,.8)); sph(s*.98,-.15,.05-.18,.2,m,(1.1,1,1.2))
    ojos(0,.25,-.78,.24,.56); sph(0,-.83,-.05,.09,mat('#3a1510',.3)); tube([(-.18,-.83,-.23),(0,-.88,-.3),(.18,-.83,-.23)],.035,mat(NEG,.4)); sph(0,-.45,-.5,.5,mat('#ffd9b0',.4),(1,.7,.8))
S('saltarin','zorro',zorro,2.9,z=.1,px=200)
def nubep(c): return lambda: group([nube((0,0,0),1.0,c)],(0,0,0),(0,0,0),(1.0,1,.72))
S('saltarin','n0',nubep('#ffffff'),2.4,el=10,px=240,ratio=.5); S('saltarin','n1',nubep('#ffd34d'),2.4,el=10,px=240,ratio=.5); S('saltarin','n2',nubep('#b4b2cf'),2.4,el=10,px=240,ratio=.5)
def muelle():
    tube([(.34*math.cos(a/6*pi),.34*math.sin(a/6*pi),-.5+a*.03) for a in range(0,37)],.07,M('#e6ebf5',.12,1)); cyl(0,0,-.55,.5,.14,M('#ff2f4a',.25,coat=.8),.05); cyl(0,0,.68,.52,.18,M('#ff2f4a',.25,coat=.8),.07)
S('saltarin','muelle',muelle,1.7,z=.05,el=14,px=110)
def cohete(): m=mat('#ffffff',.2,coat=1); b=mat('#ff2f4a',.2,coat=1); group([lathe([(.0,1.15),(.16,.82),(.34,.3),(.38,-.3),(.28,-.6),(0,-.6)],m),lathe([(0,1.18),(.17,.82),(.24,.6),(0,.6)],b),box(.5,0,-.4,.5,.12,.5,b,.05,(0,30,0)),box(-.5,0,-.4,.5,.12,.5,b,.05,(0,-30,0)),sph(0,-.28,.15,.17,mat('#2f8bff',.05,coat=1))],(0,0,-.2),(0,8,0))
S('saltarin','cohete',cohete,2.4,px=130,z=.1)
def bicho(c,k):
    def f():
        g=mat(c,.25,coat=.8); 
        if k: sph(0,0,0,.8,g,(1,.95,.95)); [lathe([(.12,0),(0,.45)],mat('#ffffff',.3),(.8*math.cos(R(a)),-.1,.8*math.sin(R(a))),(0,90-a,0)) for a in range(20,200,32)]; [sph(x*.35,-.1,-.8,.18,g) for x in(-1,1)]
        else: p=[(.72,-.6),(.74,-.1),(.72,.1)]+[(.72*math.cos(R(a)),.1+.72*math.sin(R(a))) for a in range(10,91,10)]; lathe(p,g); [sph(.55*math.cos(R(a)),.55*math.sin(R(a)),-.6,.2,g) for a in range(0,360,45)]
        ojos(0,.12,-.72,.23,.52); box(-.26,-.86,.42,.34,.08,.09,mat(NEG,.4),.03,(0,18,0)); box(.26,-.86,.42,.34,.08,.09,mat(NEG,.4),.03,(0,-18,0))
    return f
S('saltarin','b0',bicho('#19c37d',0),2.4,px=150); S('saltarin','b1',bicho('#8c3dff',1),2.7,px=150)
# cruce (vista a 38 grados)
for d,a in(('D',0),('L',-90),('R',90),('U',180)): S('cruce','g'+d,(lambda a: lambda: gallina((0,0,-1.0),a,1))(a),2.9,el=32,px=170,z=.1)
CC=['#ff3426','#2f7bff','#ffc21a','#f4f5fa','#8c4bff','#1fc77c']
for i,c in enumerate(CC): S('cruce','c%d'%i,(lambda c: lambda: coche(c,(0,0,-.45),0,1.5))(c),3.5,el=38,px=190,ratio=.72); S('cruce','t%d'%i,(lambda c: lambda: coche(c,(0,0,-.5),0,1.32,1))(c),4.3,el=38,px=280,ratio=.6)
S('cruce','a0',lambda: arbol(0,0,1.35),3.2,el=30,px=150,z=1.05); S('cruce','a1',lambda: group([cyl(0,0,.3,.13,.6,mat('#8a5528',.6))]+[lathe([(.8-.2*i,0),(0,.95-.1*i)],mat('#16a35a' if i%2 else '#1cb565',.5,coat=0),(0,0,.5+i*.5)) for i in range(3)],(0,0,-.05),(0,0,0),1.05),3.2,el=30,px=150,z=1.05)
def tronco(n): 
    def f():
        m=WD('#a5672f'); cyl(0,0,0,.42,n,m,.06,(0,90,0)); 
        for s in(-1,1): cyl(s*n/2,0,0,.34,.03,WD('#e8bd85'),.01,(0,90,0)); tor(s*(n/2+.015),0,0,.2,.018,WD('#c08a4f'),(0,90,0))
        for i in range(int(n*2)): random.seed(i); sph(-n/2+.4+i*.5,-.25,.32,.06,WD('#7d4a1f'),(2.4,1,.5))
        sph(-n*.2,-.1,.42,.16,mat('#4fc04a',.7,coat=0),(1.6,1,.5)); sph(n*.28,.1,.42,.12,mat('#4fc04a',.7,coat=0),(1.6,1,.5))
    return f
S('cruce','l2',tronco(2.0),2.2,el=38,px=170,ratio=.6); S('cruce','l3',tronco(3.0),3.2,el=38,px=250,ratio=.42); S('cruce','l4',tronco(3.8),4.0,el=38,px=310,ratio=.34)
def moned(): moneda((0,0,0),.9,(82,0,0),.28)
S('cruce','moneda',lambda: group([cyl(0,0,0,.9,.26,M('#ffc832',.22,.45,coat=1),.07),tor(0,0,.13,.68,.05,M('#ffc832',.22,.45,coat=1)),shape([(math.cos(R(90+i*36))*(.5 if i%2==0 else .24),math.sin(R(90+i*36))*(.5 if i%2==0 else .24)) for i in range(10)],.14,M('#ffe27a',.22,.35,coat=1),(0,0,.12),bev=.03)],(0,0,0),(82,0,0)),2.1,px=100)
def tren(k):
    def f():
        r=mat('#ff3d2e',.25,coat=.9); w=mat('#ffffff',.3,coat=.5); g=mat('#1b2433',.06,coat=1); n=3.9
        box(0,0,.0,n,1.1,1.1,r,.18 if k else .1,seg=6); box(0,0,-.32,n+.01,1.13,.2,w,.03); box(0,0,.56,n*.94,.8,.12,mat('#e8eaf2',.4),.05)
        for i in range(5): box(-n/2+.45+i*.75,-.56,.14,.5,.05,.4,g,.04)
        if k: box(n/2-.1,0,.18,.34,.9,.5,g,.14); sph(n/2+.02,-.32,-.18,.1,mat('#fff6d8',.3,em=2)); sph(n/2+.02,.32,-.18,.1,mat('#fff6d8',.3,em=2))
        for x in(-1.4,-.9,.9,1.4): cyl(x,-.5,-.6,.2,.14,mat('#15151b',.6),.04,(90,0,0))
    return f
S('cruce','tr0',tren(1),4.2,el=38,px=360,ratio=.42); S('cruce','tr1',tren(0),3.9,el=38,px=340,ratio=.45)
def aguila():
    m=mat('#8a5528',.5); d=mat('#5e3714',.5); sph(0,0,0,.42,m,(1,1.7,.8))
    for s in(-1,1): shape([(0,.4),(.9,.75),(1.9,.35),(2.2,-.25),(1.9,-.2),(1.7,-.5),(1.4,-.35),(1.15,-.6),(.9,-.4),(.5,-.55),(0,-.4)] if s>0 else [(-x,y) for x,y in [(0,.4),(.9,.75),(1.9,.35),(2.2,-.25),(1.9,-.2),(1.7,-.5),(1.4,-.35),(1.15,-.6),(.9,-.4),(.5,-.55),(0,-.4)]][::-1],.16,m,(0,.1,.1),(0,s*-8,0),.05)
    shape([(-.2,0),(.2,0),(.42,.8),(0,.95),(-.42,.8)],.14,d,(0,.5,.05),(0,0,0),.05); sph(0,-.78,.2,.32,mat('#ffffff',.4)); lathe([(.12,0),(0,.32)],mat('#ffb81f',.3),(0,-1.02,.18),(100,0,0)); [sph(s*.15,-.95,.38,.06,mat(NEG,.1,coat=1)) for s in(-1,1)]
S('cruce','aguila',aguila,4.6,el=80,px=300,ratio=.66)
S('torre','nube',nub('#ffffff'),2.5,el=6,px=200,ratio=.6); S('torre','arbol',lambda: arbol(0,0,1.35),3.2,el=30,px=130,z=1.05)
# invasores
SP=[['..#..#..','.######.','##.##.##','########','#.####.#','#.#..#.#'],['.######.','########','#..##..#','########','..#..#..','##.##.##'],['...##...','..####..','.######.','##.##.##','########','.#.##.#.']]; IC=['#ff5fa8','#ffc21a','#4fc3ff','#2be08a','#ff8a2f']
for k in range(3):
    for i,c in enumerate(IC): S('invasores','a%d%d'%(k,i),(lambda k,c: lambda: voxel(SP[k],c,(0,0,-.75),.3,em=.22))(k,c),2.7,el=16,az=-14,px=100,ratio=.86)
def nave():
    m=mat('#ffffff',.2,coat=1); b=mat('#38b6ff',.2,coat=1); group([lathe([(.0,1.3),(.16,.9),(.32,.3),(.36,-.4),(.26,-.62),(0,-.62)],m),sph(0,-.26,.3,.2,mat('#1b2433',.05,coat=1),(1,.7,1.5)),*[shape([(0,.35),(s*.95,-.3),(s*.95,-.62),(0,-.45)] if s<0 else [(0,.35),(0,-.45),(.95,-.62),(.95,-.3)],.16,b,(s*.24,0,-.05),(90,0,0),.05) for s in(-1,1)],*[cyl(s*.95,0,-.32,.09,.62,mat('#ff3d5e',.2,coat=1),.05) for s in(-1,1)],cyl(0,0,-.68,.2,.16,mat('#5b6480',.3,.6),.04)])
S('invasores','nave',nave,2.9,el=10,px=170,z=.2)
S('invasores','ovni',lambda: group([sph(0,0,0,1.0,mat('#ff3d5e',.2,coat=1),(1,1,.26)),sph(0,0,.16,.5,mat('#8fe0ff',.05,coat=1),(1,1,.8))]+[sph(.8*math.cos(R(a)),.8*math.sin(R(a)),-.1,.09,mat('#ffe27a',.3,em=2)) for a in range(0,360,40)]),2.2,el=10,px=130,ratio=.6)
S('invasores','jefe',lambda: group([sph(0,0,0,1.6,mat('#7a3df0',.2,coat=1),(1,1,.3)),tor(0,0,-.02,1.52,.13,mat('#ffc21a',.2,coat=1)),sph(0,0,.3,.72,mat('#2be08a',.12,coat=1),(1,1,.95))]+ojos(0,.62,-.62,.2,.46)+[sph(1.3*math.cos(R(a)),1.3*math.sin(R(a)),-.24,.12,mat('#ff9fd0',.3,em=2)) for a in range(0,360,30)]),3.6,el=8,px=380,z=.12,ratio=.62)
def capsula(c,t): return lambda: group([sph(0,0,0,.95,mat(c,.1,coat=1)),tor(0,0,0,.95,.09,mat('#ffffff',.2,coat=1),(90,0,0)),text(t,.95 if len(t)<3 else .7,.12,mat('#ffffff',.3,em=.3),(0,-.93,0),(90,0,0),.02)])
for n,c,t in(('p2','#12b76a','×2'),('pO','#2f6bff','E'),('p*','#ff2f4a','B')): S('invasores',n,capsula(c,t),2.2,el=0,px=90)
# comepuntos
def comilon(o,ojo=True):
    def f():
        m=mat('#ff8412',.24,coat=1); N=44; v=[];F=[]; a0,a1=o,2*pi-o; r=1.0
        for i in range(N+1):
            a=a0+(a1-a0)*i/N
            for j in range(25): t=pi*j/24; v.append((r*math.sin(t)*math.cos(a),r*math.cos(t),r*math.sin(t)*math.sin(a)))
        for i in range(N):
            for j in range(24): F.append((i*25+j,i*25+j+1,(i+1)*25+j+1,(i+1)*25+j))
        for s in (0,N): F.append(tuple(s*25+j for j in range(25)))
        q=link(mesh(v,F),m); q.data.set_sharp_from_angle(angle=R(40)); O=[q]
        shape([(0,0),(-.1,.24),(-.5,.42),(-.44,.1)],.1,mat('#2fc24f',.3,coat=.6),(-.1,0,.96),(90,0,0),.03,True); shape([(0,0),(.2,.3),(.6,.4),(.42,.06)],.1,mat('#25a842',.3,coat=.6),(-.1,0,.96),(90,0,0),.03,True)
        sph(.05,-.78,.58,.23,mat('#ffffff',.1,coat=1),(1,.5,1)); sph(.12,-.88,.6,.13,mat(NEG,.1,coat=1),(1,.5,1))
    return f
for i,o in enumerate((.02,.28,.55,.85)): S('comepuntos','m%d'%i,comilon(o),2.8,el=0,px=110,z=.1)
def fantasma(c,ojo=False,bl=False):
    def f():
        g=mat(c,.25,coat=.8); p=[(.86,-.6),(.9,-.1),(.9,.05)]+[(.9*math.cos(R(a)),.05+.9*math.sin(R(a))) for a in range(10,91,10)]; lathe(p,g); [sph(.66*math.cos(R(a)),.66*math.sin(R(a)),-.6,.26,g) for a in range(0,360,45)]; cyl(0,0,-.55,.7,.1,g,.02)
        for q in(-1,1): sph(q*.92,-.12,-.1,.2,g,(1,1,1.3),(0,q*30,0))
        if bl: [sph(q*.3,-.82,.2,.12,mat(bl,.3),(1,.5,1)) for q in(-1,1)]; tube([(-.45+i*.18,-.87,-.22+(i%2)*.12) for i in range(6)],.045,mat(bl,.4),smooth=False)
        else: [sph(q*.33,-.76,.2,.27,mat('#ffffff',.1,coat=1),(1,.5,1.15)) for q in(-1,1)]
    return f
for i,c in enumerate(('#ff2f4a','#ff7ac8','#1fd0e0','#ffb01f')): S('comepuntos','f%d'%i,fantasma(c),2.4,el=0,px=110,z=-.02)
S('comepuntos','fa',fantasma('#3a4dff',bl='#ffe0ec'),2.4,el=0,px=110,z=-.02); S('comepuntos','fb',fantasma('#ffffff',bl='#ff2f4a'),2.4,el=0,px=110,z=-.02)
def cerezas(): [sph(x,0,z,.46,M('#ff1f3d',.12,coat=1)) for x,z in((-.42,-.4),(.45,-.3))]; tube([(-.42,0,0),(-.2,0,.6),(.3,0,.95)],.045,M('#3a9a3a',.5)); tube([(.45,0,.1),(.45,0,.6),(.3,0,.95)],.045,M('#3a9a3a',.5)); shape([(0,0),(.2,.2),(.6,.1),(.3,-.15)],.06,M('#3fc24f',.4),(.28,0,.92),(90,0,0),.02,True)
for i,f in enumerate((cerezas,fr_fresa,fr_naranja,fr_manzana('#36c24a'),fr_ciruela)): S('comepuntos','z%d'%i,f,2.4,px=80,z=.1)
# macedonia
def sandia(): 
    sph(0,0,0,1,M('#1fa64a',.2,coat=1)); 
    for i in range(8):
        a=R(22+i*45); pts=[(1.004*math.sin(t)*math.cos(a+.1*math.sin(t*7)),1.004*math.sin(t)*math.sin(a+.1*math.sin(t*7)),1.004*math.cos(t)) for t in [pi*(j+1)/14 for j in range(13)]]; tube(pts,.045,M('#0c6b32',.3,coat=.6))
def limon(): sph(0,0,0,.8,M('#ffd61f',.28,coat=.8),(1.18,1,1)); [sph(s*.93,0,0,.17,M('#ffd61f',.28,coat=.8)) for s in(-1,1)]; shape([(0,0),(.2,.2),(.6,.1),(.3,-.15)],.06,M('#3fc24f',.4),(.8,0,.3),(90,-40,0),.02,True)
def kiwi(): sph(0,0,0,.9,M('#8a6433',.8,coat=0),(1.1,1,.95)); cyl(1.0,0,0,.12,.06,M('#5e3f1c',.8),.02,(0,90,0))
def coco():
    sph(0,0,0,.95,M('#7a4a26',.75,coat=0))
    for i in range(70): random.seed(i); d=_dir(random.uniform(-80,80),random.uniform(-180,0)); t=Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-1,1))).cross(d).normalized()*.16; tube([tuple(d*.955-t),tuple(d*.99),tuple(d*.955+t)],.014,M('#a5703f',.8,coat=0))
    for x,z in((-.2,.45),(.2,.45),(0,.15)): sph(x,-.82,z,.1,M('#2e1a0c',.7),(1,.4,1))
def melocoton(): sph(-.12,0,0,.82,M('#ff9a7a',.55,coat=0)); sph(.16,.05,0,.82,M('#ffb27a',.55,coat=0)); tube([(0,0,.75),(.04,0,1.0)],.05,M('#6b3e1c',.6)); shape([(0,0),(.25,.2),(.7,.2),(.45,-.06)],.06,M('#35c24a',.4),(.04,0,.85),(80,-10,0),.02,True)
FE=[sandia,fr_naranja,fr_manzana(),kiwi,limon,fr_ciruela,coco,melocoton]
for i,f in enumerate(FE): S('corte','e%d'%i,f,2.5,px=200,z=.05)
MD=[('#1a9a3f','#ff3550','#eaffd8',NEG,9),('#ff8a12','#ffa53d','#ffe9c4',None,0),('#ff2e3c','#fff3d6','#fff8e6','#6b3412',0),('#8a6433','#8fdc3f','#8fdc3f',NEG,14),('#ffd61f','#ffe86b','#fffbe0',None,0),('#7a3df0','#d99cf5','#b06be8','#8a4a1e',0),('#7a4a26','#ffffff','#ffffff',None,0),('#ff9a7a','#ffcf8a','#ffb98a','#8a4a1e',0)]
def media(i):
    def f():
        c,p,b,s,n=MD[i]; r=1.0; O=[lathe([(0,-r)]+[(r*math.sin(R(a)),-r*math.cos(R(a))) for a in range(8,91,8)]+[(r,0),(r*.985,.02),(0,.02)],M(c,.35,coat=.6),sharp=40),cyl(0,0,.025,r*.94,.03,M(b,.4),.005),cyl(0,0,.045,r*(.8 if i in(1,4) else .86),.05,M(p,.3,coat=.6),.01)]
        if i in(1,4): O+= [shape([(.08,0),(.66,-.22),(.74,0),(.66,.22)],.06,M('#ff9d1f' if i==1 else '#ffdf3a',.15,coat=1),(0,0,.07),(0,0,45*k),.03,True) for k in range(8)]
        if i in(5,7): O.append(sph(0,0,.05,.34,M(s,.6),(1,1.2,.5)))
        if i==2: O+= [sph(.26*math.cos(R(a)),.26*math.sin(R(a)),.07,.09,M(s,.3,coat=.6),(1.8,1,.5),(0,0,a)) for a in range(0,360,72)]
        if i==3: O.append(cyl(0,0,.075,.26,.03,M('#f6ffe0',.4),.01))
        if n: O+= [sph(r*(.55 if i==0 else .42)*math.cos(2*pi*k/n),r*(.55 if i==0 else .42)*math.sin(2*pi*k/n),.08,.055,M(s,.2),(1.7,.9,.6),(0,0,360*k/n),n=12) for k in range(n)]
        if i==6: O.append(cyl(0,0,.05,.6,.06,M('#e9eef5',.3,coat=.6),.03))
        group(O,(0,0,0),(80,0,0))
    return f
for i in range(8): S('corte','m%d'%i,media(i),2.2,px=200,el=4)
def bomba(): sph(0,0,-.1,.9,M('#231d33',.18,coat=1)); cyl(0,0,.82,.3,.24,M('#5b6480',.25,.7),.05); tube([(0,0,.9),(.1,0,1.15),(.35,0,1.25)],.055,M('#e8c98a',.8)); tor(0,0,-.1,.9,.06,M('#ff2f4a',.25,coat=.6),(90,0,0)); [box(0,-.88,-.1,.6,.05,.13,M('#ff2f4a',.3),.03,(0,a,0)) for a in(45,-45)]
S('corte','bomba',bomba,2.7,px=170,z=.1)
# joyas
def gema2(i):
    n=[5,6,4,3,8,4][i]; off=[90,30,90,90,22.5,45][i]; sc=[1.0,1.0,1.0,1.12,.98,1.12][i]; c=GEMC[i]; m=mat(c,.07,coat=1,em=.16)
    def anillo(r,z,a0=0,k=1): return [(r*sc*math.cos(R(off+a0+360*j/(n*k))),r*sc*math.sin(R(off+a0+360*j/(n*k))),z) for j in range(n*k)]
    A=anillo(1,-.22); B=anillo(1,.02); q=math.cos(pi/n); T=anillo(.56 if n>3 else .5,.42)
    C=[]; 
    for j in range(n): a,b=B[j],B[(j+1)%n]; t1,t2=T[j],T[(j+1)%n]; k=.5; C.append(((a[0]+b[0])/2*.8+0,(a[1]+b[1])/2*.8,.24))
    v=A+B+T+C; F=[tuple(range(n))[::-1],tuple(range(2*n,3*n))]
    for j in range(n):
        l=(j+1)%n; F+= [(j,l,n+l,n+j),(n+j,n+l,3*n+j),(n+j,3*n+j,2*n+j),(3*n+j,n+l,2*n+l),(2*n+j,3*n+j,2*n+l)]
    o=link(mesh(v,F),m,(0,0,-.02 if n!=3 else 0),(88,0,0),.035,3,smooth=False)
for i in range(6): S('joyas','g%d'%i,(lambda i: lambda: gema2(i))(i),2.14 if i!=3 else 2.3,el=0,px=150,key=1300,z=.0 if i!=3 else .28)
def prisma(): [shape([(0,0)]+[(math.cos(R(60*i+a)),math.sin(R(60*i+a))) for a in range(0,61,10)],.5,M(GEMC[i],.06,coat=1),(0,0,0),(90,0,0),.05) for i in range(6)]; sph(0,-.25,0,.42,M('#ffffff',.05,coat=1),(1,.5,1))
S('joyas','prisma',prisma,2.2,el=0,px=150)
# planetas, tamaño: radio 1 -> escala 2.12 (anillos y rayos 3.4)
MP=[0,1,4,2,3,6,5,7,8,9]
for i,k in enumerate(MP): S('planetas','p%d'%i,(lambda k: lambda: planeta(k,(0,0,0),1.0,(0,-14 if k in(8,2,7) else 0,0)))(k),4.3 if k==7 else 3.0 if k==9 else 2.12,el=6 if k!=7 else 14,px=[90,110,130,160,190,220,250,470,330,460][i])
# atasco (desde arriba): coche 2 y camión 3
AC=['#ff2f26','#ffc21a','#1fc77c','#38b6ff','#ff6fb5','#a24bff','#ff8a1f','#f4f5fa','#12bdb0','#a5672f','#66708c']
def coche_top(c,n):
    def f():
        m=mat(c,.22,coat=1); g=mat('#1b2433',.06,coat=1); k=mat('#15151b',.6,coat=0); w=mat('#fff6d8',.3,em=1.4); rj=mat('#ff3b30',.3,em=.8); L=2.0*n-.16; W=1.7
        for x in(-L/2+.62,L/2-.62):
            for y in(-.8,.8): box(x,y,-.3,.5,.22,.4,k,.08)
        box(0,0,0,L,W,.6,m,.26,seg=7)
        if n==2: box(-.12,0,.42,1.85,1.36,.5,g,.24,seg=6); box(-.2,0,.6,1.05,1.24,.32,m,.13,seg=5); [box(L/2-.55,y,.31,.7,.06,.03,mat('#ffffff',.3),.01) for y in ()]
        else: box(L/2-.62,0,.45,.95,1.44,.6,m,.18,seg=5); box(L/2-.36,0,.56,.55,1.3,.4,g,.1); box(-.62,0,.6,L-1.75,1.62,1.0,mat('#ffffff' if c!='#f4f5fa' else '#c9d2e6',.35,coat=.4),.12); [box(-.62-(L-1.75)/2+.45+i*.62,0,1.1,.06,1.5,.04,mat('#cfd6e6',.5),.01) for i in range(5)]
        for y in(-.52,.52): sph(L/2-.06,y,.1,.15,w,(.6,1.2,.8)); box(-L/2+.02,y,.1,.08,.34,.16,rj,.03)
    return f
for i,c in enumerate(AC):
    S('atasco','c%d'%i,coche_top(c,2),4.0,el=68,px=230,ratio=.5)
    if i: S('atasco','t%d'%i,coche_top(c,3),6.0,el=68,px=340,ratio=.35)
for i,c in enumerate(AC):
    S('atasco','v%d'%i,(lambda c: lambda: _gira(coche_top(c,2)))(c),4.0,el=68,px=230,ratio=-.5)
    if i: S('atasco','w%d'%i,(lambda c: lambda: _gira(coche_top(c,3)))(c),6.0,el=68,px=340,ratio=-.35)
def _gira(f,a=-90):
    ya=set(bpy.data.objects); f(); e=group([o for o in bpy.data.objects if o not in ya],(0,0,0),(0,0,a)); return e
# almacén
S('almacen','caja',lambda: caja((0,0,0),1.7,0),2.45,el=52,px=150); 
def caja_ok():
    caja((0,0,0),1.7,0,'#4fcf7a')
S('almacen','cajaok',lambda: _caja_c('#4fd67f','#1f9f52'),2.45,el=52,px=150)
def _caja_c(c,d):
    s=1.7; O=[box(0,0,0,s*.9,s*.9,s*.9,WD(c),.03)]; m=WD(d); e=.13*s
    for a in(-1,1):
        for b in(-1,1): O+= [box(a*s*.44,b*s*.44,0,e,e,s,m,.03),box(a*s*.44,0,b*s*.44,e,s,e,m,.03),box(0,a*s*.44,b*s*.44,s,e,e,m,.03)]
    O+= [box(0,-s*.45,0,.11*s,.06*s,s*1.12,m,.02,(0,45,0)),shape([(-.42,.02),(-.12,-.3),(.46,.36),(.3,.5),(-.1,.04),(-.26,.18)],.12,M('#ffffff',.3,coat=.6),(0,0,.84),(0,0,0),.03)]
    return group(O)
for d,a in(('D',0),('L',-90),('R',90),('U',180)): S('almacen','m'+d,(lambda a: lambda: muneco((0,0,-1.05),a,1.05,True))(a),2.75,el=34,px=170,z=.05)
S('almacen','muro',lambda: (box(0,0,-.1,2,2,1.2,mat('#ff9f5a',.45,coat=.3),.16,seg=5),box(0,0,.5,1.5,1.5,.12,mat('#ffb879',.45,coat=.3),.08)),2.0,el=90,px=120)
def acero():
    sph(0,0,0,1,M('#eef2fb',.04,1)); a=box(0,0,-3.2,30,30,.2,M('#39406a',.6),.01); b=box(6,8,3,.2,20,14,M('#6f7cb0',.6),.01)
    for o in (a,b): o.visible_camera=False
# bolas de colores
def bola(c): return lambda: sph(0,0,0,1,M(c,.08,coat=1))
BB=['#ff3d5e','#2f8bff','#1fc77c','#ffbf1a','#a24bff','#ff7ab8','#ff7a1f','#1fd0e0']
for i,c in enumerate(BB): S('bolas','b%d'%i,bola(c),2.06,el=8,px=110)
S('bolas','blanca',bola('#ffffff'),2.06,el=8,px=110); S('bolas','acero',acero,2.06,el=20,px=110); S('bolas','negra',bola('#2b2540'),2.06,el=8,px=110)
# pinball
def bumper(c): return lambda: group([cyl(0,0,.1,1.0,.36,mat('#ffffff',.25,coat=1),.12),cyl(0,0,.46,.62,.4,mat(c,.2,coat=1),.06),cyl(0,0,.8,.94,.26,mat(c,.2,coat=1),.12),cyl(0,0,.95,.5,.08,mat('#fff6d8',.3,em=1.2),.03),tor(0,0,.93,.68,.03,mat('#ffffff',.3))],(0,0,-.4))
for i,c in enumerate(('#ff2f4a','#ffb800','#ff4fa0')): S('pinball','b%d'%i,bumper(c),2.3,el=62,px=170)
S('pinball','bola',acero,2.06,el=30,px=90)
def palanca(): shape([(-.12,.3),(-.34,0),(-.12,-.3),(1.95,-.16),(2.1,0),(1.95,.16)],.4,mat('#ffffff',.2,coat=1),(-.9,0,0),(0,0,0),.07,True); cyl(-.9,0,.06,.2,.44,mat('#ff2f4a',.2,coat=1),.05)
S('pinball','pal',palanca,2.7,el=78,px=220,ratio=.32)
# minigolf
def golf(): 
    sph(0,0,0,1,mat('#ffffff',.3,coat=.6))
    for i in range(90): z=1-2*(i+.5)/90; a=i*2.399; q=math.sqrt(1-z*z); sph(.93*q*math.cos(a),.93*q*math.sin(a),.93*z,.09,mat('#d3dae6',.5),n=12)
S('minigolf','bola',golf,2.06,el=30,px=80)
S('minigolf','boya',lambda: group([cyl(0,0,0,1.0,.5,mat('#ffffff',.25,coat=1),.16),cyl(0,0,.3,.78,.3,mat('#ff2f4a',.2,coat=1),.12),cyl(0,0,.46,.36,.06,mat('#ffffff',.3),.02)]),2.2,el=66,px=130)
S('minigolf','a0',lambda: arbol(0,0,1.35),3.2,el=40,px=120,z=1.05); S('minigolf','a1',L[[i for i,x in enumerate(L) if x[1]=='a1' and x[0]=='cruce'][0]][2],3.2,el=40,px=120,z=1.05)
def palmera():
    tube([(0,0,-1),(.1,0,-.2),(0,0,.7)],.12,mat('#a5672f',.6)); [shape([(0,-.08),(.5,-.2),(1.15,0),(.5,.2),(0,.08)],.06,mat('#1fae4d' if i%2 else '#35c95f',.4),(0,0,.75),(0,22,i*51),.02,True) for i in range(7)]; [sph(.16*math.cos(i*2.1),.16*math.sin(i*2.1),.62,.12,mat('#7a4a26',.5)) for i in range(3)]
S('minigolf','a2',palmera,3.0,el=40,px=120,z=.1)
# ladrillos
S('ladrillos','bola',bola('#ffffff'),2.06,px=70)
def pala(c): return lambda: (cyl(0,0,0,.42,3.0,mat('#2b2540',.2,coat=1),.4,(0,90,0)),cyl(-1.42,0,0,.44,.62,mat(c,.2,coat=1),.2,(0,90,0)),cyl(1.42,0,0,.44,.62,mat(c,.2,coat=1),.2,(0,90,0)),cyl(0,0,0,.44,.16,mat(c,.2,coat=1),.04,(0,90,0)))
S('ladrillos','pala',pala('#ffc21a'),3.6,el=8,px=300,ratio=.27); S('ladrillos','palal',pala('#ff4fa0'),3.6,el=8,px=300,ratio=.27)
LC=dict(a='#ff3d3a',b='#ffbf1a',c='#ffffff',d='#38a6ff',e='#1fc77c',f='#ff6fb5',g='#9b5bff',X='#7a819c')
for k,c in LC.items(): S('ladrillos','l'+k,(lambda c,k: lambda: (box(0,0,0,2.9,.8,1.24,mat(c,.2,coat=1,m=.5 if k=='X' else 0),.22,seg=6),[cyl(x,-.4,0,.12,.06,mat('#4a5068',.4,.6),.02,(90,0,0)) for x in(-1.1,1.1)] if k=='X' else None))(c,k),3.0,el=0,px=150,ratio=.45)
# bloques
PC=dict(I='#38c6ff',O='#ffc21a',T='#c25bff',S='#23cf85',Z='#ff3d4a',J='#3d6bff',L='#ff8a1f')
for k,c in PC.items(): S('piezas',k,(lambda c: lambda: box(0,0,0,1.94,1.94,1.94,mat(c,.2,coat=1),.26,seg=6))(c),2.0,el=0,px=90)
for i,c in enumerate(['#ff4a5e','#ffbf1a','#3d7bff','#1fc77c','#a24bff','#ff8a1f']): S('encaje','b%d'%i,(lambda c: lambda: box(0,0,0,1.94,1.94,1.94,mat(c,.2,coat=1),.3,seg=6))(c),2.0,el=0,px=100)
# buscaminas, sol y luna, reinas, puentes
S('buscaminas','mina',lambda: mina((0,0,0),.75),2.3,el=20,px=120); S('buscaminas','bandera',lambda: bandera_r((-.25,0,-.8),1.1),2.2,el=10,px=120)
S('binario','sol',lambda: solcara((0,0,0),.95),3.2,el=0,px=170)
def luna2():
    lunacara((0,0,0),1.1,-24)
S('binario','luna',luna2,2.7,el=0,px=170)
S('reinas','corona',lambda: corona((0,0,-.7),1,12),2.75,el=20,px=150)
def _blob(r,k,n=48): return [(r*(1+.05*math.sin(3*t+k)+.035*math.sin(5*t+2*k))*math.cos(t),r*(1+.05*math.sin(3*t+k)+.035*math.sin(5*t+2*k))*math.sin(t)) for t in [2*math.pi*q/n for q in range(n)]]
def _isla(c,c2,casa=0,palma=1):
    def f():
        shape(_blob(1.16,.4),.1,mat('#bff6ff',.2,coat=.4),(0,0,-.3),(0,0,0),.05,True)
        shape(_blob(1.03,.4),.34,mat('#ffdf97',.75,coat=0),(0,0,-.16),(0,0,0),.14,True)
        shape(_blob(.86,.4),.26,mat(c,.55,coat=.1),(0,0,.06),(0,0,0),.1,True)
        if palma:
            O=[tube([(0,0,0),(.05,0,.4),(-.02,0,.86)],.065,mat('#a5672f',.6))]+[shape([(0,-.05),(.28,-.13),(.62,0),(.28,.13),(0,.05)],.05,mat(c2 if i%2 else '#35c95f',.4),(-.02,0,.88),(0,24,i*51.4),.02,True) for i in range(7)]+[sph(.09*math.cos(i*2.1)-.02,.09*math.sin(i*2.1),.8,.07,mat('#7a4a26',.5)) for i in range(3)]
            group(O,(.52,.42,.12),(0,0,20),.95)
        if casa: group([box(0,0,.17,.42,.36,.34,mat('#ffffff',.4),.05),shape([(-.3,0),(.3,0),(0,.3)],.46,mat('#ff3d4a',.3,coat=.6),(0,0,.33),(90,0,0),.04),box(0,-.19,.12,.13,.03,.22,mat('#7a4a26',.5),.02)],(-.46,.42,.14),(0,0,14),.95)
        [sph(x,y,.05,r,mat('#b9b4c6',.6),(1,1,.7)) for x,y,r in((-.92,-.32,.1),(-.8,-.5,.07),(.9,-.42,.08))]
    return f
S('puentes','isla',_isla('#36c766','#1fae4d'),2.72,el=48,px=230,z=.12); S('puentes','islaok',_isla('#8fdc3a','#1fae4d',1),2.72,el=48,px=230,z=.12); S('puentes','islano',_isla('#ff5a4a','#1fae4d'),2.72,el=48,px=230,z=.12)
# globo
def globo_s():
    ya=set(bpy.data.objects); import types
    _o=e3.studio,e3.nube,e3.cam; e3.studio=lambda *a,**k:None; e3.nube=lambda *a,**k:None; e3.cam=lambda *a,**k:None; e3.globo(); e3.studio,e3.nube,e3.cam=_o
S('globo','globo',globo_s,5.6,el=6,px=420,z=2.75)
# ajedrez
for t in 'prnbqk':
    S('ajedrez','w'+t,(lambda t: lambda: ajedrez(t,'#fff4e0',(0,0,-1.2),1.0,rot=-30 if t=='n' else 0))(t),3.0,el=26,px=170,z=.1); S('ajedrez','b'+t,(lambda t: lambda: ajedrez(t,'#3a2a4d',(0,0,-1.2),1.0,rot=210 if t=='n' else 0))(t),3.0,el=26,px=170,z=.1)
# fichas
for n,c in(('r','#ff3d3a'),('b','#fff6e6')): S('damas',n,(lambda c: lambda: ficha_d((0,0,-.2),.98,c,.44))(c),2.1,el=62,px=150); S('damas',n+'d',(lambda c: lambda: (ficha_d((0,0,-.5),.98,c,.44),ficha_d((0,0,-.06),.98,c,.44),corona((0,0,.38),.55,14)))(c),2.4,el=56,px=170)
S('cuatro','r',lambda: (cyl(0,0,0,1,.34,mat('#ff2f4a',.2,coat=1),.12,(90,0,0)),tor(0,-.16,0,.66,.05,mat('#ff2f4a',.2,coat=1),(90,0,0))),2.06,el=0,px=130); S('cuatro','y',lambda: (cyl(0,0,0,1,.34,mat('#ffc21a',.2,coat=1),.12,(90,0,0)),tor(0,-.16,0,.66,.05,mat('#ffc21a',.2,coat=1),(90,0,0))),2.06,el=0,px=130)
def rev(a,b): return lambda: (cyl(0,0,-.1,1,.2,mat(b,.2,coat=1),.05),cyl(0,0,.1,1,.2,mat(a,.2,coat=1),.07))
S('reversi','n',rev('#2b2540','#ffffff'),2.1,el=66,px=140); S('reversi','b',rev('#ffffff','#2b2540'),2.1,el=66,px=140)
# flota (desde arriba, proa a la derecha), 5 tamaños y hundidos
def buque(n,c):
    def f():
        g=mat('#eef2f9',.3,coat=.5); L=n*1.0-.2; H=[(-L/2,-.32),(L/2-.75,-.36),(L/2-.25,-.2),(L/2,0),(L/2-.25,.2),(L/2-.75,.36),(-L/2,.32),(-L/2-.04,0)]; shape(H,.4,mat(c,.3,coat=.6),(0,0,0),bev=.08); shape([(x*.95,y*.82) for x,y in H],.1,g,(0,0,.22),bev=.03); gr=mat('#7d8dab',.3,.3); am=mat('#ffc21a',.3,coat=.6)
        if n==5:
            box(-.2,0,.29,L-.9,.44,.06,mat('#5d6a86',.5),.02); [box(-L/2+.7+i*.62,0,.33,.3,.05,.02,mat('#ffffff',.5),.005) for i in range(6)]; box(.55,.24,.5,.7,.16,.5,g,.05); cyl(.45,.24,.85,.08,.3,am,.02)
        else:
            box(-.12 if n>2 else -.2,0,.42,.34*n*.6,.36,.34,g,.07); [cyl(-.12-.26+i*.34 if n>2 else -.24,0,.72,.09,.36,am,.02) for i in range(2 if n>3 else 1)]
            for x in ([L/2-.9,-L/2+.35] if n>2 else [L/2-.72]): cyl(x,0,.34,.15,.2,gr,.05); s=1 if x>0 else -1; [cyl(x+s*.24,y,.4,.03,.36,gr,.01,(0,s*88,0)) for y in(-.06,.06)]
    return f
for n in(2,3,4,5):
    S('flota','s%d'%n,buque(n,'#ff4a3a' if n==4 else '#2f6bff' if n==5 else '#12b7a0' if n==3 else '#ff8a1f'),n,el=64,px=70*n,ratio=1/n); S('flota','v%d'%n,(lambda n: lambda: _gira(buque(n,'#ff4a3a' if n==4 else '#2f6bff' if n==5 else '#12b7a0' if n==3 else '#ff8a1f')))(n),n,el=64,px=70*n,ratio=-1/n)
def fuego(): [lathe([(0,-.6),(.45*s,-.35),(.5*s,0),(.26*s,.5),(0,1.0*q)],mat(c,.4,em=e),(x,y,-.1),(0,0,0)) for s,q,c,e,x,y in((1.15,1,'#ff5a1f',.9,0,.2),(.8,.8,'#ff9a1f',1.3,-.2,-.2),(.55,.55,'#ffe27a',1.6,.08,-.5))]
S('flota','fuego',fuego,2.0,el=20,px=110,z=.12)
# parchís y dados
for i,c in enumerate(('#ffb800','#2f7bff','#ff2f3d','#17b35f')): S('parchis','p%d'%i,(lambda c: lambda: peon_p((0,0,-.85),c,1))(c),2.0,el=42,px=110,z=.0)
CR={1:(1,2,3),2:(2,3,6),3:(3,6,2),4:(4,5,1),5:(5,4,6),6:(6,5,4)}
for n in range(1,7): S('dados','d%d'%n,(lambda n: lambda: dado((0,0,0),1.7,'#ffffff','#1b1730',(0,0,0),(CR[n][2] if CR[n][2]!=n else 1,n,CR[n][1])))(n),2.25,el=60,px=170); S('dados','g%d'%n,(lambda n: lambda: dado((0,0,0),1.7,'#ffc21a','#1b1730',(0,0,0),(CR[n][2] if CR[n][2]!=n else 1,n,CR[n][1])))(n),2.25,el=60,px=170)
# hockey
for n,c in(('m0','#ff2f4a'),('m1','#2f8bff')): S('hockey',n,(lambda c: lambda: maza((0,0,-.4),c,1.0))(c),1.95,el=66,px=190,z=.0)
S('hockey','disco',lambda: (cyl(0,0,0,.95,.32,mat('#2b2540',.18,coat=1),.09),tor(0,0,.16,.6,.05,mat('#ffc21a',.3,em=.5))),2.05,el=66,px=130)
# mascota
def _masc(cara):
    def f():
        y=mat('#ffc21a',.22,coat=1); O=[box(0,0,0,2,2,2,y,.46,seg=10)]; k=mat(NEG,.12,coat=1); f_=-1.01
        e=.17
        if cara=='uy':
            for s in(-1,1): O+= [sph(s*.4,f_+.05,.2,e,k,(1,.35,1.25)),sph(s*.4+.05,f_-.02,.29,.05,mat('#ffffff',.2,em=1),(1,.4,1)),tube([(s*.62,f_,.58),(s*.42,f_,.66),(s*.24,f_,.66)],.04,k)]
            O+= [tube([(-.28,f_,-.42),(0,f_-.02,-.26),(.28,f_,-.42)],.055,k),sph(.72,f_,-.02,.12,mat('#6fd0ff',.05,coat=1),(1,.5,1.4))]
        elif cara=='fiesta':
            for s in(-1,1): O.append(tube([(s*.4-.17,f_,.14),(s*.4,f_-.02,.32),(s*.4+.17,f_,.14)],.065,k))
            O+= [shape([(-.46,0),(.46,0),(.38,-.3),(.18,-.5),(-.18,-.5),(-.38,-.3)],.08,mat('#7a1a2e',.4),(0,f_,-.12),(90,0,0),.03),shape([(-.3,-.32),(.3,-.32),(.15,-.48),(-.15,-.48)],.06,mat('#ff6a80',.4),(0,f_-.03,-.12),(90,0,0),.02)]
        else:
            for s in(-1,1): O+= [sph(s*.4,f_+.05,.2 if cara=='hola' or s<0 else .24,e,k,(1,.35,1.25)),sph(s*.4+.06,f_-.02,.31,.055,mat('#ffffff',.2,em=1),(1,.4,1))]
            O.append(tube([(-.34,f_,-.2),(-.18,f_-.02,-.37),(0,f_-.03,-.42),(.18,f_-.02,-.37),(.34,f_,-.2)],.06,k) if cara=='hola' else tube([(-.12,f_,-.34),(.08,f_-.02,-.36),(.26,f_,-.28)],.06,k))
            if cara=='duda': O.append(tube([(.22,f_,.66),(.42,f_,.76),(.6,f_,.7)],.045,k))
        O+= [sph(s*.74,f_+.05,-.14,.15,mat('#ff8a5a',.5),(1.1,.25,.8)) for s in(-1,1)]
        O+= [sph(0,0,1.0,.2,k,(1,1,.25))]+[sph(1.0,a,b,.17,k,(.25,1,1)) for a,b in((-.45,.45),(.45,-.45),(0,0))]
        h=mat('#ff9a1f',.3,coat=.8); P={'hola':((-1.35,-.35,-.35),(1.42,-.3,.62)),'fiesta':((-1.4,-.3,.85),(1.45,-.3,.85)),'uy':((-1.3,-.4,-.5),(1.35,-.4,-.5)),'duda':((-1.35,-.35,-.4),(.55,-1.35,-.62))}[cara]
        O+= [sph(*p,.3,h,(1,1,1.1)) for p in P]+[sph(s*.46,-.25,-1.08,.3,h,(1.05,1.35,.6)) for s in(-1,1)]
        group(O,(0,0,0),(0,0,-20))
    return f
for n in('hola','fiesta','uy','duda'): S('m',n,_masc(n),3.35,el=14,px=300,z=-.06)
def corre(sel,out,s=int(os.environ.get('SAM','44'))):
    import lib,time; t0=time.time(); k=0
    for g,n,f,sc,el,az,px,z,key,ratio in L:
        if sel and g not in sel and g+'/'+n not in sel: continue
        lib.reset(); bpy.context.scene.render.film_transparent=True
        try: f()
        except Exception as e: import traceback; print('FALLA',g,n,repr(e),traceback.extract_tb(e.__traceback__)[-1]); continue
        q=sc/2.4; light((-5*q,-6*q,9*q),(0,0,0),4.5*q,key*q*q*1.0); light((6*q,-4*q,4*q),(0,0,0),5*q,key*.25*q*q); light((3.5*q,5*q,6*q),(0,0,0),3*q,key*.45*q*q); world('#ffffff',.62)
        lib.cam(el,az,20,(0,0,z),24,orto=sc); os.makedirs(f'{out}/{g}',exist_ok=True)
        w,h=(px,round(px*ratio)) if ratio>0 else (round(px*-ratio),px)
        if ratio<=0: bpy.context.scene.camera.data.ortho_scale=sc
        fn=n.replace('*','x'); lib.render(f'{out}/{g}/{fn}.png',w,h,s,alpha=True,bounces=6); k+=1
    print('SPR',k,round(time.time()-t0,1),flush=True)
if __name__=='__main__': corre(sys.argv[2:],sys.argv[1])
