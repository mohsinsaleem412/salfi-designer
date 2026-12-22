import pathlib
p=pathlib.Path('app.js'); s=p.read_text()
def rep(a,b):
    global s
    assert a in s, a[:80]
    s=s.replace(a,b,1)

rep("const FONTS=['PDMS Kalam','Noto Nastaliq Urdu','Noto Naskh Arabic','Roboto'];",
"""const BUILTIN_FONTS=['PDMS Kalam','Noto Nastaliq Urdu','Noto Naskh Arabic','Roboto'];
const FONT_REGISTRY=(window.FONT_REGISTRY||[]); // {name,lang,file,source,license} actual bundled files
const installedFonts={}; // name -> dataURL uploaded by user, persisted
try{Object.assign(installedFonts,JSON.parse(localStorage.getItem('salfi-installed-fonts')||'{}'))}catch(e){}
function fontEntry(name){return FONT_REGISTRY.find(f=>f.name===name)}
function fontAvailable(name){return BUILTIN_FONTS.includes(name)||!!installedFonts[name]||!!(fontEntry(name)&&fontEntry(name).file)}
async function ensureFont(name){
  if(BUILTIN_FONTS.includes(name)){try{await document.fonts.load('32px "'+name+'"')}catch(e){} return true}
  const e=fontEntry(name); const src=installedFonts[name]||(e&&e.file);
  if(!src)return false;
  try{const ff=new FontFace(name,'url("'+src+'")');await ff.load();document.fonts.add(ff);return true}catch(err){console.warn('font fail',name,err);return false}
}
async function ensureAllFonts(){for(const f of FONT_REGISTRY)await ensureFont(f.name);for(const n in installedFonts)await ensureFont(n)}
const FONTS=BUILTIN_FONTS;""")

rep("fabric.Object.prototype.set({cornerColor:'#c9a227',cornerStrokeColor:'#064e3b',borderColor:'#c9a227',cornerSize:26,transparentCorners:false,padding:6});",
"fabric.Object.prototype.set({cornerColor:'#ffffff',cornerStrokeColor:'#064e3b',borderColor:'#7c3aed',cornerSize:24,transparentCorners:false,padding:8,borderScaleFactor:2});")

rep("canvas.on('selection:created',onSel);canvas.on('selection:updated',onSel);canvas.on('selection:cleared',()=>{if(panelMode==='sel')closePanel()});",
"""canvas.on('selection:created',onSel);canvas.on('selection:updated',onSel);
 canvas.on('selection:cleared',()=>{syncFloatTop();if(panelMode==='sel')closePanel()});""")

rep("function showEditor(){$('#home').hidden=true;$('#editor').hidden=false;requestAnimationFrame(fitZoom)}",
"""function showEditor(){$('#home').hidden=true;$('#editor').hidden=false;document.body.classList.add('editing');requestAnimationFrame(fitZoom)}
function showHome(){$('#editor').hidden=true;$('#home').hidden=false;document.body.classList.remove('editing');renderMyDesigns()}
function syncFloatTop(){const o=canvas&&canvas.getActiveObject();$('#ftLayers').hidden=!!o;$('#ftPages').hidden=!!o;$('#ftAlign').hidden=!o;$('#ftMove').hidden=!o}""")

# selection panel: font button + ungroup
rep(""" <div class="row"><label>فونٹ</label><select id="pFont" style="flex:1">${FONTS.map(f=>`<option ${o.fontFamily===f?'selected':''}>${f}</option>`).join('')}</select></div>""",
""" <div class="row"><label>فونٹ</label><button class="chip" id="pFontBtn" style="flex:1">${escapeHtml(o.fontFamily||'فونٹ چنیں')} ▾</button></div>""")
rep("  $('#pFont').onchange=e=>{o.set('fontFamily',e.target.value);done()};",
"  $('#pFontBtn').onclick=()=>fontSheet(o);")

rep("""  <button class="action light" id="pLock">${o.lockMovementX?'کھولیں':'لاک کریں'}</button>""",
"""  <button class="action light" id="pLock">${o.lockMovementX?'کھولیں':'لاک کریں'}</button>
  ${o.type==='group'?'<button class="action" id="pUngroup">Ungroup — گروپ کھولیں</button><button class="action light" id="pBreak">Break Apart — سب الگ کریں</button>':''}
  ${o.type==='activeSelection'?'<button class="action" id="pGroup">Group — گروپ بنائیں</button>':''}""")
