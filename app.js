'use strict';
/* Urdu Editor v4 — free Urdu design editor. Own UI/icons/templates; no AI image/video, no premium/ads. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>'o'+Math.random().toString(36).slice(2,10);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ---------- own SVG icon set (stroke style, drawn for this app) ---------- */
const P={
home:'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z',plus:'M12 5v14M5 12h14',
online:'M4 5h16v14H4zM4 9h16M8 15h5',folder:'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
font:'M5 20L12 4l7 16M7.5 14h9',play:'M7 5l12 7-12 7z',menu:'M4 7h16M4 12h16M4 17h16',
layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',pages:'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
align:'M4 5v14M8 7h9M8 12h13M8 17h7',move:'M12 3v18M3 12h18M12 3l-3 3m3-3 3 3M12 21l-3-3m3 3 3-3M3 12l3-3m-3 3 3 3M21 12l-3-3m3 3-3 3',
undo:'M8 6L4 10l4 4M4 10h9a6 6 0 0 1 0 12h-3',redo:'M16 6l4 4-4 4M20 10h-9a6 6 0 0 0 0 12h3',
save:'M5 4h11l3 3v13H5zM8 4v5h8V4M8 20v-7h8v7',x:'M6 6l12 12M18 6L6 18',back:'M14 5l-7 7 7 7',
check:'M4 12l5 5L20 6',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
copy:'M9 9h11v11H9zM5 15H4V4h11v1',eye:'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
eyeOff:'M3 3l18 18M10 6a10 10 0 0 1 2 0c6.5 0 10 6 10 6a17 17 0 0 1-3 3.5M6.5 7C3.8 8.8 2 12 2 12s3.5 6 10 6c1.5 0 2.8-.3 4-.8',
lock:'M6 11h12v10H6zM9 11V8a3 3 0 0 1 6 0v3',unlock:'M6 11h12v10H6zM9 11V8a3 3 0 0 1 5.8-1.3',
image:'M4 5h16v14H4zM4 16l5-5 3 3 3-3 5 5M9 9h.01',gallery:'M4 5h16v14H4zM4 16l5-5 3 3 3-3 5 5M9 9h.01',
stock:'M12 3l2.5 5.5L20 9l-4 4 1 6-5-2.8L7 19l1-6-4-4 5.5-.5z',text:'M5 6V4h14v2M12 4v16M9 20h6',
tools:'M14 7a4 4 0 0 1 5.6-3.6L16 7l1 3 3.6-1.4A4 4 0 0 1 17 14l-8.5 8.5a2.1 2.1 0 0 1-3-3L14 11z',
border:'M4 4h16v16H4zM8 8h8v8H8z',table:'M4 5h16v14H4zM4 10h16M4 15h16M10 5v14M16 5v14',
draw:'M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3',pen:'M5 19c4-1 12-9 14-14l-4 1C10 8 6 14 5 19zM5 19l-1 2 2-1M14 5l3 1-1 3',
logo:'M12 3l7 4v10l-7 4-7-4V7zM12 8l3 2v4l-3 2-3-2v-4z',special:'M5 19c6 0 14-8 14-14-6 0-14 8-14 14zM5 19c2-6 6-10 10-12',
shapes:'M7 4h10v10H7zM14 14a5 5 0 1 0 5 5 5 5 0 0 0-5-5z',png:'M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9zM5 15l.9 2.1L8 18l-2.1.9L5 21l-.9-2.1L2 18l2.1-.9z',
bg:'M4 5h16v14H4zM4 16l5-5 3 3 3-3 5 5M17 8h.01',resize:'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',
transparent:'M4 4h8v8H4zM12 12h8v8h-8zM12 4h8v8h-8zM4 12h8v8H4z',color:'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-.5-1.5.5-2.5S17 15 19 13.5A9 9 0 0 0 12 3zM7.5 10h.01M12 7.5h.01M16.5 10h.01',
gradient:'M4 5h16v14H4zM4 12h16M8 5v14M16 5v14',pattern:'M5 5h4v4H5zM15 5h4v4h-4zM10 10h4v4h-4zM5 15h4v4H5zM15 15h4v4h-4z',
skew:'M7 5h13l-3 14H4z',shadow:'M7 7h11v11H7zM4 4h11v11',opacity:'M12 3a9 9 0 1 0 0 18zM12 3v18',
stroke:'M5 19L19 5M14 4h6v6M4 14v6h6',size:'M4 20L20 4M14 4h6v6M4 14v6h6',
format:'M6 4h12M12 4v16M8 20h8',spacing:'M4 6v12M20 6v12M8 12h8M8 12l3-3M8 12l3 3M16 12l-3-3M16 12l-3 3',
curve:'M3 17c6-9 12-9 18-3M3 17h.01M21 14h.01',effect:'M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7zM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z',
deselect:'M6 6l12 12M18 6L6 18M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',edit:'M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z',
flipH:'M12 3v18M7 7L3 12l4 5V7zM17 7l4 5-4 5V7z',flipV:'M3 12h18M7 7l5-4 5 4H7zM7 17l5 4 5-4H7z',
front:'M8 8h12v12H8zM4 16V4h12',back2:'M4 4h12v12H4zM8 8v12h12V8',group:'M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7zM4 13h7v7H4z',
ungroup:'M3 3h6v6H3zM15 15h6v6h-6zM15 3h6v6h-6zM3 15h6v6H3zM10 12h4',blend:'M9 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM15 9a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
blur:'M5 12h.01M9 8h.01M13 12h.01M17 8h.01M9 16h.01M17 16h.01M21 12h.01',repeat:'M5 5h6v6H5zM13 13h6v6h-6zM13 5h6v6h-6zM5 13h6v6H5z',
crop:'M6 2v16h16M2 6h16v16',eraser:'M5 15l8-9 6 6-5 5H8zM3 21h18',join:'M7 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM17 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM9 11l6 2',
path:'M5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 15c0-6 14-2 14-6',
cube:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12L4 7.5M12 12v9',pivot:'M12 12h.01M12 3v4M12 17v4M3 12h4M17 12h4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
mask:'M4 5h16v14H4zM9 10a3 3 0 1 0 6 0 3 3 0 0 0-6 0z',download:'M12 4v11M7 11l5 5 5-5M4 20h16',
share:'M12 3v12M7 8l5-5 5 5M5 13v8h14v-8',search:'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM20 20l-4-4',
upload:'M12 16V5M7 10l5-5 5 5M4 20h16',mic:'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
paste:'M8 4h8v3H8zM8 5H6v15h12V5h-2',translate:'M4 6h9M8 4v2c0 4-2.5 7-5 9M6 9c1.5 3 4 5.5 7 7M13 20l4-9 4 9M14.5 16.5h5',
grid:'M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16',settings:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1',
more:'M5 12h.01M12 12h.01M19 12h.01',dots:'M12 5h.01M12 12h.01M12 19h.01',
rotate:'M20 12a8 8 0 1 1-2.3-5.6M20 3v5h-5',zoom:'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM20 20l-4-4M11 8v6M8 11h6',
qr:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 14v.01M14 20v.01M20 20v.01',
filter:'M4 5h16l-6 7v6l-4 2v-8z',wand:'M5 19L16 8M14 4l.7 1.8L16.5 6.5l-1.8.7L14 9l-.7-1.8L11.5 6.5l1.8-.7zM19 11l.5 1.3 1.3.5-1.3.5L19 15l-.5-1.7-1.3-.5 1.3-.5z'};
const ic=(n,cls)=>`<svg class="${cls||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]||P.shapes}"/></svg>`;
/* ---------- state ---------- */
let canvas,W=540,H=675,zoom=1,history=[],hi=-1,restoring=false,saveTimer,designId=null,designName='My Design',designFolder='Unfiled';
let pages=[{name:'Page 1',w:540,h:675,bg:'#ffffff',json:null}],pageIdx=0;
let canvasLocked=false,sheetStack=[],pendingFontName=null,imgPurpose='add',fontFilter='all',fontQuery='';
let settings=Object.assign({grid:true,guides:true,rulers:false,snap:true,distances:true,fold:false,autosave:true,pinch:true,handle:14,selPad:6},JSON.parse(localStorage.getItem('salfi-settings')||'{}'));
let recentColors=JSON.parse(localStorage.getItem('salfi-recent-colors')||'[]');
let installedFonts={}; try{installedFonts=JSON.parse(localStorage.getItem('salfi-installed-fonts')||'{}')}catch(e){}
const BUILTIN=['PDMS Kalam','Noto Nastaliq Urdu','Noto Naskh Arabic','Roboto'];
const FONT_REGISTRY=window.FONT_REGISTRY||[];
const COLORS=['#000000','#ffffff','#064e3b','#0a7a5c','#c9a227','#e8c766','#b91c1c','#dc2626','#ea580c','#f59e0b','#facc15','#84cc16','#16a34a','#0d9488','#0891b2','#2563eb','#1e3a8a','#7c3aed','#c026d3','#db2777','#f9a8d4','#78350f','#57534e','#9ca3af'];
const GRADIENTS=[['#064e3b','#0a7a5c'],['#c9a227','#f3dd9a'],['#1e3a8a','#38bdf8'],['#7c2d12','#f59e0b'],['#831843','#db2777'],['#111827','#6b7280'],['#065f46','#a7f3d0'],['#7c3aed','#c026d3'],['#b91c1c','#f97316'],['#0f766e','#facc15'],['#312e81','#818cf8'],['#500724','#fb7185']];
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2800)}
function busy(on,txt){$('#busy').hidden=!on;if(txt)$('#busyText').textContent=txt}
function saveSettings(){localStorage.setItem('salfi-settings',JSON.stringify(settings))}
function nameOf(o){return o._name||(o.type==='textbox'||o.type==='text'||o.type==='i-text'?(o.text||'Text').split('\n')[0].slice(0,28):o.type==='image'?'Image':o.type==='group'?'Group':o.type==='path'?'Path':'Shape')}
function isText(o){return o&&['textbox','text','i-text'].includes(o.type)}
function sel(){return canvas?canvas.getActiveObject():null}
function afterChange(){if(!canvas)return;canvas.requestRenderAll();pushHistory();autosave();syncToolbar();syncObjTools()}
function done(){afterChange()}
/* ---------- fonts ---------- */
function fontEntry(n){return FONT_REGISTRY.find(f=>f.name===n)}
function fontAvailable(n){return BUILTIN.includes(n)||!!installedFonts[n]||!!(fontEntry(n)&&fontEntry(n).file)}
const loadedFonts=new Set(BUILTIN);
async function ensureFont(name){
 if(loadedFonts.has(name))return true;
 let src=null;const e=fontEntry(name);
 if(installedFonts[name])src=installedFonts[name];else if(e&&e.file)src=e.file;else return false;
 try{const ff=new FontFace(name,`url(${src})`);await ff.load();document.fonts.add(ff);loadedFonts.add(name);return true}catch(err){return false}
}
async function ensureAllBundled(){for(const f of FONT_REGISTRY)if(f.file)await ensureFont(f.name);for(const n in installedFonts)await ensureFont(n)}
const FONT_MAP={'a-jameel-noori-nastaleeq':'Noto Nastaliq Urdu','jameel noori nastaleeq':'Noto Nastaliq Urdu','alqalam-alvi-nastaleeq':'Noto Nastaliq Urdu','alqalam alvi nastaleeq':'Noto Nastaliq Urdu','aslam':'PDMS Kalam','opensans-extrabold':'OpenSans Extrabold','coolvetica':'Montserrat','roboto':'Roboto'};
function mapFont(n){if(!n)return 'Noto Nastaliq Urdu';const k=String(n).toLowerCase();if(FONT_MAP[k])return FONT_MAP[k];const hit=FONT_REGISTRY.find(f=>f.name.toLowerCase()===k);if(hit)return hit.name;if(BUILTIN.includes(n))return n;return /[؀-ۿ]/.test(n)?'Noto Nastaliq Urdu':'Roboto'}
/* ---------- own templates (generated, editable layers) ---------- */
function T(o){o._name=o._name||'';return o}
function bgRect(w,h,fill){return{type:'rect',left:0,top:0,width:w,height:h,fill,selectable:false,_name:'Background'}}
function frame(w,h,color,inset){return{type:'rect',left:inset,top:inset,width:w-inset*2,height:h-inset*2,fill:'transparent',stroke:color,strokeWidth:3,rx:18,ry:18,_name:'Frame'}}
function txtO(text,top,size,fill,w,extra){return Object.assign({type:'textbox',text,left:36,top,width:w-72,fontSize:size,fill,fontFamily:'Noto Nastaliq Urdu',textAlign:'center',direction:'rtl',lineHeight:1.75,styles:{},_name:text.split('\n')[0].slice(0,26)},extra||{})}
function archPath(w,h,color){const cx=w/2;return{type:'path',path:`M ${cx-w*.34} ${h*.9} L ${cx-w*.34} ${h*.34} Q ${cx-w*.34} ${h*.1} ${cx} ${h*.05} Q ${cx+w*.34} ${h*.1} ${cx+w*.34} ${h*.34} L ${cx+w*.34} ${h*.9} Z`,fill:'transparent',stroke:color,strokeWidth:3,_name:'Arch'}}
function crescentO(cx,cy,r,color){return{type:'path',path:`M ${cx+r*.75} ${cy-r} A ${r} ${r} 0 1 0 ${cx+r*.75} ${cy+r} A ${r*.82} ${r*.82} 0 1 1 ${cx+r*.75} ${cy-r} Z`,fill:color,_name:'Crescent'}}
function starO(cx,cy,r,color){let d='';for(let i=0;i<16;i++){const a=Math.PI*i/8-Math.PI/2,rr=i%2?r*.45:r;d+=(i?'L':'M')+(cx+rr*Math.cos(a)).toFixed(1)+' '+(cy+rr*Math.sin(a)).toFixed(1)+' '}return{type:'path',path:d+'Z',fill:color,_name:'Star'}}
function tplMake(cfg){return()=>{const w=cfg.w,h=cfg.h;const objs=[bgRect(w,h,cfg.bg),frame(w,h,cfg.accent,20),frame(w,h,cfg.accent,30),archPath(w,h,cfg.accent),crescentO(w/2,86,26,cfg.accent),starO(w/2+52,66,11,cfg.accent),
 txtO(cfg.kicker,122,25,cfg.accent,w,{fontFamily:'PDMS Kalam'}),
 txtO(cfg.title,182,cfg.ts||58,cfg.fg,w,{fontWeight:'bold'}),
 {type:'rect',left:w/2-70,top:cfg.lineY||300,width:140,height:4,fill:cfg.accent,rx:2,ry:2,_name:'Line'},
 txtO(cfg.sub,(cfg.lineY||300)+26,29,cfg.fg,w),
 txtO(cfg.detail,(cfg.lineY||300)+118,25,cfg.accent,w,{fontFamily:'PDMS Kalam'}),
 txtO(cfg.footer,h-96,24,cfg.fg,w,{fontFamily:'PDMS Kalam'})];
 return{background:cfg.bg,objects:objs}}}
const TEMPLATES=[
 {id:'mehfil',name:'محفلِ ذکر و نعت',cat:'Mehfil',w:540,h:675,thumb:'thumbs/mehfil.png',make:tplMake({w:540,h:675,bg:'#053b2e',accent:'#e8c766',fg:'#ffffff',kicker:'بسم اللہ الرحمن الرحیم',title:'محفلِ ذکر و نعت',sub:'تمام احباب کو شرکت کی دعوت ہے',detail:'بروز جمعہ • بعد نمازِ عشاء',footer:'مقام: جامع مسجد • رابطہ: 0300-0000000'})},
 {id:'khutba',name:'خطبۂ جمعہ',cat:'Khutba',w:540,h:675,thumb:'thumbs/khutba.png',make:tplMake({w:540,h:675,bg:'#ffffff',accent:'#c9a227',fg:'#053b2e',kicker:'خطبۂ جمعہ',title:'سیرتِ نبوی ﷺ',sub:'خطیب: مولانا صاحب',detail:'بروز جمعہ • 12:30 بجے',footer:'جامع مسجد اہلِ حدیث'})},
 {id:'admission',name:'داخلہ اشتہار',cat:'Ads',w:540,h:675,thumb:'thumbs/admission.png',make:tplMake({w:540,h:675,bg:'#1e3a8a',accent:'#facc15',fg:'#ffffff',kicker:'داخلہ جاری ہے',title:'نورانی قاعدہ و حفظ',sub:'بچوں اور بچیوں کے لیے',detail:'صبح و شام کی کلاسیں',footer:'رابطہ: 0300-0000000'})},
 {id:'flex',name:'فلیکس بینر',cat:'Flex',w:900,h:450,thumb:'thumbs/flex.png',make:tplMake({w:900,h:450,bg:'#7c2d12',accent:'#fde68a',fg:'#ffffff',kicker:'سالانہ اجتماع',title:'عظیم الشان کانفرنس',ts:64,lineY:252,sub:'تمام مسلمانوں کو دعوتِ عام ہے',detail:'بروز اتوار • صبح 9 بجے',footer:'مقام: مرکزی گراؤنڈ'})},
 {id:'dua',name:'دعائیہ پوسٹ',cat:'Dua',w:540,h:540,thumb:'thumbs/dua.png',make:tplMake({w:540,h:540,bg:'#312e81',accent:'#e8c766',fg:'#ffffff',kicker:'دعا',title:'یا اللہ! رحم فرما',ts:52,lineY:262,sub:'ہمارے گناہ معاف فرما اور ہمیں ہدایت دے۔ آمین',detail:'',footer:'حافظ محسن سلفی'})},
 {id:'dars',name:'درسِ قرآن',cat:'Dars',w:540,h:675,thumb:'thumbs/dars.png',make:tplMake({w:540,h:675,bg:'#fffbeb',accent:'#b45309',fg:'#451a03',kicker:'ہفتہ وار درس',title:'درسِ قرآن مجید',sub:'سورۃ الکہف کی تفسیر',detail:'بروز ہفتہ • بعد نمازِ مغرب',footer:'جامع مسجد • خواتین کے لیے پردے کا انتظام'})},
 {id:'mehfil2',name:'محفلِ میلاد',cat:'Mehfil',w:540,h:675,make:tplMake({w:540,h:675,bg:'#500724',accent:'#fda4af',fg:'#ffffff',kicker:'محفلِ نعت',title:'نعت خوانی کی محفل',sub:'مشہور نعت خواں تشریف لائیں گے',detail:'بروز ہفتہ • بعد نمازِ عشاء',footer:'مقام: مرکزی جامع مسجد'})},
 {id:'khutba2',name:'جمعہ مبارک',cat:'Khutba',w:540,h:540,make:tplMake({w:540,h:540,bg:'#064e3b',accent:'#ffffff',fg:'#ffffff',kicker:'جمعہ مبارک',title:'جمعہ کا دن',ts:56,lineY:262,sub:'درود شریف کی کثرت کریں',detail:'سورۃ الکہف کی تلاوت کریں',footer:'حافظ محسن سلفی'})},
 {id:'business',name:'کاروباری اشتہار',cat:'Business',w:540,h:675,make:tplMake({w:540,h:675,bg:'#111827',accent:'#38bdf8',fg:'#ffffff',kicker:'خصوصی پیشکش',title:'آپ کا کاروبار',sub:'معیاری خدمت، مناسب قیمت',detail:'آج ہی رابطہ کریں',footer:'فون: 0300-0000000'})},
 {id:'quote',name:'اقوالِ زریں',cat:'Quotes',w:540,h:540,make:tplMake({w:540,h:540,bg:'#f8fafc',accent:'#0a7a5c',fg:'#12211c',kicker:'اقوالِ زریں',title:'علم نور ہے',ts:58,lineY:262,sub:'جو علم حاصل کرتا ہے، وہ روشنی پاتا ہے۔',detail:'',footer:'Salfi Graphics'})},
 {id:'ramadan',name:'رمضان مبارک',cat:'Islamic',w:540,h:675,make:tplMake({w:540,h:675,bg:'#0c2d48',accent:'#e8c766',fg:'#ffffff',kicker:'رمضان مبارک',title:'ماہِ رمضان',sub:'روزہ، نماز اور تلاوت کا مہینہ',detail:'اللہ ہم سب کی عبادت قبول فرمائے',footer:'حافظ محسن سلفی'})},
 {id:'eid',name:'عید مبارک',cat:'Islamic',w:540,h:540,make:tplMake({w:540,h:540,bg:'#14532d',accent:'#fde68a',fg:'#ffffff',kicker:'عید مبارک',title:'عید کی خوشیاں',ts:54,lineY:262,sub:'اللہ آپ کی زندگی خوشیوں سے بھر دے۔ آمین',detail:'',footer:'حافظ محسن سلفی'})}];
