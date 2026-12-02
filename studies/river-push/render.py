"""Offline Alderwick river study. Run with Pillow and NumPy."""
from pathlib import Path
import math
import random
import numpy as np
from PIL import Image, ImageDraw

out = Path(__file__).parent
r = random.Random(43)
rng = np.random.default_rng(43)
W, H = 840, 450
x = np.arange(W)
y = np.arange(H)[:, None]
noise = rng.normal(0, 2.3, (H,W,1))
sky = np.array([222,214,193]) + y[:,:,None]*np.array([.044,.040,.037])
paint = sky + noise
def mix(color, alpha):
    global paint
    paint = paint*(1-alpha[:,:,None])+np.array(color)*alpha[:,:,None]
# Eroded ridgelines made of broad folds, fluted rock and exposed paper.
for i, (level, amp, color) in enumerate([(117,80,(159,166,155)),(156,85,(119,142,136)),(196,112,(76,105,101))]):
    u = x+160*i
    ridge = level-amp*(.5+.5*np.cos(u/61+i))**2*(.68+.32*np.sin(u/25+1))
    ridge += np.interp(x,np.arange(0,W+12,12),rng.normal(0,6,71))
    depth = y-ridge
    facets = np.sin((x-y*.38)/18)+.54*np.sin((x-y*.43)/5)+.32*np.sin((x-y*.40)/2)
    opacity = np.clip(.78 + .15*facets + noise[:,:,0]*.014,0,1)
    mix(color, (depth>=0)*opacity*np.clip(1-depth/(82+i*10),0,1)**.85)
mix((148,169,157), np.clip((y-230)/160,0,.78)*np.ones((1,W)))
base = Image.fromarray(np.uint8(np.clip(paint,0,255)))
d = ImageDraw.Draw(base)
for k in range(2400):
    a,b=r.randrange(W),r.randrange(232,H)
    size=r.uniform(2,24)*(b-188)/215
    col=r.choice(['#bdc6b5','#d6d5be','#b6c3b5','#d7d8c4'])
    d.line((a,b,a+size,b-r.random()*1.3),fill=col)
def poly(points,c): d.polygon(points,fill=c)
def pine(a,b,h):
    ink=r.choice(['#293e3b','#344944','#45574c'])
    bend=r.uniform(-.18,.18)*h
    d.line((a,b,a+bend*.3,b-h*.5,a+bend,b-h),fill=ink,width=max(1,int(h/42)))
    for j in range(1,13):
        t=j/15
        cx=a+bend*(1-t)
        cy=b-h+h*t
        for side in (-1,1):
            length=h*(.04+.24*t)*r.uniform(.55,1.3)
            poly([(cx,cy-2),(cx+side*length,cy+length*.24),(cx+side*length*.6,cy+length*.05-3),(cx+side*length*.25,cy-4)],ink)
def bank(points,top,bottom):
    poly(points,bottom)
    for (a,b),(c,e) in zip(points,points[1:]):
        if c<=a: continue
        for k in range(int(c-a)*3):
            t=r.random()
            px=a+(c-a)*t
            py=b+(e-b)*t
            length=r.uniform(2,26)
            d.line((px,py+r.uniform(-2,3),px-length*.46,py+length),fill=r.choice(top),width=r.choice([1,2,3]))
bank([(565,279),(633,258),(694,255),(770,241),(841,228),(841,309),(718,308),(640,294),(565,285)],['#798674','#6d7968','#9b9d81'],'#626f60')
for k in range(65):
    a=r.randrange(655,860)
    pine(a,264-(a-655)*.18+r.randrange(-7,8),r.uniform(9,38))
bank([(-4,277),(52,271),(125,285),(192,280),(233,291),(310,300),(353,320),(293,343),(172,375),(73,400),(-4,414)],['#58695c','#978e70','#767d64','#b1a484'],'#526159')
for k in range(12):
    a=r.randrange(-10,160)
    pine(a,278+(a/160)*12,r.uniform(23,80))
# Broken crossing and squared end posts.
for k in range(9):
    a=278+k*5
    b=307+k*1.2
    poly([(a,b),(a+4,b),(a+28,b-10),(a+24,b-11)],'#776a50')
for a,b in [(314,317),(340,308),(588,284),(606,280)]:
    poly([(a-2,b-14),(a+2,b-15),(a+3,b+13),(a,b+15)],'#514e40')
# Traveller with travel cloak, satchel, staff and a small strip of dyed lining.
def traveller():
    poly([(267,282),(274,279),(281,286),(277,309),(254,306),(262,294)],'#263838')
    poly([(266,285),(273,289),(268,301),(256,306)],'#4c6460')
    poly([(262,282),(269,281),(276,285),(290,281),(289,284),(277,289)],'#99543d')
    d.ellipse((266,273,274,282),fill='#786b55')
    poly([(260,277),(269,270),(281,276),(272,278)],'#303e39')
    d.line((278,308,288,275),fill='#463d31',width=2)
traveller()
for k in range(13):
    a=r.uniform(-40,140)
    pine(a,460+r.randrange(14),r.uniform(58,145))
def smooth(v):
    v=min(1,max(0,v))
    return v*v*(3-2*v)
frames=[]
for f in range(100):
    t=f/20
    frame=base.copy()
    d=ImageDraw.Draw(frame)
    move=smooth((t-1.48)/1.35)
    bx,by=425+131*move,316-27*move
    for j in range(14):
        age=(t-1.48-j*.073)
        if 0<age<2.25:
            s=smooth(age/2.25)
            ax=425+131*smooth(j*.073/1.35)
            ay=319-27*smooth(j*.073/1.35)
            radius=8+38*s
            tone=tuple(int(a+(b-a)*s) for a,b in zip((100,132,123),(195,201,183)))
            d.arc((ax-radius,ay-radius*.19,ax+radius,ay+radius*.19),4,165,fill=tone)
    poly([(bx-30,by+3),(bx+24,by-12),(bx+32,by-9),(bx-23,by+8)],'#484b3e')
    poly([(bx-31,by),(bx+23,by-15),(bx+32,by-11),(bx-23,by+4)],'#918268')
    d.line((bx-25,by+1,bx+23,by-12),fill='#bcaa83')
    # A contraction at the hand opens into long, broken, directional ink strokes.
    for j in range(22):
        u=(t-.65-j*.024)/.85
        if 0<u<1:
            ease=u*u
            px=285+140*ease
            py=282+32*ease+math.sin(u*4+j*.8)*(1-u)*10
            length=2+37*math.sin(math.pi*u)**2
            poly([(px,py),(px-length,py-length*.20-1),(px-length*.35,py-length*.08+1)],['#a85a3f','#cf9161','#f2d8a0'][j%3])
    frames.append(frame)
frames[29].save(out/'crossing.png')
palette=frames[29].quantize(colors=224)
frames=[im.quantize(palette=palette,dither=Image.Dither.NONE) for im in frames]
frames[0].save(out/'crossing.gif',save_all=True,append_images=frames[1:],duration=50,loop=0,optimize=True)
