from pz import *
W=lambda c='#ffffff',**k: mat(c,.3,**k)
GOLD=lambda: mat('#ffb81f',.18,1,coat=.3)
NEG='#17131f'
def letra(ch,loc,s,c,ink='#ffffff',rot=(0,0,0),top=False,bev=.16):
    O=[box(0,0,0,s,s,s,mat(c,.28,coat=.6),bev*s,seg=6),text(ch,s*.78,.05*s,mat(ink,.35),(0,-s/2-.005,0),(90,0,0),.008)]
    if top: O.append(text(ch,s*.78,.05*s,mat(ink,.35),(0,0,s/2+.005),(0,0,0),.008))
    return group(O,loc,rot)
def ficha_l(ch,loc,w,h,d,c,ink='#ffffff',rot=(0,0,0),size=.75):
    return group([box(0,0,0,w,d,h,mat(c,.28,coat=.6),.12*w,seg=6),text(ch,h*size,.05,mat(ink,.35),(0,-d/2-.01,0),(90,0,0),.008)],loc,rot)
def nube(loc,s=1,c='#ffffff'):
    m=mat(c,.75,coat=0); return group([sph(0,0,0,.55,m),sph(.6,0,-.08,.42,m),sph(-.6,.05,-.1,.4,m),sph(.28,-.1,.28,.38,m),sph(-.25,.05,.25,.36,m),box(0,0,-.32,1.5,.6,.36,m,.18)],loc,(0,0,0),s)
def ojos(x,z,y,r=.13,sep=.3,c=NEG,brillo=True):
    O=[]
    for s in(-1,1):
        O.append(sph(x+s*sep/2,y,z,r,mat('#ffffff',.2,coat=1),(1,.6,1))); O.append(sph(x+s*sep/2,y-r*.45,z,r*.58,mat(c,.1,coat=1),(1,.6,1)))
        if brillo: O.append(sph(x+s*sep/2+r*.2,y-r*.85,z+r*.22,r*.17,mat('#ffffff',.2,em=1)))
    return O
def arbol(x,y,s=1,c='#1fae4d'):
    return group([cyl(0,0,.35,.13,.7,mat('#8a5528',.6)),sph(0,0,1.15,.62,mat(c,.5,coat=0)),sph(.25,-.2,1.5,.38,mat(c,.5,coat=0)),sph(-.3,.1,1.45,.36,mat(c,.5,coat=0))],(x,y,0),(0,0,0),s)
def suave(p,n=6):
    O=[]; P=[p[0]]+p+[p[-1]]
    for i in range(1,len(P)-2):
        a,b,c_,d=P[i-1:i+3]
        for j in range(n):
            t=j/n; O.append(tuple(max(0,v) if k==0 else v for k,v in enumerate(.5*((2*b[k])+(-a[k]+c_[k])*t+(2*a[k]-5*b[k]+4*c_[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c_[k]+d[k])*t**3) for k in (0,1))))
    return O+[p[-1]]
def manzana(loc,s=1,c='#ff2e3c'):
    p=[(0,-.72),(.22,-.8),(.5,-.72),(.78,-.38),(.9,.05),(.84,.45),(.6,.7),(.3,.72),(.1,.58),(0,.5)]
    return group([lathe(suave(p),mat(c,.15,coat=1)),tube([(0,0,.5),(.04,0,.8),(.14,0,1.0)],.05,mat('#6b3e1c',.6)),shape([(0,0),(.25,.2),(.6,.22),(.4,-.02)],.05,mat('#35c24a',.4),(.1,0,.85),(80,-10,0),.02,True)],loc,(0,8,0),s)
def dado(loc,s,c='#fffaf0',ink='#17131f',rot=(0,0,0),caras=(5,3,1)):
    D={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(1,1),(-1,1),(1,-1),(-1,0),(1,0)]}
    O=[box(0,0,0,s,s,s,mat(c,.2,coat=1),.2*s,seg=8)]; k=mat(ink,.35); h=s/2; q=.27*s; r=.1*s
    f,t,l=caras
    for a,b in D[f]: O.append(sph(a*q,-h,b*q,r,k,(1,.28,1)))
    for a,b in D[t]: O.append(sph(a*q,b*q,h,r,k,(1,1,.28)))
    for a,b in D[l]: O.append(sph(h,a*q,b*q,r,k,(.28,1,1))); O.append(sph(-h,a*q,b*q,r,k,(.28,1,1)))
    return group(O,loc,rot)
