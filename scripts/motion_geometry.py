"""Match source and destination contours without self-intersections.
The browser only interpolates these prevalidated contours; final glyph paths
remain untouched. All coordinates here are normalized to a uniform size.
"""
import math
from shapely.geometry import Polygon


def prepare_source(points, bounds):
    x0,y0,x1,y1=bounds
    cx,cy=(x0+x1)/2,(y0+y1)/2
    size=max(x1-x0,y1-y0)
    return {'points':[[round((x-cx)/size,7),round((y-cy)/size,7)] for x,y in points], 'size':size}


def polygon_list(g):
    if g.is_empty:return []
    if g.geom_type=='Polygon':return [g]
    return [p for child in getattr(g,'geoms',[]) for p in polygon_list(child)]


def build_motion(source, target, sample):
    polygons=sorted(polygon_list(target), key=lambda p:p.area, reverse=True)
    if not polygons:return []
    assert Polygon(source['points']).is_valid, 'invalid source contour'
    # Tiny contour-refinement fragments are completed by the exact vector
    # during docking. Larger disconnected pieces receive their own copy.
    pieces=[p for p in polygons if p.area>=max(.8,target.area*.018)]
    if not pieces:pieces=polygons[:1]
    result=[]
    src=source['points'];n=len(src)
    for poly in pieces:
        x0,y0,x1,y1=poly.bounds
        cx,cy=(x0+x1)/2,(y0+y1)/2;size=max(x1-x0,y1-y0)
        target_points=[((x-cx)/size,(y-cy)/size) for x,y in sample(poly.exterior,n)]
        # Extremely thin clipping remnants are completed by the exact vector.
        # They must not turn a full source figure into a flickering sliver.
        if not Polygon(target_points).is_valid or Polygon(target_points).area<.0001:continue
        candidates=[]
        for shift in range(n):
            ordered=target_points[shift:]+target_points[:shift]
            cross=sum(s[0]*t[1]-s[1]*t[0] for s,t in zip(src,ordered))
            dot=sum(s[0]*t[0]+s[1]*t[1] for s,t in zip(src,ordered))
            angle=math.atan2(cross,dot);c,s=math.cos(angle),math.sin(angle)
            inv=[(round(x*c+y*s,7),round(-x*s+y*c,7)) for x,y in ordered]
            cost=sum((a[0]-b[0])**2+(a[1]-b[1])**2 for a,b in zip(src,inv))/n+abs(angle)*.0001
            candidates.append((cost,angle,inv))
        candidates.sort(key=lambda v:v[0])
        chosen=None
        for cost,angle,points in candidates:
            valid=True;minimum=float('inf')
            for k in range(101):
                t=k/100
                ring=[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for a,b in zip(src,points)]
                shape=Polygon(ring)
                if not shape.is_valid or shape.area<.0001:
                    valid=False;break
                minimum=min(minimum,shape.area)
            if valid:
                chosen=(angle,points,minimum);break
        if chosen is None:
            raise ValueError(('No simple source-to-part contour match',poly.area,len(poly.interiors),Polygon(target_points).is_valid))
        angle,points,minimum=chosen;c,s=math.cos(angle),math.sin(angle)
        # Interior cut details are revealed by the exact landing mask. They
        # should not grow outside the sampled outline of a moving source copy.
        holes=[]
        result.append({'points':[[round(x,7),round(y,7)] for x,y in points],
                       'center':[round(cx,6),round(cy,6)],'size':round(size,6),
                       'angle':round(angle,7),'holes':holes,
                       'checkedFrames':101,'minimumArea':round(minimum,7)})
    return result
