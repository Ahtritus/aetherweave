"""Seeded, offline colour and movement study of Alderwick's bridge."""
from pathlib import Path
import random
import math
import numpy as np
from PIL import Image, ImageDraw

out = Path(__file__).parent
R = random.Random(731)
W,H = 640,360
yy,xx=np.mgrid[:H,:W]
def shore(y):
    return 112+.70*y+21*np.sin(y/37)
def width(y):
    return 120+.24*y+12*np.sin(y/51)
def pigment(c,v=0):
    return tuple(max(0,min(255,int(a+v))) for a in c)
def field(size):
    gen=np.random.default_rng(size)
    return np.asarray(Image.fromarray(gen.integers(0,255,(size,size),dtype='uint8')).resize((W,H),Image.Resampling.BICUBIC))/255-.5
v=field(11)*26+field(39)*14+field(140)*5
dist=np.maximum(shore(yy)-xx,xx-shore(yy)-width(yy))
ground=dist>0
shade=np.clip((dist+4)/21,0,1)
water=np.array([61,137,140])+v[:,:,None]*.48
water+=np.clip((dist+32)/35,0,1)[:,:,None]*[20,21,6]
land=np.array([148,155,83])+v[:,:,None]*1.4
land-=(1-shade[:,:,None])*[60,67,25]
base=Image.fromarray(np.uint8(np.clip(np.where(ground[:,:,None],land,water),0,255)))
d=ImageDraw.Draw(base)
def line(p,c,w=1): d.line(p,fill=c,width=w)
def poly(p,c): d.polygon(p,fill=c)
def oval(x,y,a,b,c): d.ellipse((x-a,y-b,x+a,y+b),fill=c)
def leaf(x,y,a,c):
    poly([(x-a,y),(x-a*.4,y-a*.48),(x+a,y-a*.6),(x+a*.45,y+.2*a)],c)
for _ in range(16000):
    x,y=R.randrange(W),R.randrange(H)
    if ground[y,x]:
        col=base.getpixel((x,y))
        leaf(x,y,R.uniform(1,5),pigment(col,R.choice([-16,-9,5,13,19])))
    elif R.random()<.27:
        line([(x,y),(x+R.uniform(1,12),y)],pigment(base.getpixel((x,y)),R.choice([-7,4,10])))
# Wheel ruts follow the road down to each landing.
for side,points in enumerate([[(-20,284),(60,262),(130,239),(205,219),(242,210)],[(407,169),(460,153),(509,123),(543,60),(595,-10)]]):
    for w,c in [(20,'#90945a'),(16,'#b7a474'),(10,'#c8b386')]:
        line(points,c,w)
    for (ax,ay),(bx,by) in zip(points,points[1:]):
        for _ in range(250):
            k=R.random()
            px=ax+(bx-ax)*k
            py=ay+(by-ay)*k+R.uniform(-6,6)
            line([(px,py),(px+R.randrange(1,5),py-1)],R.choice(['#b7a178','#d2bd91','#c8b78a']))
def tree(x,y,s,autumn):
    shadow=(89,99,68)
    oval(x-5*s,y+1*s,15*s,4*s,shadow)
    wood='#605147'
    line([(x,y),(x-1*s,y-17*s),(x+1*s,y-34*s)],wood,max(1,int(3*s)))
    pal=([(104,78,61),(151,92,57),(190,119,59),(220,157,66),(241,188,90)] if autumn else
         [(57,79,69),(75,99,72),(101,123,77),(138,147,79),(166,165,94)])
    for k in range(9):
        dx,dy=R.uniform(-12,12)*s,R.uniform(-9,7)*s
        cx,cy=x+dx,y-26*s+dy
        line([(x,y-12*s),(cx,cy)],wood,max(1,int(1.5*s)))
        radius=R.uniform(5,10)*s
        oval(cx,cy,radius,radius*.92,pigment(pal[1]))
        for _ in range(100):
            ux,uy=R.uniform(-1,1),R.uniform(-1,1)
            if ux*ux+uy*uy>1: continue
            light=(ux-uy)*1.4+R.uniform(-1,1)+2
            leaf(cx+ux*radius,cy+uy*radius,R.uniform(1,3)*s,pigment(pal[max(0,min(4,int(light)))],R.uniform(-8,8)))
def cottage(x,y,s):
    def pts(coords): return [(x+a*s,y+b*s) for a,b in coords]
    def face(coords,c): poly(pts(coords),c)
    face([(-22,0),(3,5),(27,-5),(28,-10),(0,-14)],'#777e59')
    face([(-22,-21),(0,-15),(0,4),(-22,-2)],'#a99d7b')
    face([(0,-15),(23,-24),(23,-5),(0,4)],'#ead8a5')
    face([(-1,-36),(23,-26),(0,-16)],'#d7bd8f')
    face([(-27,-21),(-13,-40),(11,-35),(-1,-14)],'#944f3c')
    face([(-1,-14),(11,-35),(26,-25),(24,-23),(11,-30),(1,-12)],'#65463b')
    for _ in range(95):
        a,b=R.random(),R.random()
        px,py=-26+24*a+13*b,-22+6*a-17*b
        line(pts([(px,py),(px+R.uniform(.5,3),py+.5)]),R.choice(['#b76845','#cc865b','#854936']))
    for a in [4,16]:
        face([(a,-13-a*.30),(a+4,-14-a*.30),(a+4,-8-a*.30),(a,-7-a*.30)],'#484c43')
    face([(-11,-11),(-6,-10),(-6,2),(-11,1)],'#5a5142')
    face([(-18,-34),(-18,-44),(-14,-43),(-14,-34)],'#9d8972')