const SIZES=[['Poster 4:5',540,675],['Square 1:1',600,600],['Story 9:16',540,960],['Flex 2:1',900,450],['A4',595,842],['یوٹیوب 16:9',960,540],['Card',640,400],['Banner',1000,360]];
/* own shape / element libraries (SVG paths generated here) */
function polyPath(n,r,inner){let d='';const m=inner?n*2:n;for(let i=0;i<m;i++){const a=Math.PI*2*i/m-Math.PI/2,rr=inner&&i%2?r*inner:r;d+=(i?'L':'M')+(100+rr*Math.cos(a)).toFixed(1)+' '+(100+rr*Math.sin(a)).toFixed(1)+' '}return d+'Z'}
const SHAPES=[
 ['Square','basic','M20 20h160v160H20Z'],['Rounded Square','basic','M45 20h110a25 25 0 0 1 25 25v110a25 25 0 0 1-25 25H45a25 25 0 0 1-25-25V45a25 25 0 0 1 25-25Z'],
 ['Circle','basic','M100 15a85 85 0 1 0 0 170 85 85 0 0 0 0-170Z'],['Ellipse','basic','M100 40a90 60 0 1 0 0 120 90 60 0 0 0 0-120Z'],
 ['Triangle','basic','M100 18L182 172H18Z'],['Diamond','basic','M100 12L178 100L100 188L22 100Z'],
 ['Pentagon','basic',polyPath(5,86)],['Hexagon','basic',polyPath(6,86)],['Octagon','basic',polyPath(8,86)],
 ['Star','basic',polyPath(5,88,.45)],['8-Point Star','Islamic',polyPath(8,88,.62)],['12-Point Star','Islamic',polyPath(12,88,.72)],
 ['Crescent','Islamic','M132 14A86 86 0 1 0 132 186 68 68 0 1 1 132 14Z'],['Arch','Islamic','M35 188V78Q35 30 100 12Q165 30 165 78v110Z'],
 ['Dome','Islamic','M20 188h160M35 188v-38Q35 78 100 30q65 48 65 120v38Z'],['Minaret','Islamic','M88 188V60l12-38 12 38v128Z'],
 ['Heart','basic','M100 178C40 132 18 98 18 66a42 42 0 0 1 82-14 42 42 0 0 1 82 14c0 32-22 66-82 112Z'],
 ['Arrow Right','Arrows','M15 78h105V45l65 55-65 55v-33H15Z'],['Arrow Up','Arrows','M78 185V80H45l55-65 55 65h-33v105Z'],
 ['Check','basic','M25 108l48 48L178 42l-18-18-87 102-30-30Z'],['Cross','basic','M78 18h44v60h60v44h-60v60H78v-60H18V78h60Z'],
 ['Blob 1','blob','M100 14c44 0 84 30 84 76s-36 96-84 96-86-42-86-92 40-80 86-80Z'],['Blob 2','blob','M62 22c42-16 104 8 116 52s-14 96-58 112-96-16-106-60 8-88 48-104Z'],
 ['Wave','blob','M8 120c30-44 62 22 92-16s62 22 92-16v100H8Z'],['Ribbon','header-footer','M14 62h172l-22 38 22 38H14l22-38Z'],
 ['Header Bar','header-footer','M8 70h184v60H8zM8 70l30 30-30 30M192 70l-30 30 30 30'],['Footer Wave','header-footer','M0 90c50-40 90 30 140 0s50 20 60 8v102H0Z'],
 ['Bar Chart','table chart','M25 175V95h34v80zM83 175V55h34v120zM141 175V80h34v95z'],['Pie','table chart','M100 100V15a85 85 0 1 1-60 145Z'],
 ['Shield','Islamic','M100 12l72 24v58c0 48-32 78-72 94-40-16-72-46-72-94V36Z'],['Book','Islamic','M100 42C78 24 48 20 22 28v132c26-8 56-4 78 14 22-18 52-22 78-14V28c-26-8-56-4-78 14z']];
const BORDER_DEFS=[
 ['Simple Frame','Basic','rect'],['Double Frame','Basic','double'],['Round Frame','Basic','round'],['Classic Corners','Classic','corners'],
 ['Gold Frame','Classic','gold'],['Floral Corners','Floral','floral'],['Leaf Corners','Floral','leaves'],['Geometric','Geometric','geo'],
 ['Islamic Arch','Islamic','arch'],['Star Frame','Islamic','stars'],['Dot Frame','Geometric','dots'],['Wave Frame','Classic','wave']];
const BG_DEFS=[
 ['Emerald Gradient','Colors','#053b2e','#0a7a5c'],['Golden Sunset','Colors','#7c2d12','#f59e0b'],['Blue Night','Colors','#0c2d48','#2563eb'],
 ['Purple Evening','Colors','#312e81','#c026d3'],['Pink Morning','Colors','#831843','#fb7185'],['Clean White','Colors','#ffffff','#eef4f1'],
 ['Islamic Arch Green','islamic arch','#053b2e','#0a7a5c'],['Islamic Arch Blue','islamic arch','#0c2d48','#1d4ed8'],
 ['Pakistan Green','pakistan','#01411c','#0a7a5c'],['Black Gold Backdrop','backdrop','#111827','#c9a227'],
 ['Abstract Wave','abstract','#065f46','#38bdf8'],['Beautiful Pink','beautiful','#9d174d','#f9a8d4'],['Misc Earth','misc','#78350f','#fde68a']];
const SPECIAL_TEXT=[
 ['نُور','نام'],['سلام','نام'],['محبت','نام'],['حافظ','نام'],['رحمت','نام'],['برکت','نام'],['ہدایت','نام'],['ایمان','نام'],
 ['دستخط','دستخط'],['Salfi','دستخط'],['محسن سلفی','دستخط'],['بسم اللہ','کیلیگرافی'],['ماشاء اللہ','کیلیگرافی'],['الحمدللہ','کیلیگرافی'],
 ['Education','Education'],['قرآن','Education'],['مسجد','مساجد'],['جامع مسجد','مساجد'],['دعا','دعا'],['آمین','دعا']];
const LOGO_DEFS=[['Crescent Logo','Islamic'],['Star Logo','Islamic'],['Arch Logo','Islamic'],['Book Logo','Education'],['Shield Logo','Business'],['Circle Logo','Business']];
const PNG_DEFS=[['Title Bar Blue','title','#1e3a8a','#38bdf8'],['Title Bar Red','title','#7f1d1d','#dc2626'],['Gold Badge','badges','#92400e','#facc15'],
 ['Green Badge','badges','#053b2e','#0a7a5c'],['Decoration Line','decoration','#c9a227','#e8c766'],['Islamic Decoration','Islamic','#065f46','#e8c766'],
 ['Light Circle','lighting','#f59e0b','#fde68a'],['Light Star','lighting','#eab308','#fef08a']];
