import sys, numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
COLS = {"navy":"#22304f","ceil":"#8fb0cc","wine":"#6a2333","royal":"#2e4c9e","charcoal":"#3a3d42"}
im = Image.open(src).convert("RGBA")
W = 1200
im = im.resize((W, round(im.height*W/im.width)), Image.LANCZOS)
a = np.asarray(im).astype(np.float32)/255
rgb, alpha = a[...,:3], a[...,3]
lin = np.where(rgb<=0.04045, rgb/12.92, ((rgb+0.055)/1.055)**2.4)
Y = lin@np.array([0.2126,0.7152,0.0722])
mx, mn = rgb.max(-1), rgb.min(-1)
sat = (mx-mn)/np.maximum(mx,1e-4)
blue = (rgb[...,2] > rgb[...,0]+0.05)
w = np.clip((sat-0.18)/0.17,0,1)*blue*(alpha>0)   # fabric weight; stethoscope is unsaturated
fab = w>0.9
Ymed = np.median(Y[fab])
r = Y/Ymed
def tolin(h):
    c = np.array([int(h[i:i+2],16) for i in (1,3,5)])/255
    return np.where(c<=0.04045, c/12.92, ((c+0.055)/1.055)**2.4)
def tosrgb(l):
    l = np.clip(l,0,1); return np.where(l<=0.0031308, l*12.92, 1.055*l**(1/2.4)-0.055)
for name,h in COLS.items():
    t = tolin(h)
    rr = r[...,None]
    shade = t*rr**0.8 + (1-t)*np.clip(rr-1.8,0,None)*0.12
    new = lin*(1-w[...,None]) + shade*w[...,None]
    o = np.dstack([tosrgb(new), alpha])
    Image.fromarray((o*255+0.5).astype(np.uint8),"RGBA").save(f"{out}/top-{name}.webp", quality=86, method=6)
print("ok", im.size, "fabric px", fab.sum(), "Ymed", Ymed)
