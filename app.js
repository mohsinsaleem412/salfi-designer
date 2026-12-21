'use strict';
const $=s=>document.querySelector(s);
let canvas, W=540,H=675, zoom=1, history=[], hi=-1, restoring=false, saveTimer;
const BUILTIN_FONTS=['PDMS Kalam','Noto Nastaliq Urdu','Noto Naskh Arabic','Roboto'];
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
const FONTS=BUILTIN_FONTS;
const FONT_MAP={'a-jameel-noori-nastaleeq':'Noto Nastaliq Urdu','alqalam-alvi-nastaleeq':'Noto Nastaliq Urdu','aslam':'PDMS Kalam','opensans-extrabold':'Roboto','coolvetica':'Roboto'};
const COLORS=['#064e3b','#0b2e25','#14532d','#1e3a8a','#7c2d12','#581c87','#991b1b','#111827','#ffffff','#f8f3e3','#c9a227','#e8c85a','#0ea5e9','#ec4899'];
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600)}
function busy(on,txt){$('#busy').hidden=!on;if(txt)$('#busyText').textContent=txt}
function uid(){return 'o'+Math.random().toString(36).slice(2,9)}
function nameOf(o){return o._name||(o.type==='textbox'||o.type==='text'||o.type==='i-text'?(o.text||'متن').split('\n')[0].slice(0,28):o.type==='image'?'تصویر':o.type==='group'?'گروپ':'شکل')}

/* ---------- templates (own designs) ---------- */
function T(o){o._name=o._name||'';return o}
function base(bg){return[{type:'rect',left:0,top:0,width:W,height:H,fill:bg,selectable:false,_name:'پس منظر'},
 {type:'rect',left:16,top:16,width:W-32,height:H-32,fill:'transparent',stroke:'#c9a227',strokeWidth:3,_name:'سنہرا بارڈر'},
 {type:'rect',left:26,top:26,width:W-52,height:H-52,fill:'transparent',stroke:'#c9a227',strokeWidth:1,_name:'اندرونی بارڈر'}]}
function txt(text,top,size,fill,font,extra){return Object.assign({type:'textbox',text,left:40,top,width:W-80,fontSize:size,fill:fill||'#fff',fontFamily:font||'Noto Nastaliq Urdu',textAlign:'center',direction:'rtl',lineHeight:1.6,styles:{},_name:text.split('\n')[0].slice(0,24)},extra||{})}
function crescent(cx,cy,r,color){return[{type:'circle',left:cx-r,top:cy-r,radius:r,fill:color,_name:'ہلال'},
 {type:'circle',left:cx-r*.45,top:cy-r*1.12,radius:r*.82,fill:'__BG__',_name:'ہلال کٹاؤ'}]}
const TEMPLATES=[
 {id:'mehfil',name:'محفلِ ذکر و نعت',w:540,h:675,make(){const bg='#064e3b';const o=base(bg);
   crescent(W/2,92,28,'#e8c85a').forEach(c=>{if(c.fill==='__BG__')c.fill=bg;o.push(c)});
   o.push(txt('محفلِ ذکر و نعت',150,52,'#f2d57e','Noto Nastaliq Urdu',{fontWeight:'bold'}));
   o.push(txt('زیرِ اہتمام: انتظامیہ جامع مسجد',245,24,'#d1fae5','PDMS Kalam'));
   o.push({type:'rect',left:70,top:320,width:W-140,height:120,rx:18,ry:18,fill:'#ffffff',opacity:.1,_name:'خانہ'});
   o.push(txt('مہمانِ خصوصی\nحضرت مولانا صاحب',330,30,'#ffffff'));
   o.push(txt('بروز جمعہ بعد نمازِ عشاء',470,26,'#f2d57e','PDMS Kalam'));
   o.push(txt('جامع مسجد، پاکپتن شریف',520,24,'#d1fae5','PDMS Kalam'));
   o.push(txt('رابطہ: 0300-0000000',575,22,'#ffffff','Roboto'));
   return{bg,objects:o}}},
 {id:'khutba',name:'خطبۂ جمعہ',w:540,h:675,make(){const bg='#f8f3e3';const o=base(bg);
   o.push({type:'rect',left:0,top:0,width:W,height:150,fill:'#064e3b',_name:'اوپر پٹی'});
   o.push(txt('خطبۂ جمعہ',28,54,'#f2d57e','Noto Nastaliq Urdu',{fontWeight:'bold'}));
   o.push(txt('موضوع: نماز کی اہمیت',190,38,'#064e3b','Noto Nastaliq Urdu',{fontWeight:'bold'}));
   o.push(txt('خطیب: حافظ محسن سلفی',300,30,'#7c2d12'));
   o.push(txt('بروز جمعہ، دوپہر 12:30 بجے',390,26,'#334155','PDMS Kalam'));
   o.push(txt('جامع مسجد اہلحدیث، پاکپتن',450,26,'#334155','PDMS Kalam'));
   o.push({type:'rect',left:60,top:540,width:W-120,height:64,rx:32,ry:32,fill:'#064e3b',_name:'نیچے پٹی'});
   o.push(txt('تمام احباب سے شرکت کی درخواست ہے',552,23,'#ffffff','PDMS Kalam'));
   return{bg,objects:o}}},
 {id:'admission',name:'داخلہ اشتہار',w:540,h:675,make(){const bg='#1e3a8a';const o=base(bg);
   o.push(txt('داخلے جاری ہیں',60,56,'#ffffff','Noto Nastaliq Urdu',{fontWeight:'bold'}));
   o.push(txt('ناظرہ • حفظ • تجوید',170,30,'#f2d57e','PDMS Kalam'));
   o.push({type:'circle',left:W/2-85,top:240,radius:85,fill:'#c9a227',_name:'دائرہ'});
   o.push(txt('آن لائن\nکلاسز',272,36,'#1e3a8a','Noto Nastaliq Urdu',{fontWeight:'bold'}));
   o.push(txt('بچوں اور بڑوں کے لیے\nانفرادی توجہ کے ساتھ',450,28,'#dbeafe'));
   o.push(txt('رابطہ واٹس ایپ: 0325-6773578',565,24,'#ffffff','Roboto'));
   return{bg,objects:o}}},
 {id:'flex',name:'فلیکس بینر',w:900,h:450,make(){const bg='#7c2d12';const o=[
   {type:'rect',left:0,top:0,width:900,height:450,fill:bg,selectable:false,_name:'پس منظر'},
   {type:'rect',left:14,top:14,width:872,height:422,fill:'transparent',stroke:'#e8c85a',strokeWidth:4,_name:'بارڈر'}];
   const t=(s,top,size,fill,font)=>({type:'textbox',text:s,left:50,top,width:800,fontSize:size,fill,fontFamily:font||'Noto Nastaliq Urdu',textAlign:'center',direction:'rtl',lineHeight:1.6,styles:{},_name:s.slice(0,24)});
   o.push(t('عظیم الشان کانفرنس',50,64,'#f2d57e'));o.push(t('مقررین کرام کے خطابات',180,34,'#ffffff','PDMS Kalam'));
   o.push(t('بروز اتوار بعد نمازِ مغرب — جامع مسجد، پاکپتن',270,30,'#fed7aa','PDMS Kalam'));
   o.push(t('رابطہ: 0300-0000000',350,26,'#ffffff','Roboto'));
   return{bg,objects:o}}},
 {id:'dua',name:'دعائیہ پوسٹ',w:540,h:540,make(){const bg='#581c87';const o=[
   {type:'rect',left:0,top:0,width:540,height:540,fill:bg,selectable:false,_name:'پس منظر'},
   {type:'rect',left:16,top:16,width:508,height:508,fill:'transparent',stroke:'#e8c85a',strokeWidth:3,_name:'بارڈر'}];
   const t=(s,top,size,fill,font)=>({type:'textbox',text:s,left:40,top,width:460,fontSize:size,fill,fontFamily:font||'Noto Nastaliq Urdu',textAlign:'center',direction:'rtl',lineHeight:1.7,styles:{},_name:s.slice(0,24)});
   o.push(t('اللَّهُمَّ رَحْمَتَكَ أَرْجُو',70,40,'#f2d57e','Noto Naskh Arabic'));
   o.push(t('اے اللہ! میں تیری رحمت کا\nامیدوار ہوں',190,30,'#ffffff'));
   o.push(t('حوالہ یہاں لکھیں',380,22,'#e9d5ff','PDMS Kalam'));
   return{bg,objects:o}}},
 {id:'dars',name:'درسِ قرآن',w:540,h:675,make(){const bg='#0f766e';const o=base(bg);
   o.push(txt('درسِ قرآن',70,58,'#ffffff','Noto Nastaliq Urdu',{fontWeight:'bold'}));
   o.push(txt('ہر اتوار بعد نمازِ فجر',185,28,'#ccfbf1','PDMS Kalam'));
   o.push({type:'rect',left:70,top:270,width:W-140,height:150,rx:20,ry:20,fill:'#ffffff',opacity:.12,_name:'خانہ'});
   o.push(txt('مدرس:\nحافظ محسن سلفی',295,34,'#f2d57e'));
   o.push(txt('جامع مسجد، پاکپتن شریف',470,26,'#ffffff','PDMS Kalam'));
   o.push(txt('رابطہ: 0325-6773578',545,23,'#ccfbf1','Roboto'));
   return{bg,objects:o}}}
];
const SIZES=[['پوسٹر 4:5',540,675],['مربع 1:1',540,540],['اسٹوری 9:16',540,960],['فلیکس',900,450],['A4',595,842]];

