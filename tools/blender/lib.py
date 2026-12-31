# Estudio 3D: piezas, materiales, luces y cámara
import bpy, math, os, sys, random, time
from mathutils import Vector, Euler
ZOOM=.93; R=math.radians; pi=math.pi
_m={}
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear(); random.seed(7)
def mat(c,r=.32,m=0,coat=.35,tr=0,em=0,sss=.0,ior=1.45,al=1,ani=0):
    if not isinstance(c,str): return c
    k=(c,r,m,coat,tr,em,sss,ior,al)
    if k in _m: return _m[k]
    M=bpy.data.materials.new('m'); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value=lin(c); b['Roughness'].default_value=r; b['Metallic'].default_value=m
    b['Coat Weight'].default_value=coat; b['Coat Roughness'].default_value=.12; b['Transmission Weight'].default_value=tr; b['IOR'].default_value=ior; b['Alpha'].default_value=al
    if em: b['Emission Color'].default_value=lin(c); b['Emission Strength'].default_value=em
    if sss: b['Subsurface Weight'].default_value=sss; b['Subsurface Radius'].default_value=(.4,.2,.12); b['Subsurface Scale'].default_value=.3
    _m[k]=M; return M
def _M(c): return c if not isinstance(c,str) else mat(c)
def link(me,c,loc=(0,0,0),rot=(0,0,0),bev=0,seg=4,smooth=True,sub=0,sc=None):
    o=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=[R(a) for a in rot]
    if sc: o.scale=sc
    if hasattr(me,'materials') and c is not None: me.materials.append(_M(c))
    if smooth and isinstance(me,bpy.types.Mesh): me.shade_smooth()
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=R(35); b.harden_normals=True
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
def mesh(v,f): me=bpy.data.meshes.new('x'); me.from_pydata(v,[],f); me.update(); return me
def box(x,y,z,sx,sy,sz,c,bev=.08,rot=(0,0,0),seg=4):
    a,b,d=sx/2,sy/2,sz/2; v=[(i*a,j*b,k*d) for i in(-1,1) for j in(-1,1) for k in(-1,1)]
    return link(mesh(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]),c,(x,y,z),rot,min(bev,a*.98,b*.98,d*.98),seg)
def lathe(pr,c,loc=(0,0,0),rot=(0,0,0),n=64,sc=None,sharp=None):
    v=[];f=[];m=len(pr)
    for i in range(n):
        a=2*pi*i/n
        for r,z in pr: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        j=(i+1)%n
        for k in range(m-1): f.append((i*m+k,j*m+k,j*m+k+1,i*m+k+1))
    me=mesh(v,f)
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=link(me,c,loc,rot,sc=sc)
    if sharp: me.set_sharp_from_angle(angle=R(sharp))
    return o
def sph(x,y,z,r,c,sc=(1,1,1),rot=(0,0,0),n=64):
    k=n//2; return lathe([(r*math.sin(pi*i/k),-r*math.cos(pi*i/k)) for i in range(k+1)],c,(x,y,z),rot,n,sc)
def cyl(x,y,z,r,h,c,bev=.05,rot=(0,0,0),r2=None,n=64):
    r2=r if r2 is None else r2; b=min(bev,r*.9 if r else 1,h*.49,(r2*.9 if r2 else 1)); p=[(0,-h/2)]
    for i in range(6): a=pi/2*i/5; p.append((r-b+b*math.sin(a),-h/2+b-b*math.cos(a)))
    for i in range(6): a=pi/2*i/5; p.append((r2-b+b*math.cos(a),h/2-b+b*math.sin(a)))
    p.append((0,h/2)); return lathe(p,c,(x,y,z),rot,n)
