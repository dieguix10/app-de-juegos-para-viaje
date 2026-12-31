# Láminas de los juegos nuevos (70 en total)
import sys; sys.path.insert(0,'.')
import spr; from spr import *; from gente import *
import spr as _s
_s.L.clear()
for i in range(12): S('gente','a%d'%i,(lambda i: lambda: animal(i))(i),{10:3.7,0:3.1,11:3.1}.get(i,2.75),el=12,px={10:270,0:226,11:226}.get(i,200),z={10:.42,0:.2,11:.18}.get(i,.03))
S('gente','bomba',lambda: bomba((-.1,0,-.2)),3.2,el=4,px=420,z=.1)
S('gente','corona',lambda: corona((0,0,-.45),1.0,0),2.6,el=10,px=130,z=.0)
from e4 import *; from e4 import _nuevos
import e4
G=lambda *a,**k: S(*a,**k)
# bolos y canasta
G('bolos','bolo',lambda: bolo((0,0,-1.58)),3.4,el=10,px=300,ratio=-.46)
G('canasta','tablero',lambda: group([box(0,0,0,3.9,.16,2.7,M('#ffffff',.15,coat=1),.12),box(0,-.1,-.35,1.5,.04,1.15,M('#ff3d3a',.3),.02),box(0,-.115,-.35,1.24,.04,.9,M('#ffffff',.2,coat=1),.02)]+[box(0,-.02,z,3.96,.2,.1,M('#ff3d3a',.3,coat=.6),.04) for z in(-1.32,1.32)]+[box(x,-.02,0,.1,.2,2.7,M('#ff3d3a',.3,coat=.6),.04) for x in(-1.93,1.93)]),4.1,el=0,px=520,ratio=.71)
# carretera
G('carrera','j0',lambda: deportivo((0,0,-.55),90,1),1.62,el=13,px=260,ratio=.86); G('carrera','j1',lambda: deportivo((0,0,-.55),76,1),1.9,el=13,px=300,ratio=.74)
for i,c in enumerate(('#2f7bff','#ffc21a','#ffffff','#22b85f','#9a4dff')): G('carrera','t%d'%i,(lambda c: lambda: coche(c,(0,0,-.55),90,1.02))(c),1.35,el=13,px=170,ratio=.92)
G('carrera','tc',lambda: coche('#ff7a1f',(0,0,-.72),90,1.2,1),1.6,el=13,px=210,ratio=1.02)
G('carrera','palmera',lambda: palmera((0,0,-1.7),1.12),4.4,el=4,px=300); G('carrera','arbol',lambda: arbol(0,0,1.35),3.2,el=4,px=220,z=1.12)
def pino(c='#16a35a',c2='#1cb565',k=0):
    return group([cyl(0,0,.3,.15,.6,mat('#8a5528',.6))]+[lathe([(.86-.2*i,0),(0,1.0-.1*i)],mat(c if i%2 else c2,.5,coat=0),(0,0,.5+i*.5)) for i in range(3)]+([lathe([(.52-.12*i,0),(0,.62-.06*i)],mat('#ffffff',.5,coat=0),(0,0,.5+i*.5+.4)) for i in range(3)] if k else []))
