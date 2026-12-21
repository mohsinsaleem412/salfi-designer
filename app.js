'use strict';
const $=s=>document.querySelector(s);
let canvas, W=540,H=675, zoom=1, history=[], hi=-1, restoring=false, saveTimer;
const FONTS=['PDMS Kalam','Noto Nastaliq Urdu','Noto Naskh Arabic','Roboto'];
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
 fabric.Object.prototype.set({cornerColor:'#c9a227',cornerStrokeColor:'#064e3b',borderColor:'#c9a227',cornerSize:26,transparentCorners:false,padding:6});
 canvas.on('selection:created',onSel);canvas.on('selection:updated',onSel);canvas.on('selection:cleared',()=>{if(panelMode==='sel')closePanel()});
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

function showEditor(){$('#home').hidden=true;$('#editor').hidden=false;requestAnimationFrame(fitZoom)}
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

function onSel(){const o=canvas.getActiveObject();if(o)selectionPanel(o)}
function selectionPanel(o){
 const isText=['textbox','text','i-text'].includes(o.type);
 let h='';
 if(isText)h+=`<label>متن</label><textarea id="pText" rows="3">${escapeHtml(o.text||'')}</textarea>
 <div class="row"><label>فونٹ</label><select id="pFont" style="flex:1">${FONTS.map(f=>`<option ${o.fontFamily===f?'selected':''}>${f}</option>`).join('')}</select></div>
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
  <button class="action danger" id="pDel">حذف کریں</button>
 </div>`;
 openPanel(nameOf(o),h,'sel');
 const done=()=>{canvas.requestRenderAll();pushHistory();autosave()};
 if(isText){
  $('#pText').oninput=e=>{o.set('text',e.target.value);canvas.requestRenderAll();autosave()};
  $('#pText').onchange=done;
  $('#pFont').onchange=e=>{o.set('fontFamily',e.target.value);done()};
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
$('#homeBtn').onclick=()=>{closePanel();$('#editor').hidden=true;$('#home').hidden=false};
$('#exportBtn').onclick=()=>{if($('#editor').hidden){toast('پہلے ڈیزائن کھولیں');return}tools.save()};

/* ---------- home ---------- */
$('#templates').innerHTML=TEMPLATES.map(t=>`<button class="tpl" data-tpl="${t.id}"><img src="thumbs/${t.id}.png" alt="${t.name}"><span>${t.name}</span></button>`).join('');
document.querySelectorAll('#templates [data-tpl]').forEach(b=>b.onclick=()=>openTemplate(TEMPLATES.find(t=>t.id===b.dataset.tpl)));
$('#sizes').innerHTML=SIZES.map((s,i)=>`<button data-i="${i}">${s[0]}<br><small>${s[1]}×${s[2]}</small></button>`).join('');
document.querySelectorAll('#sizes button').forEach(b=>b.onclick=()=>{const s=SIZES[+b.dataset.i];blank(s[1],s[2])});

/* ---------- boot ---------- */
initCanvas();
(async()=>{await document.fonts.ready;
 const saved=localStorage.getItem('salfi-designer-autosave');
 if(saved){try{const d=JSON.parse(saved);if(d.objects&&d.objects.length>1){showEditor();await loadDesign(d,d.width,d.height);toast('پچھلا ڈیزائن واپس آ گیا')}}catch(e){}}
})();
let deferredPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('#installBtn').hidden=false});
$('#installBtn').onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;$('#installBtn').hidden=true}};
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
window.__salfi={get canvas(){return canvas},openTemplate,importFile,exportImage,serialize,TEMPLATES,loadDesign};
