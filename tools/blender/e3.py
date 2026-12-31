from pz import *
from e1 import *
from e2 import planeta,WD,estrella,corona,_parche,_dir
def cinco():
    studio('#ffd12e',rim='#ffffff'); T=[('J','#1fb866',-1.25,.62),('U','#ffffff',0,.62),('E','#ff9a1f',1.25,.62),('G','#1fb866',-.62,1.9),('O','#ff4a6e',.66,1.92)]
    for i,(c,k,x,z) in enumerate(T): letra(c,(x,(0 if z<1 else .1),z),1.2,k,'#ffffff' if k!='#ffffff' else NEG,(0,[-3,2,-2,5,-7][i] if z>1 else 0,[8,-6,5,-9,10][i]),True)
    cam(20,0,13.6,(0,0,1.35))
def globo():
    studio('#35b6ff',rim='#fff3c4'); C=['#ff3d4a','#ffffff','#ffc21a','#ffffff']; pr=[(.34,0),(.5,.28),(.95,.95),(1.3,1.6),(1.42,2.2),(1.28,2.85),(.85,3.35),(.35,3.55),(0,3.6)]
    # interpolar perfil
    P=[]; 
    for i in range(len(pr)-1):
        for t in range(6): u=t/6; P.append((pr[i][0]*(1-u)+pr[i+1][0]*u,pr[i][1]*(1-u)+pr[i+1][1]*u))
    P.append(pr[-1]); Q=[P[0]]+[tuple((P[i-1][k]+2*P[i][k]+P[i+1][k])/4 for k in(0,1)) for i in range(1,len(P)-1)]+[P[-1]]; n=96; v=[];F=[]; g=8
    for i in range(n):
        a=2*pi*i/n; b=1+.055*abs(math.sin(a*g/2*1.0)); 
        for r,z in Q: v.append((r*b*math.cos(a),r*b*math.sin(a),z))
    m=len(Q)
    for i in range(n):
        for k in range(m-1): F.append((i*m+k,((i+1)%n)*m+k,((i+1)%n)*m+k+1,i*m+k+1))
    o=link(mesh(v,F),None); 
    for c in C[:3]+['#2f6bff']: o.data.materials.append(mat(c,.35,coat=.5))
    for f in o.data.polygons: s=int((f.index//(m-1))/n*g); f.material_index=[0,1,2,1][s%4]
    ce=[box(0,0,-.95,.62,.62,.5,WD('#b5703a'),.1),box(0,0,-.7,.7,.7,.1,WD('#8a5228'),.04)]
    for x in(-1,1):
        for y in(-1,1): ce.append(tube([(x*.28,y*.28,-.7),(x*.3,y*.3,.05)],.02,mat('#5a3418',.6),smooth=False))
    ce+= [sph(.0,-.06,-.42,.2,mat('#ffd3ae',.5)),lathe([(.21,0),(.15,.14),(0,.18)],mat('#ff3d4a',.4),(0,-.06,-.36))]
    group([o]+ce,(-.1,.2,1.6),(0,6,20)); nube((-1.7,-.6,.55),.95); nube((1.75,-.3,1.2),.85); nube((1.75,1.8,4.4),.6)
    cam(8,0,16.5,(0,0,2.6))
def sopa():
    studio('#ff5a36',rim='#ffe6a0'); cyl(0,.1,.06,2.25,.12,mat('#ffffff',.25,coat=1),.05); lathe([(0,.1),(.8,.12),(1.45,.45),(1.85,1.0),(1.95,1.3),(1.88,1.33),(1.78,1.02),(1.78,1.02)],mat('#2f6bff',.2,coat=1),(0,.1,.05)); lathe([(1.93,1.28),(1.99,1.36),(1.93,1.4),(1.82,1.36),(1.8,1.2)],mat('#ffffff',.2,coat=1),(0,.1,.05)); cyl(0,.1,1.2,1.82,.06,mat('#ffb21f',.1,coat=1),.01)
    for t,x,y,a in (('S',-1.05,-.35,15),('O',-.35,-.75,-12),('P',.4,-.6,8),('A',1.1,-.25,-18),('L',-.8,.5,-25),('E',.0,.15,10),('T',.75,.55,22),('R',-.1,1.0,-8)): text(t,.72,.2,mat('#fff3d6',.45,coat=.3),(x,y+.1,1.34),(14,0,a),.05)
    group([sph(0,0,0,.42,mat('#e6ebf5',.12,1),(1,1.35,.28)),tube([(0,.45,.05),(0,1.3,.5),(0,2.4,1.25)],.07,mat('#e6ebf5',.12,1))],(1.2,.65,1.45),(0,0,-38)); 
    for x,h in((-.55,0),(.25,.25)): tube([(x,.6,2.3+h),(x+.2,.6,2.7+h),(x-.1,.6,3.1+h),(x+.12,.6,3.5+h)],.05,mat('#ffffff',.8,coat=0,al=.55))
    cam(36,0,14.6,(0,.1,1.25))
def hexa(x,z,r,c,t='',ink=NEG,d=.6): 
    P=[(r*math.cos(R(60*i)),r*math.sin(R(60*i))) for i in range(6)]; O=[shape(P,d,mat(c,.25,coat=.8),(0,0,0),(90,0,0),.12)]
    if t: O.append(text(t,r*1.15,.08,mat(ink,.3),(0,-d/2-.02,0),(90,0,0),.015))
    return group(O,(x,0,z))
def abeja(loc,s=1,rot=0):
    y=mat('#ffc21a',.3,coat=.6); k=mat(NEG,.35,coat=.4); w=mat('#eaf6ff',.1,coat=1,al=.6); O=[sph(0,0,0,.5,y,(1.25,1,1))]
    for x in(-.08,.28): O.append(tor(x,0,0,.485*math.sqrt(max(.05,1-(x/.62)**2)),.06,k,(0,90,0)))
    O+= [sph(-.62,0,.1,.32,k),sph(.1,-.22,.62,.3,w,(.7,.35,1.1),(28,14,0)),sph(.1,.22,.62,.3,w,(.7,.35,1.1),(-28,14,0)),lathe([(.08,0),(0,.2)],k,(.6,0,0),(0,90,0))]
    for yy in(-.14,.14): O+= [sph(-.86,yy,.18,.09,mat('#ffffff',.1,coat=1)),sph(-.94,yy,.19,.045,k),tube([(-.7,yy,.36),(-.85,yy*1.3,.6),(-1.0,yy*1.5,.62)],.025,k)]
    return group(O,loc,(0,0,rot),s)
def panal():
    studio('#ff9d00',rim='#fff6d0'); r=.8; H=[(0,0,'A','#ffd84a'),(0,1,'M','#ffffff'),(0,-1,'S','#ffffff'),(1,.5,'I','#ffffff'),(1,-.5,'E','#ffffff'),(-1,.5,'L','#ffffff'),(-1,-.5,'R','#ffffff')]
    group([hexa(x*1.5*r*1.04,z*math.sqrt(3)*r*1.04,r,'#ff5a1f' if t=='A' else c,t,'#ffffff' if t=='A' else '#8a4a00') for x,z,t,c in H],(0,.4,2.15),(-6,0,-14)); abeja((1.15,-1.1,4.15),.72,-28); cam(9,0,15.4,(0,0,2.15))
def rosco():
    studio('#1f8a5b',rim='#ffe6a0'); L='ABCDEFGHIJLMNO'; L='ABCDEFGHIJKL'; r=1.72
    for i,c in enumerate(L):
        a=R(90-i*360/len(L)); k=['#1fd07a','#1fd07a','#ff3d4a','#1fd07a','#ffc21a','#2f6bff'][0 if i in(0,1,3,5) else 2 if i==2 else 4 if i==4 else 5]; group([sph(0,0,0,.42,mat(k,.12,coat=1)),text(c,.5,.1,mat('#ffffff',.3),(0,-.41,.0),(90,0,0),.012)],(r*math.cos(a),.2,2.2+r*math.sin(a)))
    group([text('Z',1.7,.5,mat('#ffffff',.2,coat=1),(0,0,0),(90,0,0),.06)],(0,.2,2.2),(0,0,-16)); cam(6,0,16,(0,0,2.2))
def crucigrama():
    studio('#7a4dff',rim='#ffd0f0'); s=.86; W=[(i,2,c) for i,c in enumerate('JUEGO')]+[(2,3,'R'),(2,1,'T'),(2,0,'O'),(4,3,'S'),(4,1,'R'),(4,0,'O')]; W=[(i,2,c) for i,c in enumerate('MENTE')]+[(2,1,'O'),(2,3,'U'),(0,1,'A'),(0,0,'R'),(4,3,'S'),(4,1,'D')]
    O=[box(2*s,1.5*s,-.2,5*s+.35,4*s+.35,.25,mat('#2a1470',.4,coat=.3),.12)]
    for x,y,c in W: O+= [box(x*s,y*s,.08,s*.94,s*.94,.36,mat('#ffce2e' if y==2 else '#ffffff',.3,coat=.6),.1,seg=5),text(c,s*.78,.05,mat(NEG,.35),(x*s,y*s,.28),(0,0,0),.012)]
    group([group(O,(-2*s,-1.5*s,0))],(0,.3,1.7),(48,0,-12),.95)
    y=mat('#ff4a6e',.3,coat=.6); group([cyl(0,0,1.45,.17,2.3,y,.02,n=6),lathe([(.17,.3),(.05,.03),(0,0)],mat('#ffe0b0',.6),sharp=40),lathe([(.055,.1),(0,0)],mat(NEG,.4)),cyl(0,0,2.68,.18,.2,mat('#d9dce3',.25,1),.01),cyl(0,0,2.88,.17,.26,mat('#ff9ab5',.5,coat=0),.06)],(1.3,-1.2,.7),(-14,24,0),.95); cam(22,0,15,(0,0,1.8))
def bandera(loc,cols,s=1,vert=True,rot=0,extra=None,w=1.5,h=1.0):
    n=36; v=[];F=[]; f=lambda x: .09*math.sin(x*4.4)*(.25+x/w)
    m=12
    for i in range(n+1):
        for j in range(m+1): x=w*i/n; v.append((x,f(x),h*j/m))
    for i in range(n):
        for j in range(m): F.append((i*(m+1)+j,(i+1)*(m+1)+j,(i+1)*(m+1)+j+1,i*(m+1)+j+1))
    o=link(mesh(v,F),None); fr=[c[1] for c in cols]; T=sum(fr); ac=[]; q=0
    for c,k in cols: q+=k/T; ac.append(q); o.data.materials.append(mat(c,.55,coat=.1))
    for p in o.data.polygons:
        c=p.center; t=c.x/w if vert else 1-c.z/h; p.material_index=next(i for i,a in enumerate(ac) if t<=a+1e-6)
    so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.05; o.location=(.03,0,1.35)
    O=[cyl(0,0,1.2,.04,2.4,mat('#ffffff',.3,coat=.6),.02),sph(0,0,2.44,.08,mat('#ffb81f',.2,1)),o]
    if extra=='sol': 
        d=lathe([(0,0),(.27,0),(.27,.03),(0,.03)],mat('#e8112d',.5),(.78,-.13,1.85),(90,0,0)); O.append(d)
    return group(O,loc,(0,0,rot),s)
def banderas():
    studio('#ff4d8d',rim='#ffffff'); planeta(3,(0,.6,1.35),1.35,(14,0,10)); 
    bandera((-1.75,-.5,0),[('#c60b1e',1),('#ffc400',2),('#c60b1e',1)],1.0,False,-8); bandera((.35,-1.4,0),[('#ffffff',1)],.95,True,-4,'sol'); bandera((.35,1.0,2.2),[('#009246',1),('#ffffff',1),('#ce2b37',1)],.85,True,-10); bandera((1.35,.2,.0),[('#0055a4',1),('#ffffff',1),('#ef4135',1)],.8,True,10)
    cam(12,0,16.4,(.1,0,2.0))
# ── cartas ──
def palo(k,s,c,loc,rot,d=.03):
    m=mat(c,.35)
    if k=='c':
        P=[(0,-.95)]; 
        for t in range(0,360,12): a=R(t); P.append((.95*math.sin(a)**3,(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/17*.95))
        return shape([(x*s,y*s) for x,y in P[1:]],d,m,loc,rot,.008)
    if k=='d': return shape([(0,s),(.72*s,0),(0,-s),(-.72*s,0)],d,m,loc,rot,.008)
    if k=='p':
        P=[]
        for t in range(0,360,12): a=R(t); P.append((.92*math.sin(a)**3*s,(-(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/17*.85+.12)*s))
        return group([shape(P[::-1],d,m,bev=.008),shape([(-.36*s,-.95*s),(.36*s,-.95*s),(.07*s,-.1*s),(-.07*s,-.1*s)],d,m,bev=.004)],loc,rot)
    O=[cyl(x*s,y*s,0,.42*s,d,m,.008) for x,y in((0,.45),(-.43,-.15),(.43,-.15))]+[shape([(-.34*s,-.95*s),(.34*s,-.95*s),(.08*s,.1*s),(-.08*s,.1*s)],d,m,bev=.004)]
    return group(O,loc,rot)
def carta(t,k,loc,rot,s=1,c=None,dorso=None):
    """de pie, mirando a -y; 1.5 x 2.15"""
    ink=c or ('#ff2546' if k in 'cd' else '#1a1626'); w,h=1.5,2.15; r=.14; P=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for q in range(7): a=R(a0+15*q); P.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    O=[shape(P,.06,mat('#ffffff',.3,coat=.5),(0,0,0),(90,0,0),.012)]
    if dorso:
        O.append(shape([(x*.88,y*.92) for x,y in P],.02,mat(dorso,.35,coat=.4),(0,-.03,0),(90,0,0),.004))
        for i in range(3):
            for j in range(5): O.append(shape([(0,.13),(.1,0),(0,-.13),(-.1,0)],.02,mat('#ffffff',.4),((i-1)*.38,-.042,(j-2)*.38),(90,0,0),.002))
    else:
        O.append(text(t,.52,.02,mat(ink,.4),(-.5,-.036,.74),(90,0,0),.002)); O.append(palo(k,.15,ink,(-.5,-.036,.36),(90,0,0),.02)); O.append(palo(k,.43,ink,(.12,-.036,-.12),(90,0,0),.03))
        O.append(text(t,.52,.02,mat(ink,.4),(.5,-.036,-.74),(90,180,0),.002)) 
    return group(O,loc,rot,s)
def solitario():
    studio('#0fa968',rim='#fff3c4'); 
    for i,(t,k,a,x,z) in enumerate([('J','t',-26,-1.05,1.95),('Q','c',-9,-.38,2.3),('K','p',8,.32,2.3),('A','c',25,1.02,1.95)]): carta(t,k,(x,.4-i*.09,z),(-6,a,0),1.35)
    for i in range(3): box(-.1+i*.03,-1.35,.05+i*.07,1.9,1.3,.06,mat('#ffffff',.35),.02,(0,0,8+i*3))
    group([carta('', 'p',(0,0,0),(-90,0,90),.92,None,'#ff3d5e')],(-.04,-1.35,.27),(0,0,14)); cam(14,0,14.6,(0,0,1.85))
def cartablanca():
    studio('#1d7fe8',rim='#ffffff'); D=[('K','c'),('Q','t'),('J','d'),('10','p'),('9','c')]
    for i,(t,k) in enumerate(D): carta(t,k,(-1.0+i*.42,.6-i*.28,3.05-i*.52),(-14,0,-10),1.22)
    for i,k in enumerate('ptcd'): palo(k,.36,'#ffffff',(-1.2+i*.8,1.2,4.42),(84,0,(i-1.5)*-10),.2)
    cam(12,0,15.4,(0,0,2.0))
def spider():
    studio('#8b2fd6',rim='#ff9ae0'); carta('8','p',(-1.05,.8,1.75),(-6,-13,0),1.3); carta('K','c',(1.05,.8,1.75),(-6,12,0),1.3); m=mat('#231a38',.25,coat=1); O=[sph(0,.35,.35,.75,m,(1,1.1,.9)),sph(0,-.5,.2,.46,m)]+ojos(0,.32,-.86,.17,.4)+[sph(-.36,-.78,.5,.09,mat('#ffffff',.1,coat=1)),sph(.36,-.78,.5,.09,mat('#ffffff',.1,coat=1)),shape([(0,.3),(.2,0),(0,-.3),(-.2,0)],.06,mat('#ff3d6e',.2,coat=1),(0,-.02,.98),(-35,0,0),.02)]
    for s in(-1,1):
        for j,(a,l) in enumerate(((-52,1.05),(-14,1.2),(22,1.2),(56,1.05))):
            c,sn=math.cos(R(a)),math.sin(R(a)); O.append(tube([(s*.3*c,-.3+.3*sn,.25),(s*.85*l*c,-.3+.85*l*sn,.95),(s*1.5*l*c,-.3+1.5*l*sn,-.38)],.075,m))
    group(O,(0,-1.0,.62),(0,0,10),.95); cam(18,0,15,(0,0,1.65))
def moneda(loc,r,rot=(90,0,0),d=.2):
    g=mat('#ffb81f',.22,1,coat=.3); return group([cyl(0,0,0,r,d,g,.05),tor(0,0,d/2,r*.82,.035,g),tor(0,0,d/2,r*.3,.045*r/.27*.6 if r<.5 else .06,g),*[sph(r*.56*math.cos(2*pi*i/8),r*.56*math.sin(2*pi*i/8),d/2,r*.13,g,(1,1,.6)) for i in range(8)],sph(0,0,d/2,r*.2,mat('#ff2f4a',.12,coat=1),(1,1,.6))],loc,rot)
def espada(loc,rot,s=1):
    a=mat('#dfe8f5',.15,1); az=mat('#2f6bff',.25,coat=.8); g=mat('#ffb81f',.2,1); return group([shape([(-.14,0),(.14,0),(.12,1.9),(0,2.25),(-.12,1.9)],.1,a,(0,0,0),(90,0,0),.04),tube([(-.5,0,.06),(-.25,0,-.04),(0,0,0),(.25,0,-.04),(.5,0,.06)],.075,g),cyl(0,0,-.32,.085,.55,az,.02),sph(0,0,-.68,.14,g)],loc,rot,s)
def copa(loc,s=1,rot=(0,0,0)):
    g=mat('#ffb81f',.2,1,coat=.3); r=mat('#ff2f4a',.2,coat=1); return group([lathe([(0,0),(.5,0),(.52,.07),(.3,.16),(.1,.3),(.09,.62),(.16,.72),(.46,.92),(.62,1.3),(.64,1.7),(.6,1.7),(.56,1.3),(.4,1.0),(0,.95)],g),lathe([(.13,.68),(.47,.93),(.6,1.2),(.65,1.24),(.665,1.36),(.62,1.4)],r)],loc,rot,s)
def basto(loc,rot,s=1):
    m=mat('#4fae3a',.45); b=mat('#8a5528',.5); O=[lathe([(0,0),(.16,.03),(.2,.3),(.3,1.4),(.36,1.9),(.26,2.15),(0,2.22)],m)]
    for a,z in((0,.7),(140,1.15),(250,1.6),(60,1.75),(200,.5)): O.append(sph(.26*math.cos(R(a)),.26*math.sin(R(a)),z,.13,mat('#3a8f2a',.45)))
    O.append(cyl(0,0,.28,.23,.2,mat('#ff3d4a',.4),.04)); return group(O,loc,rot,s)
def brisca():
    studio('#ff7a1f',rim='#fff3c4'); box(0,.95,2.05,2.6,.1,3.75,mat('#fffaf0',.35,coat=.5),.045,(-6,0,-6)); 
    for s in (-1,1): pass
    moneda((.05,.5,2.15),.92,(84,0,-6)); text('1',.62,.04,mat('#1f3fd6',.4),(-.92,.83,3.5),(84,0,-6),.004); text('1',.62,.04,mat('#1f3fd6',.4),(.92,.82,.62),(96,180,-6),.004)
    copa((-1.45,-.85,0),.98,(0,0,0)); espada((1.38,-.8,.95),(0,16,0),.98); basto((.35,-1.35,.28),(-68,0,62),.7); cam(14,0,14.8,(0,0,1.8))
def carta_es(n,loc,rot,s=1):
    O=[box(0,0,0,1.5,.06,2.3,mat('#fffaf0',.35,coat=.5),.028),text(str(n),.4,.02,mat('#1f3fd6',.4),(-.56,-.035,.92),(90,0,0),.002)]
    P={7:[(-.32,.72),(.32,.72),(0,.36),(-.32,0),(.32,0),(-.32,-.7),(.32,-.7)],5:[(-.32,.6),(.32,.6),(0,0),(-.32,-.6),(.32,-.6)],3:[(0,.7),(0,0),(0,-.7)]}[n]
    for x,z in P: O.append(moneda((x,-.06,z),.27,(90,0,0),.08))
    return group(O,loc,rot,s)
def escoba():
    studio('#13a3b8',rim='#ffe6a0'); carta_es(7,(-.95,.7,1.85),(-7,-11,-4),1.4); carta_es(5,(.95,.95,1.85),(-7,11,4),1.4)
    p=mat('#ffc94a',.55,coat=0); O=[cyl(0,0,2.2,.09,3.0,WD('#c9793a'),.04),cyl(0,0,.72,.26,.3,mat('#ff3d4a',.4,coat=.4),.05)]
    for i in range(46): random.seed(i); a=i*2.399; r=math.sqrt((i+.5)/46); O.append(tube([(.2*r*math.cos(a),.12*r*math.sin(a),.75),(.42*r*math.cos(a),.2*r*math.sin(a),.35),(.72*r*math.cos(a),.26*r*math.sin(a),-.18+random.uniform(-.04,.06))],.05,p))
    group(O,(.3,-1.15,.28),(-8,28,0),1.05); cam(12,0,15.2,(0,0,1.85))
# ── mesa ──
def ajedrez_e():
    studio('#ff7a3d',rim='#ffd9a0')
    for i in range(6):
        for j in range(5): box(-3.5+i*1.4,-2.0+j*1.4,-.08,1.38,1.38,.3,mat('#fff3e2' if (i+j)%2 else '#9c3a1a',.35),.05)
    ajedrez('k','#fff8ee',(-.65,-.55,.07),1.3); ajedrez('n','#2b1a2e',(1.0,-.8,.07),1.25,-150); ajedrez('q','#2b1a2e',(.75,1.6,.07),1.2); ajedrez('p','#fff8ee',(-1.7,-1.6,.07),1.05); ajedrez('r','#fff8ee',(-1.75,1.4,.07),1.15); cam(22,-10,15.8,(0,0,1.35))
ajedrez_e.__name__='ajedrez'
def ficha_d(loc,r,c,h=.34,cor=None,rot=(0,0,0)):
    m=mat(c,.25,coat=.8); O=[lathe([(0,0),(r-.06,0),(r,.06),(r,h-.06),(r-.06,h),(r*.78,h),(r*.74,h-.05),(r*.55,h-.05),(r*.5,h),(0,h)],m)]
    if cor: O.append(corona((0,0,h),r*.5,20))
    return group(O,loc,rot)
def damas():
    studio('#1fae9a',rim='#fff3c4'); s=1.15
    for i in range(6):
        for j in range(5): box(-2.9+i*s,-2.1+j*s,-.08,s*.985,s*.985,.3,mat('#fff3e2' if (i+j)%2 else '#24414f',.35),.04)
    a,b='#ff3d3a','#fffaf0'; X=lambda i,j:(-2.9+i*s,-2.1+j*s,.08); r=.47
    ficha_d(X(2,2),r*1.0,a); q=X(2,2); ficha_d((q[0],q[1],q[2]+.34),r,a,cor=1); ficha_d(X(3,1),r,b); ficha_d(X(4,2),r,b); ficha_d(X(1,1),r,a); ficha_d(X(3,3),r,b); ficha_d(X(1,3),r,b); ficha_d(X(2,0),r,a); ficha_d(X(4,0),r,a); cam(34,-10,12.6,(-.05,-.1,.6))
def cuatro():
    studio('#ffc21a',rim='#ffffff'); s=.92; n,m=5,4; hs=[]; w,h=n*s+.3,m*s+.3
    for i in range(n):
        for j in range(m): cx,cy=(i-(n-1)/2)*s,(j-(m-1)/2)*s; hs.append([(cx+.35*math.cos(2*pi*k/28),cy+.35*math.sin(2*pi*k/28)) for k in range(28)][::-1])
    P=[]
    for cx,cy,a0 in ((w/2-.2,h/2-.2,0),(-w/2+.2,h/2-.2,90),(-w/2+.2,-h/2+.2,180),(w/2-.2,-h/2+.2,270)):
        for q in range(7): a=R(a0+15*q); P.append((cx+.2*math.cos(a),cy+.2*math.sin(a)))
    az=mat('#1f5bff',.25,coat=.8); O=[shape(P,.2,az,(0,-.16,0),(90,0,0),.05,holes=hs),shape(P,.2,az,(0,.2,0),(90,0,0),.05,holes=hs)]
    G=['RYRRY','YRYY.','.YRR.','..R..']
    for j,l in enumerate(G):
        for i,k in enumerate(l):
            if k!='.': O.append(cyl((i-2)*s,.02,(j-1.5)*s,.42,.16,mat('#ff2f4a' if k=='R' else '#ffffff',.2,coat=1),.05,(90,0,0)))
    for x in(-1,1): O.append(box(x*(w/2+.02),0,-.25,.26,.7,h+.6,az,.1)); O.append(box(x*(w/2+.02),0,-h/2-.52,.34,1.5,.2,az,.08))
    group(O,(0,.3,2.62),(0,0,-20)); cyl(1.15,-1.0,4.95,.44,.17,mat('#ff2f4a',.2,coat=1),.05,(84,0,-30)); cam(8,0,16.4,(0,0,2.55))
def reversi():
    studio('#ff5fa2',rim='#ffffff'); s=1.0; O=[box(0,0,-.2,4*s+.4,4*s+.4,.4,mat('#0c7a4a',.4,coat=.3),.16,seg=5)]; B=['.OX.','OXXO','XOOX','.XO.']
    for i in range(4):
        for j in range(4): O.append(box((i-1.5)*s,(j-1.5)*s,.03,s*.95,s*.95,.08,mat('#17a864',.45,coat=.2),.03))
    def f(x,y,k,z=.07,rot=(0,0,0)):
        a,b=mat('#1c1830',.2,coat=1),mat('#ffffff',.2,coat=1); A,Bb=(a,b) if k=='X' else (b,a); return group([cyl(0,0,.06,.4,.12,Bb,.03),cyl(0,0,.17,.4,.12,A,.03)],(x,y,z),rot)
    for j,l in enumerate(B):
        for i,k in enumerate(l):
            if k!='.': O.append(f((i-1.5)*s,(1.5-j)*s,k))
    O.append(f(1.5*s,-1.5*s,'X',.95,(30,35,0))); group(O,(0,.2,1.3),(40,0,-22),1.0); cam(24,0,14.8,(0,0,1.55))
def barco(loc,rot,s=1,c='#ff4a3a'):
    g=mat('#f3f6fb',.3,coat=.5); H=[(-1.9,-.42),(1.1,-.42),(1.75,-.25),(2.15,0),(1.75,.25),(1.1,.42),(-1.9,.42),(-2.0,0)]; O=[shape(H,.62,mat(c,.3,coat=.6),(0,0,.3),(0,0,0),.12,False),shape([(x*.96,y*.9) for x,y in H],.12,g,(0,0,.66),(0,0,0),.04),box(-.35,0,1.0,1.3,.58,.6,g,.1),box(-.2,0,1.42,.8,.5,.34,g,.08),box(.12,0,1.44,.3,.42,.16,mat('#1b2433',.08,coat=1),.03)]
    for x in(-.75,-.25): O+= [cyl(x,0,1.85,.15,.62,mat('#ffc21a',.3,coat=.6),.03),cyl(x,0,2.12,.16,.14,mat(NEG,.3),.02)]
    for x in(.85,-1.45): O+= [cyl(x,0,.86,.28,.3,mat('#8fa3b8',.3,.3),.08)]+[cyl(x+(.4 if x>0 else -.4),y,.95,.055,.7,mat('#8fa3b8',.3,.3),.02,(0,84 if x>0 else -84,0)) for y in(-.1,.1)]
    for x in(-.7,-.3,.1): O.append(cyl(x,-.3,1.0,.09,.03,mat('#2f9bff',.1,coat=1),.01,(90,0,0)))
    return group(O,loc,rot,s)
def agua(c,amp=.09):
    n=90; v=[];F=[]; w,h=30,18
    for i in range(n+1):
        for j in range(n+1): x=-w/2+w*i/n; y=-9+h*j/n; v.append((x,y,amp*(math.sin(x*1.9+y*.6)+math.sin(y*2.3-x*.8)*.8+math.sin((x+y)*3.1)*.35)))
    for i in range(n):
        for j in range(n): a=i*(n+1)+j; F.append((a,a+n+1,a+n+2,a+1))
    return link(mesh(v,F),mat(c,.06,coat=1))
def flota():
    studio('#38a9ff',rim='#ffffff',wy=9); agua('#0f6fe0'); barco((-.05,.0,.05),(0,-3,24),1.05); barco((.9,3.2,.05),(0,3,14),.62,'#7a4dff'); 
    m=mat('#ffffff',.8,coat=0)
    for x,y,s in((1.75,-1.2,.3),(-1.9,-1.1,.24)): group([sph(0,0,0,s,m),sph(s,.1,-.1,s*.7,m),sph(-s,.1,-.1,s*.7,m)]+[sph(random.uniform(-.4,.4),0,random.uniform(.4,1.1),s*.22,m) for _ in range(5)],(x,y,.1))
    nube((-1.7,4,3.3),.8); nube((1.9,6,3.6),.7); cam(20,0,15.6,(0,0,1.3))
def domin(a,b,loc,rot,s=1,c='#fffaf0'):
    D={0:[],1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(1,1),(-1,1),(1,-1),(-1,0),(1,0)]}
    C={1:'#2f8bff',2:'#1fae5b',3:'#ff3d4a',4:'#7a4dff',5:'#ff8a1f',6:'#17131f'}; O=[box(0,0,0,1.1,.36,2.2,mat(c,.2,coat=1),.12,seg=6),box(0,-.18,0,.86,.03,.05,mat('#c9b58a',.4),.01)]
    for n,z in((a,.55),(b,-.55)):
        for x,y in D[n]: O.append(sph(x*.28,-.17,z+y*.28,.115,mat(C.get(n),.25,coat=.8),(1,.4,1)))
    return group(O,loc,rot,s)
def domino():
    studio('#ff3f4f',rim='#ffe6a0'); domin(6,5,(-1.35,.6,1.4),(0,0,-22),1.25); domin(3,4,(.2,.1,1.32),(0,17,-22),1.25); domin(5,2,(1.35,-.6,.98),(0,46,-22),1.15); domin(1,3,(-.75,-1.5,.26),(-90,0,24),1.05); cam(18,0,14.6,(0,0,1.4))
def peon_p(loc,c,s=1,rot=(0,0,0)): return group([lathe([(0,0),(.5,0),(.53,.05),(.53,.14),(.44,.24),(.3,.6),(.21,.92),(.26,1.0),(.2,1.04)]+arc(0,1.32,.34,-55,90,12),mat(c,.18,coat=1))],loc,rot,s)
def parchis():
    studio('#ffc83d',rim='#ffffff'); O=[box(0,0,-.1,4.6,4.6,.24,mat('#fffaf0',.35,coat=.4),.1)]
    for x,y,c in((-1,-1,'#ffb800'),(1,-1,'#2f7bff'),(1,1,'#ff3d4a'),(-1,1,'#1fae5b')): O+= [box(x*1.42,y*1.42,.03,1.6,1.6,.06,mat(c,.35,coat=.4),.025),cyl(x*1.42,y*1.42,.07,.56,.03,mat('#ffffff',.4),.01)]
    for i in range(5):
        for k in range(3): 
            for x,y in(((k-1)*.38,-.75-i*.38),((k-1)*.38,.75+i*.38)): O.append(box(x,y,.03,.35,.35,.05,mat('#ffffff' if k!=1 else ('#ffb800' if y<0 else '#ff3d4a'),.4),.02))
    group(O,(0,.3,.35),(8,0,-32),1.05); peon_p((-.95,-1.35,.32),'#ffb800',1.25); peon_p((1.45,-.65,.38),'#2f7bff',1.2); peon_p((.35,1.55,.68),'#ff3d4a',1.15); peon_p((-1.7,.9,.55),'#1fae5b',1.1); dado((.2,-1.3,.78),.82,caras=(6,5,3),rot=(0,0,26)); cam(28,0,14.8,(0,0,1.05))
def dados():
    studio('#e0245e',rim='#ffd0a0'); C=[(-1.1,-.4,.62,1.2,(0,0,18),(5,3,1)),(.55,-.75,.6,1.15,(0,0,-22),(6,4,2)),(1.35,.95,.6,1.15,(0,0,12),(2,6,3)),(-.35,1.1,.6,1.15,(0,0,40),(3,5,1)),(.15,.15,2.35,1.15,(24,-28,30),(4,1,5))]
    for i,(x,y,z,s,r,f) in enumerate(C): dado((x,y,z),s,'#ffffff' if i!=4 else '#ffc21a','#17131f',r,f)
    cam(24,0,13.8,(0,.1,1.3))
def maza(loc,c,s=1): return group([lathe([(0,0),(.82,0),(.88,.06),(.88,.26),(.8,.34),(.42,.36),(.34,.5),(.33,.85),(.36,1.0),(.28,1.12),(0,1.16)],mat(c,.18,coat=1))],loc,(0,0,0),s)
def hockey():
    studio('#1565ff',rim='#9ff0ff'); O=[box(0,0,-.2,4.4,6.6,.4,mat('#ffffff',.15,coat=1),.16),box(0,0,.015,4.0,.09,.02,mat('#ff3d5e',.4),.004),tor(0,0,.0,.95,.04,mat('#ff3d5e',.4),sc=(1,1,.6))]
    for x in(-1,1): O.append(box(x*2.25,0,.08,.3,6.8,.6,mat('#ffc21a',.25,coat=.8),.14))
    for i in range(9):
        for j in range(13): O.append(cyl((i-4)*.45,(j-6)*.48,.012,.025,.02,mat('#a9c4ea',.5),.004,n=10))
    group(O,(0,.8,.5),(10,0,-18)); maza((-.55,-1.2,.32),'#ff2f4a',1.12); maza((.7,2.4,.98),'#1fc77c',1.05); cyl(.95,.0,.66,.48,.2,mat('#17131f',.2,coat=1),.06,(10,0,0)); tor(.95,0,.76,.3,.03,mat('#ffc21a',.3),(10,0,0)); cam(36,0,14.6,(0,.4,.9))