G('carrera','pino',lambda: pino(),3.0,el=4,px=220,z=1.25,ratio=-.72); G('carrera','nevado',lambda: pino('#1b8f8a','#23a89e',1),3.0,el=4,px=220,z=1.25,ratio=-.72)
def cactus(): m=mat('#2fae5a',.45,coat=.3); cyl(0,0,1.1,.3,2.2,m,.29); [tube([(s*.2,0,h),(s*.75,0,h+.05),(s*.8,0,h+.75)],.2,m) for s,h in((-1,1.0),(1,.7))]; sph(0,-.02,2.3,.2,mat('#ff6fb0',.4),(1,1,.7))
G('carrera','cactus',cactus,2.9,el=4,px=220,z=1.2,ratio=-.86)
G('carrera','roca',lambda: [sph(x,y,z,r,mat(c,.7,coat=0),(1.2,1,.9),n=9) for x,y,z,r,c in((0,0,.35,.62,'#c98a5a'),(.62,-.1,.2,.4,'#b5744a'),(-.6,-.1,.18,.36,'#d99a68'))],2.4,el=8,px=150,z=.38,ratio=.6)
for i,(c,v,h) in enumerate((('#ff5a8a','#ffe7a8',4.6),('#4a5bff','#bfe6ff',6.2),('#22b8a8','#fff6d8',5.2))): G('carrera','e%d'%i,(lambda c,v,h: lambda: (edif(0,0,2.2,h,c,v),box(0,0,h+.1,2.4,2.4,.2,mat('#ffffff',.4),.04)))(c,v,h),h+.8,el=5,az=24,px=330,z=h/2,ratio=-(3.4/(h+.8)))
def farola(): m=mat('#4a4668',.3,.4); tube([(0,0,0),(0,0,2.8),(.25,0,3.25),(.9,0,3.3)],.07,m); box(1.05,0,3.24,.6,.24,.14,mat('#fff3b0',.3,em=2.5),.05)
G('carrera','farola',farola,3.7,el=3,px=240,z=1.7,ratio=-.5)
def cheuron(): box(0,0,.95,2.2,.12,.8,mat('#ff2f3d',.3,coat=.6),.06); [shape([(-.3,-.3),(-.05,-.3),(.25,0),(-.05,.3),(-.3,.3),(0,0)],.05,mat('#ffffff',.3,em=.3),(x,-.08,.95),(90,0,0),.01) for x in(-.65,0,.65)]; [cyl(x,.05,.4,.06,.8,mat('#d9dce3',.3,.6),.02) for x in(-.8,.8)]
G('carrera','curva',cheuron,2.4,el=4,px=200,z=.68,ratio=.62)
# defensa
for i in range(12): G('torres','c%d'%i,(lambda i: lambda: canon(i*30,'#ff4a36'))(i),2.5,el=50,px=104,z=.35); G('torres','m%d'%i,(lambda i: lambda: group([cyl(0,0,.2,.6,.4,mat('#ffb01f',.2,coat=1),.12),group([cyl(0,0,.35,.4,.9,mat('#3a4468',.2,.5,coat=.6),.08),tor(0,0,.78,.38,.09,mat('#ff7a1f',.2,coat=1)),cyl(0,0,.8,.3,.02,mat('#0c0c18',.8),.005)],(0,0,.3),(0,38,0))],(0,0,0),(0,0,i*30)))(i),2.5,el=50,px=104,z=.35)
G('torres','hielo',lambda: group([gema(2,(0,0,.62),(0,0,14),.66,'#39c6ff'),lathe([(.5,0),(.56,.12),(.4,.2)],mat('#ffffff',.2,coat=1),(0,0,.0))]),2.5,el=50,px=120,z=.35)
G('torres','rayo',lambda: group([cyl(0,0,.3,.3,.6,mat('#5a2df0',.2,coat=1),.08),tor(0,0,.3,.36,.08,mat('#ffc21a',.2,.5)),tor(0,0,.52,.32,.07,mat('#ffc21a',.2,.5)),sph(0,0,.95,.36,mat('#ff8af0',.1,em=1.2,coat=1))]),2.5,el=50,px=120,z=.35)
for i,c in enumerate(('#e8ecf8','#ffe3a0','#ffc0d8')): G('torres','base%d'%i,(lambda c: lambda: group(peana(c,.5)))(c),1.8,el=50,px=130,z=.2)
for i,(c,k) in enumerate((('#ff4fa0',0),('#ffb81f',0),('#8c3dff',0),('#22c07a',0),('#3a3357',0),('#ff3d3a',0))): G('torres','e%d'%i,(lambda c: lambda: spr_b(c,(0,0,-.1)))(c),2.45,el=24,px=110,z=.08)
G('torres','jefe',lambda: (spr_b('#b0123a',(0,0,-.2)),corona((0,-.05,.62),.5,0)),2.7,el=20,px=190,z=.15)
G('torres','castillo',lambda: castillo((0,0,-1.7)),4.4,el=30,px=260,z=.35)
for n,f,sc,z in(('arbol',lambda: arbol(0,0,1.35),3.2,1.0),('pino',lambda: pino(),3.0,1.1),('nevado',lambda: pino('#1b8f8a','#23a89e',1),3.0,1.1),('cactus',cactus,2.9,1.1)): G('torres',n,f,sc,el=34,px=130,z=z)
G('torres','roca',lambda: [sph(x,y,z,r,mat(c,.7,coat=0),(1.2,1,.9),n=9) for x,y,z,r,c in((0,0,.35,.62,'#b9b4cc'),(.62,-.1,.2,.4,'#a49dbd'),(-.6,-.1,.18,.36,'#cbc7dc'))],2.4,el=34,px=110,z=.3,ratio=.7)
# rana
def rana_v():
    m=mat(COL[2],.28,coat=.8); animal(2,(0,0,.1),.95,(0,0,34)); [tube([(-.3+q*.1,.25*q,-.75),(-.85,.3*q,-1.0),(-1.15,.3*q,-1.5)],.13,m) for q in(-1,1)]; [sph(-1.2,.3*q,-1.6,.2,m,(1.5,1.2,.6)) for q in(-1,1)]