/* ---------- canvas setup ---------- */
function initCanvas(){
 canvas=new fabric.Canvas('c',{preserveObjectStacking:true,enableRetinaScaling:true});
 fabric.Object.prototype.set({cornerColor:'#ffffff',cornerStrokeColor:'#064e3b',borderColor:'#7c3aed',cornerSize:24,transparentCorners:false,padding:8,borderScaleFactor:2});
 canvas.on('selection:created',onSel);canvas.on('selection:updated',onSel);
 canvas.on('selection:cleared',()=>{syncFloatTop();if(panelMode==='sel')closePanel()});
 canvas.on('object:modified',()=>{pushHistory();autosave()});
 canvas.on('text:changed',()=>{autosave()});
}
function setSize(w,h){W=w;H=h;canvas.setWidth(w);canvas.setHeight(h);fitZoom()}
function fitZoom(){const wrap=$('#stageWrap');const aw=wrap.clientWidth-36,ah=wrap.clientHeight-36;zoom=Math.min(aw/W,ah/H,1.6);applyZoom()}
function applyZoom(){canvas.setZoom(zoom);canvas.setWidth(W*zoom);canvas.setHeight(H*zoom);$('#zoomPct').textContent=Math.round(zoom*100)+'%';canvas.requestRenderAll()}
$('#zoomIn').onclick=()=>{zoom=Math.min(zoom*1.2,4);applyZoom()};
$('#zoomOut').onclick=()=>{zoom=Math.max(zoom/1.2,.1);applyZoom()};
$('#zoomFit').onclick=fitZoom;
window.addEventListener('resize',()=>{if(!$('#editor').hidden)fitZoom()});

function showEditor(){$('#home').hidden=true;$('#editor').hidden=false;document.body.classList.add('editing');requestAnimationFrame(fitZoom)}
function showHome(){$('#editor').hidden=true;$('#home').hidden=false;document.body.classList.remove('editing');renderMyDesigns()}
function syncFloatTop(){const o=canvas&&canvas.getActiveObject();$('#ftLayers').hidden=!!o;$('#ftPages').hidden=!!o;$('#ftAlign').hidden=!o;$('#ftMove').hidden=!o}
function loadDesign(data,w,h){
 return new Promise(res=>{
  setSize(w||data.width||540,h||data.height||675);
  canvas.loadFromJSON(data,()=>{canvas.getObjects().forEach(o=>{o.set({cornerSize:26})});canvas.backgroundColor=data.background||'#ffffff';canvas.requestRenderAll();history=[];hi=-1;pushHistory(true);res()});
 });
}
async function openTemplate(t){busy(true,'ٹیمپلیٹ کھل رہا ہے…');showEditor();W=t.w;H=t.h;const d=t.make();
 await document.fonts.ready;await loadDesign({version:'5.3.0',background:d.bg,objects:d.objects},t.w,t.h);busy(false);toast(t.name+' تیار ہے، متن پر ٹیپ کر کے بدلیں')}
async function blank(w,h){showEditor();await loadDesign({background:'#ffffff',objects:[{type:'rect',left:0,top:0,width:w,height:h,fill:'#ffffff',_name:'پس منظر'}]},w,h)}

