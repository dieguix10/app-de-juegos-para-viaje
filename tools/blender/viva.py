# Aviva el color de un render sin cambiar el tono ni quemarlo. Blancos, grises y cremas casi no cambian; el ámbar vuelve a ser amarillo.
import numpy as np
from PIL import Image
def viva(im,p=1.55,luz=1.04):
    m=im.mode; a=np.asarray(im.convert('RGBA')).astype(np.float32); c=a[...,:3]/255; M=np.maximum(c.max(-1,keepdims=True),1e-3); d=1-c/M; s=d.max(-1,keepdims=True); w=np.clip((s-.06)/.22,0,1)
    d=d*(1-(1-s)**(1+(p-1)*w))/np.maximum(s,1e-3); r,g,b=(d[...,i:i+1] for i in range(3))
    am=np.clip(1-np.abs(g/np.maximum(b,1e-3)-.27)/.13,0,1)*(r<.02)*w*np.clip((M-.45)/.3,0,1); d[...,1:2]=g*(1-.42*am)   # r máximo, verde medio, azul bajo = ámbar
    a[...,:3]=np.round(np.clip(M*(1-d)*(1+(luz-1)*w),0,1)*255); return Image.fromarray(a.astype(np.uint8),'RGBA').convert(m)