G('rana','rana',rana_v,3.4,el=8,px=230,z=-.2)
G('rana','flor',lambda: flor((0,0,0),1.15,'#ff5fa8',(62,0,0)),2.2,el=0,px=130); G('rana','flor2',lambda: flor((0,0,0),1.15,'#ffd23f',(62,0,0)),2.2,el=0,px=130)
G('rana','mosca',lambda: mosca((0,0,0),1.5),1.9,el=8,px=100,z=.12); G('rana','oro',lambda: (mosca((0,0,0),1.5,'#ffe27a'),e2.estrella((0,.4,.1),.85,'#ffc21a',(88,0,0),.1)),2.0,el=8,px=120,z=.1)
G('rana','nenufar',lambda: nenufar((0,0,0),1.2,30),2.7,el=22,px=220,ratio=.5)
def junco(): [ (tube([(x,0,0),(x+d,0,h)],.05,mat('#1f8f3f',.5)),cyl(x+d,0,h+.25,.14,.8,mat('#8a4a22',.7,coat=0),.12)) for x,d,h in((-.3,-.1,2.3),(.1,.1,3.0),(.45,.25,1.8))]; [shape([(0,0),(.12,1.0),(.0,2.0),(-.12,1.0)],.04,mat('#2fb84f',.5),(x,-.1,0),(90,a,0),.01,True) for x,a in((-.5,-14),(.3,10),(.6,24))]
G('rana','junco',junco,3.9,el=4,px=260,z=1.75,ratio=-.6)
G('rana','rama',lambda: (tube([(-2.4,0,.4),(-1.0,0,.1),(.6,0,.15),(2.2,0,-.1)],.2,WD('#8a5528')),[sph(x,y,z,r,mat(c,.5,coat=0)) for x,y,z,r,c in((-2.0,0,.7,.6,'#1fae4d'),(-1.2,.2,.75,.7,'#28bd59'),(-.2,0,.7,.62,'#1fae4d'),(.8,.2,.62,.7,'#28bd59'),(1.7,0,.45,.6,'#1fae4d'))]),5.2,el=2,px=420,z=.4,ratio=.42)
# pesca
for i in range(6): G('pesca','f%d'%i,(lambda i: lambda: pez(i,(.12,0,0)))(i),[3.2,2.9,3.0,3.8,3.0,3.1][i],el=4,px=[170,170,180,260,180,170][i],ratio=[.62,.8,.86,.62,.78,.72][i])
def tiburon():
    m=mat('#6f86b8',.2,coat=.9); b=mat('#ffffff',.3,coat=.5); sph(0,0,0,1,m,(1.75,.55,.72)); sph(.1,-.05,-.2,.95,b,(1.6,.52,.58)); shape([(-.4,0),(-.35,.85),(-.1,.8),(.5,0)][::-1],.14,m,(-.05,0,.6),(90,0,0),.05,True); shape([(0,-.1),(-.55,-.7),(-.75,-.6),(-.5,.1),(-.95,1.0),(-.7,1.05),(0,.15)][::-1],.14,m,(-1.6,0,0),(90,0,0),.05,True); shape([(0,0),(-.65,-.6),(-.35,-.02)][::-1],.12,m,(.35,-.5,-.3),(76,0,0),.04,True)
    ojos(1.05,.16,-.4,.13,.0001); tube([(1.5,-.22,-.18),(1.15,-.42,-.28),(.8,-.5,-.14)],.035,mat('#2a1030',.4)); [lathe([(.06,0),(0,.14)],b,(.86+i*.13,-.47+i*.03,-.22-.02*(i%2)),(180,0,0),n=8) for i in range(5)]; [box(.45-i*.12,-.53,.02,.03,.04,.3,mat('#4c608f',.4),.01,(0,12,0)) for i in range(3)]
