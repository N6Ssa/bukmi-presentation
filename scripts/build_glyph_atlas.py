# -*- coding: utf-8 -*-
"""Export all 69 supported characters as exact, consistently scaled SVG paths."""
from pathlib import Path
import json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
r=Path(__file__).resolve().parents[1]
font=TTFont(r/'fonts/bukmi.ttf');gs=font.getGlyphSet();cmap=font.getBestCmap()
existing={g['char']:g for g in json.loads((r/'assets/alphabet-system-data.json').read_text())['glyphs']}
items=[]
for script,chars in [('cyrillic','АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'),('latin','ABCDEFGHIJKLMNOPQRSTUVWXYZ'),('digits','0123456789')]:
 for ch in chars:
  if ch in existing:path=existing[ch]['path']
  else:
   glyph=gs[cmap[ord(ch)]];bp=BoundsPen(gs);glyph.draw(bp);x0,y0,x1,y1=bp.bounds;scale=150/(y1-y0)
   pen=SVGPathPen(gs);glyph.draw(TransformPen(pen,(scale,0,0,-scale,140-(x0+x1)*scale/2,45+y1*scale)));path=pen.getCommands()
  items.append(dict(char=ch,script=script,code=f'U+{ord(ch):04X}',path=path))
assert len(items)==69
(r/'assets/glyph-data.js').write_text('const BUKMI_GLYPHS='+json.dumps(items,ensure_ascii=False,separators=(',',':'))+';\n')
print('Exported',len(items),'glyphs')