/* ---------- history / autosave ---------- */
function snapshot(){return JSON.stringify(serialize())}
function pushHistory(force){if(restoring)return;const s=snapshot();if(!force&&history[hi]===s)return;history=history.slice(0,hi+1);history.push(s);if(history.length>40)history.shift();hi=history.length-1}
function restore(s){restoring=true;const d=JSON.parse(s);loadDesign(d,d.width,d.height).then(()=>{restoring=false})}
$('#undoBtn').onclick=()=>{if(hi>0){hi--;restore(history[hi])}};
$('#redoBtn').onclick=()=>{if(hi<history.length-1){hi++;restore(history[hi])}};
function serialize(){
 const data=canvas.toJSON(['_name','selectable','lockMovementX','lockMovementY']);
 data.width=W;data.height=H;
 // embed images as data URLs so projects survive
 const walk=objs=>objs&&objs.forEach(o=>{if(o.type==='image'&&o.src&&!o.src.startsWith('data:')){const fo=findBySrc(o.src);if(fo)try{o.src=fo.toDataURL({format:'png'})}catch(e){}}walk(o.objects)});
 walk(data.objects);return data;
}
function findBySrc(src){let found;const walk=objs=>objs.forEach(o=>{if(o.type==='image'&&o.src===src)found=o;if(o.objects)walk(o.getObjects?o.getObjects():[])});walk(canvas.getObjects());return found}
function autosave(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{try{localStorage.setItem('salfi-designer-autosave',snapshot())}catch(e){}},800)}

/* ---------- import .udxz / project ---------- */
function sanitize(obj,imgMap){
 if(Array.isArray(obj))return obj.map(o=>sanitize(o,imgMap));
 if(obj&&typeof obj==='object'){
  const o={...obj};
  if(o.type==='image'&&o.src){const base=decodeURIComponent(o.src.split('/').pop().replace(/\.(png|jpg|jpeg)$/i,''));if(imgMap[base])o.src=imgMap[base]}
  if(o.fontFamily&&FONT_MAP[o.fontFamily])o.fontFamily=FONT_MAP[o.fontFamily];
  if(o.filters)o.filters=o.filters.filter(f=>f&&['Brightness','Contrast','Saturation','Grayscale','Sepia','Blur','Invert'].includes(f.type));
  if(['textbox','text','i-text'].includes(o.type)&&!o.styles)o.styles={};
  if(o.objects)o.objects=sanitize(o.objects,imgMap);
  if(o.fill&&typeof o.fill==='object'&&o.fill.type==='pattern')delete o.fill;
  return o;
 }
 return obj;
}
async function importFile(file){
 busy(true,'ڈیزائن کھل رہا ہے…');
 try{
  await document.fonts.ready;
  let data=null;const imgMap={};
  if(/\.(json|udx)$/i.test(file.name)){data=JSON.parse(await file.text())}
  else{
   const zip=await JSZip.loadAsync(file);
   const names=Object.keys(zip.files);
   for(const n of names){if(/\.objectx$/i.test(n)||/\.(png|jpg|jpeg)$/i.test(n)&&!/thumb/i.test(n)){
     const blob=await zip.files[n].async('blob');const base=n.split('/').pop().replace(/\.[^.]+$/,'');
     imgMap[base]=await blobToDataURL(blob)}}
   const udx=names.find(n=>/\.udx$/i.test(n))||names.find(n=>/\.json$/i.test(n));
   if(!udx)throw new Error('no design');
   data=JSON.parse(await zip.files[udx].async('text'));
  }
  data=sanitize(data,imgMap);
  showEditor();
  await loadDesign(data,Math.round(data.width||540),Math.round(data.height||675));
  autosave();toast('ڈیزائن کھل گیا، اب ایڈٹ کریں');
 }catch(e){console.error(e);toast('یہ فائل نہیں کھل سکی، .udxz فائل چنیں')}
 busy(false);
}
function blobToDataURL(b){return new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b)})}
$('#fileInput').onchange=e=>{if(e.target.files[0])importFile(e.target.files[0]);e.target.value=''};
$('#openBtn').onclick=()=>$('#fileInput').click();
$('#homeOpen').onclick=()=>$('#fileInput').click();

/* ---------- panels ---------- */
let panelMode='';
function openPanel(title,html,mode){panelMode=mode||'';$('#panelTitle').textContent=title;$('#panelBody').innerHTML=html;$('#panel').hidden=false;
 document.querySelectorAll('#toolbar button').forEach(b=>b.classList.toggle('active',b.dataset.tool===mode))}
function closePanel(){$('#panel').hidden=true;panelMode='';document.querySelectorAll('#toolbar button').forEach(b=>b.classList.remove('active'))}
$('#panelClose').onclick=closePanel;
function swatchesHTML(cur){return '<div class="swatches">'+COLORS.map(c=>`<button class="sw" data-color="${c}" style="background:${c}" title="${c}"></button>`).join('')+`<input type="color" id="colorPick" value="${/^#[0-9a-f]{6}$/i.test(cur||'')?cur:'#064e3b'}"></div>`}

