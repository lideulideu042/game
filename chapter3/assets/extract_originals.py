"""Reproduce chapter3 crops using Pillow; no generated or repainted character pixels."""
from PIL import Image, ImageDraw
from pathlib import Path
from collections import deque
import json,hashlib
root=Path(__file__).resolve().parent.parent;out=root/'assets';S=Image.open(root/'originals/62a13278-937f-483d-b1a3-7d4f2546dbeb.png').convert('RGBA');D=Image.open(root/'originals/4dac1fa0-f659-45b1-9ed6-fb29a88c4509.png').convert('RGBA');records=[]
def save(im,path,source,rect):
 p=out/path;p.parent.mkdir(parents=True,exist_ok=True);im.save(p);records.append({'file':'assets/'+str(path),'source':'originals/'+source,'crop':rect})
def teacher_sprite(path, rect):
    # The dotted contour is open. Treat the warm fur as foreground as well
    # as the line art, so the outside fill stops in the gaps between dots.
    im = S.crop(rect)
    w, h = im.size
    mask = Image.new("L", im.size)
    for y in range(12, h - 4):
        for x in range(w):
            r, g, b, _ = im.getpixel((x, y))
            if min(r, g, b) < 175 or max(r, g, b) - min(r, g, b) > 17:
                mask.putpixel((x, y), 255)
    # Enclosed areas such as the white scarf must stay fully opaque.
    ImageDraw.floodfill(mask, (0, 0), 128)
    im.putalpha(mask.point(lambda a: 0 if a == 128 else 255))
    bbox = im.getbbox()
    save(im.crop(bbox), Path(path), '62a13278-937f-483d-b1a3-7d4f2546dbeb.png', rect)
    records[-1].update(trim=bbox, mask="outside only, preserve fur and enclosed areas")

def sprite(path,r):
 im=S.crop(r);px=im.load();w,h=im.size;seen=set();q=deque()
 def bg(x,y):
  r,g,b,a=px[x,y];return min(r,g,b)>110 and max(r,g,b)-min(r,g,b)<115
 for x in range(w):
  for y in [0,h-1]:
   if bg(x,y):q.append((x,y));seen.add((x,y))
 for y in range(h):
  for x in [0,w-1]:
   if bg(x,y):q.append((x,y));seen.add((x,y))
 while q:
  x,y=q.popleft();rr,gg,bb,_=px[x,y];px[x,y]=(rr,gg,bb,0)
  for xx,yy in [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]:
   if 0<=xx<w and 0<=yy<h and (xx,yy) not in seen and bg(xx,yy):seen.add((xx,yy));q.append((xx,yy))
 bbox=im.getbbox();assert bbox;im=im.crop(bbox);save(im,Path(path),'62a13278-937f-483d-b1a3-7d4f2546dbeb.png',r);records[-1]['trim']=bbox
for n,r in {'idle':(100,220,310,423),'walk':(445,218,675,423),'jump':(790,216,998,423),'success':(1120,218,1352,426),'caught':(1460,218,1730,427)}.items():sprite('player/'+n+'.png',r)
for n,r in {'idle':(85,612,330,805),'patrol':(435,612,700,805),'alert':(755,612,1027,805),'chase':(1082,612,1360,805),'caught':(1450,612,1735,805)}.items():teacher_sprite('teacher/'+n+'.png',r)
# Each patch samples unobstructed areas from the same original panel.
# Positions are in source pixels. This removes baked actors and their indicators, without repainting scenery.
# A strip uses the same scanlines as its target. Copy between matching
# vertical grout lines, with no vertical scaling or repeated tile blocks.
def panel(name,r,patches=(),strips=()):
 im=D.crop(r)
 for target,donor in patches:
  tile=im.crop(donor);x1,y1,x2,y2=target
  for y in range(y1,y2,tile.height):
   for x in range(x1,x2,tile.width):im.paste(tile.crop((0,0,min(tile.width,x2-x),min(tile.height,y2-y))),(x,y))
 for x, right, top, bottom, src, end in strips:
  line = im.crop((min(src,end), top, max(src,end), bottom))
  if src > end:
   line = line.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
  if line.width != right-x:
   line = line.resize((right-x, bottom-top), Image.Resampling.BILINEAR)
  if name == "yard":
   # Fade into the original track and snow outside the former silhouette.
   alpha = Image.new("L", (right-x,1))
   alpha.putdata([min(255, 42*min(i+1,right-x-i)) for i in range(right-x)])
   im.paste(line, (x, top), alpha.resize(line.size))
  else:
   im.paste(line, (x, top))
 save(im,Path('maps/'+name+'.png'),'4dac1fa0-f659-45b1-9ed6-fb29a88c4509.png',r)
 records[-1]['original_pixel_patches']=[{'target':a,'donor':b}for a,b in patches]
 if strips:
  records[-1]['aligned_strips'] = [dict(target=[x,t,x2,b],source_x=[u,v]) for x,x2,t,b,u,v in strips]
panel('main',(8,10,552,317),[((175,255,391,303),(155,255,173,303))])
panel('select',(1107,12,1663,316))
panel('rules',(567,12,1089,317))
panel('2f',(8,394,829,624),strips=[
 # Restore the desk legs behind the yellow marks and the alert bubble.
 (402,433,141,151,437,468),
 (594,636,122,151,411,453),
 (353,405,144,151,536,588),
 (352,431,151,160,208,287),
 (352,390,160,212,251,289),
 (390,434,160,212,532,581),
 (587,643,151,160,531,587),
 (582,641,160,170,247,304),
 (582,645,170,214,247,308),
 (645,660,195,212,670,685),
])
panel('1f',(845,394,1663,624),strips=[
 (341,406,155,166,196,270),
 (341,407,166,218,407,473),
 (688,712,132,139,745,721),
 (681,719,139,151,746,784),
 (677,722,151,160,742,787),
 (676,710,160,166,401,435),
 (710,735,160,166,230,255),
 (676,746,166,225,401,471),
])
panel('yard',(8,698,829,932),strips=[
 (386,447,159,165,317,378),
 (376,454,165,193,285,363),
 (376,454,193,198,339,378),
 (381,447,196,233,381,332),
])
panel('management',(847,647,1314,930),[((134,167,215,264),(16,231,87,270))])
panel('success',(1330,645,1663,931))
(out/'sources.json').write_text(json.dumps({'sources':{str(p.relative_to(root).as_posix()):hashlib.sha256(p.read_bytes()).hexdigest() for p in root.glob('originals/*.png')},'assets':records},ensure_ascii=False,indent=2))
