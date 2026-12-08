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
# Fabric = pixels clearly bluer than they are red. That includes the pale, nearly white highlights on the
# navy cloth (a saturation test missed them, so they stayed blue-white on every colour and looked like
# satin), and leaves out the stethoscope, which is neutral silver, black and white.
bmr = rgb[...,2] - rgb[...,0]
w = np.clip((bmr-0.035)/0.05,0,1)*(alpha>0)
# metal on the stethoscope reflects the blue cloth, so it is bluish too: very bright pixels that are only
# faintly blue (relative to their brightness) are metal, not fabric
mx = rgb.max(-1)
w = w*np.clip(1 - (mx-0.7)/0.15*np.clip(1-(bmr/np.maximum(mx,1e-3)-0.1)/0.15,0,1), 0, 1)
fab = w>0.9
Ymed = np.median(Y[fab])
r = Y/Ymed
def tolin(h):
    c = np.array([int(h[i:i+2],16) for i in (1,3,5)])/255
    return np.where(c<=0.04045, c/12.92, ((c+0.055)/1.055)**2.4)
def tosrgb(l):
    l = np.clip(l,0,1); return np.where(l<=0.0031308, l*12.92, 1.055*l**(1/2.4)-0.055)
# Matte finish: the source photo has studio highlights that read as satin or vinyl once the cloth is a
# strong or dark colour. Split the brightness into broad shading (blurred: folds, the body's form) and
# fine detail (thin, sharp specular streaks). Folds and creases keep their depth; the fine highlights
# are flattened hard, broad highlights get a soft knee, bright areas lose some saturation the way cotton
# does in light, and only light colours keep a touch of the white sheen.
def blur(x, rad):
    # three box blurs along each axis approximate a Gaussian
    def box(a, k, ax):
        c = np.cumsum(np.pad(a, [(k+1, k) if i == ax else (0, 0) for i in range(2)], mode="edge"), axis=ax)
        return (np.take(c, range(2*k+1, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax]-2*k-1), axis=ax)) / (2*k+1)
    for _ in range(3):
        x = box(box(x, rad, 0), rad, 1)
    return x
rw = np.where(fab, r, 1.0)
low = blur(rw*w, 8) / np.maximum(blur(w, 8), 1e-3)   # broad shading, fabric only
low = np.where(w > 0, np.maximum(low, 1e-3), 1.0)
det = r / low                                           # fine detail around the broad shading
def matte(r):
    hi = np.clip(r-1, 0, None)
    return np.where(r > 1, 1 + 0.7*hi/(1 + 1.2*hi), r**0.85)
for name,h in COLS.items():
    t = tolin(h)
    light = float(t@np.array([0.2126,0.7152,0.0722])) > 0.25
    d = det[...,None]
    d = np.where(d > 1, d**0.5, d**0.95)                # shine streaks softened, creases kept
    m = matte(low[...,None]) * d
    shade = t*m
    hl = np.clip((r[...,None]-1)/1.5, 0, 1)
    grey = (shade@np.array([0.2126,0.7152,0.0722]))[...,None]
    shade = shade + (grey-shade)*hl*0.3
    if light:
        shade = shade + (1-t)*np.clip(r[...,None]-1.8,0,None)*0.05
    new = lin*(1-w[...,None]) + shade*w[...,None]
    o = np.dstack([tosrgb(new), alpha])
    Image.fromarray((o*255+0.5).astype(np.uint8),"RGBA").save(f"{out}/top-{name}.webp", quality=86, method=6)
print("ok", im.size, "fabric px", fab.sum(), "Ymed", Ymed)
