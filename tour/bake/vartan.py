"""Bake a carved panel and a separate ring with an abbreviated dedication.
From tour/, python bake/vartan.py. Inkscape, Noto Serif Armenian, Pillow.
See the sculpture in model/vartanFittings.mjs. The two short lines are
only the identifiable opening words, not a transcription of the ring.
"""
import subprocess,tempfile,math,os
from PIL import Image,ImageFont,ImageDraw,ImageFilter
from pathlib import Path
font='/usr/share/fonts/truetype/noto/NotoSerifArmenian-Regular.ttf'
with tempfile.TemporaryDirectory() as tmp:
 target=Path(tmp)/'vartan.png'
 subprocess.run(['inkscape','bake/vartan.svg','-w','1536','-o',str(target)],check=True)
 relief=Image.open(target).convert('L').filter(ImageFilter.GaussianBlur(radius=4.5)).resize((321,321),Image.Resampling.LANCZOS)
 Path('model/vartan.dat').write_bytes(relief.tobytes())
# Original inscription runs around the rim in two directions. Use short
# visible excerpts and cut the rest off with small decorative bosses.
S=2440
f=ImageFont.truetype(font,148)
picture=Image.new('L',(S,S),243)
def writing(p,up,start,stop):
 letters=[f.getlength(i)for i in p]
 theta=start
 r=S*.439
 for glyph,m in zip(p,letters):
  a=m*(stop-start)/sum(letters)
  b=theta+a*.5;theta+=a
  if glyph==' ':continue
  x0,y0,x1,y1=f.getbbox(glyph)
  hot=Image.new('L',(x1-x0+4,y1-y0+4),0)
  ImageDraw.Draw(hot).text((2-x0,2-y0),glyph,255,font=f)
  w=round(a*r*.865)
  target=hot.resize((max(6,w),141),Image.Resampling.LANCZOS).rotate(-up*b*180/math.pi,Image.Resampling.BICUBIC,expand=1)
  c=S*.5+r*math.sin(b);v=S*.5-up*r*math.cos(b)
  picture.paste(31,(round(c-target.width/2),round(v-target.height/2)),target)
writing('ՎԱՐԴԱՆ  ՔԱՋ  ՆԱՀԱՏԱԿ',1,-1.031,1.031)
writing('ՎԱՐԴԱԳՈՅՆ  ԱՐԵԱՄԲԴ  ՔՈ',-1,-1.069,1.069)
D=ImageDraw.Draw(picture)
K=S*.5
for l in [-1,1]:
 for a in [1.17,1.283,1.396,1.74,1.853,1.966]:
  x=K+S*.439*l*math.sin(a);y=K+S*.439*math.cos(a)
  D.polygon([(x,y-21),(x-20,y),(x,y+21),(x+20,y)],91)
picture=picture.filter(ImageFilter.GaussianBlur(.79))
picture.convert('RGB').resize((1550,1550),Image.Resampling.LANCZOS).save('assets/varBand.tmp.webp',quality=93,method=6)
os.replace('assets/varBand.tmp.webp','assets/varBand.webp')
