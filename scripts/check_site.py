# -*- coding: utf-8 -*-
"""Check local links, supported characters and the author's corrected O."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json,re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
root=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
 def __init__(self):super().__init__();self.ids=[];self.links=[]
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs)
  if 'id' in attrs:self.ids.append(attrs['id'])
  for key in ('src','href'):
   if key in attrs:self.links.append(attrs[key])
p=Page();p.feed((root/'index.html').read_text())
assert len(p.ids)==len(set(p.ids)),'Duplicate HTML IDs'
for link in p.links:
 u=urlsplit(link)
 if u.scheme or u.netloc:continue
 if u.path:assert (root/unquote(u.path)).is_file(),link
 elif u.fragment:assert u.fragment in p.ids,link
for sheet in ['site.css','alphabet-system.css']:
 for url in re.findall(r'url\([\'"]?([^\)\'\"]+)',(root/'assets'/sheet).read_text()):
  if url.startswith('data:') or unquote(url).startswith('#'):continue
  assert (root/'assets'/unquote(urlsplit(url).path)).is_file(),url
raw=(root/'assets/glyph-data.js').read_text();glyphs=json.loads(raw.removeprefix('const BUKMI_GLYPHS=').rstrip(';\n'))
expected='АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
assert ''.join(g['char'] for g in glyphs)==expected
assert len(set(g['code'] for g in glyphs))==69
f=TTFont(root/'fonts/bukmi.ttf');gs=f.getGlyphSet();cmap=f.getBestCmap()
def path(ch):
 p=SVGPathPen(gs);gs[cmap[ord(ch)]].draw(p);return p.getCommands()
assert path('O')==path('О'),'Latin O must match Cyrillic О'
assert all(ord(c) in cmap for c in expected)
checks=json.loads((root/'assets/alphabet-system-validation.json').read_text())
assert len(checks)==59
assert all(c['bodyTop']==45 and c['baseline']==195 and c['bodyHeight']==150 and c['missingLowerContour']<.001 for c in checks)
print('PASS: local assets/anchors; 69 supported characters; O/О contours; 59 complete, aligned letter bodies')