G('pesca','tiburon',tiburon,4.7,el=4,px=330,z=.18,ratio=.62)
def tortuga():
    v=mat('#3fc26a',.3,coat=.8); c=mat('#a8653a',.25,coat=.8); sph(0,0,.05,.95,c,(1.15,.85,.68)); [sph(x,-.55,z,.24,mat('#c98a4a',.3,coat=.7),(1,.5,.85)) for x,z in((-.5,.2),(0,.34),(.5,.2),(-.25,-.08),(.25,-.08))]; sph(0,0,-.22,.95,mat('#ffe2a0',.4),(1.1,.8,.4)); sph(1.25,-.1,.15,.38,v); ojos(1.34,.24,-.44,.13,.0001); [shape([(0,.1),(q*.3,-.7),(q*.55,-.62),(q*.4,.1)] if q>0 else [(0,.1),(q*.4,.1),(q*.55,-.62),(q*.3,-.7)],.1,v,(q*.55,-.5,-.25),(74,0,0),.04,True) for q in(-1,1)]
G('pesca','tortuga',tortuga,3.4,el=6,px=220,z=0,ratio=.62)
def abisal():
    m=mat('#3a2a78',.2,coat=1); g=mat('#7ff0ff',.3,em=3); sph(0,0,0,1,m,(1.05,.6,.9)); shape([(0,-.1),(-.6,-.5),(-.45,0),(-.6,.5),(0,.1)][::-1],.1,m,(-.9,0,0),(90,0,0),.04,True); tube([(.3,0,.85),(.7,-.1,1.4),(1.2,-.2,1.25)],.045,m); sph(1.25,-.22,1.15,.17,g); ojos(.5,.25,-.5,.24,.0001); sph(.62,-.42,-.35,.42,mat('#120a2e',.4),(1.0,.45,.55)); [lathe([(.06,0),(0,.24)],mat('#ffffff',.2,coat=1),(.38+i*.14,-.62+abs(i-2)*.02,-.12-abs(i-2)*.03),(180,0,0),n=8) for i in range(5)]; [lathe([(.06,0),(0,.2)],mat('#ffffff',.2,coat=1),(.42+i*.14,-.62,-.6),(0,0,0),n=8) for i in range(4)]
