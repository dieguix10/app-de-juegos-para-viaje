from pz import *
from e1 import *
WD=lambda c='#c98a4b': mat(c,.5,coat=.15)
def estrella(loc,r,c,rot=(80,0,12),d=.16,n=5,q=.48,m=None): return shape([(math.cos(R(90+i*180/n))*(r if i%2==0 else r*q),math.sin(R(90+i*180/n))*(r if i%2==0 else r*q)) for i in range(2*n)],d,m or mat(c,.25,coat=.8),loc,rot,.04)
def dosmil():
    studio('#ffb02e',rim='#fff3d0'); s=1.42
    for t,x,z,c,k,a in (('2048',.02,.95,'#ff4a2e',1.9,-10),('16',-1.35,2.65,'#ffffff',1.15,8),('128',1.0,2.72,'#ff7ab0',1.3,-6),('2',-1.75,.5,'#38b6ff',.95,14),('4',.15,3.95,'#7a4dff',1.0,12)):
        ink='#ffffff' if c!='#ffffff' else '#ff7a1f'; q=k; f={1:.72,2:.62,3:.46,4:.37}[len(t)]
        group([box(0,0,0,q,q,q,mat(c,.25,coat=.8),.17*q,seg=7),text(t,q*f,.06,mat(ink,.3),(0,-q/2-.012,0),(90,0,0),.012)],(x,(0 if t=='2048' else .5),z),(0,(a*.6 if t not in('2048',) else 0),a))
    cam(10,-4,16,(0,0,2.1))
def joyas():
    studio('#5b1fb8',rim='#ff9ae0',key=1250)
    for i,(x,y,z,s,a) in enumerate([(0,-.6,1.3,1.2,0),(-1.6,.5,1.05,.85,20),(1.65,.4,1.15,.85,-20),(-.95,1.2,2.95,.8,10),(1.0,1.2,3.0,.76,-14),(0,1.6,4.2,.55,0)]): gema(i,(x,y,z),(72,a*.4,a),s)
    cam(8,0,16,(0,0,2.0))
def encaje():
    studio('#17b8a6',rim='#fff3c4'); s=.62; n=6; bd=[box(0,0,-.1,n*s+.5,n*s+.5,.36,WD('#f2c98f'),.14,seg=5),box(0,0,.06,n*s+.12,n*s+.12,.1,WD('#c98a4b'),.03)]
    F=[(0,0,0),(1,0,0),(0,1,0),(1,1,0),(5,0,1),(5,1,1),(5,2,1),(4,2,1),(0,4,2),(0,5,2),(1,5,2),(2,5,2),(3,0,3),(3,1,3),(3,2,3),(5,5,4),(4,5,4),(5,4,4)]
    P=['#ff4a5e','#ffc21a','#3d7bff','#ff8a1f','#a24bff']
    for i in range(n):
        for j in range(n): bd.append(box((i-2.5)*s,(j-2.5)*s,.13,s*.94,s*.94,.06,WD('#b5763a'),.02))
    for i,j,c in F: bd.append(box((i-2.5)*s,(j-2.5)*s,.32,s*.96,s*.96,.4,mat(P[c],.22,coat=1),.1,seg=5))
    group(bd,(0,.3,.35),(24,0,-24),1.05)
    group([box(x*.7,0,z*.7,.68,.68,.68,mat('#ff5fa8',.2,coat=1),.12,seg=5) for x,z in ((0,0),(1,0),(0,1))],(-.1,-.5,3.0),(10,14,24)); cam(30,0,16.5,(0,0,1.35))
