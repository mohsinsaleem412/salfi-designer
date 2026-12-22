import json, hashlib, os
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen as RecordingPen
base=os.path.dirname(os.path.abspath(__file__))
urdu="ابپتٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنںوہھےی"
urdu_specific="ٹڈڑےھںپچژگ"
files=["DroidSansArabic.ttf","Gulzar-Regular.ttf","HussainiNastaleeq.ttf","Jomhuria-Regular.ttf","Katibeh-Regular.ttf"]
out=[]
for fn in files:
    p=os.path.join(base,fn)
    magic=open(p,'rb').read(4)
    f=TTFont(p)
    cmap=f.getBestCmap()
    present=[c for c in urdu if ord(c) in cmap]
    missing=[c for c in urdu if ord(c) not in cmap]
    spec_present=[c for c in urdu_specific if ord(c) in cmap]
    # glyph render check: draw Urdu word glyphs via glyphSet pen, count contours/points
    gs=f.getGlyphSet()
    word="اردو"
    drawn={}
    for c in word:
        gname=cmap.get(ord(c))
        if not gname: drawn[c]=None; continue
        pen=RecordingPen(gs); gs[gname].draw(pen)
        drawn[c]={"glyph":gname,"ops":len(pen.value),"width":gs[gname].width}
    def name(i):
        r=f['name'].getDebugName(i); return r
    out.append({
      "file":fn,"bytes":os.path.getsize(p),"sha256":hashlib.sha256(open(p,'rb').read()).hexdigest(),
      "magic_hex":magic.hex(),"flavor":f.flavor,"sfntVersion":repr(f.sfntVersion),
      "family":name(1),"fullName":name(4),"postScript":name(6),"version":name(5),
      "license_nameID13":(name(13) or "")[:300],
      "glyphCount":f['maxp'].numGlyphs,"cmapCodepoints":len(cmap),
      "urdu_present":len(present),"urdu_total":len(urdu),"urdu_missing":missing,
      "urdu_specific_present":spec_present,
      "render_check_word":word,"render_check":drawn,
      "tables":sorted(f.keys())
    })
    print(fn, out[-1]["family"], out[-1]["glyphCount"], f"urdu {len(present)}/{len(urdu)}", "missing", "".join(missing) or "-", "draw", drawn)
json.dump(out,open(os.path.join(base,"verify-a.json"),"w"),ensure_ascii=False,indent=2)