function onSel(){syncFloatTop();const o=canvas.getActiveObject();if(o)selectionPanel(o)}
function selectionPanel(o){
 const isText=['textbox','text','i-text'].includes(o.type);
 let h='';
 if(isText)h+=`<label>متن</label><textarea id="pText" rows="3">${escapeHtml(o.text||'')}</textarea>
 <div class="row"><label>فونٹ</label><button class="chip" id="pFontBtn" style="flex:1">${escapeHtml(o.fontFamily||'فونٹ چنیں')} ▾</button></div>
 <div class="row"><label>سائز <span id="pSizeV">${Math.round(o.fontSize)}</span></label><input type="range" id="pSize" min="10" max="140" value="${o.fontSize}"></div>
 <div class="row"><button class="chip" id="pBold">موٹا</button><button class="chip" data-align="right">دائیں</button><button class="chip" data-align="center">درمیان</button><button class="chip" data-align="left">بائیں</button></div>`;
 h+=`<label>رنگ</label>${swatchesHTML(typeof o.fill==='string'?o.fill:'#064e3b')}
 <div class="row"><label>شفافیت</label><input type="range" id="pOp" min="10" max="100" value="${Math.round((o.opacity==null?1:o.opacity)*100)}"></div>
 <div class="row"><label>گھماؤ</label><input type="range" id="pRot" min="-180" max="180" value="${Math.round(o.angle||0)}"></div>
 <div class="grid2">
  <button class="action light" id="pDup">نقل بنائیں</button>
  <button class="action light" id="pFront">اوپر لائیں</button>
  <button class="action light" id="pBack">نیچے لے جائیں</button>
  <button class="action light" id="pFlip">الٹائیں</button>
  <button class="action light" id="pLock">${o.lockMovementX?'کھولیں':'لاک کریں'}</button>
  ${o.type==='group'?'<button class="action" id="pUngroup">Ungroup — گروپ کھولیں</button><button class="action light" id="pBreak">Break Apart — سب الگ کریں</button>':''}
  ${o.type==='activeSelection'?'<button class="action" id="pGroup">Group — گروپ بنائیں</button>':''}
  <button class="action danger" id="pDel">حذف کریں</button>
  <button class="action light" id="pMenu">☰ آبجیکٹ مینو / Effects</button>
  <button class="action light" id="pSettings">⚙ Canvas Settings</button>
 </div>`;
 openPanel(nameOf(o),h,'sel');
 const done=()=>{canvas.requestRenderAll();pushHistory();autosave()};
 if(isText){
  $('#pText').oninput=e=>{o.set('text',e.target.value);canvas.requestRenderAll();autosave()};
  $('#pText').onchange=done;
  $('#pFontBtn').onclick=()=>fontSheet(o);
  $('#pSize').oninput=e=>{o.set('fontSize',+e.target.value);$('#pSizeV').textContent=e.target.value;canvas.requestRenderAll()};
  $('#pSize').onchange=done;
  $('#pBold').onclick=()=>{o.set('fontWeight',o.fontWeight==='bold'?'normal':'bold');done()};
  document.querySelectorAll('[data-align]').forEach(b=>b.onclick=()=>{o.set('textAlign',b.dataset.align);done()});
 }
 document.querySelectorAll('.sw').forEach(b=>b.onclick=()=>{o.set('fill',b.dataset.color);done()});
 $('#colorPick').oninput=e=>{o.set('fill',e.target.value);canvas.requestRenderAll()};
 $('#colorPick').onchange=done;
 $('#pOp').oninput=e=>{o.set('opacity',+e.target.value/100);canvas.requestRenderAll()};$('#pOp').onchange=done;
 $('#pRot').oninput=e=>{o.set('angle',+e.target.value);canvas.requestRenderAll()};$('#pRot').onchange=done;
 $('#pDup').onclick=()=>o.clone(cl=>{cl.set({left:o.left+24,top:o.top+24});canvas.add(cl);canvas.setActiveObject(cl);done();selectionPanel(cl)},['_name']);
 $('#pFront').onclick=()=>{canvas.bringForward(o);done()};
 $('#pBack').onclick=()=>{canvas.sendBackwards(o);done()};
 $('#pFlip').onclick=()=>{o.set('flipX',!o.flipX);done()};
 $('#pLock').onclick=()=>{const v=!o.lockMovementX;o.set({lockMovementX:v,lockMovementY:v,lockScalingX:v,lockScalingY:v,lockRotation:v});done();selectionPanel(o)};
 $('#pMenu').onclick=()=>objectMenu(o);$('#pSettings').onclick=canvasSettings;
 const ug=$('#pUngroup');if(ug)ug.onclick=()=>ungroupObject(o,false);
 const br=$('#pBreak');if(br)br.onclick=()=>ungroupObject(o,true);
 const gr=$('#pGroup');if(gr)gr.onclick=()=>{const g=o.toGroup();g._name='گروپ';canvas.requestRenderAll();pushHistory();autosave();selectionPanel(g)};
 $('#pDel').onclick=()=>{canvas.remove(o);closePanel();done();toast('حذف ہو گیا')};
}
function escapeHtml(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}