def frasco(loc,cols,h=2.7,r=.5,rot=(0,0,0),top=False):
    O=[]; g=mat('#ffffff',.04,coat=1,al=.11); p=[(0,-.0)]+[(r*math.sin(R(a)),r-r*math.cos(R(a))) for a in range(10,91,10)]+[(r,h),(r+.07,h+.02),(r+.07,h+.1),(r-.05,h+.1),(r-.06,h),(r-.06,r)]+[((r-.06)*math.sin(R(a)),r-(r-.06)*math.cos(R(a))) for a in range(80,-1,-10)]
    O.append(lathe(p[:len(p)//2+2],g,sharp=60)); O.append(tor(0,0,h+.05,r+.02,.055,mat('#ffffff',.05,coat=1,al=.75))); q=r-.03; z=.08; seg=(h-.35)/4
    for i,c in enumerate(cols):
        m=mat(c,.12,coat=1)
        if i==0: pr=[(0,z)]+[(q*math.sin(R(a)),z+q-q*math.cos(R(a))) for a in range(10,91,10)]+[(q,z+seg+.12),(0,z+seg+.12)]; z+=seg+.12
        else: pr=[(0,z),(q,z),(q,z+seg),(0,z+seg)]; z+=seg
        O.append(lathe(pr,m,sharp=40))
    return group(O,loc,rot)
def frascos():
    studio('#7a4dff',rim='#ffd0f0'); a,b,c,d='#ff3d6e','#ffc21a','#22d3a0','#38b6ff'; frasco((-1.35,.3,.0),[a,b,c]); frasco((0,.3,0),[d,d,d,d]); frasco((1.35,.3,0),[b,a,a]); frasco((-.62,-1.2,0),[c,c],2.0,.42); frasco((.72,-1.2,0),[b],2.0,.42); cam(13,0,15.5,(0,0,1.55))
def cables():
    studio('#ff4f7b',rim='#ffe0a0'); bd=[box(0,0,-.12,4.5,4.5,.34,mat('#ffffff',.35,coat=.6),.2,seg=6)]; s=.84
    for i in range(5):
        for j in range(5): bd.append(cyl((i-2)*s,(j-2)*s,.06,.3,.03,mat('#ffe1ea',.6,coat=0),.01))
    T=[('#ffb800',[(0,0),(0,1),(0,2),(1,2),(1,3)]),('#2f7bff',[(1,0),(1,1),(2,1),(2,2),(2,3),(2,4)]),('#1fc77c',[(2,0),(3,0),(3,1),(3,2),(4,2),(4,3)]),('#8c4bff',[(0,3),(0,4),(1,4)]),('#ff3a3a',[(4,0),(4,1)]),('#ff7a1f',[(3,3),(3,4),(4,4)])]
    for c,P in T:
        m=mat(c,.15,coat=1); q=[((x-2)*s,(y-2)*s,.24) for x,y in P]; bd.append(tube(q,.17,m,smooth=False))
        for x,y in (P[0],P[-1]): bd.append(sph((x-2)*s,(y-2)*s,.27,.33,m))
    group(bd,(0,.2,1.45),(46,0,-16),.92); cam(22,0,16.2,(0,0,1.75))
def caja(loc,s,rot=0,c='#e09a4a'):
    O=[box(0,0,0,s*.9,s*.9,s*.9,WD(c),.03)]; m=WD('#b86f2c'); e=.13*s
    for a in(-1,1):
        for b in(-1,1): O+= [box(a*s*.44,b*s*.44,0,e,e,s,m,.03),box(a*s*.44,0,b*s*.44,e,s,e,m,.03),box(0,a*s*.44,b*s*.44,s,e,e,m,.03)]
    O+= [box(0,-s*.45,0,.11*s,.06*s,s*1.12,m,.02,(0,45,0)),box(s*.45,0,0,.06*s,.11*s,s*1.12,m,.02,(45,0,0)),box(-s*.45,0,0,.06*s,.11*s,s*1.12,m,.02,(45,0,0))]
    return group(O,loc,(0,0,rot))
def muneco(loc,rot=0,s=1,brazos=True):
    y=mat('#ffc21a',.3,coat=.6); az=mat('#2f6bff',.4); p=mat('#ffd3ae',.45,sss=.05); k=mat('#2a2140',.45); O=[lathe([(0,.3),(.42,.32),(.5,.5),(.48,.9),(.36,1.15),(0,1.2)],az),sph(0,0,1.52,.44,p),lathe([(.47,0),(.47,.06),(.44,.2),(.3,.38),(0,.45)],y,(0,0,1.62)),cyl(0,-.12,1.63,.5,.05,y,.02)]
    for x in(-1,1): O+= [box(x*.21,-.06,.14,.3,.46,.28,k,.1),sph(x*.16,-.4,1.52,.06,mat(NEG,.1,coat=1),(1,.6,1.3))]
    if brazos:
        for x in(-1,1): O+= [tube([(x*.42,0,.98),(x*.56,-.25,.95),(x*.45,-.62,1.0)],.12,az),sph(x*.45,-.68,1.0,.14,p)]
    return group(O,loc,(0,0,rot),s)
def almacen():
    studio('#ff9a3d',rim='#ffffff'); caja((.95,-.35,.72),1.42,10); caja((1.25,1.6,.72),1.42,-6); caja((1.05,1.55,2.1),1.25,12,'#ffb45e'); muneco((-1.0,-.55,0),66,1.28); 
    cyl(-1.75,1.5,.02,.6,.04,mat('#ffffff',.4,coat=0),.01); caja((-1.75,1.5,.55),1.02,20); cam(22,0,16,(0,0,1.35))
def atasco():
    studio('#2f9bff',rim='#ffffff'); coche('#ff3426',(-.15,-1.35,0),14,1.55); coche('#ffc61a',(-.15,.75,0),14,1.25,1); coche('#ffffff',(-1.4,2.7,0),14,1.3); coche('#1fd08a',(1.5,2.9,0),104,1.2); cam(36,0,16.5,(0,0,.95))
def trazo():
    studio('#8c3dff',rim='#ffb0e8'); bd=[]; s=.86; P=[(0,0),(1,0),(2,0),(3,0),(3,1),(2,1),(1,1),(0,1),(0,2),(0,3),(1,3),(1,2),(2,2)]
    for i in range(4):
        for j in range(4): bd.append(box((i-1.5)*s,(j-1.5)*s,0,s*.9,s*.9,.36,mat('#ffd02e' if (i,j) in P else '#ffffff',.25,coat=.8),.12,seg=6))
    q=[((x-1.5)*s,(y-1.5)*s,.36) for x,y in P]; bd.append(tube(q,.15,mat('#ff3d6e',.15,coat=1),smooth=False)); bd+= [sph(*q[0],.26,mat('#ff3d6e',.15,coat=1)),sph(q[-1][0],q[-1][1],.42,.3,mat('#ffffff',.1,coat=1))]
    group(bd,(0,.2,1.6),(44,0,22),1.05); cam(22,0,16.2,(0,0,1.75))
def planeta(i,loc,r,rot=(0,0,0)):
    P=[('#b9bcc9','#9a9eb0'),('#ff7a4a','#e85a2e'),('#ffd489','#f0b35a'),('#2f8bff','#35c26a'),('#ff5a3d','#d93f2a'),('#6fe0e8','#3fbfd0'),('#5a6bff','#3d4be0'),('#ffd98a','#e0a85a'),('#ffb36b','#d97a3f'),('#ffb800','#ff8a00')]
    a,b=P[i]; O=[]
    def bola(cols):
        n=len(cols); k=48; v=[]; pr=[(r*math.sin(pi*q/k),-r*math.cos(pi*q/k)) for q in range(k+1)]; o=lathe(pr,None); o.data.materials.clear()
        for c in cols: o.data.materials.append(mat(c,.35,coat=.7))
        for f in o.data.polygons: z=sum(o.data.vertices[w].co.z for w in f.vertices)/len(f.vertices); f.material_index=min(n-1,int((math.asin(max(-1,min(1,z/r)))/pi+.5)*n))
        return o
    if i==0:
        O.append(sph(0,0,0,r,mat(a,.6,coat=0))); 
        for t,f,q in ((20,-70,.26),(-15,-110,.2),(45,-100,.16),(-40,-60,.18),(5,-45,.12)): O.append(_crater(r,t,f,q*r,b))
    elif i==1: O.append(sph(0,0,0,r,mat(a,.5,coat=.2))); O+= [_crater(r,t,f,q*r,b) for t,f,q in ((15,-60,.3),(-25,-100,.22),(40,-120,.18))]
    elif i==2: O.append(bola([a,b,'#ffe3b0',b,a,'#ffe3b0',b]))
    elif i==3:
        O.append(sph(0,0,0,r,mat(a,.2,coat=1)))
        for t,f,q,w in ((25,-75,.42,1.2),(5,-120,.34,1.5),(-30,-70,.36,.9),(-5,-40,.25,1),(50,-130,.26,1.3),(-50,-120,.2,1)): O.append(_parche(r,t,f,q*r,b,w))
        O+= [_parche(r*1.045,t,f,q*r,'#ffffff',w) for t,f,q,w in ((42,-88,.17,2.2),(-14,-95,.15,2.4),(12,-55,.12,2))]
    elif i==4: O.append(sph(0,0,0,r,mat(a,.5,coat=.2))); O+= [_parche(r,t,f,q*r,b,w) for t,f,q,w in ((10,-100,.3,1.8),(-25,-65,.24,1.6),(38,-70,.2,1.5))]+[_parche(r,86,-90,.3*r,'#fff3e8',1)]
    elif i==5: O.append(bola([b,a,a,'#a6f2f5',a,a,b]))
    elif i==6: O.append(bola([b,a,'#7d8bff',a,b,a,b])); O.append(_parche(r,-12,-70,.18*r,'#2a34b8',1.7))
    elif i==7: O.append(bola([b,a,'#ffeabf',a,b,a,'#ffeabf',b,a])); rg=lathe([(1.35*r,0),(1.35*r,.03*r),(1.62*r,.03*r),(1.62*r,0),(1.35*r,0)],mat('#f5c98a',.4,coat=.3)); rg2=lathe([(1.68*r,0),(1.68*r,.03*r),(2.0*r,.03*r),(2.0*r,0),(1.68*r,0)],mat('#ff9d6b',.4,coat=.3)); O+= [rg,rg2]
    elif i==8: O.append(bola([b,a,'#fff0dc',b,'#ffd9b0',a,'#fff0dc',b,a,b])); O.append(_parche(r,-18,-70,.22*r,'#e0452e',1.6))
    else:
        O.append(sph(0,0,0,r,mat(a,.3,em=.55)));
        for q in range(12): aa=30*q; O.append(lathe([(.17*r,0),(0,.36*r)],mat('#ff8a1f',.35,em=.35),(1.0*r*math.cos(R(aa)),0,1.0*r*math.sin(R(aa))),(0,90-aa,0)))
    return group(O,loc,rot)
def _dir(t,f): return Vector((math.cos(R(t))*math.cos(R(f)),math.cos(R(t))*math.sin(R(f)),math.sin(R(t))))
def _crater(r,t,f,q,c):
    d=_dir(t,f); o=lathe([(q*1.15,-.02*r),(q,.05*r),(q*.82,.03*r),(q*.6,-.0),(0,-.02*r)],mat(c,.6,coat=0),d*r*.985); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); return o
def _parche(r,t,f,q,c,w=1):
    # casquete que sigue la esfera
    d=_dir(t,f); v=[];F=[]; n=40; m=8; Q=d.to_track_quat('Z','Y'); 
    for i in range(m+1):
        for j in range(n):
            a=2*pi*j/n; k=(1+.16*math.sin(3*a+t)+.1*math.sin(5*a+f)); rr=q/r*k*i/m; x=rr*math.cos(a)*w; y=rr*math.sin(a)/math.sqrt(w); L=math.hypot(x,y); s=math.sin(L)/L if L else 1; v.append(Q@Vector((x*s,y*s,math.cos(L)))*r*(1.012 if i<m else .99))
    for i in range(m):
        for j in range(n): F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    return link(mesh(v,F),mat(c,.35,coat=.5))
def planetas():
    studio('#1c1a6b',rim='#ff9ae0',key=1050); planeta(8,(-.75,.4,1.35),1.32,(0,-14,30)); planeta(3,(1.2,-.75,.85),.84,(12,0,20)); planeta(7,(.95,1.0,3.1),.78,(18,-16,0)); planeta(0,(-1.5,-1.5,.42),.42); planeta(4,(-1.05,.9,3.5),.55); planeta(5,(-.15,-1.75,.33),.33)
    for i in range(30): random.seed(i+50); sph(random.uniform(-4,4),random.uniform(3,5.5),random.uniform(1,7),random.uniform(.015,.05),mat('#ffffff',.5,em=4),n=12)
    cam(12,0,16.5,(0,0,1.95))
def cubo_n(n,x,z,c,ink,s=1.1,y=0): return group([box(0,0,0,s,s,s,mat(c,.25,coat=.8),.15*s,seg=7)]+([text(str(n),s*.78,.06,mat(ink,.3),(0,-s/2-.012,.0),(90,0,0),.012)] if n else []),(x,y,z))
def sudoku():
    studio('#2f6bff',rim='#ffffff'); N=[[5,3,7],[6,1,9],[8,4,2]]; O=[]
    for r in range(3):
        for c in range(3): k=N[r][c]; hi=(r,c)==(1,1); O.append(cubo_n('' if (r,c)==(0,2) else k,(c-1)*1.2,(1-r)*1.2,'#ffce2e' if hi else '#ffffff','#17131f' if hi else '#2f5bff',1.14))
    group(O,(-.1,.3,2.05),(0,0,-24)); q=cubo_n(7,0,0,'#ff4a6e','#ffffff',1.0); q.location=(1.3,-1.1,4.05); q.rotation_euler=(R(10),R(14),R(-14)); cam(12,0,16,(0,0,2.1))
def mina(loc,r,c='#2a2440'):
    m=mat(c,.2,coat=1); O=[sph(0,0,0,r,m)]
    for t in (0,45,90,-45):
        for f in range(0,360,45 if t==0 else 90 if abs(t)==45 else 360):
            d=_dir(t,f+(0 if t==0 else 45)); O.append(cyl(0,0,0,.085*r/.6,r*2.45 if False else r*.5,m,.03)); o=O[-1]; o.location=d*r*1.12; o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    O.append(sph(-.32*r,-.8*r,.42*r,.17*r,mat('#ffffff',.2,em=.6),(1,.4,1)))
    return group(O,loc)
def bandera_r(loc,s=1,c='#ff2f4a'):
    return group([cyl(0,0,.75,.05,1.5,mat('#ffffff',.3),.02),shape([(0,.42),(.85,0),(0,-.42)],.1,mat(c,.3,coat=.6),(.04,0,1.12),(90,0,0),.03),cyl(0,0,.06,.32,.12,mat('#17131f',.3),.04)],loc,(0,0,-10),s)
def buscaminas():
    studio('#8bd94a',rim='#fff6c8'); s=1.12; O=[]; N={(0,0):'1',(1,0):'2',(2,0):None,(0,1):None}
    for i in range(3):
        for j in range(3):
            if (i,j)==(1,1): O.append(box(0,0,-.22,s*.96,s*.96,.1,mat('#d9c9a0',.7,coat=0),.03)); continue
            low=(i,j) in((0,0),(1,0)); O.append(box((i-1)*s,(j-1)*s,-.18 if low else 0,s*.95,s*.95,.18 if low else .5,mat('#f6e7c4' if low else '#29b35c',.35,coat=.4),.07 if low else .14,seg=5))
            if low: O.append(text(N[(i,j)],.8,.06,mat('#2f6bff' if N[(i,j)]=='1' else '#ff2f4a',.3),((i-1)*s,(j-1)*s,-.06),(0,0,0),.015))
    O+= [mina((0,0,.62),.62),bandera_r((s,0,.25),1.0)]; group(O,(0,.2,.85),(28,0,-22),1.02); cam(24,0,15.8,(0,0,1.25))
HEART=['.##.##.','#######','#######','#######','.#####.','..###..','...#...']
def nonograma():
    studio('#ff6f91',rim='#ffffff'); s=.5; O=[]
    for y,r in enumerate(HEART):
        for x,k in enumerate(r):
            on=k=='#'; c='#ffd0da' if on and (x,y) in((1,1),(2,1),(1,2)) else '#ff1f4f'; O.append(box((x-3)*s,0,(6-y)*s,s*.95,s*(.95 if on else .3),s*.95,mat(c if on else '#ffffff',.25,coat=.8),.07 if on else .05,seg=4))
    for i,t in enumerate(['2 2','7','7','7','5','3','1']): O.append(box(-4.35*s,0,(6-i)*s,1.35*s*.0+.62,.16,s*.9,mat('#3a1846',.35),.06)); O.append(text(t,.36,.04,mat('#ffffff',.4),(-4.35*s,-.1,(6-i)*s),(90,0,0),.004))
    group(O,(.25,.2,.45),(-8,0,-20)); cam(10,0,15.5,(0,0,1.95))
def solcara(loc,r,rot=0): return group([sph(0,0,0,r,mat('#ffc21a',.25,coat=.8))]+[lathe([(.2*r,0),(.12*r,.3*r),(0,.42*r)],mat('#ff8a1f',.3,coat=.6),(1.12*r*math.cos(R(a)),0,1.12*r*math.sin(R(a))),(0,90-a,0)) for a in range(0,360,36)]+ojos(0,.12*r,-.9*r,.11*r*1.3,.62*r)+[tube([(-.25*r,-.94*r,-.2*r),(0,-.98*r,-.34*r),(.25*r,-.94*r,-.2*r)],.04*r,mat(NEG,.4))],loc,(0,0,rot))
def lunacara(loc,r,rot=0):
    P=[(r*math.cos(R(a)),r*math.sin(R(a))) for a in range(50,311,13)]; Q=[(.42*r+.78*r*math.cos(R(a)),.78*r*math.sin(R(a))) for a in range(275,84,-13)]
    return group([shape(P+Q,.62*r,mat('#dfe6ff',.3,coat=.6),(0,0,0),(90,0,0),.2*r,False)],loc,(0,rot,8))
def binario():
    studio('#ff7a45',rim='#ffe6a0'); s=1.5
    for i,(x,z,k) in enumerate([(-.78,.78,'s'),(.78,.78,'l'),(-.78,2.34,'l'),(.78,2.34,'s')]):
        box(x,.6,z,s,s*.6,s,mat('#ffffff' if k=='s' else '#3b3bd6',.3,coat=.6),.24,seg=7); (solcara if k=='s' else lunacara)((x+(0 if k=='s' else .02),-.12 if k=='s' else -.02,z),.42 if k=='s' else .56,0 if k=='s' else -24)
    cam(12,-16,14.8,(0,.2,1.6))
def corona(loc,s=1,rot=0,c='#ffb81f',j='#ff2f5a'):
    n=5; O=[]; g=mat(c,.2,1,coat=.4); v=[];F=[]; N=120
    for i in range(N):
        a=2*pi*i/N; h=.62+.62*abs(1-2*((i*n/N)%1)); 
        for r,z in ((.8,0),(.8+.2*h,h),(.72+.2*h,h),(.7,0)): v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(N):
        j2=(i+1)%N
        for k in range(4): F.append((i*4+k,j2*4+k,j2*4+(k+1)%4,i*4+(k+1)%4))
    o=link(mesh(v,F),g,bev=.02,seg=2); o.data.set_sharp_from_angle(angle=R(40)); O.append(o); O.append(tor(0,0,.06,.78,.1,g)); 
    for i in range(n): a=2*pi*i/n; O.append(sph(1.05*math.cos(a),1.05*math.sin(a),1.32,.14,mat('#ffffff',.1,coat=1)))
    for i in range(n): a=2*pi*(i+.5)/n; O.append(sph(.86*math.cos(a),.86*math.sin(a),.34,.13,mat(j if i%2 else '#2f9bff',.05,coat=1),(1,1,1)))
    return group(O,loc,(0,0,rot),s)
def reinas():
    studio('#c21f8e',rim='#ffd27a'); s=1.3; C=[['#ff8ac0','#ff8ac0','#ffd24a'],['#8ad8ff','#ffd24a','#ffd24a'],['#8ad8ff','#8ad8ff','#a78bff']]; O=[box((i-1)*s,(j-1)*s,0,s*.96,s*.96,.42,mat(C[j][i],.3,coat=.5),.12,seg=5) for i in range(3) for j in range(3)]
    O+= [corona((0,0,.28),.82,14),corona((-s,s,.24),.42,40),corona((s,-s,.24),.42,0)]; group(O,(0,.4,.9),(24,0,-20)); cam(24,0,15.5,(0,0,1.45))
def isla(x,y,n,r=.72):
    m=mat('#ffe2a0',.7,coat=0); return group([cyl(0,0,.18,r,.4,m,.14),cyl(0,0,.42,r*.8,.2,mat('#3fcf6a',.5,coat=0),.08),text(str(n),r*1.05,.1,mat('#ffffff',.3),(0,-.02,.56),(0,0,0),.02)],(x,y,0))
def puentes():
    studio('#17a9e8',rim='#ffffff'); I=[(-1.5,-1.3,3),(1.4,-1.3,2),(-1.5,1.4,4),(1.4,1.4,1)]
    for x,y,n in I: isla(x,y,n,.86)
    def pu(x0,y0,x1,y1,o):
        L=math.hypot(x1-x0,y1-y0)-1.5; h=x1!=x0; cx,cy=(x0+x1)/2,(y0+y1)/2; k=max(3,int(L/.24))
        for i in range(k):
            t=(i+.5)/k-.5; z=.34+.24*math.cos(t*pi); box(cx+(t*L if h else o),cy+(o if h else t*L),z,L/k*.86 if h else .46,.46 if h else L/k*.86,.12,WD('#c97f3a'),.03,(0,(math.degrees(math.atan(.24*pi*math.sin(t*pi)/L)) if h else 0),0) if h else (-math.degrees(math.atan(.24*pi*math.sin(t*pi)/L)),0,0))
    pu(-1.5,-1.3,1.4,-1.3,0); pu(-1.5,-1.3,-1.5,1.4,-.3); pu(-1.5,-1.3,-1.5,1.4,.3); pu(-1.5,1.4,1.4,1.4,0)
    group([shape([(-.55,0),(.6,0),(.45,-.28),(-.42,-.28)],.42,mat('#ff3d4a',.3,coat=.6),(0,0,.3),(90,0,0),.05),cyl(0,0,.75,.03,1.0,mat('#ffffff',.3),.01),shape([(.04,0),(.52,0),(.04,.72)],.05,mat('#ffffff',.5),(0,0,.45),(90,0,0),.01),shape([(-.04,0),(-.38,0),(-.04,.55)],.05,mat('#ffd02e',.5),(0,0,.45),(90,0,0),.01)],(.15,.15,0),(0,0,-20),.95); cam(38,-8,16,(0,0,.45))
def codigo():
    studio('#00a88f',rim='#ffe6a0'); O=[box(0,0,-.1,4.0,4.2,.42,mat('#5a2f1c',.35,coat=.6),.18,seg=6)]; C=['#ff3d5e','#ffc21a','#2f8bff','#1fd08a','#ffffff','#a24bff']; M=[[0,1,2,3],[1,1,4,2],[5,0,1,2]]
    for r in range(4):
        for c in range(4):
            x,y=-1.45+c*.78,1.45-r*.98
            if r<3: O.append(sph(x,y,.3,.33,mat(C[M[r][c]],.12,coat=1)))
            else: O.append(cyl(x,y,.115,.17,.02,mat('#2a130a',.8,coat=0),.004))
        for k in range(4): 
            q=[[1,1,0,None],[1,0,0,None],[1,1,1,0],[None]*4][r][k]; O.append(sph(1.42+(k%2)*.3,1.6-(k//2)*.3-r*.98,.14,.11,mat('#17131f' if q==1 else '#ffffff' if q==0 else '#3a1a0c',.2,coat=.6)))
    group(O,(0,.2,1.5),(48,0,-14),.95); cam(22,0,15.5,(0,0,1.7))