scene=[(67,85,1.15,'house'),(466,79,.94,'house'),(512,92,1.14,'house'),(610,118,1.4,'house'),(551,40,.8,'house')]
for _ in range(235):
    x,y=R.randrange(-12,W+20),R.randrange(-5,H+40)
    if shore(y)-14<x<shore(y)+width(y)+17: continue
    if any(abs(y-(284-.31*x))<22 for _ in [0]) and x<258: continue
    if x>380 and abs(x-(645-y*1.40))<32: continue
    if any(abs(x-a)<30 and abs(y-b)<23 for a,b,_,typ in scene if typ=='house'):continue
    scene.append((x,y,R.uniform(.48,1.13)*(0.8+y/520),R.choice(['gold','green','green'])))
for x,y,s,kind in sorted(scene,key=lambda e:e[1]):
    if kind=='house': cottage(x,y,s)
    else: tree(x,y,s,kind=='gold')
# Two broken timber decks run along the same diagonal.
def deck(x,y,n):
    for j in range(n):
        a,b=x+4*j,y-1.12*j
        poly([(a-4,b-5),(a,b-6),(a+9,b+4),(a+5,b+6)],R.choice(['#ba966c','#b28a60','#c3a178']))
        line([(a+5,b+6),(a+9,b+4)],'#684f40',2)
    for j in [1,n-2]:
        for offset in [-4,6]:
            a,b=x+4*j+offset,y-1.12*j+offset*.7
            line([(a,b+4),(a,b-9)],'#5a4c42',3)
            line([(a+1,b-9),(a+1,b-3)],'#c19e76')
deck(218,216,12)
deck(389,171,13)
def person(x,y,coat,reach,hat):
    oval(x-2,y,5,1.5,'#616954')
    line([(x-2,y-7),(x-3,y)],'#443c39',3)
    line([(x+2,y-6),(x+3,y-1)],'#55473e',2)
    poly([(x-3,y-16),(x+2,y-16),(x+4,y-7),(x-6,y-5)],coat)
    line([(x+1,y-14),(x+3+reach,y-10-reach*.65),(x+4+reach,y-11-reach*.65)],coat,3)
    oval(x+4+reach,y-11-reach*.65,1,1,'#dfb581')
    oval(x,y-18,2.4,3,'#b5805e')
    poly([(x-5,y-20),(x-1,y-23),(x+2,y-22),(x+4,y-19)],hat)
    line([(x-3,y-15),(x+2,y-14)],'#e6b269',2)
frames=[]
def ease(z):
    z=max(0,min(1,z))
    return z*z*(3-2*z)
for f in range(100):
    t=f/20
    im=base.copy()
    d=ImageDraw.Draw(im)
    for j in range(65):
        py=(j*53)%H
        px=shore(py)+10+((j*23+t*4)%(width(py)-20))
        if math.sin(t*2+j)>.1:
            line([(px,py),(px+2+3*math.sin(j+t)**2,py)],'#83b9ac')
    u=ease((t-1.47)/1.65)
    x=302+71*u
    y=213-31*u
    tilt=-.26-.13*u+.045*math.sin(t*6)*u*(1-u)
    for j in range(9):
        age=t-1.48-j*.17
        if 0<age<1.55:
            q=ease(j*.17/1.65)
            a,b=297+71*q,216-31*q
            radius=7+age*17
            d.arc((a-radius,b-radius*.3,a+radius,b+radius*.3),10,160,fill='#a7c9b0' if age<.9 else '#75a9a2')
    oval(x-2,y+4,22,3,'#528c85')
    end=(x+22,y+22*tilt)
    for dy,w,c in [(0,8,'#554c42'),(-1,6,'#926a48'),(-3,2,'#c99b67')]:
        line([(x-22,y-22*tilt+dy),(end[0],end[1]+dy)],c,w)
    oval(x-22,y-22*tilt,3.4,4,'#e1b981')
    oval(x-22,y-22*tilt,1.5,2,'#a67b55')
    line([(x+2,y-2),(x+4,y-7),(x+8,y-9)],'#816348',3)
    reach=5*(ease((t-.62)/.45)-ease((t-2.1)/.6))
    person(244,209,'#35596a',reach,'#514343')
    person(403,168,'#9b573e',-1,'#6d5141')
    # The pressure front opens toward the wood, then breaks into spray.
    q=(t-.92)/.57
    if 0<q<1:
        px,py=254+42*q,192+18*q
        for j in range(3):
            rr=3+6*q+j*2
            d.arc((px-rr-j*3,py-rr,px+rr-j*3,py+rr),298,62,fill=['#ffe6ac','#e8cb88','#96b9a3'][j],width=2)
    for j in range(16):
        q=(t-1.44-j*.008)/.56
        if 0<q<1:
            a=282+q*math.cos(j*2.4)*14
            b=216+q*math.sin(j*2.4)*7-38*q*(1-q)
            line([(a,b),(a+1,b-1)],'#f7e5bc')
    frames.append(im.resize((960,540),Image.Resampling.NEAREST))
palette=frames[28].quantize(colors=248)
frames=[p.quantize(palette=palette,dither=Image.Dither.NONE) for p in frames]
frames[0].save(out/'alderwick-push.gif',save_all=True,append_images=frames[1:],duration=50,loop=0,optimize=False)
