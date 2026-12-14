# -*- coding: utf-8 -*-
"""Build the animated alphabet from the author's font and original modules.
Dependencies: fonttools, shapely. Shapely is only needed when regenerating assets;
the published site is plain HTML/SVG/JS and has no runtime dependencies.
Every assembled color region is intersected with the original glyph outline.
"""
from pathlib import Path
import json, math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.basePen import BasePen
from fontTools.svgLib.path import parse_path
from shapely.geometry import Polygon, box, Point
from shapely.ops import unary_union
from shapely import affinity
from alphabet_parts import parts
from motion_geometry import prepare_source, build_motion

root=Path(__file__).resolve().parents[1]
font=TTFont(root/'fonts/bukmi.ttf'); gs=font.getGlyphSet(); cmap=font.getBestCmap()
forms=[
 dict(id='curve',name='Изгиб',color='#8c9daa',view='0 0 190 195',path='M15 5 Q15 0 26 0 L67 1 Q78 1 78 15 L77 119 Q77 124 82 125 L122 83 Q128 77 135 83 L169 111 Q180 121 171 130 L132 168 Q116 183 89 184 Q47 186 25 159 Q12 141 12 111 Z',description='Поворачиваем и отражаем; развиваем округлые части.'),
 dict(id='dot',name='Точка',color='#d4b947',view='0 0 100 100',path='M49 8 C78 7 91 19 91 48 C91 77 79 90 49 90 C20 90 8 77 8 49 C8 20 20 8 49 8 Z',description='Уменьшаем и повторяем в Ё, Й, I и J.'),
 dict(id='straight',name='Ровный штрих',color='#e68d51',view='0 0 85 185',path='M16 0 H63 Q77 0 77 15 V164 Q77 180 62 180 H16 Q2 180 2 165 V15 Q2 0 16 0 Z',description='Растягиваем в опоры и перекладины.'),
 dict(id='organic',name='Мягкий штрих',color='#b7d1e4',view='0 0 85 185',path='M17 3 Q34 -2 58 2 Q79 3 80 22 L78 158 Q80 178 65 179 Q48 176 28 180 Q4 181 4 159 L5 34 Q5 8 17 3 Z',description='Меняем пропорции, изгибаем и уточняем контур.'),
]
form_by_id={v['id']:v for v in forms}
arch_path='M8 77 Q28 6 94 3 Q156 4 181 77 Q185 86 177 91 L120 125 Q112 130 106 120 L94 98 L81 121 Q75 130 67 124 L11 91 Q3 88 8 77 Z'

class FlattenPen(BasePen):
 def __init__(self):super().__init__(None);self.rings=[];self.points=[]
 def _moveTo(self,p):self.points=[p]
 def _lineTo(self,p):self.points.append(p)
 def _qCurveToOne(self,c,end):
  start=self._getCurrentPoint();n=max(8,math.ceil((math.dist(start,c)+math.dist(c,end))/1.8))
  for i in range(1,n+1):
   t=i/n;u=1-t;self.points.append((u*u*start[0]+2*u*t*c[0]+t*t*end[0],u*u*start[1]+2*u*t*c[1]+t*t*end[1]))
 def _curveToOne(self,c1,c2,end):
  start=self._getCurrentPoint();n=max(12,math.ceil((math.dist(start,c1)+math.dist(c1,c2)+math.dist(c2,end))/1.8))
  for i in range(1,n+1):
   t=i/n;u=1-t;self.points.append((u**3*start[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t**3*end[0],u**3*start[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t**3*end[1]))
 def _closePath(self):
  if len(self.points)>2:self.rings.append(self.points)
  self.points=[]
 def _endPath(self):self._closePath()

def geometry(path):
 pen=FlattenPen();parse_path(path,pen);result=Polygon()
 for ring in pen.rings:result=result.symmetric_difference(Polygon(ring).buffer(0))
 return result.buffer(0)
def polygons(g):
 if g.is_empty:return []
 if g.geom_type=='Polygon':return [g]
 return [p for item in g.geoms for p in polygons(item)] if hasattr(g,'geoms') else []
def polygon_path(g):
 out=[]
 for poly in polygons(g):
  for ring in [poly.exterior,*poly.interiors]:
   pts=list(ring.coords)[:-1];out.append('M'+'L'.join(f'{x:.3f} {y:.3f}' for x,y in pts)+'Z')
 return ''.join(out)
def samples(ring,n=96):
 pts=[[round(ring.interpolate(i/n,normalized=True).x,3),round(ring.interpolate(i/n,normalized=True).y,3)] for i in range(n)]
 area=sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n))
 if area<0:pts.reverse()
 start=min(range(n),key=lambda i:(round(pts[i][1],1),pts[i][0]));return pts[start:]+pts[:start]