C1=['#ff3d5e','#ffb800','#1fc77c','#2f9bff','#a24bff','#ff7a1f']

def serpiente():
    studio('#ffcf2e',rim='#ffffff'); g='#19b35a'; P=[]
    for i in range(46):
        t=i/45; a=t*2*pi*1.55+1.2; r=1.75-t*.95; P.append((r*math.cos(a),r*math.sin(a)*.95,.36+max(0,t-.72)*4.6))
    n=len(P); ex=P[-1]
    for i in range(n*3):
        f=i/3; k=min(int(f),n-2); u=f-k; p=[P[k][j]*(1-u)+P[k+1][j]*u for j in range(3)]; s=min(1,.35+i/40); sph(*p,.4*s,mat(g if (i//7)%2 else '#36d877',.22,coat=1),n=32)
    h=(ex[0]+.05,ex[1]-.35,ex[2]+.25); sph(*h,.58,mat('#36d877',.2,coat=1),(1,1.15,.92)); ojos(h[0],h[2]+.3,h[1]-.36,.2,.52)
    tube([(h[0],h[1]-.6,h[2]-.12),(h[0],h[1]-.95,h[2]-.18)],.045,mat('#ff2e5a',.3)); tube([(h[0],h[1]-.95,h[2]-.18),(h[0]-.14,h[1]-1.12,h[2]-.2)],.04,mat('#ff2e5a',.3)); tube([(h[0],h[1]-.95,h[2]-.18),(h[0]+.14,h[1]-1.12,h[2]-.2)],.04,mat('#ff2e5a',.3))
    manzana((1.55,-1.7,.62),.75); cam(30,0,16.5,(0,0,.95))
def bloq(cs,c,o,s=.92,rot=(0,0,0)):
    return group([box(x*s,0,z*s,s*.97,s*.97,s*.97,mat(c,.2,coat=1),.13,seg=5) for x,z in cs],o,rot)
def piezas():
    studio('#3a2be0',rim='#9fc4ff'); s=.9
    bloq([(0,0),(1,0),(2,0),(1,1)],'#ff3d8b',(-1.8,0,.45)); bloq([(0,0),(0,1),(1,0)],'#ffb800',(.98,0,.45)); bloq([(0,0),(0,1),(0,2),(-1,2)][:4],'#1fd08a',(-1.8,0,1.36),s*1.0)
    bloq([(0,0),(1,0),(1,1),(2,1)],'#38b6ff',(-.4,-.15,3.25),.86,(0,-16,8)); cam(16,-20,17.5,(0,0,1.95))
def ladrillos():
    studio('#ff5349',rim='#ffd7a0'); C=['#ffd02e','#ffffff','#38b6ff','#8c4bff']
    for r in range(4):
        for i in range(5):
            if (r,i) in((0,2),(0,3),(1,2)): continue
            x=-2.2+i*1.1+(.0 if r%2 else 0); box(x,.6,2.1+r*.56,1.03,.6,.49,mat(C[r],.22,coat=1),.09,seg=5)
    box(.28,.3,1.55,.9,.5,.42,mat('#ffd02e',.22,coat=1),.09,(12,38,20)); sph(.1,-.4,1.05,.3,mat('#ffffff',.12,coat=1)); cyl(-.1,-.9,.25,.24,1.75,mat('#17131f',.25,coat=1),.23,(0,90,0)); cyl(-.98,-.9,.25,.25,.36,mat('#ffd02e',.25,coat=1),.05,(0,90,0)); cyl(.78,-.9,.25,.25,.36,mat('#ffd02e',.25,coat=1),.05,(0,90,0))
    cam(14,12,17,(0,0,2.0))
def avion(loc,rot,s=1,c='#ffffff'):
    v=[(0,-1.7,0),(-1.15,1.1,.28),(0,1.1,0),(1.15,1.1,.28),(0,1.1,-.62),(-.12,1.1,.05),(.12,1.1,.05)]
    a=mesh([v[0],v[1],v[5]],[(0,1,2)]); b=mesh([v[0],v[6],v[3]],[(0,1,2)]); k=mesh([v[0],v[5],v[4],v[6]],[(0,1,2),(0,2,3)])
    O=[]
    for me,cc in((a,c),(b,c),(k,'#cfe3f7')):
        o=link(me,mat(cc,.55,coat=0),smooth=False); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.035; O.append(o)
    return group(O,loc,rot,s)
def edif(x,y,w,h,c,v='#ffffff'):
    O=[box(0,0,h/2,w,w,h,mat(c,.4),.05)]
    n=max(2,int(w/.32)); 
    for i in range(n):
        for j in range(int(h/.42)): O.append(box(-w/2+(i+.5)*w/n,-w/2-.005,.3+j*.42,w/n*.5,.03,.2,mat(v,.2,em=.35),.01))
    return group(O,(x,y,0))
def planeo():
    studio('#6cc4ff',rim='#ffffff'); edif(-1.9,1.6,1.1,2.0,'#ff7a5c','#ffe7a8'); edif(1.95,1.5,1.2,2.9,'#5a6bff','#dfe6ff'); edif(.7,2.6,1.0,1.4,'#ffc23d','#fff6d8'); nube((-1.5,.3,.45),.95); nube((1.5,-.6,.42),1.05); nube((-1.35,1.5,3.9),.6)
    avion((.1,-.3,2.45),(-22,14,38),1.25); tube([(-1.9,1.2,1.35),(-1.3,.9,1.35),(-.9,.6,1.75),(-.75,.5,2.1)],.035,mat('#ffffff',.5,em=.4)); cam(14,0,17,(0,0,1.9))
def torre():
    studio('#ff8f63',rim='#ffe2a8'); C=['#22b8a8','#ffcf3d','#ff4f6d','#3d7bff','#ffffff']; x=0
    for i in range(6):
        dx=[0,.06,-.05,.1,.02,-.04][i]; w=2.1-i*.06; c=C[i%5]; O=[box(0,0,0,w,w,.56,mat(c,.3,coat=.6),.09,seg=5)]
        for j in range(4): O.append(box(-w/2+(j+.5)*w/4,-w/2-.01,0,.3,.05,.28,mat('#1b2433' if c!='#1b2433' else '#fff',.08,coat=1),.03)); O.append(box(w/2+.01,-w/2+(j+.5)*w/4,0,.05,.3,.28,mat('#1b2433',.08,coat=1),.03))
        group(O,(dx,.4,.29+i*.58),(0,0,28))
    O=[box(0,0,0,1.75,1.75,.56,mat('#ffcf3d',.3,coat=.6),.09,seg=5)]+[box(-.65+j*.43,-.88,0,.3,.05,.28,mat('#1b2433',.08,coat=1),.03) for j in range(4)]+[box(.88,-.65+j*.43,0,.05,.3,.28,mat('#1b2433',.08,coat=1),.03) for j in range(4)]
    group(O,(.75,.1,4.35),(0,-9,28)); tube([(.75,.1,4.6),(.75,.1,7)],.03,mat('#17131f',.4),smooth=False); tor(.75,.1,4.78,.12,.035,mat('#17131f',.4),(90,0,0)); nube((-1.7,-.6,.4),.8); nube((1.95,.2,2.2),.65); cam(16,0,18.5,(0,0,2.45))
def saltarin():
    studio('#ff86bd',rim='#ffffff'); o='#ff8a1f'; nube((0,0,.6),1.5); nube((-1.75,1.4,2.7),.7); nube((1.8,.9,3.5),.62)
    m=mat(o,.28,coat=.8); sph(0,-.1,2.5,.88,m,(1,.92,1.06))
    for s in(-1,1): lathe([(.3,0),(.2,.35),(0,.72)],m,(s*.5,-.05,3.1),(0,s*20,0)); lathe([(.17,0),(.1,.25),(0,.45)],mat('#ffd9b0',.4),(s*.51,-.17,3.12),(8,s*20,0)); sph(s*.42,-.3,1.52,.24,m,(1,1.2,.8)); sph(s*.98,-.25,2.55+s*.25,.2,m,(1.3,1,1))
    ojos(0,2.75,-.88,.24,.56); sph(0,-.93,2.45,.09,mat('#ff4f7a',.3)); tube([(-.18,-.93,2.27),(0,-.98,2.2),(.18,-.93,2.27)],.03,mat(NEG,.4)); sph(0,-.55,2.0,.5,mat('#ffd9b0',.4),(1,.7,.8))
    for x,z in((-1.5,1.6),(1.45,2.2),(-1.2,3.7)): group([shape([(math.cos(R(90+i*36))*(.3 if i%2==0 else .14),math.sin(R(90+i*36))*(.3 if i%2==0 else .14)) for i in range(10)],.12,GOLD(),bev=.03)],(x,-.4,z),(80,0,20))
    cam(10,0,16.5,(0,0,2.2))
def gallina(loc,rot=0,s=1):
    w=mat('#ffffff',.5,coat=0); r=mat('#ff2f3f',.35); a=mat('#ff9a1f',.35); O=[sph(0,0,.85,.68,w,(1,1.15,.95)),sph(0,-.45,1.55,.42,w),sph(0,.72,1.15,.34,w,(.7,1,1.1)),sph(.62,0,.88,.36,w,(.4,1.1,.8)),sph(-.62,0,.88,.36,w,(.4,1.1,.8))]
    for y,z,q in((-.55,2.0,.14),(-.38,2.05,.16),(-.2,1.98,.13)): O.append(sph(0,y,z,q,r,(.6,1,1.2)))
    O+= [lathe([(.15,0),(0,.32)],a,(0,-.8,1.5),(90,0,0)),sph(0,-.82,1.3,.09,r,(.7,.6,1.4))]
    for x in(-1,1): O+= [sph(x*.2,-.8,1.66,.07,mat(NEG,.1,coat=1)),cyl(x*.24,0,.15,.05,.4,a,.01),box(x*.24,-.12,.03,.24,.34,.06,a,.02)]
    return group(O,loc,(0,0,rot),s)
def cruce():
    studio('#79d94f',rim='#fff3c4'); box(0,1.0,.0,14,1.9,.12,mat('#4a4f63',.6,coat=0),.02)
    for i in range(-4,5): box(i*1.3,1.0,.075,.6,.1,.02,mat('#ffffff',.5),.005)
    coche('#ff3426',(1.35,1.35,.06),184,1.05); coche('#ffc61a',(-2.1,.72,.06),4,1.0); gallina((-.15,-1.15,0),24,1.25); arbol(2.05,-1.2,.85); arbol(-2.1,2.9,1.0); arbol(.4,3.0,1.1); arbol(2.4,2.8,.9); cam(28,-6,17,(0,0,1.0))
def voxel(rows,c,loc,s,rot=(0,0,0),em=0,ry=0):
    H=len(rows); L=len(rows[0]); m=mat(c,.25,coat=.8,em=em); return group([box((x-(L-1)/2)*s,0,(H-1-y)*s,s*.97,s*.97,s*.97,m,s*.14,seg=3) for y,r in enumerate(rows) for x,k in enumerate(r) if k=='#'],loc,rot)
INV=['.##.....##.','..#.....#..','.#########.','##.##.##.##','###########','.#########.','..#.#.#.#..','.##.#.#.##.']
def invasores():
    studio('#1d1450',rim='#7ff0ff',key=800); voxel(INV,'#2bff9d',(0,.4,2.05),.34,(0,0,-16),.25); voxel(INV,'#ff4fa0',(-1.75,2.2,4.15),.15,(0,0,10),.3); voxel(INV,'#ffce3a',(1.7,2.2,4.3),.15,(0,0,-20),.3)
    m=mat('#ffffff',.2,coat=1); b=mat('#38b6ff',.2,coat=1); group([lathe([(.0,1.1),(.14,.8),(.26,.3),(.3,-.3),(.22,-.5),(0,-.5)],m),box(.5,0,-.2,.6,.12,.5,b,.05,(0,30,0)),box(-.5,0,-.2,.6,.12,.5,b,.05,(0,-30,0)),sph(0,-.2,.3,.14,mat('#1b2433',.05,coat=1)),lathe([(.14,0),(0,-.55)],mat('#ff8a1f',.4,em=3),(0,0,-.5))],(.2,-1.1,.95),(-18,0,0),.85)
    cyl(.2,-.7,2.05,.05,.35,mat('#7ff0ff',.3,em=5),.04); 
    for i in range(26): random.seed(i); sph(random.uniform(-3,3),random.uniform(2.5,5),random.uniform(.4,6),random.uniform(.015,.045),mat('#ffffff',.5,em=4),n=12)
    cam(9,0,17,(0,0,2.45))
def comepuntos():
    studio('#16239a',rim='#8fd0ff',key=950); m=mat('#ff8412',.24,coat=1); me_=[]
    N=40; v=[];f=[]; a0,a1=R(32),R(328); r=1.3
    for i in range(N+1):
        a=a0+(a1-a0)*i/N
        for j in range(25): t=pi*j/24; v.append((r*math.sin(t)*math.cos(a),r*math.cos(t),r*math.sin(t)*math.sin(a)))
    for i in range(N):
        for j in range(24): f.append((i*25+j,i*25+j+1,(i+1)*25+j+1,(i+1)*25+j))
    for s in (0,N): f.append(tuple(s*25+j for j in range(25)))
    o=link(mesh(v,f),m); o.data.set_sharp_from_angle(angle=R(40)); group([o,sph(.12,-1.0,.74,.3,mat('#ffffff',.1,coat=1),(1,.5,1)),sph(.2,-1.12,.74,.17,mat(NEG,.1,coat=1),(1,.5,1)),sph(.26,-1.2,.81,.05,mat('#ffffff',.1,em=1),(1,.5,1)),cyl(-.05,0,1.36,.07,.24,mat('#7a4a1f',.5),.02),shape([(0,0),(.3,.3),(.85,.34),(.6,-.02)],.08,mat('#2fc24f',.3,coat=.6),(-.03,0,1.36),(80,-8,-10),.03,True),shape([(0,0),(-.2,.24),(-.6,.24),(-.42,-.04)],.08,mat('#25a842',.3,coat=.6),(-.05,0,1.36),(80,8,10),.03,True)],(-.95,-.3,1.35),(0,0,12))
    for i in range(3): sph(.75+i*.8,-.7+i*.0,1.2,.17 if i<2 else .3,mat('#fff2c9',.3,em=.5))
    def fant(c,loc,s):
        p=[(.62,0),(.66,.3),(.66,.7)]+[(.66*math.cos(R(a)),.7+.7*math.sin(R(a))) for a in range(10,91,10)]; g=mat(c,.25,coat=.8); O=[lathe(p,g)]+[sph(.47*math.cos(R(a)),.47*math.sin(R(a)),.02,.19,g,(1,1,1.0)) for a in range(0,360,45)]+[cyl(0,0,.06,.5,.1,g,.02)]+[sph(q*.68,-.12,.62,.17,g,(1,1,1.3),(0,q*30,0)) for q in(-1,1)]
        return group(O+ojos(0,.85,-.6,.19,.46,'#16239a',False),loc,(0,0,8),s)
    fant('#ff3b4a',(1.45,1.5,.25),1.0); fant('#ff8fd0',(-1.75,2.6,.25),.9); fant('#2fd6e8',(0,3.2,.25),.9)
    n=mat('#4a7bff',.3,em=2.2); tube([(-2.6,.7,.12),(-.4,.7,.12),(-.1,.9,.12),(-.1,1.6,.12)],.07,n); tube([(2.7,-1.5,.12),(.6,-1.5,.12),(-2.7,-1.5,.12)],.07,n,smooth=False); cam(20,0,17,(0,0,1.4))
def fruta_media(c,p,loc,r,rot,borde=None,sem=None,ns=10):
    m=mat(c,.3,coat=.6); O=[lathe([(0,-r)]+[(r*math.sin(R(a)),-r*math.cos(R(a))) for a in range(8,91,8)]+[(r,0),(r*.985,.02),(0,.02)],m,sharp=40)]
    if borde: O.append(cyl(0,0,.03,r*.94,.03,mat(borde,.4),.005))
    O.append(cyl(0,0,.05,r*(.86 if borde else .9),.05,mat(p,.35,coat=.4),.01)); 
    if sem:
        for i in range(ns): a=2*pi*i/ns; O.append(sph(r*.52*math.cos(a),r*.52*math.sin(a),.08,r*.055,mat(sem,.2),(1,1.0,.6),n=12))
    return group(O,loc,rot)
def corte():
    studio('#13b39d',rim='#fff3c4'); fruta_media('#1a9a3f','#ff3550',(-.75,-.2,1.75),1.35,(66,18,-14),'#e9ffd8',NEG,9)
    O=[lathe([(0,-.85)]+[(.85*math.sin(R(a)),-.85*math.cos(R(a))) for a in range(8,91,8)]+[(0,.02)],mat('#ff8a00',.35),sharp=40),cyl(0,0,.03,.78,.04,mat('#ffe2b0',.4),.005)]
    for i in range(9): a=40*i; O.append(shape([(.08,0),(.62,-.2),(.68,0),(.62,.2)],.06,mat('#ff9d1f',.2,coat=1),(0,0,.06),(0,0,a),.03,True))
    group(O,(1.35,-.6,1.0),(58,-20,12)); fruta_media('#8a6a3a','#8fdc3f',(1.3,.4,3.05),.68,(70,10,20),None,NEG,14); manzana((-1.7,.6,3.4),.55); sph(-1.65,-1.2,.42,.42,mat('#ffd21f',.3,coat=.6),(1.25,1,1),(0,20,30))
    b=mat('#e8eef7',.12,1); group([shape([(-2.6,0),(1.6,-.13),(2.3,.1),(1.6,.16),(-2.6,.13)],.05,b,bev=.02)],(.15,-1.25,2.25),(90,-32,4)); cam(12,0,17,(0,0,1.95))
def pinball():
    studio('#d9195a',rim='#ffc27a'); bd=group([box(0,0,-.15,4.6,6.4,.3,mat('#241a63',.3,coat=.6),.12)],(0,.6,.35),(14,0,0)); 
    def bump(x,y,c): return group([cyl(0,0,.16,.62,.32,mat('#ffffff',.25,coat=1),.08),cyl(0,0,.4,.42,.22,mat(c,.2,coat=1),.06),cyl(0,0,.6,.6,.18,mat(c,.2,coat=1),.08),cyl(0,0,.71,.34,.06,mat('#fff6d8',.3,em=1.0),.02)],(x,y,0))
    for q in (bump(-1.0,1.9,'#ff3d5e'),bump(1.05,1.7,'#ffb800'),bump(.05,.35,'#1fc9c0')): q.parent=bd
    def flip(s): return group([shape([(-.12,.26),(-.26,0),(-.12,-.26),(1.35,-.12),(1.45,0),(1.35,.12)],.36,mat('#ffffff',.2,coat=1),(0,0,.2),(0,0,0),.05,True),cyl(0,0,.24,.2,.44,mat('#ff3d5e',.2,coat=1),.04)],(s*1.6,-1.7,0),(0,0,-24 if s<0 else 204))
    for q in (flip(-1),flip(1)): q.parent=bd
    b=sph(.35,-.9,.36,.36,mat('#f2f4fa',.03,1)); b.parent=bd
    for s in(-1,1): t=tube([(s*2.1,2.9,.15),(s*2.1,-.4,.15),(s*1.75,-1.2,.15)],.09,mat('#ffc61a',.2,coat=1)); t.parent=bd
    cam(38,-10,15.6,(0,0,.75))
def burbujas():
    studio('#4a3df0',rim='#7fd0ff'); C=['#ff3d6e','#ffb800','#1fc77c','#38a6ff','#ff7a2e']; P=[(0,0,.8,.8,0),(1.5,.2,.7,.7,1),(-1.5,.1,.75,.75,2),(.75,.5,2.0,.7,3),(-.75,.5,2.05,.72,4),(0,.8,3.15,.6,1),(-1.75,-1.3,.42,.42,1),(1.5,-1.3,.45,.45,0),(2.15,1.6,.6,.6,2),(.2,-1.5,.32,.32,2),(-1.9,1.7,.55,.55,3)]
    for x,y,z,r,c in P: sph(x,y,z,r,mat(C[c],.08,coat=1))
    cam(14,0,16.5,(0,0,1.6))
def minigolf():
    studio('#33c065',rim='#fff3c4'); g=mat('#52dd7d',.8,coat=0); cyl(0,.6,.12,2.35,.34,g,.16); cyl(.55,.9,.295,.34,.012,mat('#0d3b1e',.9,coat=0),.001); tor(.55,.9,.3,.34,.03,mat('#ffffff',.4)); cyl(.55,.9,1.75,.045,2.95,mat('#ffffff',.3),.01)
    shape([(0,0),(1.25,-.42),(0,-.84)],.07,mat('#ff2f3f',.35),(.58,.9,3.2),(90,0,-14),.02); s=sph(-.75,-.75,.62,.36,mat('#ffffff',.35,coat=.6)); 
    for i in range(70):
        z=1-2*(i+.5)/70; a=i*2.399; q=math.sqrt(1-z*z); sph(-.75+.335*q*math.cos(a),-.75+.335*q*math.sin(a),.62+.335*z,.034,mat('#d3dae6',.5),n=12)
    arbol(-1.75,1.9,.85,'#0f9c4a'); cyl(1.75,-.55,.31,.55,.03,mat('#ffe2a0',.9,coat=0),.01); nube((1.6,2.6,3.3),.6); cam(24,0,16.5,(0,0,1.3))