def tor(x,y,z,R1,r,c,rot=(0,0,0),sc=None): return lathe([(R1+r*math.cos(2*pi*i/24),r*math.sin(2*pi*i/24)) for i in range(25)],c,(x,y,z),rot,72,sc)
def tube(pts,r,c,loc=(0,0,0),rot=(0,0,0),cyc=False,smooth=True,res=10):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=8; cu.resolution_u=res; cu.use_fill_caps=True
    s=cu.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        s.bezier_points.add(len(pts)-1)
        for p,q in zip(s.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    else:
        s.points.add(len(pts)-1)
        for p,q in zip(s.points,pts): p.co=(*q,1)
    s.use_cyclic_u=cyc; o=link(cu,c,loc,rot,smooth=False)
    if not cyc:
        for q in (pts[0],pts[-1]):
            e=sph(0,0,0,r,c); e.parent=o; e.location=q
    return o
def shape(pts,d,c,loc=(0,0,0),rot=(0,0,0),bev=.05,smooth=False,holes=(),res=8):
    """Silueta plana (x,y) con grosor d en z local"""
    cu=bpy.data.curves.new('s','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=max(d/2-bev,.001); cu.bevel_depth=bev; cu.bevel_resolution=4; cu.resolution_u=res; cu.offset=-bev
    for P in [pts,*holes]:
        s=cu.splines.new('BEZIER' if smooth else 'POLY')
        if smooth:
            s.bezier_points.add(len(P)-1)
            for p,q in zip(s.bezier_points,P): p.co=(*q[:2],0); p.handle_left_type=p.handle_right_type='AUTO'
        else:
            s.points.add(len(P)-1)
            for p,q in zip(s.points,P): p.co=(*q[:2],0,1)
        s.use_cyclic_u=True
    return link(cu,c,loc,rot,smooth=False)
FONT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'gabarito-bold.ttf'); _f={}
def text(s,size,d,c,loc=(0,0,0),rot=(0,0,0),bev=.02,font=None):
    cu=bpy.data.curves.new('t','FONT'); cu.body=s; p=font or FONT
    cu.font=bpy.data.fonts.load(p,check_existing=True); cu.size=size; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=max(d/2-bev,.001); cu.bevel_depth=bev; cu.bevel_resolution=3; cu.offset=-bev*.4
    return link(cu,c,loc,rot,smooth=False)
def group(objs,loc=(0,0,0),rot=(0,0,0),sc=1):
    e=bpy.data.objects.new('g',None); bpy.context.scene.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent=e
    e.location=loc; e.rotation_euler=[R(a) for a in rot]; e.scale=(sc,)*3 if not isinstance(sc,tuple) else sc; return e
def light(loc,to,size,pw,c='#ffffff'):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=pw; l.color=lin(c)[:3]; o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def world(c,s):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background'].inputs; b[0].default_value=lin(c); b[1].default_value=s
def studio(bg,wall=None,key=900,fill=1.0,rim='#ffffff',wy=13):
    """Ciclorama de un color, luz grande arriba a la izquierda y contraluz"""
    if bg:
        m=mat(bg,.6,coat=0); r=8; v=[];f=[]; pr=[(-14,0),(wy-r,0)]+[(wy-r+r*math.sin(pi/2*i/12),r-r*math.cos(pi/2*i/12)) for i in range(1,13)]+[(wy,40)]
        for x in(-60,60):
            for y,z in pr: v.append((x,y,z))
        n=len(pr)
        for i in range(n-1): f.append((i,i+n,i+n+1,i+1))
        link(mesh(v,f),m)
    light((-5,-5,8.5),(0,0,.6),4.5,key); light((6,-3,4),(0,0,1),5,key*.22*fill); light((4,6,7),(0,0,1),3,key*.7,rim)
    world('#ffffff',.42)
def cam(el=26,az=0,dist=13,to=(0,0,1),fov=24,orto=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o
    e,a=R(el),R(az); T=Vector(to); dist*=ZOOM; o.location=T+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*dist
    o.rotation_euler=(T-o.location).to_track_quat('-Z','Y').to_euler(); c.angle=R(fov); c.clip_end=200
    if orto: c.type='ORTHO'; c.ortho_scale=orto
    return o
def render(path,w=720,h=720,s=48,alpha=False,look='Khronos PBR Neutral',expo=.12,bounces=6):
    S=bpy.context.scene; S.render.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.samples=s; C.use_adaptive_sampling=True; C.adaptive_threshold=.03; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'
    C.max_bounces=bounces; C.diffuse_bounces=3; C.glossy_bounces=4; C.transmission_bounces=bounces; C.transparent_max_bounces=8; C.caustics_reflective=C.caustics_refractive=False; C.sample_clamp_indirect=4
    S.render.resolution_x=w; S.render.resolution_y=h; S.render.film_transparent=alpha; S.view_settings.view_transform=look; S.view_settings.look='None'; S.view_settings.exposure=expo
    S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA' if alpha else 'RGB'; S.render.filepath=path
    t=time.time(); sys.stdout.flush(); bpy.ops.render.render(write_still=True); return time.time()-t
