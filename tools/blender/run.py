import os,sys,importlib,time
sys.path.insert(0,'.')
import lib
def go(mod,ids,w,h,s,out):
    M=importlib.import_module(mod)
    for i in ids:
        try: lib.reset(); getattr(M,i)(); t=lib.render(os.path.abspath(f'{out}/{i}.png'),w,h,s); print(i,round(t,1),flush=True)
        except Exception as e:
            import traceback; print('FALLO',i,e,traceback.format_exc().split('\n')[-4:-1],flush=True)
mod,out,w,h,s=sys.argv[1:6]; go(mod,sys.argv[6:],int(w),int(h),int(s),out)