const tools={
 templates(){openPanel('ٹیمپلیٹ','<div class="tpl-grid">'+TEMPLATES.map(t=>`<button class="tpl" data-tpl="${t.id}"><img src="thumbs/${t.id}.png" alt=""><span>${t.name}</span></button>`).join('')+'</div>','templates');
  document.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=()=>{closePanel();openTemplate(TEMPLATES.find(t=>t.id===b.dataset.tpl))})},
 text(){openPanel('متن شامل کریں',`<textarea id="newText" rows="2" placeholder="یہاں اردو متن لکھیں">نیا متن</textarea>
  <div class="row"><select id="newFont">${FONTS.map(f=>`<option>${f}</option>`).join('')}</select></div>
  <button class="action" id="addText">ڈیزائن میں لگائیں</button>`,'text');
  $('#addText').onclick=()=>{const t=new fabric.Textbox($('#newText').value||'نیا متن',{left:W/2-160,top:H/2-40,width:320,fontSize:36,fill:'#064e3b',fontFamily:$('#newFont').value,textAlign:'center',direction:'rtl',lineHeight:1.6});
   t._name=t.text.slice(0,24);canvas.add(t);canvas.setActiveObject(t);pushHistory();autosave();selectionPanel(t)}},
 image(){openPanel('تصویر شامل کریں',`<button class="action" id="pickImg">موبائل سے تصویر چنیں</button>
  <p style="color:#567">تصویر لگنے کے بعد اسے ہلا کر، سائز بدل کر اور گھما کر رکھ سکتے ہیں۔</p>`,'image');
  $('#pickImg').onclick=()=>$('#imgInput').click()},
 shape(){openPanel('شکلیں',`<div class="row">
   <button class="chip" data-shape="rect">مربع</button><button class="chip" data-shape="circle">دائرہ</button>
   <button class="chip" data-shape="triangle">مثلث</button><button class="chip" data-shape="line">لکیر</button>
   <button class="chip" data-shape="star">ستارہ ✦</button><button class="chip" data-shape="crescent">ہلال ☾</button></div>
   <label>رنگ</label>${swatchesHTML('#c9a227')}`,'shape');
  let color='#c9a227';
  document.querySelectorAll('.sw').forEach(b=>b.onclick=()=>color=b.dataset.color);
  $('#colorPick').oninput=e=>color=e.target.value;
  document.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>{let o;const s=b.dataset.shape;
   if(s==='rect')o=new fabric.Rect({left:W/2-90,top:H/2-60,width:180,height:120,rx:16,ry:16,fill:color});
   else if(s==='circle')o=new fabric.Circle({left:W/2-70,top:H/2-70,radius:70,fill:color});
   else if(s==='triangle')o=new fabric.Triangle({left:W/2-70,top:H/2-70,width:140,height:140,fill:color});
   else if(s==='line')o=new fabric.Rect({left:W/2-140,top:H/2,width:280,height:6,fill:color});
   else o=new fabric.Textbox(s==='star'?'✦':'☾',{left:W/2-50,top:H/2-60,width:100,fontSize:90,fill:color,textAlign:'center',fontFamily:'Roboto'});
   o._name=b.textContent;canvas.add(o);canvas.setActiveObject(o);pushHistory();autosave();selectionPanel(o)})},
 layers(){const objs=canvas.getObjects().slice().reverse();
  openPanel('لیئرز ('+objs.length+')',objs.map((o,i)=>`<div class="layer ${canvas.getActiveObject()===o?'sel':''}" data-i="${canvas.getObjects().indexOf(o)}">
   <span class="nm">${escapeHtml(nameOf(o))}</span>
   <button data-act="up">↑</button><button data-act="down">↓</button>
   <button data-act="vis">${o.visible===false?'👁‍🗨':'👁'}</button><button data-act="del">🗑</button></div>`).join('')||'<p>کوئی لیئر نہیں</p>','layers');
  document.querySelectorAll('.layer').forEach(el=>{const o=canvas.getObjects()[+el.dataset.i];
   el.onclick=e=>{const act=e.target.dataset.act;
    if(act==='up')canvas.bringForward(o);else if(act==='down')canvas.sendBackwards(o);
    else if(act==='vis')o.set('visible',o.visible===false);
    else if(act==='del')canvas.remove(o);
    else{canvas.setActiveObject(o);canvas.requestRenderAll();selectionPanel(o);return}
    canvas.requestRenderAll();pushHistory();autosave();tools.layers()}})},
 design(){openPanel('ڈیزائن',`<label>پس منظر کا رنگ</label>${swatchesHTML(canvas.backgroundColor)}
   <label>سائز بدلیں</label><div class="row">${SIZES.map(s=>`<button class="chip" data-size="${s[1]}x${s[2]}">${s[0]}</button>`).join('')}</div>
   <p style="color:#567">موجودہ سائز: ${W} × ${H}</p>`,'design');
  document.querySelectorAll('.sw').forEach(b=>b.onclick=()=>{canvas.backgroundColor=b.dataset.color;canvas.requestRenderAll();pushHistory();autosave()});
  $('#colorPick').oninput=e=>{canvas.backgroundColor=e.target.value;canvas.requestRenderAll()};
  document.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{const[w,h]=b.dataset.size.split('x').map(Number);setSize(w,h);pushHistory();autosave();tools.design()})},
 save(){openPanel('محفوظ کریں',`<div class="grid2">
   <button class="action" id="dlPng">PNG تصویر</button>
   <button class="action" id="dlJpg">JPG تصویر</button>
   <button class="action light" id="dlProj">پروجیکٹ فائل</button>
   <button class="action light" id="dlUdxz">.udxz فائل</button></div>
   <p style="color:#567">تصویر ہائی ریزولوشن میں بنے گی۔ پروجیکٹ فائل بعد میں دوبارہ کھول کر ایڈٹ کر سکتے ہیں۔ ڈیزائن خود بھی موبائل میں محفوظ رہتا ہے۔</p>`,'save');
  $('#dlPng').onclick=()=>exportImage('png');$('#dlJpg').onclick=()=>exportImage('jpeg');
  $('#dlProj').onclick=()=>download(new Blob([snapshot()],{type:'application/json'}),'salfi-design.json');
  $('#dlUdxz').onclick=exportUdxz}
};
document.querySelectorAll('#toolbar button').forEach(b=>b.onclick=()=>{if(panelMode===b.dataset.tool)closePanel();else tools[b.dataset.tool]()});
$('#imgInput').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 const url=URL.createObjectURL(f);fabric.Image.fromURL(url,img=>{const sc=Math.min(W*.7/img.width,H*.7/img.height,1);
  img.set({left:W/2-img.width*sc/2,top:H/2-img.height*sc/2,scaleX:sc,scaleY:sc});img._name='تصویر';
  canvas.add(img);canvas.setActiveObject(img);pushHistory();autosave();selectionPanel(img)})};

/* ---------- export ---------- */
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function exportImage(fmt){
 busy(true,'تصویر بن رہی ہے…');
 const active=canvas.getActiveObject();canvas.discardActiveObject();
 const mult=Math.max(1,Math.round(2160/W));
 const url=canvas.toDataURL({format:fmt,quality:.95,multiplier:mult});
 if(active)canvas.setActiveObject(active);canvas.requestRenderAll();
 fetch(url).then(r=>r.blob()).then(b=>{download(b,'salfi-design.'+(fmt==='png'?'png':'jpg'));busy(false);toast('تصویر ڈاؤن لوڈ ہو گئی')});
}
async function exportUdxz(){
 busy(true,'.udxz بن رہی ہے…');
 const zip=new JSZip();const data=serialize();
 zip.file('design.udx',JSON.stringify(data));
 const thumb=canvas.toDataURL({format:'jpeg',quality:.8,multiplier:340/W});
 zip.file('thumbnail.jpg',thumb.split(',')[1],{base64:true});
 download(await zip.generateAsync({type:'blob'}),'salfi-design.udxz');
 busy(false);toast('.udxz فائل بن گئی');
}
$('#homeBtn').onclick=()=>{closePanel();showHome()};
$('#exportBtn').onclick=()=>{if($('#editor').hidden){toast('پہلے ڈیزائن کھولیں');return}tools.save()};

/* ---------- home ---------- */
$('#templates').innerHTML=TEMPLATES.map(t=>`<button class="tpl" data-tpl="${t.id}"><img src="thumbs/${t.id}.png" alt="${t.name}"><span>${t.name}</span></button>`).join('');
document.querySelectorAll('#templates [data-tpl]').forEach(b=>b.onclick=()=>openTemplate(TEMPLATES.find(t=>t.id===b.dataset.tpl)));
$('#sizes').innerHTML=SIZES.map((s,i)=>`<button data-i="${i}">${s[0]}<br><small>${s[1]}×${s[2]}</small></button>`).join('');
document.querySelectorAll('#sizes button').forEach(b=>b.onclick=()=>{const s=SIZES[+b.dataset.i];blank(s[1],s[2])});

/* ---------- boot ---------- */
initCanvas();
(async()=>{await document.fonts.ready;
 renderMyDesigns();renderHomeFonts();
})();
let deferredPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('#installBtn').hidden=false});
$('#installBtn').onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;$('#installBtn').hidden=true}};
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
window.__salfi={get canvas(){return canvas},openTemplate,importFile,exportImage,serialize,TEMPLATES,loadDesign,ungroupObject,ensureFont,ensureAllFonts,FONT_REGISTRY,fontSheet,saveToMyDesigns,blank};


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