G('pesca','abisal',abisal,3.3,el=4,px=220,z=.28,ratio=.88)
def medusa(): m=mat('#ff8ae0',.1,coat=1,al=.85); lathe([(0,.9),(.45,.8),(.8,.45),(.92,.0),(.8,-.08),(.6,.0),(0,.1)],m); [tube([(x,-.1,0),(x+.14,-.1,-.4),(x-.1,-.1,-.8),(x+.08,-.1,-1.25)],.05,mat('#ffc2f0',.2,coat=1,al=.85)) for x in(-.5,-.17,.17,.5)]; ojos(0,.34,-.78,.16,.44)
G('pesca','medusa',medusa,2.6,el=2,px=170,z=-.18,ratio=-.82)
def cofre(): w=WD('#a5622a'); g=mat('#ffb81f',.2,.8); box(0,0,.35,1.7,1.0,.8,w,.06); group([cyl(0,0,0,.5,1.7,w,.04,(0,90,0))],(0,.12,.86),(-28,0,0)); [box(x,-.02,.36,.14,1.06,.84,g,.02) for x in(-.6,.6)]; box(0,-.52,.6,.26,.1,.3,g,.03); [sph(random.uniform(-.6,.6),random.uniform(-.35,.2),.78,.13,g,(1,1,.5)) for _ in range(16)]; gema(0,(.3,-.3,.86),(20,0,0),.18); gema(1,(-.3,-.32,.86),(20,0,0),.16)
G('pesca','cofre',cofre,2.2,el=16,px=170,z=.55,ratio=.82)
def bota(): m=mat('#8a5528',.4,coat=.6); tube([(0,0,1.0),(0,0,.4),(.05,0,.05)],.38,m); sph(.45,0,-.12,.38,m,(1.3,.95,.75)); box(.25,0,-.44,1.5,.72,.14,mat('#3a2415',.6),.06); cyl(0,0,1.2,.43,.16,mat('#6b3e1c',.5),.05); [tube([(-.0+i*.14,-.36,.5-i*.17),(.2+i*.14,-.34,.52-i*.17)],.03,mat('#fff3d6',.5)) for i in range(3)]
G('pesca','bota',bota,2.2,el=8,px=130,z=.38)
G('pesca','barca',lambda: barca((0,0,-.9),(0,0,0),1.0,1),4.3,el=6,px=420,z=.35,ratio=.76)
G('pesca','anzuelo',lambda: (tube([(0,0,.8),(0,0,.0),(-.2,0,-.45),(-.55,0,-.35),(-.62,0,.05)],.09,mat('#eef2ff',.1,1)),lathe([(.14,0),(0,.26)],mat('#eef2ff',.1,1),(-.62,0,.0)),tor(0,0,.92,.12,.04,mat('#eef2ff',.1,1),(90,0,0)),sph(-.2,-.05,-.42,.14,mat('#ff5a7a',.2,coat=1),(2.2,1,1),(0,30,0))),2.0,el=0,px=90,z=.15)
# iconos de mahjong, parejas y reflejos
def uvas(): m=M('#7a3df0',.12,coat=1); [sph(x,y,z,.3,m) for x,y,z in((-.5,0,.35),(0,-.1,.4),(.5,0,.35),(-.26,-.15,-.05),(.26,-.15,-.05),(0,-.2,-.42),(-.28,.2,.2),(.28,.2,.2))]; tube([(0,0,.6),(.05,0,.95)],.05,M('#6b3e1c',.6)); shape([(0,0),(.25,.25),(.7,.2),(.4,-.1)],.06,M('#3fc24f',.4),(.05,0,.75),(90,0,0),.02,True)
def platano(): group([tube([(-.75,0,.45),(-.55,0,-.15),(0,0,-.45),(.6,0,-.25),(.8,0,.15)],.27,M('#ffd21f',.25,coat=.8)),cyl(-.8,0,.62,.09,.3,M('#8a6a1f',.5),.03,(0,-14,0)),sph(.84,0,.24,.12,M('#6b4a1c',.5))],(0,0,0),(0,-12,0),1.1)
def seta(): lathe(suave([(0,-.8),(.3,-.78),(.34,-.4),(.3,.05)]),M('#fff3e0',.4,coat=.4)); lathe(suave([(.3,.0),(.85,.0),(.92,.2),(.65,.62),(0,.82)]),M('#ff2f3d',.18,coat=1)); [sph(.72*math.cos(R(a)),.72*math.sin(R(a)),z,r,M('#ffffff',.3,coat=.6),(1,1,1)) for a,z,r in((-90,.34,.19),(-150,.4,.14),(-32,.42,.15))]; sph(0,-.3,.75,.14,M('#ffffff',.3,coat=.6)); ojos(0,-.32,-.3,.1,.26)
def corazon(): palo('c',.9,'#ff2f55',(0,0,0),(90,0,0),.5)
def trebol(): m=M('#22b84f',.25,coat=.8); [sph(x,-y,z,.44,m,(1,.45,1)) for x,y,z in((0,0,.42),(-.44,.02,-.14),(.44,.04,-.14))]; sph(0,-.08,.05,.2,m,(1,.6,1)); shape([(-.32,-.95),(.32,-.95),(.09,.0),(-.09,.0)],.24,m,(0,0,0),(90,0,0),.05)
def regalo(): box(0,0,-.15,1.3,1.3,1.1,M('#2f7bff',.2,coat=.9),.08); box(0,0,.46,1.46,1.46,.32,M('#4a90ff',.2,coat=.9),.08); [box(0,0,-.02,a,b,1.32,M('#ffc21a',.2,coat=.9),.03) for a,b in((.28,1.5),(1.5,.28))]; [tor(q*.3,0,.86,.24,.09,M('#ffc21a',.2,coat=.9),(90,q*30,0)) for q in(-1,1)]
def globoc(): lathe(suave([(0,-.62),(.3,-.45),(.68,.05),(.72,.42),(.45,.78),(0,.9)]),M('#ff3d6e',.08,coat=1)); lathe([(.12,0),(0,.16)],M('#ff3d6e',.2),(0,0,-.72)); tube([(0,0,-.72),(.1,0,-.95),(-.05,0,-1.15)],.025,M('#ffffff',.5)); sph(-.3,-.52,.5,.12,M('#ffffff',.3,em=.5,al=.6),(.7,.3,1.4),(0,20,0))
def helado(): lathe([(.0,-1.05),(.5,.1),(.42,.12)],M('#e8a04a',.5,coat=.2)); [tube([(math.cos(a)*.0,-.02,-1.0),(math.cos(a)*.42,-abs(math.sin(a))*.42-.02,.05)],.018,M('#b8742a',.6)) for a in [R(x) for x in(20,50,90,130,160)]]; sph(0,0,.32,.55,M('#ff8ab8',.25,coat=.8)); [sph(.42*math.cos(R(a)),.42*math.sin(R(a)),.05,.16,M('#ff8ab8',.25,coat=.8)) for a in range(180,361,45)]; sph(.05,0,.92,.2,M('#ff1f3d',.1,coat=1))
def rosquilla(): group([tor(0,0,0,.6,.34,M('#e8a860',.5,coat=.2)),lathe([(.6+.36*math.cos(R(a)),.05+.33*math.sin(R(a))) for a in range(-8,190,9)],M('#ff6fb0',.15,coat=1))]+[box(.6*math.cos(i*.7)+.12*math.sin(i*5),.6*math.sin(i*.7)+.12*math.cos(i*3),.38,.16,.055,.05,M(['#ffffff','#ffe24a','#5ad0ff','#7a3df0'][i%4],.3),.02,(0,0,i*50)) for i in range(18)],(0,0,0),(58,0,0),1.02)
def llave(): g=M('#ffb81f',.18,.6,coat=.6); group([tor(0,0,.55,.36,.12,g,(90,0,0)),cyl(0,0,-.3,.1,1.2,g,.04),box(.2,0,-.72,.36,.16,.15,g,.03),box(.17,0,-.45,.28,.16,.13,g,.03)],(0,0,0),(0,24,0),1.08)
def notai(): nota((-.62,0,-.75),'#7a3df0',.98,(0,0,0),True)
IC=[fr_manzana(),fr_naranja,fr_fresa,cerezas,limon,sandia,platano,uvas,lambda: solcara((0,0,0),.72),lambda: lunacara((0,0,0),.9),lambda: e2.estrella((0,0,0),1,'#ffb81f',(88,0,0),.42,5,.52),corazon,lambda: gema(0,(0,0,0),(62,0,0),.95),lambda: gema(1,(0,0,0),(62,0,0),.95),lambda: gema(2,(0,0,0),(62,0,0),.95),lambda: corona((0,0,-.42),.86,0),seta,lambda: flor((0,0,0),1.12,'#ff5fa8',(66,0,0)),trebol]+[(lambda k: lambda: animal(k,(0,0,0),.92))(k) for k in(0,1,2,3,4,5,7)]+[lambda: dado((0,0,0),1.25,'#ffffff','#1b1730',(0,0,28),(5,3,1)),lambda: ajedrez('n','#3a3357',(0,0,-.95),.98,-140),regalo,globoc,helado,rosquilla,cohete,llave,notai,lambda: planeta(3,(0,0,0),1.0,(14,0,10))]
for i,f in enumerate(IC): G('mahjong','i%d'%i,f,2.5,el=[8,8,8,8,8,8,0,4,0,0,0,0,4,4,4,14,10,0,0,8,8,8,8,8,8,8,20,6,22,2,2,4,6,0,0,6][i],px=116,z={9:.0,22:.1,19:.12,20:.06}.get(i,.02))
# para varios
G('chapas','a0',lambda: chapa((0,0,0),'#ff2f3d'),2.2,el=90,px=190,key=700); G('chapas','a1',lambda: chapa((0,0,0),'#2f6bff'),2.2,el=90,px=190,key=700)
for i,c in enumerate(('#ff4a36','#2f7bff','#22bd4f','#ffc21a')): G('tanques','t%d'%i,(lambda c: lambda: tanque((0,0,-.62),c,(0,0,0),1,None))(c),2.55,el=6,px=180,ratio=.62); G('circuito','c%d'%i,(lambda c: lambda: deportivo((0,0,-.5),0,1,c))(c),2.6,el=90,px=200,ratio=.52,key=700)
G('circuito','arbol',lambda: arbol(0,0,1.2),2.6,el=66,px=120,z=1.1); G('circuito','arbol2',lambda: [sph(x,y,.4,r,mat(c,.5,coat=0)) for x,y,r,c in((0,0,.6,'#28bd59'),(.5,.1,.42,'#1fae4d'),(-.45,-.1,.45,'#38c964'))],2.4,el=66,px=110,z=.3)
G('circuito','grada',lambda: ([box(0,i*.42,.2+i*.22,3.6,.42,.4+i*.44,mat('#ffffff' if i%2 else '#e8ecf8',.4),.04) for i in range(4)],[sph(-1.6+j*.32,-.05+i*.42,.52+i*.44,.13,mat(['#ff4a36','#2f7bff','#22bd4f','#ffc21a','#ff86b8','#9a4dff'][(i*5+j*3)%6],.3,coat=.6)) for i in range(4) for j in range(11)]),3.9,el=58,px=260,z=.62,ratio=.66)
if __name__=='__main__': corre(sys.argv[2:],sys.argv[1])
