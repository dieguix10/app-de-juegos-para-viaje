from lib import *
def arc(cx,cz,r,a,b,n=8): return [(cx+r*math.cos(R(a+(b-a)*i/n)),cz+r*math.sin(R(a+(b-a)*i/n))) for i in range(n+1)]
def ajedrez(t,c,loc=(0,0,0),s=1,rot=0,c2=None):
    """peon torre caballo alfil dama rey"""
    m=_c(c); O=[]
    H={'p':.0,'r':.12,'n':.12,'b':.35,'q':.62,'k':.72}[t]; w={'p':.0,'r':.1,'n':.1,'b':.07,'q':.12,'k':.12}[t]
    base=[(0,0),(.52+w,0),(.56+w,.05),(.56+w,.13),(.50+w,.2),(.46+w,.22),(.47+w,.28),(.42+w,.36)]
    if t=='p': O.append(lathe(base+[(.26,.5),(.19,.72),(.18,.9),(.32,.95),(.33,1.0),(.2,1.04)]+arc(0,1.28,.3,-55,90,12),m))
    elif t=='r':
        O.append(lathe(base+[(.36,.55),(.31,.8),(.31,1.0),(.42,1.12),(.46,1.16),(.46,1.42),(.43,1.45),(.3,1.45),(.29,1.42),(.29,1.3),(0,1.3)],m))
        for i in range(6): a=60*i; O.append(box(.375*math.cos(R(a)),.375*math.sin(R(a)),1.5,.17,.2,.2,m,.035,(0,0,a)))
    elif t=='b':
        O.append(lathe(base+[(.28,.55),(.2,.85),(.18,1.12),(.36,1.18),(.37,1.24),(.2,1.28),(.21,1.32),(.31,1.48),(.32,1.6),(.27,1.76),(.15,1.93),(.09,1.97),(.11,2.02),(.11,2.08),(.06,2.15),(0,2.16)],m))
        O.append(box(.17,-.12,1.72,.06,.6,.34,mat('#14121c',.6,coat=0),.01,(0,38,-30)))
    elif t=='q':
        O.append(lathe(base+[(.3,.6),(.22,.95),(.2,1.4),(.4,1.48),(.41,1.55),(.24,1.6),(.25,1.66),(.4,2.0),(.43,2.04),(.38,2.06),(.2,2.08),(.17,2.14),(0,2.2)],m)); O.append(sph(0,0,2.25,.13,m))
        for i in range(8): a=45*i; O.append(sph(.4*math.cos(R(a)),.4*math.sin(R(a)),2.09,.085,m))
    elif t=='k':
        O.append(lathe(base+[(.3,.6),(.22,.95),(.2,1.45),(.41,1.53),(.42,1.6),(.25,1.65),(.26,1.7),(.4,2.05),(.4,2.1),(.3,2.18),(.12,2.24),(0,2.25)],m)); O.append(shape([(-.075,-.25),(.075,-.25),(.06,-.02),(.21,-.04),(.21,.12),(.06,.1),(.075,.27),(-.075,.27),(-.06,.1),(-.21,.12),(-.21,-.04),(-.06,-.02)],.15,m,(0,0,2.47),(90,0,0),.03))
    elif t=='n':
        O.append(lathe(base+[(.36,.46),(.34,.52),(0,.56)],m))
        P=[(-.36,.0),(-.38,.42),(-.3,.8),(-.12,1.08),(-.06,1.3),(.04,1.16),(.18,1.08),(.34,.92),(.5,.7),(.56,.58),(.5,.46),(.38,.44),(.22,.56),(.1,.54),(.2,.36),(.33,.16),(.36,0)]
        O.append(shape([(x,y) for x,y in P][::-1],.42,m,(0,0,.5),(90,0,0),.12,True)); O.append(sph(.2,-.2,1.42,.045,mat('#14121c',.3))); O.append(sph(.2,.2,1.42,.045,mat('#14121c',.3)))
        for i,(x,z) in enumerate([(-.4,.95),(-.36,1.2),(-.26,1.42),(-.14,1.6)]): O.append(sph(x,0,z,.13,m,(1,1,1.1)))
    return group(O,loc,(0,0,rot),s)
def _c(c): return mat(c,.28,coat=.6) if isinstance(c,str) else c
def coche(c,loc=(0,0,0),rot=0,s=1,largo=0,glass='#1b2433'):
    """largo 0 coche, 1 camión"""
    m=mat(c,.22,coat=1); g=mat(glass,.08,coat=1); k=mat('#15151b',.6,coat=0); w=mat('#fff6d8',.3,em=1.2); rj=mat('#ff3b30',.3,em=.6); O=[]; L=1.9 if not largo else 2.95
    O.append(box(0,0,.42,L,.92,.42,m,.17,seg=6))
    if not largo:
        O.append(box(-.1,0,.78,1.08,.78,.42,g,.18,seg=6)); O.append(box(-.12,0,.93,.8,.72,.14,m,.07,seg=5))
    else:
        O.append(box(L/2-.42,0,.72,.7,.84,.62,m,.16,seg=6)); O.append(box(L/2-.2,0,.84,.4,.74,.3,g,.08)); O.append(box(-.42,0,.82,L-1.05,.9,.78,mat('#f6f4ef',.35),.08))
    for x in (-L/2+.42,L/2-.42):
        for y in (-.42,.42): O.append(cyl(x,y,.24,.24,.2,k,.06,(90,0,0))); O.append(cyl(x,y*1.24,.24,.12,.03,mat('#d9dce3',.25,1),.01,(90,0,0)))
    for y in(-.28,.28): O.append(sph(L/2-.02,y,.46,.09,w,(.5,1,1))); O.append(box(-L/2+.0,y,.48,.05,.2,.1,rj,.02))
    return group(O,loc,(0,0,rot),s)
GEMC=['#ff2d5b','#12c98b','#2f8bff','#ffb400','#a64dff','#ff6a1f']
def gema(i,loc=(0,0,0),rot=(0,0,0),s=1,c=None):
    c=c or GEMC[i]; m=mat(c,.04,coat=.3,tr=.55,ior=1.7); n=[5,6,4,3,8,4][i]; off=[90,30,90,90,22.5,45][i]
    def ring(r,z,o=0,k=None): k=k or n; return [(r*math.cos(R(off+360*(j+o)/k)),r*math.sin(R(off+360*(j+o)/k)),z) for j in range(k)]
    v=ring(.62,.34)+ring(1,.08)+ring(1,-.02)+ring(.5,-.5)+[(0,0,.36),(0,0,-.6)]; f=[]
    for j in range(n):
        q=(j+1)%n; f+= [(2*n+4*0+0,)][:0]; f+=[(j,j+n,q+n,q),(j+n,j+2*n,q+2*n,q+n),(j+2*n,j+3*n,q+3*n,q+2*n),(4*n,j,q),(4*n+1,q+3*n,j+3*n)]
    me=mesh(v,f); import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=link(me,m,loc,rot,bev=.035,seg=2,smooth=False); o.scale=(s,s,s*.95); return o