/* ===== v2.1 screenshot features (own implementation) ===== */
function selObj(){return canvas.getActiveObject()}
function afterChange(){canvas.requestRenderAll();pushHistory();autosave()}
function effectsPanel(o){
  o=o||selObj();if(!o){toast('پہلے کوئی چیز منتخب کریں');return}
  openPanel('Effects — ایفیکٹس',`<div class="grid2">
   <button class="action light" data-fx="shadow">Shadow سایہ</button>
   <button class="action light" data-fx="glow">Glow چمک</button>
   <button class="action light" data-fx="outline">Outline خاکہ</button>
   <button class="action light" data-fx="longshadow">Long Shadow</button>
   <button class="action light" data-fx="bevel">Bevel & Emboss</button>
   <button class="action light" data-fx="glass">Glass شیشہ</button>
   <button class="action light" data-fx="blur">Blur دھندلا</button>
   <button class="action light" data-fx="none">ایفیکٹ ہٹائیں</button></div>
   <div class="row"><label>سایہ گہرائی</label><input type="range" id="fxBlur" min="0" max="60" value="${o.shadow?o.shadow.blur:12}"></div>
   <div class="row"><label>سایہ فاصلہ</label><input type="range" id="fxOff" min="0" max="40" value="${o.shadow?o.shadow.offsetX:6}"></div>`,'effects');
  const apply=fx=>{
    if(fx==='none'){o.set('shadow',null);o.set('strokeWidth',o._oldStroke||0)}
    else if(fx==='shadow')o.set('shadow',new fabric.Shadow({color:'rgba(0,0,0,.45)',blur:14,offsetX:6,offsetY:8}));
    else if(fx==='glow')o.set('shadow',new fabric.Shadow({color:'#e8c85a',blur:34,offsetX:0,offsetY:0}));
    else if(fx==='longshadow')o.set('shadow',new fabric.Shadow({color:'rgba(0,0,0,.55)',blur:0,offsetX:18,offsetY:18}));
    else if(fx==='outline'){o._oldStroke=o.strokeWidth||0;o.set({stroke:'#064e3b',strokeWidth:2,paintFirst:'stroke'})}
    else if(fx==='bevel')o.set('shadow',new fabric.Shadow({color:'rgba(255,255,255,.8)',blur:2,offsetX:-3,offsetY:-3}));
    else if(fx==='glass')o.set({opacity:.72,shadow:new fabric.Shadow({color:'rgba(255,255,255,.7)',blur:18,offsetX:0,offsetY:0})});
    else if(fx==='blur'){if(o.type==='image'){o.filters=[new fabric.Image.filters.Blur({blur:.18})];o.applyFilters()}else o.set('shadow',new fabric.Shadow({color:o.fill||'#333',blur:22,offsetX:0,offsetY:0}))}
    afterChange()};
  document.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>apply(b.dataset.fx));
  const upd=()=>{if(o.shadow){o.shadow.blur=+$('#fxBlur').value;o.shadow.offsetX=o.shadow.offsetY=+$('#fxOff').value;canvas.requestRenderAll()}};
  $('#fxBlur').oninput=upd;$('#fxOff').oninput=upd;$('#fxBlur').onchange=afterChange;$('#fxOff').onchange=afterChange;
}
function fillPanel(o){
  o=o||selObj();if(!o){toast('پہلے کوئی چیز منتخب کریں');return}
  openPanel('Colors / Gradient / Pattern',`<label>رنگ</label>${swatchesHTML(typeof o.fill==='string'?o.fill:'#064e3b')}
   <label>Gradient</label><div class="row">${[['#064e3b','#e8c85a'],['#1e3a8a','#0ea5e9'],['#7c2d12','#f59e0b'],['#581c87','#ec4899'],['#111827','#6b7280']].map(g=>`<button class="chip" data-grad="${g[0]},${g[1]}" style="background:linear-gradient(90deg,${g[0]},${g[1]});color:#fff;border:0">Gradient</button>`).join('')}</div>
   <label>Pattern</label><div class="row"><button class="chip" data-pat="dots">نقطے</button><button class="chip" data-pat="lines">لکیریں</button><button class="chip" data-pat="grid">گرڈ</button></div>
   <div class="row"><label>Blend</label><select id="blendSel" style="flex:1">${['source-over','multiply','screen','overlay','darken','lighten'].map(m=>`<option ${o.globalCompositeOperation===m?'selected':''}>${m}</option>`).join('')}</select></div>
   <div class="row"><label>Skew X</label><input type="range" id="skewX" min="-40" max="40" value="${o.skewX||0}"></div>
   <div class="row"><label>Skew Y</label><input type="range" id="skewY" min="-40" max="40" value="${o.skewY||0}"></div>`,'fill');
  document.querySelectorAll('#panelBody .sw').forEach(b=>b.onclick=()=>{o.set('fill',b.dataset.color);afterChange()});
  $('#colorPick').oninput=e=>{o.set('fill',e.target.value);canvas.requestRenderAll()};$('#colorPick').onchange=afterChange;
  document.querySelectorAll('[data-grad]').forEach(b=>b.onclick=()=>{const[a,c]=b.dataset.grad.split(',');
    o.set('fill',new fabric.Gradient({type:'linear',coords:{x1:0,y1:0,x2:o.width||200,y2:o.height||200},
      colorStops:[{offset:0,color:a},{offset:1,color:c}]}));afterChange()});
  document.querySelectorAll('[data-pat]').forEach(b=>b.onclick=()=>{
    const c=document.createElement('canvas');c.width=c.height=36;const x=c.getContext('2d');
    x.fillStyle='#f8f3e3';x.fillRect(0,0,36,36);x.fillStyle='#064e3b';x.strokeStyle='#064e3b';
    if(b.dataset.pat==='dots'){x.beginPath();x.arc(9,9,4,0,7);x.arc(27,27,4,0,7);x.fill()}
    else if(b.dataset.pat==='lines'){for(let i=-36;i<72;i+=10){x.beginPath();x.moveTo(i,36);x.lineTo(i+36,0);x.stroke()}}
    else{x.strokeRect(0,0,36,36)}
    o.set('fill',new fabric.Pattern({source:c,repeat:'repeat'}));afterChange()});
  $('#blendSel').onchange=e=>{o.set('globalCompositeOperation',e.target.value);afterChange()};
  $('#skewX').oninput=e=>{o.set('skewX',+e.target.value);canvas.requestRenderAll()};
  $('#skewY').oninput=e=>{o.set('skewY',+e.target.value);canvas.requestRenderAll()};
  $('#skewX').onchange=afterChange;$('#skewY').onchange=afterChange;
}
function textFormatPanel(o){
  o=o||selObj();if(!o||!['textbox','text','i-text'].includes(o.type)){toast('متن منتخب کریں');return}
  openPanel('Format / Spacing / Curve',`
   <div class="row"><label>حروف فاصلہ</label><input type="range" id="tfChar" min="-50" max="400" value="${o.charSpacing||0}"></div>
   <div class="row"><label>لائن فاصلہ</label><input type="range" id="tfLine" min="80" max="300" value="${Math.round((o.lineHeight||1.6)*100)}"></div>
   <div class="row"><button class="chip" id="tfItalic">ترچھا</button><button class="chip" id="tfUnder">خط کشیدہ</button>
   <button class="chip" id="tfCurve">Curve خم</button><button class="chip" id="tfStraight">سیدھا</button></div>
   <label>Stroke خاکہ رنگ</label>${swatchesHTML(o.stroke||'#064e3b')}
   <div class="row"><label>Stroke موٹائی</label><input type="range" id="tfStroke" min="0" max="8" step=".5" value="${o.strokeWidth||0}"></div>`,'format');
  $('#tfChar').oninput=e=>{o.set('charSpacing',+e.target.value);canvas.requestRenderAll()};
  $('#tfLine').oninput=e=>{o.set('lineHeight',+e.target.value/100);canvas.requestRenderAll()};
  $('#tfChar').onchange=afterChange;$('#tfLine').onchange=afterChange;
  $('#tfItalic').onclick=()=>{o.set('fontStyle',o.fontStyle==='italic'?'normal':'italic');afterChange()};
  $('#tfUnder').onclick=()=>{o.set('underline',!o.underline);afterChange()};
  $('#tfCurve').onclick=()=>{o.set('path',new fabric.Path('M 0 60 Q '+(o.width/2)+' -40 '+o.width+' 60'));afterChange()};
  $('#tfStraight').onclick=()=>{o.set('path',null);afterChange()};
  document.querySelectorAll('#panelBody .sw').forEach(b=>b.onclick=()=>{o.set({stroke:b.dataset.color,paintFirst:'stroke'});afterChange()});
  $('#tfStroke').oninput=e=>{o.set({strokeWidth:+e.target.value,paintFirst:'stroke'});canvas.requestRenderAll()};
  $('#tfStroke').onchange=afterChange;
}
function objectMenu(o){
  o=o||selObj();if(!o){toast('پہلے کوئی چیز منتخب کریں');return}
  const items=[['Ungroup','ungroup'],['Break Apart','break'],['Effects','fx'],['Colors/Gradient/Pattern','fill'],
   ['Format/Spacing/Curve','format'],['Align','align'],['Move','move'],['Flip','flip'],['Convert to Image','toimg'],
   ['Repeat Pattern','repeat'],['Join Paths (Group)','group'],['Lock Movement','lock'],['Delete','del']];
  openPanel('آبجیکٹ مینو','<div class="grid2">'+items.map(i=>`<button class="action light" data-om="${i[1]}">${i[0]}</button>`).join('')+'</div>','objmenu');
  document.querySelectorAll('[data-om]').forEach(b=>b.onclick=()=>{const a=b.dataset.om;
    if(a==='ungroup')o.type==='group'?ungroupObject(o,false):toast('یہ گروپ نہیں ہے');
    else if(a==='break')o.type==='group'?ungroupObject(o,true):toast('یہ گروپ نہیں ہے');
    else if(a==='fx')effectsPanel(o);else if(a==='fill')fillPanel(o);else if(a==='format')textFormatPanel(o);
    else if(a==='align')alignPanel();else if(a==='move')movePanel();
    else if(a==='flip'){o.set('flipX',!o.flipX);afterChange()}
    else if(a==='lock'){const v=!o.lockMovementX;o.set({lockMovementX:v,lockMovementY:v});afterChange();toast(v?'لاک ہو گیا':'کھل گیا')}
    else if(a==='del'){canvas.remove(o);closePanel();afterChange()}
    else if(a==='group'){if(o.type==='activeSelection'){const g=o.toGroup();g._name='گروپ';afterChange();selectionPanel(g)}else toast('کئی چیزیں منتخب کریں')}
    else if(a==='toimg'){const url=o.toDataURL({format:'png',multiplier:3});
      fabric.Image.fromURL(url,img=>{img.set({left:o.left,top:o.top});img._name='تصویر';canvas.remove(o);canvas.add(img);canvas.setActiveObject(img);afterChange();selectionPanel(img)})}
    else if(a==='repeat'){o.clone(cl=>{for(let r=0;r<3;r++)for(let c=0;c<3;c++){if(!r&&!c)continue;
      cl.clone(cc=>{cc.set({left:o.left+c*(o.getScaledWidth()+14),top:o.top+r*(o.getScaledHeight()+14)});canvas.add(cc)},['_name'])}
      afterChange()},['_name'])}});
}
function canvasSettings(){
  openPanel('Canvas Settings',`
   <div class="row"><button class="chip" id="csGrid">Grid آن/آف</button><button class="chip" id="csSnap">Snap آن/آف</button>
   <button class="chip" id="csTrans">Transparent BG</button></div>
   <label>Page Color — صفحے کا رنگ</label>${swatchesHTML(canvas.backgroundColor)}
   <label>Resize Paper</label><div class="row">${SIZES.map(s=>`<button class="chip" data-cs-size="${s[1]}x${s[2]}">${s[0]}</button>`).join('')}</div>
   <div class="grid2"><button class="action light" id="csMulti">Multi-Select سب منتخب</button>
   <button class="action light" id="csUpdateTexts">Update All Texts</button>
   <button class="action danger" id="csDeleteAll">Delete All سب حذف</button>
   <button class="action light" id="csSave">Save محفوظ</button></div>`,'settings');
  $('#csGrid').onclick=()=>{const w=$('#stageWrap');w.style.backgroundImage=w.style.backgroundImage==='none'?'':'none';toast('گرڈ بدل گیا')};
  $('#csSnap').onclick=()=>{snapOn=!snapOn;toast(snapOn?'Snap آن':'Snap آف')};
  $('#csTrans').onclick=()=>{canvas.backgroundColor=null;canvas.requestRenderAll();afterChange();toast('پس منظر شفاف ہو گیا، PNG میں شفاف رہے گا')};
  document.querySelectorAll('#panelBody .sw').forEach(b=>b.onclick=()=>{canvas.backgroundColor=b.dataset.color;canvas.requestRenderAll();afterChange()});
  document.querySelectorAll('[data-cs-size]').forEach(b=>b.onclick=()=>{const[w,h]=b.dataset.csSize.split('x').map(Number);setSize(w,h);afterChange()});
  $('#csMulti').onclick=()=>{const all=canvas.getObjects().filter(o=>o.selectable!==false);
    canvas.setActiveObject(new fabric.ActiveSelection(all,{canvas}));canvas.requestRenderAll();syncFloatTop();closePanel()};
  $('#csUpdateTexts').onclick=()=>{canvas.getObjects().forEach(o=>{if(o.type==='textbox')o.set('dirty',true)});canvas.requestRenderAll();toast('تمام متن تازہ ہو گئے')};
  $('#csDeleteAll').onclick=()=>{canvas.getObjects().slice().forEach(o=>canvas.remove(o));afterChange();closePanel();toast('سب حذف ہو گیا')};
  $('#csSave').onclick=saveToMyDesigns;
}
let snapOn=true;
function drawPanel(){
  openPanel('Draw / Pen Tool',`<p style="color:#567">کینوس پر انگلی یا ماؤس سے لکیریں بنائیں۔</p>
   <label>قلم کا رنگ</label>${swatchesHTML('#064e3b')}
   <div class="row"><label>موٹائی</label><input type="range" id="penW" min="1" max="30" value="5"></div>
   <div class="grid2"><button class="action" id="penOn">ڈرائنگ شروع</button><button class="action light" id="penOff">ڈرائنگ بند</button></div>`,'draw');
  const setBrush=()=>{canvas.freeDrawingBrush=new fabric.PencilBrush(canvas);
    canvas.freeDrawingBrush.width=+$('#penW').value};
  setBrush();
  document.querySelectorAll('#panelBody .sw').forEach(b=>b.onclick=()=>{canvas.freeDrawingBrush.color=b.dataset.color});
  $('#penW').oninput=setBrush;
  $('#penOn').onclick=()=>{canvas.isDrawingMode=true;closePanel();toast('اب کینوس پر بنائیں')};
  $('#penOff').onclick=()=>{canvas.isDrawingMode=false;afterChange()};
}
function tablePanel(){
  openPanel('Table — جدول',`<div class="row"><label>قطاریں</label><input type="range" id="tbR" min="1" max="8" value="3"><span id="tbRv">3</span></div>
   <div class="row"><label>کالم</label><input type="range" id="tbC" min="1" max="6" value="3"><span id="tbCv">3</span></div>
   <button class="action" id="tbAdd">جدول لگائیں</button>`,'table');
  $('#tbR').oninput=e=>$('#tbRv').textContent=e.target.value;
  $('#tbC').oninput=e=>$('#tbCv').textContent=e.target.value;
  $('#tbAdd').onclick=()=>{const R=+$('#tbR').value,C=+$('#tbC').value,cw=Math.min(130,(W-80)/C),ch=52,objs=[];
    for(let r=0;r<R;r++)for(let c=0;c<C;c++){
      objs.push(new fabric.Rect({left:c*cw,top:r*ch,width:cw,height:ch,fill:r===0?'#064e3b':'#ffffff',stroke:'#c9a227',strokeWidth:1.5}));
      objs.push(new fabric.Textbox(r===0?'عنوان':'متن',{left:c*cw+6,top:r*ch+8,width:cw-12,fontSize:19,
        fill:r===0?'#f2d57e':'#123',fontFamily:'PDMS Kalam',textAlign:'center',direction:'rtl'}))}
    const g=new fabric.Group(objs,{left:40,top:H/2-R*ch/2});g._name='جدول';
    canvas.add(g);canvas.setActiveObject(g);afterChange();selectionPanel(g)};
}
function backgroundsPanel(){
  const bgs=[['#064e3b','زمردی'],['#f8f3e3','کریم'],['#1e3a8a','نیلا'],['#581c87','جامنی'],['#7c2d12','بھورا'],['#111827','سیاہ'],['#ffffff','سفید'],['#0f766e','فیروزی']];
  openPanel('Backgrounds — پس منظر','<div class="add-grid">'+bgs.map(b=>`<button data-bg="${b[0]}"><span style="background:${b[0]};width:44px;height:44px;border-radius:12px;border:1.5px solid #ccc"></span>${b[1]}</button>`).join('')+'</div>','backgrounds');
  document.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{canvas.backgroundColor=b.dataset.bg;canvas.requestRenderAll();afterChange()});
}
/* richer ADD NEW */
tools.add=function(){
  const items=[['متن','T','text'],['تصویر','🖼','image'],['شکلیں','◆','shape'],['فونٹ','ا','fonts'],
   ['ٹیمپلیٹ','▦','templates'],['بارڈر','▣','border'],['پس منظر','🎨','backgrounds'],['Draw','✎','draw'],
   ['Table','▥','table'],['Effects','✦','fx'],['Gradient','◐','fill'],['Settings','⚙','settings']];
  openPanel('ADD NEW — نیا شامل کریں','<div class="add-grid">'+items.map(i=>`<button data-add="${i[2]}"><span>${i[1]}</span>${i[0]}</button>`).join('')+'</div>','add');
  document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const a=b.dataset.add;
    if(a==='border'){const r=new fabric.Rect({left:18,top:18,width:W-36,height:H-36,fill:'transparent',stroke:'#c9a227',strokeWidth:4});
      r._name='بارڈر';canvas.add(r);canvas.setActiveObject(r);afterChange();selectionPanel(r)}
    else if(a==='backgrounds')backgroundsPanel();
    else if(a==='draw')drawPanel();else if(a==='table')tablePanel();
    else if(a==='fx')effectsPanel();else if(a==='fill')fillPanel();else if(a==='settings')canvasSettings();
    else tools[a]()});
};
/* snap + drawing finish hooks (canvas exists at boot) */
canvas.on('object:moving',e=>{if(!snapOn)return;const o=e.target;
  if(Math.abs(o.left+o.getScaledWidth()/2-W/2)<8)o.left=W/2-o.getScaledWidth()/2;
  if(Math.abs(o.top+o.getScaledHeight()/2-H/2)<8)o.top=H/2-o.getScaledHeight()/2});
canvas.on('path:created',e=>{e.path._name='ڈرائنگ';canvas.isDrawingMode=false;afterChange();toast('ڈرائنگ بن گئی')});
window.__salfi.effectsPanel=effectsPanel;window.__salfi.objectMenu=objectMenu;
window.__salfi.canvasSettings=canvasSettings;window.__salfi.fillPanel=fillPanel;