rep(" $('#pDel').onclick=",
""" const ug=$('#pUngroup');if(ug)ug.onclick=()=>ungroupObject(o,false);
 const br=$('#pBreak');if(br)br.onclick=()=>ungroupObject(o,true);
 const gr=$('#pGroup');if(gr)gr.onclick=()=>{const g=o.toGroup();g._name='گروپ';canvas.requestRenderAll();pushHistory();autosave();selectionPanel(g)};
 $('#pDel').onclick=""")

# onSel sync
rep("function onSel(){const o=canvas.getActiveObject();if(o)selectionPanel(o)}",
"function onSel(){syncFloatTop();const o=canvas.getActiveObject();if(o)selectionPanel(o)}")

# homeBtn
rep("$('#homeBtn').onclick=()=>{closePanel();$('#editor').hidden=true;$('#home').hidden=false};",
"$('#homeBtn').onclick=()=>{closePanel();showHome()};")

# boot autosave: don't auto-open editor now (home first), keep restore in My Designs
rep(""" const saved=localStorage.getItem('salfi-designer-autosave');
 if(saved){try{const d=JSON.parse(saved);if(d.objects&&d.objects.length>1){showEditor();await loadDesign(d,d.width,d.height);toast('پچھلا ڈیزائن واپس آ گیا')}}catch(e){}}""",
""" renderMyDesigns();renderHomeFonts();""")

# expose more
rep("window.__salfi={get canvas(){return canvas},openTemplate,importFile,exportImage,serialize,TEMPLATES,loadDesign};",
"window.__salfi={get canvas(){return canvas},openTemplate,importFile,exportImage,serialize,TEMPLATES,loadDesign,ungroupObject,ensureFont,ensureAllFonts,FONT_REGISTRY,fontSheet,saveToMyDesigns,blank};")