for form in forms:
 shape=geometry(form['path']);form['samples']=samples(shape.exterior)
 form['bounds']=list(shape.bounds)
 motion=prepare_source(form['samples'],shape.bounds)
 form['motionPoints']=motion['points'];form['motionSize']=motion['size']

recipes={
 'А':'Два изгиба отражаем навстречу друг другу. Верх округляем, середину связываем поперечным штрихом; снизу оставляем узкий просвет.',
 'Б':'Разворачиваем изгибы в верхнюю и нижнюю части. Справа расширяем мягкий штрих и прорезаем короткий горизонтальный просвет.',
 'В':'Изгибы собираем друг над другом. Вытягиваем левую сторону, усиливаем середину и раскрываем два диагональных среза справа.',
 'Г':'Верхний поворот соединяем с вертикальной опорой. Растягиваем верхний штрих вправо, а наружный угол смягчаем.',
 'Д':'Зеркальные изгибы дают округлый верх и две опоры. Внизу растягиваем штрих в широкое основание.',
 'Е':'Из двух поворотов собираем округлую массу. Слева вытягиваем мягкий штрих; справа убираем две небольшие части.',
 'Ё':'Повторяем построение Е. Исходную точку уменьшаем и дублируем над верхним контуром.',
 'Ж':'Отражаем изгибы, расширяем округлую основу и связываем её перекладиной. Симметричные вырезы задают ритм по краям.',
 'З':'Верхний и нижний изгибы разворачиваем навстречу друг другу. Середину сжимаем, справа сохраняем широкое скругление.',
 'И':'Два изгиба разворачиваем в противоположные стороны. Верхний правый и нижний левый штрихи усиливаем; края уточняем вырезами.',
 'Й':'Сохраняем основу И. Точку уменьшаем, округляем и ставим отдельно над верхней выемкой.',
 'К':'Слева вытягиваем ровный штрих. Два изгиба разворачиваем вправо, соединяем в середине и уточняем верхнюю и нижнюю выемки.',
 'Л':'Изгибом формируем левую опору и округлый верх. Справа растягиваем штрих до общей линии основания.',
 'М':'Изгибы отражаем относительно центра. Верх расширяем, средний штрих вытягиваем вниз; три выемки разделяют массивный силуэт.',
 'Н':'Зеркальные изгибы связываем широкой серединой. Сверху и снизу убираем небольшие части, сохраняя обе опоры целиком.',
 'О':'Два изгиба соединяем в замкнутый округлый силуэт. Выравниваем массу и смягчаем переходы; внутреннего просвета здесь нет.',
 'П':'Две опоры связываем широким округлым верхом. Нижний просвет разделяет их, не обрывая линии основания.',
 'Р':'Поворот расширяем в верхнюю часть, нижний штрих вытягиваем в опору. Правую сторону завершаем диагональным срезом.',
 'С':'Два изгиба разворачиваем навстречу друг другу. Справа раскрываем клиновидный просвет, сохраняя округлый внешний силуэт.',
 'Т':'Один ровный штрих поворачиваем и растягиваем в перекладину. Второй вытягиваем вниз; место соединения смягчаем.',
 'У':'Изгиб разворачиваем к основанию, верх расширяем мягким штрихом. Уточняем верхнюю выемку и левый горизонтальный срез.',
 'Ф':'Два изгиба отражаем в широкий овал. Через центр проводим ровный штрих и оставляем его выступы сверху и снизу.',
 'Х':'Два штриха поворачиваем навстречу друг другу. Изгибами смягчаем края, а встречные вырезы подчёркивают середину.',
 'Ц':'Изгиб разворачиваем в округлое основание. Справа вытягиваем штрих и сохраняем характерный выступ у нижнего края.',
 'Ч':'Отражённый изгиб образует левую чашу. Справа вытягиваем штрих до основания, сверху уточняем небольшую выемку.',
 'Ш':'Два изгиба отражаем в широкую нижнюю чашу. По краям вытягиваем штрихи; верх разделяем двумя выемками.',
 'Щ':'Расширяем построение Ш и сохраняем верхние выемки. Правый край продолжаем в отдельный нижний выступ.',
 'Ъ':'Верхний штрих растягиваем влево. Изгибом собираем нижнюю часть, переход между ними смягчаем.',
 'Ы':'Изгиб собираем в левую часть. Справа отдельно вытягиваем ровный штрих, сохраняя межэлементный просвет.',
 'Ь':'Вертикаль соединяем с нижним изгибом. Ширину нижней части увеличиваем, а наружный переход округляем.',
 'Э':'Отражаем округлую основу С. Просвет раскрываем слева, середину усиливаем коротким встречным выступом.',
 'Ю':'Два изгиба соединяем в округлую правую часть. Слева добавляем широкий вертикальный штрих и связываем детали.',
 'Я':'Верхний изгиб разворачиваем, справа вытягиваем опору. Нижнюю левую часть завершаем диагональным срезом.',
 'D':'Слева вытягиваем вертикальный штрих, справа соединяем два изгиба. Верх и низ сохраняем широкими и округлыми.',
 'F':'Верхний изгиб соединяем с вертикалью. Середину уточняем коротким выступом, а правый край — диагональным срезом.',
 'G':'Разворачиваем два изгиба в округлую основу. Справа раскрываем просвет и достраиваем нижний выступ.',
 'I':'Мягкий штрих вытягиваем в основную часть. Точку уменьшаем и ставим отдельно у её верхнего левого края.',
 'J':'Изгиб отражаем в нижний поворот, правый штрих вытягиваем вверх. Уменьшенную точку располагаем отдельно слева.',
 'L':'Изгиб соединяет вертикаль с основанием. Нижний штрих растягиваем вправо, наружный угол округляем.',
 'R':'Изгиб расширяем в верхнюю часть. Левую опору вытягиваем вниз, нижнюю правую часть разворачиваем по диагонали.',
 'S':'Два изгиба поворачиваем в противоположные стороны. Соединяем их через середину и уточняем диагональные окончания.',
 'U':'Зеркальные изгибы соединяем в нижнюю чашу. По краям вытягиваем опоры и выравниваем верхнюю линию.',
 'Z':'Два изгиба собираем в противоположных направлениях. Края вытягиваем штрихами и уточняем встречные боковые выемки.',
}
for lat,cyr in {'A':'А','B':'В','C':'С','E':'С','H':'Н','K':'К','M':'М','N':'И','O':'О','P':'Р','Q':'Ц','T':'Т','V':'Ш','W':'Ш','X':'Х','Y':'Я'}.items():recipes[lat]=recipes[cyr]

