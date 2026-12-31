# Icono de la app: el dado sonriente con luz de estudio, sin fondo (el degradado azul lo pone tools/icons.mjs)
import os,sys; sys.path.insert(0,'.')
import spr
from spr import *
import lib
def cara():
    y=mat('#ffbe0a',.2,coat=1); k=mat(NEG,.1,coat=1); f_=-1.01; O=[box(0,0,0,2,2,2,y,.5,seg=12)]
    for s in(-1,1): O+=[sph(s*.42,f_+.05,.2,.2,k,(1,.35,1.25)),sph(s*.42+.07,f_-.02,.33,.066,mat('#ffffff',.2,em=1),(1,.4,1))]
    O.append(tube([(-.4,f_,-.18),(-.21,f_-.02,-.4),(0,f_-.03,-.46),(.21,f_-.02,-.4),(.4,f_,-.18)],.078,k))
    O+=[sph(s*.66,f_+.04,-.13,.15,mat('#ff7f55',.5),(1.1,.25,.8)) for s in(-1,1)]
    O+=[sph(0,0,1.0,.22,k,(1,1,.25))]+[sph(1.0,a,b,.18,k,(.25,1,1)) for a,b in((-.45,.45),(.45,-.45),(0,0))]
    group(O,(0,0,0),(0,0,-17))
lib.reset(); cara(); q=1.3
light((-5*q,-6*q,9*q),(0,0,0),4.5*q,1000*q*q); light((6*q,-4*q,4*q),(0,0,0),5*q,260*q*q); light((3.5*q,5*q,6*q),(0,0,0),3*q,520*q*q); world('#ffffff',.62)
lib.cam(16,0,20,(0,0,0),24,orto=2.95); print(lib.render(os.path.abspath('ico.png'),1024,1024,96,alpha=True))