s += r'''

/* ===== v2: ungroup / break apart ===== */
function ungroupObject(group,deep){
  if(!group||group.type!=='group')return [];
  const items=group.getObjects().slice();
  group._restoreObjectsState();           // bake group transform into children
  canvas.remove(group);
  const out=[];
  items.forEach(o=>{canvas.add(o);o.setCoords();
    if(deep&&o.type==='group')out.push(...ungroupObject(o,true));else out.push(o)});
  canvas.discardActiveObject();
  if(out.length===1)canvas.setActiveObject(out[0]);
  else if(out.length>1)canvas.setActiveObject(new fabric.ActiveSelection(out,{canvas}));
  canvas.requestRenderAll();pushHistory();autosave();syncFloatTop();
  toast(deep?'سب حصے الگ ہو گئے':'گروپ کھل گیا، '+out.length+' حصے');
  const act=canvas.getActiveObject();if(act)selectionPanel(act);
  return out;
}

/* ===== v2: font sheet (all listed fonts) ===== */
let fontFilter='all',fontQuery='';
function fontRowsHTML(preview){
  const all=[...BUILTIN_FONTS.map(n=>({name:n,lang:/Roboto/.test(n)?'en':'ur',builtin:true})),...FONT_REGISTRY];
  return all.filter(f=>(fontFilter==='all'||f.lang===fontFilter||(fontFilter==='installed'&&installedFonts[f.name]))
    &&(!fontQuery||f.name.toLowerCase().includes(fontQuery)))
   .map(f=>{const ok=f.builtin||installedFonts[f.name]||f.file;
     const pv=f.lang==='en'?(preview&&/[A-Za-z]/.test(preview)?preview:'Salfi Designer'):(preview||'محفلِ ذکر و نعت');
     return `<button class="font-row" data-font="${escapeHtml(f.name)}">
       <span class="pv" style="font-family:'${escapeHtml(f.name)}','Noto Nastaliq Urdu',sans-serif">${escapeHtml(pv)}</span>
       <span class="fn"><span>${escapeHtml(f.name)}</span>${ok?'<span class="badge">✓ شامل</span>':'<span class="badge up">فونٹ اپ لوڈ کریں</span>'}</span></button>`}).join('')
   ||'<p>کوئی فونٹ نہیں ملا</p>';
}
function fontSheet(target){
  const preview=target&&target.text?target.text.split('\n')[0].slice(0,30):'';
  openPanel('Fonts — فونٹ چنیں',`
   <input type="text" class="font-search" id="fontSearch" placeholder="Search fonts… فونٹ تلاش کریں" value="${escapeHtml(fontQuery)}">
   <div class="font-chips">${[['all','All'],['ur','اردو'],['en','English'],['installed','Installed']].map(c=>`<button class="chip ${fontFilter===c[0]?'on':''}" data-ff="${c[0]}">${c[1]}</button>`).join('')}
   <button class="chip" id="fontUploadBtn">＋ اپنا فونٹ اپ لوڈ کریں</button></div>
   <div id="fontList">${fontRowsHTML(preview)}</div>`,'fonts');
  const bind=()=>document.querySelectorAll('[data-font]').forEach(b=>b.onclick=async()=>{
    const name=b.dataset.font;
    if(!fontAvailable(name)){pendingFontName=name;toast(name+' کی فائل چنیں، پھر یہ فونٹ لگ جائے گا');$('#fontInput').click();return}
    busy(true,'فونٹ لوڈ ہو رہا ہے…');const ok=await ensureFont(name);busy(false);
    if(!ok){toast('یہ فونٹ لوڈ نہیں ہوا');return}
    if(target){target.set('fontFamily',name);canvas.requestRenderAll();pushHistory();autosave();selectionPanel(target)}
    toast(name+' لگ گیا')});
  bind();
  $('#fontSearch').oninput=e=>{fontQuery=e.target.value.toLowerCase();$('#fontList').innerHTML=fontRowsHTML(preview);bind()};
  document.querySelectorAll('[data-ff]').forEach(b=>b.onclick=()=>{fontFilter=b.dataset.ff;fontSheet(target)});
  $('#fontUploadBtn').onclick=()=>{pendingFontName=null;$('#fontInput').click()};
}
let pendingFontName=null;
$('#fontInput').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  const name=pendingFontName||f.name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ');
  const data=await blobToDataURL(f);
  installedFonts[name]=data;
  try{localStorage.setItem('salfi-installed-fonts',JSON.stringify(installedFonts))}catch(err){toast('فونٹ بڑا ہے، اس سیشن میں چلے گا')}
  const ok=await ensureFont(name);
  toast(ok?name+' شامل ہو گیا':'یہ فونٹ فائل درست نہیں');
  renderHomeFonts();
  const o=canvas&&canvas.getActiveObject();
  if(ok&&o&&['textbox','text','i-text'].includes(o.type)){o.set('fontFamily',name);canvas.requestRenderAll();pushHistory();autosave();selectionPanel(o)}
};
function renderHomeFonts(){
  const el=$('#homeFonts');if(!el)return;
  const total=FONT_REGISTRY.length,have=FONT_REGISTRY.filter(f=>f.file||installedFonts[f.name]).length;
  $('#fontSummary').textContent='کل '+total+' فونٹ لسٹ میں ہیں، '+have+' اصل فائل کے ساتھ شامل، باقی اپنا فونٹ اپ لوڈ کر کے لگائیں۔';
  el.innerHTML=fontRowsHTML('');
  el.querySelectorAll('[data-font]').forEach(b=>b.onclick=async()=>{
    const name=b.dataset.font;
    if(!fontAvailable(name)){pendingFontName=name;$('#fontInput').click();return}
    await ensureFont(name);toast(name+' تیار ہے، متن منتخب کر کے لگائیں')});
}

/* ===== v2: ADD NEW / align / move / pages ===== */
tools.add=function(){
  const items=[['متن','T','text'],['تصویر','🖼','image'],['شکلیں','◆','shape'],['فونٹ','ا','fonts'],
   ['ٹیمپلیٹ','▦','templates'],['بارڈر','▣','border'],['پس منظر','🎨','design'],['لیئرز','☰','layers']];
  openPanel('ADD NEW — نیا شامل کریں','<div class="add-grid">'+items.map(i=>`<button data-add="${i[2]}"><span>${i[1]}</span>${i[0]}</button>`).join('')+'</div>','add');
  document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{
    if(b.dataset.add==='border'){const r=new fabric.Rect({left:18,top:18,width:W-36,height:H-36,fill:'transparent',stroke:'#c9a227',strokeWidth:4});
      r._name='بارڈر';canvas.add(r);canvas.setActiveObject(r);pushHistory();autosave();selectionPanel(r);return}
    tools[b.dataset.add]()});
};
tools.fonts=function(){const o=canvas.getActiveObject();
  fontSheet(o&&['textbox','text','i-text'].includes(o.type)?o:null)};
function alignPanel(){
  const o=canvas.getActiveObject();if(!o)return;
  openPanel('Align & Arrange',`<div class="grid2">
   <button class="action light" data-al="left">بائیں</button><button class="action light" data-al="cx">درمیان ↔</button>
   <button class="action light" data-al="right">دائیں</button><button class="action light" data-al="top">اوپر</button>
   <button class="action light" data-al="cy">درمیان ↕</button><button class="action light" data-al="bottom">نیچے</button>
   <button class="action light" data-al="front">سب سے اوپر</button><button class="action light" data-al="back">سب سے نیچے</button></div>`,'align');
  document.querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>{const r=o.getBoundingRect(true),a=b.dataset.al;
    if(a==='left')o.left-=r.left;if(a==='right')o.left+=W-(r.left+r.width);
    if(a==='cx')o.left+=W/2-(r.left+r.width/2);if(a==='top')o.top-=r.top;
    if(a==='bottom')o.top+=H-(r.top+r.height);if(a==='cy')o.top+=H/2-(r.top+r.height/2);
    if(a==='front')canvas.bringToFront(o);if(a==='back')canvas.sendToBack(o);
    o.setCoords();canvas.requestRenderAll();pushHistory();autosave()});
}
function movePanel(){
  const o=canvas.getActiveObject();if(!o)return;
  openPanel('Move — ہلائیں',`<div class="grid2">
   ${[['←',-5,0],['→',5,0],['↑',0,-5],['↓',0,5],['↺ گھماؤ',0,0,-5],['↻ گھماؤ',0,0,5]].map(m=>`<button class="action light" data-mv="${m[1]},${m[2]},${m[3]||0}">${m[0]}</button>`).join('')}</div>`,'move');
  document.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{const[x,y,r]=b.dataset.mv.split(',').map(Number);
    o.left+=x;o.top+=y;if(r)o.angle=(o.angle||0)+r;o.setCoords();canvas.requestRenderAll();pushHistory();autosave()});
}

/* ===== v2: layers panel ===== */
function layersPanel(){
  const objs=canvas.getObjects().slice().reverse(),act=canvas.getActiveObject();
  $('#layersPanel').innerHTML=`
   <div class="lp-head"><b>Layers ${objs.length}</b><button id="lpClose">✕</button></div>
   <div class="lp-tools"><button id="lpFilter">FILTER</button><button id="lpLockAll">LOCK ALL</button>
   <button id="lpHideAll">HIDE ALL</button><button id="lpSelAll">SELECT ALL</button></div>
   <div style="padding:8px">${objs.map(o=>{const i=canvas.getObjects().indexOf(o);
     const ic=o.type==='image'?'🖼':o.type==='group'?'▦':['textbox','text','i-text'].includes(o.type)?'T':'◆';
     return `<div class="layer ${act===o?'sel':''}" data-i="${i}"><span class="thumb">${ic}</span>
      <span class="nm">${escapeHtml(nameOf(o))}<br><small style="color:#789">${o.type}</small></span>
      <button data-act="up">↑</button><button data-act="down">↓</button>
      <button data-act="lock">${o.lockMovementX?'🔒':'🔓'}</button>
      <button data-act="vis">${o.visible===false?'🚫':'👁'}</button>
      <input type="checkbox" data-act="check"></div>`}).join('')||'<p style="padding:12px">کوئی لیئر نہیں</p>'}</div>`;
  $('#layersPanel').hidden=false;
  $('#lpClose').onclick=()=>$('#layersPanel').hidden=true;
  $('#lpLockAll').onclick=()=>{canvas.getObjects().forEach(o=>o.set({lockMovementX:true,lockMovementY:true}));layersPanel();toast('سب لاک ہو گئے')};
  $('#lpHideAll').onclick=()=>{canvas.getObjects().forEach(o=>o.set('visible',false));canvas.requestRenderAll();layersPanel()};
  $('#lpSelAll').onclick=()=>{const all=canvas.getObjects().filter(o=>o.selectable!==false);
    canvas.setActiveObject(new fabric.ActiveSelection(all,{canvas}));canvas.requestRenderAll();syncFloatTop()};
  $('#lpFilter').onclick=()=>toast('کل '+objs.length+' لیئرز');
  document.querySelectorAll('#layersPanel .layer').forEach(el=>{
    const o=canvas.getObjects()[+el.dataset.i];
    el.onclick=e=>{const a=e.target.dataset.act;
      if(a==='check'){e.stopPropagation();return}
      if(a==='up')canvas.bringForward(o);else if(a==='down')canvas.sendBackwards(o);
      else if(a==='vis')o.set('visible',o.visible===false);
      else if(a==='lock'){const v=!o.lockMovementX;o.set({lockMovementX:v,lockMovementY:v,lockScalingX:v,lockScalingY:v,lockRotation:v})}
      else{canvas.setActiveObject(o);canvas.requestRenderAll();syncFloatTop();selectionPanel(o);return}
      canvas.requestRenderAll();pushHistory();autosave();layersPanel()}});
}
tools.layers=layersPanel;

/* ===== v2: My Designs ===== */
function myDesigns(){try{return JSON.parse(localStorage.getItem('salfi-my-designs')||'[]')}catch(e){return[]}}
function saveToMyDesigns(){
  const list=myDesigns();
  const thumb=canvas.toDataURL({format:'jpeg',quality:.75,multiplier:300/W});
  list.unshift({id:Date.now(),name:'ڈیزائن '+new Date().toLocaleDateString('ur-PK'),date:Date.now(),thumb,data:serialize()});
  try{localStorage.setItem('salfi-my-designs',JSON.stringify(list.slice(0,30)));toast('My Designs میں محفوظ ہو گیا')}
  catch(e){toast('جگہ کم ہے، پرانا ڈیزائن حذف کریں')}
  renderMyDesigns();
}
function renderMyDesigns(){
  const list=myDesigns(),el=$('#myDesigns');if(!el)return;
  $('#myEmpty').hidden=list.length>0;
  el.innerHTML=list.map(d=>`<div class="tpl"><button data-my="${d.id}" style="padding:0;background:none;width:100%"><img src="${d.thumb}" alt=""><span>${escapeHtml(d.name)}</span></button>
    <button data-mydel="${d.id}" class="chip" style="margin:0 0 10px">حذف</button></div>`).join('');
  el.querySelectorAll('[data-my]').forEach(b=>b.onclick=async()=>{const d=myDesigns().find(x=>x.id==b.dataset.my);
    if(d){showEditor();await loadDesign(d.data,d.data.width,d.data.height);toast('ڈیزائن کھل گیا')}});
  el.querySelectorAll('[data-mydel]').forEach(b=>b.onclick=()=>{
    localStorage.setItem('salfi-my-designs',JSON.stringify(myDesigns().filter(x=>x.id!=b.dataset.mydel)));renderMyDesigns()});
}

/* ===== v2: wiring ===== */
function showView(v){
  if(v==='home')v='new';
  document.querySelectorAll('.home-view').forEach(x=>x.hidden=x.id!=='view-'+v);
  document.querySelectorAll('#bottomNav button').forEach(b=>b.classList.toggle('on',b.dataset.view===v||(v==='new'&&b.dataset.view==='new')));
  if(v==='my')renderMyDesigns();if(v==='fonts')renderHomeFonts();
  window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>showView(b.dataset.view));
$('#menuBtn').onclick=()=>{showHome()};
$('#ftLayers').onclick=layersPanel;
$('#ftPages').onclick=()=>openPanel('Pages — صفحہ',`<label>سائز</label><div class="row">${SIZES.map(s=>`<button class="chip" data-pgsize="${s[1]}x${s[2]}">${s[0]}</button>`).join('')}</div>
 <label>پس منظر</label>${swatchesHTML(canvas.backgroundColor)}`,'pages')||bindPagePanel();
function bindPagePanel(){
  document.querySelectorAll('[data-pgsize]').forEach(b=>b.onclick=()=>{const[w,h]=b.dataset.pgsize.split('x').map(Number);setSize(w,h);pushHistory();autosave()});
  document.querySelectorAll('#panelBody .sw').forEach(b=>b.onclick=()=>{canvas.backgroundColor=b.dataset.color;canvas.requestRenderAll();pushHistory();autosave()});
}
$('#ftAlign').onclick=alignPanel;
$('#ftMove').onclick=movePanel;
$('#saveBtn').onclick=saveToMyDesigns;
let canvasLocked=false;
$('#canvasLock').onclick=()=>{canvasLocked=!canvasLocked;
  canvas.selection=!canvasLocked;canvas.getObjects().forEach(o=>o.selectable=!canvasLocked&&o._name!=='پس منظر');
  $('#canvasLock').textContent=canvasLocked?'🔒':'🔓';toast(canvasLocked?'کینوس لاک ہو گیا':'کینوس کھل گیا')};
'''
p.write_text(s); print('patched', len(s))