const STOCK_DEFS=[['Crescent & Star','Islamic'],['Arch','Islamic'],['Dome','Islamic'],['Star Pattern','Islamic'],['Flower','Nature'],['Leaves','Nature'],['Wave','Abstract'],['Circles','Abstract']];
/* ---------- canvas core ---------- */
function initCanvas(){
 if(canvas)return;
 fabric.Object.prototype.set({transparentCorners:false,cornerColor:'#fff',cornerStrokeColor:'#065f46',borderColor:'#c9a227',cornerSize:settings.handle,padding:settings.selPad,borderScaleFactor:2});
 canvas=new fabric.Canvas('c',{preserveObjectStacking:true,enableRetinaScaling:true,stopContextMenu:true,fireRightClick:false});
 canvas.on('selection:created',onSel);canvas.on('selection:updated',onSel);
 canvas.on('selection:cleared',()=>{syncFloatTop();syncToolbar();hideObjTools()});
 canvas.on('object:modified',()=>{afterChange()});
 canvas.on('object:moving',e=>{snapObject(e.target);syncObjTools()});
 canvas.on('object:scaling',syncObjTools);canvas.on('object:rotating',syncObjTools);
 canvas.on('mouse:dblclick',e=>{if(isText(e.target))addTextSheet(e.target)});
 let pinchD=0;
 canvas.upperCanvasEl.addEventListener('touchmove',e=>{
   if(!settings.pinch||e.touches.length!==2)return;e.preventDefault();
   const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
   if(pinchD)zoom=clamp(zoom*d/pinchD,.08,5),applyZoom();pinchD=d;
 },{passive:false});
 canvas.upperCanvasEl.addEventListener('touchend',()=>pinchD=0);
}
function setSize(w,h){W=w;H=h;pages[pageIdx].w=w;pages[pageIdx].h=h;fitZoom()}
function fitZoom(){const wrap=$('#stageWrap');if(!wrap.clientWidth)return;zoom=clamp(Math.min((wrap.clientWidth-44)/W,(wrap.clientHeight-44)/H),.05,3);applyZoom()}
function applyZoom(){if(!canvas)return;canvas.setZoom(zoom);canvas.setWidth(Math.round(W*zoom));canvas.setHeight(Math.round(H*zoom));const z=$('#zoomPct');if(z)z.textContent=Math.round(zoom*100)+'%';canvas.requestRenderAll();syncObjTools()}
window.addEventListener('resize',()=>{if(!$('#editor').hidden)fitZoom()});
function showEditor(){$('#home').hidden=true;$('#bottomNav').hidden=true;$('#topbar').hidden=true;$('#editor').hidden=false;document.body.classList.add('editing');initCanvas();requestAnimationFrame(()=>{fitZoom();syncFloatTop();syncToolbar();syncChips()})}
function showHome(){closeSheet();$('#layersPanel').hidden=true;$('#editor').hidden=true;$('#home').hidden=false;$('#bottomNav').hidden=false;$('#topbar').hidden=false;document.body.classList.remove('editing');renderMyDesigns();renderHomeRecent()}
function syncFloatTop(){
 const o=sel(),bar=$('#floatTop');
 bar.innerHTML=`<button data-ft="menu" title="مینو">${ic('menu')}</button>`+
 (o?`<button data-ft="layers">${ic('layers')}Layers</button><button data-ft="align">${ic('align')}Align</button><button data-ft="move" class="${sheetMode==='toppop'&&!$('#sheet').hidden?'on':''}">${ic('move')}Move</button>`
   :`<button data-ft="layers">${ic('layers')}Layers</button><button data-ft="pages">${ic('pages')}Pages</button>`)+
 `<span class="spacer"></span><button data-ft="undo" ${hi<=0?'disabled':''} title="Undo">${ic('undo')}Undo</button>
  <button data-ft="redo" ${hi>=history.length-1?'disabled':''} title="Redo">${ic('redo')}Redo</button>
  <button data-ft="save" class="save">${ic('save')}Save</button>`;
 bar.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>{const a=b.dataset.ft;
  if(a==='menu')editorMenu();else if(a==='layers')layersPanel();else if(a==='pages')pagesSheet();
  else if(a==='align')alignSheet();else if(a==='move')moveSheet();
  else if(a==='undo'&&hi>0){hi--;restore(history[hi])}else if(a==='redo'&&hi<history.length-1){hi++;restore(history[hi])}
  else if(a==='save')saveSheet();});
}
function syncChips(){
 $('#canvasChips').innerHTML=`<button class="chip-btn" id="zoomFit">${ic('zoom')}Reset Zoom</button>
 <button class="chip-btn ${canvasLocked?'on':''}" id="canvasLock" title="Canvas lock">${ic(canvasLocked?'lock':'unlock')}</button>
 <button class="chip-btn" id="zoomOut">−</button><span id="zoomPct">${Math.round(zoom*100)}%</span><button class="chip-btn" id="zoomIn">+</button>`;
 $('#zoomFit').onclick=fitZoom;
 $('#zoomIn').onclick=()=>{zoom=clamp(zoom*1.2,.05,5);applyZoom()};
 $('#zoomOut').onclick=()=>{zoom=clamp(zoom/1.2,.05,5);applyZoom()};
 $('#canvasLock').onclick=()=>{canvasLocked=!canvasLocked;canvas.selection=!canvasLocked;canvas.getObjects().forEach(o=>{if(o.selectable!==false)o.evented=!canvasLocked});if(canvasLocked)canvas.discardActiveObject();canvas.requestRenderAll();syncChips();toast(canvasLocked?'Canvas locked':'Canvas unlocked')};
}
function hideObjTools(){$('#objTools').hidden=true}
function syncObjTools(){
 const o=sel(),el=$('#objTools');if(!o||!canvas){el.hidden=true;return}
 const r=o.getBoundingRect(),wrap=$('#stageWrap').getBoundingClientRect(),st=$('#stage').getBoundingClientRect();
 el.hidden=false;
 el.innerHTML=`<button data-ot="move" title="Move">${ic('move')}</button><button data-ot="del" title="Delete">${ic('trash')}</button><button data-ot="dup" title="Duplicate">${ic('copy')}</button><button data-ot="menu" title="More">${ic('menu')}</button>`;
 el.style.left=clamp(st.left-wrap.left+r.left+r.width/2,86,wrap.width-86)+'px';
 el.style.top=clamp(st.top-wrap.top+r.top+r.height+8,8,Math.max(8,wrap.height-56))+'px';
 el.querySelectorAll('[data-ot]').forEach(b=>b.onclick=()=>{const a=b.dataset.ot;
  if(a==='del')deleteSel();else if(a==='dup')duplicateSel();else if(a==='move')moveSheet();else objectMenu(o);});
}
function snapObject(o){
 if(!settings.snap||!o)return;const t=8/zoom,cx=o.left+o.getScaledWidth()/2,cy=o.top+o.getScaledHeight()/2;
 if(Math.abs(cx-W/2)<t)o.left+=W/2-cx;if(Math.abs(cy-H/2)<t)o.top+=H/2-cy;
 if(Math.abs(o.left)<t)o.left=0;if(Math.abs(o.top)<t)o.top=0;
}
function onSel(){syncFloatTop();syncToolbar();syncObjTools();if(!$('#layersPanel').hidden)renderLayers()}
function serialize(){
 return{version:'salfi3',width:W,height:H,background:canvas.backgroundColor||'#ffffff',
  objects:canvas.getObjects().map(o=>o.toObject(['_name','_effect','_curve','_locked','_origFilters','objID','svg','zoomX','zoomY']))};
}
function snapshot(){return JSON.stringify({pages:pages.map((p,i)=>i===pageIdx?{...p,w:W,h:H,bg:canvas.backgroundColor,json:serialize()}:p),pageIdx,name:designName,folder:designFolder})}
function pushHistory(force){if(restoring||!canvas)return;const s=snapshot();if(!force&&history[hi]===s)return;history=history.slice(0,hi+1);history.push(s);if(history.length>50)history.shift();hi=history.length-1;syncFloatTop()}
function autosave(){if(!settings.autosave)return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>{try{localStorage.setItem('urdu-editorer-autosave',snapshot())}catch(e){}},700)}
async function restore(s){restoring=true;try{const d=JSON.parse(s);pages=d.pages;pageIdx=d.pageIdx||0;designName=d.name||designName;await loadPage(pageIdx,true)}finally{restoring=false;syncFloatTop();syncToolbar()}}
function sanitize(obj,imgMap){
 if(!obj||typeof obj!=='object')return obj;
 if(obj.type==='image'&&obj.src){const base=String(obj.src).split('/').pop().replace(/\.[^.]+$/,'');
  if(imgMap&&(imgMap[obj.src]||imgMap[base]))obj.src=imgMap[obj.src]||imgMap[base];
  else if(!/^(data:|blob:|https?:)/.test(obj.src))obj.src='';}
 if(obj.fontFamily)obj.fontFamily=mapFont(obj.fontFamily);
 if(obj.styles)for(const k in obj.styles)for(const j in obj.styles[k])if(obj.styles[k][j].fontFamily)obj.styles[k][j].fontFamily=mapFont(obj.styles[k][j].fontFamily);
 delete obj.clipPath;
 if(Array.isArray(obj.filters)&&obj.filters.length){
  const known=['Brightness','Contrast','Saturation','Blur','Grayscale','Sepia','Invert','HueRotation','Noise','Pixelate','RemoveColor','Gamma','Vibrance','BlendColor','BlendImage','Resize','Convolute'];
  const keep=obj.filters.filter(f=>known.includes(f.type));
  if(keep.length!==obj.filters.length)obj._origFilters=obj.filters;
  obj.filters=keep;
 }
 if(Array.isArray(obj.objects))obj.objects=obj.objects.map(o=>sanitize(o,imgMap)).filter(Boolean);
 return obj;
}
async function loadDesign(data,w,h,imgMap){
 initCanvas();W=w||data.width||540;H=h||data.height||675;
 const d=JSON.parse(JSON.stringify(data));
 d.objects=(d.objects||[]).map(o=>sanitize(o,imgMap)).filter(o=>!(o.type==='image'&&!o.src));
 canvas.backgroundColor=d.background||'#ffffff';
 await new Promise(res=>canvas.loadFromJSON(d,()=>res()));
 canvas.getObjects().forEach(o=>{o.set({cornerSize:settings.handle,padding:settings.selPad});if(o._locked)o.set({lockMovementX:true,lockMovementY:true,lockScalingX:true,lockScalingY:true,lockRotation:true})});
 canvas.discardActiveObject();fitZoom();canvas.requestRenderAll();syncFloatTop();syncToolbar();hideObjTools();
}
async function loadPage(i,keepHistory){
 pageIdx=clamp(i,0,pages.length-1);const p=pages[pageIdx];W=p.w;H=p.h;
 await loadDesign(p.json||{background:p.bg||'#ffffff',objects:[bgRect(p.w,p.h,p.bg||'#ffffff')]},p.w,p.h);
 if(!keepHistory){history=[];hi=-1;pushHistory(true)}
}
function stashPage(){if(canvas)pages[pageIdx]={...pages[pageIdx],w:W,h:H,bg:canvas.backgroundColor,json:serialize()}}
async function newDesign(w,h,name){
 designId=null;designName=name||'My Design';designFolder='Unfiled';
 pages=[{name:'Page 1',w,h,bg:'#ffffff',json:{background:'#ffffff',objects:[bgRect(w,h,'#ffffff')]}}];pageIdx=0;
 showEditor();await loadPage(0);rememberSize(w,h);toast('New design ready');
}
async function openTemplate(t){
 busy(true,'Opening template…');designId=null;designName=t.name;designFolder='Unfiled';
 pages=[{name:'Page 1',w:t.w,h:t.h,bg:'#ffffff',json:t.make()}];pageIdx=0;showEditor();
 await ensureAllBundled();await loadPage(0);busy(false);toast(t.name+' opened — tap text to edit');
}
function rememberSize(w,h){let r=JSON.parse(localStorage.getItem('salfi-recent-sizes')||'[]');r=[[w,h],...r.filter(s=>s[0]!==w||s[1]!==h)].slice(0,4);localStorage.setItem('salfi-recent-sizes',JSON.stringify(r))}
/* ---------- import .udxz / .udx / json ---------- */
function blobToDataURL(b){return new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b)})}
async function importFile(file){
 busy(true,'Opening file…');
 try{
  const buf=await file.arrayBuffer();const head=new Uint8Array(buf.slice(0,2));
  let data=null,imgMap={};
  if(head[0]===0x50&&head[1]===0x4b){ /* ZIP = .udxz */
   const zip=await JSZip.loadAsync(buf);let jsonText=null;
   for(const name of Object.keys(zip.files)){
    const f=zip.files[name];if(f.dir)continue;
    if(/\.udx$/i.test(name)||/\.json$/i.test(name))jsonText=await f.async('string');
    else if(/\.(objectx|png|jpe?g|webp)$/i.test(name)){const blob=await f.async('blob');const url=await blobToDataURL(new Blob([blob],{type:'image/png'}));imgMap[name]=url;imgMap[name.split('/').pop().replace(/\.[^.]+$/,'')]=url;}
   }
   if(!jsonText)throw new Error('no design json');
   data=JSON.parse(jsonText);
  }else{
   data=JSON.parse(new TextDecoder().decode(buf));
  }
  if(data.pages&&Array.isArray(data.pages)){ /* our project */
   pages=data.pages;pageIdx=data.pageIdx||0;designName=data.name||file.name.replace(/\.[^.]+$/,'');designId=null;
   showEditor();await ensureAllBundled();await loadPage(pageIdx);
  }else{
   const w=data.width||440,h=data.height||570;
   designName=file.name.replace(/\.(udxz|gz|zip|json|udx)(\.[^.]+)?$/i,'').replace(/_\d+_[a-z0-9]+$/i,'');designId=null;designFolder='Unfiled';
   pages=[{name:'Page 1',w,h,bg:data.background||'#ffffff',json:data}];pageIdx=0;
   showEditor();await ensureAllBundled();
   W=w;H=h;await loadDesign(data,w,h,imgMap);history=[];hi=-1;pushHistory(true);stashPage();
  }
  busy(false);toast('Design opened — '+canvas.getObjects().length+' layers');
 }catch(e){busy(false);toast('Could not open this file. Choose a .udxz or project file.')}
}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function exportDataURL(fmt,scale,transparent){
 const prevBg=canvas.backgroundColor,prevZoom=zoom;
 canvas.discardActiveObject();canvas.setZoom(1);
 if(transparent)canvas.backgroundColor=null;
 canvas.setWidth(W);canvas.setHeight(H);canvas.renderAll();
 const url=canvas.toDataURL({format:fmt==='jpeg'?'jpeg':'png',quality:.94,multiplier:scale||2,enableRetinaScaling:false});
 canvas.backgroundColor=prevBg;zoom=prevZoom;applyZoom();
 return url;
}
async function exportImage(fmt,scale,transparent){
 busy(true,'Creating image…');await ensureAllBundled();
 const url=exportDataURL(fmt,scale,transparent);
 const blob=await(await fetch(url)).blob();busy(false);
 download(blob,(designName||'urdu-editor')+'.'+(fmt==='jpeg'?'jpg':'png'));toast('Downloaded');
}
const FONT_EXPORT_MAP={'PDMS Kalam':'aslam','Noto Nastaliq Urdu':'a-jameel-noori-nastaleeq','Noto Naskh Arabic':'alqalam-alvi-nastaleeq','Roboto':'roboto','OpenSans Extrabold':'opensans-extrabold','Montserrat':'coolvetica'};
function randId(n){const c='abcdefghijklmnopqrstuvwxyz0123456789';let r='';for(let i=0;i<n;i++)r+=c[Math.floor(Math.random()*c.length)];return r}
async function buildUdxz(){
 stashPage();
 const zip=new JSZip();const d=serialize();const objectFiles=[];
 const stamp=Date.now();const base='UrduDesigner_Inkpot-_'+stamp;
 const clean=async objs=>{
  for(const o of objs){
   o.version='3.9.2';o.objID=o.objID||randId(6);
   o.clipTo=null;o.excludeFromExport=false;o.strokeUniform=false;
   if(o.selectable===undefined)o.selectable=true;
   if(o.evented===undefined)o.evented=true;
   if(o.fontFamily)o.fontFamily=FONT_EXPORT_MAP[o.fontFamily]||o.fontFamily;
   if(o.styles)for(const k in o.styles)for(const j in o.styles[k])if(o.styles[k][j].fontFamily)o.styles[k][j].fontFamily=FONT_EXPORT_MAP[o.styles[k][j].fontFamily]||o.styles[k][j].fontFamily;
   if(o.fill&&o.fill.colorStops)o.fill.colorStops.forEach(cs=>{if(cs.opacity===undefined)cs.opacity='1'});
   if(o.type==='image'){
     if(o._origFilters)o.filters=o._origFilters;else if(!o.filters)o.filters=[];
     if(o.src&&o.src.startsWith('data:')){
       const name=randId(20);
       objectFiles.push([name+'.ObjectX',o.src.split(',')[1]]);
       o.src='https://localhost/_capacitor_file_/storage/emulated/0/Android/data/fida.pk.urduonpicturepro/files/images/'+name+'.png';
     }
   }
   ['_name','_effect','_curve','_locked','_origFilters','_blur','_filterState','_reflectionOf','_penDot','_node','path','pathSide','pathAlign','pathStartOffset','direction','clipPath'].forEach(k=>{if(k!=='path'||o.type!=='path')delete o[k]});
   if(o.objects)await clean(o.objects);
  }
 };
 await clean(d.objects);
 const bgVal=(typeof d.background==='string'&&d.background&&d.background!=='rgba(0,0,0,0)')?d.background:'#ffffff';
 const udx={version:'3.9.2',objects:d.objects,background:bgVal,
  width:W,height:H,objID:'canvas',backgroundColor:'rgba(0,0,0,0)'};
 const thumb=exportDataURL('jpeg',Math.min(1,340/W));
 zip.file(base+'.jpg',thumb.split(',')[1],{base64:true});
 zip.file(base+'.udx',JSON.stringify(udx));
 objectFiles.forEach(([n,data])=>zip.file(n,data,{base64:true}));
 const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE'});
 const safe=(designName||'Urdu-Editor').replace(/\.(udxz|gz|zip|json)$/i,'').replace(/[\\/:*?"<>|]/g,'-').trim()||'Urdu-Editor';
 return{blob,filename:safe+'.udxz',base};
}
async function exportUdxz(){
 busy(true,'Creating .udxz…');
 const{blob,filename}=await buildUdxz();busy(false);
 download(blob,filename);toast('.udxz downloaded: '+filename);
}
/* ---------- sheet system ---------- */
/* Panel placement matches reference video behaviour; own style/icons.
   popover=ADD NEW floating card+pointer, fullscreen=albums, toppop=Move/Pages under top bar,
   modal=Add Text/New Design/Table centred card, tall=Object Menu/Fonts, bottom=compact tool panel */
const SHEET_MODES={'ADD NEW':'popover','Tools':'popover',
 'Stock Images':'fullscreen','Logos':'fullscreen','Special Text':'fullscreen','Shapes':'fullscreen',
 'Png Images':'fullscreen','Backgrounds':'fullscreen','Templates':'fullscreen','Update All Texts':'fullscreen',
 'Move':'toppop','Pages':'toppop',
 'Add Text':'modal','Edit Text':'modal','New Design':'modal','Insert Table':'modal',
 'Object Menu':'tall','Fonts':'tall','Borders':'borders','Draw':'bar','Pen Tool':'bar','Editing':'bar'};
let sheetMode='bottom',addNewOpen=false;
function sheetBackdrop(){let b=$('#sheetBackdrop');if(!b){b=document.createElement('div');b.id='sheetBackdrop';b.hidden=true;
 b.onclick=()=>closeSheet();document.body.appendChild(b)}return b}
function openSheet(title,html,bind,backFn){
 sheetMode=SHEET_MODES[title]||'bottom';
 const sh=$('#sheet');sh.className='mode-'+sheetMode;sh.dataset.title=title;
 $('#sheetTitle').textContent=title;$('#sheetBody').innerHTML=html;sh.hidden=false;
 const bk=$('#sheetBack');bk.innerHTML=ic('back');bk.hidden=!backFn;bk.onclick=backFn||null;
 sheetBackdrop().hidden=!(sheetMode==='modal'||sheetMode==='tall');
 addNewOpen=(title==='ADD NEW');
 if(canvas&&!$('#editor').hidden)syncToolbar();
 $('#sheetBody').scrollTop=0;if(bind)bind($('#sheetBody'));
}
function closeSheet(){$('#sheet').hidden=true;sheetBackdrop().hidden=true;sheetStack=[];
 if(addNewOpen){addNewOpen=false;if(canvas&&!$('#editor').hidden)syncToolbar()}
 if(canvas&&canvas.isDrawingMode)stopDraw()}
$('#sheetClose').onclick=closeSheet;
function sheetHeadIcons(){$('#sheetClose').innerHTML=ic('x')}
function addObject(o,msg){canvas.add(o);canvas.setActiveObject(o);o.setCoords();closeSheet();afterChange();if(msg)toast(msg);return o}
function centerObj(o){const w=o.getScaledWidth(),h=o.getScaledHeight();o.set({left:(W-w)/2,top:(H-h)/2});return o}
function toolBtn(act,icon,label,cls){return`<button class="tool ${cls||''}" data-tool="${act}">${ic(icon)}${label}</button>`}
function syncToolbar(){
 const bar=$('#toolbar');if(!canvas)return;const o=sel();
 let rows='';
 if(!o){
  rows=`<div class="tool-row">${toolBtn('addnew',addNewOpen?'x':'plus','ADD NEW','addnew'+(addNewOpen?' on':''))}${toolBtn('resize','resize','Resize Paper')}${toolBtn('transparent','transparent','Transparent BG')}${toolBtn('bgcolor','color','BG Color')}${toolBtn('pagecolors','gradient','Page Colors')}${toolBtn('multiselect','group','Multi-Select')}${toolBtn('updatetexts','text','Update All Texts')}${toolBtn('deleteall','trash','Delete All')}${toolBtn('settings','settings','Settings')}</div>`;
 }else if(isText(o)){
  rows=`<div class="tool-row">${toolBtn('delete','trash','Delete')}${toolBtn('size','size','Size')}${toolBtn('stroke','stroke','Stroke')}${toolBtn('shadow','shadow','Shadow')}${toolBtn('duplicate','copy','Duplicate')}${toolBtn('opacity','opacity','Opacity')}</div>
  <div class="tool-row">${toolBtn('deselect','deselect','DESELECT','deselect')}${toolBtn('edittext','edit','Edit')}${toolBtn('font','font','Font')}${toolBtn('color','color','Color')}${toolBtn('gradient','gradient','Gradient')}${toolBtn('format','format','Format')}${toolBtn('spacing','spacing','Spacing')}${toolBtn('curve','curve','Curve')}${toolBtn('texteffect','effect','Text Effect')}${toolBtn('multistyle','special','Multi Style')}${toolBtn('more','more','More')}</div>`;
 }else{
  const isGroup=o.type==='group'||o.type==='activeSelection';
  rows=`<div class="tool-row">${toolBtn('delete','trash','Delete')}${toolBtn('resizeobj','resize','Resize')}${toolBtn('border','border','Border')}${toolBtn('shadow','shadow','Shadow')}${toolBtn('duplicate','copy','Duplicate')}${toolBtn('opacity','opacity','Opacity')}${toolBtn('copy','copy','Copy')}${toolBtn('fliph','flipH','Flip H')}</div>
  <div class="tool-row">${toolBtn('deselect','deselect','DESELECT','deselect')}${isGroup?toolBtn('ungroup','ungroup','Ungroup'):''}${toolBtn('color','color','Colors')}${toolBtn('gradient','gradient','Gradient')}${toolBtn('pattern','pattern','Pattern')}${toolBtn('skew','skew','Skew')}${toolBtn('more','more','More')}</div>`;
 }
 bar.innerHTML=rows;
 bar.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>toolAction(b.dataset.tool));
}
function deleteSel(){const o=sel();if(!o)return;if(o.type==='activeSelection'){o.getObjects().slice().forEach(x=>canvas.remove(x));canvas.discardActiveObject()}else canvas.remove(o);hideObjTools();afterChange();toast('Deleted')}
function duplicateSel(){const o=sel();if(!o)return;o.clone(cl=>{cl.set({left:o.left+26,top:o.top+26});cl._name=nameOf(o)+' copy';canvas.add(cl);canvas.setActiveObject(cl);afterChange()},['_name','_effect'])}
function toolAction(a){
 const o=sel();
 const map={addnew:()=>addNewOpen?closeSheet():addNewSheet(),resize:resizePaperSheet,transparent:()=>{canvas.backgroundColor=canvas.backgroundColor?null:'#ffffff';afterChange();toast(canvas.backgroundColor?'Background restored':'Background transparent')},
 bgcolor:()=>colorSheet('BG Color',canvas.backgroundColor||'#ffffff',c=>{canvas.backgroundColor=c;afterChange()}),
 pagecolors:pageColorsSheet,multiselect:multiSelectMode,updatetexts:updateAllTextsSheet,
 deleteall:()=>confirmModal('Delete everything?','All layers on this page will be deleted.',()=>{canvas.getObjects().slice().forEach(x=>{if(x.selectable!==false)canvas.remove(x)});canvas.discardActiveObject();afterChange();toast('All deleted')}),
 settings:canvasSettingsSheet,delete:deleteSel,duplicate:duplicateSel,copy:duplicateSel,
 deselect:()=>{canvas.discardActiveObject();canvas.requestRenderAll();syncFloatTop();syncToolbar();hideObjTools()},
 size:()=>fontSizeSheet(o),stroke:()=>strokeSheet(o),shadow:()=>shadowSheet(o),opacity:()=>opacitySheet(o),
 edittext:()=>addTextSheet(o),font:()=>fontSheet(o),color:()=>colorSheet('Color',typeof o.fill==='string'?o.fill:'#064e3b',c=>{o.set('fill',c);afterChange()}),
 gradient:()=>gradientSheet(o),format:()=>formatSheet(o),spacing:()=>spacingSheet(o),curve:()=>curveSheet(o),
 texteffect:()=>textEffectsSheet(o),multistyle:()=>multiStyleSheet(o),more:()=>objectMenu(o),
 resizeobj:()=>resizeObjSheet(o),border:()=>strokeSheet(o),pattern:()=>patternSheet(o),skew:()=>skewSheet(o),
 fliph:()=>{o.set('flipX',!o.flipX);afterChange()},ungroup:()=>ungroupObject(o,false)};
 if(map[a])map[a]();
}
function multiSelectMode(){
 canvas.discardActiveObject();toast('Drag to select many objects, or tick them in Layers');
 const objs=canvas.getObjects().filter(x=>x.selectable!==false&&x.visible);
 if(objs.length){const s=new fabric.ActiveSelection(objs,{canvas});canvas.setActiveObject(s);canvas.requestRenderAll();syncToolbar();syncObjTools()}
}
function confirmModal(title,body,onOk){
 $('#modalTitle').textContent=title;$('#modalBody').innerHTML=`<p class="sub">${esc(body)}</p>`;$('#modal').hidden=false;
 $('#modalCancel').onclick=()=>$('#modal').hidden=true;
 $('#modalOk').onclick=()=>{$('#modal').hidden=true;onOk()};
}
function promptModal(title,label,value,onOk){
 $('#modalTitle').textContent=title;
 $('#modalBody').innerHTML=`<div class="field"><label>${esc(label)}</label><input type="text" id="modalInput" value="${esc(value||'')}"></div>`;
 $('#modal').hidden=false;setTimeout(()=>$('#modalInput').focus(),60);
 $('#modalCancel').onclick=()=>$('#modal').hidden=true;
 $('#modalOk').onclick=()=>{const v=$('#modalInput').value.trim();$('#modal').hidden=true;if(v)onOk(v)};
}
/* ---------- ADD NEW (placement like reference; own icons/colours; no Video/Audio/AI) ---------- */
const ADD_ITEMS=[
 ['gallery','gallery','Gallery Pic','#2563eb'],['stock','stock','Stock Images','#7c3aed'],['myfolder','folder','My Folder','#0d9488'],['addtext','text','Add Text','#ea580c'],
 ['tools','tools','Tools','#475569'],['borders','border','Borders','#d97706'],['table','table','Table','#0a7a5c'],['draw','draw','Draw','#dc2626'],
 ['pen','pen','Pen Tool','#7c3aed'],['logos','logo','Logos','#0a7a5c'],['special','special','Special Text','#0d9488'],['shapes','shapes','Shapes','#0a7a5c'],
 ['png','png','Png Images','#2563eb'],['backgrounds','bg','Backgrounds','#2563eb'],['templates','online','Templates','#065f46'],['fonts','font','Fonts','#c9a227']];
function addNewSheet(){
 openSheet('ADD NEW',`<div class="add-grid">${ADD_ITEMS.map(([a,i,l,c])=>`<button class="add-item" data-add="${a}"><span class="add-ic" style="background:linear-gradient(145deg,${c},${c}cc)">${ic(i)}</span>${l}</button>`).join('')}</div>`,el=>{
  el.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addAction(b.dataset.add));
 });
}
function addAction(a){
 const map={gallery:()=>{imgPurpose='add';$('#imgInput').click()},stock:()=>albumSheet('Stock Images',STOCK_DEFS.map(s=>({name:s[0],cat:s[1],kind:'stock'})),addStock),
 myfolder:myFolderSheet,addtext:()=>addTextSheet(null),tools:toolsSheet,borders:bordersSheet,table:tableSheet,draw:drawSheet,pen:penSheet,
 logos:()=>albumSheet('Logos',LOGO_DEFS.map(s=>({name:s[0],cat:s[1],kind:'logo'})),addLogo),
 special:()=>albumSheet('Special Text',SPECIAL_TEXT.map(s=>({name:s[0],cat:s[1],kind:'special'})),addSpecial),
 shapes:shapesSheet,png:()=>albumSheet('Png Images',PNG_DEFS.map(s=>({name:s[0],cat:s[1],kind:'png',c1:s[2],c2:s[3]})),addPng),
 backgrounds:backgroundsSheet,templates:templatesSheet,fonts:()=>fontSheet(sel()&&isText(sel())?sel():null)};
 if(map[a])map[a]();
}
function albumSheet(title,items,onPick,previewFn){
 const cats=['All',...new Set(items.map(i=>i.cat))];let cat='All',q='';
 const render=()=>{
  const list=items.filter(i=>(cat==='All'||i.cat===cat)&&(!q||i.name.toLowerCase().includes(q)||i.cat.includes(q)));
  openSheet(title,`<div class="album-search"><input id="albQ" type="search" placeholder="Search albums…" value="${esc(q)}"></div>
   <div class="chips">${cats.map(c=>`<button class="chip ${c===cat?'on':''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
   <div class="album-grid">${list.map((i,idx)=>`<button class="album-item" data-i="${items.indexOf(i)}"><span class="prev">${previewFn?previewFn(i):albumPreview(i)}</span><small>${esc(i.name)}</small></button>`).join('')||'<p class="sub">Nothing found.</p>'}</div>`,el=>{
   el.querySelector('#albQ').oninput=e=>{q=e.target.value.trim().toLowerCase();const pos=e.target.selectionStart;render();const n=$('#albQ');n.focus();n.setSelectionRange(pos,pos)};
   el.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{cat=b.dataset.cat;render()});
   el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>onPick(items[+b.dataset.i]));
  },addNewSheet);
 };
 render();
}
function albumPreview(i){
 if(i.kind==='special')return`<span class="big-word">${esc(i.name)}</span>`;
 if(i.kind==='png')return`<span style="display:block;width:82%;height:44px;border-radius:14px;background:linear-gradient(135deg,${i.c1},${i.c2})"></span>`;
 if(i.kind==='logo')return`<span style="color:#065f46">${ic('logo')}</span>`;
 if(i.kind==='stock')return`<span style="color:#065f46;transform:scale(1.7)">${ic('stock')}</span>`;
 return ic('shapes');
}
function svgObj(path,fill,name,scale){
 return new Promise(res=>{const o=new fabric.Path(path,{fill:fill||'#065f46',stroke:'transparent'});o._name=name;
  const s=(scale||190)/Math.max(o.width,o.height);o.scale(s);centerObj(o);res(o)});
}
async function addStock(i){
 const paths={'Crescent & Star':SHAPES.find(s=>s[0]==='Crescent')[2],'Arch':SHAPES.find(s=>s[0]==='Arch')[2],'Dome':SHAPES.find(s=>s[0]==='Dome')[2],
 'Star Pattern':polyPath(8,88,.62),'Flower':polyPath(6,86,.55),'Leaves':'M100 12C150 60 160 130 100 188 40 130 50 60 100 12Z','Wave':SHAPES.find(s=>s[0]==='Wave')[2],'Circles':polyPath(12,88,.8)};
 addObject(await svgObj(paths[i.name]||polyPath(8,88,.62),'#0a7a5c',i.name,210),i.name+' added');
}
async function addLogo(i){
 const shapeName={'Crescent Logo':'Crescent','Star Logo':'8-Point Star','Arch Logo':'Arch','Book Logo':'Book','Shield Logo':'Shield','Circle Logo':'Circle'}[i.name];
 const sh=await svgObj(SHAPES.find(s=>s[0]===shapeName)[2],'#065f46',i.name,150);sh.set({left:W/2-75,top:H/2-130});
 const t=new fabric.Textbox('Salfi Graphics',{left:W/2-150,top:H/2+40,width:300,fontSize:34,fill:'#053b2e',fontFamily:'Roboto',fontWeight:'bold',textAlign:'center'});t._name='لوگو متن';
 const g=new fabric.Group([sh,t]);g._name=i.name;addObject(centerObj(g),'Logo added — you can edit the text');
}
async function addSpecial(i){
 await ensureFont('Noto Nastaliq Urdu');
 const t=new fabric.Textbox(i.name,{left:W/2-170,top:H/2-60,width:340,fontSize:64,fill:'#065f46',fontFamily:'Noto Nastaliq Urdu',fontWeight:'bold',textAlign:'center',direction:'rtl',lineHeight:1.8,
  shadow:new fabric.Shadow({color:'rgba(201,162,39,.55)',blur:6,offsetX:3,offsetY:3})});t._name=i.name;
 addObject(t,'Special text added — change colour and font');
}
function addPng(i){
 const rect=new fabric.Rect({left:W/2-170,top:H/2-55,width:340,height:110,rx:26,ry:26,
  fill:new fabric.Gradient({type:'linear',coords:{x1:0,y1:0,x2:340,y2:110},colorStops:[{offset:0,color:i.c1},{offset:1,color:i.c2}]}),
  shadow:new fabric.Shadow({color:'rgba(0,0,0,.28)',blur:16,offsetY:6})});rect._name=i.name;
 addObject(rect,i.name+' added');
}
function shapesSheet(){
 albumSheet('Shapes',SHAPES.map(s=>({name:s[0],cat:s[1],path:s[2],kind:'shape'})),async i=>{
  addObject(await svgObj(i.path,'#0a7a5c',i.name,200),i.name+' added');
 },i=>`<svg viewBox="0 0 200 200" style="width:56px;height:56px"><path d="${i.path}" fill="#0a7a5c"/></svg>`);
}
function bordersSheet(){
 albumSheet('Borders',BORDER_DEFS.map(s=>({name:s[0],cat:s[1],kind:s[2]})),i=>addBorder(i),
  i=>`<span style="display:block;width:78%;height:50px;border:3px ${i.kind==='dots'?'dotted':i.kind==='double'?'double':'solid'} #c9a227;border-radius:${i.kind==='round'?'16px':'5px'}"></span>`);
}
function addBorder(i){
 const m=26,objs=[];
 const base={fill:'transparent',stroke:'#c9a227',strokeWidth:4};
 if(i.kind==='double'){objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,...base}));objs.push(new fabric.Rect({left:m+12,top:m+12,width:W-2*m-24,height:H-2*m-24,...base,strokeWidth:2}))}
 else if(i.kind==='round')objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,rx:36,ry:36,...base}));
 else if(i.kind==='arch')objs.push(new fabric.Path(`M ${m} ${H-m} L ${m} ${H*.32} Q ${m} ${m} ${W/2} ${m*.6} Q ${W-m} ${m} ${W-m} ${H*.32} L ${W-m} ${H-m} Z`,base));
 else if(i.kind==='corners'||i.kind==='floral'||i.kind==='leaves'||i.kind==='geo'||i.kind==='stars'){
  objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,...base,strokeWidth:2}));
  [[m,m],[W-m,m],[m,H-m],[W-m,H-m]].forEach(([x,y])=>{
   const p=i.kind==='stars'?polyPath(8,40,.62):i.kind==='floral'?polyPath(6,40,.55):i.kind==='leaves'?'M0-42C26-10 26 22 0 42-26 22-26-10 0-42Z':i.kind==='geo'?polyPath(4,42):'M-42 42V-20Q-42-42-20-42h62';
   const o=new fabric.Path(p,{fill:i.kind==='corners'?'transparent':'#c9a227',stroke:'#c9a227',strokeWidth:4,left:x-42,top:y-42});objs.push(o);});
 }else if(i.kind==='dots')objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,...base,strokeDashArray:[2,10],strokeLineCap:'round',strokeWidth:6}));
 else if(i.kind==='wave')objs.push(new fabric.Path(`M ${m} ${m+16} Q ${W/4} ${m-12} ${W/2} ${m+16} T ${W-m} ${m+16} L ${W-m} ${H-m-16} Q ${3*W/4} ${H-m+12} ${W/2} ${H-m-16} T ${m} ${H-m-16} Z`,base));
 else if(i.kind==='gold')objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,...base,strokeWidth:9}));
 else objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,...base}));
 objs.forEach(o=>o._name=i.name);
 const g=new fabric.Group(objs);g._name='Border: '+i.name;addObject(g,'Border added — Ungroup separates its parts');
}
function backgroundsSheet(){
 albumSheet('Backgrounds',BG_DEFS.map(s=>({name:s[0],cat:s[1],c1:s[2],c2:s[3],kind:'bg'})),i=>{
  const grad=new fabric.Gradient({type:'linear',gradientUnits:'pixels',coords:{x1:0,y1:0,x2:W,y2:H},colorStops:[{offset:0,color:i.c1},{offset:1,color:i.c2}]});
  canvas.backgroundColor=grad;
  const bg=canvas.getObjects().find(o=>o._name==='Background'&&o.selectable===false);
  if(bg)bg.set('fill',grad);
  if(i.cat==='islamic arch'){const a=new fabric.Path(`M ${W*.14} ${H} L ${W*.14} ${H*.3} Q ${W*.14} ${H*.06} ${W/2} ${H*.03} Q ${W*.86} ${H*.06} ${W*.86} ${H*.3} L ${W*.86} ${H} Z`,{fill:'transparent',stroke:'rgba(232,199,102,.8)',strokeWidth:4});a._name='Arch Background';canvas.add(a);canvas.sendToBack(a);if(bg)canvas.sendToBack(bg)}
  closeSheet();afterChange();toast('Background applied');
 },i=>`<span style="display:block;width:88%;height:56px;border-radius:13px;background:linear-gradient(135deg,${i.c1},${i.c2})"></span>`);
}
function templatesSheet(){
 openSheet('Templates',`<div class="album-grid">${TEMPLATES.map(t=>`<button class="album-item" data-tpl="${t.id}"><span class="prev">${t.thumb?`<img src="${t.thumb}" style="max-height:58px;border-radius:8px">`:ic('online')}</span><small>${esc(t.name)}</small></button>`).join('')}</div>`,el=>{
  el.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=()=>{closeSheet();openTemplate(TEMPLATES.find(t=>t.id===b.dataset.tpl))});
 },addNewSheet);
}
/* ---------- Add Text (English/اردو, Paste, Clear, Translate, Huroof, Curved) ---------- */
const ROMAN_URDU={assalam:'اسلام',salam:'سلام',alaikum:'علیکم',allah:'اللہ',muhammad:'محمد',naat:'نعت',mehfil:'محفل',masjid:'مسجد',quran:'قرآن',dua:'دعا',ameen:'آمین',mubarak:'مبارک',jummah:'جمعہ',juma:'جمعہ',eid:'عید',ramadan:'رمضان',hafiz:'حافظ',mohsin:'محسن',salfi:'سلفی',dars:'درس',khutba:'خطبہ',madrasa:'مدرسہ',ilm:'علم',noor:'نور',rahmat:'رحمت',barkat:'برکت',hidayat:'ہدایت',iman:'ایمان',mohabbat:'محبت',shukriya:'شکریہ',khush:'خوش',aamad:'آمد',dawat:'دعوت',aam:'عام',khas:'خاص',salana:'سالانہ',ijtima:'اجتماع',conference:'کانفرنس',poster:'پوسٹر',design:'ڈیزائن',graphics:'گرافکس',online:'آن لائن',class:'کلاس',admission:'داخلہ',rabta:'رابطہ',muqam:'مقام',waqt:'وقت',din:'دن',raat:'رات',subah:'صبح',sham:'شام'};
function translateRoman(s){return s.split(/(\s+)/).map(w=>ROMAN_URDU[w.toLowerCase()]||w).join('')}
function addTextSheet(target){
 let lang=target&&/[؀-ۿ]/.test(target.text)?'ur':'ur',curved=!!(target&&target._curve);
 const render=()=>{
 openSheet(target?'Edit Text':'Add Text',`
  <div class="seg"><button data-lang="en" class="${lang==='en'?'on':''}">English</button><button data-lang="ur" class="${lang==='ur'?'on':''}">اردو</button></div>
  <div class="field"><textarea id="txtInput" dir="${lang==='ur'?'rtl':'ltr'}" placeholder="${lang==='ur'?'Type here…':'Type here…'}">${esc(target?target.text:'')}</textarea></div>
  <div class="row wrap">
   <button class="pill" id="txtPaste">${'Paste'}</button><button class="pill" id="txtClear">Clear</button>
   <button class="pill" id="txtTranslate">Translate</button><button class="pill" id="txtHuroof">Huroof</button>
   <button class="pill ${curved?'gold':''}" id="txtCurved">Curved Text</button><button class="pill" id="txtMic">🎙 Voice typing</button>
  </div>
  <div id="huroofBox" hidden><div class="sec-title">SPECIAL CHARACTERS</div>
   <div class="huroof">${'ﷲ ﷺ ؓ ؒ ٭ ٰ ّ ْ َ ِ ُ ً ٍ ٌ ـٰ ۝ ﴿ ﴾ « » ، ۔ ؟'.split(' ').map(c=>`<button data-h="${c}">${c}</button>`).join('')}</div></div>
  <div class="row" style="margin-top:16px"><button class="big-btn ghost" id="txtCancel" style="flex:1">Cancel</button>
  <button class="big-btn" id="txtAdd" style="flex:2;background:linear-gradient(145deg,#16a34a,#15803d)">✓ ${target?'Update Text':'Add to design'}</button></div>`,el=>{
  const ta=el.querySelector('#txtInput');setTimeout(()=>ta.focus(),80);
  el.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;const v=ta.value;render();$('#txtInput').value=v});
  el.querySelector('#txtClear').onclick=()=>{ta.value='';ta.focus()};
  el.querySelector('#txtPaste').onclick=async()=>{try{ta.value+=await navigator.clipboard.readText();toast('Pasted')}catch(e){toast('Browser denied permission — long-press to Paste')}};
  el.querySelector('#txtTranslate').onclick=()=>{const v=translateRoman(ta.value);if(v!==ta.value){ta.value=v;lang='ur';ta.dir='rtl';toast('Converted to Urdu')}else toast('Word not in dictionary — write in Urdu')};
  el.querySelector('#txtHuroof').onclick=()=>{const b=el.querySelector('#huroofBox');b.hidden=!b.hidden};
  el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{ta.setRangeText(b.dataset.h,ta.selectionStart,ta.selectionEnd,'end');ta.focus()});
  el.querySelector('#txtCurved').onclick=()=>{curved=!curved;const v=ta.value;render();$('#txtInput').value=v};
  el.querySelector('#txtMic').onclick=()=>{
   const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!SR){toast('Voice typing is not available in this browser');return}
   const r=new SR();r.lang=lang==='ur'?'ur-PK':'en-US';r.onresult=e=>{ta.value+=e.results[0][0].transcript};r.onerror=()=>toast('Voice not heard');r.start();toast('Speak… listening');};
  el.querySelector('#txtCancel').onclick=closeSheet;
  el.querySelector('#txtAdd').onclick=async()=>{
   const v=ta.value.trim();if(!v){toast('Write some text first');return}
   if(target){target.set('text',v);target._name=v.split('\n')[0].slice(0,26);closeSheet();afterChange();
    if(curved&&!target._curve)curveSheet(target);else toast('Text updated');return}
   await ensureFont(lang==='ur'?'Noto Nastaliq Urdu':'Roboto');
   const t=new fabric.Textbox(v,{left:W/2-170,top:H/2-50,width:340,fontSize:lang==='ur'?42:36,fill:'#053b2e',
    fontFamily:lang==='ur'?'Noto Nastaliq Urdu':'Roboto',textAlign:'center',direction:lang==='ur'?'rtl':'ltr',lineHeight:1.75});
   t._name=v.split('\n')[0].slice(0,26);addObject(t,'متن added');
   if(curved)curveSheet(t);
  };
 },addNewSheet);};
 render();
}
function updateAllTextsSheet(){
 const texts=canvas.getObjects().filter(isText);
 if(!texts.length){toast('No text on this page');return}
 openSheet('Update All Texts',texts.map((t,i)=>`<div class="field"><label>${i+1}. ${esc(nameOf(t))}</label><input type="text" data-ut="${i}" value="${esc(t.text)}"></div>`).join('')+
 `<button class="big-btn" id="utApply" style="width:100%">Update All</button>`,el=>{
  el.querySelector('#utApply').onclick=()=>{el.querySelectorAll('[data-ut]').forEach(inp=>{const t=texts[+inp.dataset.ut];t.set('text',inp.value);t._name=inp.value.slice(0,26)});closeSheet();afterChange();toast('All texts updated')};
 });
}
/* ---------- fonts sheet ---------- */
function fontListHTML(preview){
 const all=[...BUILTIN.map(n=>({name:n,lang:/Roboto/.test(n)?'en':'ur',file:'builtin'})),
  ...FONT_REGISTRY.filter(f=>!BUILTIN.includes(f.name)),
  ...Object.keys(installedFonts).filter(n=>!fontEntry(n)).map(n=>({name:n,lang:'ur',file:'installed'}))];
 const list=all.filter(f=>{
   if(fontFilter==='ur'&&f.lang!=='ur')return false;
   if(fontFilter==='en'&&f.lang!=='en')return false;
   if(fontFilter==='installed'&&!installedFonts[f.name])return false;
   if(fontFilter==='available'&&!fontAvailable(f.name))return false;
   return !fontQuery||f.name.toLowerCase().includes(fontQuery);});
 return list.map(f=>{
  const ok=fontAvailable(f.name),sample=f.lang==='ur'?(preview||'محفلِ ذکر و نعت'):(preview&&!/[؀-ۿ]/.test(preview)?preview:'Salfi Design');
  return`<button class="font-row" data-font="${esc(f.name)}"><span class="font-prev">
   <span class="sample" style="font-family:'${esc(ok?f.name:'Noto Nastaliq Urdu')}'">${esc(sample)}</span>
   <small>${esc(f.name)}</small></span>
   <span class="font-badge ${ok?'ok':'up'}">${installedFonts[f.name]?'Installed':ok?'Available':'Upload'}</span></button>`}).join('')||'<p class="sub">کوئی فونٹ نہیں ملا۔</p>';
}
function fontSheet(target){
 const preview=target?target.text.split('\n')[0].slice(0,26):'';
 const chips=[['all','All'],['ur','اردو'],['en','English'],['available','Available'],['installed','Installed']];
 openSheet('Fonts',`<div class="album-search"><input id="fontQ" type="search" placeholder="Search fonts…" value="${esc(fontQuery)}">
  <button class="pill gold" id="fontUploadBtn">Upload Font</button></div>
  <div class="chips">${chips.map(([v,l])=>`<button class="chip ${fontFilter===v?'on':''}" data-ff="${v}">${l}</button>`).join('')}</div>
  <p class="sub">Fonts with real files apply instantly. For the rest, upload your own font file and it will work under that name.</p>
  <div id="fontRows">${fontListHTML(preview)}</div>`,el=>{
  const bind=()=>el.querySelectorAll('[data-font]').forEach(b=>b.onclick=async()=>{
   const name=b.dataset.font;
   if(!fontAvailable(name)){pendingFontName=name;toast(name+' — choose your font file');$('#fontInput').click();return}
   await ensureFont(name);
   if(target&&isText(target)){target.set('fontFamily',name);closeSheet();afterChange();toast(name+' applied')}
   else toast(name+' ready — select text to apply');
  });
  bind();ensureAllBundled().then(()=>{const r=$('#fontRows');if(r&&!r._done){r._done=true;r.innerHTML=fontListHTML(preview);bind()}});
  el.querySelector('#fontQ').oninput=e=>{fontQuery=e.target.value.trim().toLowerCase();$('#fontRows').innerHTML=fontListHTML(preview);bind()};
  el.querySelectorAll('[data-ff]').forEach(b=>b.onclick=()=>{fontFilter=b.dataset.ff;fontSheet(target)});
  el.querySelector('#fontUploadBtn').onclick=()=>{pendingFontName=null;$('#fontInput').click()};
 },addNewSheet);
}
/* ---------- color / gradient / pattern ---------- */
function swatchesHTML(cur){
 return`<div class="swatches">${COLORS.map(c=>`<button class="sw ${c===cur?'on':''}" data-color="${c}" style="background:${c}" title="${c}"></button>`).join('')}
 <input type="color" id="colorPick" value="${/^#[0-9a-f]{6}$/i.test(cur||'')?cur:'#064e3b'}" title="اپنا رنگ"></div>
 ${recentColors.length?`<div class="sec-title">Recent Colors</div><div class="swatches">${recentColors.map(c=>`<button class="sw" data-color="${c}" style="background:${c}"></button>`).join('')}</div>`:''}`;
}
function rememberColor(c){recentColors=[c,...recentColors.filter(x=>x!==c)].slice(0,12);localStorage.setItem('salfi-recent-colors',JSON.stringify(recentColors))}
function colorSheet(title,cur,onPick){
 openSheet(title,`<div class="seg"><button class="on">Solid</button><button id="csGrad">Gradient</button></div>
  <div class="sec-title">Solid Colors</div>${swatchesHTML(cur)}
  <button class="menu-item" id="csEye">${ic('color')}Eyedropper — pick colour from design</button>`,el=>{
  const pick=c=>{rememberColor(c);onPick(c)};
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>pick(b.dataset.color));
  el.querySelector('#colorPick').oninput=e=>pick(e.target.value);
  el.querySelector('#csGrad').onclick=()=>{const o=sel();if(o)gradientSheet(o);else toast('Select an object first')};
  el.querySelector('#csEye').onclick=()=>{closeSheet();eyedropperMode(c=>{rememberColor(c);onPick(c);toast('Colour picked: '+c)})};
 });
}
function eyedropperMode(cb){
 toast('Tap the design where you want the colour from');
 const handler=e=>{
  const p=canvas.getPointer(e.e);const ctx=canvas.getContext();
  const dpr=canvas.getRetinaScaling?canvas.getRetinaScaling():1;
  try{const px=ctx.getImageData(Math.round(p.x*zoom*dpr),Math.round(p.y*zoom*dpr),1,1).data;
   cb('#'+[px[0],px[1],px[2]].map(v=>v.toString(16).padStart(2,'0')).join(''));}catch(err){toast('Could not pick colour')}
  canvas.off('mouse:down',handler);
 };
 canvas.on('mouse:down',handler);
}
function gradientSheet(o){
 if(!o){toast('Select an object first');return}
 let c1='#064e3b',c2='#c9a227',angle=45;
 const apply=()=>{const r=angle*Math.PI/180,w=o.width||200,h=o.height||200;
  o.set('fill',new fabric.Gradient({type:'linear',gradientUnits:'pixels',
   coords:{x1:w/2-Math.cos(r)*w/2,y1:h/2-Math.sin(r)*h/2,x2:w/2+Math.cos(r)*w/2,y2:h/2+Math.sin(r)*h/2},
   colorStops:[{offset:0,color:c1},{offset:1,color:c2}]}));afterChange()};
 openSheet('Gradient',`<div class="grad-prev" id="gradPrev"></div>
  <div class="sec-title">LINEAR</div><div class="preset-row">${GRADIENTS.map((g,i)=>`<button class="preset" data-g="${i}"><span class="pbox" style="background:linear-gradient(135deg,${g[0]},${g[1]})"></span></button>`).join('')}</div>
  <div class="row"><label>Colour 1 <input type="color" id="gC1" value="${c1}"></label><label>Colour 2 <input type="color" id="gC2" value="${c2}"></label>
  <button class="pill" id="gSwap">⇄ Swap</button></div>
  <div class="slider-row"><label>زاویہ</label><input type="range" id="gAngle" min="0" max="360" value="45"><output id="gAngleOut">45°</output></div>`,el=>{
  const prev=()=>{el.querySelector('#gradPrev').style.background=`linear-gradient(${angle}deg,${c1},${c2})`};prev();
  el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{[c1,c2]=GRADIENTS[+b.dataset.g];el.querySelector('#gC1').value=c1;el.querySelector('#gC2').value=c2;prev();apply()});
  el.querySelector('#gC1').oninput=e=>{c1=e.target.value;prev();apply()};
  el.querySelector('#gC2').oninput=e=>{c2=e.target.value;prev();apply()};
  el.querySelector('#gSwap').onclick=()=>[c1,c2]=[c2,c1],prev(),apply();
  el.querySelector('#gAngle').oninput=e=>{angle=+e.target.value;el.querySelector('#gAngleOut').textContent=angle+'°';prev();apply()};
 });
}
function patternData(kind,color,bg){
 const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');
 x.fillStyle=bg;x.fillRect(0,0,48,48);x.fillStyle=color;x.strokeStyle=color;
 if(kind==='dots'){[12,36].forEach(a=>[12,36].forEach(b=>{x.beginPath();x.arc(a,b,5,0,7);x.fill()}))}
 else if(kind==='stripes'){x.lineWidth=7;for(let i=-48;i<96;i+=18){x.beginPath();x.moveTo(i,52);x.lineTo(i+52,-4);x.stroke()}}
 else if(kind==='grid'){x.lineWidth=2;x.strokeRect(1,1,46,46)}
 else if(kind==='stars'){x.font='30px serif';x.fillText('✦',9,34)}
 else if(kind==='diamonds'){x.beginPath();x.moveTo(24,4);x.lineTo(44,24);x.lineTo(24,44);x.lineTo(4,24);x.closePath();x.fill()}
 return c.toDataURL();
}
function patternSheet(o){
 if(!o){toast('Select an object first');return}
 const kinds=[['dots','Dots'],['stripes','Stripes'],['grid','Grid'],['stars','Stars'],['diamonds','Diamonds']];
 openSheet('Pattern',`<div class="preset-row">${kinds.map(([k,l])=>`<button class="preset" data-p="${k}"><span class="pbox" style="background-image:url(${patternData(k,'#0a7a5c','#e7f4ee')});background-size:32px"></span>${l}</button>`).join('')}</div>
  <div class="sec-title">Pattern colour</div>${swatchesHTML('#0a7a5c')}`,el=>{
  let color='#0a7a5c',kind='dots';
  const apply=()=>{const img=new Image();img.onload=()=>{o.set('fill',new fabric.Pattern({source:img,repeat:'repeat'}));afterChange()};img.src=patternData(kind,color,'#ffffff')};
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{kind=b.dataset.p;apply()});
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{color=b.dataset.color;apply()});
  el.querySelector('#colorPick').oninput=e=>{color=e.target.value;apply()};
 });
}
/* ---------- text tools ---------- */
function sliderRow(id,label,min,max,val,unit){return`<div class="slider-row"><label>${label}</label><input type="range" id="${id}" min="${min}" max="${max}" value="${val}"><output id="${id}Out">${val}${unit||''}</output></div>`}
function bindSlider(el,id,fn,unit){const s=el.querySelector('#'+id);s.oninput=()=>{el.querySelector('#'+id+'Out').textContent=s.value+(unit||'');fn(+s.value)}}
function fontSizeSheet(o){
 openSheet('Font Size',`<div class="ratio-row">${[12,16,20,24,32,48,64,96].map(s=>`<button class="chip" data-fs="${s}">${s}</button>`).join('')}</div>
 ${sliderRow('fsRange','Size',8,220,Math.round(o.fontSize||36))}`,el=>{
  el.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{o.set('fontSize',+b.dataset.fs);afterChange();fontSizeSheet(o)});
  bindSlider(el,'fsRange',v=>{o.set('fontSize',v);afterChange()});
 });
}
function strokeSheet(o){
 openSheet(isText(o)?'Stroke':'Border',`<div class="sec-title">Colour</div>${swatchesHTML(o.stroke||'#c9a227')}
 ${sliderRow('stW','Thickness',0,24,o.strokeWidth||0)}`,el=>{
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{o.set('stroke',b.dataset.color);if(!o.strokeWidth)o.set('strokeWidth',2);afterChange()});
  el.querySelector('#colorPick').oninput=e=>{o.set('stroke',e.target.value);afterChange()};
  bindSlider(el,'stW',v=>{o.set('strokeWidth',v);afterChange()});
 });
}
function shadowSheet(o){
 const cur=o.shadow||{};
 openSheet('Shadow',`<div class="preset-row">
  ${[['normal','Normal'],['soft','Soft'],['glow','Glow'],['long','Long']].map(([k,l])=>`<button class="preset" data-sh="${k}"><span class="pbox" style="box-shadow:${k==='glow'?'0 0 16px #c9a227':k==='long'?'10px 10px 0 #9ca3af':k==='soft'?'5px 5px 12px #9ca3af':'4px 4px 0 #9ca3af'}">ا</span>${l}</button>`).join('')}
  <button class="preset" data-sh="none"><span class="pbox">✕</span>ختم</button></div>
  <div class="sec-title">Shadow colour</div>${swatchesHTML('#000000')}
  ${sliderRow('shBlur','Softness',0,60,cur.blur||10)}${sliderRow('shX','Left / Right',-40,40,cur.offsetX||4)}${sliderRow('shY','Up / Down',-40,40,cur.offsetY||4)}`,el=>{
  const set=patch=>{const s=o.shadow?{color:o.shadow.color,blur:o.shadow.blur,offsetX:o.shadow.offsetX,offsetY:o.shadow.offsetY}:{color:'rgba(0,0,0,.45)',blur:10,offsetX:4,offsetY:4};
   o.set('shadow',new fabric.Shadow({...s,...patch}));afterChange()};
  el.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{const k=b.dataset.sh;
   if(k==='none'){o.set('shadow',null);afterChange();return}
   set(k==='glow'?{blur:26,offsetX:0,offsetY:0}:k==='long'?{blur:0,offsetX:14,offsetY:14}:k==='soft'?{blur:20,offsetX:6,offsetY:6}:{blur:6,offsetX:4,offsetY:4})});
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>set({color:b.dataset.color}));
  el.querySelector('#colorPick').oninput=e=>set({color:e.target.value});
  bindSlider(el,'shBlur',v=>set({blur:v}));bindSlider(el,'shX',v=>set({offsetX:v}));bindSlider(el,'shY',v=>set({offsetY:v}));
 });
}
function opacitySheet(o){
 openSheet('Opacity',sliderRow('opRange','Opacity',5,100,Math.round((o.opacity??1)*100),'%'),el=>{
  bindSlider(el,'opRange',v=>{o.set('opacity',v/100);afterChange()},'%');
 });
}
function formatSheet(o){
 openSheet('Format',`<div class="align-grid">
  <button data-fmt="bold" class="${o.fontWeight==='bold'?'on':''}"><b style="font-size:20px">B</b>Bold</button>
  <button data-fmt="italic" class="${o.fontStyle==='italic'?'on':''}"><i style="font-size:20px">I</i>Italic</button>
  <button data-fmt="underline" class="${o.underline?'on':''}"><u style="font-size:20px">U</u>Underline</button>
  <button data-fmt="linethrough" class="${o.linethrough?'on':''}"><s style="font-size:20px">S</s>Strike</button></div>
  <div class="sec-title">Text Alignment</div><div class="align-grid">
  ${[['right','Right'],['center','Center'],['left','Left'],['justify','Justify']].map(([v,l])=>`<button data-al="${v}" class="${o.textAlign===v?'on':''}">${ic('align')}${l}</button>`).join('')}</div>
  ${sliderRow('lhRange','Line height',80,300,Math.round((o.lineHeight||1.6)*100),'%')}`,el=>{
  el.querySelectorAll('[data-fmt]').forEach(b=>b.onclick=()=>{const f=b.dataset.fmt;
   if(f==='bold')o.set('fontWeight',o.fontWeight==='bold'?'normal':'bold');
   else if(f==='italic')o.set('fontStyle',o.fontStyle==='italic'?'normal':'italic');
   else o.set(f,!o[f]);afterChange();formatSheet(o)});
  el.querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>{o.set('textAlign',b.dataset.al);afterChange();formatSheet(o)});
  bindSlider(el,'lhRange',v=>{o.set('lineHeight',v/100);afterChange()},'%');
 });
}
function spacingSheet(o){
 openSheet('Spacing',sliderRow('csRange','Letter spacing',-100,800,o.charSpacing||0)+sliderRow('wsRange','Word spacing',0,60,0),el=>{
  bindSlider(el,'csRange',v=>{o.set('charSpacing',v);afterChange()});
  bindSlider(el,'wsRange',v=>{o.set('text',o.text.replace(/ +/g,' ').split(' ').join(' '.repeat(1+Math.round(v/20))));afterChange()});
 });
}
function curveSheet(o){
 const cur=o._curve||{type:'bridge',radius:160,spacing:0,angle:0};
 const apply=()=>{
   const r=Math.max(50,cur.radius);
   let d;
   if(cur.type==='circle')d=`M ${-r} 0 A ${r} ${r} 0 1 1 ${r} 0 A ${r} ${r} 0 1 1 ${-r} 0`;
   else if(cur.type==='wave')d=`M ${-r} 0 Q ${-r/2} ${-r*.45} 0 0 T ${r} 0`;
   else if(cur.type==='slope')d=`M ${-r} ${r*.3} L ${r} ${-r*.3}`;
   else if(cur.type==='down')d=`M ${-r} ${-r*.35} Q 0 ${r*.55} ${r} ${-r*.35}`;
   else d=`M ${-r} ${r*.35} Q 0 ${-r*.55} ${r} ${r*.35}`;
   o.set({path:new fabric.Path(d,{fill:'transparent',stroke:'transparent'}),pathSide:'left',pathAlign:'baseline',pathStartOffset:0,angle:cur.angle,charSpacing:cur.spacing*10});
   o._curve={...cur};o.setCoords();afterChange();
 };
 openSheet('Curve Settings',`<div class="preset-row">
  ${[['down','Half Down'],['bridge','Bridge'],['circle','Circle'],['wave','Wave'],['slope','Slope']].map(([k,l])=>`<button class="preset ${cur.type===k?'on':''}" data-cv="${k}"><span class="pbox" style="font-size:15px">اب</span>${l}</button>`).join('')}</div>
  ${sliderRow('cvR','Radius',50,420,cur.radius)}${sliderRow('cvS','Spacing',-10,40,cur.spacing)}${sliderRow('cvA','Angle',-180,180,cur.angle,'°')}
  <button class="big-btn ghost" id="cvOff" style="width:100%">Aa Un-Curve — Straighten</button>`,el=>{
  el.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>{cur.type=b.dataset.cv;apply();curveSheet(o)});
  bindSlider(el,'cvR',v=>{cur.radius=v;apply()});bindSlider(el,'cvS',v=>{cur.spacing=v;apply()});bindSlider(el,'cvA',v=>{cur.angle=v;apply()},'°');
  el.querySelector('#cvOff').onclick=()=>{o.set({path:null,angle:0});delete o._curve;closeSheet();afterChange();toast('Text straightened')};
 });
 apply();
}
function multiStyleSheet(o){
 const words=o.text.split(/\s+/).filter(Boolean);let picked=new Set([0]);
 const render=()=>openSheet('Multi Style',`<p class="sub">Tap words below to select them:</p>
  <div class="word-chips">${words.map((w,i)=>`<button data-w="${i}" class="${picked.has(i)?'on':''}">${esc(w)}${picked.has(i)?' ✓':''}</button>`).join('')}</div>
  <div class="sec-title">Colour</div>${swatchesHTML('#b91c1c')}
  <div class="row wrap"><button class="pill" id="msFont">Font</button><button class="pill" id="msBold">Bold</button>
  <button class="pill" id="msBig">Bigger</button><button class="pill" id="msSmall">Smaller</button></div>
  ${sliderRow('msMove','Up / Down',-40,40,0)}
  <button class="big-btn" id="msDone" style="width:100%">✓ DONE</button>`,el=>{
   const ranges=()=>{let pos=0;return words.map(w=>{const i=o.text.indexOf(w,pos);pos=i+w.length;return[i,i+w.length]})};
   const applyStyle=patch=>{const r=ranges();picked.forEach(i=>o.setSelectionStyles(patch,r[i][0],r[i][1]));afterChange()};
   el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const i=+b.dataset.w;picked.has(i)?picked.delete(i):picked.add(i);render()});
   el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>applyStyle({fill:b.dataset.color}));
   el.querySelector('#colorPick').oninput=e=>applyStyle({fill:e.target.value});
   el.querySelector('#msBold').onclick=()=>applyStyle({fontWeight:'bold'});
   el.querySelector('#msBig').onclick=()=>applyStyle({fontSize:(o.fontSize||36)*1.35});
   el.querySelector('#msSmall').onclick=()=>applyStyle({fontSize:(o.fontSize||36)*.72});
   el.querySelector('#msFont').onclick=()=>fontSheet(o);
   bindSlider(el,'msMove',v=>applyStyle({deltaY:v}));
   el.querySelector('#msDone').onclick=closeSheet;
  });
 render();
}
/* ---------- text effects ---------- */
const EFFECT_CATS=[
 ['bevel','Bevel & Emboss',[['Pillow','#e5e7eb'],['Chisel','#9ca3af'],['Carved','#78716c'],['Gold','#c9a227'],['Pillow Soft','#fde68a'],['Glass','#7dd3fc'],['Metal','#6b7280']]],
 ['inner','Inner Shadow',[['Soft','#6b7280'],['Deep','#111827'],['Gold','#c9a227'],['Green','#065f46']]],
 ['texture','Texture',[['Snow','#f8fafc'],['Grunge','#44403c'],['Noise','#9ca3af'],['Paper','#f5f0e1'],['Rough','#78716c'],['Glitter','#eab308']]],
 ['glass','Glass',[['Clear','#e0f2fe'],['Aqua','#22d3ee'],['Blue Glass','#3b82f6'],['Crystal','#f8fafc'],['Frosted','#e5e7eb'],['Diamond','#a5f3fc']]],
 ['outlines','Outlines',[['Classic','#111827'],['Comic','#facc15'],['Retro','#f97316'],['Rainbow','#22c55e'],['Sunset','#ef4444'],['Neon','#ec4899'],['Candy','#f9a8d4']]],
 ['glow','Glow',[['Cyan','#22d3ee'],['Pink','#ec4899'],['Soft White','#ffffff'],['Gold','#eab308']]],
 ['long','Long Shadow',[['Classic','#9ca3af'],['Dark','#374151'],['Gold','#c9a227'],['Green','#065f46']]],
 ['reflection','Reflection',[['Mirror','#9ca3af'],['Soft','#d1d5db'],['Gold','#c9a227']]]];
function applyEffect(o,cat,preset,depth){
 depth=depth||6;o._effect={cat,preset,depth};
 const col=(EFFECT_CATS.find(c=>c[0]===cat)[2].find(p=>p[0]===preset)||[])[1]||'#c9a227';
 if(cat==='bevel'){o.set({fill:col,stroke:'rgba(0,0,0,.35)',strokeWidth:1,shadow:new fabric.Shadow({color:'rgba(255,255,255,.9)',blur:0,offsetX:-depth/3,offsetY:-depth/3})})}
 else if(cat==='inner'){o.set({fill:col,shadow:new fabric.Shadow({color:'rgba(0,0,0,.65)',blur:depth,offsetX:depth/2,offsetY:depth/2})})}
 else if(cat==='texture'){const img=new Image();img.onload=()=>{o.set('fill',new fabric.Pattern({source:img,repeat:'repeat'}));afterChange()};img.src=patternData(preset==='Glitter'?'stars':preset==='Noise'?'dots':'diamonds',col,'#ffffff');return}
 else if(cat==='glass'){o.set({fill:col,opacity:.82,stroke:'rgba(255,255,255,.9)',strokeWidth:1.5,shadow:new fabric.Shadow({color:'rgba(56,189,248,.6)',blur:depth*2,offsetX:0,offsetY:depth/2})})}
 else if(cat==='outlines'){o.set({stroke:col,strokeWidth:depth,paintFirst:'stroke'})}
 else if(cat==='glow'){o.set({shadow:new fabric.Shadow({color:col,blur:depth*4,offsetX:0,offsetY:0})})}
 else if(cat==='long'){o.set({shadow:new fabric.Shadow({color:col,blur:0,offsetX:depth*2,offsetY:depth*2})})}
 else if(cat==='reflection'){
  canvas.getObjects().filter(x=>x._reflectionOf===o).forEach(x=>canvas.remove(x));
  o.clone(cl=>{cl.set({top:o.top+o.getScaledHeight()+6,flipY:true,opacity:.32,selectable:false,evented:false});cl._name='عکس';cl._reflectionOf=o;canvas.add(cl);afterChange()},['_name']);return}
 afterChange();
}
function textEffectsSheet(o,cat){
 if(!cat){
  openSheet('Text Effects',`<div class="add-grid">${EFFECT_CATS.map(([k,l])=>`<button class="add-item" data-ec="${k}"><span class="add-ic" style="background:linear-gradient(145deg,#065f46,#0a7a5c)">${ic('effect')}</span>${l}</button>`).join('')}</div>
  <button class="menu-item" id="fxNone">${ic('x')}Remove all effects</button>`,el=>{
   el.querySelectorAll('[data-ec]').forEach(b=>b.onclick=()=>textEffectsSheet(o,b.dataset.ec));
   el.querySelector('#fxNone').onclick=()=>{o.set({shadow:null,strokeWidth:0,opacity:1});delete o._effect;canvas.getObjects().filter(x=>x._reflectionOf===o).forEach(x=>canvas.remove(x));closeSheet();afterChange();toast('Effects removed')};
  });return;
 }
 const def=EFFECT_CATS.find(c=>c[0]===cat);let depth=(o._effect&&o._effect.depth)||6;
 openSheet(def[1],`<div class="preset-row">${def[2].map(([n,c])=>`<button class="preset" data-preset="${esc(n)}"><span class="pbox" style="background:${c};color:${c==='#ffffff'||c==='#f8fafc'?'#111':'#fff'}">اب</span>${esc(n)}</button>`).join('')}</div>
 ${sliderRow('fxDepth','Depth',1,20,depth)}${sliderRow('fxSoft','Softness',0,40,10)}${sliderRow('fxOp','Opacity',20,100,100,'%')}`,el=>{
  el.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>applyEffect(o,cat,b.dataset.preset,depth));
  bindSlider(el,'fxDepth',v=>{depth=v;if(o._effect)applyEffect(o,cat,o._effect.preset,v)});
  bindSlider(el,'fxSoft',v=>{if(o.shadow){o.shadow.blur=v;afterChange()}});
  bindSlider(el,'fxOp',v=>{o.set('opacity',v/100);afterChange()},'%');
 },()=>textEffectsSheet(o));
}
/* ---------- object menu (all items working) ---------- */
function objectMenu(o){
 if(!o)return;const isGroup=o.type==='group'||o.type==='activeSelection';
 const items=[
  ['delete','trash','Delete'],['duplicate','copy','Duplicate'],['opacity','opacity','Opacity'],['blend','blend','Blend'],
  ['blur','blur','Blur'],['repeat','repeat','Repeat Pattern'],['lock','lock',o._locked?'Unlock Movement':'Lock Movement'],
  ['convert','image','Convert to Image'],['fliph','flipH','Flip Horizontal'],['flipv','flipV','Flip Vertical'],
  ['skew','skew','Skew'],['pivot','pivot','Pivot Point'],['mask','mask','Mask / Clip to Shape'],['shaping','shapes','Shaping — Round Corners'],
  ...(isGroup?[['ungroup','ungroup','Ungroup'],['break','ungroup','Break Apart']]:[['groupsel','group','Group (all selected)']]),
  ['join','join','Join Paths'],['eraser','eraser','Vector Eraser'],['shapepath','path','Shape Path — Edit Nodes'],
  ['convert3d','cube','Convert to 3D'],['front','front','Bring to Front'],['back','back2','Send to Back']];
 openSheet('Object Menu',`<div class="om-top">
 <button id="omDelete">${ic('trash')}Delete</button><button id="omDup">${ic('copy')}Duplicate</button>
 <button id="omOpacity">${ic('opacity')}Opacity</button><button id="omBlend">${ic('blend')}Blend</button>
 <button id="omClose">${ic('x')}Close</button></div>
 <div class="menu-list">${items.map(([a,i,l])=>`<button class="menu-item" data-om="${a}">${ic(i)}${l}</button>`).join('')}</div>`,el=>{
  el.querySelector('#omClose').onclick=closeSheet;
  el.querySelector('#omDelete').onclick=()=>{closeSheet();deleteSel()};
  el.querySelector('#omDup').onclick=()=>{closeSheet();duplicateSel()};
  el.querySelector('#omOpacity').onclick=()=>opacitySheet(o);
  el.querySelector('#omBlend').onclick=()=>blendSheet(o);
  el.querySelectorAll('[data-om]').forEach(b=>b.onclick=()=>objectAction(b.dataset.om,o));
 });
}
function blendSheet(o){
 const modes=[['source-over','Normal'],['multiply','Multiply'],['screen','Screen'],['overlay','Overlay'],['darken','Darken'],['lighten','Lighten'],['difference','Difference'],['exclusion','Exclusion']];
 openSheet('Blend',`<div class="align-grid">${modes.map(([v,l])=>`<button data-bl="${v}" class="${(o.globalCompositeOperation||'source-over')===v?'on':''}">${ic('blend')}${l}</button>`).join('')}</div>`,el=>{
  el.querySelectorAll('[data-bl]').forEach(b=>b.onclick=()=>{o.set('globalCompositeOperation',b.dataset.bl);afterChange();blendSheet(o)});
 },()=>objectMenu(o));
}
function objectAction(a,o){
 const acts={
  delete:()=>{closeSheet();deleteSel()},duplicate:()=>{closeSheet();duplicateSel()},opacity:()=>opacitySheet(o),blend:()=>blendSheet(o),
  blur:()=>openSheet('Blur',sliderRow('blR','Blur',0,30,o._blur||0),el=>bindSlider(el,'blR',v=>{o._blur=v;
    if(o.type==='image'){o.filters=(o.filters||[]).filter(f=>f.type!=='Blur');if(v)o.filters.push(new fabric.Image.filters.Blur({blur:v/100}));o.applyFilters()}
    else o.set('shadow',v?new fabric.Shadow({color:typeof o.fill==='string'?o.fill:'#065f46',blur:v*2,offsetX:0,offsetY:0}):null);afterChange()}),()=>objectMenu(o)),
  repeat:()=>{const objs=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++){if(!r&&!c)continue;objs.push(new Promise(res=>o.clone(cl=>{cl.set({left:o.left+c*(o.getScaledWidth()+14),top:o.top+r*(o.getScaledHeight()+14)});cl._name=nameOf(o);canvas.add(cl);res()},['_name'])))}
    Promise.all(objs).then(()=>{closeSheet();afterChange();toast('Pattern created — 9 copies')})},
  lock:()=>{o._locked=!o._locked;o.set({lockMovementX:o._locked,lockMovementY:o._locked,lockScalingX:o._locked,lockScalingY:o._locked,lockRotation:o._locked});closeSheet();afterChange();toast(o._locked?'Movement locked':'Unlocked')},
  convert:()=>convertToImage(o),fliph:()=>{o.set('flipX',!o.flipX);closeSheet();afterChange()},
  flipv:()=>{o.set('flipY',!o.flipY);closeSheet();afterChange()},skew:()=>skewSheet(o),
  pivot:()=>openSheet('Pivot Point',`<div class="align-grid">${[['left','top','Top Left'],['center','top','Top Center'],['right','top','Top Right'],['left','center','Middle Left'],['center','center','Center'],['right','center','Middle Right'],['left','bottom','Bottom Left'],['center','bottom','Bottom Center'],['right','bottom','Bottom Right']].map(([x,y,l])=>`<button data-pv="${x},${y}">${ic('pivot')}${l}</button>`).join('')}</div>`,el=>{
    el.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{const[x,y]=b.dataset.pv.split(',');const c=o.getCenterPoint();o.set({originX:x,originY:y});o.setPositionByOrigin(c,x,y);o.setCoords();closeSheet();afterChange();toast('Pivot changed')})},()=>objectMenu(o)),
  mask:()=>{const clip=new fabric.Circle({radius:Math.min(o.getScaledWidth(),o.getScaledHeight())/2,originX:'center',originY:'center',left:o.getCenterPoint().x,top:o.getCenterPoint().y,absolutePositioned:true});
    o.set('clipPath',o.clipPath?null:clip);closeSheet();afterChange();toast(o.clipPath?'Clipped to circle':'Mask removed')},
  shaping:()=>openSheet('Shaping',sliderRow('shR','Corner radius',0,90,o.rx||0),el=>bindSlider(el,'shR',v=>{o.set({rx:v,ry:v});afterChange()}),()=>objectMenu(o)),
  ungroup:()=>ungroupObject(o,false),break:()=>ungroupObject(o,true),
  groupsel:()=>{const all=canvas.getObjects().filter(x=>x.selectable!==false);const s=new fabric.ActiveSelection(all,{canvas});canvas.setActiveObject(s);const g=s.toGroup();g._name='Group';closeSheet();afterChange();toast('Group created')},
  join:joinPaths,eraser:()=>vectorEraser(o),shapepath:()=>shapePathSheet(o),convert3d:()=>convert3D(o),
  front:()=>{canvas.bringToFront(o);closeSheet();afterChange()},back:()=>{canvas.sendToBack(o);const bg=canvas.getObjects().find(x=>x._name==='Background'&&x.selectable===false);if(bg)canvas.sendToBack(bg);closeSheet();afterChange()}};
 if(acts[a])acts[a]();
}
function skewSheet(o){
 openSheet('Skew',sliderRow('skX','Skew X',-60,60,Math.round(o.skewX||0),'°')+sliderRow('skY','Skew Y',-60,60,Math.round(o.skewY||0),'°'),el=>{
  bindSlider(el,'skX',v=>{o.set('skewX',v);afterChange()},'°');bindSlider(el,'skY',v=>{o.set('skewY',v);afterChange()},'°');
 });
}
function resizeObjSheet(o){
 openSheet('Resize',sliderRow('rsW','Width',10,1200,Math.round(o.getScaledWidth()))+sliderRow('rsH','Height',10,1200,Math.round(o.getScaledHeight())),el=>{
  bindSlider(el,'rsW',v=>{o.scaleX=v/o.width;o.setCoords();afterChange()});
  bindSlider(el,'rsH',v=>{o.scaleY=v/o.height;o.setCoords();afterChange()});
 });
}
function convertToImage(o){
 const url=o.toDataURL({format:'png',multiplier:2});
 fabric.Image.fromURL(url,img=>{img.set({left:o.left,top:o.top,angle:o.angle});img.scaleToWidth(o.getScaledWidth());img._name=nameOf(o)+' تصویر';
  canvas.remove(o);canvas.add(img);canvas.setActiveObject(img);closeSheet();afterChange();toast('Converted to image')});
}
function convert3D(o){
 const layers=[];for(let i=8;i>=1;i--)layers.push(new Promise(res=>o.clone(cl=>{
  cl.set({left:o.left+i*3,top:o.top+i*3,opacity:.35});if(typeof cl.fill==='string')cl.set('fill','#9ca3af');cl._name='3D تہہ';res(cl)},['_name'])));
 Promise.all(layers).then(clones=>{clones.forEach(c=>canvas.add(c));canvas.bringToFront(o);
  const s=new fabric.ActiveSelection([...clones,o],{canvas});canvas.setActiveObject(s);const g=s.toGroup();g._name='3D '+nameOf(o);
  closeSheet();afterChange();toast('3D created')});
}
function joinPaths(){
 const paths=canvas.getObjects().filter(x=>x.type==='path');
 if(paths.length<2){toast('Need at least 2 paths to join');return}
 const d=paths.map(p=>fabric.util.joinPath(p.path)).join(' ');
 const fill=typeof paths[0].fill==='string'?paths[0].fill:'#065f46';
 const joined=new fabric.Path(d,{fill,stroke:paths[0].stroke,strokeWidth:paths[0].strokeWidth});
 joined._name='جوڑا ہوا Path';paths.forEach(p=>canvas.remove(p));canvas.add(joined);canvas.setActiveObject(joined);
 closeSheet();afterChange();toast(paths.length+' paths joined');
}
function vectorEraser(o){
 closeSheet();toast('Brush over the area to erase, then press Done');
 convertToImageSilent(o,img=>{
  canvas.isDrawingMode=true;canvas.freeDrawingBrush=new fabric.PencilBrush(canvas);
  canvas.freeDrawingBrush.width=26;canvas.freeDrawingBrush.color='rgba(0,0,0,1)';
  const orig=canvas.freeDrawingBrush.createPath.bind(canvas.freeDrawingBrush);
  canvas.freeDrawingBrush.createPath=pathData=>{
   const p=orig(pathData);p.globalCompositeOperation='destination-out';p.selectable=false;p.evented=false;p._name='مٹایا ہوا';return p};
  showDrawBar(()=>{canvas.isDrawingMode=false;afterChange();toast('Erased')});
 });
}
function convertToImageSilent(o,cb){
 if(o.type==='image'){cb(o);return}
 const url=o.toDataURL({format:'png',multiplier:2});
 fabric.Image.fromURL(url,img=>{img.set({left:o.left,top:o.top,angle:o.angle});img.scaleToWidth(o.getScaledWidth());img._name=nameOf(o);
  canvas.remove(o);canvas.add(img);canvas.setActiveObject(img);afterChange();cb(img)});
}
function shapePathSheet(o){
 if(o.type!=='path'){toast('Not a path — select a shape or SVG first');return}
 closeSheet();toast('Drag the points to reshape, then Done');
 const pts=[];const m=o.calcTransformMatrix();
 o.path.forEach((seg,i)=>{if(seg.length>=3){const p=fabric.util.transformPoint({x:seg[seg.length-2]-o.pathOffset.x,y:seg[seg.length-1]-o.pathOffset.y},m);
  const c=new fabric.Circle({left:p.x-9,top:p.y-9,radius:9,fill:'#c9a227',stroke:'#fff',strokeWidth:2,hasControls:false,hasBorders:false});c._node={seg:i};c._name='نوڈ';pts.push(c);canvas.add(c)}});
 const onMove=e=>{const c=e.target;if(!c._node)return;const inv=fabric.util.invertTransform(o.calcTransformMatrix());
  const p=fabric.util.transformPoint({x:c.left+9,y:c.top+9},inv);const seg=o.path[c._node.seg];
  seg[seg.length-2]=p.x+o.pathOffset.x;seg[seg.length-1]=p.y+o.pathOffset.y;o.setCoords();canvas.requestRenderAll()};
 canvas.on('object:moving',onMove);
 showDrawBar(()=>{canvas.off('object:moving',onMove);pts.forEach(p=>canvas.remove(p));afterChange();toast('Shape changed')});
}
function showDrawBar(onDone){
 openSheet('Editing',`<button class="big-btn" id="drawDone" style="width:100%">✓ Done</button>`,el=>{
  el.querySelector('#drawDone').onclick=()=>{closeSheet();onDone()};
 });
}
/* ungroup nested */
function ungroupObject(group,deep){
 if(!group||(group.type!=='group'&&group.type!=='activeSelection')){toast('This is not a group');return}
 let items=group.getObjects().slice();
 if(group.type==='activeSelection'){const g=group.toGroup();items=g.getObjects().slice();group=g}
 const released=group.destroy()?items:items;
 canvas.remove(group);
 let added=[];
 const release=(objs)=>objs.forEach(o=>{canvas.add(o);o.setCoords();added.push(o);
  if(deep&&o.type==='group'){const inner=o.getObjects().slice();o.destroy();canvas.remove(o);added=added.filter(x=>x!==o);release(inner)}});
 release(released);
 if(added.length){const s=new fabric.ActiveSelection(added,{canvas});canvas.setActiveObject(s)}
 closeSheet();afterChange();toast(added.length+' parts separated — each can move and recolour');
}
/* ---------- align / move ---------- */
function alignSheet(){
 const o=sel();if(!o){toast('Select an object first');return}
 openSheet('Align & Arrange',`
 <div class="sec-title">TEXT ALIGNMENT</div><div class="align-grid">
 ${[['right','Right'],['center','Center'],['left','Left'],['justify','Justify']].map(([v,l])=>`<button data-ta="${v}">${ic('align')}${l}</button>`).join('')}</div>
 <div class="sec-title">ALIGN</div><div class="align-grid">
 ${[['left','Left'],['hcenter','Center'],['right','Right'],['top','Top'],['vmiddle','Middle'],['bottom','Bottom']].map(([v,l])=>`<button data-al="${v}">${ic('align')}${l}</button>`).join('')}</div>
 <div class="sec-title">ARRANGE</div><div class="align-grid">
 ${[['front','To Front'],['forward','Forward'],['backward','Backward'],['back','To Back']].map(([v,l])=>`<button data-ar="${v}">${ic('layers')}${l}</button>`).join('')}</div>
 <div class="sec-title">FLIP</div><div class="align-grid">
 <button data-fl="x">${ic('flipH')}Flip H</button><button data-fl="y">${ic('flipV')}Flip V</button>
 <button data-fl="rot">${ic('rotate')}Reset Rotation</button><button data-fl="center">${ic('pivot')}Center Page</button></div>`,el=>{
  el.querySelectorAll('[data-ta]').forEach(b=>b.onclick=()=>{if(isText(o)){o.set('textAlign',b.dataset.ta);afterChange()}else toast('This is not text')});
  el.querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>{const a=b.dataset.al,w=o.getScaledWidth(),h=o.getScaledHeight();
   if(a==='left')o.left=0;else if(a==='right')o.left=W-w;else if(a==='hcenter')o.left=(W-w)/2;
   else if(a==='top')o.top=0;else if(a==='bottom')o.top=H-h;else if(a==='vmiddle')o.top=(H-h)/2;
   o.setCoords();afterChange()});
  el.querySelectorAll('[data-ar]').forEach(b=>b.onclick=()=>{const a=b.dataset.ar;
   if(a==='front')canvas.bringToFront(o);else if(a==='forward')canvas.bringForward(o);
   else if(a==='backward')canvas.sendBackwards(o);else canvas.sendToBack(o);afterChange()});
  el.querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{const a=b.dataset.fl;
   if(a==='x')o.set('flipX',!o.flipX);else if(a==='y')o.set('flipY',!o.flipY);
   else if(a==='rot')o.set('angle',0);else centerObj(o);o.setCoords();afterChange()});
 });
}
function moveSheet(){
 const o=sel();if(!o){toast('Select an object first');return}
 let step=5,showSliders=false;
 const arrows=[[-1,-1,'\u2196'],[0,-1,'\u2191'],[1,-1,'\u2197'],[-1,0,'\u2190'],[0,0,'\u2922'],[1,0,'\u2192'],[-1,1,'\u2199'],[0,1,'\u2193'],[1,1,'\u2198']];
 const render=()=>openSheet('Move',`<div class="move-grid">
  ${arrows.map(([x,y,l])=>`<button data-mv="${x},${y}" aria-label="Move ${x},${y}">${l}</button>`).join('')}
  <button data-mvr="-5" aria-label="Rotate left">\u27f2</button>
  <button id="mvSliders" aria-label="Position sliders">${ic('settings')}</button>
  <button data-mvr="5" aria-label="Rotate right">\u27f3</button></div>
  <div class="move-step"><span>Step</span>${[1,5,10,25].map(s=>`<button class="chip ${s===step?'on':''}" data-step="${s}">${s}</button>`).join('')}</div>
  <div id="mvSliderBox" ${showSliders?'':'hidden'}>${sliderRow('mvTop','TOP',-200,Math.max(600,H),Math.round(o.top))}${sliderRow('mvLeft','LEFT',-200,Math.max(600,W),Math.round(o.left))}</div>`,el=>{
  const nudge=(x,y)=>{if(x===0&&y===0){centerObj(o)}else{o.left+=x*step;o.top+=y*step}o.setCoords();afterChange();
   const t=el.querySelector('#mvTop'),l=el.querySelector('#mvLeft');
   if(t){t.value=Math.round(o.top);t.nextElementSibling.textContent=Math.round(o.top)}
   if(l){l.value=Math.round(o.left);l.nextElementSibling.textContent=Math.round(o.left)}};
  el.querySelectorAll('[data-mv]').forEach(b=>{const[x,y]=b.dataset.mv.split(',').map(Number);let timer=null,rep=null;
   const stop=()=>{clearTimeout(timer);clearInterval(rep);timer=rep=null};
   b.addEventListener('pointerdown',e=>{e.preventDefault();nudge(x,y);
    timer=setTimeout(()=>{rep=setInterval(()=>nudge(x,y),90)},380)});
   ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop));});
  el.querySelectorAll('[data-mvr]').forEach(b=>b.onclick=()=>{o.rotate((o.angle||0)+ +b.dataset.mvr);o.setCoords();afterChange()});
  el.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{step=+b.dataset.step;render()});
  el.querySelector('#mvSliders').onclick=()=>{showSliders=!showSliders;render()};
  bindSlider(el,'mvTop',v=>{o.top=v;o.setCoords();afterChange()});
  bindSlider(el,'mvLeft',v=>{o.left=v;o.setCoords();afterChange()});
 });
 render();
}
/* ---------- layers panel ---------- */
let layerQuery='';
function layersPanel(){$('#layersPanel').hidden=false;renderLayers()}
function layerThumb(o){
 try{return`<img src="${o.toDataURL({format:'png',multiplier:.25})}" alt="">`}catch(e){return esc(nameOf(o).slice(0,2))}
}
function renderLayers(){
 const objs=canvas.getObjects().slice().reverse();
 const list=objs.filter(o=>!layerQuery||nameOf(o).toLowerCase().includes(layerQuery));
 $('#layersPanel').innerHTML=`
 <div class="layers-head"><b>Layers</b><span class="count">${objs.length}</span>
 <button id="lpExport" title="Export">${ic('download')}</button><button id="lpGroup" title="Group">${ic('group')}</button>
 <button id="lpUngroup" title="Ungroup">${ic('ungroup')}</button><button id="lpClose" title="Close">${ic('x')}</button></div>
 <div class="layers-actions"><button id="lpFilter">FILTER</button><button id="lpLockAll">LOCK ALL</button>
 <button id="lpHideAll">HIDE ALL</button><button id="lpShowAll">SHOW ALL</button><button id="lpSelAll">SELECT ALL</button></div>
 <div class="layers-search"><input id="lpQ" type="search" placeholder="Search layers…" value="${esc(layerQuery)}"></div>
 <div id="layersList">${list.map(o=>{const i=canvas.getObjects().indexOf(o);const active=sel()===o||(sel()&&sel().type==='activeSelection'&&sel().getObjects().includes(o));
  return`<div class="layer-row ${active?'sel':''}" data-layer="${i}">
   <span class="layer-thumb">${layerThumb(o)}</span>
   <span class="layer-name"><b>${esc(nameOf(o))}</b><small>${esc(o.type)}</small></span>
   <button class="layer-ic" data-act="up" title="Up">${ic('back')}</button>
   <button class="layer-ic" data-act="down" title="Down">${ic('back')}</button>
   <button class="layer-ic ${o._locked?'on':''}" data-act="lock" title="Lock">${ic(o._locked?'lock':'unlock')}</button>
   <button class="layer-ic ${o.visible?'on':''}" data-act="eye" title="Show/Hide">${ic(o.visible?'eye':'eyeOff')}</button>
   <button class="layer-ic ${active?'on':''}" data-act="check" title="Select">${ic('check')}</button></div>`}).join('')||'<p class="sub" style="padding:10px">No layers.</p>'}
 <div class="layer-row"><span class="layer-thumb" style="background:${typeof canvas.backgroundColor==='string'?canvas.backgroundColor:'#fff'}"></span>
  <span class="layer-name"><b>BACKGROUND</b><small>page</small></span><span class="layer-ic on">${ic('lock')}</span></div>
 </div>`;
 const el=$('#layersPanel');
 el.querySelector('#lpClose').onclick=()=>el.hidden=true;
 el.querySelector('#lpQ').oninput=e=>{layerQuery=e.target.value.trim().toLowerCase();renderLayers();const n=$('#lpQ');n.focus()};
 el.querySelector('#lpFilter').onclick=()=>{layerQuery='';renderLayers();toast(objs.length+' layers total')};
 el.querySelector('#lpLockAll').onclick=()=>{canvas.getObjects().forEach(o=>{o._locked=true;o.set({lockMovementX:true,lockMovementY:true,lockScalingX:true,lockScalingY:true,lockRotation:true})});renderLayers();afterChange();toast('All locked')};
 el.querySelector('#lpHideAll').onclick=()=>{canvas.getObjects().forEach(o=>{if(o.selectable!==false)o.visible=false});canvas.discardActiveObject();renderLayers();afterChange()};
 el.querySelector('#lpShowAll').onclick=()=>{canvas.getObjects().forEach(o=>o.visible=true);renderLayers();afterChange()};
 el.querySelector('#lpSelAll').onclick=()=>{const all=canvas.getObjects().filter(o=>o.selectable!==false&&o.visible);
  if(all.length){canvas.setActiveObject(new fabric.ActiveSelection(all,{canvas}));canvas.requestRenderAll();syncToolbar()}renderLayers()};
 el.querySelector('#lpGroup').onclick=()=>{const o=sel();if(o&&o.type==='activeSelection'){const g=o.toGroup();g._name='Group';afterChange();renderLayers();toast('Group created')}else toast('Select several layers first')};
 el.querySelector('#lpUngroup').onclick=()=>{const o=sel();if(o)ungroupObject(o,false);renderLayers()};
 el.querySelector('#lpExport').onclick=()=>{const o=sel();if(!o){toast('Select a layer first');return}
  fetch(o.toDataURL({format:'png',multiplier:2})).then(r=>r.blob()).then(b=>download(b,nameOf(o)+'.png'));toast('Layer downloaded')};
 el.querySelectorAll('[data-layer]').forEach(row=>{
  const o=canvas.getObjects()[+row.dataset.layer];
  row.onclick=e=>{
   const act=e.target.closest('[data-act]')?.dataset.act;
   if(act==='eye'){o.visible=!o.visible;if(!o.visible&&sel()===o)canvas.discardActiveObject()}
   else if(act==='lock'){o._locked=!o._locked;o.set({lockMovementX:o._locked,lockMovementY:o._locked,lockScalingX:o._locked,lockScalingY:o._locked,lockRotation:o._locked})}
   else if(act==='up')canvas.bringForward(o);
   else if(act==='down')canvas.sendBackwards(o);
   else if(act==='check'){
     const cur=sel();
     if(cur&&cur.type==='activeSelection'){const set=cur.getObjects().slice();
       const next=set.includes(o)?set.filter(x=>x!==o):[...set,o];
       canvas.discardActiveObject();
       if(next.length===1)canvas.setActiveObject(next[0]);
       else if(next.length)canvas.setActiveObject(new fabric.ActiveSelection(next,{canvas}));}
     else if(cur&&cur!==o)canvas.setActiveObject(new fabric.ActiveSelection([cur,o],{canvas}));
     else canvas.setActiveObject(o);
   }
   else if(o.selectable!==false&&o.visible)canvas.setActiveObject(o);
   canvas.requestRenderAll();syncFloatTop();syncToolbar();syncObjTools();renderLayers();
   if(act)afterChange();
  };
 });
}
/* ---------- pages ---------- */
function pagesSheet(){
 stashPage();
 openSheet('Pages',`<div class="album-grid">${pages.map((p,i)=>`
  <div class="album-item" style="${i===pageIdx?'border-color:#0a7a5c;background:#e7f4ee':''}">
   <button data-page="${i}" style="width:100%"><span class="prev"><span style="display:block;width:64px;height:${Math.round(64*p.h/p.w)}px;max-height:58px;background:${typeof p.bg==='string'?p.bg:'#fff'};border:2px solid #c9a227;border-radius:6px;margin:auto"></span></span>
   <small>${esc(p.name)}<br>${p.w}×${p.h}</small></button>
   <div class="row"><button class="pill" data-pdup="${i}">نقل</button><button class="pill" data-pdel="${i}">حذف</button></div>
  </div>`).join('')}</div>
 <button class="big-btn" id="pgAdd" style="width:100%;margin-top:14px">＋ New Page</button>
 <div class="sec-title">Page size</div><div class="ratio-row">${SIZES.map(s=>`<button class="chip" data-pgsize="${s[1]}x${s[2]}">${s[0]}</button>`).join('')}</div>
 <div class="sec-title">Background colour</div>${swatchesHTML(typeof canvas.backgroundColor==='string'?canvas.backgroundColor:'#ffffff')}`,el=>{
  el.querySelectorAll('[data-page]').forEach(b=>b.onclick=async()=>{stashPage();await loadPage(+b.dataset.page);pushHistory(true);closeSheet();toast(pages[pageIdx].name+' opened')});
  el.querySelectorAll('[data-pdup]').forEach(b=>b.onclick=()=>{stashPage();const p=JSON.parse(JSON.stringify(pages[+b.dataset.pdup]));p.name+=' copy';pages.splice(+b.dataset.pdup+1,0,p);afterChange();pagesSheet()});
  el.querySelectorAll('[data-pdel]').forEach(b=>b.onclick=async()=>{if(pages.length===1){toast('The last page cannot be deleted');return}
   pages.splice(+b.dataset.pdel,1);if(pageIdx>=pages.length)pageIdx=pages.length-1;await loadPage(pageIdx);pushHistory(true);pagesSheet()});
  el.querySelector('#pgAdd').onclick=async()=>{stashPage();pages.push({name:'Page '+(pages.length+1),w:W,h:H,bg:'#ffffff',json:{background:'#ffffff',objects:[bgRect(W,H,'#ffffff')]}});
   await loadPage(pages.length-1);pushHistory(true);closeSheet();toast('New page added')};
  el.querySelectorAll('[data-pgsize]').forEach(b=>b.onclick=()=>{const[w,h]=b.dataset.pgsize.split('x').map(Number);setSize(w,h);afterChange();toast('Size '+w+'×'+h)});
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{canvas.backgroundColor=b.dataset.color;afterChange()});
  el.querySelector('#colorPick').oninput=e=>{canvas.backgroundColor=e.target.value;afterChange()};
 });
}
function resizePaperSheet(){
 let w=W,h=H,unit='px',lock=true;
 const render=()=>openSheet('Resize Paper',`
 <div class="num-grid"><div class="field"><label>WIDTH</label><input type="number" id="rpW" value="${w}"></div>
 <button class="icon-btn" id="rpLock" title="Lock ratio">${ic(lock?'lock':'unlock')}</button>
 <div class="field"><label>HEIGHT</label><input type="number" id="rpH" value="${h}"></div>
 <div class="field"><label>UNIT</label><select id="rpUnit"><option ${unit==='px'?'selected':''}>px</option><option ${unit==='in'?'selected':''}>in</option><option ${unit==='cm'?'selected':''}>cm</option></select></div></div>
 <div class="ratio-row">${[['1:1',1,1],['16:9',16,9],['9:16',9,16],['A4',595,842],['4:3',4,3]].map(([l,a,b])=>`<button class="chip" data-ratio="${a}:${b}">${l}</button>`).join('')}
 <button class="chip" id="rpSwap">⇄ Swap</button></div>
 <button class="big-btn" id="rpApply" style="width:100%">سائز لگائیں</button>
 <div class="sec-title">More Sizes</div><div class="ratio-row">${SIZES.map(s=>`<button class="chip" data-ms="${s[1]}x${s[2]}">${s[0]} ${s[1]}×${s[2]}</button>`).join('')}</div>`,el=>{
  const conv=v=>unit==='in'?Math.round(v*150):unit==='cm'?Math.round(v*59):Math.round(v);
  el.querySelector('#rpLock').onclick=()=>{w=+el.querySelector('#rpW').value;h=+el.querySelector('#rpH').value;lock=!lock;render()};
  el.querySelector('#rpUnit').onchange=e=>{unit=e.target.value;render()};
  el.querySelector('#rpW').oninput=e=>{if(lock)el.querySelector('#rpH').value=Math.round(+e.target.value*H/W)};
  el.querySelector('#rpH').oninput=e=>{if(lock)el.querySelector('#rpW').value=Math.round(+e.target.value*W/H)};
  el.querySelectorAll('[data-ratio]').forEach(b=>b.onclick=()=>{const[a,bb]=b.dataset.ratio.split(':').map(Number);
   if(a===595){w=595;h=842}else{w=720;h=Math.round(720*bb/a)}render()});
  el.querySelector('#rpSwap').onclick=()=>{[w,h]=[h,w];render()};
  el.querySelector('#rpApply').onclick=()=>{const nw=clamp(conv(+el.querySelector('#rpW').value),50,4000),nh=clamp(conv(+el.querySelector('#rpH').value),50,4000);
   setSize(nw,nh);rememberSize(nw,nh);closeSheet();afterChange();toast('Size set to '+nw+'×'+nh)};
  el.querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>{const[a,bb]=b.dataset.ms.split('x').map(Number);setSize(a,bb);closeSheet();afterChange()});
 });
 render();
}
function pageColorsSheet(){
 openSheet('Page Colors',`<div class="sec-title">Colour</div>${swatchesHTML('#ffffff')}
 <div class="sec-title">Gradient</div><div class="preset-row">${GRADIENTS.map((g,i)=>`<button class="preset" data-pg="${i}"><span class="pbox" style="background:linear-gradient(135deg,${g[0]},${g[1]})"></span></button>`).join('')}</div>`,el=>{
  const setBg=v=>{canvas.backgroundColor=v;const bg=canvas.getObjects().find(o=>o._name==='Background'&&o.selectable===false);if(bg)bg.set('fill',v);afterChange()};
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>setBg(b.dataset.color));
  el.querySelector('#colorPick').oninput=e=>setBg(e.target.value);
  el.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{const[c1,c2]=GRADIENTS[+b.dataset.pg];
   setBg(new fabric.Gradient({type:'linear',gradientUnits:'pixels',coords:{x1:0,y1:0,x2:W,y2:H},colorStops:[{offset:0,color:c1},{offset:1,color:c2}]}))});
 });
}
function canvasSettingsSheet(){
 const rows=[['grid','Grid'],['guides','Guides'],['rulers','Rulers'],['snap','Snap'],
 ['distances','Distances'],['fold','Fold Pattern'],['autosave','Auto Save'],['pinch','Smart Pinch Zoom']];
 openSheet('Canvas Settings',`<div class="menu-list">${rows.map(([k,l])=>`
  <button class="menu-item" data-set="${k}">${ic('settings')}${l}<span class="toggle ${settings[k]?'on':''}"></span></button>`).join('')}</div>
 ${sliderRow('setHandle','Handle Size',8,26,settings.handle)}${sliderRow('setPad','Selection Padding',0,20,settings.selPad)}`,el=>{
  el.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{const k=b.dataset.set;settings[k]=!settings[k];saveSettings();applyCanvasSettings();canvasSettingsSheet();
   toast(b.textContent.trim().split('—')[0]+(settings[k]?' on':' off'))});
  bindSlider(el,'setHandle',v=>{settings.handle=v;saveSettings();applyCanvasSettings()});
  bindSlider(el,'setPad',v=>{settings.selPad=v;saveSettings();applyCanvasSettings()});
 });
}
function applyCanvasSettings(){
 $('#stageWrap').style.backgroundImage=settings.grid?'':'none';
 canvas.getObjects().forEach(o=>o.set({cornerSize:settings.handle,padding:settings.selPad}));
 canvas.requestRenderAll();
}
/* ---------- tools / table / draw / pen ---------- */
function toolsSheet(){
 const o=sel();
 openSheet('Tools',`<div class="add-grid">
 ${[['eyedrop','color','Eyedropper'],['crop','crop','Crop Image'],['removebg','eraser','Remove BG'],['filters','filter','Image Filters'],
 ['flip','flipH','Flip'],['rotate','rotate','Rotate'],['opacity','opacity','Opacity'],['blend','blend','Blend'],
 ['convert','image','Convert to Image'],['repeat','repeat','Repeat Pattern'],['grid','grid','Grid Settings'],['align','align','Align']]
 .map(([a,i,l])=>`<button class="add-item" data-tool2="${a}"><span class="add-ic" style="background:linear-gradient(145deg,#065f46,#0a7a5c)">${ic(i)}</span>${l}</button>`).join('')}</div>`,el=>{
  el.querySelectorAll('[data-tool2]').forEach(b=>b.onclick=()=>{
   const a=b.dataset.tool2;
   if(a==='eyedrop'){closeSheet();eyedropperMode(c=>{rememberColor(c);if(o)o.set('fill',c),afterChange();toast('Colour: '+c)})}
   else if(a==='grid')canvasSettingsSheet();
   else if(a==='align')alignSheet();
   else if(!o)toast('Select an object first');
   else if(a==='crop')cropSheet(o);else if(a==='removebg')removeBg(o);else if(a==='filters')filtersSheet(o);
   else if(a==='flip'){o.set('flipX',!o.flipX);afterChange()}else if(a==='rotate'){o.rotate(((o.angle||0)+90)%360);afterChange()}
   else if(a==='opacity')opacitySheet(o);else if(a==='blend')blendSheet(o);
   else if(a==='convert')convertToImage(o);else if(a==='repeat')objectAction('repeat',o);
  });
 },addNewSheet);
}
function cropSheet(o){
 if(o.type!=='image'){toast('Crop works on images only');return}
 openSheet('Crop Image',sliderRow('crW','Width %',10,100,100)+sliderRow('crH','Height %',10,100,100)+sliderRow('crX','From left',0,80,0)+sliderRow('crY','From top',0,80,0),el=>{
  const ow=o.width,oh=o.height;
  const apply=()=>{const w=+el.querySelector('#crW').value/100,h=+el.querySelector('#crH').value/100,
   x=+el.querySelector('#crX').value/100,y=+el.querySelector('#crY').value/100;
   o.set({cropX:ow*x,cropY:oh*y,width:ow*Math.min(w,1-x),height:oh*Math.min(h,1-y)});o.setCoords();afterChange()};
  ['crW','crH','crX','crY'].forEach(id=>bindSlider(el,id,apply,'%'));
 },toolsSheet);
}
function removeBg(o){
 if(o.type!=='image'){toast('Remove BG works on images only');return}
 busy(true,'Removing background…');
 const img=o.getElement(),c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
 const x=c.getContext('2d');x.drawImage(img,0,0);
 const d=x.getImageData(0,0,c.width,c.height),px=d.data;
 const corners=[[0,0],[c.width-1,0],[0,c.height-1],[c.width-1,c.height-1]].map(([a,b])=>{const i=(b*c.width+a)*4;return[px[i],px[i+1],px[i+2]]});
 const avg=[0,1,2].map(k=>corners.reduce((s,v)=>s+v[k],0)/4);
 for(let i=0;i<px.length;i+=4){const dist=Math.hypot(px[i]-avg[0],px[i+1]-avg[1],px[i+2]-avg[2]);
  if(dist<52)px[i+3]=0;else if(dist<92)px[i+3]=Math.round(255*(dist-52)/40)}
 x.putImageData(d,0,0);
 fabric.Image.fromURL(c.toDataURL(),ni=>{ni.set({left:o.left,top:o.top,angle:o.angle});ni.scaleToWidth(o.getScaledWidth());ni._name=nameOf(o);
  canvas.remove(o);canvas.add(ni);canvas.setActiveObject(ni);busy(false);closeSheet();afterChange();toast('Background removed')});
}
function filtersSheet(o){
 if(o.type!=='image'){toast('Filters work on images only');return}
 const F=fabric.Image.filters;let st=o._filterState||{b:0,c:0,s:0,blur:0,gray:false,sepia:false,invert:false};
 const apply=()=>{o._filterState=st;o.filters=[];
  if(st.b)o.filters.push(new F.Brightness({brightness:st.b/100}));
  if(st.c)o.filters.push(new F.Contrast({contrast:st.c/100}));
  if(st.s)o.filters.push(new F.Saturation({saturation:st.s/100}));
  if(st.blur)o.filters.push(new F.Blur({blur:st.blur/100}));
  if(st.gray)o.filters.push(new F.Grayscale());if(st.sepia)o.filters.push(new F.Sepia());if(st.invert)o.filters.push(new F.Invert());
  o.applyFilters();afterChange()};
 openSheet('Image Filters',sliderRow('fB','Brightness',-60,60,st.b)+sliderRow('fC','Contrast',-60,60,st.c)+sliderRow('fS','Saturation',-80,80,st.s)+sliderRow('fBl','Blur',0,40,st.blur)+
 `<div class="row wrap"><button class="pill ${st.gray?'gold':''}" data-f="gray">Black & White</button><button class="pill ${st.sepia?'gold':''}" data-f="sepia">Sepia</button><button class="pill ${st.invert?'gold':''}" data-f="invert">Invert</button>
 <button class="pill" id="fReset">Reset</button></div>`,el=>{
  bindSlider(el,'fB',v=>{st.b=v;apply()});bindSlider(el,'fC',v=>{st.c=v;apply()});
  bindSlider(el,'fS',v=>{st.s=v;apply()});bindSlider(el,'fBl',v=>{st.blur=v;apply()});
  el.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{st[b.dataset.f]=!st[b.dataset.f];apply();filtersSheet(o)});
  el.querySelector('#fReset').onclick=()=>{st={b:0,c:0,s:0,blur:0,gray:false,sepia:false,invert:false};apply();filtersSheet(o)};
 },toolsSheet);
}
function tableSheet(){
 let rows=3,cols=4,style=0;
 const styles=[['Outline','#ffffff','#065f46'],['Cards','#fffbeb','#c9a227'],['Ocean','#dbeafe','#2563eb'],['Forest','#dcfce7','#16a34a'],['Journal','#ffffff','#111827'],['Ledger','#fef3c7','#92400e'],['Ghost','#f3f4f6','#9ca3af'],['Whisper','#fdf2f8','#db2777']];
 const render=()=>openSheet('Insert Table',`<p class="sub">${rows} rows × ${cols} columns</p>
  <div class="table-picker" style="grid-template-columns:repeat(10,1fr)">${Array.from({length:80},(_,i)=>{const r=Math.floor(i/10)+1,c=i%10+1;
   return`<button data-cell="${r},${c}" class="${r<=rows&&c<=cols?'on':''}" aria-label="${r}x${c}"></button>`}).join('')}</div>
  <div class="row" style="margin:14px 0"><div class="field" style="flex:1"><label>ROWS</label><input type="number" id="tbR" value="${rows}" min="1" max="12"></div>
  <div class="field" style="flex:1"><label>COLUMNS</label><input type="number" id="tbC" value="${cols}" min="1" max="8"></div></div>
  <div class="sec-title">STYLE</div><div class="preset-row">${styles.map((s,i)=>`<button class="preset ${i===style?'on':''}" data-ts="${i}"><span class="pbox" style="background:${s[1]};border-top:12px solid ${s[2]}"></span>${s[0]}</button>`).join('')}</div>
  <button class="big-btn" id="tbAdd" style="width:100%">Insert Table</button>`,el=>{
   el.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>{[rows,cols]=b.dataset.cell.split(',').map(Number);render()});
   el.querySelector('#tbR').onchange=e=>{rows=clamp(+e.target.value,1,12);render()};
   el.querySelector('#tbC').onchange=e=>{cols=clamp(+e.target.value,1,8);render()};
   el.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>{style=+b.dataset.ts;render()});
   el.querySelector('#tbAdd').onclick=()=>{
    const[,bg,accent]=styles[style],cw=Math.min(120,(W-80)/cols),ch=54,objs=[];
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
     objs.push(new fabric.Rect({left:40+c*cw,top:H/2-rows*ch/2+r*ch,width:cw,height:ch,fill:r===0?accent:bg,stroke:accent,strokeWidth:1.5}));
     const t=new fabric.Textbox(r===0?'عنوان':'Text',{left:44+c*cw,top:H/2-rows*ch/2+r*ch+8,width:cw-8,fontSize:20,fill:r===0?'#ffffff':'#12211c',fontFamily:'PDMS Kalam',textAlign:'center',direction:'rtl'});
     t._name='Cell';objs.push(t);}
    const g=new fabric.Group(objs);g._name='ٹیبل '+rows+'×'+cols;addObject(g,'ٹیبل added — Ungroup سے خانے بدلیں');
   };
  },addNewSheet);
 render();
}
function stopDraw(){if(canvas){canvas.isDrawingMode=false}}
function drawSheet(){
 closeSheet();canvas.isDrawingMode=true;canvas.freeDrawingBrush=new fabric.PencilBrush(canvas);
 canvas.freeDrawingBrush.width=6;canvas.freeDrawingBrush.color='#065f46';
 openSheet('Draw',`<div class="sec-title">Colour</div>${swatchesHTML('#065f46')}
 ${sliderRow('drSize','Brush size',1,60,6)}
 <div class="row wrap"><button class="pill" id="drMarker">Marker</button><button class="pill" id="drEraser">Eraser</button>
 <button class="pill" id="drClear">Clear</button><button class="big-btn" id="drDone" style="flex:1">✓ DONE</button></div>`,el=>{
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>canvas.freeDrawingBrush.color=b.dataset.color);
  el.querySelector('#colorPick').oninput=e=>canvas.freeDrawingBrush.color=e.target.value;
  bindSlider(el,'drSize',v=>canvas.freeDrawingBrush.width=v);
  el.querySelector('#drMarker').onclick=()=>{canvas.freeDrawingBrush.width=22;canvas.freeDrawingBrush.color='rgba(250,204,21,.55)';toast('Marker on')};
  el.querySelector('#drEraser').onclick=()=>{canvas.freeDrawingBrush.width=30;canvas.freeDrawingBrush.color='#ffffff';toast('Eraser brush on')};
  el.querySelector('#drClear').onclick=()=>{canvas.getObjects().filter(o=>o.type==='path'&&!o._name).forEach(o=>canvas.remove(o));canvas.requestRenderAll();toast('Drawing cleared')};
  el.querySelector('#drDone').onclick=()=>{stopDraw();closeSheet();canvas.getObjects().forEach(o=>{if(o.type==='path'&&!o._name)o._name='Drawing'});afterChange();toast('Drawing done')};
 });
}
function penSheet(){
 closeSheet();const pts=[];toast('Tap to add points on the canvas, then Done');
 const handler=e=>{const p=canvas.getPointer(e.e);pts.push(p);
  const c=new fabric.Circle({left:p.x-6,top:p.y-6,radius:6,fill:'#c9a227',stroke:'#fff',strokeWidth:2,selectable:false,evented:false});c._penDot=true;canvas.add(c);canvas.requestRenderAll()};
 canvas.on('mouse:down',handler);
 openSheet('Pen Tool',`<p class="sub">Tap the canvas to add points. At least 2 points needed.</p>
 <div class="row"><button class="big-btn ghost" id="penCancel" style="flex:1">Cancel</button>
 <button class="big-btn" id="penDone" style="flex:2">✓ Done</button></div>`,el=>{
  const cleanup=()=>{canvas.off('mouse:down',handler);canvas.getObjects().filter(o=>o._penDot).forEach(o=>canvas.remove(o))};
  el.querySelector('#penCancel').onclick=()=>{cleanup();closeSheet();canvas.requestRenderAll()};
  el.querySelector('#penDone').onclick=()=>{
   if(pts.length<2){toast('Add at least 2 points');return}
   let d=`M ${pts[0].x} ${pts[0].y}`;
   for(let i=1;i<pts.length;i++){const mx=(pts[i-1].x+pts[i].x)/2,my=(pts[i-1].y+pts[i].y)/2;d+=` Q ${pts[i-1].x} ${pts[i-1].y} ${mx} ${my}`}
   d+=` L ${pts[pts.length-1].x} ${pts[pts.length-1].y}`;
   cleanup();const p=new fabric.Path(d,{fill:'transparent',stroke:'#065f46',strokeWidth:5,strokeLineCap:'round'});p._name='Pen Path';
   addObject(p,'Pen path created');
  };
 });
}
/* my folder assets */
function folderAssets(){try{return JSON.parse(localStorage.getItem('salfi-folder-assets')||'[]')}catch(e){return[]}}
function myFolderSheet(){
 const assets=folderAssets();
 openSheet('My Folder',`<div class="row wrap"><button class="big-btn" id="mfOpen" style="flex:1">Open Design File</button>
 <button class="big-btn ghost" id="mfAdd" style="flex:1">Add Image</button></div>
 <div class="album-grid" style="margin-top:14px">${assets.map((a,i)=>`<button class="album-item" data-asset="${i}"><span class="prev"><img src="${a.src}" style="max-height:58px;max-width:100%;border-radius:8px"></span><small>${esc(a.name)}</small></button>`).join('')||'<p class="sub">No saved images yet.</p>'}</div>`,el=>{
  el.querySelector('#mfOpen').onclick=()=>$('#fileInput').click();
  el.querySelector('#mfAdd').onclick=()=>{imgPurpose='folder';$('#assetInput').click()};
  el.querySelectorAll('[data-asset]').forEach(b=>b.onclick=()=>{
   fabric.Image.fromURL(assets[+b.dataset.asset].src,img=>{img.scaleToWidth(Math.min(360,W-80));img._name=assets[+b.dataset.asset].name;addObject(centerObj(img),'تصویر added')});
  });
 },addNewSheet);
}
/* ---------- save / editor menu ---------- */
function myDesigns(){try{return JSON.parse(localStorage.getItem('salfi-my-designs')||'[]')}catch(e){return[]}}
function saveMyDesigns(list){localStorage.setItem('salfi-my-designs',JSON.stringify(list))}
function saveToMyDesigns(){
 stashPage();
 const thumb=exportDataURL('jpeg',Math.min(1,360/W));
 const list=myDesigns();const now=Date.now();
 const rec={id:designId||uid(),name:designName,folder:designFolder,thumb,updated:now,
  data:{pages:JSON.parse(JSON.stringify(pages)),pageIdx,name:designName,folder:designFolder}};
 const i=list.findIndex(x=>x.id===rec.id);
 if(i>=0)list[i]=rec;else list.unshift(rec);
 try{saveMyDesigns(list);designId=rec.id;toast('Saved to My Designs')}
 catch(e){toast('Low storage — delete old designs')}
 renderMyDesigns();renderHomeRecent();
}
function saveSheet(){
 openSheet('Save',`
 <div class="field"><label>Design name</label><input type="text" id="svName" value="${esc(designName)}"></div>
 <div class="menu-list">
 <button class="menu-item" id="svMy">${ic('save')}Save to My Designs</button>
 <button class="menu-item" id="svPng">${ic('download')}Download PNG (high res)</button>
 <button class="menu-item" id="svPngT">${ic('transparent')}PNG transparent background</button>
 <button class="menu-item" id="svJpg">${ic('download')}Download JPG</button>
 <button class="menu-item" id="svAll">${ic('pages')}All pages as PNG</button>
 <button class="menu-item" id="svUdxz">${ic('folder')}Download .udxz file</button>
 <button class="menu-item" id="svProj">${ic('pages')}Download project file</button>
 <button class="menu-item" id="svShare">${ic('share')}Share</button></div>
 ${sliderRow('svScale','Scale',1,4,2,'x')}`,el=>{
  let scale=2;bindSlider(el,'svScale',v=>scale=v,'x');
  const nm=()=>{designName=el.querySelector('#svName').value.trim()||designName};
  el.querySelector('#svMy').onclick=()=>{nm();saveToMyDesigns();closeSheet()};
  el.querySelector('#svPng').onclick=()=>{nm();closeSheet();exportImage('png',scale,false)};
  el.querySelector('#svPngT').onclick=()=>{nm();closeSheet();exportImage('png',scale,true)};
  el.querySelector('#svJpg').onclick=()=>{nm();closeSheet();exportImage('jpeg',scale,false)};
  el.querySelector('#svUdxz').onclick=()=>{nm();closeSheet();exportUdxz()};
  el.querySelector('#svProj').onclick=()=>{nm();stashPage();download(new Blob([snapshot()],{type:'application/json'}),designName+'.json');closeSheet();toast('Project downloaded')};
  el.querySelector('#svAll').onclick=async()=>{nm();closeSheet();busy(true,'Creating all pages…');stashPage();const cur=pageIdx;
   for(let i=0;i<pages.length;i++){await loadPage(i,true);const url=exportDataURL('png',2);
    download(await(await fetch(url)).blob(),designName+'-page'+(i+1)+'.png');await new Promise(r=>setTimeout(r,350))}
   await loadPage(cur,true);busy(false);toast('All pages downloaded')};
  el.querySelector('#svShare').onclick=async()=>{nm();const url=exportDataURL('png',2);
   const blob=await(await fetch(url)).blob();const file=new File([blob],designName+'.png',{type:'image/png'});
   if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:designName})}catch(e){}}
   else{download(blob,designName+'.png');toast('Share unavailable — downloaded instead')}};
 });
}
function editorMenu(){
 openSheet('Menu',`<div class="menu-list">
 <button class="menu-item" id="emHome">${ic('home')}Go Home</button>
 <button class="menu-item" id="emNew">${ic('plus')}New Design</button>
 <button class="menu-item" id="emOpen">${ic('folder')}Open File (.udxz)</button>
 <button class="menu-item" id="emSave">${ic('save')}Save / Download</button>
 <button class="menu-item" id="emLayers">${ic('layers')}Layers</button>
 <button class="menu-item" id="emPages">${ic('pages')}Pages</button>
 <button class="menu-item" id="emSettings">${ic('settings')}Canvas Settings</button>
 <button class="menu-item" id="emInstall">${ic('download')}Install App</button></div>`,el=>{
  el.querySelector('#emHome').onclick=()=>{saveToMyDesignsSilent();showHome()};
  el.querySelector('#emNew').onclick=()=>newDesignSheet();
  el.querySelector('#emOpen').onclick=()=>$('#fileInput').click();
  el.querySelector('#emSave').onclick=saveSheet;
  el.querySelector('#emLayers').onclick=()=>{closeSheet();layersPanel()};
  el.querySelector('#emPages').onclick=pagesSheet;
  el.querySelector('#emSettings').onclick=canvasSettingsSheet;
  el.querySelector('#emInstall').onclick=installApp;
 });
}
function saveToMyDesignsSilent(){try{stashPage();localStorage.setItem('urdu-editorer-autosave',snapshot())}catch(e){}}
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e});
async function installApp(){
 if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null}
 else toast('Use Chrome menu ⋮ → "Add to Home screen"');
}
/* ---------- home ---------- */
const HERO=[['new','plus','New Design','New Design','#c9a227'],['online','online','Online Designs','Ready Designs','#0a7a5c'],
['my','pages','My Designs','My Designs','#b45309'],['folder','folder','My Folder','My Files','#0d9488'],
['fonts','font','Fonts','Urdu & English Fonts','#7c3aed'],['help','play','Tutorials','Tutorials','#dc2626']];
function renderHero(){
 $('#heroGrid').innerHTML=HERO.map(([v,i,l,s,c])=>`<button class="hero" data-hero="${v}">
  <span class="hero-ic" style="background:linear-gradient(145deg,${c},${c}bb)">${ic(i)}</span><b>${l}</b><small>${s}</small></button>`).join('');
 $$('#heroGrid [data-hero]').forEach(b=>b.onclick=()=>{const v=b.dataset.hero;if(v==='new')newDesignSheet();else showView(v)});
}
function renderBottomNav(){
 const items=[['home','home','Home'],['online','online','Online Designs'],['new','plus',''],['my','pages','My Designs'],['fonts','font','Fonts']];
 $('#bottomNav').innerHTML=items.map(([v,i,l])=>v==='new'
  ?`<button data-nav="new" class="plus" aria-label="New Design">${ic('plus')}</button>`
  :`<button data-nav="${v}">${ic(i)}${l}</button>`).join('');
 $$('#bottomNav [data-nav]').forEach(b=>b.onclick=()=>{if(b.dataset.nav==='new')newDesignSheet();else showView(b.dataset.nav)});
}
function showView(v){
 ['home','online','my','folder','fonts','help'].forEach(x=>{const el=$('#view-'+x);if(el)el.hidden=x!==v});
 $$('#bottomNav [data-nav]').forEach(b=>b.classList.toggle('on',b.dataset.nav===v));
 if(v==='my')renderMyDesigns();if(v==='folder')renderFolderAssets();if(v==='fonts')renderHomeFonts();
 window.scrollTo({top:0,behavior:'smooth'});
}
function newDesignSheet(){
 /* sheet lives in editor; on home use modal-style sheet by temporarily showing editor sheet container */
 const wasHidden=$('#editor').hidden;
 let w=540,h=675,unit='px',lock=false;
 const recent=JSON.parse(localStorage.getItem('salfi-recent-sizes')||'[]');
 const render=()=>openSheet('New Design',`
 <div class="num-grid"><div class="field"><label>WIDTH</label><input type="number" id="ndW" value="${w}"></div>
 <button class="icon-btn" id="ndLock" title="Lock ratio">${ic(lock?'lock':'unlock')}</button>
 <div class="field"><label>HEIGHT</label><input type="number" id="ndH" value="${h}"></div>
 <div class="field"><label>UNIT</label><select id="ndUnit"><option ${unit==='px'?'selected':''}>px</option><option ${unit==='in'?'selected':''}>in</option><option ${unit==='cm'?'selected':''}>cm</option></select></div></div>
 <div class="ratio-row">${[['1:1',600,600],['16:9',960,540],['9:16',540,960],['A4',595,842],['4:3',720,540]].map(([l,a,b])=>`<button class="chip" data-nd="${a}x${b}">${l}</button>`).join('')}
 <button class="chip" id="ndSwap">⇄</button></div>
 <button class="big-btn" id="ndCreate" style="width:100%">Create Design</button>
 <div class="sec-title">More Sizes</div>
 <div class="ratio-row">${SIZES.map(s=>`<button class="chip" data-nd="${s[1]}x${s[2]}">${s[0]} ${s[1]}×${s[2]}</button>`).join('')}</div>
 ${recent.length?`<div class="sec-title">RECENT SIZES</div><div class="ratio-row">${recent.map(s=>`<button class="chip" data-nd="${s[0]}x${s[1]}">Custom ${s[0]}×${s[1]} px</button>`).join('')}</div>`:''}
 <button class="menu-item" id="ndOpen">${ic('folder')}Open .udxz / project file</button>`,el=>{
  const conv=v=>unit==='in'?Math.round(v*150):unit==='cm'?Math.round(v*59):Math.round(v);
  el.querySelector('#ndLock').onclick=()=>{w=+el.querySelector('#ndW').value;h=+el.querySelector('#ndH').value;lock=!lock;render()};
  el.querySelector('#ndUnit').onchange=e=>{unit=e.target.value;render()};
  el.querySelector('#ndW').oninput=e=>{if(lock)el.querySelector('#ndH').value=Math.round(+e.target.value*h/w)};
  el.querySelectorAll('[data-nd]').forEach(b=>b.onclick=()=>{[w,h]=b.dataset.nd.split('x').map(Number);unit='px';render()});
  el.querySelector('#ndSwap').onclick=()=>{[w,h]=[h,w];render()};
  el.querySelector('#ndCreate').onclick=()=>{const nw=clamp(conv(+el.querySelector('#ndW').value),50,4000),nh=clamp(conv(+el.querySelector('#ndH').value),50,4000);
   closeSheet();newDesign(nw,nh)};
  el.querySelector('#ndOpen').onclick=()=>{closeSheet();$('#fileInput').click()};
 });
 render();
}
function tplCard(t){
 return`<button class="tpl-card" data-tpl="${t.id}">${t.thumb?`<img src="${t.thumb}" alt="${esc(t.name)}">`:`<span style="display:grid;place-items:center;aspect-ratio:4/5;background:linear-gradient(160deg,#053b2e,#0a7a5c);color:#e8c766;font-family:'Noto Nastaliq Urdu';font-size:30px;padding:10px;text-align:center;line-height:1.9">${esc(t.name)}</span>`}
 <span class="tpl-meta"><b>${esc(t.name)}</b><small>${esc(t.cat)} • ${t.w}×${t.h}</small></span></button>`;
}
let tplCat='All',tplQuery='';
function renderTemplates(){
 const cats=['All',...new Set(TEMPLATES.map(t=>t.cat))];
 $('#tplCats').innerHTML=cats.map(c=>`<button class="chip ${c===tplCat?'on':''}" data-tcat="${esc(c)}">${esc(c)}</button>`).join('');
 $$('#tplCats [data-tcat]').forEach(b=>b.onclick=()=>{tplCat=b.dataset.tcat;renderTemplates()});
 const list=TEMPLATES.filter(t=>(tplCat==='All'||t.cat===tplCat)&&(!tplQuery||t.name.includes(tplQuery)||t.cat.includes(tplQuery)));
 $('#templates').innerHTML=list.map(tplCard).join('');
 $('#tplEmpty').hidden=list.length>0;
 $('#homeTemplates').innerHTML=TEMPLATES.slice(0,6).map(tplCard).join('');
 $$('[data-tpl]').forEach(b=>b.onclick=()=>openTemplate(TEMPLATES.find(t=>t.id===b.dataset.tpl)));
}
let myFolderFilter='All',myQuery='';
function designFolders(){return['All','Unfiled',...new Set(myDesigns().map(d=>d.folder||'Unfiled').filter(f=>f!=='Unfiled')),
 ...JSON.parse(localStorage.getItem('salfi-folders')||'[]')].filter((v,i,a)=>a.indexOf(v)===i)}
function myCard(d){
 return`<div class="tpl-card"><button class="card-menu" data-mymenu="${d.id}" aria-label="Menu">${ic('dots')}</button>
 <button data-my="${d.id}" style="width:100%;text-align:start;padding:0">
 <img src="${d.thumb}" alt="${esc(d.name)}">
 <span class="tpl-meta"><b>${esc(d.name)}</b><small>${new Date(d.updated).toLocaleDateString('ur-PK')} • ${esc(d.folder||'Unfiled')}</small></span></button></div>`;
}
function renderMyDesigns(){
 const list=myDesigns().filter(d=>(myFolderFilter==='All'||(d.folder||'Unfiled')===myFolderFilter)&&(!myQuery||d.name.toLowerCase().includes(myQuery)));
 $('#myFolders').innerHTML=designFolders().map(f=>`<button class="chip ${f===myFolderFilter?'on':''}" data-mfolder="${esc(f)}">${esc(f)} ${f==='All'?myDesigns().length:myDesigns().filter(d=>(d.folder||'Unfiled')===f).length}</button>`).join('');
 $$('#myFolders [data-mfolder]').forEach(b=>b.onclick=()=>{myFolderFilter=b.dataset.mfolder;renderMyDesigns()});
 $('#myDesigns').innerHTML=list.map(myCard).join('');
 $('#myEmpty').hidden=list.length>0;
 bindMyCards($('#myDesigns'));
}
function renderHomeRecent(){
 const list=myDesigns().slice(0,3);
 $('#homeRecent').innerHTML=list.map(myCard).join('');
 $('#homeRecentEmpty').hidden=list.length>0;
 bindMyCards($('#homeRecent'));
}
function bindMyCards(root){
 if(!root)return;
 root.querySelectorAll('[data-my]').forEach(b=>b.onclick=async()=>{
  const d=myDesigns().find(x=>x.id===b.dataset.my);if(!d)return;
  designId=d.id;designName=d.name;designFolder=d.folder||'Unfiled';
  pages=d.data.pages;pageIdx=d.data.pageIdx||0;showEditor();await ensureAllBundled();await loadPage(pageIdx);
  toast(d.name+' opened');
 });
 root.querySelectorAll('[data-mymenu]').forEach(b=>b.onclick=()=>{
  const d=myDesigns().find(x=>x.id===b.dataset.mymenu);
  $('#modalTitle').textContent=d.name;
  $('#modalBody').innerHTML=`<div class="menu-list">
   <button class="menu-item" id="mmRename">${ic('edit')}Rename</button>
   <button class="menu-item" id="mmDup">${ic('copy')}Duplicate</button>
   <button class="menu-item" id="mmMove">${ic('folder')}Move to Folder</button>
   <button class="menu-item" id="mmDel">${ic('trash')}Delete</button></div>`;
  $('#modal').hidden=false;$('#modalOk').textContent='Close';
  $('#modalCancel').hidden=true;
  const close=()=>{$('#modal').hidden=true;$('#modalOk').textContent='OK';$('#modalCancel').hidden=false};
  $('#modalOk').onclick=close;
  $('#mmRename').onclick=()=>{close();promptModal('Rename','New name',d.name,v=>{const l=myDesigns();l.find(x=>x.id===d.id).name=v;saveMyDesigns(l);renderMyDesigns();renderHomeRecent()})};
  $('#mmDup').onclick=()=>{const l=myDesigns();const c=JSON.parse(JSON.stringify(d));c.id=uid();c.name+=' copy';c.updated=Date.now();l.unshift(c);saveMyDesigns(l);close();renderMyDesigns();renderHomeRecent()};
  $('#mmMove').onclick=()=>{close();promptModal('Folder','Folder name',d.folder||'Unfiled',v=>{const l=myDesigns();l.find(x=>x.id===d.id).folder=v;saveMyDesigns(l);renderMyDesigns()})};
  $('#mmDel').onclick=()=>{close();confirmModal('ڈیزائن Delete؟',d.name+' will be deleted.',()=>{saveMyDesigns(myDesigns().filter(x=>x.id!==d.id));renderMyDesigns();renderHomeRecent();toast('Deleted')})};
 });
}
function renderFolderAssets(){
 const assets=folderAssets();
 $('#folderAssets').innerHTML=assets.map((a,i)=>`<div class="asset-card"><button class="card-menu" data-assetdel="${i}" aria-label="Delete">${ic('trash')}</button><img src="${a.src}" alt="${esc(a.name)}"></div>`).join('');
 $('#folderEmpty').hidden=assets.length>0;
 $$('#folderAssets [data-assetdel]').forEach(b=>b.onclick=()=>{const l=folderAssets();l.splice(+b.dataset.assetdel,1);localStorage.setItem('salfi-folder-assets',JSON.stringify(l));renderFolderAssets()});
}
function renderHomeFonts(){
 const bundled=FONT_REGISTRY.filter(f=>f.file).length;
 $('#fontSummary').textContent=`${FONT_REGISTRY.length}  font names • ${bundled+BUILTIN.length} real font files included • upload your own for the rest. All free.`;
 const chips=[['all','All'],['ur','اردو'],['en','English'],['available','Available'],['installed','Installed']];
 $('#homeFontChips').innerHTML=chips.map(([v,l])=>`<button class="chip ${fontFilter===v?'on':''}" data-hff="${v}">${l}</button>`).join('');
 $$('#homeFontChips [data-hff]').forEach(b=>b.onclick=()=>{fontFilter=b.dataset.hff;renderHomeFonts()});
 $('#homeFonts').innerHTML=fontListHTML('');
 $$('#homeFonts [data-font]').forEach(b=>b.onclick=async()=>{
  const name=b.dataset.font;
  if(!fontAvailable(name)){pendingFontName=name;toast(name+' — choose your font file');$('#fontInput').click();return}
  await ensureFont(name);toast(name+' ready — apply it to text in your design');
 });
 if(!renderHomeFonts._done){renderHomeFonts._done=true;ensureAllBundled().then(()=>{if(!$('#view-fonts').hidden)renderHomeFonts()})}
}
const TUTORIALS=[
 ['How to create a new design?','Tap New Design, enter width and height or pick a size, then Create Design.'],
 ['How to edit text?','Tap the text, press Edit below, write in Urdu or English, then Add to design.'],
 ['How to ungroup SVG?','Select the group and press Ungroup. Each part moves and recolours separately. Break Apart also opens inner groups.'],
 ['How to open a design file?','From My Folder or Open File, choose a .udxz file — it opens with all layers.'],
 ['How to apply a font?','Select text and press Font. Included fonts apply instantly; upload your own file for the rest.'],
 ['How to download?','Press Save and choose PNG, JPG or .udxz. You can also save to My Designs.']];
function renderTutorials(){
 $('#tutorials').innerHTML=TUTORIALS.map(([t,b],i)=>`<div class="tut"><button data-tut="${i}">${esc(t)}<span>${ic('back')}</span></button>
 <div class="tut-body" id="tut${i}" hidden>${esc(b)}</div></div>`).join('');
 $$('#tutorials [data-tut]').forEach(b=>b.onclick=()=>{const el=$('#tut'+b.dataset.tut);el.hidden=!el.hidden});
}
/* ---------- file inputs ---------- */
$('#fileInput').addEventListener('change',e=>{if(e.target.files[0])importFile(e.target.files[0]);e.target.value=''});
$('#imgInput').addEventListener('change',async e=>{
 for(const f of e.target.files){const url=await blobToDataURL(f);
  await new Promise(res=>fabric.Image.fromURL(url,img=>{img.scaleToWidth(Math.min(380,W-70));img._name=f.name.replace(/\.[^.]+$/,'');addObject(centerObj(img),'تصویر added');res()}));}
 e.target.value='';
});
$('#assetInput').addEventListener('change',async e=>{
 const list=folderAssets();
 for(const f of e.target.files){list.unshift({name:f.name.replace(/\.[^.]+$/,''),src:await blobToDataURL(f)})}
 try{localStorage.setItem('salfi-folder-assets',JSON.stringify(list.slice(0,30)));toast('Saved to My Folder')}
 catch(err){toast('Low storage — choose a smaller image')}
 renderFolderAssets();e.target.value='';
});
$('#fontInput').addEventListener('change',async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 const name=pendingFontName||f.name.replace(/\.[^.]+$/,'');
 const url=await blobToDataURL(f);
 try{const ff=new FontFace(name,`url(${url})`);await ff.load();document.fonts.add(ff);loadedFonts.add(name);
  installedFonts[name]=url;localStorage.setItem('salfi-installed-fonts',JSON.stringify(installedFonts));
  toast(name+' فونٹ applied');
  const o=sel();if(o&&isText(o)){o.set('fontFamily',name);closeSheet();afterChange()}
  else if(!$('#view-fonts').hidden)renderHomeFonts();else fontSheet(null);
 }catch(err){toast('This font file could not load')}
 pendingFontName=null;
});
/* ---------- init ---------- */
function init(){
 document.body.appendChild($('#sheet'));document.body.appendChild($('#layersPanel'));
 sheetHeadIcons();
 $('#homeBtn').innerHTML=ic('home');
 renderHero();renderBottomNav();renderTemplates();renderMyDesigns();renderHomeRecent();renderTutorials();showView('home');
 $('#homeBtn').onclick=showHome;
 $('#openBtn').onclick=()=>$('#fileInput').click();
 $('#exportBtn').onclick=()=>{if($('#editor').hidden)toast('Open a design first');else saveSheet()};
 $$('[data-act="new"]').forEach(b=>b.onclick=newDesignSheet);
 $$('[data-view]').forEach(b=>b.onclick=()=>showView(b.dataset.view));
 $('#tplSearch').oninput=e=>{tplQuery=e.target.value.trim();renderTemplates()};
 $('#mySearch').oninput=e=>{myQuery=e.target.value.trim().toLowerCase();renderMyDesigns()};
 $('#newFolderBtn').onclick=()=>promptModal('New Folder','Folder name','',v=>{
  const f=JSON.parse(localStorage.getItem('salfi-folders')||'[]');if(!f.includes(v))f.push(v);
  localStorage.setItem('salfi-folders',JSON.stringify(f));myFolderFilter=v;renderMyDesigns();toast('Folder created')});
 $('#folderOpenFile').onclick=()=>$('#fileInput').click();
 $('#folderAddImg').onclick=()=>$('#assetInput').click();
 $('#homeFontSearch').oninput=e=>{fontQuery=e.target.value.trim().toLowerCase();renderHomeFonts()};
 $('#homeFontUpload').onclick=()=>{pendingFontName=null;$('#fontInput').click()};
 ensureAllBundled();
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
 const auto=localStorage.getItem('urdu-editorer-autosave');
 if(auto&&myDesigns().length===0){/* keep silent; user starts fresh */}
 window.__SD={get canvas(){return canvas},get pages(){return pages},get W(){return W},get H(){return H},
  newDesign,openTemplate,importFile,addAction,toolAction,objectAction,ungroupObject,applyEffect,
  saveToMyDesigns,exportDataURL,serialize,buildUdxz,exportUdxz,showView,layersPanel,fontSheet,addNewSheet,TEMPLATES,SHAPES};
}
document.addEventListener('DOMContentLoaded',init);