recipes['E']='Два изгиба соединяем в округлую основу. Справа раскрываем клиновидный просвет, в середине сохраняем короткий выступ.'
recipes['V']='Два изгиба отражаем в округлую нижнюю чашу. Опоры вытягиваем вверх, а верхнюю линию разделяем одной выемкой.'
metrics=dict(canvasWidth=280,canvasHeight=215,bodyTop=45,bodyHeight=150,baseline=195)
curve_d_path='M50 0 C27 0 9 23 9 55 L9 96 Q9 100 16 100 H33 Q40 100 40 95 L40 27 Q40 21 44 26 L50 34 Z'
meta=[];checks=[]
def glyph_body(path,ch):
 sub=['M'+v for v in path.split('M') if v]
 return sub[-1] if ch=='Ё' else ''.join(sub[:-1]) if ch in 'ЙIJ' else path
def make_glyph(ch):
 glyph=gs[cmap[ord(ch)]]
 raw_pen=SVGPathPen(gs);glyph.draw(raw_pen);raw=raw_pen.getCommands()
 raw_body=BoundsPen(None);parse_path(glyph_body(raw,ch),raw_body)
 rx0,ry0,rx1,ry1=raw_body.bounds
 full=BoundsPen(gs);glyph.draw(full);x0,y0,x1,y1=full.bounds
 # One cap height for every main body, with isotropic scaling. Diacritics are
 # excluded from that measurement and keep their original position above it.
 s=metrics['bodyHeight']/(ry1-ry0);w=(x1-x0)*s
 pen=SVGPathPen(gs)
 glyph.draw(TransformPen(pen,(s,0,0,-s,(metrics['canvasWidth']-w)/2-x0*s,metrics['baseline']+ry0*s)))
 path=pen.getCommands();body_path=glyph_body(path,ch)
 body_pen=BoundsPen(None);parse_path(body_path,body_pen)
 full_pen=BoundsPen(None);parse_path(path,full_pen)
 bx0,by0,bx1,by1=body_pen.bounds;bw=bx1-bx0;bh=by1-by0
 assert abs(by0-metrics['bodyTop'])<.000001 and abs(by1-metrics['baseline'])<.000001,ch
 assert full_pen.bounds[0]>=0 and full_pen.bounds[2]<=metrics['canvasWidth'],ch
 ink=geometry(path);body=geometry(body_path);dots=ink.difference(body)
 def normal(g):return affinity.translate(affinity.scale(g,xfact=bw/100,yfact=bh/100,origin=(0,0)),bx0,by0)
 windows=[];orange=[];blue=[];grey=[]
 for kind,x,y,pw,ph,angle,mirror in parts[ch]:
  if kind=='cutout':windows.append(normal(box(x,y,x+pw,y+ph)));continue
  if kind=='straight':
   radius=min(pw,ph)*.09;g=box(radius,radius,pw-radius,ph-radius).buffer(radius,resolution=12)
  elif kind=='arch':g=affinity.scale(geometry(arch_path),xfact=pw/190,yfact=ph/135,origin=(0,0))
  elif kind=='softbar':
   source=geometry(forms[3]['path']);sx0,sy0,sx1,sy1=source.bounds
   g=affinity.scale(affinity.translate(source,-sx0,-sy0),xfact=pw/(sx1-sx0),yfact=ph/(sy1-sy0),origin=(0,0))
  elif kind=='curve':g=affinity.scale(geometry(forms[0]['path']),xfact=pw/190,yfact=ph/195,origin=(0,0))
  elif kind=='curve-d':
   source=geometry(curve_d_path)
   g=affinity.scale(source,xfact=pw/100,yfact=ph/100,origin=(0,0))
  elif kind=='arch-d':
   source=geometry('M14 25 C25 5 39 0 50 0 C65 0 78 10 86 25 Q89 29 85 33 L69 48 Q66 52 62 49 L50 33 L38 49 Q34 52 31 48 L15 33 Q11 30 14 25 Z')
   g=affinity.scale(source,xfact=pw/100,yfact=ph/100,origin=(0,0))
  elif kind=='curve-a':
   source=geometry('M50 0 C22 0 0 27 0 56 L0 96 Q0 100 8 100 H35 Q43 100 43 94 L41 28 Q41 21 45 26 L50 33 Z')
   g=affinity.scale(source,xfact=pw/100,yfact=ph/100,origin=(0,0))
  else:continue
  if mirror:g=affinity.scale(g,xfact=-1,yfact=1,origin=(pw/2,ph/2))
  g=affinity.rotate(g,angle,origin=(pw/2,ph/2));g=affinity.translate(g,x,y)
  (orange if kind=='straight' else grey if kind in ('curve','curve-a','curve-d') else blue).append(normal(g))
 extra_windows={
  'Б':[(55,8,50,35)],'З':[(-5,25,48,55),(75,30,30,40)],
  'П':[(30,65,35,40)],'Р':[(55,40,50,40)],'У':[(-5,52,40,25)],
  'Я':[(-5,40,50,55)],'E':[(55,28,48,45)],
  'G':[(50,30,55,50)],'N':[(38,-5,30,45),(12,65,35,40)],
  'P':[(55,40,50,40)],'Q':[(52,65,45,40)],'Y':[(-5,20,45,60)],
  'Z':[(-5,20,35,35),(65,50,40,40)]}
 for x,y,pw,ph in extra_windows.get(ch,[]):windows.append(normal(box(x,y,x+pw,y+ph)))
 gaps=body.convex_hull.difference(body);cut_polys=[]
 for gap in polygons(gaps):
  if gap.area>body.area*.0025 and any(gap.intersection(win).area>gap.area*.1 for win in windows):cut_polys.append(gap)
 edge_window=unary_union(windows).buffer(max(bw,bh)*.015) if windows else Polygon()
 cuts=(unary_union(cut_polys).intersection(edge_window) if cut_polys else Polygon());stock=body.union(cuts)
 inner_edge=cuts.buffer(2).intersection(body).intersection(edge_window)
 straight=stock.intersection(unary_union(orange)).buffer(0) if orange else Polygon()
 organic=stock.intersection(unary_union(blue)).buffer(0) if blue else Polygon()
 # Retain overlapping source contours instead of cutting them into bands.
 # Any contour refinement needed for complete ink coverage is united with a
 # grey source piece; all drawings are ultimately clipped by the font itself.
 grouped=[('curve',stock.intersection(g).buffer(0)) for g in grey if stock.intersection(g).area>.01]
 residual=stock.difference(unary_union([straight,organic,*[g for _,g in grouped]])).buffer(0)
 if residual.area>.00001 and ch!='Д':
  if grouped:
   i=max(range(len(grouped)),key=lambda i:grouped[i][1].area)
   grouped[i]=('curve',grouped[i][1].union(residual))
  else:straight=straight.union(residual)
 regions=[]
 if not organic.is_empty:
  remaining=organic
  for guide in blue:
   piece=remaining.intersection(guide)
   if piece.area>.01:grouped.append(('organic',piece));remaining=remaining.difference(piece)
  if remaining.area>.00001:
   idx=next((i for i in range(len(grouped)-1,-1,-1) if grouped[i][0]=='organic'),None)
   if idx is not None:grouped[idx]=('organic',grouped[idx][1].union(remaining))
   else:grouped.append(('organic',remaining))
 if not straight.is_empty:
  remaining=straight
  for guide in orange:
   piece=remaining.intersection(guide)
   if piece.area>.01:grouped.append(('straight',piece));remaining=remaining.difference(piece)
  if remaining.area>.00001:
   idx=next((i for i in range(len(grouped)-1,-1,-1) if grouped[i][0]=='straight'),None)
   if idx is not None:grouped[idx]=('straight',grouped[idx][1].union(remaining))
   else:grouped.append(('straight',remaining))
 grouped.extend(('dot',p) for p in polygons(dots))
 if ch=='Б':grouped.sort(key=lambda item:{'organic':0,'curve':1,'straight':2,'dot':3}[item[0]])
 kind_index={}
 for kind,piece in grouped:
  i=kind_index.get(kind,0);kind_index[kind]=i+1
  guides=[v for v in parts[ch] if v[0]==('arch' if kind=='organic' else kind)]
  guide=guides[min(i,len(guides)-1)] if guides else ('',0,0,100,100,0,False)
  entry=dict(kind=kind,opacity=({'curve':.84,'organic':.60,'straight':.80}.get(kind,.98) if ch=='Д' else {'curve':.65,'organic':.68,'straight':.76}.get(kind,.98)),path=polygon_path(piece),rings=[samples(r) for poly in polygons(piece) for r in [poly.exterior,*poly.interiors]],bounds=[round(v,3) for v in piece.bounds],angle=guide[5],mirror=guide[6])
  if ch=='Д' and kind=='curve':
   outline_pen=SVGPathPen(None);matrix=(bw/100 if i==0 else -bw/100,0,0,bh/100,bx0 if i==0 else bx0+bw,by0)
   parse_path(curve_d_path.rstrip(' Z'),TransformPen(outline_pen,matrix))
   entry['outlinePath']=outline_pen.getCommands()
  if ch in 'АБВГДЁ':
   source_form=form_by_id[kind]
   try:entry['motion']=build_motion({'points':source_form['motionPoints'],'size':source_form['motionSize']},piece.intersection(ink),samples)
   except ValueError as error:raise ValueError((ch,kind,str(error))) from error
  regions.append(entry)
 colored=unary_union([g for _,g in grouped]);exposed=ink.difference(colored)
 if ch=='Д':
  core=Point(bx0+bw*.5,by0+bh*.50)
  assert ink.contains(core) and not colored.covers(core),'D must retain its black central ink'
  assert straight.covers(Point(bx0+bw*.5,by0+bh*.85)),'D must have a broad bottom bar'
 covered=colored.union(ink) if ch=='Д' else colored;error=covered.symmetric_difference(ink.union(cuts)).area
 assert error<.01,(ch,error)
 # Verify the full lower contour is included, for every letter rather than A.
 bottom=body.intersection(box(bx0,by1-bh*.25,bx1,by1+1));missing=bottom.difference(covered).area
 assert missing<.001,(ch,'missing foot',missing)
 features=[v['id'] for v in forms if any(r['kind']==v['id'] for r in regions)]
 item=dict(char=ch,code=str(ord(ch)),path=path,body=body_path,baseInk=('#121413' if ch=='Д' else None),bounds=[round(v,6) for v in full_pen.bounds],bodyBounds=[round(v,6) for v in body_pen.bounds],regions=regions,features=features,cuts=polygon_path(cuts),cutEdge=polygon_path(inner_edge),recipe=recipes[ch],hasCuts=bool(cut_polys))
 meta.append(item);checks.append(dict(char=ch,coverageError=round(error,7),missingLowerContour=round(missing,7),bodyTop=round(by0,6),baseline=round(by1,6),bodyHeight=round(bh,6),exposedInkArea=round(exposed.area,6)))
 key=f'atlas-g-{ord(ch):04x}'
 overlays=''.join(f'<path class="component component-{r["kind"]}" fill="{form_by_id[r["kind"]]["color"]}" opacity="{r["opacity"]}" d="{r["path"]}" stroke="{"none" if ch=="Д" and r["kind"]=="curve" else "#34453f"}" stroke-width=".35" stroke-opacity=".5" fill-rule="evenodd"/>' for r in regions)
 overlays+=''.join(f'<path d="{r.get("outlinePath",r["path"])}" fill="none" stroke="#34453f" stroke-width=".4" stroke-opacity=".45"/>' for r in regions)
 if not cuts.is_empty:overlays+=f'<path class="component component-cutout" fill="#d58db2" d="{polygon_path(inner_edge)}"/>'
 # Clip all finished schematics by the actual font path: even a rounding epsilon
 # cannot leave colored material outside a glyph.
 return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 215" aria-hidden="true"><defs><clipPath id="{key}"><path d="{path}"/></clipPath></defs><path class="glyph-base" d="{path}" fill="{item["baseInk"] or "#193e32"}"/><g class="clipped-construction" clip-path="url(#{key})">{overlays}</g></svg>'

def source_svg(form):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{form["view"]}" aria-hidden="true"><path fill="{form["color"]}" d="{form["path"]}"/></svg>'
sources='<div class="fallback-sources">'+''.join(f'<figure aria-label="{form["name"]}">{source_svg(form)}</figure>' for form in forms)+'</div>'
alphabets=''
for name,chars in [('Кириллица','АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'),('Латиница','ABCDEFGHIJKLMNOPQRSTUVWXYZ')]:
 alphabets+=f'<div class="fallback-alphabet"><h3>{name}</h3><div class="fallback-glyphs">'
 for ch in chars:alphabets+=f'<div aria-label="Буква {ch}">{make_glyph(ch)}</div>'
 alphabets+='</div></div>'
fallback=sources+'<p class="story-fallback-note">Повторяем исходные элементы, меняем их масштаб и направление, соединяем и уточняем силуэт. Вырезы выделены розовым; цветные части показывают роль форм во всём алфавите.</p>'+alphabets
section=(root/'scripts/alphabet-story.html').read_text().replace('{{FALLBACK}}',fallback).rstrip()
p=root/'index.html';page=p.read_text();a=page.index('<section class="section foundations"');b=page.index('</section>',a)+10
while b<len(page) and page[b] in '\r\n':b+=1
page=page[:a]+section+page[b:]
css=(root/'assets/alphabet-system.css').read_text()
a=page.find('/* Scroll story:')
if a<0:a=page.index('.source-form-grid{')
b=page.index('</style>',a);page=page[:a]+css+page[b:]
import re
page=re.sub(r'assets/alphabet-system.js(?:\?v=[^"\s]+)?','assets/alphabet-system.js?v=10',page)
p.write_text(page)
for form in forms:form['bounds']=list(geometry(form['path']).bounds)
# Publish matched motion contours for source copies, plus exact vector paths
# for the landing masks. Omit unused generation samples and full polygon rings.
data={'metrics':metrics,'forms':[{k:v for k,v in form.items() if k!='samples'} for form in forms],
      'glyphs':[{k:([{rk:rv for rk,rv in r.items() if rk!='rings'} for r in v] if k=='regions' else v) for k,v in item.items() if k not in ('recipe','body','features','hasCuts')} for item in meta]}
behavior=(root/'scripts/alphabet-system-behavior.js').read_text()
(root/'assets/alphabet-system.js').write_text('const BUKMI_SYSTEM='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n'+behavior)
(root/'assets/alphabet-system-data.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
(root/'assets/alphabet-system-validation.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2))
print('Built scroll story with',len(meta),'complete glyphs. All silhouette and lower-contour checks passed.')
