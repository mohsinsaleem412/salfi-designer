'use strict';
/* Urdu Editor v26 — free Urdu design editor. No AI image/video, no premium/ads. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>'o'+Math.random().toString(36).slice(2,10);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* v23 speed: heavy libraries load only when needed (editor/fonts/albums),
   and are idle-preloaded after home is interactive. */
const _libCache={};
function loadLib(src){if(!_libCache[src])_libCache[src]=new Promise((res,rej)=>{const el=document.createElement('script');el.src=src;el.onload=res;el.onerror=rej;document.head.appendChild(el)});return _libCache[src]}
let GOOGLE_CATALOG=window.GOOGLE_FONTS||[],FONT_REGISTRY=window.FONT_REGISTRY||[],ASSET_DEFS=window.ASSET_DEFS||[];
let _regPromise=null;
function ensureRegistries(){if(FONT_REGISTRY.length&&GOOGLE_CATALOG.length&&ASSET_DEFS.length)return Promise.resolve();
 if(!_regPromise)_regPromise=Promise.all([loadLib('fonts-registry.js?v=27'),loadLib('lib/google-fonts.js?v=27'),loadLib('assets/assets.js?v=27')])
  .then(()=>{GOOGLE_CATALOG=window.GOOGLE_FONTS||[];FONT_REGISTRY=window.FONT_REGISTRY||[];ASSET_DEFS=(window.ASSET_DEFS||[]).concat(window.ASSET_DEFS_V24||[])}).catch(()=>{});
 return _regPromise}
let _v24Promise=null;
function ensureAssetsV24(){if(window.ASSET_DEFS_V24)return Promise.resolve();
 if(!_v24Promise)_v24Promise=loadLib('assets/assets-v24.js?v=27').then(()=>{ASSET_DEFS=ASSET_DEFS.concat(window.ASSET_DEFS_V24||[])}).catch(()=>{});
 return _v24Promise}
/* v25: 1000+ new assets split per album; a registry file loads only when
   that album is first opened, never on home. */
const _v25Loaded={};
function ensureAlbumAssets(album){
 if(_v25Loaded[album])return _v25Loaded[album];
 _v25Loaded[album]=ensureAssetsV24()
  .then(()=>loadLib('assets/assets-v25-'+album+'.js?v=27'))
  .then(()=>{const key='ASSET_DEFS_V25_'+album.toUpperCase();
   const have=new Set(ASSET_DEFS.map(a=>a.album+'|'+a.file));
   ASSET_DEFS=ASSET_DEFS.concat((window[key]||[]).filter(a=>!have.has(a.album+'|'+a.file)))})
  .catch(()=>{});
 return _v25Loaded[album]}
function ensureFabric(){return window.fabric?Promise.resolve():loadLib('lib/fabric.min.js?v=27')}
function ensureJSZip(){return window.JSZip?Promise.resolve():loadLib('lib/jszip.min.js?v=27')}
function idlePreload(){const run=()=>{ensureFabric();ensureRegistries()};
 /* wait until home has painted and first downloads settled, then preload */
 setTimeout(()=>{if('requestIdleCallback' in window)requestIdleCallback(run,{timeout:3000});else run()},2500)}
/* ---------- own SVG icon set (stroke style, drawn for this app) ---------- */
const P={
home:['M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z','M9.5 21v-6h5v6z'],
plus:['M12 5v14M5 12h14','M10.8 5h2.4v14h-2.4zM5 10.8h14v2.4H5z'],
online:['M4 5h16v14H4zM4 8.5h16M6.5 6.7h.01M9.5 6.7h.01M4 16l4.5-4 3 2.6L14 12l6 5'],
folder:['M3 7.5A2.5 2.5 0 0 1 5.5 5h3.7l2.3 2.6h7A2.5 2.5 0 0 1 21 10.1V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18','M3 10h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
font:['M6 19 10.5 5.5h1.2L16.2 19M8 14.5h6.5M17.5 19v-6.5a2.5 2.5 0 0 1 5 0V19'],
play:['M5 5h14v14H5zM10 9l5 3-5 3z'],
menu:['M4 7h16M4 12h16M4 17h16','M4 6h16v2H4zM4 11h16v2H4zM4 16h16v2H4z'],
filter:['M4 5h16l-6.2 7.2V19l-3.6 2v-8.8z'],
 grip:['M4 7h16M4 12h16M4 17h16'],
 layers:['M12 3.5 21 8l-9 4.5L3 8zM3.5 12.5 12 16.7l8.5-4.2M3.5 16.5 12 20.7l8.5-4.2','M12 5.7 17.6 8 12 10.3 6.4 8z'],
pages:['M8 3.5h7L19.5 8v12.5h-11.5zM15 3.5V8h4.5M11 12h5M11 15.5h5M5 7v13.5h2.5','M11 11h5v1.8h-5zM11 14.6h5v1.8h-5z'],
align:['M5 4v16M8.5 7h8M8.5 12h11M8.5 17h6','M8.5 6h8v2h-8zM8.5 11h11v2h-11zM8.5 16h6v2h-6z'],
move:['M12 3v18M3 12h18M12 3 8.8 6.2M12 3l3.2 3.2M12 21l-3.2-3.2M12 21l3.2-3.2M3 12l3.2-3.2M3 12l3.2 3.2M21 12l-3.2-3.2M21 12l-3.2 3.2','M10.8 10.8h2.4v2.4h-2.4z'],
undo:['M8.5 5.5 4 10l4.5 4.5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3.5','M8.5 7.8 5.8 10l2.7 2.2z'],
redo:['M15.5 5.5 20 10l-4.5 4.5M19.5 10H10a5.5 5.5 0 0 0 0 11h3.5','M15.5 7.8 18.2 10l-2.7 2.2z'],
save:['M5 3.5h11L19.5 7v13.5h-14.5zM8 3.5V9h8V3.5M8 20.5v-7h8v7','M8 13.5h8v7H8z'],
x:['M6 6l12 12M18 6 6 18',''],
back:['M14.5 4.5 7 12l7.5 7.5','M13 7.5 9.5 12 13 16.5z'],
check:['M4 12.5 9.5 18 20 6.5','M5.8 12.5 9.5 16l8-9 1.4 1.3L9.6 19 4.4 13.8z'],
trash:['M4 6.5h16M9.5 6.5v-2h5v2M6.5 6.5l1 13.5h9l1-13.5M10 10.5v6M14 10.5v6','M8.6 9h6.8l-.6 9H9.2z'],
copy:['M9 9h10.5v11.5H9zM5 15H4.5v-10.5H15V5','M11 11h6.5v7.5H11z'],
eye:['M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z','M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z'],
eyeOff:['M3.5 3.5l17 17M10 6.2c.7-.2 1.3-.3 2-.3 6 0 9.5 6.1 9.5 6.1a17 17 0 0 1-2.9 3.4M6.6 7.2C4 9 2.5 12 2.5 12s3.5 6.2 9.5 6.2c1.4 0 2.7-.3 3.9-.8','M12 9.5a2.5 2.5 0 0 1 2.4 3.2L10.7 9a2.5 2.5 0 0 1 1.3.5z'],
lock:['M6 11h12v9.5H6zM9 11V8a3 3 0 0 1 6 0v3','M12 14a1.8 1.8 0 0 0-1 3.3V19h2v-1.7a1.8 1.8 0 0 0-1-3.3z'],
unlock:['M6 11h12v9.5H6zM9 11V8a3 3 0 0 1 5.9-.8','M12 14a1.8 1.8 0 0 0-1 3.3V19h2v-1.7a1.8 1.8 0 0 0-1-3.3z'],
image:['M4 5h16v14H4zM4 16.5 9 11l3.5 3.5L15 12l5 5M16 8.5h.01'],
gallery:['M8 8h12v12H8zM4 16V4h12M8 17l3.5-3.5 2.5 2.5 2-2 4 4'],
stock:['M4 5h16v14H4zM4 16l4.5-4.5 3 3 2.5-2.5 6 6M15.5 8.2h.01'],
text:['M4.5 6V4h15v2M12 4v15.5M8.5 19.5h7','M10.8 5.5h2.4v14h-2.4z'],
tools:['M5 7h9M18 7h1M5 12h3M12 12h7M5 17h11M20 17h-1M16 5v4M10 10v4M18 15v4'],
border:['M4 4h16v16H4zM7.5 7.5h9v9h-9z'],
table:['M4 5h16v14H4zM4 10h16M9.5 5v14M15 5v14'],
draw:['M4.5 19.5l1-3.8L16.5 4.7a2 2 0 0 1 2.8 2.8l-11 11zM14.5 6.7l2.8 2.8'],
pen:['M12 3.5c2.8 3.4 4.5 7 4.5 10.5L12 20l-4.5-6C7.5 10.5 9.2 6.9 12 3.5zM12 9v6M12 12h.01'],
logo:['M12 3.5 19 6v6c0 4.3-2.9 7.2-7 8.5C7.9 19.2 5 16.3 5 12V6zM15.5 9a3.8 3.8 0 1 0 1 4.2A4.6 4.6 0 0 1 15.5 9z'],
special:['M6 19 10.5 6h1L16 19M7.8 14.5h6.4M18.5 4l.7 1.8L21 6.5l-1.8.7-.7 1.8-.7-1.8L16 6.5l1.8-.7z'],
shapes:['M4.5 4.5h7v7h-7zM16.8 4.5a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4zM8 14.5 12.5 20h-9z'],
png:['M4.5 4.5h6.5v6.5H4.5zM13 4.5h6.5v6.5H13zM4.5 13h6.5v6.5H4.5zM13 13h6.5v6.5H13z'],
bg:['M4 5h16v14H4zM4 16.5 9 11l3.5 3.5L15 12l5 5M16 8.5h.01'],
resize:['M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5M4 4l5 5M20 4l-5 5M20 20l-5-5M4 20l5-5','M10 10h4v4h-4z'],
transparent:['M4 4h8v8H4zM12 12h8v8h-8zM12 4h8v8h-8zM4 12h8v8H4z','M4 4h8v8H4zM12 12h8v8h-8z'],
color:['M12 3.5a8.5 8.5 0 1 0 3.4 16.3c1.4-.3 1.8-1.2 1.5-2.3-.3-1 .3-1.9 1.5-2.2 1.6-.4 2.6-1.5 2.6-3.3A8.5 8.5 0 0 0 12 3.5z','M7.5 9.5a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM12 6.8a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM16.5 9.5a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM8 14.5a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z'],
gradient:['M4 5h16v14H4zM4 10h16M4 15h16','M4 5h16v5H4zM4 15h16v4H4z'],
pattern:['M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01'],
skew:['M8 4.5h12L16.5 19.5H4.5zM8 4.5 4.5 19.5M20 4.5l-3.5 15','M10 8h7.2l-1 4H9z'],
shadow:['M8 8h11v11H8zM4.5 4.5h11v11','M8 8h11v11H8z'],
opacity:['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 3.5v17','M12 5a7 7 0 0 1 0 14z'],
stroke:['M6 18.5 17.5 7M13 4h7v7M4 13v7h7','M8 16.5 15.5 9l1.5 1.5L9.5 18z'],
size:['M4.5 19.5 19.5 4.5M13.5 4.5h6v6M4.5 13.5v6h6','M7 17l10-10 1.6 1.6-10 10z'],
format:['M5 5h14M5 12h10M5 19h12','M5 4h14v2H5zM5 11h10v2H5zM5 18h12v2H5z'],
spacing:['M4.5 5v14M19.5 5v14M8 12h8M8 12l3-3M8 12l3 3M16 12l-3-3M16 12l-3 3','M10.5 10.8h3v2.4h-3z'],
curve:['M3.5 17.5C8 8 16 8 20.5 14.5','M3.5 15.7a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM20.5 12.7a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM12 8.7a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z'],
effect:['M11 3l1.6 4.4L17 9l-4.4 1.6L11 15l-1.6-4.4L5 9l4.4-1.6zM18.5 14l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z','M11 5.8l.8 2.4 2.4.8-2.4.8L11 12.2l-.8-2.4-2.4-.8 2.4-.8z'],
deselect:['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM6.5 6.5l11 11',''],
edit:['M4 20l1.2-4.2L16.8 5.2a2.2 2.2 0 0 1 3 3L9.2 18.8zM14.8 7.2l2 2','M16.9 6.3l1.8 1.8-2.3 2.3-1.8-1.8z'],
flipH:['M12 3.5v17M8 7 4 12l4 5zM16 7l4 5-4 5z','M8 8.5 5.5 12 8 15.5z'],
flipV:['M3.5 12h17M7 8l5-4 5 4zM7 16l5 4 5-4z','M8.5 8 12 5.5 15.5 8z'],
front:['M9 9h11v11H9zM4.5 15.5v-11h11','M9 9h11v11H9z'],
back2:['M4 4h11v11H4zM9 9v11h11V9','M4 4h11v11H4z'],
group:['M4.5 4.5h6v6h-6zM13.5 13.5h6v6h-6z'],
ungroup:['M3.5 3.5h6v6h-6zM14.5 14.5h6v6h-6zM14.5 3.5h6v6h-6zM3.5 14.5h6v6h-6z'],
blend:['M9.5 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM14.5 9a5 5 0 1 0 0 10 5 5 0 0 0 0-10z','M12 9.6a5 5 0 0 1 0 4.8 5 5 0 0 1 0-4.8z'],
blur:['M6 7h.01M12 5h.01M18 7h.01M5 12h.01M12 12h.01M19 12h.01M6 17h.01M12 19h.01M18 17h.01','M12 10.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM6 5.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM18 5.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM6 15.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM18 15.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z'],
repeat:['M4.5 4.5h6v6h-6zM13.5 13.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6z','M4.5 4.5h6v6h-6zM13.5 13.5h6v6h-6z'],
crop:['M6.5 2.5v15h15M2.5 6.5h15v15','M6.5 6.5h11v11h-11z'],
eraser:['M5.5 15.5 13 6l6 6-4.5 4.5H8zM3 21h18','M12 9.5 15.5 13l-3 3h-3z'],
join:['M7 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM17 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM9.5 11l5 2','M7 8.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM17 12.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z'],
path:['M5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 15c0-6.5 14-2.5 14-6','M5 15.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM19 5.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z'],
cube:['M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12 4 7.5M12 12v9','M12 12l8-4.5v9L12 21z'],
pivot:['M12 12h.01M12 3v4M12 17v4M3 12h4M17 12h4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z','M12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z'],
mask:['M4 5h16v14H4zM9.5 8.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM5.5 19c1.5-2.6 3.8-4 6.5-4s5 1.4 6.5 4',''],
download:['M12 3.5V15M7 10.5l5 5 5-5M4 20h16','M10.8 4.5h2.4V13h-2.4z'],
share:['M8.5 11.5 15.5 7M8.5 12.5l7 4.5M6 9.8a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8zM18 3.8a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8zM18 15.4a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8z',''],
search:['M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20.5 20.5 16 16','M11 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'],
upload:['M12 15.5V4.5M7 9.5l5-5 5 5M4 20h16','M10.8 6h2.4v8.5h-2.4z'],
mic:['M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7','M10.5 5h3v8a1.5 1.5 0 0 1-3 0z'],
paste:['M8.5 4h7v3h-7zM8.5 5.5H6v14.5h12V5.5h-2.5','M8.5 10h7v1.8h-7zM8.5 14h5v1.8h-5z'],
translate:['M4 6h9M8.5 4v2c0 4-2.5 7.5-5.5 9.5M6 9.5c1.5 3 4 5.5 7 7M13 20.5l4-9.5 4 9.5M14.6 16.5h4.8','M17 13.5l1.7 4h-3.4z'],
grid:['M4 4h16v16H4zM4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16','M4 4h5.3v5.3H4zM14.7 14.7H20V20h-5.3z'],
settings:['M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1','M12 9.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z'],
more:['M5 12h.01M12 12h.01M19 12h.01','M5 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM19 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z'],
dots:['M12 5h.01M12 12h.01M12 19h.01','M12 3.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12 17.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z'],
rotate:['M20 12a8 8 0 1 1-2.3-5.6M20 3.5v5h-5','M20 5.8 17.2 8.5H20z'],
zoom:['M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20.5 20.5 16 16M11 8v6M8 11h6','M10 8h2v6h-2zM8 10h6v2H8z'],
qr:['M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 14v.01M14 20v.01M20 20v.01','M5.5 5.5h3v3h-3zM15.5 5.5h3v3h-3zM5.5 15.5h3v3h-3z'],
filter:['M4 5h16l-6.2 7.2V19l-3.6 2v-8.8z','M7 7h10l-4.5 5h-1z'],
wand:['M4.5 19.5 15 9M14 3.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8zM19 11l.6 1.6 1.6.6-1.6.6L19 15.4l-.6-1.6-1.6-.6 1.6-.6z','M14 5.4l.4 1 1 .4-1 .4-.4 1-.4-1-1-.4 1-.4z'],
phone:['M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM10.5 18h3','M9 5.5h6v10H9z'],
printer:['M7 8V3.5h10V8M7 17H4.5v-6.5a1.5 1.5 0 0 1 1.5-1.5h12a1.5 1.5 0 0 1 1.5 1.5V17H17M7 14h10v6.5H7z','M8.5 15.5h7v1.8h-7z'],
file:['M7 3.5h6.5L18.5 8v12.5h-11.5zM13.5 3.5V8h5','M9.5 12h5v1.8h-5zM9.5 15.5h5v1.8h-5z'],
chevron:['M6 9.5 12 15.5 18 9.5','M8 10l4 3.8L16 10l1.2 1.3L12 16.2 6.8 11.3z'],
bevel:['M12 4 20 19H4zM12 9.5 16 17H8z'],
inner:['M5 5h14v14H5zM8.5 8.5h7v7h-7z'],
texture:['M5 5h14v14H5zM5 10c2.5-1.8 4.5 1.2 7 0s4.5 1.2 7 0M5 15c2.5-1.8 4.5 1.2 7 0s4.5 1.2 7 0'],
glass:['M7 4h10l-1.2 16H8.2zM7.6 10h8.8'],
outline:['M6 19V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12M9.5 19v-8h5v8'],
glow:['M12 5a5 5 0 0 1 3 9c-.7.5-1 1.2-1 2h-4c0-.8-.3-1.5-1-2a5 5 0 0 1 3-9zM10 19h4M12 2v1.5M4.5 7l1.2 1M19.5 7l-1.2 1','M12 7a3 3 0 0 1 1.8 5.4c-.5.4-.8.9-.8 1.6h-2c0-.7-.3-1.2-.8-1.6A3 3 0 0 1 12 7z'],
longshadow:['M6 4h9v9H6zM9 13l6 7H6z'],
reflection:['M5 4h14v8H5zM5 16h14M7 20h10','M5 4h14v8H5z']};
const ic=(n,cls)=>{const p=P[n]||P.shapes;const d=Array.isArray(p)?p:[p,''];return`<svg class="ic ${cls||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d[0]}"/></svg>`};
/* ---------- state ---------- */
let canvas,W=540,H=675,zoom=1,history=[],hi=-1,restoring=false,saveTimer,designId=null,designName='My Design',designFolder='Unfiled';
let pages=[{name:'Page 1',w:540,h:675,bg:'#ffffff',json:null}],pageIdx=0;
let _dirty=true,_persistedId=null;
let designClosed=true,canvasLocked=false,sheetStack=[],pendingFontName=null,imgPurpose='add',fontFilter='all',fontQuery='';
let settings=Object.assign({grid:true,guides:true,rulers:false,snap:true,distances:true,fold:false,autosave:true,pinch:true,handle:14,selPad:6},JSON.parse(localStorage.getItem('salfi-settings')||'{}'));
let recentColors=JSON.parse(localStorage.getItem('salfi-recent-colors')||'[]');
let installedFonts={}; try{installedFonts=JSON.parse(localStorage.getItem('salfi-installed-fonts')||'{}')}catch(e){}
let googleFonts={}; try{googleFonts=JSON.parse(localStorage.getItem('salfi-google-fonts')||'{}')}catch(e){}
const BUILTIN=['PDMS Kalam','Noto Nastaliq Urdu','Noto Naskh Arabic','Roboto'];
const COLORS=['#000000','#ffffff','#064e3b','#0a7a5c','#c9a227','#e8c766','#b91c1c','#dc2626','#ea580c','#f59e0b','#facc15','#84cc16','#16a34a','#0d9488','#0891b2','#2563eb','#1e3a8a','#7c3aed','#c026d3','#db2777','#f9a8d4','#78350f','#57534e','#9ca3af'];
const GRADIENTS=[['#064e3b','#0a7a5c'],['#c9a227','#f3dd9a'],['#1e3a8a','#38bdf8'],['#7c2d12','#f59e0b'],['#831843','#db2777'],['#111827','#6b7280'],['#065f46','#a7f3d0'],['#7c3aed','#c026d3'],['#b91c1c','#f97316'],['#0f766e','#facc15'],['#312e81','#818cf8'],['#500724','#fb7185']];
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2800)}
function busy(on,txt){$('#busy').hidden=!on;if(txt)$('#busyText').textContent=txt}
function saveSettings(){localStorage.setItem('salfi-settings',JSON.stringify(settings))}
function nameOf(o){return o._name||(o.type==='textbox'||o.type==='text'||o.type==='i-text'?(o.text||'Text').split('\n')[0].slice(0,28):o.type==='image'?'Image':o.type==='group'?'Group':o.type==='path'?'Path':'Shape')}
function isText(o){return o&&['textbox','text','i-text'].includes(o.type)}
function sel(){return canvas?canvas.getActiveObject():null}
function afterChange(){if(!canvas)return;_dirty=true;canvas.requestRenderAll();pushHistory();autosave();syncToolbar();syncObjTools()}
function done(){afterChange()}
/* ---------- fonts ---------- */
function fontEntry(n){return FONT_REGISTRY.find(f=>f.name===n)}
function fontAvailable(n){return BUILTIN.includes(n)||!!installedFonts[n]||!!googleFonts[n]||!!(fontEntry(n)&&fontEntry(n).file)}
function googleCatalogEntry(n){return GOOGLE_CATALOG.find(f=>f.n.toLowerCase()===String(n).toLowerCase())}
async function loadGoogleFont(name){
 if(loadedFonts.has(name))return true;
 try{
  let src=googleFonts[name];
  if(!src){
   const css=await(await fetch('https://fonts.googleapis.com/css2?family='+encodeURIComponent(name).replace(/%20/g,'+')+'&display=swap')).text();
   const m=css.match(/url\((https?:[^)]+)\)/);if(!m)return false;src=m[1];
  }
  const ff=new FontFace(name,`url(${src})`);await ff.load();document.fonts.add(ff);
  loadedFonts.add(name);googleFonts[name]=src;
  try{localStorage.setItem('salfi-google-fonts',JSON.stringify(googleFonts))}catch(e){}
  return true;
 }catch(e){return false}
}
const loadedFonts=new Set(BUILTIN);
async function ensureFont(name){
 if(loadedFonts.has(name))return true;
 if(!BUILTIN.includes(name)&&!installedFonts[name]&&!googleFonts[name]&&!FONT_REGISTRY.length)await ensureRegistries();
 let src=null;const e=fontEntry(name);
 if(installedFonts[name])src=installedFonts[name];
 else if(googleFonts[name])return loadGoogleFont(name);
 else if(e&&e.file)src=e.file.replace(/\.(ttf|otf)$/i,'.woff2'); /* v23: woff2 is ~1/3 the bytes; ttf kept for Break Apart */
 else if(googleCatalogEntry(name))return loadGoogleFont(googleCatalogEntry(name).n);
 else return false;
 try{const ff=new FontFace(name,`url(${src})`);await ff.load();document.fonts.add(ff);loadedFonts.add(name);return true}catch(err){return false}
}
async function ensureFontsIn(data){const used=new Set();
 const walk=objs=>{(objs||[]).forEach(o=>{if(o.fontFamily)used.add(mapFont(o.fontFamily));
  if(o.styles)for(const k in o.styles)for(const j in o.styles[k])if(o.styles[k][j].fontFamily)used.add(mapFont(o.styles[k][j].fontFamily));
  if(o.objects)walk(o.objects)})};
 try{walk(data&&data.objects);if(data&&data.pages)data.pages.forEach(p=>walk(p.json&&p.json.objects))}catch(e){}
 await Promise.all([...used].map(n=>ensureFont(n).catch(()=>false)))}
async function ensureAllBundled(){/* v14 lazy: only fonts actually used in the design */const used=new Set(BUILTIN);try{if(canvas)canvas.getObjects().forEach(o=>{if(o.fontFamily)used.add(o.fontFamily);if(o.getObjects)o.getObjects().forEach(x=>x.fontFamily&&used.add(x.fontFamily))})}catch(e){}await Promise.all([...used].map(n=>ensureFont(n).catch(()=>false)))}
const FONT_MAP={'a-jameel-noori-nastaleeq':'Noto Nastaliq Urdu','jameel noori nastaleeq':'Noto Nastaliq Urdu','alqalam-alvi-nastaleeq':'Noto Nastaliq Urdu','alqalam alvi nastaleeq':'Noto Nastaliq Urdu','aslam':'PDMS Kalam','opensans-extrabold':'OpenSans Extrabold','coolvetica':'Montserrat','roboto':'Roboto'};
function mapFont(n){if(!n)return 'Noto Nastaliq Urdu';const k=String(n).toLowerCase();if(FONT_MAP[k])return FONT_MAP[k];
 const hit=FONT_REGISTRY.find(f=>f.name.toLowerCase()===k&&f.file);if(hit)return hit.name;
 if(BUILTIN.includes(n)||installedFonts[n]||googleFonts[n])return n;
 const g=googleCatalogEntry(n);if(g)return g.n;
 return /[؀-ۿ]/.test(n)?'Noto Nastaliq Urdu':'Roboto'}
/* ---------- templates (user-supplied .udxz designs) ---------- */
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
 {id:'design-1',name:'محفلِ دینی پروگرام',cat:'Mehfil',w:340,h:340,thumb:'thumbs/design-1.webp',file:'templates/design-1.udxz'},
 {id:'design-2',name:'دعوتِ دینی تقریب',cat:'Invitation',w:389,h:584,thumb:'thumbs/design-2.webp',file:'templates/design-2.udxz'},
 {id:'design-3',name:'جلد آ رہا ہے',cat:'Announcement',w:405,h:607,thumb:'thumbs/design-3.webp',file:'templates/design-3.udxz'},
 {id:'design-4',name:'دعائیہ پوسٹ',cat:'Dua',w:340,h:340,thumb:'thumbs/design-4.webp',file:'templates/design-4.udxz'},
 {id:'design-5',name:'اصلاحِ معاشرہ',cat:'Conference',w:335,h:502,thumb:'thumbs/design-5.webp',file:'templates/design-5.udxz'},
 {id:'design-6',name:'خطبۂ جمعہ المبارک',cat:'Khutba',w:358,h:537,thumb:'thumbs/design-6.webp',file:'templates/design-6.udxz'},
 {id:'design-7',name:'درسِ قرآن',cat:'Dars',w:315,h:472,thumb:'thumbs/design-7.webp',file:'templates/design-7.udxz'},
 {id:'design-8',name:'الحافظ شہد',cat:'Business',w:340,h:340,thumb:'thumbs/design-8.webp',file:'templates/design-8.udxz'},
 {id:'design-9',name:'تبلیغی و اصلاحی کانفرنس',cat:'Conference',w:440,h:570,thumb:'thumbs/design-9.webp',file:'templates/design-9.udxz'},
 {id:'design-10',name:'مذہبی تقریب',cat:'Mehfil',w:353,h:529,thumb:'thumbs/design-10.webp',file:'templates/design-10.udxz'}];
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
 ['Shield','Islamic','M100 12l72 24v58c0 48-32 78-72 94-40-16-72-46-72-94V36Z'],['Book','Islamic','M100 42C78 24 48 20 22 28v132c26-8 56-4 78 14 22-18 52-22 78-14V28c-26-8-56-4-78 14z'],
 ['16-Point Star','Islamic',polyPath(16,88,.78)],['Heptagon','basic',polyPath(7,86)],['Nonagon','basic',polyPath(9,86)],
 ['Sun','basic',polyPath(12,88,.72)],['Flower','basic',polyPath(8,88,.82)],['Gear','basic',polyPath(9,88,.8)],
 ['Arrow Left','Arrows','M185 78H80V45L15 100l65 55v-33h105Z'],['Arrow Down','Arrows','M78 15v105H45l55 65 55-65h-33V15Z'],
 ['Speech Bubble','basic','M25 25h150v105H85l-42 45v-45H25Z'],['Tag','basic','M25 25h95l65 65-95 95-65-65Z'],
 ['Lightning','basic','M112 10L42 112h48L78 190l78-108h-52Z'],['Drop','basic','M100 12c28 42 58 78 58 112a58 58 0 1 1-116 0c0-34 30-70 58-112Z'],
 ['Leaf','Nature','M170 30C90 34 38 84 30 170c86-8 136-60 140-140Z'],['Cloud','Nature','M58 162a34 34 0 0 1-4-68 48 48 0 0 1 92-14 38 38 0 0 1 12 82Z']];
const BORDER_DEFS=[
 ['Simple Frame','Basic','rect'],['Double Frame','Basic','double'],['Round Frame','Basic','round'],['Classic Corners','Classic','corners'],
 ['Gold Frame','Classic','gold'],['Floral Corners','Floral','floral'],['Leaf Corners','Floral','leaves'],['Geometric','Geometric','geo'],
 ['Islamic Arch','Islamic','arch'],['Star Frame','Islamic','stars'],['Dot Frame','Geometric','dots'],['Wave Frame','Classic','wave'],['Star Corners','Islamic','stars'],['Leaf Frame','Floral','leaves'],['Geo Corners','Geometric','geo'],['Floral Frame','Floral','floral']];
const BG_DEFS=[
 ['Emerald Gradient','Colors','#053b2e','#0a7a5c'],['Golden Sunset','Colors','#7c2d12','#f59e0b'],['Blue Night','Colors','#0c2d48','#2563eb'],
 ['Purple Evening','Colors','#312e81','#c026d3'],['Pink Morning','Colors','#831843','#fb7185'],['Clean White','Colors','#ffffff','#eef4f1'],
 ['Islamic Arch Green','islamic arch','#053b2e','#0a7a5c'],['Islamic Arch Blue','islamic arch','#0c2d48','#1d4ed8'],
 ['Pakistan Green','pakistan','#01411c','#0a7a5c'],['Black Gold Backdrop','backdrop','#111827','#c9a227'],
 ['Abstract Wave','abstract','#065f46','#38bdf8'],['Beautiful Pink','beautiful','#9d174d','#f9a8d4'],['Misc Earth','misc','#78350f','#fde68a'],
 ['Maroon Gold','Colors','#500724','#e8c766'],['Teal Light','Colors','#ccfbf1','#0f766e'],['Cream Paper','Colors','#fffbeb','#fde68a'],
 ['Charcoal','Colors','#111827','#374151'],['Royal Purple','Colors','#2e1065','#7c3aed'],['Sky','Colors','#e0f2fe','#38bdf8'],
 ['Islamic Arch Maroon','islamic arch','#500724','#9f1239'],['Islamic Arch Cream','islamic arch','#fffbeb','#f59e0b']];
const SPECIAL_TEXT=[
 ['نُور','نام'],['سلام','نام'],['محبت','نام'],['حافظ','نام'],['رحمت','نام'],['برکت','نام'],['ہدایت','نام'],['ایمان','نام'],
 ['دستخط','دستخط'],['Salfi','دستخط'],['محسن سلفی','دستخط'],['بسم اللہ','کیلیگرافی'],['ماشاء اللہ','کیلیگرافی'],['الحمدللہ','کیلیگرافی'],
 ['Education','Education'],['قرآن','Education'],['مسجد','مساجد'],['جامع مسجد','مساجد'],['دعا','دعا'],['آمین','دعا'],
 ['سبحان اللہ','کیلیگرافی'],['اللہ اکبر','کیلیگرافی'],['یا اللہ','دعا'],['جزاک اللہ','دعا'],['رمضان مبارک','کیلیگرافی'],
 ['عید مبارک','کیلیگرافی'],['جمعہ مبارک','کیلیگرافی'],['محفلِ نعت','محفل'],['خطبۂ جمعہ','محفل'],['درسِ قرآن','Education'],
 ['نورانی قاعدہ','Education'],['حفظِ قرآن','Education'],['خوش آمدید','نام'],['شکریہ','نام']];
const LOGO_DEFS=[['Crescent Logo','Islamic'],['Star Logo','Islamic'],['Arch Logo','Islamic'],['Book Logo','Education'],['Shield Logo','Business'],['Circle Logo','Business'],['Dome Logo','Islamic'],['Leaf Logo','Business'],['Drop Logo','Business'],['Flower Logo','Islamic']];
const PNG_DEFS=[['Title Bar Blue','title','#1e3a8a','#38bdf8'],['Title Bar Red','title','#7f1d1d','#dc2626'],['Gold Badge','badges','#92400e','#facc15'],
 ['Green Badge','badges','#053b2e','#0a7a5c'],['Decoration Line','decoration','#c9a227','#e8c766'],['Islamic Decoration','Islamic','#065f46','#e8c766'],
 ['Light Circle','lighting','#f59e0b','#fde68a'],['Light Star','lighting','#eab308','#fef08a']];
const STOCK_DEFS=[['Crescent & Star','Islamic'],['Arch','Islamic'],['Dome','Islamic'],['Star Pattern','Islamic'],['Flower','Nature'],['Leaves','Nature'],['Wave','Abstract'],['Circles','Abstract']];
/* ---------- canvas core ---------- */
function initCanvas(){
 if(canvas)return;
 if(window.fabric&&fabric.devicePixelRatio>2)fabric.devicePixelRatio=2; /* v23: cap retina backing store */
 /* v23: path/group object-cache creation costs more than it saves on many-layer designs */
 if(window.fabric){fabric.Path.prototype.objectCaching=false;fabric.Group.prototype.objectCaching=false}
 fabric.Object.prototype.set({transparentCorners:false,cornerColor:'#fff',cornerStrokeColor:'#7c3aed',borderColor:'#7c3aed',cornerStyle:'circle',cornerSize:settings.handle,padding:settings.selPad,borderScaleFactor:1.6});
 setupSelectionControls();
 canvas=new fabric.Canvas('c',{preserveObjectStacking:true,enableRetinaScaling:true,stopContextMenu:true,fireRightClick:false,skipOffscreen:true,renderOnAddRemove:true});
 canvas.on('selection:created',onSel);canvas.on('selection:updated',onSel);
 canvas.on('selection:cleared',()=>{closeObjectSheetIfStale();syncFloatTop();syncToolbar();hideObjTools();if(!$('#layersPanel').hidden)renderLayers()});
 canvas.on('object:modified',e=>{syncFxCompanions(e.target);afterChange()});
 canvas.on('object:removed',e=>{const o=e.target;
  if(o&&o._fxId&&!o._fxOf)canvas.getObjects().filter(x=>x._fxOf===o._fxId).forEach(x=>canvas.remove(x))});
 canvas.on('object:moving',e=>{snapObject(e.target);syncFxCompanions(e.target);scheduleObjTools()});
 canvas.on('object:scaling',e=>{syncFxCompanions(e.target);scheduleObjTools()});canvas.on('object:rotating',e=>{syncFxCompanions(e.target);scheduleObjTools()});
 canvas.on('mouse:dblclick',e=>{if(isText(e.target))addTextSheet(e.target)});
 let pinchD=0,pinchZoom=0,pinchMid=null;
 canvas.upperCanvasEl.addEventListener('touchmove',e=>{
   if(!settings.pinch||e.touches.length!==2)return;e.preventDefault();
   const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
   const mid={x:(e.touches[0].clientX+e.touches[1].clientX)/2,y:(e.touches[0].clientY+e.touches[1].clientY)/2};
   if(!pinchD){pinchD=d;pinchZoom=zoom;pinchMid=mid;return}
   panX+=mid.x-pinchMid.x;panY+=mid.y-pinchMid.y;pinchMid=mid; /* two-finger pan */
   const z=clamp(pinchZoom*d/pinchD,.08,5);
   $('#stage').style.transform=`translate(calc(-50% + ${panX}px),calc(-50% + ${panY}px)) scale(${z/zoom})`;
   const zp=$('#zoomPct');if(zp)zp.textContent=Math.round(z*100)+'%';
   pinchZoom=z;pinchD=d;
 },{passive:false});
 canvas.upperCanvasEl.addEventListener('wheel',e=>{
   if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();
   zoom=clamp(zoom*(e.deltaY<0?1.12:1/1.12),.05,5);applyZoom();
 },{passive:false});
 const endPinch=()=>{if(!pinchD)return;pinchD=0;pinchMid=null;zoom=pinchZoom;
   $('#stage').style.transform=`translate(calc(-50% + ${panX}px),calc(-50% + ${panY}px))`;applyZoom()};
 canvas.upperCanvasEl.addEventListener('touchend',endPinch);
 canvas.upperCanvasEl.addEventListener('touchcancel',endPinch);
}
function setSize(w,h){W=w;H=h;pages[pageIdx].w=w;pages[pageIdx].h=h;
 const bg=canvas&&bgRectObj();if(bg){bg.set({left:0,top:0,width:w,height:h});bg.setCoords()}
 fitZoom()}
function fitZoom(){const wrap=$('#stageWrap');if(!wrap.clientWidth)return;panX=0;panY=0;$('#stage').style.transform='translate(-50%,-50%)';zoom=clamp(Math.min((wrap.clientWidth-44)/W,(wrap.clientHeight-44)/H),.05,3);applyZoom()}
function applyZoom(){if(!canvas)return;requestAnimationFrame(()=>syncOverlays(true));canvas.setZoom(zoom);canvas.setWidth(Math.round(W*zoom));canvas.setHeight(Math.round(H*zoom));const z=$('#zoomPct');if(z)z.textContent=Math.round(zoom*100)+'%';canvas.requestRenderAll();syncObjTools()}
window.addEventListener('resize',()=>{if(!$('#editor').hidden)fitZoom()});
let panX=0,panY=0;
document.addEventListener('DOMContentLoaded',()=>{
 const wrap=$('#stageWrap');let panning=null;
 wrap.addEventListener('pointerdown',e=>{
  if(e.target!==wrap&&e.target.id!=='canvasOverlays')return;
  panning={x:e.clientX-panX,y:e.clientY-panY};wrap.setPointerCapture(e.pointerId)});
 wrap.addEventListener('pointermove',e=>{if(!panning)return;
  panX=e.clientX-panning.x;panY=e.clientY-panning.y;
  $('#stage').style.transform=`translate(calc(-50% + ${panX}px),calc(-50% + ${panY}px))`;syncOverlays(true)});
 ['pointerup','pointercancel'].forEach(ev=>wrap.addEventListener(ev,()=>panning=null));
});
function showEditor(){designClosed=false;$('#home').hidden=true;$('#bottomNav').hidden=true;$('#topbar').hidden=true;$('#editor').hidden=false;document.body.classList.add('editing');initCanvas();requestAnimationFrame(()=>{fitZoom();syncFloatTop();syncToolbar();syncChips()})}
function showHome(){flushAutosave();designClosed=true;closeSheet();$('#layersPanel').hidden=true;$('#editor').hidden=true;$('#home').hidden=false;$('#bottomNav').hidden=false;$('#topbar').hidden=false;document.body.classList.remove('editing');renderMyDesigns();renderHomeRecent()}
let _ftKey='';
function syncFloatTop(){
 const o=sel(),bar=$('#floatTop');
 const key=[!!o,hi<=0,hi>=history.length-1,sheetMode,!$('#sheet').hidden].join('|');
 if(key===_ftKey&&bar.innerHTML)return;_ftKey=key;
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
let _otFor=null,_otRaf=0;
function scheduleObjTools(){if(_otRaf)return;_otRaf=requestAnimationFrame(()=>{_otRaf=0;syncObjTools()})}
function syncObjTools(){syncOverlays();
 const o=sel(),el=$('#objTools');if(!o||!canvas){el.hidden=true;_otFor=null;return}
 const r=o.getBoundingRect(),wrap=$('#stageWrap').getBoundingClientRect(),st=$('#stage').getBoundingClientRect();
 el.hidden=false;
 if(_otFor!==o){_otFor=o;
  el.innerHTML=`<button data-ot="move" title="Move">${ic('move')}</button><button data-ot="del" title="Delete">${ic('trash')}</button><button data-ot="dup" title="Duplicate">${ic('copy')}</button><button data-ot="menu" title="More">${ic('menu')}</button>`;
  el.querySelectorAll('[data-ot]').forEach(b=>b.onclick=()=>{const a=b.dataset.ot;
   if(a==='del')deleteSel();else if(a==='dup')duplicateSel();else if(a==='move')moveSheet();else objectMenu(sel()||o);});}
 el.style.left=clamp(st.left-wrap.left+r.left+r.width/2,92,wrap.width-92)+'px';
 const below=st.top-wrap.top+r.top+r.height+10;
 el.style.top=(below+52<=wrap.height?below:Math.max(54,st.top-wrap.top+r.top-58))+'px'; /* never over the zoom chips */
}
function snapObject(o){
 if(!settings.snap||!o)return;const t=8/zoom,c=o.getCenterPoint();
 if(Math.abs(c.x-W/2)<t)o.left+=W/2-c.x;if(Math.abs(c.y-H/2)<t)o.top+=H/2-c.y;
 const r=o.getBoundingRect(true,true);
 if(Math.abs(r.left)<t)o.left-=r.left;if(Math.abs(r.top)<t)o.top-=r.top;
 if(Math.abs(r.left+r.width-W)<t)o.left+=W-r.left-r.width;
 if(Math.abs(r.top+r.height-H)<t)o.top+=H-r.top-r.height;
 o.setCoords();
}
function onSel(){closeObjectSheetIfStale();syncFloatTop();syncToolbar();syncObjTools();if(!$('#layersPanel').hidden)renderLayers()}
function serialize(){
 return{version:'salfi3',width:W,height:H,background:canvas.backgroundColor||'#ffffff',
  objects:canvas.getObjects().map(o=>{let j;
   try{j=o.toObject(['_name','_effect','_effects','_curve','_locked','_origFilters','objID','svg','zoomX','zoomY','_fxId','_fxOf','_fxDx','_fxDy','_fxBase','_svg','_maskClip','_shapingClip','_cornerR','_table','_3d','_3dSide','_3dFace'])}
   catch(e){/* Pattern-brush strokes hold a canvas pattern fabric cannot serialise;
     save the path with a plain colour instead of crashing autosave/history. */
    const f=o.fill,st=o.stroke;
    if(f&&typeof f==='object'&&'source' in f)o.fill='#065f46';
    if(st&&typeof st==='object'&&'source' in st)o.stroke='#065f46';
    try{j=o.toObject(['_name','_effects','_fxId','_fxOf'])}finally{o.fill=f;o.stroke=st}}
   if(['textbox','text','i-text'].includes(j.type))delete j.path;return j})};
}
function snapshot(){return JSON.stringify({pages:pages.map((p,i)=>i===pageIdx?{...p,w:W,h:H,bg:canvas.backgroundColor,json:serialize()}:p),pageIdx,name:designName,folder:designFolder})}
/* v23: history entries reference big image dataURLs instead of copying MBs each step */
const _imgIntern=new Map(),_imgInternRev=new Map();let _imgSeq=0;
function internSnapshot(str){return str.replace(/data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]{2000,}/g,m=>{
 let id=_imgIntern.get(m);if(!id){id='data:imgref:'+(++_imgSeq);_imgIntern.set(m,id);_imgInternRev.set(id,m)}return id})}
function expandSnapshot(str){return str.replace(/data:imgref:\d+/g,m=>_imgInternRev.get(m)||m)}
let _lastPush=0;
function pushHistory(force){if(restoring||!canvas)return;const s=internSnapshot(snapshot());
 if(!force&&history[hi]===s)return;
 const now=Date.now();
 if(!force&&hi>=0&&hi===history.length-1&&now-_lastPush<350){history[hi]=s} /* slider drag = one undo step */
 else{history=history.slice(0,hi+1);history.push(s);if(history.length>50)history.shift();hi=history.length-1}
 _lastPush=now;syncFloatTop()}
function designHasContent(){if(!canvas)return false;const objs=canvas.getObjects().filter(o=>o!==bgRectObj()&&o._name!=='Background Image');if(objs.length)return true;return pages.some((pg,i)=>i!==pageIdx&&pg.json&&Array.isArray(pg.json.objects)&&pg.json.objects.length>1)}
function makeThumb(){try{const src=canvas.lowerCanvasEl;const c=document.createElement('canvas');const w=200;c.width=w;c.height=Math.max(1,Math.round(w*H/W));const x=c.getContext('2d');x.fillStyle=typeof canvas.backgroundColor==='string'?canvas.backgroundColor:'#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.65)}catch(e){return ''}}
function persistCurrentDesign(){if(!canvas||restoring||designClosed)return false;if(!designId&&!designHasContent())return false;
 if(!_dirty&&_persistedId===designId&&designId)return true; /* nothing changed since last save */
 stashPage();if(!designId)designId=uid();
 const rec={id:designId,name:designName||'My Design',folder:designFolder||'Unfiled',thumb:makeThumb(),updated:Date.now(),data:{pages:JSON.parse(JSON.stringify(pages)),pageIdx,name:designName,folder:designFolder}};
 const list=myDesigns().filter(x=>x.id!==rec.id);list.unshift(rec);
 try{saveMyDesigns(list)}catch(e){try{rec.thumb='';saveMyDesigns(list)}catch(e2){
  if(!window._quotaToasted){window._quotaToasted=true;
   toast('Storage full — design could not auto-save. Delete old My Designs or download .udxz')}
  return false}}
 _dirty=false;_persistedId=designId;
 if(!$('#home').hidden){renderMyDesigns();renderHomeRecent()}return true}
function flushAutosave(){clearTimeout(saveTimer);if(settings.autosave)persistCurrentDesign()}
function autosave(){_dirty=true;if(!settings.autosave)return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>persistCurrentDesign(),1200)}
async function restore(s){restoring=true;try{const d=JSON.parse(expandSnapshot(s));pages=d.pages;pageIdx=d.pageIdx||0;designName=d.name||designName;await loadPage(pageIdx,true)}finally{restoring=false;_dirty=true;autosave();syncFloatTop();syncToolbar()}}
function sanitize(obj,imgMap){
 if(!obj||typeof obj!=='object')return obj;
 if(obj.type==='image'&&obj.src){const base=String(obj.src).split('/').pop().replace(/\.[^.]+$/,'');
  if(imgMap&&(imgMap[obj.src]||imgMap[base]))obj.src=imgMap[obj.src]||imgMap[base];
  else if(!/^(data:|blob:|https?:|assets\/)/.test(obj.src))obj.src='';}
 if(obj.fontFamily)obj.fontFamily=mapFont(obj.fontFamily);
 if(obj.styles){for(const k in obj.styles)for(const j in obj.styles[k]){const st=obj.styles[k][j];if(st.fontFamily)st.fontFamily=mapFont(st.fontFamily);delete st.deltaX;delete st.deltaY;if(!Object.keys(st).length)delete obj.styles[k][j]}for(const k in obj.styles)if(!Object.keys(obj.styles[k]).length)delete obj.styles[k]}
 if(!(obj.clipPath&&(obj._maskClip||obj._shapingClip)&&
      ['circle','rect','ellipse','path','polygon'].includes(obj.clipPath.type)))delete obj.clipPath;
 if(Array.isArray(obj.filters)&&obj.filters.length){
  const known=['Brightness','Contrast','Saturation','Blur','Grayscale','Sepia','Invert','HueRotation','Noise','Pixelate','RemoveColor','Gamma','Vibrance','BlendColor','BlendImage','Resize','Convolute'];
  const keep=obj.filters.filter(f=>known.includes(f.type));
  if(keep.length!==obj.filters.length)obj._origFilters=obj.filters;
  obj.filters=keep;
 }
 if(Array.isArray(obj.objects))obj.objects=obj.objects.map(o=>sanitize(o,imgMap)).filter(Boolean);
 return obj;
}
async function loadDesign(data,w,h,imgMap,fresh){
 initCanvas();W=w||data.width||540;H=h||data.height||675;
 const d=fresh?data:JSON.parse(JSON.stringify(data));
 d.objects=(d.objects||[]).map(o=>sanitize(o,imgMap)).filter(o=>!(o.type==='image'&&!o.src));
 canvas.backgroundColor=(d.background&&typeof d.background==='object'&&d.background.colorStops)
  ?new fabric.Gradient(d.background):(d.background||'#ffffff');
 canvas.renderOnAddRemove=false;
 await new Promise(res=>canvas.loadFromJSON(d,()=>res()));
 canvas.renderOnAddRemove=true;
 canvas.getObjects().forEach(o=>{normalizeObjectTree(o);o.set({cornerSize:settings.handle,padding:settings.selPad,borderColor:'#7c3aed',cornerColor:'#fff',cornerStrokeColor:'#7c3aed',cornerStyle:'circle',transparentCorners:false});if(o._curve&&isText(o))applyCurve(o,o._curve);if(o._locked)o.set({lockMovementX:true,lockMovementY:true,lockScalingX:true,lockScalingY:true,lockRotation:true});
  /* v26: his .udxz designs arrive with selectable/evented=false on most
     layers (locked in the original app) — templates 1,2,5,7,9 were fully
     uneditable on canvas, text included. Unlock on load; only our own
     background/fx/eraser layers stay unselectable. Layer lock (_locked)
     is separate and preserved above. */
  if(o._name==='Background Image')o.set({selectable:false,evented:false});
  else if(o._name!=='Background'&&!o._fxOf&&o._name!=='مٹایا ہوا')o.set({selectable:true,evented:true})});
 canvas.discardActiveObject();closeObjectSheetIfStale();fitZoom();canvas.requestRenderAll();syncFloatTop();syncToolbar();hideObjTools();
}
async function loadPage(i,keepHistory,fresh){
 pageIdx=clamp(i,0,pages.length-1);const p=pages[pageIdx];W=p.w;H=p.h;
 await loadDesign(p.json||{background:p.bg||'#ffffff',objects:[bgRect(p.w,p.h,p.bg||'#ffffff')]},p.w,p.h,null,fresh);
 if(!keepHistory){history=[];hi=-1;pushHistory(true)}
}
function stashPage(){if(canvas){pages[pageIdx]={...pages[pageIdx],w:W,h:H,bg:canvas.backgroundColor,json:serialize(),thumb:makeThumb()}}}
async function newDesign(w,h,name){flushAutosave();await ensureFabric();
 designId=null;_dirty=true;designName=name||'My Design';designFolder='Unfiled';
 pages=[{name:'Page 1',w,h,bg:'#ffffff',json:{background:'#ffffff',objects:[bgRect(w,h,'#ffffff')]}}];pageIdx=0;
 showEditor();await loadPage(0);rememberSize(w,h);toast('New design ready');
}
async function openTemplate(t){
 if(t.file){busy(true,'Opening template…');try{const [r]=await Promise.all([fetch(t.file),ensureFabric(),ensureJSZip(),ensureRegistries()]);if(!r.ok)throw new Error(r.status);const b=await r.blob();await importFile(new File([b],t.id+'.udxz'));designName=t.name;_dirty=true;autosave()}catch(e){console.error('TEMPLATE_ERROR',e&&e.stack||e);busy(false);toast('Could not open this template')}return}
 busy(true,'Opening template…');await ensureFabric();flushAutosave();designId=null;_dirty=true;designName=t.name;designFolder='Unfiled';
 pages=[{name:'Page 1',w:t.w,h:t.h,bg:'#ffffff',json:t.make()}];pageIdx=0;showEditor();
 await loadPage(0);autosave();busy(false);toast(t.name+' opened — tap text to edit');
}
function rememberSize(w,h){let r=JSON.parse(localStorage.getItem('salfi-recent-sizes')||'[]');r=[[w,h],...r.filter(s=>s[0]!==w||s[1]!==h)].slice(0,4);localStorage.setItem('salfi-recent-sizes',JSON.stringify(r))}
/* ---------- import .udxz / .udx / json ---------- */
function blobToDataURL(b){return new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b)})}
async function importFile(file){
 busy(true,'Opening file…');
 try{
  await Promise.all([ensureFabric(),ensureJSZip(),ensureRegistries()]);
  let buf=await file.arrayBuffer();let head=new Uint8Array(buf.slice(0,2));
  if(head[0]===0x1f&&head[1]===0x8b&&window.DecompressionStream){
   buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   head=new Uint8Array(buf.slice(0,2));}
  const textHead=new TextDecoder().decode(buf.slice(0,512)).trim();
  if(textHead.startsWith('<')&&textHead.includes('<svg')){
   if($('#editor').hidden||designClosed)await newDesign(540,675,file.name.replace(/\.svg$/i,''));
   else showEditor();
   const g=await svgObjectFromText(new TextDecoder().decode(buf),file.name.replace(/\.svg$/i,''));
   const s=Math.min((W-60)/g.getScaledWidth(),(H-60)/g.getScaledHeight(),3);g.scale(s);centerObj(g);
   canvas.add(g);canvas.setActiveObject(g);busy(false);afterChange();
   toast('SVG added — Layers > UNGROUP separates its parts');
   return;
  }
  let data=null,imgMap={};
  if(head[0]===0x50&&head[1]===0x4b){ /* ZIP = .udxz */
   const zip=await JSZip.loadAsync(buf);let jsonText=null;
   await Promise.all(Object.keys(zip.files).map(async name=>{
    const f=zip.files[name];if(f.dir)return;
    if(/\.udx$/i.test(name)||/\.json$/i.test(name))jsonText=await f.async('string');
    else if(/\.(objectx|png|jpe?g|webp)$/i.test(name)){const blob=await f.async('blob');const mime=/\.jpe?g$/i.test(name)?'image/jpeg':/\.webp$/i.test(name)?'image/webp':'image/png';const url=await blobToDataURL(new Blob([blob],{type:mime}));imgMap[name]=url;imgMap[name.split('/').pop().replace(/\.[^.]+$/,'')]=url;}
   }));
   if(!jsonText)throw new Error('no design json');
   data=JSON.parse(jsonText);
  }else{
   data=JSON.parse(new TextDecoder().decode(buf));
  }
  if(data.pages&&Array.isArray(data.pages)){ /* our project */
   flushAutosave();pages=data.pages;pageIdx=data.pageIdx||0;designName=data.name||file.name.replace(/\.[^.]+$/,'');designId=null;_dirty=true;
   showEditor();await ensureFontsIn(data);await loadPage(pageIdx);
  }else{
   const w=data.width||440,h=data.height||570;
   flushAutosave();designName=file.name.replace(/\.(udxz|gz|zip|json|udx)(\.[^.]+)?$/i,'').replace(/_\d+_[a-z0-9]+$/i,'');designId=null;_dirty=true;designFolder='Unfiled';
   pages=[{name:'Page 1',w,h,bg:data.background||'#ffffff',json:data}];pageIdx=0;
   showEditor();await ensureFontsIn(data);
   W=w;H=h;await loadDesign(data,w,h,imgMap,true);history=[];hi=-1;pushHistory(true);
  }
  autosave();busy(false);toast('Design opened — '+canvas.getObjects().length+' layers');
 }catch(e){console.error('IMPORT_ERROR',e);busy(false);toast('Could not open this file. Choose a .udxz or project file.')}
}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function exportDataURL(fmt,scale,transparent){
 const prevBg=canvas.backgroundColor,prevZoom=zoom,prevSel=canvas.getActiveObject();
 canvas.discardActiveObject();canvas.setZoom(1);
 const bgR=bgRectObj(),bgVis=bgR?bgR.visible:true,bgI=bgImgObj(),bgIVis=bgI?bgI.visible:true;
 if(transparent){canvas.backgroundColor=null;if(bgR)bgR.visible=false;if(bgI)bgI.visible=false}
 else if(!canvas.backgroundColor&&!bgR)canvas.backgroundColor='#ffffff';
 canvas.setWidth(W);canvas.setHeight(H);canvas.renderAll();
 const url=canvas.toDataURL({format:fmt==='jpeg'?'jpeg':'png',quality:.94,multiplier:scale||2,enableRetinaScaling:false});
 canvas.backgroundColor=prevBg;if(bgR)bgR.visible=bgVis;if(bgI)bgI.visible=bgIVis;zoom=prevZoom;applyZoom();if(prevSel&&canvas.getObjects().includes(prevSel))canvas.setActiveObject(prevSel);canvas.requestRenderAll();
 return url;
}
function dataURLToBytes(url){const b=atob(url.split(',')[1]);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
/* Render the page at exactly outW x outH pixels (ratio locked in the dialog). */
async function renderExactBlob(fmt,outW,outH,transparent){
 await ensureFontsIn({objects:canvas.getObjects().map(o=>({fontFamily:o.fontFamily}))});
 const scale=Math.max(outW/W,outH/H);
 const prevBg=canvas.backgroundColor,prevZoom=zoom,prevSel=canvas.getActiveObject();
 canvas.discardActiveObject();canvas.setZoom(1);
 const bgR=bgRectObj(),bgVis=bgR?bgR.visible:true,bgI=bgImgObj(),bgIVis=bgI?bgI.visible:true;
 if(transparent&&fmt==='png'){canvas.backgroundColor=null;if(bgR)bgR.visible=false;if(bgI)bgI.visible=false}
 else if(!canvas.backgroundColor&&!bgR)canvas.backgroundColor='#ffffff';
 canvas.setWidth(W);canvas.setHeight(H);canvas.renderAll();
 const srcEl=canvas.toCanvasElement(scale);
 canvas.backgroundColor=prevBg;if(bgR)bgR.visible=bgVis;if(bgI)bgI.visible=bgIVis;zoom=prevZoom;applyZoom();
 if(prevSel&&canvas.getObjects().includes(prevSel))canvas.setActiveObject(prevSel);canvas.requestRenderAll();
 const c=document.createElement('canvas');c.width=outW;c.height=outH;
 const x=c.getContext('2d');
 if(!(transparent&&fmt==='png')){x.fillStyle='#ffffff';x.fillRect(0,0,outW,outH)}
 x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 x.drawImage(srcEl,0,0,outW,outH);
 if(fmt==='pdf'){
   const jpg=c.toDataURL('image/jpeg',.94);
   return makePdfBlob(dataURLToBytes(jpg),outW,outH);
 }
 return new Promise(res=>c.toBlob(res,fmt==='jpeg'?'image/jpeg':'image/png',.94));
}
/* Minimal valid PDF with the design as a full-page JPEG (free, no library). */
function makePdfBlob(jpeg,w,h){
 const enc=s=>new TextEncoder().encode(s);
 const parts=[];const offsets=[];let len=0;
 const push=b=>{parts.push(b);len+=b.length};
 push(enc('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'));
 const obj=(n,body)=>{offsets[n]=len;push(enc(n+' 0 obj\n'));push(body);push(enc('\nendobj\n'))};
 obj(1,enc('<< /Type /Catalog /Pages 2 0 R >>'));
 obj(2,enc('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
 obj(3,enc(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
 offsets[4]=len;
 push(enc(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`));
 push(jpeg);push(enc('\nendstream\nendobj\n'));
 const content=`q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
 obj(5,enc(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
 const xref=len;
 let x='xref\n0 6\n0000000000 65535 f \n';
 for(let i=1;i<=5;i++)x+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';
 x+=`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
 push(enc(x));
 return new Blob(parts,{type:'application/pdf'});
}
async function exportImage(fmt,scale,transparent){
 const outW=Math.round(W*(scale||2)),outH=Math.round(H*(scale||2));
 await exportExact(fmt,outW,outH,designName,transparent);
}
async function exportExact(fmt,outW,outH,name,transparent){
 busy(true,'Creating '+(fmt==='pdf'?'PDF':fmt==='jpeg'?'JPG':'PNG')+' '+outW+'×'+outH+'…');
 try{
  const blob=await renderExactBlob(fmt,outW,outH,transparent);
  const safe=(name||'urdu-editor').replace(/\.(jpg|jpeg|png|pdf|udxz)$/i,'').replace(/[\\/:*?"<>|]/g,'-').trim()||'urdu-editor';
  download(blob,safe+'.'+(fmt==='jpeg'?'jpg':fmt));
  toast('Downloaded '+safe+'.'+(fmt==='jpeg'?'jpg':fmt)+' — '+outW+'×'+outH);
 }catch(e){toast('Could not create this file — try a smaller size')}
 busy(false);
}
const FONT_EXPORT_MAP={'PDMS Kalam':'aslam','Noto Nastaliq Urdu':'a-jameel-noori-nastaleeq','Noto Naskh Arabic':'alqalam-alvi-nastaleeq','Roboto':'roboto','OpenSans Extrabold':'opensans-extrabold','Montserrat':'coolvetica'};
function randId(n){const c='abcdefghijklmnopqrstuvwxyz0123456789';let r='';for(let i=0;i<n;i++)r+=c[Math.floor(Math.random()*c.length)];return r}
async function buildUdxz(){
 await ensureJSZip();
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
     let dataUrl=(o.src&&o.src.startsWith('data:'))?o.src:null;
     if(!dataUrl&&o.src){ /* bundled asset / same-origin file: fetch + embed as ObjectX */
       try{const b=await(await fetch(o.src)).blob();
        dataUrl=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b)})}catch(e){}
     }
     if(dataUrl){
       const name=randId(20);
       let b64=dataUrl.split(',')[1];
       if(!/^data:image\/png/i.test(dataUrl)){ /* original app expects PNG ObjectX */
         try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=dataUrl});
          const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;
          cv.getContext('2d').drawImage(im,0,0);b64=cv.toDataURL('image/png').split(',')[1]}catch(e){}
       }
       objectFiles.push([name+'.ObjectX',b64]);
       o.src='https://localhost/_capacitor_file_/storage/emulated/0/Android/data/fida.pk.urduonpicturepro/files/images/'+name+'.png';
     }
   }
   ['_name','_effect','_effects','_curve','_locked','_origFilters','_blur','_filterState','_reflectionOf','_penDot','_node','_fxId','_fxOf','_fxDx','_fxDy','_fxBase','_maskClip','_shapingClip','_cornerR','_table','path','pathSide','pathAlign','pathStartOffset','direction','clipPath'].forEach(k=>{if(k!=='path'||o.type!=='path')delete o[k]});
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
 const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}});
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
 'Object Menu':'tall','Fonts':'tall','Save Image':'modal','Borders':'borders','Draw':'bar','Pen Tool':'bar','Editing':'bar'};
let sheetMode='bottom',addNewOpen=false,sheetOwner=null;
/* v26: panels tied to the selected object. Deselecting (tap empty canvas,
   DESELECT, delete, page switch, selecting another object) closes them so
   no stale settings can be applied to a deselected object. ADD NEW, albums,
   Layers, Pages, Canvas Settings, Save, Menu stay. Fonts/Tools/Edit Text
   count as object panels only when opened for a selected object. */
const OBJECT_SHEETS=new Set(['Text Effects','Effects','Bevel & Emboss','Inner Shadow','Texture','Glass','Outlines','Glow','Long Shadow','Reflection','Color','Colors','Text Background','Gradient','Pattern','Shadow','Stroke','Border','Resize','Format','Spacing','Curve Settings','Font Size','Opacity','Blend','Blur','Skew','Pivot Point','Shaping','Object Menu','Move','Align & Arrange','Multi Style','Image Filters','Crop Image','Edit Table Cells','3D Studio','Fonts','Tools','Edit Text']);
function closeObjectSheetIfStale(){
 const sh=$('#sheet');if(!sh||sh.hidden||!sheetOwner)return;
 if(sel()!==sheetOwner)closeSheet();
}
function sheetBackdrop(){let b=$('#sheetBackdrop');if(!b){b=document.createElement('div');b.id='sheetBackdrop';b.hidden=true;
 b.onclick=()=>closeSheet();document.body.appendChild(b)}return b}
function makeDraggable(panel,handle){
 if(!handle||handle._dragBound)return;handle._dragBound=true;
 handle.style.touchAction='none';handle.style.cursor='grab';
 handle.addEventListener('pointerdown',e=>{
  e.preventDefault();handle.setPointerCapture(e.pointerId);
  const r=panel.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
  panel.style.left=r.left+'px';panel.style.top=r.top+'px';panel.style.right='auto';panel.style.bottom='auto';panel.style.transform='none';
  const mv=ev=>{panel.style.left=clamp(ev.clientX-dx,4,Math.max(4,innerWidth-panel.offsetWidth-4))+'px';
   panel.style.top=clamp(ev.clientY-dy,4,Math.max(4,innerHeight-70))+'px'};
  const up=()=>{handle.removeEventListener('pointermove',mv);handle.removeEventListener('pointerup',up);handle.removeEventListener('pointercancel',up)};
  handle.addEventListener('pointermove',mv);handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',up);
 });
}
function openSheet(title,html,bind,backFn){
 sheetMode=SHEET_MODES[title]||'bottom';
 sheetOwner=OBJECT_SHEETS.has(title)?sel():null;
 const sh=$('#sheet');sh.className='mode-'+sheetMode;sh.dataset.title=title;
 sh.style.left='';sh.style.top='';sh.style.right='';sh.style.bottom='';sh.style.transform='';
 let dh=$('#sheetDrag');
 if(!dh){dh=document.createElement('button');dh.id='sheetDrag';dh.type='button';
  dh.setAttribute('aria-label','Drag panel');dh.title='Drag panel';
  dh.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><circle cx="8" cy="6" r="1.8"/><circle cx="16" cy="6" r="1.8"/><circle cx="8" cy="12" r="1.8"/><circle cx="16" cy="12" r="1.8"/><circle cx="8" cy="18" r="1.8"/><circle cx="16" cy="18" r="1.8"/></svg>';
  $('.sheet-head').insertBefore(dh,$('#sheetTitle'));}
 dh.hidden=sheetMode!=='toppop';
 if(sheetMode==='toppop')makeDraggable(sh,dh);
 $('#sheetTitle').textContent=title;$('#sheetBody').innerHTML=html;sh.hidden=false;
 const _bvt=document.querySelector('#bvTrash');if(_bvt&&title!=='Bevel & Emboss')_bvt.hidden=true;
 const bk=$('#sheetBack');bk.innerHTML=ic('back');bk.hidden=!backFn;bk.onclick=backFn||null;
 sheetBackdrop().hidden=!(sheetMode==='modal'||sheetMode==='tall');
 addNewOpen=(title==='ADD NEW');
 if(canvas&&!$('#editor').hidden)syncToolbar();
 $('#sheetBody').scrollTop=0;if(bind)bind($('#sheetBody'));
}
function closeSheet(){const _tr=document.querySelector('#bvTrash');if(_tr)_tr.hidden=true;$('#sheet').hidden=true;sheetBackdrop().hidden=true;sheetStack=[];sheetOwner=null;
 if(addNewOpen){addNewOpen=false;if(canvas&&!$('#editor').hidden)syncToolbar()}
 if(canvas&&canvas.isDrawingMode)stopDraw()}
$('#sheetClose').onclick=closeSheet;
function sheetHeadIcons(){$('#sheetClose').innerHTML=ic('x')}
function addObject(o,msg){canvas.add(o);canvas.setActiveObject(o);o.setCoords();closeSheet();afterChange();if(msg)toast(msg);return o}
function centerObj(o){o.setPositionByOrigin({x:W/2,y:H/2},'center','center');o.setCoords();return o}
function toolBtn(act,icon,label,cls){return`<button class="tool ${cls||''}" data-tool="${act}">${ic(icon)}${label}</button>`}
let _tbKey='';
function syncToolbar(){
 const bar=$('#toolbar');if(!canvas)return;const o=sel();
 const key=!o?('none'+addNewOpen):isText(o)?'text':(o.type==='group'?'group':o.type==='activeSelection'?'sel':'obj');
 if(key===_tbKey&&bar.innerHTML)return;_tbKey=key;
 let rows='';
 if(!o){
  rows=`<div class="tool-row">${toolBtn('addnew',addNewOpen?'x':'plus','ADD NEW','addnew'+(addNewOpen?' on':''))}${toolBtn('resize','resize','Resize Paper')}${toolBtn('transparent','transparent','Transparent BG')}${toolBtn('bgcolor','color','BG Color')}${toolBtn('pagecolors','gradient','Page Colors')}${toolBtn('multiselect','group','Multi-Select')}${toolBtn('updatetexts','text','Update All Texts')}${toolBtn('deleteall','trash','Delete All')}${toolBtn('settings','settings','Settings')}</div>`;
 }else if(isText(o)){
  rows=`<div class="tool-row">${toolBtn('delete','trash','Delete')}${toolBtn('size','size','Size')}${toolBtn('stroke','stroke','Stroke')}${toolBtn('shadow','shadow','Shadow')}${toolBtn('duplicate','copy','Duplicate')}${toolBtn('opacity','opacity','Opacity')}</div>
  <div class="tool-row">${toolBtn('deselect','deselect','DESELECT','deselect')}${toolBtn('edittext','edit','Edit')}${toolBtn('font','font','Font')}${toolBtn('color','color','Color')}${toolBtn('gradient','gradient','Gradient')}${toolBtn('format','format','Format')}${toolBtn('spacing','spacing','Spacing')}${toolBtn('curve','curve','Curve')}${toolBtn('texteffect','effect','Text Effect')}${toolBtn('breaktext','ungroup','Break Apart')}${toolBtn('pattern','pattern','Pattern')}${toolBtn('textbg','bg','Text BG')}${toolBtn('multistyle','special','Multi Style')}${toolBtn('tools','tools','Tools')}${toolBtn('more','more','More')}</div>`;
 }else{
  const isGroup=o.type==='group'||o.type==='activeSelection';
  rows=`<div class="tool-row">${toolBtn('delete','trash','Delete')}${toolBtn('resizeobj','resize','Resize')}${toolBtn('border','border','Border')}${toolBtn('shadow','shadow','Shadow')}${toolBtn('duplicate','copy','Duplicate')}${toolBtn('opacity','opacity','Opacity')}${toolBtn('copy','copy','Copy')}${toolBtn('fliph','flipH','Flip H')}</div>
  <div class="tool-row">${toolBtn('deselect','deselect','DESELECT','deselect')}${toolBtn('color','color','Colors')}${toolBtn('gradient','gradient','Gradient')}${toolBtn('pattern','pattern','Pattern')}${toolBtn('texteffect','effect','Effects')}${toolBtn('skew','skew','Skew')}${toolBtn('tools','tools','Tools')}${toolBtn('more','more','More')}</div>`;
 }
 bar.innerHTML=rows;
 bar.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>toolAction(b.dataset.tool));
}
function deleteSel(){const o=sel();if(!o)return;canvas.discardActiveObject();if(o.type==='activeSelection'){o.getObjects().slice().forEach(x=>canvas.remove(x))}else canvas.remove(o);closeObjectSheetIfStale();hideObjTools();afterChange();toast('Deleted')}
function duplicateSel(){const o=sel();if(!o)return;o.clone(cl=>{
 if(o._curve)applyCurve(cl,o._curve);
 cl.set({left:o.left+26,top:o.top+26});cl._name=nameOf(o)+' copy';
 cl._effects=o._effects?JSON.parse(JSON.stringify(o._effects)):cl._effects;
 cl._fxBase=o._fxBase?{...o._fxBase}:cl._fxBase;cl._fxId=cl._effects&&cl._effects.length?uid():null;
 canvas.add(cl);canvas.setActiveObject(cl);
 if(cl._fxId)renderEffects(cl);else afterChange();
},['_name','_effect','_effects','_fxBase','_maskClip','_shapingClip','_cornerR','_table','_3d','_3dSide','_3dFace'])}
function bgRectObj(){return canvas?canvas.getObjects().find(o=>o._name==='Background'&&o.selectable===false):null}
function bgImgObj(){return canvas?canvas.getObjects().find(o=>o._name==='Background Image'):null}
function removeBgImage(){if(canvas)canvas.getObjects().filter(o=>o._name==='Background Image').forEach(o=>canvas.remove(o))}
function setPageBg(v,keepImg){canvas.backgroundColor=v;const bg=bgRectObj(),bi=bgImgObj();
 if(bi){if(keepImg)bi.visible=v!==null;else canvas.remove(bi)}
 if(bg){bg.visible=v!==null;if(v!==null)bg.set('fill',v)}canvas.requestRenderAll()}
function toolAction(a){
 const o=sel();
 const map={addnew:()=>addNewOpen?closeSheet():addNewSheet(),resize:resizePaperSheet,transparent:()=>{const on=!canvas.backgroundColor;setPageBg(on?'#ffffff':null,true);afterChange();toast(on?'Background restored':'Background transparent')},
 bgcolor:()=>colorSheet('BG Color',typeof canvas.backgroundColor==='string'?canvas.backgroundColor:'#ffffff',c=>{setPageBg(c);afterChange()}),
 pagecolors:pageColorsSheet,multiselect:multiSelectMode,updatetexts:updateAllTextsSheet,
 deleteall:()=>confirmModal('Delete everything?','All layers on this page will be deleted.',()=>{canvas.getObjects().slice().forEach(x=>{if(x.selectable!==false)canvas.remove(x)});canvas.discardActiveObject();afterChange();toast('All deleted')}),
 settings:canvasSettingsSheet,delete:deleteSel,duplicate:duplicateSel,copy:duplicateSel,
 deselect:()=>{canvas.discardActiveObject();canvas.requestRenderAll();syncFloatTop();syncToolbar();hideObjTools()},
 size:()=>fontSizeSheet(o),stroke:()=>strokeSheet(o),shadow:()=>shadowSheet(o),opacity:()=>opacitySheet(o),
 edittext:()=>addTextSheet(o),font:()=>fontSheet(o),color:()=>colorSheet('Color',typeof o.fill==='string'?o.fill:'#064e3b',c=>{if(setFillDeep(o,c))afterChange();else toast('Colour works on shapes and text — for a photo use Tools > Image Filters')}),
 gradient:()=>gradientSheet(o),format:()=>formatSheet(o),spacing:()=>spacingSheet(o),curve:()=>curveSheet(o),
 texteffect:()=>textEffectsSheet(o),breaktext:()=>breakApartText(o),multistyle:()=>multiStyleSheet(o),more:()=>objectMenu(o),
 resizeobj:()=>resizeObjSheet(o),border:()=>strokeSheet(o),pattern:()=>patternSheet(o),skew:()=>skewSheet(o),
 fliph:()=>{o.set('flipX',!o.flipX);afterChange()},
 tools:toolsSheet,textbg:()=>colorSheet('Text Background',o.backgroundColor||'#facc15',c=>{o.set('backgroundColor',c);afterChange()})};
 if(map[a])map[a]();
}
function multiSelectMode(){
 canvas.discardActiveObject();canvas.selection=true;canvas.requestRenderAll();syncToolbar();
 toast('Drag a box around objects to select many, or tick them in Layers');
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
 ['gallery','gallery','Gallery Pic','#2f6bff'],['stock','stock','Stock Images','#6a4df0'],['myfolder','folder','My Folder','#0e9bb5'],['addtext','text','Add Text','#f06414'],
 ['tools','tools','Tools','#475569'],['borders','border','Borders','#e8930c'],['table','table','Table','#0d9488'],['draw','draw','Draw','#e11d48'],
 ['pen','pen','Pen Tool','#7c3aed'],['logos','logo','Logos','#0d9488'],['special','special','Special Text','#0d9488'],['shapes','shapes','Shapes','#0d9488'],
 ['png','png','Png Images','#2f6bff'],['backgrounds','bg','Backgrounds','#2f6bff'],['templates','online','Templates','#065f46'],['fonts','font','Fonts','#b45309']];
/* white glyphs on solid tiles, own-drawn, recognisable like the reference */
const ADD_GLYPHS={
 gallery:c=>`<rect x="3" y="5" width="18" height="14" rx="2.5" fill="#fff"/><circle cx="8.6" cy="9.6" r="1.7" fill="${c}"/><path d="M4.5 17.5 9.5 12l3.2 3.4 2.6-2.7 4.2 4.8z" fill="${c}"/>`,
 stock:c=>`<rect x="7" y="3.5" width="13.5" height="13.5" rx="2.5" fill="none" stroke="#fff" stroke-width="1.7"/><rect x="3.5" y="7" width="13.5" height="13.5" rx="2.5" fill="#fff"/><circle cx="8" cy="11.4" r="1.5" fill="${c}"/><path d="M5 19l4.2-4.6 2.8 3 2.3-2.4 2.2 2.5z" fill="${c}"/>`,
 folder:()=>`<path d="M3.5 6.5A1.8 1.8 0 0 1 5.3 4.7h4l2 2.3h7.4a1.8 1.8 0 0 1 1.8 1.8v8.4a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8z" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/>`,
 text:()=>`<text x="12" y="16.5" text-anchor="middle" font-family="Roboto,Arial" font-size="11.5" font-weight="700" fill="#fff">Aa</text>`,
 tools:()=>`<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(0.6 0.6) scale(0.95)"><path d="m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9"/><path d="m18 15 4-4"/><path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"/></g><g transform="translate(23.4 0.6) scale(-0.95 0.95)"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/></g></g>`,
 border:c=>`<rect x="3.5" y="4" width="17" height="12" rx="1.8" fill="#fff"/><rect x="6" y="6.5" width="12" height="7" rx="1" fill="${c}"/><path d="M8 20l2.2-4M16 20l-2.2-4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
 table:()=>`<g fill="#fff"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></g>`,
 draw:()=>`<g fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m14.622 17.897-10.68-2.913"/><path d="M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z"/><path d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15"/></g>`,
 pen:()=>`<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="2.6" fill="none" stroke="#fff" stroke-width="1.7"/><g transform="translate(5.4 5.4) scale(0.55)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 13-.654-4.736a4 4 0 0 0-2.756-3.266l-9.163-2.9a2 2 0 0 0-2.017.493l-.82.819a2 2 0 0 0-.492 2.017l2.9 9.163a4 4 0 0 0 3.266 2.756L13 18"/><path d="M18.648 12.352a1.205 1.205 0 0 1 1.704 0l1.296 1.296a1.205 1.205 0 0 1 0 1.704l-6.296 6.296a1.205 1.205 0 0 1-1.704 0l-1.296-1.296a1.205 1.205 0 0 1 0-1.704z"/><path d="m3 3 6.586 6.586"/><circle cx="11" cy="11" r="2"/></g>`,
 logo:c=>`<g fill="#fff"><circle cx="12" cy="5.4" r="2.5"/><circle cx="16.7" cy="7.3" r="2.5"/><circle cx="18.6" cy="12" r="2.5"/><circle cx="16.7" cy="16.7" r="2.5"/><circle cx="12" cy="18.6" r="2.5"/><circle cx="7.3" cy="16.7" r="2.5"/><circle cx="5.4" cy="12" r="2.5"/><circle cx="7.3" cy="7.3" r="2.5"/></g><circle cx="12" cy="12" r="3.1" fill="${c}"/>`,
 special:()=>`<text x="12" y="15.6" text-anchor="middle" font-family="'Dancing Script','Champignon',cursive" font-size="9.3" font-weight="700" fill="#fff" letter-spacing=".1">Special</text>`,
 shapes:()=>`<path d="M12 3.2 20 7.6v8.8L12 20.8 4 16.4V7.6zM4 7.6l8 4.4 8-4.4M12 12v8.8" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/>`,
 png:()=>`<path d="m12 3.8 2.5 5.4 5.9.7-4.4 4 1.2 5.8L12 16.8l-5.2 2.9 1.2-5.8-4.4-4 5.9-.7z" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/>`,
 bg:c=>`<rect x="4" y="4.5" width="16" height="15" rx="2.2" fill="#fff"/><path d="M4 9.2h16" stroke="${c}" stroke-width="1.8"/>`,
 online:c=>`<rect x="3.5" y="4.5" width="17" height="15" rx="2.2" fill="#fff"/><rect x="6" y="7" width="5.4" height="4.6" rx="1" fill="${c}"/><rect x="12.8" y="7" width="5.2" height="2" rx="1" fill="${c}"/><rect x="12.8" y="10.4" width="5.2" height="2" rx="1" fill="${c}"/><rect x="6" y="13.4" width="12" height="3.6" rx="1" fill="${c}"/>`,
 font:()=>`<text x="12" y="16.8" text-anchor="middle" font-family="Roboto,Arial" font-size="11" font-weight="700" fill="#fff">An</text>`};
const ADD_IMGS={stock:'icons/add-stock.png?v=17',tools:'icons/add-tools.png?v=16',pen:'icons/add-pen.png',draw:'icons/add-draw.png',logo:'icons/add-logos.png?v=18'};
const addGlyph=(i,c)=>ADD_IMGS[i]?`<img src="${ADD_IMGS[i]}" alt="" aria-hidden="true">`:`<svg viewBox="0 0 24 24" aria-hidden="true">${(ADD_GLYPHS[i]||ADD_GLYPHS.shapes)(c)}</svg>`;
function addNewSheet(){
 openSheet('ADD NEW',`<div class="add-grid">${ADD_ITEMS.map(([a,i,l,c])=>`<button class="add-item" data-add="${a}"><span class="add-ic" style="background:${c}">${addGlyph(i,c)}</span>${l}</button>`).join('')}</div>`,el=>{
  el.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addAction(b.dataset.add));
 });
}
function assetItems(album){return ASSET_DEFS.filter(a=>a.album===album)
 .map(a=>({name:a.name,cat:a.cat||'Free',kind:'asset',file:a.file,thumb:a.thumb,album:a.album,dark:a.dark,license:a.license}))}
/*SVG-FIX-START*/
/* v25 SVG correctness: Fabric 5.3 mishandles several legal SVG forms and the
   result was distorted/cropped/black SVGs on canvas (Mohsin's Shahada shot):
   1) root width/height != viewBox (e.g. width="512" viewBox="0 0 24 24", or
      width="1em"/"135mm") -> fabric scales children but group bounds stay in
      viewBox units, so insert scaling blows the art up and crops it.
   2) linear/radial gradients with gradientUnits="userSpaceOnUse" and absolute
      coords -> fabric does not transform those coords with the object, so the
      gradient samples outside its range and clamps dark/black.
   3) degenerate zero-area shapes -> 0-size cache canvas, createPattern crash
      mid-render, leftover inset cache box.
   4) editor metadata with unbound prefixes (sodipodi/inkscape/cc/dc/rdf)
      makes the file invalid XML; DOMParser/native <img> reject it.
   5) a single compound <path> is not a group, so no Ungroup was offered.
   prepareSvgText normalises all of these before Fabric sees the SVG, keeping
   real vector paths so Ungroup/Break Apart/recolour keep working. */
function svgSplitSubpaths(d){
  const toks=String(d).match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g)||[];
  const subs=[];let cur=null,cmd='',cx=0,cy=0,sx=0,sy=0,i=0;
  const isCmd=t=>/^[a-zA-Z]$/.test(t);
  const num=()=>parseFloat(toks[i++]);
  const push=()=>{if(cur&&cur.draw)subs.push(cur.parts.join(' '));cur=null};
  while(i<toks.length){
    if(isCmd(toks[i]))cmd=toks[i++];
    if(!cmd)break;
    const rel=cmd===cmd.toLowerCase(),C=cmd.toUpperCase();
    if(C==='M'){
      const x=num(),y=num(),ax=rel?cx+x:x,ay=rel?cy+y:y;
      push();cur={parts:['M'+ax+' '+ay],draw:false};cx=sx=ax;cy=sy=ay;
      cmd=rel?'l':'L'; /* implicit lineto for following pairs */
    }else if(C==='Z'){
      if(cur){cur.parts.push('Z');cur.draw=true}cx=sx;cy=sy;cmd='';
    }else if(C==='L'||C==='T'){
      const x=num(),y=num(),ax=rel?cx+x:x,ay=rel?cy+y:y;
      if(cur){cur.parts.push((rel?'l':'L')+x+' '+y);cur.draw=true}cx=ax;cy=ay;
    }else if(C==='H'){
      const x=num();if(cur){cur.parts.push((rel?'h':'H')+x);cur.draw=true}cx=rel?cx+x:x;
    }else if(C==='V'){
      const y=num();if(cur){cur.parts.push((rel?'v':'V')+y);cur.draw=true}cy=rel?cy+y:y;
    }else if(C==='C'){
      const v=[num(),num(),num(),num(),num(),num()];
      if(cur){cur.parts.push((rel?'c':'C')+v.join(' '));cur.draw=true}
      cx=rel?cx+v[4]:v[4];cy=rel?cy+v[5]:v[5];
    }else if(C==='S'||C==='Q'){
      const v=[num(),num(),num(),num()];
      if(cur){cur.parts.push((rel?C.toLowerCase():C)+v.join(' '));cur.draw=true}
      cx=rel?cx+v[2]:v[2];cy=rel?cy+v[3]:v[3];
    }else if(C==='A'){
      const v=[num(),num(),num(),num(),num(),num(),num()];
      if(cur){cur.parts.push((rel?'a':'A')+v.join(' '));cur.draw=true}
      cx=rel?cx+v[5]:v[5];cy=rel?cy+v[6]:v[6];
    }else break;
  }
  push();
  return subs;
}
function svgParseTransform(str){
  /* returns [a,b,c,d,e,f] */
  let m=[1,0,0,1,0,0];
  if(!str)return m;
  const mul=(p,q)=>[p[0]*q[0]+p[2]*q[1],p[1]*q[0]+p[3]*q[1],p[0]*q[2]+p[2]*q[3],
                     p[1]*q[2]+p[3]*q[3],p[0]*q[4]+p[2]*q[5]+p[4],p[1]*q[4]+p[3]*q[5]+p[5]];
  const re=/(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;let g;
  while((g=re.exec(str))){
    const v=g[2].trim().split(/[\s,]+/).filter(Boolean).map(Number);let t=[1,0,0,1,0,0];
    if(g[1]==='matrix'&&v.length>=6)t=v.slice(0,6);
    else if(g[1]==='translate')t=[1,0,0,1,v[0]||0,v[1]||0];
    else if(g[1]==='scale')t=[v[0]||1,0,0,v.length>1?v[1]:v[0]||1,0,0];
    else if(g[1]==='rotate'){const a=(v[0]||0)*Math.PI/180,cos=Math.cos(a),sin=Math.sin(a);
      t=[cos,sin,-sin,cos,0,0];
      if(v.length>=3)t=mul(mul([1,0,0,1,v[1],v[2]],t),[1,0,0,1,-v[1],-v[2]]);}
    else if(g[1]==='skewX')t=[1,0,Math.tan((v[0]||0)*Math.PI/180),1,0,0];
    else if(g[1]==='skewY')t=[1,Math.tan((v[0]||0)*Math.PI/180),0,1,0,0];
    m=mul(m,t);
  }
  return m;
}
async function prepareSvgText(txt){
  try{
    let s=String(txt).replace(/^\uFEFF/,'')
      .replace(/<\?xml[\s\S]*?\?>/,'').replace(/<!DOCTYPE[\s\S]*?>/i,'')
      .replace(/\sxlink:xlink="[^"]*"/g,'');
    /* editor metadata with unbound prefixes = invalid XML; declare the
       namespaces instead of deleting (nested editor elements stay valid) */
    const NSDECL={sodipodi:'http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd',
      inkscape:'http://www.inkscape.org/namespaces/inkscape',
      cc:'http://creativecommons.org/ns#',dc:'http://purl.org/dc/elements/1.1/',
      rdf:'http://www.w3.org/1999/02/22-rdf-syntax-ns#'};
    let decls='';
    Object.keys(NSDECL).forEach(p=>{
      if((s.includes('<'+p+':')||s.includes(' '+p+':'))&&!s.includes('xmlns:'+p+'='))
        decls+=' xmlns:'+p+'="'+NSDECL[p]+'"';});
    if(decls)s=s.replace(/<svg\b/,'<svg'+decls);
    const doc=new DOMParser().parseFromString(s,'image/svg+xml');
    let svg=doc.documentElement;
    if(!svg||svg.tagName.toLowerCase()!=='svg'||doc.querySelector('parsererror')){
      const hd=new DOMParser().parseFromString(s,'text/html');
      svg=hd.querySelector('svg');
      if(!svg)return txt;
      svg=document.importNode(svg,true);
    }else svg=document.importNode(svg,true);
    svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
    svg.setAttribute('xmlns:xlink','http://www.w3.org/1999/xlink');
    /* root size must equal viewBox size or fabric group bounds go wrong */
    const vb=(svg.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number);
    if(vb.length===4&&vb[2]>0&&vb[3]>0){
      svg.setAttribute('width',vb[2]);svg.setAttribute('height',vb[3]);
    }else{
      const w=parseFloat(svg.getAttribute('width')),h=parseFloat(svg.getAttribute('height'));
      if(w>0&&h>0){svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('width',w);svg.setAttribute('height',h)}
    }
    const host=document.createElement('div');
    host.style.cssText='position:fixed;left:-99999px;top:0;width:800px;height:800px;overflow:hidden;visibility:hidden;pointer-events:none';
    host.appendChild(svg);document.body.appendChild(host);
    try{
      const q=sel=>[...svg.querySelectorAll(sel)];
      q('script,foreignObject,metadata,animate,animateTransform,animateMotion,set').forEach(e=>e.remove());
      q('*').forEach(e=>{
        [...e.attributes].forEach(a=>{
          if(/^on/i.test(a.name))e.removeAttribute(a.name);
          else if((a.name==='href'||a.name==='xlink:href')&&/^\s*javascript:/i.test(a.value))e.removeAttribute(a.name);
        });
        const st=e.getAttribute('style')||'';
        if(/display\s*:\s*none/i.test(st)||e.getAttribute('display')==='none'){
          if(!e.closest('defs'))e.remove();return;
        }
        if(/visibility\s*:\s*hidden/i.test(st)&&!e.closest('defs'))e.remove();
      });
      /* resolve <use> into real cloned paths so they render + ungroup */
      for(let pass=0;pass<4;pass++){
        const uses=q('use');if(!uses.length)break;
        uses.forEach(u=>{
          const href=u.getAttribute('href')||u.getAttribute('xlink:href')||'';
          const target=href.startsWith('#')&&svg.querySelector('#'+CSS.escape(href.slice(1)));
          if(!target){u.remove();return}
          const clone=target.cloneNode(true);clone.removeAttribute('id');
          const x=parseFloat(u.getAttribute('x'))||0,y=parseFloat(u.getAttribute('y'))||0;
          const tr=[u.getAttribute('transform')||'',(x||y)?`translate(${x} ${y})`:''].join(' ').trim();
          if(clone.tagName.toLowerCase()==='symbol'){
            const g=document.createElementNS('http://www.w3.org/2000/svg','g');
            [...clone.childNodes].forEach(n=>g.appendChild(n));
            const svb=(clone.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number);
            const uw=parseFloat(u.getAttribute('width')),uh=parseFloat(u.getAttribute('height'));
            let t=tr;
            if(svb.length===4&&uw>0&&uh>0)t+=` scale(${uw/svb[2]} ${uh/svb[3]}) translate(${-svb[0]} ${-svb[1]})`;
            if(t)g.setAttribute('transform',t);
            u.replaceWith(g);
          }else{
            if(tr)clone.setAttribute('transform',((clone.getAttribute('transform')||'')+' '+tr).trim());
            ['fill','stroke','opacity','color'].forEach(a=>{
              if(u.getAttribute(a)&&!clone.getAttribute(a))clone.setAttribute(a,u.getAttribute(a));});
            u.replaceWith(clone);
          }
        });
      }
      /* fabric only reads xlink:href on <image>; mirror href both ways */
      q('image').forEach(im=>{
        const h=im.getAttribute('href'),x=im.getAttribute('xlink:href');
        if(h&&!x)im.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',h);
        else if(x&&!h)im.setAttribute('href',x);
      });
      /* bake <pattern> tiles that contain vector art into an image tile;
         fabric only understands pattern>image and crashes on 0-size canvas */
      const patternTiles={};
      for(const pat of q('pattern')){
        if(pat.querySelector('image')&&pat.children.length===1){
          const im0=pat.querySelector('image');
          patternTiles[pat.id]={data:im0.getAttribute('href')||im0.getAttribute('xlink:href'),
            w:parseFloat(pat.getAttribute('width'))||100,h:parseFloat(pat.getAttribute('height'))||100,
            units:pat.getAttribute('patternUnits')||'objectBoundingBox',
            x:parseFloat(pat.getAttribute('x'))||0,y:parseFloat(pat.getAttribute('y'))||0,
            transform:pat.getAttribute('patternTransform')||''};
          continue;
        }
        try{
          const pw=parseFloat(pat.getAttribute('width'))||100,ph=parseFloat(pat.getAttribute('height'))||100;
          const pvb=pat.getAttribute('viewBox')||`0 0 ${pw} ${ph}`;
          const tile=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${pvb}" width="${Math.round(pw*4)}" height="${Math.round(ph*4)}">${pat.innerHTML}</svg>`;
          const url=URL.createObjectURL(new Blob([tile],{type:'image/svg+xml'}));
          const img=new Image();
          await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url});
          const cv=document.createElement('canvas');
          cv.width=Math.max(1,Math.round(pw*4));cv.height=Math.max(1,Math.round(ph*4));
          cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
          URL.revokeObjectURL(url);
          pat.innerHTML='';
          const im=document.createElementNS('http://www.w3.org/2000/svg','image');
          im.setAttribute('href',cv.toDataURL('image/png'));im.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',im.getAttribute('href'));
          im.setAttribute('width',pw);im.setAttribute('height',ph);
          pat.appendChild(im);
          if(!pat.getAttribute('patternUnits'))pat.setAttribute('patternUnits','userSpaceOnUse');
          patternTiles[pat.id]={data:cv.toDataURL('image/png'),w:pw,h:ph,
            units:pat.getAttribute('patternUnits')||'objectBoundingBox',
            x:parseFloat(pat.getAttribute('x'))||0,y:parseFloat(pat.getAttribute('y'))||0,
            transform:pat.getAttribute('patternTransform')||''};
        }catch(e){/* leave pattern; fabric fallback below via fill check */}
      }
      /* gradients: convert userSpaceOnUse -> objectBoundingBox per element */
      const gradById={};
      q('linearGradient,radialGradient').forEach(g=>{if(g.id)gradById[g.id]=g});
      const resolveGrad=(g,seen)=>{
        seen=seen||new Set();if(!g||seen.has(g))return g;seen.add(g);
        const href=g.getAttribute('href')||g.getAttribute('xlink:href')||'';
        const base=href.startsWith('#')?resolveGrad(gradById[href.slice(1)],seen):null;
        if(!base)return g;
        const c=g.cloneNode(true);
        ['x1','y1','x2','y2','cx','cy','r','fx','fy','fr','gradientUnits','gradientTransform','spreadMethod']
          .forEach(a=>{if(!c.hasAttribute(a)&&base.hasAttribute(a))c.setAttribute(a,base.getAttribute(a))});
        if(!c.querySelector('stop'))base.querySelectorAll('stop').forEach(st=>c.appendChild(st.cloneNode(true)));
        return c;
      };
      let uid=0;
      const paintEls=q('path,rect,circle,ellipse,polygon,polyline,line,text,image,use,g').filter(e=>!e.closest('defs'));
      paintEls.forEach(el=>{
        ['fill','stroke'].forEach(attr=>{
          const style=el.getAttribute('style')||'';
          const styleRe=new RegExp(attr+'\\s*:\\s*url\\(\\s*[\'"]?#([^)\'"]+)[\'"]?\\s*\\)');
          const sm=style.match(styleRe);
          const av=el.getAttribute(attr);
          const am=av&&av.match(/url\(\s*['"]?#([^)'"]+)['"]?\s*\)/);
          const id=sm?sm[1]:(am?am[1]:null);
          if(!id)return;
          const raw=gradById[id];
          if(!raw){
            /* url() to a pattern fabric can use, or a missing def: missing
               def would render black, so drop to a neutral gold */
            if(!svg.querySelector('#'+CSS.escape(id))){
              if(sm)el.setAttribute('style',style.replace(styleRe,attr+':#c9a227'));
              else el.setAttribute(attr,'#c9a227');
            }
            return;
          }
          const grad=resolveGrad(raw);
          const units=grad.getAttribute('gradientUnits')||'objectBoundingBox';
          const gt=svgParseTransform(grad.getAttribute('gradientTransform')||'');
          const hasGT=!!grad.getAttribute('gradientTransform');
          /* fabric renders gradient STROKES ~10x too thick (gradient
             transform scales lineWidth) in both unit modes, so stroke
             gradients always become a solid colour sampled at centre */
          if(units!=='userSpaceOnUse'&&!hasGT&&attr!=='stroke')return; /* already relative */
          let bb=null;try{bb=el.getBBox()}catch(e){}
          if(!bb||!bb.width||!bb.height)return;
          const c=grad.cloneNode(true);
          const nid='svgfix-grad-'+(++uid);
          c.setAttribute('id',nid);
          c.removeAttribute('href');c.removeAttribute('xlink:href');
          c.removeAttribute('gradientTransform');
          c.setAttribute('gradientUnits','objectBoundingBox');
          const pt=(x,y)=>[gt[0]*x+gt[2]*y+gt[4],gt[1]*x+gt[3]*y+gt[5]];
          const num=(v,d)=>{const n=parseFloat(v);return isNaN(n)?d:(String(v).trim().endsWith('%')?n/100:n)};
          if(c.tagName.toLowerCase().includes('linear')){
            let x1=num(c.getAttribute('x1'),0),y1=num(c.getAttribute('y1'),0),
                x2=num(c.getAttribute('x2'),1),y2=num(c.getAttribute('y2'),0);
            if(units==='userSpaceOnUse'){
              [x1,y1]=pt(x1,y1);[x2,y2]=pt(x2,y2);
              x1=(x1-bb.x)/bb.width;x2=(x2-bb.x)/bb.width;
              y1=(y1-bb.y)/bb.height;y2=(y2-bb.y)/bb.height;
            }else{[x1,y1]=pt(x1,y1);[x2,y2]=pt(x2,y2)}
            c.setAttribute('x1',x1.toFixed(5));c.setAttribute('y1',y1.toFixed(5));
            c.setAttribute('x2',x2.toFixed(5));c.setAttribute('y2',y2.toFixed(5));
          }else{
            let cx=num(c.getAttribute('cx'),.5),cy=num(c.getAttribute('cy'),.5),
                r=num(c.getAttribute('r'),.5),
                fx=num(c.getAttribute('fx'),cx),fy=num(c.getAttribute('fy'),cy);
            if(units==='userSpaceOnUse'){
              [cx,cy]=pt(cx,cy);[fx,fy]=pt(fx,fy);
              const rs=Math.hypot(gt[0],gt[1])||1;
              r=r*rs/Math.sqrt((bb.width*bb.width+bb.height*bb.height)/2);
              cx=(cx-bb.x)/bb.width;fx=(fx-bb.x)/bb.width;
              cy=(cy-bb.y)/bb.height;fy=(fy-bb.y)/bb.height;
            }else{[cx,cy]=pt(cx,cy);[fx,fy]=pt(fx,fy)}
            c.setAttribute('cx',cx.toFixed(5));c.setAttribute('cy',cy.toFixed(5));
            c.setAttribute('r',Math.abs(r).toFixed(5));
            c.setAttribute('fx',fx.toFixed(5));c.setAttribute('fy',fy.toFixed(5));
            c.removeAttribute('fr');
          }
          c.querySelectorAll('stop').forEach(st=>{
            const sst=st.getAttribute('style')||'';
            const cm=sst.match(/stop-color\s*:\s*([^;]+)/i),om=sst.match(/stop-opacity\s*:\s*([^;]+)/i);
            if(cm&&!st.hasAttribute('stop-color'))st.setAttribute('stop-color',cm[1].trim());
            if(om&&!st.hasAttribute('stop-opacity'))st.setAttribute('stop-opacity',om[1].trim());
          });
          /* Extreme converted coords (thin path, huge userSpace gradient
             span) make fabric paint barcode bands. The gradient barely
             changes across such a path, so sample its colour at the
             path centre and use that solid colour instead. */
          const coords=['x1','y1','x2','y2','cx','cy','r','fx','fy']
            .map(a=>parseFloat(c.getAttribute(a))).filter(v=>!isNaN(v));
          if(attr==='stroke'||coords.some(v=>Math.abs(v)>4)){
            const stops=[...c.querySelectorAll('stop')].map(st=>{
              let off=parseFloat(st.getAttribute('offset'));if(isNaN(off))off=0;
              if(String(st.getAttribute('offset')||'').includes('%'))off/=100;
              return {off,col:st.getAttribute('stop-color')||'#000000'}})
              .sort((a,b)=>a.off-b.off);
            let t=0.5;
            if(c.tagName.toLowerCase().includes('linear')){
              const x1=+c.getAttribute('x1'),y1=+c.getAttribute('y1'),
                    x2=+c.getAttribute('x2'),y2=+c.getAttribute('y2');
              const dx=x2-x1,dy=y2-y1,den=dx*dx+dy*dy;
              if(den)t=((0.5-x1)*dx+(0.5-y1)*dy)/den;
            }else{
              const cx=+c.getAttribute('cx'),cy=+c.getAttribute('cy'),r=Math.abs(+c.getAttribute('r'))||1;
              t=Math.hypot(0.5-cx,0.5-cy)/r;
            }
            t=Math.max(0,Math.min(1,t));
            const parseCol=s=>{
              s=String(s).trim().toLowerCase();
              const named={black:[0,0,0],white:[255,255,255],red:[255,0,0],gold:[255,215,0],transparent:[0,0,0]};
              if(named[s])return named[s];
              let m=s.match(/^#([0-9a-f]{3})$/);if(m)return [...m[1]].map(ch=>parseInt(ch+ch,16));
              m=s.match(/^#([0-9a-f]{6})/);if(m)return [0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16));
              m=s.match(/rgba?\(([^)]+)\)/);if(m)return m[1].split(',').slice(0,3).map(v=>parseFloat(v));
              return [201,162,39];
            };
            let col=stops.length?parseCol(stops[stops.length-1].col):[201,162,39];
            for(let i=0;i<stops.length;i++){
              if(t<=stops[i].off||i===stops.length-1){
                if(i===0)col=parseCol(stops[0].col);
                else{
                  const a=stops[i-1],b=stops[i],f=b.off>a.off?(t-a.off)/(b.off-a.off):0;
                  const ca=parseCol(a.col),cb=parseCol(b.col);
                  col=ca.map((v,j)=>Math.round(v+(cb[j]-v)*Math.max(0,Math.min(1,f))));
                }
                break;
              }
            }
            const solid='#'+col.map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,'0')).join('');
            if(sm)el.setAttribute('style',style.replace(styleRe,attr+':'+solid));
            else el.setAttribute(attr,solid);
            return;
          }
          (svg.querySelector('defs')||svg).appendChild(c);
          if(sm)el.setAttribute('style',style.replace(styleRe,attr+':url(#'+nid+')'));
          else el.setAttribute(attr,'url(#'+nid+')');
        });
      });
      /* filters/masks: fabric ignores or breaks on them; dropping a blur
         shadow is far better than a broken black shape. Clip paths fabric
         does parse, so keep those that resolve. */
      q('*').forEach(e=>{
        if(e.hasAttribute('filter'))e.removeAttribute('filter');
        if(e.hasAttribute('mask'))e.removeAttribute('mask');
        const st=e.getAttribute('style');
        if(st&&/(filter|mask)\s*:/i.test(st))
          e.setAttribute('style',st.replace(/(filter|mask)\s*:[^;]+;?/gi,''));
        const cp=e.getAttribute('clip-path')||'';
        const cm=cp.match(/url\(\s*['"]?#([^)'"]+)['"]?\s*\)/);
        if(cm&&!svg.querySelector('#'+CSS.escape(cm[1])))e.removeAttribute('clip-path');
        ['fill','stroke','color'].forEach(a=>{
          if((e.getAttribute(a)||'').trim().toLowerCase()==='currentcolor')e.setAttribute(a,'#111111');
        });
        if(st&&/currentcolor/i.test(st))e.setAttribute('style',st.replace(/currentcolor/gi,'#111111'));
      });
      /* pattern fills: fabric leaves fill="url(#pattern)" unresolved and
         canvas paints it black. Replace with a pre-tiled image clipped to
         the shape (still a separate movable part after Ungroup). */
      if(Object.keys(patternTiles).length){
        let pUid=0;
        q('path,rect,circle,ellipse,polygon,polyline').filter(e=>!e.closest('defs')).forEach(el=>{
          const style=el.getAttribute('style')||'';
          const sm=style.match(/fill\s*:\s*url\(\s*['"]?#([^)'"]+)['"]?\s*\)/);
          const av=el.getAttribute('fill')||'';
          const am=av.match(/url\(\s*['"]?#([^)'"]+)['"]?\s*\)/);
          const tile=patternTiles[sm?sm[1]:(am?am[1]:'')];
          if(!tile||!tile.data)return;
          let bb=null;try{bb=el.getBBox()}catch(e){}
          if(!bb||!bb.width||!bb.height)return;
          const tw=tile.units==='userSpaceOnUse'?tile.w:tile.w*bb.width;
          const th=tile.units==='userSpaceOnUse'?tile.h:tile.h*bb.height;
          if(!(tw>0&&th>0))return;
          const tm=svgParseTransform(tile.transform);
          let ox=tile.units==='userSpaceOnUse'?tile.x+tm[4]:bb.x+tile.x*bb.width;
          let oy=tile.units==='userSpaceOnUse'?tile.y+tm[5]:bb.y+tile.y*bb.height;
          /* place the tiled image in ROOT user space: local bbox + copied
             transform breaks when ancestors/element carry transforms
             (rotated ellipse pattern rendered empty). Clip clone gets the
             full local->root matrix; image gets inverse-parent transform
             so it can stay a sibling (z-order preserved). */
          const vb=svg.viewBox&&svg.viewBox.baseVal;
          const rect=svg.getBoundingClientRect();
          const vs=(vb&&vb.width&&rect.width)?rect.width/vb.width:1;
          const toRoot=m=>m?[m.a/vs,m.b/vs,m.c/vs,m.d/vs,m.e/vs+(vb?vb.x:0),m.f/vs+(vb?vb.y:0)]:[1,0,0,1,0,0];
          const elM=toRoot(el.getCTM&&el.getCTM());
          const par=el.parentNode;
          const parM=(par&&par!==svg&&par.getCTM)?toRoot(par.getCTM()):[1,0,0,1,0,0];
          const det=parM[0]*parM[3]-parM[1]*parM[2]||1;
          const invPar=[parM[3]/det,-parM[1]/det,-parM[2]/det,parM[0]/det,
            (parM[2]*parM[5]-parM[3]*parM[4])/det,(parM[1]*parM[4]-parM[0]*parM[5])/det];
          const apply=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
          const corners=[[bb.x,bb.y],[bb.x+bb.width,bb.y],[bb.x,bb.y+bb.height],
            [bb.x+bb.width,bb.y+bb.height]].map(c=>apply(elM,c[0],c[1]));
          const rx=Math.min(...corners.map(c=>c[0])),ry=Math.min(...corners.map(c=>c[1]));
          const rw=Math.max(...corners.map(c=>c[0]))-rx,rh=Math.max(...corners.map(c=>c[1]))-ry;
          const tScale=Math.sqrt(Math.abs(elM[0]*elM[3]-elM[1]*elM[2]))||1;
          [ox,oy]=apply(parM,ox,oy);
          const NS='http://www.w3.org/2000/svg';
          /* fabric clipPath breaks under rotated transforms, so the
             pattern is masked into the shape silhouette on canvas below
             (destination-in) instead of using clip-path. */
          const tag=el.tagName.toLowerCase();
          const numA=n=>parseFloat(el.getAttribute(n))||0;
          let shapeD=el.getAttribute('d')||'';
          if(tag==='rect')shapeD=`M${numA('x')} ${numA('y')}h${numA('width')}v${numA('height')}h${-numA('width')}Z`;
          else if(tag==='circle'||tag==='ellipse'){
            const cx=numA('cx'),cy=numA('cy'),rrx=tag==='circle'?numA('r'):numA('rx'),rry=tag==='circle'?numA('r'):numA('ry');
            shapeD=`M${cx-rrx} ${cy}a${rrx} ${rry} 0 1 0 ${2*rrx} 0a${rrx} ${rry} 0 1 0 ${-2*rrx} 0Z`;
          }else if(tag==='polygon'||tag==='polyline'){
            const pts=(el.getAttribute('points')||'').trim().split(/[\s,]+/).map(Number);
            shapeD=pts.reduce((s,v,i)=>s+(i%2?(i===1?' ':' '):(i===0?'M':'L'))+v,'')+'Z';
          }
          const img=document.createElementNS(NS,'image');
          img.setAttribute('href',tile.data);img.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',tile.data);
          img.setAttribute('x',rx);img.setAttribute('y',ry);
          img.setAttribute('width',rw);img.setAttribute('height',rh);
          img.setAttribute('preserveAspectRatio','none');
          img.setAttribute('transform',`matrix(${invPar.join(' ')})`);
          if(el.getAttribute('opacity'))img.setAttribute('opacity',el.getAttribute('opacity'));
          img.dataset.tile=JSON.stringify({tw:tw*tScale,th:th*tScale,ox,oy,bx:rx,by:ry,
            d:shapeD,m:elM,rule:(el.getAttribute('fill-rule')||'').includes('evenodd')?'evenodd':'nonzero'});
          el.parentNode.insertBefore(img,el);
          /* keep outline: original shape with no fill */
          const cs=getComputedStyle(el);
          if(cs.stroke&&cs.stroke!=='none'&&parseFloat(cs.strokeWidth)>0){
            if(sm)el.setAttribute('style',style.replace(/fill\s*:\s*url\([^)]+\)/,'fill:none'));
            else el.setAttribute('fill','none');
          }else el.remove();
        });
        /* tile the pattern image over the bbox on a canvas (async load) */
        for(const img of q('image[data-tile]')){
          try{
            const t=JSON.parse(img.dataset.tile);delete img.dataset.tile;
            const bw=parseFloat(img.getAttribute('width')),bh=parseFloat(img.getAttribute('height'));
            const scale=Math.min(3,1600/Math.max(bw,bh));
            const cv=document.createElement('canvas');
            cv.width=Math.max(1,Math.round(bw*scale));cv.height=Math.max(1,Math.round(bh*scale));
            const cx2=cv.getContext('2d');
            const tileImg=new Image();
            await new Promise((res,rej)=>{tileImg.onload=res;tileImg.onerror=rej;tileImg.src=img.getAttribute('href')});
            const startX=((t.ox-t.bx)%t.tw+t.tw)%t.tw-t.tw;
            const startY=((t.oy-t.by)%t.th+t.th)%t.th-t.th;
            for(let y=startY;y<bh;y+=t.th)for(let x=startX;x<bw;x+=t.tw)
              cx2.drawImage(tileImg,x*scale,y*scale,t.tw*scale,t.th*scale);
            if(t.d){ /* mask tiles into the shape silhouette */
              cx2.globalCompositeOperation='destination-in';
              cx2.setTransform(scale,0,0,scale,-t.bx*scale,-t.by*scale);
              cx2.transform(t.m[0],t.m[1],t.m[2],t.m[3],t.m[4],t.m[5]);
              cx2.fillStyle='#000';
              cx2.fill(new Path2D(t.d),t.rule==='evenodd'?'evenodd':'nonzero');
              cx2.setTransform(1,0,0,1,0,0);
              cx2.globalCompositeOperation='source-over';
            }
            img.setAttribute('href',cv.toDataURL('image/png'));img.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',img.getAttribute('href'));
          }catch(e){delete img.dataset.tile}
        }
      }
      /* drop art lying wholly outside the viewBox: native SVG clips it,
         but fabric group bounds include it and shrink/shift the visible
         art on insert (hexagonal pattern oval sat off-centre) */
      try{
        const vb3=svg.viewBox&&svg.viewBox.baseVal;
        if(vb3&&vb3.width>0){
          const rect3=svg.getBoundingClientRect();
          const vs3=rect3.width?rect3.width/vb3.width:1;
          q('path,rect,circle,ellipse,polygon,polyline,line,image,text').forEach(e=>{
            if(e.closest('defs')||e.closest('clipPath'))return;
            let b=null,m=null;
            try{b=e.getBBox();m=e.getCTM()}catch(err){}
            if(!b||!m)return;
            const cs=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]]
              .map(c=>[ (m.a*c[0]+m.c*c[1]+m.e)/vs3+vb3.x, (m.b*c[0]+m.d*c[1]+m.f)/vs3+vb3.y ]);
            const x0=Math.min(...cs.map(c=>c[0])),x1=Math.max(...cs.map(c=>c[0]));
            const y0=Math.min(...cs.map(c=>c[1])),y1=Math.max(...cs.map(c=>c[1]));
            if(x1<vb3.x||x0>vb3.x+vb3.width||y1<vb3.y||y0>vb3.y+vb3.height)e.remove();
          });
        }
      }catch(e){}
      /* split compound paths so Ungroup separates real parts; subpaths
         contained inside another stay with it (holes/counters preserved) */
      let pathCount=q('path').length;
      q('path').forEach(p=>{
        if(p.closest('defs')||p.closest('clipPath')||pathCount>420)return;
        const subs=svgSplitSubpaths(p.getAttribute('d')||'');
        if(subs.length<2)return;
        const fill=(p.getAttribute('fill')||'').trim().toLowerCase();
        const style=p.getAttribute('style')||'';
        const noFill=fill==='none'||/fill\s*:\s*none/i.test(style);
        const boxes=subs.map(d=>{
          const t=p.cloneNode(false);t.setAttribute('d',d);
          p.parentNode.insertBefore(t,p);
          let b=null;try{b=t.getBBox()}catch(e){}
          t.remove();return b;
        });
        /* Filigree/meander line-work: subpath bboxes overlap partially
           (neither disjoint nor contained). Splitting those breaks the
           winding/hole logic and fills thin detail into solid blobs.
           Keep such a path whole — still movable/recolourable as one
           part; Ungroup honestly reports a single part. */
        if(!noFill){
          let messy=false;
          for(let i=0;i<boxes.length&&!messy;i++){
            const a=boxes[i];if(!a||!a.width||!a.height)continue;
            for(let j=i+1;j<boxes.length;j++){
              const b=boxes[j];if(!b||!b.width||!b.height)continue;
              const ox=Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x);
              const oy=Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y);
              if(ox<=0||oy<=0)continue;
              const aInB=a.x>=b.x-0.01&&a.y>=b.y-0.01&&a.x+a.width<=b.x+b.width+0.01&&a.y+a.height<=b.y+b.height+0.01;
              const bInA=b.x>=a.x-0.01&&b.y>=a.y-0.01&&b.x+b.width<=a.x+a.width+0.01&&b.y+b.height<=a.y+a.height+0.01;
              if(!aInB&&!bInA&&ox*oy>0.02*Math.min(a.width*a.height,b.width*b.height)){messy=true;break}
            }
          }
          if(messy)return;
        }
        /* containment depth: even depth = outer shape (own part),
           odd depth = hole, stays with its immediate outer shape.
           Nested frame rings (outer/hole/island/hole) keep working. */
        const containers=subs.map((d,idx)=>{
          const b=boxes[idx];const list=[];
          if(noFill||!b||!b.width||!b.height)return list;
          boxes.forEach((ob,j)=>{
            if(j===idx||!ob||!ob.width||!ob.height)return;
            const inside=b.x>=ob.x-0.01&&b.y>=ob.y-0.01&&
              b.x+b.width<=ob.x+ob.width+0.01&&b.y+b.height<=ob.y+ob.height+0.01;
            if(inside&&ob.width*ob.height>b.width*b.height)list.push(j);
          });
          return list.sort((a,c)=>boxes[a].width*boxes[a].height-boxes[c].width*boxes[c].height);
        });
        const merged=[];
        subs.forEach((d,idx)=>{
          const depth=containers[idx].length;
          const host=depth%2===1?containers[idx][0]:idx;
          let g=merged.find(m=>m.host===host);
          if(!g){g={host,ds:[]};merged.push(g)}
          g.ds.push(d);
        });
        if(merged.length<2)return;
        pathCount+=merged.length-1;
        let origBB=null;try{origBB=p.getBBox()}catch(e){}
        const clones=merged.map(g=>{
          const c=p.cloneNode(false);
          c.removeAttribute('id');
          c.setAttribute('d',g.ds.join(' '));
          p.parentNode.insertBefore(c,p);
          return c;
        });
        /* objectBoundingBox gradients are relative to the WHOLE path;
           after splitting, each part would repaint the full gradient
           (gold flourish -> barcode bands). Re-express the gradient
           coords in each part's own bbox so colours stay in place. */
        if(origBB&&origBB.width&&origBB.height)clones.forEach(c=>{
          let cb=null;try{cb=c.getBBox()}catch(e){}
          if(!cb||!cb.width||!cb.height)return;
          ['fill','stroke'].forEach(attr=>{
            const style=c.getAttribute('style')||'';
            const styleRe=new RegExp(attr+'\\s*:\\s*url\\(\\s*[\'"]?#([^)\'"]+)[\'"]?\\s*\\)');
            const sm=style.match(styleRe);
            const av=c.getAttribute(attr);
            const am=av&&av.match(/url\(\s*['"]?#([^)'"]+)['"]?\s*\)/);
            const id=sm?sm[1]:(am?am[1]:null);
            if(!id)return;
            const grad=svg.querySelector('#'+CSS.escape(id));
            if(!grad||!/gradient$/i.test(grad.tagName))return;
            if((grad.getAttribute('gradientUnits')||'objectBoundingBox')!=='objectBoundingBox')return;
            const g2=grad.cloneNode(true);
            const nid='svgfix-splitgrad-'+(++uid);
            g2.setAttribute('id',nid);
            const adjX=v=>(origBB.x+v*origBB.width-cb.x)/cb.width;
            const adjY=v=>(origBB.y+v*origBB.height-cb.y)/cb.height;
            const num2=(a,d)=>{const n=parseFloat(g2.getAttribute(a));return isNaN(n)?d:(String(g2.getAttribute(a)).trim().endsWith('%')?n/100:n)};
            if(g2.tagName.toLowerCase().includes('linear')){
              g2.setAttribute('x1',adjX(num2('x1',0)).toFixed(5));
              g2.setAttribute('y1',adjY(num2('y1',0)).toFixed(5));
              g2.setAttribute('x2',adjX(num2('x2',1)).toFixed(5));
              g2.setAttribute('y2',adjY(num2('y2',0)).toFixed(5));
            }else{
              g2.setAttribute('cx',adjX(num2('cx',.5)).toFixed(5));
              g2.setAttribute('cy',adjY(num2('cy',.5)).toFixed(5));
              g2.setAttribute('fx',adjX(num2('fx',num2('cx',.5))).toFixed(5));
              g2.setAttribute('fy',adjY(num2('fy',num2('cy',.5))).toFixed(5));
              const od=Math.sqrt((origBB.width**2+origBB.height**2)/2);
              const cd=Math.sqrt((cb.width**2+cb.height**2)/2)||1;
              g2.setAttribute('r',(Math.abs(num2('r',.5))*od/cd).toFixed(5));
            }
            (svg.querySelector('defs')||svg).appendChild(g2);
            if(sm)c.setAttribute('style',style.replace(styleRe,attr+':url(#'+nid+')'));
            else c.setAttribute(attr,'url(#'+nid+')');
          });
        });
        p.remove();
      });
      /* remove degenerate zero-area shapes (0-size cache crash / inset box) */
      q('path,polygon,polyline,rect,circle,ellipse,image').forEach(e=>{
        if(e.closest('defs')||e.closest('clipPath'))return;
        let b=null;try{b=e.getBBox()}catch(err){}
        if(b&&(b.width<0.5||b.height<0.5)){
          const cs=getComputedStyle(e);
          const sw=(cs.stroke&&cs.stroke!=='none')?parseFloat(cs.strokeWidth)||0:0;
          /* a dot drawn as a 0.01-long stroke with round caps has a
             near-zero bbox but renders strokeWidth wide — keep it.
             Only truly invisible shapes (no stroke, ~zero area, e.g.
             the Shahada degenerate polygon) are removed. */
          const ew=b.width+sw,eh=b.height+sw;
          if(ew<0.5&&eh<0.5)e.remove();
          else if(!sw&&(b.width<0.01||b.height<0.01))e.remove();
        }
      });
      /* clip art that spills outside the viewBox (native SVG clips it;
         fabric would show the spill and distort group bounds) */
      try{
        const vb2=(svg.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number);
        if(vb2.length===4&&vb2[2]>0&&vb2[3]>0){
          let cb=null;try{cb=svg.getBBox()}catch(e){}
          const tol=Math.max(vb2[2],vb2[3])*0.005;
          if(cb&&(cb.x<vb2[0]-tol||cb.y<vb2[1]-tol||
                  cb.x+cb.width>vb2[0]+vb2[2]+tol||cb.y+cb.height>vb2[1]+vb2[3]+tol)){
            const NS='http://www.w3.org/2000/svg';
            let defs=svg.querySelector('defs');
            if(!defs){defs=document.createElementNS(NS,'defs');svg.insertBefore(defs,svg.firstChild)}
            const clip=document.createElementNS(NS,'clipPath');
            clip.setAttribute('id','svgfix-vbclip');
            const rect=document.createElementNS(NS,'rect');
            rect.setAttribute('x',vb2[0]);rect.setAttribute('y',vb2[1]);
            rect.setAttribute('width',vb2[2]);rect.setAttribute('height',vb2[3]);
            clip.appendChild(rect);defs.appendChild(clip);
            const g=document.createElementNS(NS,'g');
            g.setAttribute('clip-path','url(#svgfix-vbclip)');
            [...svg.childNodes].forEach(n=>{if(n!==defs)g.appendChild(n)});
            svg.appendChild(g);
          }
        }
      }catch(e){}
      return new XMLSerializer().serializeToString(svg);
    }finally{host.remove()}
  }catch(e){
    return txt;
  }
}
function svgObjectFromText(txt,name){
  return prepareSvgText(txt).then(clean=>new Promise((resolve,reject)=>{
    fabric.loadSVGFromString(clean,(objs,opts)=>{
      try{
        objs=(objs||[]).filter(o=>o&&(o.width||o.height));
        if(!objs.length){reject(new Error('empty svg'));return}
        let g=fabric.util.groupSVGElements(objs,opts);
        if(!g||g.type!=='group')g=new fabric.Group(objs);
        g._name=name;g._svg=true;
        const walk=o=>{o.objectCaching=false;
          ['fill','stroke'].forEach(k=>{
            const v=o[k];
            if(v&&typeof v==='object'&&v.colorStops&&v.colorStops.length&&(o.width<2||o.height<2))
              o[k]=v.colorStops[Math.floor(v.colorStops.length/2)].color;
          });
          if(o.getObjects)o.getObjects().forEach(walk)};
        walk(g);
        tightenGroup(g,true); /* v26: selection box hugs the art, not the viewBox */
        resolve(g);
      }catch(e){reject(e)}
    });
  }));
}
/*SVG-FIX-END*/
/* ---------- v26: selection box hugs visible content ----------
   Mohsin's screenshot (25 Dec): design-2 background image sat small in the
   top-left of a huge selection box. Root causes, all fixed as a class:
   1) Image geometry (width/height = crop window) larger than the natural
      image (v23 template recompression shrank some JPEGs to 340px without
      scaling JSON geometry): canvas drawImage clips the source rect, so the
      picture renders at natural/object fraction in the top-left of its box.
      normalizeImageObject rescales crop window + scale so the picture fills
      its box at the same displayed size.
   2) Transparent padding baked into PNG/template images: alpha-trim via
      cropX/cropY/width/height, shifting the object so art stays in place.
   3) SVG groups: Fabric group width/height = viewBox, art often inset
      (262/644 album SVGs had >18% empty box). tightenGroup shrinks the
      group to the union of visible children (clipped to viewBox for SVG).
   4) Textboxes created 300-340 wide whatever the word: hugTextbox shrinks
      width to the longest line, keeping the alignment anchor. */
function imgNatural(o){
 try{const el=o.getElement&&o.getElement();if(!el)return null;
  const w=el.naturalWidth||el.width,h=el.naturalHeight||el.height;
  return (w&&h)?{w,h,el}:null}catch(e){return null}
}
const _alphaBBoxCache=new Map();
function alphaBBoxFrac(o,nat){
 const src=String(o.src||'');
 const key=src.length+'|'+src.slice(0,48)+'|'+src.slice(-24)+'|'+nat.w+'x'+nat.h;
 if(_alphaBBoxCache.has(key))return _alphaBBoxCache.get(key);
 let out=null;
 try{
  const sc=Math.min(1,320/Math.max(nat.w,nat.h));
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(nat.w*sc));c.height=Math.max(1,Math.round(nat.h*sc));
  const x=c.getContext('2d',{willReadFrequently:true});
  x.drawImage(nat.el,0,0,c.width,c.height);
  const d=x.getImageData(0,0,c.width,c.height).data;
  let x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){
   if(d[(j*c.width+i)*4+3]>8){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}}
  if(x1>=0)out={fx:x0/c.width,fy:y0/c.height,fw:(x1-x0+1)/c.width,fh:(y1-y0+1)/c.height};
 }catch(e){/* tainted canvas etc: leave geometry alone */}
 if(_alphaBBoxCache.size>400)_alphaBBoxCache.clear();
 _alphaBBoxCache.set(key,out);return out;
}
function normalizeImageObject(o,opts){
 if(!o||o.type!=='image')return o;
 const nat=imgNatural(o);if(!nat)return o;
 let w=o.width,h=o.height,cx=o.cropX||0,cy=o.cropY||0;
 if(!(w>0&&h>0))return o;
 /* crop window must not exceed the natural image (screenshot bug) */
 if(cx+w>nat.w+0.5){const k=nat.w/(cx+w);w*=k;cx*=k;o.scaleX=(o.scaleX||1)/k}
 if(cy+h>nat.h+0.5){const k=nat.h/(cy+h);h*=k;cy*=k;o.scaleY=(o.scaleY||1)/k}
 o.set({width:w,height:h,cropX:cx,cropY:cy});
 /* alpha-trim transparent padding inside the crop window */
 if(!opts||opts.trim!==false){
  const bb=alphaBBoxFrac(o,nat);
  if(bb){
   const ax0=bb.fx*nat.w,ay0=bb.fy*nat.h,ax1=(bb.fx+bb.fw)*nat.w,ay1=(bb.fy+bb.fh)*nat.h;
   const nx0=Math.max(cx,ax0),ny0=Math.max(cy,ay0),nx1=Math.min(cx+w,ax1),ny1=Math.min(cy+h,ay1);
   if(nx1>nx0&&ny1>ny0&&(nx1-nx0<w*0.985||ny1-ny0<h*0.985)){
    const dxNat=((nx0+nx1)/2-(cx+w/2))*(o.scaleX||1)*(o.flipX?-1:1);
    const dyNat=((ny0+ny1)/2-(cy+h/2))*(o.scaleY||1)*(o.flipY?-1:1);
    const ang=(o.angle||0)*Math.PI/180;
    o.left+=dxNat*Math.cos(ang)-dyNat*Math.sin(ang);
    o.top+=dxNat*Math.sin(ang)+dyNat*Math.cos(ang);
    o.set({cropX:nx0,cropY:ny0,width:nx1-nx0,height:ny1-ny0});
   }
  }
 }
 if(o.setCoords)o.setCoords();
 return o;
}
function hugTextbox(o){
 if(!o||o.type!=='textbox'||o._curve||o._name==='Cell')return o;
 if((o.textAlign||'left')==='justify')return o;
 try{
  if(o.initDimensions)o.initDimensions();
  const lines=o.textLines||[];if(!lines.length)return o;
  let w=0;for(let i=0;i<lines.length;i++)w=Math.max(w,o.getLineWidth(i));
  if(!(w>0))return o;
  w=Math.ceil(w+Math.max(4,w*0.03)+(o.strokeWidth||0));
  if(w>=o.width-1)return o;
  const align=o.textAlign||'left';
  const shift=(align==='center'?(o.width-w)/2:align==='right'?(o.width-w):0)*(o.scaleX||1);
  const ang=(o.angle||0)*Math.PI/180;
  o.set('width',w);
  o.left+=shift*Math.cos(ang);o.top+=shift*Math.sin(ang);
  if(o.initDimensions)o.initDimensions();
  o.dirty=true;if(o.setCoords)o.setCoords();
 }catch(e){}
 return o;
}
function objVisibleForBounds(o){
 if(!o||o.visible===false||o.opacity===0)return false;
 if(o.type==='group'||o.type==='image'||isText(o))return true;
 const none=v=>v==null||v===''||v==='none'||v==='transparent'||
  (typeof v==='string'&&/rgba\([^)]*,\s*0(?:\.0+)?\)$/.test(v));
 return !(none(o.fill)&&none(o.stroke));
}
function tightenGroup(g,clipToBox){
 if(!g||g.type!=='group'||!g.getObjects)return g;
 if(g._3d)return g; /* v27: 3D bounds are the visible extrusion, already exact */
 if(clipToBox){/* drop zero-size degenerate SVG parts (invisible, pollute Ungroup) */
  g.getObjects().slice().forEach(k=>{
   if(k.type!=='group'&&(k.width||0)<=0.01&&(k.height||0)<=0.01&&!k.stroke)g.remove(k)})}
 const kids=g.getObjects();
 kids.forEach(k=>{if(k.type==='group')tightenGroup(k,clipToBox||!!k._svg)});
 const vis=kids.filter(objVisibleForBounds);
 if(!vis.length)return g;
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 vis.forEach(k=>{const r=k.getBoundingRect(true,true); /* group-local, rel. centre */
  x0=Math.min(x0,r.left);y0=Math.min(y0,r.top);
  x1=Math.max(x1,r.left+r.width);y1=Math.max(y1,r.top+r.height)});
 if(clipToBox){x0=Math.max(x0,-g.width/2);y0=Math.max(y0,-g.height/2);
  x1=Math.min(x1,g.width/2);y1=Math.min(y1,g.height/2)}
 const uw=x1-x0,uh=y1-y0;
 if(!(uw>0&&uh>0))return g;
 if(Math.abs(uw-g.width)<0.6&&Math.abs(uh-g.height)<0.6&&
    Math.abs(x0+g.width/2)<0.6&&Math.abs(y0+g.height/2)<0.6)return g;
 const ucx=x0+uw/2,ucy=y0+uh/2;
 const center=g.getCenterPoint();
 const ang=(g.angle||0)*Math.PI/180;
 const dx=ucx*(g.scaleX||1)*(g.flipX?-1:1),dy=ucy*(g.scaleY||1)*(g.flipY?-1:1);
 const newCenter={x:center.x+dx*Math.cos(ang)-dy*Math.sin(ang),
                  y:center.y+dx*Math.sin(ang)+dy*Math.cos(ang)};
 kids.forEach(k=>{k.left-=ucx;k.top-=ucy;if(k.setCoords)k.setCoords()});
 g.set({width:uw,height:uh});
 g.setPositionByOrigin(newCenter,'center','center');
 g.dirty=true;if(g.setCoords)g.setCoords();
 return g;
}
function normalizeObjectTree(o){
 if(!o)return o;
 if(o._3d)return o; /* v27: 3D group bounds/face/side alignment are exact already */
 if(o.type==='group'&&o.getObjects){
  o.getObjects().forEach(normalizeObjectTree);
  tightenGroup(o,!!o._svg);
 }else if(o.type==='image'){
  normalizeImageObject(o,{trim:!(o._fxOf||o._3dSide||o._name==='Background Image')});
 }else if(o.type==='textbox'){
  hugTextbox(o);
 }
 return o;
}
async function addAsset(i){
 busy(true,'Adding…');
 try{
  if(/\.svg$/i.test(i.file)){
   const txt=await(await fetch(i.file)).text();
   const g=await svgObjectFromText(txt,i.name);
   const md=i.album==='special'?450:320,sc=Math.min(md/g.getScaledWidth(),md/g.getScaledHeight(),4);g.scale(sc);centerObj(g);
   busy(false);addObject(g,i.name+' added — Layers > UNGROUP separates parts');
  }else{
   fabric.Image.fromURL(i.file,img=>{
    normalizeImageObject(img);
    img._name=i.name;const md=i.album==='special'?450:(i.album==='borders'?460:340),sc=Math.min(md/img.width,md/img.height,3);img.scale(sc);centerObj(img);
    busy(false);addObject(img,i.name+' added')},{crossOrigin:'anonymous'});
  }
 }catch(e){busy(false);toast('Could not add this item')}
}
async function addAction(a){
 if(['stock','logos','png','shapes','borders','backgrounds','special'].includes(a)){busy(true,'Loading…');await ensureRegistries();await ensureAlbumAssets(a);busy(false)}
 const map={gallery:()=>{imgPurpose='add';$('#imgInput').click()},stock:()=>albumSheet('Stock Images',[...assetItems('stock'),...STOCK_DEFS.map(s=>({name:s[0],cat:s[1],kind:'stock'}))],i=>i.kind==='asset'?addAsset(i):addStock(i)),
 myfolder:myFolderSheet,addtext:()=>addTextSheet(null),tools:toolsSheet,borders:bordersSheet,table:tableSheet,draw:drawSheet,pen:penSheet,
 logos:()=>albumSheet('Logos',[...assetItems('logos'),...LOGO_DEFS.map(s=>({name:s[0],cat:s[1],kind:'logo'}))],i=>i.kind==='asset'?addAsset(i):addLogo(i)),
 special:()=>albumSheet('Special Text',[...assetItems('special'),...SPECIAL_TEXT.map(s=>({name:s[0],cat:s[1],kind:'special'}))],i=>i.kind==='asset'?addAsset(i):addSpecial(i)),
 shapes:shapesSheet,png:()=>albumSheet('Png Images',[...assetItems('png'),...PNG_DEFS.map(s=>({name:s[0],cat:s[1],kind:'png',c1:s[2],c2:s[3]}))],i=>i.kind==='asset'?addAsset(i):addPng(i)),
 backgrounds:backgroundsSheet,templates:templatesSheet,fonts:()=>fontSheet(sel()&&isText(sel())?sel():null)};
 if(map[a])map[a]();
}
function albumSheet(title,items,onPick,previewFn){
 const cats=['All',...new Set(items.map(i=>i.cat))];let cat='All',q='';
 openSheet(title,`<div class="album-search"><input id="albQ" type="search" placeholder="Search albums…"></div>
  <div class="chips" id="albCats"></div>
  <div class="album-grid" id="albGrid"></div>`,el=>{
  const grid=el.querySelector('#albGrid'),chipsEl=el.querySelector('#albCats');
  const renderGrid=()=>{
   const list=items.filter(i=>(cat==='All'||i.cat===cat)&&(!q||i.name.toLowerCase().includes(q)||i.cat.toLowerCase().includes(q)));
   grid.innerHTML=list.map(i=>`<button class="album-item" data-i="${items.indexOf(i)}"><span class="prev">${previewFn?previewFn(i):albumPreview(i)}</span><small>${esc(i.name)}</small></button>`).join('')||'<p class="sub">Nothing found.</p>';
   grid.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>onPick(items[+b.dataset.i]));
  };
  const renderCats=()=>{chipsEl.innerHTML=cats.map(c=>`<button class="chip ${c===cat?'on':''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
   chipsEl.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{cat=b.dataset.cat;renderCats();renderGrid()})};
  let _aqT;el.querySelector('#albQ').oninput=e=>{q=e.target.value.trim().toLowerCase();clearTimeout(_aqT);_aqT=setTimeout(renderGrid,110)};
  renderCats();renderGrid();
 },addNewSheet);
}
function albumPreview(i){
 if(i.kind==='asset'){const src=esc(i.thumb||i.file);
  if(i.album==='special'||i.dark)return`<span style="display:grid;place-items:center;width:94%;height:58px;border-radius:10px;background:${i.dark?'#053b2e':'#f7f3e8'}"><img src="${src}" alt="" loading="lazy" decoding="async" style="max-width:92%;max-height:50px;object-fit:contain"></span>`;
  if(i.album==='backgrounds'||i.album==='stock')return`<img src="${src}" alt="" loading="lazy" decoding="async" style="width:94%;height:58px;object-fit:cover;border-radius:10px">`;
  return`<img src="${src}" alt="" loading="lazy" decoding="async" style="max-width:88%;max-height:58px;object-fit:contain">`}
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
 const shapeName={'Crescent Logo':'Crescent','Star Logo':'8-Point Star','Arch Logo':'Arch','Book Logo':'Book','Shield Logo':'Shield','Circle Logo':'Circle','Dome Logo':'Dome','Leaf Logo':'Leaf','Drop Logo':'Drop','Flower Logo':'Flower'}[i.name]||'8-Point Star';
 const sh=await svgObj(SHAPES.find(s=>s[0]===shapeName)[2],'#065f46',i.name,150);sh.set({left:W/2-sh.getScaledWidth()/2,top:H/2-130});
 const t=new fabric.Textbox('Salfi Graphics',{left:W/2-150,top:H/2+40,width:300,fontSize:34,fill:'#053b2e',fontFamily:'Roboto',fontWeight:'bold',textAlign:'center'});t._name='لوگو متن';hugTextbox(t);t.left=W/2-t.getScaledWidth()/2;
 const g=new fabric.Group([sh,t]);g._name=i.name;addObject(centerObj(g),'Logo added — you can edit the text');
}
async function addSpecial(i){
 await ensureFont('Noto Nastaliq Urdu');
 const t=new fabric.Textbox(i.name,{left:W/2-170,top:H/2-60,width:340,fontSize:64,fill:'#065f46',fontFamily:'Noto Nastaliq Urdu',fontWeight:'bold',textAlign:'center',direction:'rtl',lineHeight:1.8,
  shadow:new fabric.Shadow({color:'rgba(201,162,39,.55)',blur:6,offsetX:3,offsetY:3})});t._name=i.name;hugTextbox(t);t.left=W/2-t.getScaledWidth()/2;
 addObject(t,'Special text added — change colour and font');
}
function addPng(i){
 const rect=new fabric.Rect({left:W/2-170,top:H/2-55,width:340,height:110,rx:26,ry:26,
  fill:new fabric.Gradient({type:'linear',coords:{x1:0,y1:0,x2:340,y2:110},colorStops:[{offset:0,color:i.c1},{offset:1,color:i.c2}]}),
  shadow:new fabric.Shadow({color:'rgba(0,0,0,.28)',blur:16,offsetY:6})});rect._name=i.name;
 addObject(rect,i.name+' added');
}
function shapesSheet(){
 albumSheet('Shapes',[...assetItems('shapes'),...SHAPES.map(s=>({name:s[0],cat:s[1],path:s[2],kind:'shape'}))],async i=>{
  if(i.kind==='asset')return addAsset(i);
  addObject(await svgObj(i.path,'#0a7a5c',i.name,200),i.name+' added');
 },i=>i.kind==='asset'?albumPreview(i):`<svg viewBox="0 0 200 200" style="width:56px;height:56px"><path d="${i.path}" fill="#0a7a5c"/></svg>`);
}
function bordersSheet(){
 albumSheet('Borders',[...assetItems('borders'),...BORDER_DEFS.map(s=>({name:s[0],cat:s[1],kind:s[2]}))],
  i=>i.kind==='asset'?addAsset(i):addBorder(i),
  i=>i.kind==='asset'?albumPreview(i):`<span style="display:block;width:78%;height:50px;border:3px ${i.kind==='dots'?'dotted':i.kind==='double'?'double':'solid'} #c9a227;border-radius:${i.kind==='round'?'16px':'5px'}"></span>`);
}
function addBorder(i){
 const m=26,objs=[];
 const base={fill:'transparent',stroke:'#c9a227',strokeWidth:4};
 if(i.kind==='double'){objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,...base}));objs.push(new fabric.Rect({left:m+12,top:m+12,width:W-2*m-24,height:H-2*m-24,...base,strokeWidth:2}))}
 else if(i.kind==='round')objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,rx:36,ry:36,...base}));
 else if(i.kind==='arch')objs.push(new fabric.Path(`M ${m} ${H-m} L ${m} ${H*.32} Q ${m} ${m} ${W/2} ${m*.6} Q ${W-m} ${m} ${W-m} ${H*.32} L ${W-m} ${H-m} Z`,base));
 else if(i.kind==='corners'||i.kind==='floral'||i.kind==='leaves'||i.kind==='geo'||i.kind==='stars'){
  objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,...base,strokeWidth:2}));
  [[m,m,0],[W-m,m,90],[W-m,H-m,180],[m,H-m,270]].forEach(([x,y,ang])=>{
   const p=i.kind==='stars'?polyPath(8,40,.62):i.kind==='floral'?polyPath(6,40,.55):i.kind==='leaves'?'M0-42C26-10 26 22 0 42-26 22-26-10 0-42Z':i.kind==='geo'?polyPath(4,42):'M-42 42V-20Q-42-42-20-42h62';
   const o=new fabric.Path(p,{fill:i.kind==='corners'?'transparent':'#c9a227',stroke:'#c9a227',strokeWidth:4});
   o.scale(.62);o.set({left:x-o.getScaledWidth()/2,top:y-o.getScaledHeight()/2,angle:i.kind==='corners'?ang:0});
   o.setCoords();objs.push(o);});
 }else if(i.kind==='dots')objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,...base,strokeDashArray:[2,10],strokeLineCap:'round',strokeWidth:6}));
 else if(i.kind==='wave')objs.push(new fabric.Path(`M ${m} ${m+16} Q ${W/4} ${m-12} ${W/2} ${m+16} T ${W-m} ${m+16} L ${W-m} ${H-m-16} Q ${3*W/4} ${H-m+12} ${W/2} ${H-m-16} T ${m} ${H-m-16} Z`,base));
 else if(i.kind==='gold')objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,...base,strokeWidth:9}));
 else objs.push(new fabric.Rect({left:m,top:m,width:W-2*m,height:H-2*m,...base}));
 objs.forEach(o=>o._name=i.name);
 const g=new fabric.Group(objs);g._name='Border: '+i.name;addObject(g,'Border added — Layers > UNGROUP separates its parts');
}
function applyBgImage(i){
 busy(true,'Applying background…');
 fabric.Image.fromURL(i.file,img=>{
  normalizeImageObject(img,{trim:false});
  removeBgImage();
  const sc=Math.max(W/img.width,H/img.height);
  img.set({left:(W-img.width*sc)/2,top:(H-img.height*sc)/2,scaleX:sc,scaleY:sc,selectable:false,evented:false});
  img._name='Background Image';
  canvas.backgroundColor='#ffffff';
  const bg=bgRectObj();if(bg){bg.visible=true;bg.set('fill','#ffffff')}
  canvas.add(img);canvas.sendToBack(img);if(bg)canvas.sendToBack(bg);
  busy(false);closeSheet();afterChange();toast('Background applied');
 },{crossOrigin:'anonymous'});
}
function backgroundsSheet(){
 albumSheet('Backgrounds',[...assetItems('backgrounds'),...BG_DEFS.map(s=>({name:s[0],cat:s[1],c1:s[2],c2:s[3],kind:'bg'}))],i=>{
  if(i.kind==='asset')return applyBgImage(i);
  removeBgImage();
  const grad=new fabric.Gradient({type:'linear',gradientUnits:'pixels',coords:{x1:0,y1:0,x2:W,y2:H},colorStops:[{offset:0,color:i.c1},{offset:1,color:i.c2}]});
  canvas.backgroundColor=grad;
  const bg=canvas.getObjects().find(o=>o._name==='Background'&&o.selectable===false);
  if(bg){bg.visible=true;bg.set('fill',grad)}
  if(i.cat==='islamic arch'){const a=new fabric.Path(`M ${W*.14} ${H} L ${W*.14} ${H*.3} Q ${W*.14} ${H*.06} ${W/2} ${H*.03} Q ${W*.86} ${H*.06} ${W*.86} ${H*.3} L ${W*.86} ${H} Z`,{fill:'transparent',stroke:'rgba(232,199,102,.8)',strokeWidth:4});a._name='Arch Background';canvas.add(a);canvas.sendToBack(a);if(bg)canvas.sendToBack(bg)}
  closeSheet();afterChange();toast('Background applied');
 },i=>i.kind==='asset'?albumPreview(i):`<span style="display:block;width:88%;height:56px;border-radius:13px;background:linear-gradient(135deg,${i.c1},${i.c2})"></span>`);
}
function templatesSheet(){
 openSheet('Templates',`<div class="album-grid">${TEMPLATES.map(t=>`<button class="album-item" data-tpl="${t.id}"><span class="prev">${t.thumb?`<img src="${t.thumb}" loading="lazy" decoding="async" style="max-height:58px;border-radius:8px">`:ic('online')}</span><small>${esc(t.name)}</small></button>`).join('')}</div>`,el=>{
  el.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=()=>{const t=TEMPLATES.find(x=>x.id===b.dataset.tpl);
   const hasWork=canvas&&canvas.getObjects().filter(o=>o.selectable!==false).length>0;
   if(hasWork)confirmModal('Open template?','Your current design will be replaced. Save it first if needed.',()=>{closeSheet();openTemplate(t)});
   else{closeSheet();openTemplate(t)}});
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
   if(target){target.set('text',v);target._name=v.split('\n')[0].slice(0,26);hugTextbox(target);closeSheet();afterChange();
    if(curved&&!target._curve)curveSheet(target);else toast('Text updated');return}
   await ensureFont(lang==='ur'?'Noto Nastaliq Urdu':'Roboto');
   const t=new fabric.Textbox(v,{left:W/2-170,top:H/2-50,width:340,fontSize:lang==='ur'?42:36,fill:'#053b2e',
    fontFamily:lang==='ur'?'Noto Nastaliq Urdu':'Roboto',textAlign:'center',direction:lang==='ur'?'rtl':'ltr',lineHeight:1.75});
   t._name=v.split('\n')[0].slice(0,26);hugTextbox(t);t.left=W/2-t.getScaledWidth()/2;addObject(t,'متن added');
   if(curved)curveSheet(t);
  };
 },addNewSheet);};
 render();
}
function updateAllTextsSheet(){
 const texts=canvas.getObjects().filter(isText);
 if(!texts.length){toast('No text on this page');return}
 openSheet('Update All Texts',texts.map((t,i)=>`<div class="field"><label>${i+1}. ${esc(nameOf(t))}</label><input type="text" data-ut="${i}" value="${esc(t.text)}"></div>`).join('')+
 `<div class="row"><button class="pill" id="utTranslate">Translate All (Roman → Urdu)</button></div>
 <button class="big-btn" id="utApply" style="width:100%">Update All</button>`,el=>{
  el.querySelector('#utTranslate').onclick=()=>el.querySelectorAll('[data-ut]').forEach(inp=>inp.value=translateRoman(inp.value));
  el.querySelector('#utApply').onclick=()=>{el.querySelectorAll('[data-ut]').forEach(inp=>{const t=texts[+inp.dataset.ut];t.set('text',inp.value);t._name=inp.value.slice(0,26);hugTextbox(t)});closeSheet();afterChange();toast('All texts updated')};
 });
}
/* ---------- fonts sheet ---------- */
function obtainedFonts(){
 return [...BUILTIN.map(n=>({name:n,lang:/Roboto/.test(n)?'en':'ur',file:'builtin'})),
  ...FONT_REGISTRY.filter(f=>f.file&&!BUILTIN.includes(f.name)),
  ...Object.keys(installedFonts).filter(n=>!fontEntry(n)||!fontEntry(n).file).map(n=>({name:n,lang:'ur',file:'installed'})),
  ...Object.keys(googleFonts).filter(n=>!BUILTIN.includes(n)&&!(fontEntry(n)&&fontEntry(n).file)&&!installedFonts[n])
    .map(n=>({name:n,lang:(googleCatalogEntry(n)&&googleCatalogEntry(n).a)?'ur':'en',file:'google'}))];
}
function googleResultsHTML(preview){
  const q=fontQuery;
  const saved=Object.keys(googleFonts).filter(n=>!q||n.toLowerCase().includes(q));
  let list=GOOGLE_CATALOG.filter(f=>!q||f.n.toLowerCase().includes(q));
  if(!q)list=[...list.filter(f=>f.a),...list.filter(f=>!f.a)];
  const total=list.length;list=list.slice(0,60);
  const row=f=>{
    const loaded=loadedFonts.has(f.n)||!!googleFonts[f.n];
    const sample=f.a?(preview||'محفلِ ذکر و نعت'):(preview&&!/[؀-ۿ]/.test(preview)?preview:'Salfi Design');
    return`<button class="font-row" data-gfont="${esc(f.n)}"><span class="font-prev">
     <span class="sample" style="font-family:'${esc(loaded?f.n:(f.a?'Noto Nastaliq Urdu':'Roboto'))}'">${esc(sample)}</span>
     <small>${esc(f.n)} • ${esc(f.c)}${f.a?' • Arabic/Urdu':''}</small></span>
     <span class="font-badge ${loaded?'ok':'up'}">${loaded?'Saved':'Download ↓'}</span></button>`};
  return (saved.length?`<div class="sec-title">Your Saved Google Fonts (${saved.length})</div>`+
    saved.map(n=>row(googleCatalogEntry(n)||{n,c:'Google Fonts',a:/[؀-ۿ]/.test(n)?1:0})).join(''):'')+
   `<div class="sec-title">${q?'Online Results':'Popular Online'} (${total})</div>`+
   (list.map(row).join('')||'<p class="sub">No Google font found online for this search. Try another name.</p>');
}
function bindGoogleSearch(el,preview,target,rerender){
  const inp=el.querySelector('.gf-online-q');if(!inp)return;
  let _gqT;inp.oninput=e=>{fontQuery=e.target.value.trim().toLowerCase();
    const top=el.querySelector('#fontQ')||document.querySelector('#homeFontSearch');
    if(top&&document.activeElement!==top)top.value=e.target.value;
    clearTimeout(_gqT);_gqT=setTimeout(()=>{const r=el.querySelector('.gf-results');if(r){r.innerHTML=googleResultsHTML(preview);bindFontRows(el,target,rerender)}},110)};
}
function fontListHTML(preview){
 if(fontFilter==='google'){
  return `<div class="gf-box"><b>Google Fonts — Online</b>
   <p class="sub" style="margin:3px 0 0">Search ${GOOGLE_CATALOG.length} Google Fonts online. Tap a font — it downloads (internet needed first time) and applies to your design. Saved fonts then work offline.</p>
   <div class="gf-search"><input class="gf-online-q" type="search" placeholder="Search Google Fonts online… e.g. Amiri, Cairo, Poppins" value="${esc(fontQuery)}" autocomplete="off"></div></div>
   <div class="gf-results">${googleResultsHTML(preview)}</div>`;
 }
 const recFonts=JSON.parse(localStorage.getItem('salfi-recent-fonts')||'[]');
 const all=obtainedFonts().sort((a,b)=>(recFonts.indexOf(a.name)+99*(recFonts.indexOf(a.name)<0))-(recFonts.indexOf(b.name)+99*(recFonts.indexOf(b.name)<0)));
 const list=all.filter(f=>{
   if(fontFilter==='ur'&&f.lang!=='ur')return false;
   if(fontFilter==='ar'&&f.lang!=='ar')return false;
   if(fontFilter==='en'&&f.lang!=='en')return false;
   if(fontFilter==='installed'&&!installedFonts[f.name]&&!googleFonts[f.name])return false;
   return !fontQuery||f.name.toLowerCase().includes(fontQuery);});
 return list.map(f=>{
  const sample=(f.lang==='ur'||f.lang==='ar')?(preview||(f.lang==='ar'?'بسم الله الرحمن الرحيم':'محفلِ ذکر و نعت')):(preview&&!/[؀-ۿ]/.test(preview)?preview:'Salfi Design');
  return`<button class="font-row" data-font="${esc(f.name)}"><span class="font-prev">
   <span class="sample" style="font-family:'${esc(f.name)}'">${esc(sample)}</span>
   <small>${esc(f.name)}</small></span>
   <span class="font-badge ok">${installedFonts[f.name]?'Installed':googleFonts[f.name]?'Google':'Available'}</span></button>`}).join('')
  ||'<p class="sub">No font found. Try Google Fonts tab.</p>';
}
function bindFontRows(el,target,rerender){
 /* v14 lazy font previews: load a font file only when its row nears the screen */
 try{const rows=el.querySelectorAll('[data-font]');if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting){io.unobserve(en.target);ensureFont(en.target.dataset.font)}})},{rootMargin:'240px'});rows.forEach(r=>io.observe(r))}else rows.forEach(r=>ensureFont(r.dataset.font))}catch(e){}
 el.querySelectorAll('[data-font]').forEach(b=>b.onclick=async()=>{
  const name=b.dataset.font;await ensureFont(name);
  if(target&&isText(target)){target.set('fontFamily',name);hugTextbox(target);
   const rec=JSON.parse(localStorage.getItem('salfi-recent-fonts')||'[]');
   localStorage.setItem('salfi-recent-fonts',JSON.stringify([name,...rec.filter(x=>x!==name)].slice(0,5)));
   closeSheet();afterChange();toast(name+' applied')}
  else toast(name+' ready — select text to apply');
 });
 el.querySelectorAll('[data-gfont]').forEach(b=>b.onclick=async()=>{
  const name=b.dataset.gfont;busy(true,'Downloading '+name+' from Google Fonts…');
  const ok=await loadGoogleFont(name);busy(false);
  if(!ok){toast('Could not download — check internet');return}
  if(target&&isText(target)){target.set('fontFamily',name);hugTextbox(target);closeSheet();afterChange();toast(name+' applied')}
  else{toast(name+' saved — select text to apply');if(rerender)rerender()}
 });
}
async function fontSheet(target){
 if(!FONT_REGISTRY.length){busy(true,'Loading fonts…');await ensureRegistries();busy(false)}
 const preview=target?target.text.split('\n')[0].slice(0,26):'';
 const chips=[['all','All'],['ur','اردو'],['ar','عربي'],['en','English'],['google','Google Fonts'],['installed','Installed']];
 openSheet('Fonts',`<div class="album-search"><input id="fontQ" type="search" placeholder="Search fonts…" value="${esc(fontQuery)}">
  <button class="pill gold" id="fontUploadBtn">Upload Font</button></div>
  <div class="chips">${chips.map(([v,l])=>`<button class="chip ${fontFilter===v?'on':''}" data-ff="${v}">${l}</button>`).join('')}</div>
  <p class="sub">Only real fonts are listed. Search Google Fonts online for more, or upload your own font file.</p>
  <div id="fontRows">${fontListHTML(preview)}</div>`,el=>{
  const bind=()=>{bindFontRows(el,target,()=>fontSheet(target));bindGoogleSearch(el,preview,target,()=>fontSheet(target))};
  bind();
  let _fqT;el.querySelector('#fontQ').oninput=e=>{fontQuery=e.target.value.trim().toLowerCase();clearTimeout(_fqT);_fqT=setTimeout(()=>{const r=$('#fontRows');if(r){r.innerHTML=fontListHTML(preview);bind()}},110)};
  el.querySelectorAll('[data-ff]').forEach(b=>b.onclick=()=>{fontFilter=b.dataset.ff;fontSheet(target)});
  el.querySelector('#fontUploadBtn').onclick=()=>{pendingFontName=null;$('#fontInput').click()};
 },addNewSheet);
}
/* ---------- color / gradient / pattern ---------- */
function swatchesHTML(cur){
 return`<div class="swatches">${COLORS.map(c=>`<button class="sw ${c===cur?'on':''}" data-color="${c}" style="background:${c}" title="${c}"></button>`).join('')}
 <input type="color" id="colorPick" value="${/^#[0-9a-f]{6}$/i.test(cur||'')?cur:'#064e3b'}" title="Custom colour"></div>
 <div class="fx-colrow"><label>Hex</label><input type="text" id="hexPick" value="${/^#[0-9a-f]{6}$/i.test(cur||'')?cur:'#064e3b'}" maxlength="7" style="flex:1;padding:9px;border-radius:11px;border:1px solid var(--line)"></div>
 ${recentColors.length?`<div class="sec-title">Recent Colors</div><div class="swatches">${recentColors.map(c=>`<button class="sw" data-color="${c}" style="background:${c}"></button>`).join('')}</div>`:''}`;
}
function rememberColor(c){recentColors=[c,...recentColors.filter(x=>x!==c)].slice(0,12);localStorage.setItem('salfi-recent-colors',JSON.stringify(recentColors))}
function setFillDeep(o,fill){
 if(!o)return 0;
 if(o.type==='group'&&o.getObjects)return o.getObjects().reduce((n,k)=>n+setFillDeep(k,fill),0);
 if(o.type==='image')return 0;
 o.set('fill',fill);o.dirty=true;return 1;
}
function setStrokeDeep(o,stroke,width){
 if(!o)return 0;
 if(o.type==='group'&&o.getObjects)return o.getObjects().reduce((n,k)=>n+setStrokeDeep(k,stroke,width),0);
 o.set('stroke',stroke);if(width!=null)o.set('strokeWidth',width);o.dirty=true;return 1;
}
function colorSheet(title,cur,onPick){
 openSheet(title,`<div class="seg"><button class="on">Solid</button><button id="csGrad">Gradient</button></div>
  <div class="sec-title">Solid Colors</div>${swatchesHTML(cur)}
  <button class="menu-item" id="csEye">${ic('color')}Eyedropper — pick colour from design</button>`,el=>{
  const pick=c=>{rememberColor(c);onPick(c)};
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>pick(b.dataset.color));
  el.querySelector('#colorPick').oninput=e=>pick(e.target.value);
  const hx=el.querySelector('#hexPick');if(hx)hx.onchange=()=>{let v=hx.value.trim();if(!v.startsWith('#'))v='#'+v;
   if(/^#[0-9a-f]{6}$/i.test(v))pick(v);else toast('Write hex like #065f46')};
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
  const grad=new fabric.Gradient({type:'linear',gradientUnits:'pixels',
   coords:{x1:w/2-Math.cos(r)*w/2,y1:h/2-Math.sin(r)*h/2,x2:w/2+Math.cos(r)*w/2,y2:h/2+Math.sin(r)*h/2},
   colorStops:[{offset:0,color:c1},{offset:1,color:c2}]});
  if(setFillDeep(o,grad))afterChange();
  else toast('Gradient works on shapes and text — for a photo use Tools > Image Filters')};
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
 else if(kind==='cross'){x.lineWidth=3;for(let i=0;i<=48;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,48);x.moveTo(0,i);x.lineTo(48,i);x.stroke()}}
 else if(kind==='diamonds'){x.beginPath();x.moveTo(24,4);x.lineTo(44,24);x.lineTo(24,44);x.lineTo(4,24);x.closePath();x.fill()}
 return c.toDataURL();
}
function patternSheet(o){
 if(!o){toast('Select an object first');return}
 const kinds=[['dots','Dots'],['stripes','Stripes'],['grid','Grid'],['stars','Stars'],['diamonds','Diamonds']];
 openSheet('Pattern',`<div class="preset-row">${kinds.map(([k,l])=>`<button class="preset" data-p="${k}"><span class="pbox" style="background-image:url(${patternData(k,'#0a7a5c','#e7f4ee')});background-size:32px"></span>${l}</button>`).join('')}</div>
  <div class="sec-title">Pattern colour</div>${swatchesHTML('#0a7a5c')}`,el=>{
  let color='#0a7a5c',kind='dots';
  const apply=()=>{const img=new Image();img.onload=()=>{if(setFillDeep(o,new fabric.Pattern({source:img,repeat:'repeat'})))afterChange();else toast('Pattern works on shapes and text — for a photo use Tools > Image Filters')};img.src=patternData(kind,color,'#ffffff')};
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{kind=b.dataset.p;apply()});
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{color=b.dataset.color;apply()});
  el.querySelector('#colorPick').oninput=e=>{color=e.target.value;apply()};
 });
}
/* ---------- text tools ---------- */
function sliderRow(id,label,min,max,val,unit){return`<div class="slider-row"><label>${label}</label><input type="range" id="${id}" min="${min}" max="${max}" value="${val}"><output id="${id}Out">${val}${unit||''}</output></div>`}
function bindSlider(el,id,fn,unit){const s=el.querySelector('#'+id);if(!s)return;s.oninput=()=>{const o=el.querySelector('#'+id+'Out');if(o)o.textContent=s.value+(unit||'');fn(+s.value)}}
function fontSizeSheet(o){
 openSheet('Font Size',`<div class="ratio-row">${[12,16,20,24,32,48,64,96].map(s=>`<button class="chip" data-fs="${s}">${s}</button>`).join('')}</div>
 ${sliderRow('fsRange','Size',8,220,Math.round(o.fontSize||36))}`,el=>{
  el.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{o.set('fontSize',+b.dataset.fs);hugTextbox(o);afterChange();fontSizeSheet(o)});
  bindSlider(el,'fsRange',v=>{o.set('fontSize',v);hugTextbox(o);afterChange()});
 });
}
function strokeSheet(o){
 openSheet(isText(o)?'Stroke':'Border',`<div class="sec-title">Colour</div>${swatchesHTML(o.stroke||'#c9a227')}
 ${sliderRow('stW','Thickness',0,24,o.strokeWidth||0)}`,el=>{
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{setStrokeDeep(o,b.dataset.color,o.strokeWidth?null:2);afterChange()});
  el.querySelector('#colorPick').oninput=e=>{setStrokeDeep(o,e.target.value,o.strokeWidth?null:2);afterChange()};
  bindSlider(el,'stW',v=>{setStrokeDeep(o,o.stroke||'#c9a227',v);afterChange()});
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
 openSheet('Spacing',sliderRow('csRange','Letter spacing',-100,800,o.charSpacing||0)+sliderRow('lhRange2','Line spacing',80,300,Math.round((o.lineHeight||1.6)*100),'%'),el=>{
  bindSlider(el,'csRange',v=>{o.set('charSpacing',v);hugTextbox(o);afterChange()});
  bindSlider(el,'lhRange2',v=>{o.set('lineHeight',v/100);afterChange()},'%');
 });
}
function applyCurve(o,cur){
 if(!o._curve&&cur.prevCharSpacing==null)cur.prevCharSpacing=o.charSpacing||0;
 const r=Math.max(50,cur.radius);let d;
 if(cur.type==='circle')d=`M ${-r} 0 A ${r} ${r} 0 1 1 ${r} 0 A ${r} ${r} 0 1 1 ${-r} 0`;
 else if(cur.type==='wave')d=`M ${-r} 0 Q ${-r/2} ${-r*.45} 0 0 T ${r} 0`;
 else if(cur.type==='slope')d=`M ${-r} ${r*.3} L ${r} ${-r*.3}`;
 else if(cur.type==='down')d=`M ${-r} ${-r*.35} Q 0 ${r*.55} ${r} ${-r*.35}`;
 else d=`M ${-r} ${r*.35} Q 0 ${-r*.55} ${r} ${r*.35}`;
 o.set({path:new fabric.Path(d,{fill:'transparent',stroke:'transparent'}),pathSide:'left',pathAlign:'baseline',pathStartOffset:0,angle:cur.angle,charSpacing:cur.spacing*10});
 o._curve={...cur};o.setCoords();
}
function curveSheet(o){
 const cur=o._curve||{type:'bridge',radius:160,spacing:0,angle:0};
 const apply=()=>{applyCurve(o,cur);afterChange()};
 openSheet('Curve Settings',`<div class="preset-row">
  ${[['down','Half Down'],['bridge','Bridge'],['circle','Circle'],['wave','Wave'],['slope','Slope']].map(([k,l])=>`<button class="preset ${cur.type===k?'on':''}" data-cv="${k}"><span class="pbox" style="font-size:15px">اب</span>${l}</button>`).join('')}</div>
  ${sliderRow('cvR','Radius',50,420,cur.radius)}${sliderRow('cvS','Spacing',-10,40,cur.spacing)}${sliderRow('cvA','Angle',-180,180,cur.angle,'°')}
  <button class="big-btn ghost" id="cvOff" style="width:100%">Aa Un-Curve — Straighten</button>`,el=>{
  el.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>{cur.type=b.dataset.cv;apply();curveSheet(o)});
  bindSlider(el,'cvR',v=>{cur.radius=v;apply()});bindSlider(el,'cvS',v=>{cur.spacing=v;apply()});bindSlider(el,'cvA',v=>{cur.angle=v;apply()},'°');
  el.querySelector('#cvOff').onclick=()=>{o.set({path:null,charSpacing:cur.prevCharSpacing||0});delete o._curve;hugTextbox(o);closeSheet();afterChange();toast('Text straightened')};
 });
 /* opening Curve must not bend the text by itself: apply only on change */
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
   const relSize=f=>{const r=ranges();picked.forEach(i=>{
     const cur=(o.getSelectionStyles(r[i][0],r[i][1])[0]||{}).fontSize||o.fontSize||36;
     o.setSelectionStyles({fontSize:Math.round(cur*f)},r[i][0],r[i][1])});afterChange()};
   el.querySelector('#msBig').onclick=()=>relSize(1.25);
   el.querySelector('#msSmall').onclick=()=>relSize(.8);
   el.querySelector('#msFont').onclick=()=>fontSheet({type:'textbox',text:o.text,
     set:(k,v)=>{if(k==='fontFamily')applyStyle({fontFamily:v})}});
   bindSlider(el,'msMove',v=>applyStyle({deltaY:v}));
   el.querySelector('#msDone').onclick=closeSheet;
  });
 render();
}
/* ---------- selection controls (purple box, white pill/circle handles) ---------- */
function setupSelectionControls(){
 const C=fabric.Object.prototype.controls;if(!C||C._urduV6)return;Object.defineProperty(C,'_urduV6',{value:true,enumerable:false});
 const rr=(ctx,x,y,w,h,r)=>{ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()};
 const base=(ctx,left,top,object)=>{ctx.save();ctx.translate(left,top);ctx.rotate(fabric.util.degreesToRadians(object.angle||0));
  ctx.shadowColor='rgba(60,20,110,.35)';ctx.shadowBlur=4;ctx.shadowOffsetY=1;
  ctx.fillStyle='#ffffff';ctx.strokeStyle='#7c3aed';ctx.lineWidth=1.6;return ctx};
 const circle=(ctx,left,top,so,object)=>{base(ctx,left,top,object);ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.stroke();ctx.restore()};
 const pillH=(ctx,left,top,so,object)=>{base(ctx,left,top,object);rr(ctx,-15,-6.5,30,13,6.5);ctx.fill();ctx.shadowBlur=0;ctx.stroke();ctx.restore()};
 const pillV=(ctx,left,top,so,object)=>{base(ctx,left,top,object);rr(ctx,-7,-17,14,34,7);ctx.fill();ctx.shadowBlur=0;ctx.stroke();ctx.restore()};
 const rotate=(ctx,left,top,so,object)=>{base(ctx,left,top,object);ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.stroke();
  ctx.strokeStyle='#7c3aed';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,5.5,-.4,Math.PI*1.35);ctx.stroke();
  ctx.fillStyle='#7c3aed';ctx.beginPath();const ax=5.5*Math.cos(-.4),ay=5.5*Math.sin(-.4);
  ctx.moveTo(ax+4.5,ay-1);ctx.lineTo(ax-1,ay-4.5);ctx.lineTo(ax-1.5,ay+3.5);ctx.closePath();ctx.fill();ctx.restore()};
 ['tl','tr','bl','br'].forEach(k=>{if(C[k]){C[k].render=circle;C[k].sizeX=24;C[k].sizeY=24}});
 ['mt','mb'].forEach(k=>{if(C[k]){C[k].render=pillH;C[k].sizeX=34;C[k].sizeY=20}});
 ['ml','mr'].forEach(k=>{if(C[k]){C[k].render=pillV;C[k].sizeX=20;C[k].sizeY=34}});
 if(C.mtr){C.mtr.render=rotate;C.mtr.sizeX=28;C.mtr.sizeY=28;C.mtr.offsetY=-34}
}
/* ---------- text effects (real layered bevel/emboss etc.) ---------- */
/* Bevel & Emboss model (Photoshop-style, researched): Structure = style/technique/depth/
   direction/size/soften; Shading = angle/altitude/gloss contour/highlight+shadow mode,
   colour and opacity. Highlight copies are offset toward the light, shadow copies away
   from it, in steps across the bevel size; depth = shading contrast, altitude = light
   height (low = longer offsets, stronger contrast), gloss contour = opacity curve. */
const EFFECT_CATS=[
 ['bevel','Bevel & Emboss',[['Pillow','#e5e7eb'],['Chisel','#9ca3af'],['Carved','#78716c'],['Gold','#c9a227'],['Pillow Soft','#fde68a'],['Glass','#7dd3fc'],['Metal','#6b7280']]],
 ['inner','Inner Shadow',[['Soft','#6b7280'],['Deep','#111827'],['Gold','#c9a227'],['Green','#065f46']]],
 ['texture','Texture',[['Snow','#f8fafc'],['Grunge','#44403c'],['Noise','#9ca3af'],['Paper','#f5f0e1'],['Rough','#78716c'],['Glitter','#eab308']]],
 ['glass','Glass',[['Clear','#e0f2fe'],['Aqua','#22d3ee'],['Blue Glass','#3b82f6'],['Crystal','#f8fafc'],['Frosted','#e5e7eb'],['Diamond','#a5f3fc']]],
 ['outlines','Outlines',[]],
 ['glow','Glow',[['Cyan','#22d3ee'],['Pink','#ec4899'],['Soft White','#ffffff'],['Gold','#eab308']]],
 ['long','Long Shadow',[['Classic','#9ca3af'],['Dark','#374151'],['Gold','#c9a227'],['Green','#065f46']]],
 ['reflection','Reflection',[['Mirror','#9ca3af'],['Soft','#d1d5db'],['Gold','#c9a227']]]];
const FX_DEFAULTS={style:'inner',technique:'smooth',direction:'up',depth:100,size:32,soften:0,
 angle:120,altitude:58,gloss:'linear',hiColor:'#ffffff',hiOpacity:75,hiMode:'screen',
 shColor:'#000000',shOpacity:55,shMode:'multiply',opacity:100,color:'#c9a227',thickness:10,offset:0,segments:8,intensity:60,length:70,longOpacity:50,texKind:'diamonds',strength:60,shine:14};
function fxParams(o,cat,preset){
 const ent=(o._effects||[]).find(e=>e.cat===cat);const prev=ent?ent.params:((o._effect&&o._effect.cat===cat)?o._effect.params:{});
 const p=Object.assign({},FX_DEFAULTS,prev);
 if(preset){const col=((EFFECT_CATS.find(c=>c[0]===cat)||[])[2]||[]).find(x=>x[0]===preset)?.[1];
  if(col)p.color=col;
  if(cat==='bevel'){
   if(preset==='Pillow')Object.assign(p,{style:'pillow',technique:100,depth:70,size:30,soften:10,altitude:55,shine:10});
   if(preset==='Chisel')Object.assign(p,{style:'inner',technique:0,depth:100,size:32,soften:0,altitude:58,shine:14});
   if(preset==='Carved')Object.assign(p,{style:'inner',technique:35,depth:90,size:26,soften:4,direction:'down',altitude:40,shine:8});
   if(preset==='Gold')Object.assign(p,{style:'inner',technique:80,depth:90,size:26,soften:4,altitude:52,shine:45,hiColor:'#ffe896',shColor:'#623e0c'});
   if(preset==='Pillow Soft')Object.assign(p,{style:'pillow',technique:100,depth:55,size:34,soften:20,altitude:55,shine:10});
   if(preset==='Glass')Object.assign(p,{style:'inner',technique:85,depth:75,size:24,soften:10,altitude:58,shine:60,hiOpacity:95,shOpacity:35});
   if(preset==='Metal')Object.assign(p,{style:'inner',technique:15,depth:100,size:26,soften:5,altitude:55,shine:70,gloss:'double',hiOpacity:95,shOpacity:75});
  }}
 return p;
}
function glossCurve(kind,t){
 if(kind==='cone')return Math.sin(Math.PI*t);
 if(kind==='ring')return Math.abs(Math.sin(Math.PI*t*1.5));
 if(kind==='double')return .35+.65*Math.abs(Math.sin(Math.PI*t));
 if(kind==='cove')return 1-Math.pow(1-t,2);
 return t;
}
function fxRemoveCompanions(o){
 if(!o._fxId)return;
 canvas.getObjects().filter(x=>x._fxOf===o._fxId).forEach(x=>canvas.remove(x));
}
function syncFxCompanions(o){
 if(!o||!o._fxId||!canvas)return;
 canvas.getObjects().filter(x=>x._fxOf===o._fxId).forEach(x=>{
  x.set({angle:o.angle,scaleX:(x._fxScaleX!=null?x._fxScaleX*(o.scaleX/(x._fxBaseScaleX||o.scaleX||1)):o.scaleX),
   scaleY:(x._fxScaleY!=null?x._fxScaleY*(o.scaleY/(x._fxBaseScaleY||o.scaleY||1)):o.scaleY),flipX:o.flipX,flipY:o.flipY});
  if(x._fxCx!=null){const c=o.getCenterPoint(),a=(o.angle||0)*Math.PI/180,cos=Math.cos(a),sin=Math.sin(a);
   const fx=o.flipX?-1:1,fy=o.flipY?-1:1,ox=x._fxCx*fx,oy=x._fxCy*fy;
   x.setPositionByOrigin(new fabric.Point(c.x+ox*cos-oy*sin,c.y+ox*sin+oy*cos),'center','center');
  }else x.set({left:o.left+(x._fxDx||0),top:o.top+(x._fxDy||0)});
  x.setCoords()});
}
/* Bevel & Emboss engine (APK behaviour, own implementation): the APK runs a
   Fabric Image filter (Embossed.applyTo2d) on the object's raster: alpha ->
   blurred heightmap -> surface normals -> light (angle/elevation) shading
   INSIDE the shape only. No offset copy, no drop shadow behind the shape.
   We do the same: rasterise the object (text, PNG image, path, group),
   build height from alpha, shade the bevel band, lay it exactly over the
   object (dx=dy=0, clipped by the object's own alpha). */
function hexRgb(hex){const n=parseInt(String(hex||'#ffffff').replace('#',''),16);
 return isNaN(n)?[255,255,255]:[(n>>16)&255,(n>>8)&255,n&255]}
function bevelOverlay(o,p){
 const clone=o;
 const sw=Math.max(10,clone.getScaledWidth()),sh=Math.max(10,clone.getScaledHeight());
 const k=clamp(800/Math.max(sw,sh),1,3);
 const el=clone.toCanvasElement({multiplier:k,withoutTransform:true});
 const W=el.width,H=el.height;if(!W||!H)return null;
 const src=el.getContext('2d').getImageData(0,0,W,H).data;
 let alpha=new Float32Array(W*H);
 for(let i=0;i<W*H;i++)alpha[i]=src[i*4+3]/255;
 /* heightmap: blur alpha by bevel size (design px -> raster px) */
 let radius=Math.max(1,Math.round((p.size||32)*.35*k*(p.style==='pillow'?1.25:1)));
 /* cap bevel band to stroke width (thin Nastaliq text must not turn black) */
 {let area=0,per=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=alpha[y*W+x]>.5;if(a)area++;
   if(a!==((x+1<W?alpha[y*W+x+1]:0)>.5))per++;if(a!==((y+1<H?alpha[(y+1)*W+x]:0)>.5))per++}
  if(per>0){const strokePx=2*area/per;radius=Math.max(1,Math.min(radius,Math.round(strokePx*.55)))} }
 const blurPass=(inp,r)=>{
  const tmp=new Float32Array(W*H),out=new Float32Array(W*H);
  for(let y=0;y<H;y++){let acc=0;const row=y*W;
   for(let x=-r;x<=r;x++)acc+=inp[row+clamp(x,0,W-1)];
   for(let x=0;x<W;x++){tmp[row+x]=acc/(2*r+1);
    acc+=inp[row+clamp(x+r+1,0,W-1)]-inp[row+clamp(x-r,0,W-1)]}}
  for(let x=0;x<W;x++){let acc=0;
   for(let y=-r;y<=r;y++)acc+=tmp[clamp(y,0,H-1)*W+x];
   for(let y=0;y<H;y++){out[y*W+x]=acc/(2*r+1);
    acc+=tmp[clamp(y+r+1,0,H-1)*W+x]-tmp[clamp(y-r,0,H-1)*W+x]}}
  return out};
 let hgt=blurPass(alpha,radius);hgt=blurPass(hgt,Math.max(1,(radius>>1)+Math.round((p.soften||0)*.25*k)));
 const tech=typeof p.technique==='number'?(p.technique<33?'chisel-hard':p.technique<70?'chisel-soft':'smooth'):(p.technique||'smooth');
 for(let i=0;i<W*H;i++){let v=clamp(hgt[i],0,1);
  hgt[i]=tech==='chisel-hard'?Math.pow(v,.32):tech==='chisel-soft'?Math.pow(v,.55):Math.sqrt(v)}
 /* light */
 const rad=(p.angle==null?120:p.angle)*Math.PI/180;
 let lx=Math.cos(rad),ly=-Math.sin(rad);
 if(p.direction==='down'){lx=-lx;ly=-ly}
 const elev=clamp(p.altitude==null?45:p.altitude,5,90)*Math.PI/180;
 const lz=Math.sin(elev),lh=Math.cos(elev);lx*=lh;ly*=lh;
 const depthF=clamp((p.depth==null?100:p.depth)/100,.1,2.6);
 const hiC=hexRgb(p.hiColor||'#ffffff'),shC=hexRgb(p.shColor||'#000000');
 const hiOp=clamp((p.hiOpacity==null?80:p.hiOpacity)/100,0,1);
 const shOp=clamp((p.shOpacity==null?75:p.shOpacity)/100,0,1);
 const shine=.5+((p.shine==null?50:p.shine)/100);
 const out=document.createElement('canvas');out.width=W;out.height=H;
 const octx=out.getContext('2d'),img=octx.createImageData(W,H),d=img.data;
 const strength=radius*2.2*depthF;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,a=alpha[i];if(a<.02)continue;
  const xl=hgt[y*W+Math.max(0,x-1)],xr=hgt[y*W+Math.min(W-1,x+1)];
  const yu=hgt[Math.max(0,y-1)*W+x],yd=hgt[Math.min(H-1,y+1)*W+x];
  let nx=-(xr-xl)*strength,ny=-(yd-yu)*strength,nz=1;
  const nl=Math.sqrt(nx*nx+ny*ny+nz*nz);nx/=nl;ny/=nl;nz/=nl;
  const diff=nx*lx+ny*ly+nz*lz;           /* 0..1, flat interior = lz */
  const band=clamp(4*hgt[i]*(1-hgt[i]),0,1); /* bevel band only */
  const gloss=Math.pow(Math.max(0,diff),6)*((p.gloss==null?25:p.gloss)/100)*shine;
  let r,g,b,al;
  const delta=diff-lz;
  if(delta>=0){r=hiC[0];g=hiC[1];b=hiC[2];
   al=clamp((delta*2.4*hiOp+gloss)*band,0,1)}
  else{r=shC[0];g=shC[1];b=shC[2];
   al=clamp(-delta*2.4*shOp*band,0,1)}
  const j=i*4;d[j]=r;d[j+1]=g;d[j+2]=b;d[j+3]=Math.round(255*al*a);
 }
 octx.putImageData(img,0,0);
 const im=new fabric.Image(out);
 /* raster maps to clone scaled size; centre offset 0 (exact overlay) */
 im.set({selectable:false,evented:false,opacity:clamp((p.opacity==null?100:p.opacity)/100,0,1)});
 im._fxOf=o._fxId;im._fxDx=0;im._fxDy=0;im._fxCx=0;im._fxCy=0;
 im._fxScaleX=(sw/W);im._fxScaleY=(sh/H);
 im._fxBaseScaleX=o.scaleX||1;im._fxBaseScaleY=o.scaleY||1;
 im.set({scaleX:im._fxScaleX,scaleY:im._fxScaleY,angle:o.angle||0,flipX:o.flipX,flipY:o.flipY});
 im._name='Effect';
 return im;
}
const fxTimers=new Map();
function fxStack(o){if(!o._effects){o._effects=o._effect?[{cat:o._effect.cat,preset:o._effect.preset||'',params:o._effect.params||{},enabled:true}]:[]}return o._effects}
function applyEffect(o,cat,preset,params,idx){
 const p=params||fxParams(o,cat,preset);
 const stack=fxStack(o);
 if(idx==null||!stack[idx]||stack[idx].cat!==cat){stack.push({cat,preset:preset||'',params:p,enabled:true});idx=stack.length-1}
 else{stack[idx].preset=preset||stack[idx].preset;stack[idx].params=p;stack[idx].enabled=true}
 o._effect=stack[stack.length-1];
 if(!o._fxId)o._fxId=uid();
 if(!o._fxBase)o._fxBase={fill:typeof o.fill==='string'?o.fill:null,stroke:o.stroke||null,strokeWidth:o.strokeWidth||0,opacity:o.opacity==null?1:o.opacity};
 clearTimeout(fxTimers.get(o._fxId));
 fxTimers.set(o._fxId,setTimeout(()=>renderEffects(o),60));
 return idx;
}
async function renderEffects(o){
 if(!canvas||!canvas.getObjects().includes(o))return;
 fxRemoveCompanions(o);
 const b=o._fxBase||{};
 o.set({shadow:null,stroke:b.stroke||null,strokeWidth:b.strokeWidth||0,opacity:b.opacity==null?1:b.opacity});
 if(b.fill)o.set('fill',b.fill);
 const stack=fxStack(o).filter(e=>e.enabled!==false);
 for(const e of stack){await renderEffect(o,e.cat,Object.assign({},FX_DEFAULTS,e.params,{presetName:e.preset}),true)}
 if(!stack.length){canvas.requestRenderAll();afterChange()}
}
function copyEffects(o){localStorage.setItem('salfi-fx-clipboard',JSON.stringify(fxStack(o)));toast(fxStack(o).length+' effects copied')}
function pasteEffects(o){try{const list=JSON.parse(localStorage.getItem('salfi-fx-clipboard')||'[]');
 if(!list.length){toast('No effects copied yet');return}
 if(!o._fxId)o._fxId=uid();
 if(!o._fxBase)o._fxBase={fill:typeof o.fill==='string'?o.fill:null,stroke:o.stroke||null,strokeWidth:o.strokeWidth||0,opacity:o.opacity==null?1:o.opacity};
 o._effects=JSON.parse(JSON.stringify(list));o._effect=o._effects[o._effects.length-1];renderEffects(o);toast(list.length+' effects pasted')}catch(e){toast('No effects copied yet')}}
async function renderEffect(o,cat,p,keep){
 if(!canvas.getObjects().includes(o))return;
 if(!keep)fxRemoveCompanions(o);
 const base=o._fxBase||{};
 const rad=p.angle*Math.PI/180;
 let lx=Math.cos(rad),ly=-Math.sin(rad);            /* toward the light */
 if(p.direction==='down'){lx=-lx;ly=-ly}
 const altF=1.25-(p.altitude/90)*.75;               /* low light = longer offsets */
 const contrast=clamp(p.depth/150,.15,2.2)*(.55+.45*Math.sin(p.altitude*Math.PI/180)+.25);
 const size=Math.max(1,p.size);
 const steps=p.segments?clamp(Math.round(p.segments),2,24):p.technique==='chisel-hard'?clamp(Math.round(size*.8),2,14)
   :p.technique==='chisel-soft'?clamp(Math.round(size*1.1),3,18):clamp(Math.round(size*1.2),4,16);
 const blur=p.technique==='chisel-hard'?p.soften*.6:p.soften*1.4;
 const layers=[]; /* {dx,dy,fill,opacity,mode,blur,front,stroke,strokeWidth} */
 const pushSteps=(sign,color,op,mode,front,spread)=>{
  for(let i=steps;i>=1;i--){const t=i/steps;
   layers.push({dx:sign*lx*size*altF*t*(spread||1),dy:sign*ly*size*altF*t*(spread||1),
    fill:color,opacity:clamp(op*contrast*glossCurve(p.gloss,t)/steps*2.4,0,1),mode,blur,front});}};
 if(cat==='bevel'){
  /* Heightmap bevel inside the shape (text + PNG alike). Face colour is
     kept (APK colourMode auto); only Gold/Metal presets recolour TEXT.
     No shadow, no offset ghost copy behind the shape. */
  const isImg=o.type==='image';
  if(!isImg&&(p.presetName==='Gold'||p.presetName==='Metal'))
   o.set({fill:p.color,opacity:p.opacity/100,shadow:null});
  else o.set({opacity:p.opacity/100,shadow:null});
  const ov=bevelOverlay(o,p);
  if(ov){canvas.add(ov);syncFxCompanions(o);canvas.bringToFront(ov)}
  if(sel()!==o)canvas.setActiveObject(o);
  afterChange();return;
 }else if(cat==='inner'){
  o.set({opacity:p.opacity/100,shadow:null});
  pushSteps(-1,p.shColor||'#000000',.8*((p.intensity==null?60:p.intensity)/60),'multiply',true,.55);
  pushSteps(1,p.hiColor,.55,'screen',true,.4);
 }else if(cat==='texture'){
  const img=new Image();img.onload=()=>{o.set('fill',new fabric.Pattern({source:img,repeat:'repeat'}));afterChange()};
  img.src=patternData(p.texKind||(p.presetName==='Glitter'?'stars':p.presetName==='Noise'?'dots':'diamonds'),p.color,'#ffffff');
  o.set({opacity:p.opacity/100,shadow:null});
  pushSteps(-1,'#000000',.45*((p.strength==null?60:p.strength)/60),'multiply',false,.7);pushSteps(1,'#ffffff',.5*((p.strength==null?60:p.strength)/60),'screen',true,.5);
 }else if(cat==='glass'){
  o.set({fill:p.color,opacity:(p.opacity/100)*.85,stroke:'rgba(255,255,255,.95)',strokeWidth:1.6,shadow:null});
  pushSteps(-1,'#0369a1',.5,'multiply',false,1.1);
  pushSteps(1,'#ffffff',.95,'screen',true,.55);
 }else if(cat==='outlines'){
  o.set({stroke:p.color,strokeWidth:size,paintFirst:'stroke',opacity:p.opacity/100,shadow:null});
  pushSteps(-1,'#000000',.35,'multiply',false,.5);
 }else if(cat==='glow'){
  o.set({opacity:p.opacity/100,shadow:new fabric.Shadow({color:p.color,blur:size*3.2*((p.intensity==null?60:p.intensity)/60),offsetX:0,offsetY:0})});
  for(let i=4;i>=1;i--)layers.push({dx:0,dy:0,fill:p.color,opacity:.16*contrast*((p.intensity==null?60:p.intensity)/60),mode:'screen',blur:size*i,front:false});
 }else if(cat==='long'){
  o.set({opacity:p.opacity/100,shadow:null});
  const len=(p.length==null?size*7:p.length),n=clamp(Math.round(len/2),6,60);
  for(let i=n;i>=1;i--){const t=i/n;layers.push({dx:-lx*len*t,dy:-ly*len*t,fill:p.color,opacity:(p.longOpacity==null?50:p.longOpacity)/100,mode:'multiply',blur:p.soften,front:false})}
 }else if(cat==='reflection'){
  o.set({opacity:p.opacity/100});
  layers.push({dx:0,dy:o.getScaledHeight()/Math.max(o.scaleY||1,.01)+8,fill:typeof o.fill==='string'?o.fill:p.color,
   opacity:(p.intensity==null?30:p.intensity)/100,mode:'source-over',blur:p.soften*2,front:false,flipY:true});
 }
 const idx=canvas.getObjects().indexOf(o);
 for(const l of layers){
  const cl=await new Promise(res=>o.clone(c=>res(c),['_name']));if(o._curve)applyCurve(cl,o._curve);
  cl.set({left:o.left+l.dx,top:o.top+l.dy,fill:l.fill,opacity:clamp(l.opacity,0,1),
   globalCompositeOperation:l.mode||'source-over',selectable:false,evented:false,
   stroke:l.stroke||null,strokeWidth:l.strokeWidth||0,paintFirst:'stroke',
   shadow:l.blur?new fabric.Shadow({color:l.fill,blur:l.blur,offsetX:0,offsetY:0}):null});
  if(l.flipY)cl.set('flipY',!o.flipY);
  cl._fxOf=o._fxId;cl._fxDx=l.dx;cl._fxDy=l.dy;cl._name='Effect';
  if(l.front)canvas.add(cl);else canvas.insertAt(cl,Math.max(0,idx),false);
 }
 canvas.bringToFront(o);
 if(sel()!==o)canvas.setActiveObject(o);
 afterChange();
}
function removeEffects(o){
 fxRemoveCompanions(o);
 const b=o._fxBase||{};
 o.set({shadow:null,stroke:b.stroke||null,strokeWidth:b.strokeWidth||0,opacity:b.opacity==null?1:b.opacity});
 if(b.fill)o.set('fill',b.fill);
 delete o._effect;delete o._effects;delete o._fxBase;afterChange();
}
function fxSelect(id,label,opts,val){
 return`<div class="field"><label>${label}</label><select id="${id}">${opts.map(([v,l])=>`<option value="${v}" ${v===val?'selected':''}>${l}</option>`).join('')}</select></div>`;
}
function sunDial(angle){const rad=angle*Math.PI/180,x=50+38*Math.cos(rad),y=50-38*Math.sin(rad);
 return`<div class="sun-wrap"><span>Light direction — drag the sun</span><div class="sun-dial" id="fxSun" role="slider" aria-label="Light angle"><span class="sun-dot" style="left:${x}%;top:${y}%">☀</span></div></div>`}
function textEffectsSheet(o,cat,idx){
 const stack=fxStack(o);
 if(!cat){
  const rows=stack.map((e,i)=>{const def=EFFECT_CATS.find(c=>c[0]===e.cat);
   return`<div class="fx-row ${e.enabled===false?'off':''}"><button class="fx-name" data-fxedit="${i}">${esc(def?def[1]:e.cat)}${e.preset?' · '+esc(e.preset):''}</button>
   <button data-fxtoggle="${i}" title="On/Off">${e.enabled===false?'○':'●'}</button>
   <button data-fxup="${i}" title="Move up">↑</button><button data-fxdown="${i}" title="Move down">↓</button>
   <button data-fxdup="${i}" title="Duplicate">⧉</button><button data-fxdel="${i}" title="Delete">✕</button></div>`}).join('');
  openSheet(isText(o)?'Text Effects':'Effects',`${stack.length?`<div class="sec-title">APPLIED EFFECTS (${stack.length}) — tap to edit, arrows reorder</div>${rows}`:'<p class="sub">No effects yet. Add one below — several can stack together.</p>'}
  <div class="row wrap" style="margin:10px 0"><button class="pill" id="fxCopy">Copy Effects</button><button class="pill" id="fxPaste">Paste Effects</button></div>
  <div class="sec-title">ADD EFFECT</div>
  <div class="add-grid">${EFFECT_CATS.map(([k,l],i)=>`<button class="add-item" data-ec="${k}"><span class="add-ic" style="background:${['#7c3aed','#334155','#92400e','#0891b2','#db2777','#d97706','#475569','#0d9488'][i]}14;color:${['#7c3aed','#334155','#92400e','#0891b2','#db2777','#d97706','#475569','#0d9488'][i]};border:1px solid ${['#7c3aed','#334155','#92400e','#0891b2','#db2777','#d97706','#475569','#0d9488'][i]}2e">${ic({bevel:'bevel',inner:'inner',texture:'texture',glass:'glass',outlines:'outline',glow:'glow',long:'longshadow',reflection:'reflection'}[k]||'effect')}</span>${l}</button>`).join('')}</div>
  <button class="menu-item" id="fxNone">${ic('x')}Remove all effects</button>`,el=>{
   el.querySelectorAll('[data-ec]').forEach(b=>b.onclick=()=>textEffectsSheet(o,b.dataset.ec,null));
   el.querySelectorAll('[data-fxedit]').forEach(b=>b.onclick=()=>{const i=+b.dataset.fxedit;textEffectsSheet(o,stack[i].cat,i)});
   el.querySelectorAll('[data-fxtoggle]').forEach(b=>b.onclick=()=>{const e=stack[+b.dataset.fxtoggle];e.enabled=e.enabled===false;renderEffects(o);textEffectsSheet(o)});
   el.querySelectorAll('[data-fxup]').forEach(b=>b.onclick=()=>{const i=+b.dataset.fxup;if(i>0){[stack[i-1],stack[i]]=[stack[i],stack[i-1]];renderEffects(o);textEffectsSheet(o)}});
   el.querySelectorAll('[data-fxdown]').forEach(b=>b.onclick=()=>{const i=+b.dataset.fxdown;if(i<stack.length-1){[stack[i+1],stack[i]]=[stack[i],stack[i+1]];renderEffects(o);textEffectsSheet(o)}});
   el.querySelectorAll('[data-fxdup]').forEach(b=>b.onclick=()=>{const i=+b.dataset.fxdup;stack.splice(i+1,0,JSON.parse(JSON.stringify(stack[i])));renderEffects(o);textEffectsSheet(o)});
   el.querySelectorAll('[data-fxdel]').forEach(b=>b.onclick=()=>{stack.splice(+b.dataset.fxdel,1);if(!stack.length)removeEffects(o);else renderEffects(o);textEffectsSheet(o)});
   el.querySelector('#fxCopy').onclick=()=>copyEffects(o);
   el.querySelector('#fxPaste').onclick=()=>{pasteEffects(o);setTimeout(()=>textEffectsSheet(o),120)};
   el.querySelector('#fxNone').onclick=()=>{removeEffects(o);closeSheet();toast('Effects removed')};
  });return;
 }
 const def=EFFECT_CATS.find(c=>c[0]===cat);
 const entry=(idx!=null&&stack[idx]&&stack[idx].cat===cat)?stack[idx]:null;
 let p=entry?Object.assign({},FX_DEFAULTS,entry.params):fxParams(o,cat,null);
 let preset=entry?entry.preset:(def[2][0]?def[2][0][0]:'');
 const apply=()=>{idx=applyEffect(o,cat,preset,Object.assign({},p,{presetName:preset}),idx)};
 if(!entry)apply(); /* tapping an effect applies it at once; sliders then adjust it */
 const extra=
  cat==='bevel'?`${sliderRow('fxThick','Thickness',1,30,p.thickness,'px')}${sliderRow('fxOffset','Offset',-20,20,p.offset,'px')}${sliderRow('fxSeg','Segments',2,24,p.segments)}`:
  cat==='glow'||cat==='inner'||cat==='reflection'?sliderRow('fxIntensity','Intensity',0,150,p.intensity,'%'):
  cat==='long'?`${sliderRow('fxLength','Length',5,220,p.length,'px')}${sliderRow('fxLongOp','Shadow Opacity',0,100,p.longOpacity,'%')}`:
  cat==='texture'?`${fxSelect('fxTexKind','Texture',[['diamonds','Diamonds'],['dots','Dots / Noise'],['stars','Stars / Glitter'],['stripes','Stripes'],['cross','Crosshatch']],p.texKind)}${sliderRow('fxStrength','Strength',0,150,p.strength,'%')}`:'';
 const bvSlider=(id,label,min,max,val)=>`<div class="bv-cell"><div class="bv-lab"><span>${label}</span><output id="${id}Out">${Math.round(val)}</output></div><input type="range" id="${id}" min="${min}" max="${max}" value="${Math.round(val)}"></div>`;
 const techVal=typeof p.technique==='number'?p.technique:(p.technique==='chisel-hard'?0:p.technique==='chisel-soft'?40:100);
 const bevelUI=cat==='bevel'?`
  <div class="bv-presets">${def[2].map(([n,c])=>`<button class="bv-preset ${n===preset?'on':''}" data-preset="${esc(n)}"><span class="bv-pbox" style="background:linear-gradient(145deg,#ffffff,${c} 55%,${c})"></span>${esc(n)}</button>`).join('')}</div>
  <div class="bv-row4">
   <button class="bv-tool" id="bvStyle"><span class="bv-ic">${ic('bevel')}</span>${p.style==='pillow'?'Pillow':p.style==='emboss'?'Emboss':'Bevel'}</button>
   <button class="bv-tool" id="bvLight"><span class="bv-dial" id="fxSun"><span class="sun-dot" style="left:${50+38*Math.cos(p.angle*Math.PI/180)}%;top:${50-38*Math.sin(p.angle*Math.PI/180)}%"></span></span><span id="bvLightLab">Light · ${Math.round(p.angle)}°</span></button>
   <label class="bv-tool"><span class="bv-circle" style="background:${p.hiColor}"><input type="color" id="fxHiColor" value="${p.hiColor}"></span>Highlight</label>
   <label class="bv-tool"><span class="bv-circle" style="background:${p.shColor}"><input type="color" id="fxShColor" value="${p.shColor}"></span>Shadow</label>
  </div>
  <div class="bv-grid">
   ${bvSlider('fxDepth','DEPTH',0,200,p.depth)}${bvSlider('fxSize','SIZE',0,64,p.size)}
   <div class="bv-cell"><div class="bv-lab bv-tech"><span>CHISEL HARD</span><span class="bv-tech-mid">TECHNIQUE</span><span class="bv-dim">Smooth</span></div><input type="range" id="fxTechRange" min="0" max="100" value="${techVal}"></div>
   ${bvSlider('fxSoften','SOFTEN',0,50,p.soften||0)}
   ${bvSlider('fxAlt','ELEVATION',0,90,p.altitude)}${bvSlider('fxShine','SHINE',0,100,p.shine==null?14:p.shine)}
  </div>`:`
  ${sliderRow('fxSize','Size / Depth',1,30,p.size,'px')}
  ${sliderRow('fxSoften','Softness',0,20,p.soften,'px')}
  ${sunDial(p.angle)}
  ${sliderRow('fxAngle','Light Angle',0,360,p.angle,'°')}
  <div class="fx-colrow"><label>Effect Colour</label><input type="color" id="fxColor" value="${p.color}"></div>`;
 openSheet(def[1],`${def[2].length&&cat!=='bevel'?`<div class="preset-row">${def[2].map(([n,c])=>`<button class="preset ${n===preset?'on':''}" data-preset="${esc(n)}"><span class="pbox" style="background:${c};color:${c==='#ffffff'||c==='#f8fafc'?'#111':'#fff'}">اب</span>${esc(n)}</button>`).join('')}</div>`:''}
 ${bevelUI}${extra} /* bevel Thickness/Offset/Segments included */
 ${cat==='bevel'?'':sliderRow('fxOp','Opacity',20,100,p.opacity,'%')}
 ${cat==='bevel'?'':`<button class="menu-item" id="fxRemove">${ic('trash')}Remove this effect</button>`}`,el=>{
  el.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{preset=b.dataset.preset;const keep={thickness:p.thickness,offset:p.offset,segments:p.segments,intensity:p.intensity,length:p.length,longOpacity:p.longOpacity,texKind:p.texKind,strength:p.strength};p=Object.assign(fxParams(o,cat,preset),keep);apply();textEffectsSheet(o,cat,idx)});
  const bind=(id,key,unit)=>{if(el.querySelector('#'+id))bindSlider(el,id,v=>{p[key]=v;apply()},unit)};
  bind('fxDepth','depth',cat==='bevel'?'':'%');bind('fxSize','size',cat==='bevel'?'':'px');bind('fxSoften','soften',cat==='bevel'?'':'px');bind('fxTechRange','technique','');
  bind('fxAngle','angle','°');bind('fxAlt','altitude',cat==='bevel'?'':'°');
  bind('fxHiOp','hiOpacity','%');bind('fxShOp','shOpacity','%');bind('fxShine','shine',cat==='bevel'?'':'%');bind('fxOp','opacity','%');
  bind('fxThick','thickness','px');bind('fxOffset','offset','px');bind('fxSeg','segments');
  bind('fxIntensity','intensity','%');bind('fxLength','length','px');bind('fxLongOp','longOpacity','%');bind('fxStrength','strength','%');
  const selBind=(id,key)=>{const s2=el.querySelector('#'+id);if(s2)s2.onchange=()=>{p[key]=s2.value;apply()}};
  selBind('fxStyle','style');selBind('fxTech','technique');selBind('fxDir','direction');
  selBind('fxGloss','gloss');selBind('fxHiMode','hiMode');selBind('fxShMode','shMode');selBind('fxTexKind','texKind');
  const colBind=(id,key)=>{const s2=el.querySelector('#'+id);if(s2)s2.oninput=()=>{p[key]=s2.value;apply()}};
  colBind('fxHiColor','hiColor');colBind('fxShColor','shColor');colBind('fxColor','color');
  const sun=el.querySelector('#fxSun');
  if(sun){const setFromEvent=e=>{const r=sun.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    p.angle=Math.round((Math.atan2(-y,x)*180/Math.PI+360)%360);apply();
    const dot=sun.querySelector('.sun-dot'),rad=p.angle*Math.PI/180;
    dot.style.left=(50+38*Math.cos(rad))+'%';dot.style.top=(50-38*Math.sin(rad))+'%';
    const sl=el.querySelector('#fxAngle');if(sl){sl.value=p.angle;sl.nextElementSibling.textContent=p.angle+'°'}
    const ll=el.querySelector('#bvLightLab');if(ll)ll.textContent='Light · '+p.angle+'°'};
   let dragging=false;
   sun.addEventListener('pointerdown',e=>{dragging=true;sun.setPointerCapture(e.pointerId);setFromEvent(e)});
   sun.addEventListener('pointermove',e=>{if(dragging)setFromEvent(e)});
   sun.addEventListener('pointerup',()=>dragging=false);}
  const bvStyle=el.querySelector('#bvStyle');
  if(bvStyle)bvStyle.onclick=()=>{const order=['inner','emboss','pillow','outer'];p.style=order[(order.indexOf(p.style)+1)%order.length];apply();textEffectsSheet(o,cat,idx)};
  if(cat==='bevel'){let tr=document.querySelector('#bvTrash');
   if(!tr){tr=document.createElement('button');tr.id='bvTrash';tr.className='icon-btn bv-trash';tr.setAttribute('aria-label','Remove effect');
    document.querySelector('.sheet-head').insertBefore(tr,document.querySelector('#sheetClose'))}
   tr.innerHTML=ic('trash');tr.hidden=false;
   tr.onclick=()=>{tr.hidden=true;if(idx!=null&&stack[idx]){stack.splice(idx,1);if(!stack.length)removeEffects(o);else renderEffects(o)}textEffectsSheet(o)};}
  const fxRm=el.querySelector('#fxRemove');if(fxRm)fxRm.onclick=()=>{if(idx!=null&&stack[idx]){stack.splice(idx,1);if(!stack.length)removeEffects(o);else renderEffects(o)}textEffectsSheet(o)};
 },()=>{const tr=document.querySelector('#bvTrash');if(tr)tr.hidden=true;textEffectsSheet(o)});
}
/* ---------- Break Apart: Urdu/any text -> vector paths per part (dots separate) ---------- */
function marchingSquares(mask,w,h){
 const segMap={1:[['L','B']],2:[['B','R']],3:[['L','R']],4:[['T','R']],5:[['T','L'],['B','R']],
  6:[['T','B']],7:[['T','L']],8:[['T','L']],9:[['T','B']],10:[['T','R'],['L','B']],
  11:[['T','R']],12:[['L','R']],13:[['B','R']],14:[['L','B']]};
 const pt=(e,x,y)=>e==='T'?[x+.5,y]:e==='R'?[x+1,y+.5]:e==='B'?[x+.5,y+1]:[x,y+.5];
 const segs=[];
 for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){
  const idx=(mask[y*w+x]?8:0)|(mask[y*w+x+1]?4:0)|(mask[(y+1)*w+x+1]?2:0)|(mask[(y+1)*w+x]?1:0);
  (segMap[idx]||[]).forEach(([a,b])=>segs.push([pt(a,x,y),pt(b,x,y)]));
 }
 const key=p=>p[0]+','+p[1];
 const byPt=new Map();
 segs.forEach((s,i)=>s.forEach(p=>{const k=key(p);if(!byPt.has(k))byPt.set(k,[]);byPt.get(k).push(i)}));
 const used=new Set(),polys=[];
 segs.forEach((s,i)=>{
  if(used.has(i))return;used.add(i);
  let poly=[s[0],s[1]];
  for(let guard=0;guard<segs.length+2;guard++){
   const tail=poly[poly.length-1];
   if(poly.length>2&&key(tail)===key(poly[0]))break;
   const next=(byPt.get(key(tail))||[]).find(j=>!used.has(j));
   if(next===undefined)break;used.add(next);
   const ns=segs[next];
   poly.push(key(ns[0])===key(tail)?ns[1]:ns[0]);
  }
  if(poly.length>3)polys.push(poly);
 });
 return polys;
}
function simplifyPoly(pts,eps){
 let p=pts.slice();
 if(p.length>2&&p[0][0]===p[p.length-1][0]&&p[0][1]===p[p.length-1][1])p.pop();
 if(p.length<4)return p;
 /* split closed ring at farthest point from p[0], simplify both chains */
 let far=0,fd=-1;p.forEach((q,i)=>{const d=(q[0]-p[0][0])**2+(q[1]-p[0][1])**2;if(d>fd){fd=d;far=i}});
 const chain=(arr)=>{
  if(arr.length<3)return arr;
  const keep=new Array(arr.length).fill(false);keep[0]=keep[arr.length-1]=true;
  const stack=[[0,arr.length-1]];
  while(stack.length){const[a,b]=stack.pop();let dmax=0,idx=-1;
   const[ax,ay]=arr[a],[bx,by]=arr[b],dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1;
   for(let i=a+1;i<b;i++){const d=Math.abs((arr[i][0]-ax)*dy-(arr[i][1]-ay)*dx)/len;
    if(d>dmax){dmax=d;idx=i}}
   if(dmax>eps&&idx>0){keep[idx]=true;stack.push([a,idx],[idx,b])}}
  return arr.filter((_,i)=>keep[i])};
 const a=chain(p.slice(0,far+1)),b=chain([...p.slice(far),p[0]]);
 return [...a,...b.slice(1,-1)];
}
function polyArea(pts){let a=0;for(let i=0;i<pts.length;i++){const[x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length];a+=x1*y2-x2*y1}return a/2}
function pointInPoly(p,poly){let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const[xi,yi]=poly[i],[xj,yj]=poly[j];
  if(((yi>p[1])!==(yj>p[1]))&&(p[0]<(xj-xi)*(p[1]-yi)/(yj-yi)+xi))inside=!inside}
 return inside}

/* ---------- Break Apart (glyph outlines: HarfBuzz shaping + opentype.js) ---------- */
const BUILTIN_FONT_FILES={'PDMS Kalam':'fonts/pdms-kalam.ttf','Noto Naskh Arabic':'fonts/NotoNaskhArabic-Regular.ttf','Roboto':'fonts/Roboto-Regular.ttf'};
let _hbPromise=null;const _fontBufCache={};
function loadHarfBuzz(){
 if(!_hbPromise)_hbPromise=(async()=>{
  const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)});
  if(typeof opentype==='undefined')await loadScript('lib/opentype.min.js?v=14');
  if(typeof createHarfBuzz==='undefined')await loadScript('lib/hb.js?v=14');
  if(typeof hbjs==='undefined')await loadScript('lib/hbjs.js?v=14');
  if(typeof createHarfBuzz==='undefined'||typeof hbjs==='undefined'||typeof opentype==='undefined')throw new Error('libs missing');
  const mod=await createHarfBuzz({locateFile:f=>'lib/'+f});
  return hbjs(mod);
 })();
 return _hbPromise;
}
async function fontBufferFor(o){
 const name=o.fontFamily,bold=(o.fontWeight==='bold'||+o.fontWeight>=600);
 let src=null;
 if(name==='Noto Nastaliq Urdu')src=bold?'fonts/NotoNastaliqUrdu-Bold.ttf':'fonts/NotoNastaliqUrdu-Regular.ttf';
 else if(installedFonts[name])src=installedFonts[name];
 else if(BUILTIN_FONT_FILES[name])src=BUILTIN_FONT_FILES[name];
 else{const e=fontEntry(name);if(e&&e.file)src=e.file;else if(googleFonts[name])src=googleFonts[name]}
 if(!src)return null;
 const key=name+(bold?'|b':'');
 if(_fontBufCache[key])return _fontBufCache[key];
 const buf=await(await fetch(src)).arrayBuffer();
 const magic=new TextDecoder().decode(new Uint8Array(buf.slice(0,4)));
 if(magic==='wOF2'||magic==='wOFF')return null; /* opentype.js cannot parse woff */
 _fontBufCache[key]=buf;return buf;
}
function bidiRuns(line,paraRtl){
 const cls=ch=>{const c=ch.codePointAt(0);
  if((c>=0x0600&&c<=0x06FF&&!(c>=0x0660&&c<=0x0669)&&!(c>=0x06F0&&c<=0x06F9))||(c>=0x0750&&c<=0x077F)||(c>=0x08A0&&c<=0x08FF)||(c>=0xFB50&&c<=0xFDFF)||(c>=0xFE70&&c<=0xFEFF))return'R';
  if((c>=0x41&&c<=0x5A)||(c>=0x61&&c<=0x7A)||(c>=0x30&&c<=0x39)||(c>=0x0660&&c<=0x0669)||(c>=0x06F0&&c<=0x06F9)||(c>=0x00C0&&c<=0x024F))return'L';
  return'N'};
 const chars=[...line],kinds=chars.map(cls);
 for(let i=0;i<kinds.length;i++)if(kinds[i]==='N'){
  let a=i-1;while(a>=0&&kinds[a]==='N')a--;
  let b=i+1;while(b<kinds.length&&kinds[b]==='N')b++;
  const ka=a>=0?kinds[a]:null,kb=b<kinds.length?kinds[b]:null;
  kinds[i]=(ka&&ka===kb)?ka:(paraRtl?'R':'L');
 }
 const runs=[];
 chars.forEach((ch,i)=>{const d=kinds[i]==='R'?'rtl':'ltr';
  if(runs.length&&runs[runs.length-1].dir===d)runs[runs.length-1].text+=ch;
  else runs.push({dir:d,text:ch})});
 return runs;
}
function flattenCmds(cmds){
 const pts=[];let cur=[0,0],start=[0,0];
 const quad=(p0,p1,p2)=>{for(let i=1;i<=8;i++){const t=i/8,u=1-t;pts.push([u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]])}};
 const cub=(p0,p1,p2,p3)=>{for(let i=1;i<=10;i++){const t=i/10,u=1-t;pts.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]])}};
 cmds.forEach(c=>{
  if(c.type==='M'){cur=start=[c.x,c.y];pts.push(cur)}
  else if(c.type==='L'){cur=[c.x,c.y];pts.push(cur)}
  else if(c.type==='Q'){quad(cur,[c.x1,c.y1],[c.x,c.y]);cur=[c.x,c.y]}
  else if(c.type==='C'){cub(cur,[c.x1,c.y1],[c.x2,c.y2],[c.x,c.y]);cur=[c.x,c.y]}
  else if(c.type==='Z'){cur=start}
 });
 return pts;
}
async function breakApartText(o){
 if(!isText(o)){toast('Select text first');return}
 busy(true,'Breaking text into paths…');
 try{
  const buf=await fontBufferFor(o);
  if(!buf)throw new Error('no outline font file');
  const hb=await loadHarfBuzz();
  const font=opentype.parse(buf.slice(0));
  const blob=hb.createBlob(new Uint8Array(buf));const face=hb.createFace(blob,0);
  const hfont=hb.createFont(face);const upem=face.upem;hfont.setScale(upem,upem);
  const size=o.fontSize||40,scale=size/upem;
  const spacing=(o.charSpacing||0)*size/1000;
  const paraRtl=o.direction==='rtl'||/[؀-ۿ]/.test(o.text||'');
  const lines=(o._textLines&&o._textLines.length?o._textLines:String(o.text||'').split('\n'));
  const lineH=size*(o.lineHeight||1.16);
  /* shape every line into glyph contours (local coords, baseline per line) */
  const lineGlyphs=[];let maxLineW=0;
  lines.forEach((line,li)=>{
   const runs=bidiRuns(line,paraRtl);
   const shaped=runs.map(run=>{
    const buffer=hb.createBuffer();buffer.addText(run.text);
    buffer.guessSegmentProperties();buffer.setDirection(run.dir);
    hb.shape(hfont,buffer);
    const infos=buffer.getGlyphInfosAndPositions();buffer.destroy();
    const w=infos.reduce((s,i)=>s+i.x_advance*scale+spacing,0);
    return{infos,w};
   });
   const lineW=shaped.reduce((s,r)=>s+r.w,0);maxLineW=Math.max(maxLineW,lineW);
   const ordered=paraRtl?[...shaped].reverse():shaped;
   let pen=0;const glyphs=[];
   ordered.forEach(run=>{
    run.infos.forEach(info=>{
     const glyph=font.glyphs.get(info.codepoint);
     if(glyph&&glyph.path&&glyph.path.commands.length){
      const p=glyph.getPath(pen+info.x_offset*scale,li*lineH+size*0.8-info.y_offset*scale,size);
      /* split glyph path into contours */
      let contour=[];
      p.commands.forEach(c=>{contour.push(c);if(c.type==='Z'){glyphs.push(contour);contour=[]}});
      if(contour.length)glyphs.push(contour);
     }
     pen+=info.x_advance*scale+spacing;
    });
   });
   lineGlyphs.push({glyphs,lineW});
  });
  hfont.destroy();face.destroy();blob.destroy();
  /* align lines inside the textbox width */
  const boxW=(o.type==='textbox'&&o.width)?o.width:maxLineW;
  const contours=[];
  lineGlyphs.forEach(({glyphs,lineW})=>{
   let dx=0;const align=o.textAlign||'left';
   if(align==='center')dx=(boxW-lineW)/2;
   else if(align==='right'||(paraRtl&&align==='left'))dx=boxW-lineW;
   glyphs.forEach(cmds=>contours.push(cmds.map(c=>{const n={type:c.type};
    ['x','x1','x2'].forEach(k=>{if(c[k]!=null)n[k]=c[k]+dx});
    ['y','y1','y2'].forEach(k=>{if(c[k]!=null)n[k]=c[k]});return n})));
  });
  if(!contours.length)throw new Error('no glyph outlines');
  /* group contours: outer + holes (dots stay separate parts) */
  const items=contours.map(cmds=>{const pts=flattenCmds(cmds);
   return{cmds,pts,area:Math.abs(polyArea(pts)),depth:0,holes:[]}}).filter(i=>i.pts.length>2&&i.area>0.01);
  items.forEach(it=>{items.forEach(other=>{if(other!==it&&pointInPoly(it.pts[0],other.pts))it.depth++})});
  const outers=items.filter(i=>i.depth%2===0);
  items.filter(i=>i.depth%2===1).forEach(hole=>{
   const parent=outers.filter(o2=>pointInPoly(hole.pts[0],o2.pts)).sort((a,b)=>a.area-b.area)[0];
   if(parent)parent.holes.push(hole)});
  /* outline union bbox */
  let ox1=1e9,oy1=1e9,ox2=-1e9,oy2=-1e9;
  items.forEach(i=>i.pts.forEach(p=>{ox1=Math.min(ox1,p[0]);oy1=Math.min(oy1,p[1]);ox2=Math.max(ox2,p[0]);oy2=Math.max(oy2,p[1])}));
  /* rendered alpha bbox of the original text (exact placement) */
  await ensureFont(o.fontFamily);
  const clone=await new Promise(res=>o.clone(c=>res(c),['_name']));
  clone.set({left:0,top:0,angle:0,flipX:false,flipY:false,fill:'#000000',stroke:null,strokeWidth:0,
   shadow:null,opacity:1,globalCompositeOperation:'source-over',styles:{}});
  const sw=Math.max(10,clone.getScaledWidth()),sh=Math.max(10,clone.getScaledHeight());
  const k=clamp(1400/Math.max(sw,sh),2,10);
  const el=clone.toCanvasElement({multiplier:k,withoutTransform:false});
  const data=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
  let ax1=1e9,ay1=1e9,ax2=-1,ay2=-1;
  for(let y=0;y<el.height;y++)for(let x=0;x<el.width;x++)
   if(data[(y*el.width+x)*4+3]>40){if(x<ax1)ax1=x;if(x>ax2)ax2=x;if(y<ay1)ay1=y;if(y>ay2)ay2=y}
  if(ax2<0)throw new Error('empty render');
  const alphaW=(ax2-ax1+1)/k,alphaH=(ay2-ay1+1)/k;
  const alphaCx=(ax1+ax2+1)/2/k-sw/2,alphaCy=(ay1+ay2+1)/2/k-sh/2;
  const outW=Math.max(1,ox2-ox1),outH=Math.max(1,oy2-oy1);
  const s=alphaW/outW;
  const ocx=(ox1+ox2)/2,ocy=(oy1+oy2)/2;
  const c=o.getCenterPoint(),ang=(o.angle||0)*Math.PI/180,cos=Math.cos(ang),sin=Math.sin(ang);
  const fx=o.flipX?-1:1,fy=o.flipY?-1:1;
  const xf=([px,py])=>{
   let x=(s*(px-ocx)+alphaCx)*fx,y=(s*(py-ocy)+alphaCy)*fy;
   return[c.x+x*cos-y*sin,c.y+x*sin+y*cos]};
  const cmdD=cmds=>cmds.map(cmd=>{
   if(cmd.type==='Z')return'Z';
   if(cmd.type==='M'||cmd.type==='L'){const p=xf([cmd.x,cmd.y]);return cmd.type+p[0].toFixed(2)+' '+p[1].toFixed(2)}
   if(cmd.type==='Q'){const a=xf([cmd.x1,cmd.y1]),p=xf([cmd.x,cmd.y]);return'Q'+a[0].toFixed(2)+' '+a[1].toFixed(2)+' '+p[0].toFixed(2)+' '+p[1].toFixed(2)}
   if(cmd.type==='C'){const a=xf([cmd.x1,cmd.y1]),b=xf([cmd.x2,cmd.y2]),p=xf([cmd.x,cmd.y]);
    return'C'+a[0].toFixed(2)+' '+a[1].toFixed(2)+' '+b[0].toFixed(2)+' '+b[1].toFixed(2)+' '+p[0].toFixed(2)+' '+p[1].toFixed(2)}
   return''}).join(' ');
  const fill=typeof o.fill==='string'?o.fill:(o.fill&&o.fill.colorStops?o.fill.colorStops[0].color:'#064e3b');
  const idx=canvas.getObjects().indexOf(o);
  fxRemoveCompanions(o);canvas.remove(o);
  const parts=[];
  outers.sort((a,b)=>b.area-a.area).forEach((it,n)=>{
   const d=[it,...it.holes].map(r=>cmdD(r.cmds)).join(' ');
   const path=new fabric.Path(d,{fill,fillRule:'evenodd',stroke:o.stroke||null,
    strokeWidth:o.strokeWidth||0,opacity:o.opacity==null?1:o.opacity});
   const bb=path.getBoundingRect();
   path._name=(bb.width<16&&bb.height<16?'نقطہ • ':'')+(o.text||'Text').split('\n')[0].slice(0,18)+' • '+(n+1);
   canvas.insertAt(path,Math.max(0,idx+n),false);parts.push(path);
  });
  canvas.discardActiveObject();
  if(parts.length===1)canvas.setActiveObject(parts[0]);
  else canvas.setActiveObject(new fabric.ActiveSelection(parts,{canvas}));
  closeSheet();busy(false);afterChange();
  toast('Break Apart done — '+parts.length+' parts, each letter/dot moves separately');
  return parts;
 }catch(e){
  console.warn('Glyph Break Apart fallback:',e);
  busy(false);
  return breakApartRaster(o);
 }
}

async function breakApartRaster(o){
 if(!isText(o)){toast('Select text first');return}
 busy(true,'Breaking text into paths…');
 try{
  await ensureFont(o.fontFamily);
  const clone=await new Promise(res=>o.clone(c=>res(c),['_name']));
  clone.set({left:0,top:0,angle:0,flipX:false,flipY:false,fill:'#000000',stroke:null,strokeWidth:0,
   shadow:null,opacity:1,globalCompositeOperation:'source-over',styles:{}});
  const sw=Math.max(10,clone.getScaledWidth()),sh=Math.max(10,clone.getScaledHeight());
  const k=clamp(1800/Math.max(sw,sh),2,14);
  const el=clone.toCanvasElement({multiplier:k,withoutTransform:false});
  const ctx=el.getContext('2d'),W2=el.width,H2=el.height;
  const data=ctx.getImageData(0,0,W2,H2).data;
  const mask=new Uint8Array(W2*H2);
  for(let i=0;i<W2*H2;i++)mask[i]=data[i*4+3]>110?1:0;
  let polys=marchingSquares(mask,W2,H2)
   .map(p=>simplifyPoly(p,0.55))
   .filter(p=>p.length>2&&Math.abs(polyArea(p))>2.5);
  if(!polys.length)throw new Error('no contours');
  /* depth: even = outer part, odd = hole of smallest containing outer */
  const items=polys.map(p=>({p,area:Math.abs(polyArea(p)),depth:0}));
  items.forEach(it=>{items.forEach(other=>{if(other!==it&&pointInPoly(it.p[0],other.p))it.depth++})});
  const outers=items.filter(i=>i.depth%2===0);
  items.filter(i=>i.depth%2===1).forEach(hole=>{
   const parent=outers.filter(o2=>pointInPoly(hole.p[0],o2.p)).sort((a,b)=>a.area-b.area)[0];
   if(parent)(parent.holes=parent.holes||[]).push(hole.p)});
  /* map rendered px -> design coords (centre, flip, rotation) */
  const c=o.getCenterPoint(),ang=(o.angle||0)*Math.PI/180,cos=Math.cos(ang),sin=Math.sin(ang);
  const fx=o.flipX?-1:1,fy=o.flipY?-1:1;
  const toDesign=([px,py])=>{
   let x=(px/k-sw/2)*fx,y=(py/k-sh/2)*fy;
   return[c.x+x*cos-y*sin,c.y+x*sin+y*cos]};
  const fill=typeof o.fill==='string'?o.fill:(o.fill&&o.fill.colorStops?o.fill.colorStops[0].color:'#064e3b');
  const idx=canvas.getObjects().indexOf(o);
  fxRemoveCompanions(o);canvas.remove(o);
  const parts=[];
  outers.sort((a,b)=>b.area-a.area).forEach((it,n)=>{
   const rings=[it.p,...(it.holes||[])];
   const d=rings.map(ring=>{
    const pts=ring.map(toDesign);
    if(pts.length<3)return '';
    const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
    let s='M'+mid(pts[pts.length-1],pts[0]).map(v=>v.toFixed(2)).join(' ');
    pts.forEach((p,i)=>{const m=mid(p,pts[(i+1)%pts.length]);s+=' Q'+p[0].toFixed(2)+' '+p[1].toFixed(2)+' '+m[0].toFixed(2)+' '+m[1].toFixed(2)});
    return s+' Z'}).join(' ');
   const path=new fabric.Path(d,{fill,fillRule:'evenodd',stroke:o.stroke||null,
    strokeWidth:o.strokeWidth||0,opacity:o.opacity==null?1:o.opacity});
   const bb=path.getBoundingRect();
   path._name=(bb.width<14&&bb.height<14?'نقطہ • ':'')+(o.text||'Text').split('\n')[0].slice(0,18)+' • '+(n+1);
   canvas.insertAt(path,Math.max(0,idx+n),false);parts.push(path);
  });
  canvas.discardActiveObject();
  if(parts.length===1)canvas.setActiveObject(parts[0]);
  else canvas.setActiveObject(new fabric.ActiveSelection(parts,{canvas}));
  closeSheet();busy(false);afterChange();
  toast('Break Apart done — '+parts.length+' parts, each letter/dot moves separately');
  return parts;
 }catch(e){console.error('BreakApart',e);busy(false);toast('Break Apart failed for this text');return[]}
}
/* ---------- object menu (all items working) ---------- */
function objectMenu(o){
 if(!o)return;const isGroup=o.type==='group'||o.type==='activeSelection';
 const items=[
  ['delete','trash','Delete'],['duplicate','copy','Duplicate'],['opacity','opacity','Opacity'],['blend','blend','Blend'],
  ['blur','blur','Blur'],['repeat','repeat','Repeat Pattern'],['lock','lock',o._locked?'Unlock Object':'Lock Object'],
  ['selectmultiple','group','Select Multiple'],['copyobj','copy','Copy Object'],['pasteobj','paste','Paste'],['convert','image','Convert to Image'],['fliph','flipH','Flip Horizontal'],['flipv','flipV','Flip Vertical'],
  ['skew','skew','Skew'],['pivot','pivot','Pivot Point'],['mask','mask','Mask / Clip to Shape'],['shaping','shapes','Shaping — Round Corners'],
  ...(isText(o)?[['break','ungroup','Break Apart — Text to Paths'],['convertshape','path','Convert to Shape']]:[]),
  ['join','join','Join Paths'],['eraser','eraser','Vector Eraser'],['shapepath','path','Shape Path — Edit Nodes'],
   ...(o._table||/^ٹیبل/.test(o._name||'')?[['edittable','table','Edit Table Cells']]:[]),['convert3d','cube',o._3d?'Edit 3D':'Convert to 3D'],['front','front','Bring to Front'],['back','back2','Send to Back']];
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
  repeat:()=>{const objs=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++){if(!r&&!c)continue;objs.push(new Promise(res=>o.clone(cl=>{cl.set({left:o.left+c*(o.getScaledWidth()+14),top:o.top+r*(o.getScaledHeight()+14)});cl._name=nameOf(o);canvas.add(cl);res()},['_name','_3d','_3dSide','_3dFace'])))}
    Promise.all(objs).then(()=>{closeSheet();afterChange();toast('Pattern created — 9 copies')})},
  lock:()=>{o._locked=!o._locked;o.set({lockMovementX:o._locked,lockMovementY:o._locked,lockScalingX:o._locked,lockScalingY:o._locked,lockRotation:o._locked});closeSheet();afterChange();toast(o._locked?'Movement locked':'Unlocked')},
  convert:()=>convertToImage(o),fliph:()=>{o.set('flipX',!o.flipX);closeSheet();afterChange()},
  flipv:()=>{o.set('flipY',!o.flipY);closeSheet();afterChange()},skew:()=>skewSheet(o),
  pivot:()=>openSheet('Pivot Point',`<div class="align-grid">${[['left','top','Top Left'],['center','top','Top Center'],['right','top','Top Right'],['left','center','Middle Left'],['center','center','Center'],['right','center','Middle Right'],['left','bottom','Bottom Left'],['center','bottom','Bottom Center'],['right','bottom','Bottom Right']].map(([x,y,l])=>`<button data-pv="${x},${y}">${ic('pivot')}${l}</button>`).join('')}</div>`,el=>{
    el.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{const[x,y]=b.dataset.pv.split(',');const p=o.getPointByOrigin(x,y);o.set({originX:x,originY:y});o.setPositionByOrigin(p,x,y);o.setCoords();closeSheet();afterChange();toast('Pivot changed — object did not move')})},()=>objectMenu(o)),
  mask:()=>{if(o.clipPath&&o._maskClip){o.set('clipPath',null);o._maskClip=false}
    else{const clip=new fabric.Circle({radius:Math.min(o.width,o.height)/2,originX:'center',originY:'center',left:0,top:0});
     o.set('clipPath',clip);o._maskClip=true;o._shapingClip=false}
    o.dirty=true;closeSheet();afterChange();toast(o.clipPath?'Clipped to circle — mask moves with the object':'Mask removed')},
  shaping:()=>openSheet('Shaping',sliderRow('shR','Corner radius',0,90,o._cornerR||o.rx||0),el=>bindSlider(el,'shR',v=>{
    o._cornerR=v;
    if(o.type==='rect')o.set({rx:v,ry:v});
    else if(v>0){const k=Math.min(o.width,o.height)/Math.max(1,Math.min(o.getScaledWidth(),o.getScaledHeight()));
     o.set('clipPath',new fabric.Rect({width:o.width,height:o.height,rx:v*k,ry:v*k,originX:'center',originY:'center',left:0,top:0}));
     o._shapingClip=true;o._maskClip=false}
    else if(o._shapingClip){o.set('clipPath',null);o._shapingClip=false}
    o.dirty=true;afterChange()}),()=>objectMenu(o)),
  break:()=>breakApartText(o),convertshape:()=>breakApartText(o),
 selectmultiple:()=>{closeSheet();multiSelectMode()},
 copyobj:()=>{window._clipObj=o;closeSheet();toast('Copied — use Paste in Object Menu')},
 pasteobj:()=>{const src=window._clipObj;if(!src){toast('Nothing copied yet');return}
  src.clone(cl=>{cl.set({left:src.left+30,top:src.top+30});cl._name=nameOf(src);
   cl._effects=src._effects?JSON.parse(JSON.stringify(src._effects)):null;
   cl._fxBase=src._fxBase?{...src._fxBase}:null;cl._fxId=cl._effects&&cl._effects.length?uid():null;
   canvas.add(cl);canvas.setActiveObject(cl);closeSheet();
   if(cl._fxId)renderEffects(cl);else afterChange();toast('Pasted')},
   ['_name','_effect','_effects','_fxBase','_maskClip','_shapingClip','_cornerR','_table','_3d','_3dSide','_3dFace'])},
  edittable:()=>editTableSheet(o),join:joinPaths,eraser:()=>vectorEraser(o),shapepath:()=>shapePathSheet(o),convert3d:()=>convert3D(o),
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
function placeReplacementImage(o,img){
 const natW=img.width,natH=img.height;
 normalizeImageObject(img); /* trim transparent padding: box hugs art */
 const sx=o.type==='image'?(o.scaleX||1):o.getScaledWidth()/natW;
 const sy=o.type==='image'?(o.scaleY||1):o.getScaledHeight()/natH;
 img.set({scaleX:sx,scaleY:sy,angle:o.angle||0,
  flipX:o.type==='image'?!!o.flipX:false,flipY:o.type==='image'?!!o.flipY:false});
 const c=o.getCenterPoint();let cx=c.x,cy=c.y;
 const ang=(o.angle||0)*Math.PI/180,fx=o.flipX?-1:1,fy=o.flipY?-1:1;
 const shift=(dx,dy)=>{cx+=dx*Math.cos(ang)-dy*Math.sin(ang);cy+=dx*Math.sin(ang)+dy*Math.cos(ang)};
 if(o.type==='image')shift((natW/2-((o.cropX||0)+o.width/2))*sx*fx,(natH/2-((o.cropY||0)+o.height/2))*sy*fy);
 shift(((img.cropX||0)+img.width/2-natW/2)*sx*(o.type==='image'?fx:1),
       ((img.cropY||0)+img.height/2-natH/2)*sy*(o.type==='image'?fy:1));
 img.setPositionByOrigin({x:cx,y:cy},'center','center');img.setCoords();
 return img;
}
function convertToImage(o){
 const url=o.toDataURL({format:'png',multiplier:2});
 fabric.Image.fromURL(url,img=>{placeReplacementImage(o,img);img._name=nameOf(o)+' تصویر';
  canvas.remove(o);canvas.add(img);canvas.setActiveObject(img);closeSheet();afterChange();toast('Converted to image')});
}
/* ---------- Convert to 3D (v27) ----------
   Old engine cloned the object depth times and recoloured clone.fill.
   That only worked for plain text/shapes: images and SVG/groups keep their
   own colours, so the clones were same-colour ghosts and the side colour /
   presets / sliders appeared dead (Mohsin: "Convert to 3D bhi work nahi
   karta"). New engine extrudes the object's alpha silhouette in the chosen
   side colour (shape respected, transparent PNG stays shaped), groups
   [side, face, effect companions] so the box hugs the 3D result and
   move/resize/rotate/duplicate/export carry it, and every control updates
   live. Remove 3D ungroups and restores the original object. */
const D3_PRESETS={Gold:{depth:12,angle:45,side:'#92400e'},Glossy:{depth:8,angle:35,side:'#0284c7'},
 Pop:{depth:16,angle:60,side:'#db2777'},Side:{depth:14,angle:0,side:'#475569'},Block:{depth:10,angle:45,side:'#6b7280'}};
function d3Shade(hex,f){const[r,g,b]=hexRgb(hex);const m=v=>clamp(Math.round(f<0?v*(1+f):v+(255-v)*f),0,255);
 return '#'+[m(r),m(g),m(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
async function d3Silhouette(face){
 const bb=face.getBoundingRect(true,true);
 const pad=clamp(Math.round(bb.height*.28),12,90);
 const k=clamp(900/Math.max(bb.width+2*pad,bb.height+2*pad),.4,3);
 const clone=await new Promise(res=>face.clone(res,['_name','_curve','_maskClip','_shapingClip','_cornerR','_table','_svg']));
 if(face._curve)applyCurve(clone,face._curve);
 clone.set({shadow:null});clone._fxOf=null;
 clone.left+=-bb.left+pad;clone.top+=-bb.top+pad;
 const tmp=new fabric.StaticCanvas(null,{width:Math.ceil((bb.width+2*pad)*k),
  height:Math.ceil((bb.height+2*pad)*k),enableRetinaScaling:false});
 tmp.setZoom(k);tmp.add(clone);tmp.renderAll();
 const el=tmp.lowerCanvasEl;
 const sil=document.createElement('canvas');sil.width=el.width;sil.height=el.height;
 const x=sil.getContext('2d');x.drawImage(el,0,0);
 x.globalCompositeOperation='source-in';x.fillStyle='#ffffff';x.fillRect(0,0,sil.width,sil.height);
 tmp.dispose();
 return{sil,w:bb.width,h:bb.height,pad,k,tints:{}};
}
function d3Tint(cache,color){
 if(cache.tints[color])return cache.tints[color];
 const c=document.createElement('canvas');c.width=cache.sil.width;c.height=cache.sil.height;
 const x=c.getContext('2d');x.drawImage(cache.sil,0,0);
 x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,c.width,c.height);
 cache.tints={};cache.tints[color]=c;return c;
}
function d3MakeSide(face,cache,p){
 const bb=face.getBoundingRect(true,true);
 const len=Math.max(2,(p.depth||10)*2.2),rad=(p.angle||0)*Math.PI/180;
 const dx=Math.cos(rad)*len,dy=Math.sin(rad)*len,{pad,k}=cache;
 const Wd=cache.w+2*pad+Math.abs(dx),Hd=cache.h+2*pad+Math.abs(dy);
 const cv=document.createElement('canvas');
 cv.width=Math.max(2,Math.ceil(Wd*k));cv.height=Math.max(2,Math.ceil(Hd*k));
 const x=cv.getContext('2d');
 const dark=d3Tint(cache,d3Shade(p.side,-.45)),base=d3Tint(cache,p.side),light=d3Tint(cache,d3Shade(p.side,.28));
 const ox=Math.max(0,-dx),oy=Math.max(0,-dy);
 const n=clamp(Math.round(len*k/1.4),4,90);
 for(let i=n;i>=1;i--){const t=i/n;
  x.drawImage(t>.66?dark:t>.3?base:light,(ox+dx*t)*k,(oy+dy*t)*k)}
 /* alpha-trim so the side image rect = visible extrusion rect (tight box) */
 const data=x.getImageData(0,0,cv.width,cv.height).data;
 let x0=cv.width,y0=cv.height,x1=-1,y1=-1;
 for(let yy=0;yy<cv.height;yy++)for(let xx=0;xx<cv.width;xx++)
  if(data[(yy*cv.width+xx)*4+3]>8){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}
 if(x1<0){x0=0;y0=0;x1=cv.width-1;y1=cv.height-1}
 const tw=x1-x0+1,th=y1-y0+1;
 const out=document.createElement('canvas');out.width=tw;out.height=th;
 out.getContext('2d').drawImage(cv,x0,y0,tw,th,0,0,tw,th);
 const img=new fabric.Image(out);
 img.set({left:bb.left-pad-ox+x0/k,top:bb.top-pad-oy+y0/k,scaleX:1/k,scaleY:1/k,
  originX:'left',originY:'top',opacity:face.opacity==null?1:face.opacity});
 img._3dSide=true;img._name='3D side';
 return img;
}
function d3FitGroup(group,face,side,anchor){
 /* Box = visible 3D extent (side rect), not the face's own rect: a textbox
    or transparent PNG rect includes empty area the extrusion never reaches.
    Effect companions that stick out (long shadow clones) count; the bevel
    overlay image does not (its rect is the loose face rect again). */
 const rects=[{left:side.left,top:side.top,width:side.getScaledWidth(),height:side.getScaledHeight()}];
 group.getObjects().forEach(k=>{if(k!==side&&k!==face&&!(k.type==='image'&&k._name==='Effect'))
  rects.push(k.getBoundingRect(true,true))});
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 rects.forEach(r=>{x0=Math.min(x0,r.left);y0=Math.min(y0,r.top);
  x1=Math.max(x1,r.left+r.width);y1=Math.max(y1,r.top+r.height)});
 const uw=x1-x0,uh=y1-y0;
 group.getObjects().forEach(k=>{k.left+=-x0-uw/2;k.top+=-y0-uh/2;if(k.setCoords)k.setCoords()});
 group.set({width:uw,height:uh});group.dirty=true;group.setCoords();
 if(anchor){ /* face stays exactly where it was; only the box grows/shrinks */
  const c=fabric.util.transformPoint(face.getCenterPoint(),group.calcTransformMatrix());
  group.left+=anchor.x-c.x;group.top+=anchor.y-c.y;group.setCoords()}
}
function d3Remove(group){
 if(!group||group.type!=='group')return null;
 const items=group.getObjects().slice();
 const idx=canvas.getObjects().indexOf(group);
 const released=group.destroy()?items:items;
 canvas.remove(group);
 let face=null,at=Math.max(0,idx);
 released.forEach(o=>{if(o._3dSide)return;
  canvas.insertAt(o,at++,false);o.setCoords();
  if(o._3dFace||!face)face=o;});
 if(face){delete face._3dFace;canvas.setActiveObject(face);syncFxCompanions(face)}
 return face;
}
async function convert3D(o){
 if(!o)return;
 if(o._name==='Background'||o._name==='Background Image'){toast('Select a text, image or shape first — not the background');return}
 let group=null,face=o;
 if(o.type==='activeSelection')face=o.toGroup();
 if(face.type==='group'&&face._3d)group=face;
 else if(face.type==='group'&&face.getObjects().some(x=>x._name==='3D side')){
  /* repair a v26-made 3D group: strip the ghost clones, keep the real face */
  const items=face.getObjects().slice(),idx=canvas.getObjects().indexOf(face);
  const released=face.destroy()?items:items;canvas.remove(face);
  const keep=released.filter(x=>x._name!=='3D side');
  keep.forEach(x=>canvas.add(x));
  face=keep.length===1?keep[0]:new fabric.Group(keep);
  if(keep.length>1){keep.forEach(x=>canvas.remove(x));canvas.insertAt(face,Math.max(0,idx),false)}
  canvas.setActiveObject(face);
 }
 if(group)face=group.getObjects().find(x=>x._3dFace)||group.getObjects().filter(x=>!x._3dSide).pop();
 if(!face){toast('Select an object first');return}
 let p=group&&group._3d?{...group._3d}:{preset:'Block',...D3_PRESETS.Block};
 if(!p.preset)p.preset='Custom';
 busy(true,'Making 3D…');
 let cache;
 try{cache=await d3Silhouette(face)}catch(e){console.error('3D silhouette',e);busy(false);toast('3D could not be made for this object');return}
 busy(false);
 let commitTimer=null,rafPending=false;
 const commit=()=>{clearTimeout(commitTimer);commitTimer=setTimeout(()=>afterChange(),450)};
 const applySide=()=>{
  const side=d3MakeSide(face,cache,p);
  if(group){
   const anchor=fabric.util.transformPoint(face.getCenterPoint(),group.calcTransformMatrix());
   group.getObjects().filter(x=>x._3dSide).slice().forEach(x=>group.remove(x));
   group.insertAt(side,0,false);group._3d={...p};
   d3FitGroup(group,face,side,anchor);
  }else{
   const companions=face._fxId?canvas.getObjects().filter(x=>x._fxOf===face._fxId):[];
   const ordered=[...companions,face].sort((a,b)=>canvas.getObjects().indexOf(a)-canvas.getObjects().indexOf(b));
   const idx=Math.min(...ordered.map(x=>canvas.getObjects().indexOf(x)));
   const anchor=face.getCenterPoint();
   ordered.forEach(x=>canvas.remove(x));
   face._3dFace=true;
   group=new fabric.Group([side,...ordered]);
   group._name='3D '+nameOf(face);group._3d={...p};
   canvas.insertAt(group,Math.max(0,idx),false);
   d3FitGroup(group,face,side,anchor);
   sheetOwner=group;canvas.setActiveObject(group);
  }
  canvas.requestRenderAll();syncObjTools();commit();
 };
 const update=()=>{if(rafPending)return;rafPending=true;
  requestAnimationFrame(()=>{rafPending=false;applySide()})};
 if(!group)applySide(); /* tap Convert to 3D = see 3D at once, controls refine it */
 openSheet('3D Studio',`<div class="preset-row">${Object.keys(D3_PRESETS).map(n=>`<button class="preset ${n===p.preset?'on':''}" data-3dp="${n}"><span class="pbox" style="background:${D3_PRESETS[n].side}">3D</span>${n}</button>`).join('')}</div>
 ${sliderRow('d3Depth','Depth',1,30,p.depth)}${sliderRow('d3Angle','Direction angle',0,360,p.angle,'°')}
 <div class="fx-colrow"><label>Side colour</label><input type="color" id="d3Side" value="${p.side}"></div>
 <button class="big-btn" id="d3Done" style="width:100%">✓ Done — 3D applied</button>
 <button class="pill" id="d3Remove" style="width:100%;margin-top:8px">Remove 3D</button>`,el=>{
  const syncControls=()=>{
   el.querySelectorAll('[data-3dp]').forEach(b=>b.classList.toggle('on',b.dataset['3dp']===p.preset));
   const d=el.querySelector('#d3Depth'),a=el.querySelector('#d3Angle'),s=el.querySelector('#d3Side');
   if(d){d.value=p.depth;el.querySelector('#d3DepthOut').textContent=p.depth}
   if(a){a.value=p.angle;el.querySelector('#d3AngleOut').textContent=p.angle+'°'}
   if(s)s.value=p.side;
  };
  el.querySelectorAll('[data-3dp]').forEach(b=>b.onclick=()=>{
   p={preset:b.dataset['3dp'],...D3_PRESETS[b.dataset['3dp']]};syncControls();update()});
  bindSlider(el,'d3Depth',v=>{p.depth=v;p.preset='Custom';syncControls();update()});
  bindSlider(el,'d3Angle',v=>{p.angle=v;p.preset='Custom';syncControls();update()},'°');
  el.querySelector('#d3Side').oninput=e=>{p.side=e.target.value;p.preset='Custom';syncControls();update()};
  el.querySelector('#d3Done').onclick=()=>{clearTimeout(commitTimer);afterChange();closeSheet();
   toast('3D applied — Convert to 3D again to edit, Remove 3D restores the original')};
  el.querySelector('#d3Remove').onclick=()=>{clearTimeout(commitTimer);
   const f=d3Remove(group);group=null;closeSheet();afterChange();
   toast(f?'3D removed — original restored':'3D removed')};
 },()=>objectMenu(group||face));
}
function joinPaths(){
 const selPaths=sel()&&sel().type==='activeSelection'?sel().getObjects().filter(x=>x.type==='path'):[];
 const paths=selPaths;
 if(paths.length<2){toast('Select at least 2 paths first (Multi-Select or Layers ticks), then Join Paths');return}
 const d=paths.map(p=>{
  const m=p.calcTransformMatrix();
  const pts=p.path.map(seg=>{
   const out=[seg[0]];
   for(let i=1;i+1<seg.length;i+=2){
    const q=fabric.util.transformPoint({x:seg[i]-p.pathOffset.x,y:seg[i+1]-p.pathOffset.y},m);
    out.push(+q.x.toFixed(2),+q.y.toFixed(2));}
   return out.join(' ')}).join(' ');
  return pts}).join(' ');
 const fill=typeof paths[0].fill==='string'?paths[0].fill:'#065f46';
 const joined=new fabric.Path(d,{fill,stroke:paths[0].stroke,strokeWidth:paths[0].strokeWidth,fillRule:'evenodd'});
 joined._name='Joined Path';paths.forEach(p=>canvas.remove(p));canvas.add(joined);canvas.setActiveObject(joined);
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
 fabric.Image.fromURL(url,img=>{placeReplacementImage(o,img);img._name=nameOf(o);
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
 if(group&&group._svg&&group.type!=='group'&&group.type!=='activeSelection'){
  toast('This SVG is a single part — it already moves and recolours on its own');return}
 if(!group||(group.type!=='group'&&group.type!=='activeSelection')){toast('This is not a group');return}
 let items=group.getObjects().slice();
 if(group._3d)items.forEach(x=>{delete x._3dFace});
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
 const multi=o.type==='activeSelection'?o.getObjects().slice():null;
 openSheet('Align & Arrange',`
 <div class="sec-title">TEXT ALIGNMENT</div><div class="align-grid">
 ${[['right','Right'],['center','Center'],['left','Left'],['justify','Justify']].map(([v,l])=>`<button data-ta="${v}">${ic('align')}${l}</button>`).join('')}</div>
 <div class="sec-title">ALIGN</div><div class="align-grid">
 ${[['left','Left'],['hcenter','Center'],['right','Right'],['top','Top'],['vmiddle','Middle'],['bottom','Bottom']].map(([v,l])=>`<button data-al="${v}">${ic('align')}${l}</button>`).join('')}</div>
 ${multi&&multi.length>1?`<div class="sec-title">ALIGN SELECTED (${multi.length}) TO EACH OTHER</div><div class="align-grid">
 ${[['mleft','Left'],['mhcenter','Center'],['mright','Right'],['mtop','Top'],['mvmiddle','Middle'],['mbottom','Bottom'],['disth','Distribute H'],['distv','Distribute V']].map(([v,l])=>`<button data-mal="${v}">${ic('align')}${l}</button>`).join('')}</div>`:''}
 <div class="sec-title">ARRANGE</div><div class="align-grid">
 ${[['front','To Front'],['forward','Forward'],['backward','Backward'],['back','To Back']].map(([v,l])=>`<button data-ar="${v}">${ic('layers')}${l}</button>`).join('')}</div>
 <div class="sec-title">FLIP</div><div class="align-grid">
 <button data-fl="x">${ic('flipH')}Flip H</button><button data-fl="y">${ic('flipV')}Flip V</button>
 <button data-fl="rot">${ic('rotate')}Reset Rotation</button><button data-fl="center">${ic('pivot')}Center Page</button></div>`,el=>{
  el.querySelectorAll('[data-ta]').forEach(b=>b.onclick=()=>{if(isText(o)){o.set('textAlign',b.dataset.ta);afterChange()}else toast('This is not text')});
  el.querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>{const a=b.dataset.al,r=o.getBoundingRect(true,true);
   if(a==='left')o.left-=r.left;else if(a==='right')o.left+=W-r.left-r.width;else if(a==='hcenter')o.left+=W/2-r.left-r.width/2;
   else if(a==='top')o.top-=r.top;else if(a==='bottom')o.top+=H-r.top-r.height;else if(a==='vmiddle')o.top+=H/2-r.top-r.height/2;
   o.setCoords();afterChange()});
  el.querySelectorAll('[data-mal]').forEach(b=>b.onclick=()=>{if(!multi)return;const a=b.dataset.mal;
   const boxes=multi.map(x=>({x,b:x.getBoundingRect(true,true)}));
   const minX=Math.min(...boxes.map(v=>v.b.left)),maxX=Math.max(...boxes.map(v=>v.b.left+v.b.width));
   const minY=Math.min(...boxes.map(v=>v.b.top)),maxY=Math.max(...boxes.map(v=>v.b.top+v.b.height));
   boxes.forEach(({x,b:bb})=>{let dx=0,dy=0;
    if(a==='mleft')dx=minX-bb.left;else if(a==='mright')dx=maxX-(bb.left+bb.width);
    else if(a==='mhcenter')dx=(minX+maxX)/2-(bb.left+bb.width/2);
    else if(a==='mtop')dy=minY-bb.top;else if(a==='mbottom')dy=maxY-(bb.top+bb.height);
    else if(a==='mvmiddle')dy=(minY+maxY)/2-(bb.top+bb.height/2);
    x.set({left:x.left+dx,top:x.top+dy});x.setCoords()});
   if(a==='disth'||a==='distv'){const horiz=a==='disth';
    const sorted=boxes.slice().sort((u,v)=>horiz?u.b.left-v.b.left:u.b.top-v.b.top);
    const start=horiz?minX:minY,end=horiz?maxX:maxY;
    const total=sorted.reduce((t,v)=>t+(horiz?v.b.width:v.b.height),0);
    const gap=sorted.length>1?(end-start-total)/(sorted.length-1):0;let cur=start;
    sorted.forEach(({x,b:bb})=>{const d=cur-(horiz?bb.left:bb.top);
     x.set(horiz?{left:x.left+d}:{top:x.top+d});x.setCoords();cur+=(horiz?bb.width:bb.height)+gap});}
   canvas.requestRenderAll();afterChange();toast('Objects aligned')});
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
  <div id="mvSliderBox" ${showSliders?'':'hidden'}>${sliderRow('mvTop','TOP',-200,Math.max(600,H),Math.round(o.getBoundingRect(true,true).top))}${sliderRow('mvLeft','LEFT',-200,Math.max(600,W),Math.round(o.getBoundingRect(true,true).left))}</div>`,el=>{
  const nudge=(x,y)=>{if(x===0&&y===0){centerObj(o)}else{o.left+=x*step;o.top+=y*step}o.setCoords();afterChange();
   const t=el.querySelector('#mvTop'),l=el.querySelector('#mvLeft'),bb=o.getBoundingRect(true,true);
   if(t){t.value=Math.round(bb.top);t.nextElementSibling.textContent=Math.round(bb.top)}
   if(l){l.value=Math.round(bb.left);l.nextElementSibling.textContent=Math.round(bb.left)}};
  el.querySelectorAll('[data-mv]').forEach(b=>{const[x,y]=b.dataset.mv.split(',').map(Number);let timer=null,rep=null;
   const stop=()=>{clearTimeout(timer);clearInterval(rep);timer=rep=null};
   b.addEventListener('pointerdown',e=>{e.preventDefault();nudge(x,y);
    timer=setTimeout(()=>{rep=setInterval(()=>nudge(x,y),90)},380)});
   ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop));});
  el.querySelectorAll('[data-mvr]').forEach(b=>b.onclick=()=>{o.rotate((o.angle||0)+ +b.dataset.mvr);o.setCoords();afterChange()});
  el.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{step=+b.dataset.step;render()});
  el.querySelector('#mvSliders').onclick=()=>{showSliders=!showSliders;render()};
  bindSlider(el,'mvTop',v=>{o.top+=v-o.getBoundingRect(true,true).top;o.setCoords();afterChange()});
  bindSlider(el,'mvLeft',v=>{o.left+=v-o.getBoundingRect(true,true).left;o.setCoords();afterChange()});
 });
 render();
}
/* ---------- layers panel ---------- */
let layerQuery='';
function layersPanel(){
 /* v26: opening Layers reveals the canvas-selected layer. If the active
    filter would hide the selected row, clear the filter so it shows. */
 const o=sel();
 if(o&&layerQuery){
  const objs=o.type==='activeSelection'?o.getObjects():[o];
  const visible=objs.some(x=>x.type===layerQuery||nameOf(x).toLowerCase().includes(layerQuery));
  if(!visible)layerQuery='';
 }
 $('#layersPanel').hidden=false;renderLayers(true);
}
const _layerThumbCache=new WeakMap();
function layerThumb(o){
 const key=[o.type,o.text||'',typeof o.fill==='string'?o.fill:'',o.stroke||'',o.fontFamily||'',
  o.type==='image'?(o.src||'').length:'',Math.round(o.width||0),Math.round(o.height||0),
  o.getObjects?o.getObjects().length:'',o.visible].join('|');
 const hit=_layerThumbCache.get(o);
 if(hit&&hit.key===key)return hit.html;
 let html;
 try{html=`<img src="${o.toDataURL({format:'png',multiplier:.18})}" alt="" loading="lazy" decoding="async">`}
 catch(e){html=esc(nameOf(o).slice(0,2))}
 _layerThumbCache.set(o,{key,html});return html;
}
function layerType(o){return {textbox:'Text',text:'Text',path:'Path',group:'Group',image:'Image',rect:'Shape',circle:'Shape',triangle:'Shape',line:'Line',polygon:'Shape',polyline:'Path'}[o.type]||o.type}
function renderLayers(reveal){
 const _prevList=$('#layersList'),_prevScroll=_prevList?_prevList.scrollTop:0;
 const objs=canvas.getObjects().filter(o=>!o._fxOf).slice().reverse();
 const list=objs.filter(o=>!layerQuery||o.type===layerQuery||nameOf(o).toLowerCase().includes(layerQuery));
 const _idx=new Map(canvas.getObjects().map((o,i)=>[o,i]));
 const hideable=objs.filter(o=>o.selectable!==false);const allHidden=hideable.length&&hideable.every(o=>!o.visible);
 const _cur=sel();
 const canGroup=!!(_cur&&_cur.type==='activeSelection'&&_cur.getObjects().length>=2);
 const canUngroup=!!(_cur&&(_cur.type==='group'||_cur._svg));
 $('#layersPanel').innerHTML=`
 <div class="layers-head"><button id="lpDrag" title="Drag panel" aria-label="Drag panel">${ic('move')}</button><b>Layers</b><span class="count">${objs.length}</span>
 <button id="lpClose" title="Close" aria-label="Close">${ic('x')}</button></div>
 <div class="layers-actions">
  <button id="lpFilter" class="${layerQuery?'on':''}">${ic('filter')}<span>FILTER</span></button>
  <button id="lpLockAll">${ic('lock')}<span>LOCK ALL</span></button>
  <button id="lpHideAll">${ic(allHidden?'eye':'eyeOff')}<span>${allHidden?'SHOW ALL':'HIDE ALL'}</span></button>
  <button id="lpSelAll">${ic('check')}<span>SELECT ALL</span></button>
  <button id="lpGroup" class="${canGroup||canUngroup?'on':'off'}" aria-disabled="${!(canGroup||canUngroup)}"
   title="${canGroup?'Group selected layers':canUngroup?'Ungroup selected group':'Tick 2+ layers to group, or select a group to ungroup'}">${ic(canUngroup&&!canGroup?'ungroup':'group')}<span>${canUngroup&&!canGroup?'UNGROUP':'GROUP'}</span></button></div>
 <div id="layersList">${list.map(o=>{const i=_idx.get(o);const active=sel()===o||(sel()&&sel().type==='activeSelection'&&sel().getObjects().includes(o));
  return`<div class="layer-row ${active?'sel':''} ${o.visible?'':'hidden-layer'}" data-layer="${i}">
   <button class="layer-grip" data-grip title="Drag to reorder" aria-label="Drag to reorder">${ic('grip')}</button>
   <span class="layer-thumb" data-lthumb="${i}">${_layerThumbCache.has(o)?layerThumb(o):esc(layerType(o).slice(0,2))}</span>
   <span class="layer-name">${esc(layerType(o))}</span>
   <button class="layer-ic ${o._locked?'on':''}" data-act="lock" title="${o._locked?'Unlock':'Lock'}">${ic(o._locked?'lock':'unlock')}</button>
   <button class="layer-ic ${o.visible?'':'on'}" data-act="eye" title="${o.visible?'Hide':'Show'}">${ic(o.visible?'eye':'eyeOff')}</button>
   <button class="layer-check ${active?'on':''}" data-act="check" title="Select" aria-label="Select layer">${active?ic('check'):''}</button></div>`}).join('')||'<p class="sub" style="padding:14px">No layers.</p>'}
 </div>`;
 const el=$('#layersPanel');makeDraggable(el,el.querySelector('#lpDrag'));
 {const list=el.querySelector('#layersList'),row=list&&list.querySelector('.layer-row.sel');
  if(list){
   if(row){
    const rowTop=row.offsetTop,rowH=row.offsetHeight||63;
    const outside=rowTop<_prevScroll||rowTop+rowH>_prevScroll+list.clientHeight;
    /* open: centre the selected row; selection change while open: only
       scroll when the row is out of view, never yank a visible list */
    list.scrollTop=(reveal||outside)?Math.max(0,rowTop-(list.clientHeight-rowH)/2):_prevScroll;
   }else list.scrollTop=reveal?0:_prevScroll;
  }}
 try{const io=new IntersectionObserver(es=>{es.forEach(en=>{if(!en.isIntersecting)return;io.unobserve(en.target);
   const o=canvas.getObjects()[+en.target.dataset.lthumb];if(o)en.target.innerHTML=layerThumb(o)})},{root:el,rootMargin:'160px'});
  el.querySelectorAll('[data-lthumb]').forEach(t=>io.observe(t))}catch(e){}
 el.querySelector('#lpClose').onclick=()=>el.hidden=true;
 el.querySelector('#lpFilter').onclick=()=>{const types=['','textbox','path','image','group','rect'];
  const cur=types.indexOf(layerQuery);layerQuery=types[(cur+1)%types.length];
  renderLayers();toast(layerQuery?'Showing: '+layerQuery:'Showing all layers')};
 el.querySelector('#lpLockAll').onclick=()=>{const unlock=objs.length&&objs.every(o=>o._locked);
  canvas.getObjects().forEach(o=>{o._locked=!unlock;o.set({lockMovementX:!unlock,lockMovementY:!unlock,lockScalingX:!unlock,lockScalingY:!unlock,lockRotation:!unlock})});
  renderLayers();afterChange();toast(unlock?'All unlocked':'All locked')};
 el.querySelector('#lpHideAll').onclick=()=>{canvas.getObjects().forEach(o=>{if(o.selectable!==false)o.visible=allHidden});
  if(!allHidden)canvas.discardActiveObject();renderLayers();afterChange();toast(allHidden?'All shown':'All hidden')};
 el.querySelector('#lpSelAll').onclick=()=>{const all=canvas.getObjects().filter(o=>o.selectable!==false&&o.visible);
  if(all.length){canvas.setActiveObject(new fabric.ActiveSelection(all,{canvas}));canvas.requestRenderAll();syncToolbar()}renderLayers()};
 el.querySelector('#lpGroup').onclick=()=>{
  const cur=sel();
  if(cur&&cur.type==='activeSelection'&&cur.getObjects().length>=2){
   const g=cur.toGroup();g._name='Group';tightenGroup(g,false);
   canvas.setActiveObject(g);g.setCoords();canvas.requestRenderAll();
   afterChange();renderLayers(true);toast('Grouped — '+g.getObjects().length+' layers in one group');
  }else if(cur&&(cur.type==='group'||cur._svg)){
   ungroupObject(cur,false);renderLayers(true);
  }else toast('Tick 2+ layers to GROUP, or select a group layer to UNGROUP');
 };
 el.querySelectorAll('[data-layer]').forEach(row=>{
  const o=canvas.getObjects()[+row.dataset.layer];
  const grip=row.querySelector('[data-grip]');
  grip.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();grip.setPointerCapture(e.pointerId);
   const rows=[...el.querySelectorAll('[data-layer]')];const startY=e.clientY;let target=null;
   row.classList.add('dragging');
   const startIdx=rows.indexOf(row),rowH=row.offsetHeight||68;
   const move=ev=>{const dy=ev.clientY-startY;row.style.transform=`translateY(${dy}px)`;row.style.zIndex=5;
     const idx=Math.max(0,Math.min(rows.length-1,startIdx+Math.round(dy/rowH)));
     target=idx===startIdx?null:rows[idx];
     rows.forEach(r=>r.classList.toggle('drop',r===target))};
   const up=()=>{grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',up);
     row.classList.remove('dragging');row.style.transform='';rows.forEach(r=>r.classList.remove('drop'));
     if(target){const t=canvas.getObjects()[+target.dataset.layer];
       /* list is top-first: dropping on a row puts dragged just above it in canvas order */
       o.moveTo(canvas.getObjects().indexOf(t));canvas.requestRenderAll();afterChange();toast('Layer moved')}
     renderLayers()};
   grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',up)});
  row.onclick=e=>{
   const act=e.target.closest('[data-act]')?.dataset.act;
   if(e.target.closest('[data-grip]'))return;
   else if(act==='eye'){o.visible=!o.visible;if(!o.visible&&sel()===o)canvas.discardActiveObject()}
   else if(act==='lock'){o._locked=!o._locked;o.set({lockMovementX:o._locked,lockMovementY:o._locked,lockScalingX:o._locked,lockScalingY:o._locked,lockRotation:o._locked})}
   else if(act==='check'){
     const cur=sel();
     if(cur&&cur.type==='activeSelection'){const set=cur.getObjects().slice();
       const next=set.includes(o)?set.filter(x=>x!==o):[...set,o];
       canvas.discardActiveObject();
       if(next.length===1)canvas.setActiveObject(next[0]);
       else if(next.length)canvas.setActiveObject(new fabric.ActiveSelection(next,{canvas}));}
     else if(cur&&cur!==o)canvas.setActiveObject(new fabric.ActiveSelection([cur,o],{canvas}));
     else if(cur===o)canvas.discardActiveObject();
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
   <button data-page="${i}" style="width:100%"><span class="prev">${p.thumb?`<img src="${p.thumb}" style="width:64px;max-height:58px;object-fit:contain;border:2px solid #c9a227;border-radius:6px">`:`<span style="display:block;width:64px;height:${Math.round(64*p.h/p.w)}px;max-height:58px;background:${typeof p.bg==='string'?p.bg:'#fff'};border:2px solid #c9a227;border-radius:6px;margin:auto"></span>`}</span>
   <small>${esc(p.name)}<br>${p.w}×${p.h}</small></button>
   <div class="row wrap"><button class="pill" data-pdup="${i}">Duplicate</button><button class="pill" data-prename="${i}">Rename</button>
   <button class="pill" data-pup="${i}">↑</button><button class="pill" data-pdown="${i}">↓</button><button class="pill" data-pdel="${i}">Delete</button></div>
  </div>`).join('')}</div>
 <button class="big-btn" id="pgAdd" style="width:100%;margin-top:14px">＋ New Page</button>
 <div class="sec-title">Add page from My Designs</div>
 <div class="row wrap">${myDesigns().slice(0,12).map(d=>`<button class="pill" data-pgfrom="${d.id}">${esc(d.name)}</button>`).join('')||'<p class="sub">No saved designs yet.</p>'}</div>
 <div class="sec-title">Page size</div><div class="ratio-row">${SIZES.map(s=>`<button class="chip" data-pgsize="${s[1]}x${s[2]}">${s[0]}</button>`).join('')}</div>
 <div class="sec-title">Background colour</div>${swatchesHTML(typeof canvas.backgroundColor==='string'?canvas.backgroundColor:'#ffffff')}`,el=>{
  el.querySelectorAll('[data-page]').forEach(b=>b.onclick=async()=>{stashPage();await loadPage(+b.dataset.page);pushHistory(true);closeSheet();toast(pages[pageIdx].name+' opened')});
  el.querySelectorAll('[data-pdup]').forEach(b=>b.onclick=()=>{stashPage();const p=JSON.parse(JSON.stringify(pages[+b.dataset.pdup]));p.name+=' copy';pages.splice(+b.dataset.pdup+1,0,p);afterChange();pagesSheet()});
  el.querySelectorAll('[data-pdel]').forEach(b=>b.onclick=async()=>{if(pages.length===1){toast('The last page cannot be deleted');return}
   const di=+b.dataset.pdel;pages.splice(di,1);if(di<pageIdx)pageIdx--;if(pageIdx>=pages.length)pageIdx=pages.length-1;
   await loadPage(pageIdx);pushHistory(true);autosave();pagesSheet()});
  el.querySelectorAll('[data-prename]').forEach(b=>b.onclick=()=>promptModal('Rename Page','Page name',pages[+b.dataset.prename].name,v=>{pages[+b.dataset.prename].name=v;autosave();pagesSheet()}));
  const movePage=(i,d)=>{const j=i+d;if(j<0||j>=pages.length)return;stashPage();[pages[i],pages[j]]=[pages[j],pages[i]];
   if(pageIdx===i)pageIdx=j;else if(pageIdx===j)pageIdx=i;pushHistory(true);autosave();pagesSheet()};
  el.querySelectorAll('[data-pup]').forEach(b=>b.onclick=()=>movePage(+b.dataset.pup,-1));
  el.querySelectorAll('[data-pdown]').forEach(b=>b.onclick=()=>movePage(+b.dataset.pdown,1));
  el.querySelectorAll('[data-pgfrom]').forEach(b=>b.onclick=async()=>{const d=myDesigns().find(x=>x.id===b.dataset.pgfrom);
   if(!d||!d.data||!d.data.pages||!d.data.pages[0])return;stashPage();
   const src=JSON.parse(JSON.stringify(d.data.pages[0]));src.name=d.name;pages.push(src);
   await loadPage(pages.length-1);pushHistory(true);closeSheet();toast('Page added from '+d.name)});
  el.querySelector('#pgAdd').onclick=async()=>{stashPage();pages.push({name:'Page '+(pages.length+1),w:W,h:H,bg:'#ffffff',json:{background:'#ffffff',objects:[bgRect(W,H,'#ffffff')]}});
   await loadPage(pages.length-1);pushHistory(true);closeSheet();toast('New page added')};
  el.querySelectorAll('[data-pgsize]').forEach(b=>b.onclick=()=>{const[w,h]=b.dataset.pgsize.split('x').map(Number);setSize(w,h);afterChange();toast('Size '+w+'×'+h)});
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{setPageBg(b.dataset.color);afterChange()});
  el.querySelector('#colorPick').oninput=e=>{setPageBg(e.target.value);afterChange()};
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
 <label class="check-row"><input type="checkbox" id="rpScale" checked> Scale design contents to new size</label>
 <button class="big-btn" id="rpApply" style="width:100%">Apply Size</button>
 <div class="sec-title">More Sizes</div><div class="ratio-row">${SIZES.map(s=>`<button class="chip" data-ms="${s[1]}x${s[2]}">${s[0]} ${s[1]}×${s[2]}</button>`).join('')}</div>`,el=>{
  const conv=v=>unit==='in'?Math.round(v*150):unit==='cm'?Math.round(v*59):Math.round(v);
  el.querySelector('#rpLock').onclick=()=>{w=+el.querySelector('#rpW').value;h=+el.querySelector('#rpH').value;lock=!lock;render()};
  el.querySelector('#rpUnit').onchange=e=>{const px=v=>unit==='in'?v*150:unit==='cm'?v*59:v;
   const pw=px(+el.querySelector('#rpW').value),ph=px(+el.querySelector('#rpH').value);unit=e.target.value;
   const f=unit==='in'?150:unit==='cm'?59:1;w=Math.round(pw/f*100)/100;h=Math.round(ph/f*100)/100;render()};
  el.querySelector('#rpW').oninput=e=>{if(lock)el.querySelector('#rpH').value=Math.round(+e.target.value*H/W)};
  el.querySelector('#rpH').oninput=e=>{if(lock)el.querySelector('#rpW').value=Math.round(+e.target.value*W/H)};
  el.querySelectorAll('[data-ratio]').forEach(b=>b.onclick=()=>{const[a,bb]=b.dataset.ratio.split(':').map(Number);
   if(a===595){w=595;h=842}else{w=720;h=Math.round(720*bb/a)}render()});
  el.querySelector('#rpSwap').onclick=()=>{w=+el.querySelector('#rpH').value;h=+el.querySelector('#rpW').value;render()};
  el.querySelector('#rpApply').onclick=()=>{const nw=clamp(conv(+el.querySelector('#rpW').value),50,4000),nh=clamp(conv(+el.querySelector('#rpH').value),50,4000);
   if(el.querySelector('#rpScale').checked){const sx=nw/W,sy=nh/H;
    canvas.getObjects().forEach(o=>{o.set({left:o.left*sx,top:o.top*sy,scaleX:(o.scaleX||1)*sx,scaleY:(o.scaleY||1)*sy});o.setCoords()})}
   setSize(nw,nh);rememberSize(nw,nh);closeSheet();afterChange();toast('Size set to '+nw+'×'+nh)};
  el.querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>{const[a,bb]=b.dataset.ms.split('x').map(Number);setSize(a,bb);closeSheet();afterChange()});
 });
 render();
}
function pageColorsSheet(){
 openSheet('Page Colors',`<div class="sec-title">Colour</div>${swatchesHTML('#ffffff')}
 <div class="sec-title">Gradient</div><div class="preset-row">${GRADIENTS.map((g,i)=>`<button class="preset" data-pg="${i}"><span class="pbox" style="background:linear-gradient(135deg,${g[0]},${g[1]})"></span></button>`).join('')}</div>`,el=>{
  const setBg=v=>{removeBgImage();canvas.backgroundColor=v;const bg=canvas.getObjects().find(o=>o._name==='Background'&&o.selectable===false);if(bg){bg.visible=true;bg.set('fill',v)}afterChange()};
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
 ${fxSelect('setFold','Fold Pattern',[['none','None'],['1/2','1/2'],['1/3','1/3'],['1/4','1/4'],['all','All']],settings.foldPattern||'none')}
 ${sliderRow('setHandle','Handle Size',8,26,settings.handle)}${sliderRow('setPad','Selection Padding',0,20,settings.selPad)}
 <button class="menu-item" id="setOptimize">${ic('image')}Optimize Images — smaller file</button>`,el=>{
  el.querySelector('#setFold').onchange=e=>{settings.foldPattern=e.target.value;settings.fold=e.target.value!=='none';saveSettings();syncOverlays(true)};
  el.querySelector('#setOptimize').onclick=async()=>{let n=0;
   for(const o of canvas.getObjects().filter(o=>o.type==='image')){
    const nat=imgNatural(o);if(!nat||Math.max(nat.w,nat.h)<=1200)continue;
    const sc=1200/Math.max(nat.w,nat.h);
    const cv=document.createElement('canvas');cv.width=Math.round(nat.w*sc);cv.height=Math.round(nat.h*sc);
    cv.getContext('2d').drawImage(nat.el,0,0,cv.width,cv.height);
    await new Promise(res=>o.setSrc(cv.toDataURL('image/webp',.9),()=>{
     o.set({width:o.width*sc,height:o.height*sc,cropX:(o.cropX||0)*sc,cropY:(o.cropY||0)*sc,
      scaleX:(o.scaleX||1)/sc,scaleY:(o.scaleY||1)/sc});o.setCoords();
     if(o.filters&&o.filters.length)o.applyFilters();res()}));
    n++}
   afterChange();toast(n?n+' image(s) optimized — same size on canvas, smaller file':'Images already optimized')};
  el.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{const k=b.dataset.set;settings[k]=!settings[k];if(k==='fold')settings.foldPattern=settings.fold?'1/2':'none';saveSettings();applyCanvasSettings();canvasSettingsSheet();
   toast(b.textContent.trim().split('—')[0]+(settings[k]?' on':' off'))});
  bindSlider(el,'setHandle',v=>{settings.handle=v;saveSettings();applyCanvasSettings()});
  bindSlider(el,'setPad',v=>{settings.selPad=v;saveSettings();applyCanvasSettings()});
 });
}
let _ovGeo=null,_ovSig='';
function syncOverlays(force){
 const wrap=$('#stageWrap');if(!wrap||!canvas)return;
 let ov=$('#canvasOverlays');
 if(!ov){ov=document.createElement('div');ov.id='canvasOverlays';wrap.appendChild(ov)}
 const sig=[settings.guides,settings.rulers,settings.distances,settings.foldPattern,settings.fold].join('|');
 if(force||!_ovGeo||sig!==_ovSig){
  _ovSig=sig;
  const st=$('#stage').getBoundingClientRect(),wr=wrap.getBoundingClientRect();
  _ovGeo={x0:st.left-wr.left,y0:st.top-wr.top,w:st.width,h:st.height,ww:wr.width};
  const {x0,y0,w,h}=_ovGeo;let html='';
  if(settings.guides)html+=`<i class="ov-guide-v" style="left:${x0+w/2}px;top:${y0}px;height:${h}px"></i><i class="ov-guide-h" style="top:${y0+h/2}px;left:${x0}px;width:${w}px"></i>`;
  const folds={none:0,'1/2':2,'1/3':3,'1/4':4,all:4}[settings.foldPattern||(settings.fold?'1/2':'none')]||0;
  for(let i=1;i<folds;i++)html+=`<i class="ov-fold" style="left:${x0+w*i/folds}px;top:${y0}px;height:${h}px"></i>`;
  if(settings.rulers){html+=`<div class="ov-ruler-x" style="left:${x0}px;top:${Math.max(0,y0-18)}px;width:${w}px"></div><div class="ov-ruler-y" style="top:${y0}px;left:${Math.max(0,x0-18)}px;height:${h}px"></div>`}
  html+='<span class="ov-dist" id="ovDist" hidden></span>';
  ov.innerHTML=html;
 }
 const dist=ov.querySelector('#ovDist');if(!dist)return;
 const o=sel();
 if(settings.distances&&o){const r=o.getBoundingRect(true,true),{x0,y0}=_ovGeo;
  dist.hidden=false;
  dist.style.left=clamp(x0+r.left*zoom,2,Math.max(2,_ovGeo.ww-160))+'px';dist.style.top=Math.max(2,y0+r.top*zoom-20)+'px';
  const txt=`←${Math.round(r.left)} ↑${Math.round(r.top)} →${Math.round(W-r.left-r.width)} ↓${Math.round(H-r.top-r.height)}`;
  if(dist.textContent!==txt)dist.textContent=txt;
 }else dist.hidden=true;
}
function applyCanvasSettings(){
 $('#stageWrap').style.backgroundImage=settings.grid?'':'none';
 canvas.getObjects().forEach(o=>o.set({cornerSize:settings.handle,padding:settings.selPad,borderColor:'#7c3aed',cornerColor:'#fff',cornerStrokeColor:'#7c3aed',cornerStyle:'circle',transparentCorners:false}));
 canvas.requestRenderAll();syncOverlays(true);
}
/* ---------- tools / table / draw / pen ---------- */
function toolsSheet(){
 const o=sel();
 openSheet('Tools',`<div class="add-grid">
 ${[['eyedrop','color','Eyedropper'],['crop','crop','Crop Image'],['removebg','eraser','Remove BG'],['filters','filter','Image Filters'],
 ['flip','flipH','Flip'],['rotate','rotate','Rotate'],['opacity','opacity','Opacity'],['blend','blend','Blend'],
 ['selectmultiple','group','Select Multiple'],['copyobj','copy','Copy Object'],['pasteobj','paste','Paste'],['convert','image','Convert to Image'],['repeat','repeat','Repeat Pattern'],['grid','grid','Grid Settings'],['align','align','Align']]
 .map(([a,i,l],ix)=>`<button class="add-item" data-tool2="${a}"><span class="add-ic" style="background:${['#db2777','#2563eb','#0891b2','#7c3aed','#0d9488','#ea580c','#475569','#c026d3','#0a7a5c','#b45309','#2563eb','#334155','#16a34a','#0891b2','#7c3aed'][ix%15]}14;color:${['#db2777','#2563eb','#0891b2','#7c3aed','#0d9488','#ea580c','#475569','#c026d3','#0a7a5c','#b45309','#2563eb','#334155','#16a34a','#0891b2','#7c3aed'][ix%15]};border:1px solid ${['#db2777','#2563eb','#0891b2','#7c3aed','#0d9488','#ea580c','#475569','#c026d3','#0a7a5c','#b45309','#2563eb','#334155','#16a34a','#0891b2','#7c3aed'][ix%15]}2e">${ic(i)}</span>${l}</button>`).join('')}</div>`,el=>{
  el.querySelectorAll('[data-tool2]').forEach(b=>b.onclick=()=>{
   const a=b.dataset.tool2;
   if(a==='eyedrop'){closeSheet();eyedropperMode(c=>{rememberColor(c);if(o)o.set('fill',c),afterChange();toast('Colour: '+c)})}
   else if(a==='grid')canvasSettingsSheet();
   else if(a==='align')alignSheet();
   else if(a==='pasteobj')objectAction('pasteobj',o);
   else if(!o)toast('Select an object first');
   else if(a==='crop')cropSheet(o);else if(a==='removebg')removeBg(o);else if(a==='filters')filtersSheet(o);
   else if(a==='flip'){o.set('flipX',!o.flipX);afterChange()}else if(a==='rotate'){o.rotate(((o.angle||0)+90)%360);afterChange()}
   else if(a==='opacity')opacitySheet(o);else if(a==='blend')blendSheet(o);
   else if(a==='convert')convertToImage(o);else if(a==='repeat')objectAction('repeat',o);
   else if(a==='selectmultiple'){closeSheet();multiSelectMode()}
   else if(a==='copyobj')objectAction('copyobj',o);
  });
 },addNewSheet);
}
function cropSheet(o){
 if(o.type!=='image'){toast('Crop works on images only');return}
 const nat=imgNatural(o)||{w:o.width,h:o.height};
 const pc=(v,t)=>clamp(Math.round(v/t*100),0,100);
 openSheet('Crop Image',sliderRow('crW','Width %',10,100,pc(o.width,nat.w))+sliderRow('crH','Height %',10,100,pc(o.height,nat.h))+sliderRow('crX','From left',0,80,pc(o.cropX||0,nat.w))+sliderRow('crY','From top',0,80,pc(o.cropY||0,nat.h)),el=>{
  const ow=nat.w,oh=nat.h;
  const apply=()=>{const w=+el.querySelector('#crW').value/100,h=+el.querySelector('#crH').value/100,
   x=+el.querySelector('#crX').value/100,y=+el.querySelector('#crY').value/100;
   o.set({cropX:ow*x,cropY:oh*y,width:ow*Math.min(w,1-x),height:oh*Math.min(h,1-y)});o.setCoords();afterChange()};
  ['crW','crH','crX','crY'].forEach(id=>bindSlider(el,id,apply,'%'));
 },toolsSheet);
}
function removeBg(o){
 if(o.type!=='image'){toast('Remove BG works on images only');return}
 busy(true,'Removing background…');
 const img=o.getElement(),c=document.createElement('canvas');
 c.width=img.naturalWidth||img.width||0;c.height=img.naturalHeight||img.height||0;
 if(!c.width||!c.height){busy(false);toast('Could not read this image');return}
 const x=c.getContext('2d');x.drawImage(img,0,0);
 const d=x.getImageData(0,0,c.width,c.height),px=d.data;
 const corners=[[0,0],[c.width-1,0],[0,c.height-1],[c.width-1,c.height-1]].map(([a,b])=>{const i=(b*c.width+a)*4;return[px[i],px[i+1],px[i+2]]});
 const avg=[0,1,2].map(k=>corners.reduce((s,v)=>s+v[k],0)/4);
 for(let i=0;i<px.length;i+=4){const dist=Math.hypot(px[i]-avg[0],px[i+1]-avg[1],px[i+2]-avg[2]);
  if(dist<52)px[i+3]=0;else if(dist<92)px[i+3]=Math.round(255*(dist-52)/40)}
 x.putImageData(d,0,0);
 fabric.Image.fromURL(c.toDataURL(),ni=>{placeReplacementImage(o,ni);ni._name=nameOf(o);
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
    const g=new fabric.Group(objs);g._name='ٹیبل '+rows+'×'+cols;g._table={rows,cols,bg,accent};addObject(g,'Table added — Object Menu > Edit Table Cells');
   };
  },addNewSheet);
 render();
}
function stopDraw(){if(canvas){canvas.isDrawingMode=false}}
function drawSheet(){
 closeSheet();canvas.isDrawingMode=true;
 if(!canvas._drawMarkBound){canvas._drawMarkBound=true;
  canvas.on('path:created',e=>{if(e.path&&!e.path._name)e.path._name='Drawing'})}
 let brush='pencil',color='#065f46',size=6,opacity=100;
 const makeBrush=()=>{
  const B={pencil:fabric.PencilBrush,marker:fabric.PencilBrush,spray:fabric.SprayBrush,circle:fabric.CircleBrush,pattern:fabric.PatternBrush}[brush]||fabric.PencilBrush;
  canvas.freeDrawingBrush=new B(canvas);
  canvas.freeDrawingBrush.width=brush==='marker'?Math.max(size,18):size;
  if(brush==='pattern'){const pc=document.createElement('canvas');pc.width=pc.height=24;
   const px=pc.getContext('2d');px.fillStyle=color;px.beginPath();px.arc(6,6,4,0,7);px.arc(18,18,4,0,7);px.fill();
   canvas.freeDrawingBrush.source=pc}
  if(brush==='eraser'&&canvas.freeDrawingBrush.createPath){
   const orig=canvas.freeDrawingBrush.createPath.bind(canvas.freeDrawingBrush);
   canvas.freeDrawingBrush.createPath=pathData=>{const pth=orig(pathData);
    pth.globalCompositeOperation='destination-out';pth.selectable=false;pth.evented=false;pth._name='مٹایا ہوا';return pth}}
  const hex=color.replace('#',''),r=parseInt(hex.slice(0,2),16),g=parseInt(hex.slice(2,4),16),b=parseInt(hex.slice(4,6),16);
  canvas.freeDrawingBrush.color=brush==='eraser'?'rgba(0,0,0,1)':`rgba(${r},${g},${b},${(brush==='marker'?.5:1)*opacity/100})`;
  if(canvas.freeDrawingBrush.decimate!=null)canvas.freeDrawingBrush.decimate=2;
 };
 makeBrush();
 const render=()=>openSheet('Draw',`<div class="sec-title">Brush</div><div class="row wrap">
 ${[['pencil','Pencil'],['marker','Marker'],['spray','Spray'],['circle','Circles'],['pattern','Pattern'],['eraser','Eraser']].map(([v,l])=>`<button class="pill ${brush===v?'gold':''}" data-brush="${v}">${l}</button>`).join('')}</div>
 <div class="sec-title">Colour</div>${swatchesHTML(color)}
 ${sliderRow('drSize','Brush size',1,80,size)}${sliderRow('drOp','Opacity',10,100,opacity,'%')}
 <div class="row wrap"><button class="pill" id="drClear">Clear</button><button class="big-btn" id="drDone" style="flex:1">✓ DONE</button></div>`,el=>{
  el.querySelectorAll('[data-brush]').forEach(b=>b.onclick=()=>{brush=b.dataset.brush;makeBrush();render()});
  el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{color=b.dataset.color;makeBrush()});
  el.querySelector('#colorPick').oninput=e=>{color=e.target.value;makeBrush()};
  bindSlider(el,'drSize',v=>{size=v;makeBrush()});bindSlider(el,'drOp',v=>{opacity=v;makeBrush()},'%');
  el.querySelector('#drClear').onclick=()=>{canvas.getObjects().filter(o=>o._name==='Drawing').forEach(o=>canvas.remove(o));canvas.requestRenderAll();toast('Drawing cleared')};
  el.querySelector('#drDone').onclick=()=>{stopDraw();closeSheet();afterChange();toast('Drawing done')};
 });
 render();
}
function penSheet(){
 closeSheet();const pts=[];let mode='curve',closed=false;
 toast('Tap to add points. Drag a gold point to move it (waypoint editing).');
 const dots=[];
 const drawDots=()=>{dots.forEach(d=>canvas.remove(d));dots.length=0;
  pts.forEach((p,i)=>{const c=new fabric.Circle({left:p.x-8,top:p.y-8,radius:8,fill:'#c9a227',stroke:'#fff',strokeWidth:2,hasControls:false,hasBorders:false});
   c._penDot=true;c._penIdx=i;dots.push(c);canvas.add(c)});canvas.requestRenderAll()};
 const handler=e=>{if(e.target&&e.target._penDot)return;const p=canvas.getPointer(e.e);pts.push({x:p.x,y:p.y});drawDots();render()};
 const onMove=e=>{const c=e.target;if(c&&c._penDot&&pts[c._penIdx]){pts[c._penIdx]={x:c.left+8,y:c.top+8}}};
 canvas.on('mouse:down',handler);canvas.on('object:moving',onMove);
 const cleanup=()=>{canvas.off('mouse:down',handler);canvas.off('object:moving',onMove);dots.forEach(d=>canvas.remove(d))};
 const render=()=>openSheet('Pen Tool',`<p class="sub">${pts.length} points. Tap canvas to add, drag gold points to edit waypoints.</p>
 <div class="row wrap">${[['straight','Straight'],['curve','Curve'],['bezier','Bézier']].map(([v,l])=>`<button class="pill ${mode===v?'gold':''}" data-penmode="${v}">${l}</button>`).join('')}
 <button class="pill ${closed?'gold':''}" id="penClosed">Closed shape</button>
 <button class="pill" id="penUndo">Undo point</button><button class="pill" id="penInsert">Insert midpoint</button></div>
 <div class="row" style="margin-top:12px"><button class="big-btn ghost" id="penCancel" style="flex:1">Cancel</button>
 <button class="big-btn" id="penDone" style="flex:2">✓ Done</button></div>`,el=>{
  el.querySelectorAll('[data-penmode]').forEach(b=>b.onclick=()=>{mode=b.dataset.penmode;render()});
  el.querySelector('#penClosed').onclick=()=>{closed=!closed;render()};
  el.querySelector('#penUndo').onclick=()=>{pts.pop();drawDots();render()};
  el.querySelector('#penInsert').onclick=()=>{if(pts.length<2){toast('Add 2 points first');return}
   const a=pts[pts.length-2],b=pts[pts.length-1];pts.splice(pts.length-1,0,{x:(a.x+b.x)/2,y:(a.y+b.y)/2});drawDots();render()};
  el.querySelector('#penCancel').onclick=()=>{cleanup();closeSheet();canvas.requestRenderAll()};
  el.querySelector('#penDone').onclick=()=>{
   if(pts.length<2){toast('Add at least 2 points');return}
   let d=`M ${pts[0].x} ${pts[0].y}`;
   if(mode==='straight'){for(let i=1;i<pts.length;i++)d+=` L ${pts[i].x} ${pts[i].y}`}
   else if(mode==='bezier'){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];
     d+=` C ${a.x+(b.x-a.x)*.3} ${a.y} ${a.x+(b.x-a.x)*.7} ${b.y} ${b.x} ${b.y}`}}
   else{for(let i=1;i<pts.length;i++){const mx=(pts[i-1].x+pts[i].x)/2,my=(pts[i-1].y+pts[i].y)/2;
     d+=` Q ${pts[i-1].x} ${pts[i-1].y} ${mx} ${my}`}d+=` L ${pts[pts.length-1].x} ${pts[pts.length-1].y}`}
   if(closed)d+=' Z';
   cleanup();const pth=new fabric.Path(d,{fill:closed?'rgba(10,122,92,.25)':'transparent',stroke:'#065f46',strokeWidth:5,strokeLineCap:'round'});pth._name='Pen Path';
   addObject(pth,'Pen path created — Shape Path edits its nodes');
  };
 });
 render();
}
function editTableSheet(o){
 const kids=o.getObjects?o.getObjects():[];
 const texts=kids.filter(x=>isText(x));
 let meta=o._table||{rows:Math.max(1,Math.round(Math.sqrt(texts.length))),cols:Math.max(1,Math.ceil(texts.length/Math.max(1,Math.round(Math.sqrt(texts.length))))),bg:'#ffffff',accent:'#065f46'};
 let rows=meta.rows,cols=meta.cols;
 let cells=Array.from({length:rows},(_,r)=>Array.from({length:cols},(_,c)=>texts[r*cols+c]?texts[r*cols+c].text:'Text'));
 let cellBg=Array.from({length:rows},(_,r)=>Array.from({length:cols},()=>r===0?meta.accent:meta.bg));
 let selCell=[0,0];
 const render=()=>openSheet('Edit Table Cells',`
  <div class="table-edit" style="grid-template-columns:repeat(${cols},1fr)">${cells.map((row,r)=>row.map((v,c)=>
   `<input data-tcell="${r},${c}" value="${esc(v)}" dir="auto" style="background:${cellBg[r][c]};${r===selCell[0]&&c===selCell[1]?'outline:3px solid #c9a227':''}">`).join('')).join('')}</div>
  <div class="row wrap" style="margin:12px 0">
   <button class="pill" id="tbAddRow">+ Row</button><button class="pill" id="tbDelRow">− Row</button>
   <button class="pill" id="tbAddCol">+ Column</button><button class="pill" id="tbDelCol">− Column</button></div>
  <div class="fx-colrow"><label>Selected cell colour</label><input type="color" id="tbCellColor" value="${cellBg[selCell[0]][selCell[1]]}"></div>
  <div class="fx-colrow"><label>Header / border colour</label><input type="color" id="tbAccent" value="${meta.accent}"></div>
  <button class="big-btn" id="tbApply" style="width:100%">Apply Table</button>`,el=>{
  el.querySelectorAll('[data-tcell]').forEach(inp=>{inp.onfocus=()=>{selCell=inp.dataset.tcell.split(',').map(Number)};
   inp.oninput=()=>{const[r,c]=inp.dataset.tcell.split(',').map(Number);cells[r][c]=inp.value}});
  el.querySelector('#tbAddRow').onclick=()=>{cells.push(Array(cols).fill('Text'));cellBg.push(Array(cols).fill(meta.bg));rows++;render()};
  el.querySelector('#tbDelRow').onclick=()=>{if(rows>1){cells.pop();cellBg.pop();rows--;render()}};
  el.querySelector('#tbAddCol').onclick=()=>{cells.forEach(r=>r.push('Text'));cellBg.forEach(r=>r.push(meta.bg));cols++;render()};
  el.querySelector('#tbDelCol').onclick=()=>{if(cols>1){cells.forEach(r=>r.pop());cellBg.forEach(r=>r.pop());cols--;render()}};
  el.querySelector('#tbCellColor').oninput=e=>{cellBg[selCell[0]][selCell[1]]=e.target.value};
  el.querySelector('#tbAccent').oninput=e=>{meta.accent=e.target.value};
  el.querySelector('#tbApply').onclick=()=>{
   const cw=Math.min(130,(W-60)/cols),ch=54,objs=[];
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    objs.push(new fabric.Rect({left:30+c*cw,top:0+r*ch,width:cw,height:ch,fill:cellBg[r][c],stroke:meta.accent,strokeWidth:1.5}));
    const t=new fabric.Textbox(cells[r][c]||'',{left:34+c*cw,top:r*ch+8,width:cw-8,fontSize:20,fill:r===0?'#ffffff':'#12211c',fontFamily:'PDMS Kalam',textAlign:'center',direction:'rtl'});
    t._name='Cell';objs.push(t);}
   const g=new fabric.Group(objs);g._name='ٹیبل '+rows+'×'+cols;g._table={rows,cols,bg:meta.bg,accent:meta.accent};
   const ctr=o.getCenterPoint();g.set({angle:o.angle||0});g.setPositionByOrigin(ctr,'center','center');g.setCoords();
   canvas.remove(o);canvas.add(g);canvas.setActiveObject(g);
   closeSheet();afterChange();toast('Table updated '+rows+'×'+cols)};
 },()=>objectMenu(o));
 render();
}
/* my folder assets */
let _folderCache=null;function folderAssets(){if(_folderCache)return _folderCache;try{_folderCache=JSON.parse(localStorage.getItem('salfi-folder-assets')||'[]')}catch(e){_folderCache=[]}return _folderCache}
function myFolderSheet(){
 let query='',sort='new';
 const render=()=>{
  let assets=folderAssets().map((a,i)=>({...a,_i:i}));
  if(query)assets=assets.filter(a=>a.name.toLowerCase().includes(query));
  assets.sort((a,b)=>sort==='az'?a.name.localeCompare(b.name):sort==='za'?b.name.localeCompare(a.name):b._i-a._i);
  openSheet('My Folder',`<div class="row wrap"><button class="big-btn" id="mfOpen" style="flex:1">Open Design File</button>
  <button class="big-btn ghost" id="mfAdd" style="flex:1">Add Image</button></div>
  <div class="gf-search"><input id="mfSearch" placeholder="Search my folder…" value="${esc(query)}">
  <select id="mfSort"><option value="new" ${sort==='new'?'selected':''}>Newest</option><option value="az" ${sort==='az'?'selected':''}>Name A–Z</option><option value="za" ${sort==='za'?'selected':''}>Name Z–A</option></select></div>
  <div class="album-grid" style="margin-top:14px">${assets.map(a=>`<div class="album-item"><button data-asset="${a._i}" style="width:100%"><span class="prev"><img src="${a.src}" style="max-height:58px;max-width:100%;border-radius:8px"></span><small>${esc(a.name)}</small></button>
   <div class="row wrap"><button class="pill" data-mfrename="${a._i}">Rename</button><button class="pill" data-mfdel="${a._i}">Delete</button></div></div>`).join('')||'<p class="sub">No saved images found.</p>'}</div>`,el=>{
   el.querySelector('#mfOpen').onclick=()=>$('#fileInput').click();
   el.querySelector('#mfAdd').onclick=()=>{imgPurpose='folder';$('#assetInput').click()};
   el.querySelector('#mfSearch').oninput=e=>{query=e.target.value.trim().toLowerCase();const pos=e.target.selectionStart;render();
    const inp=document.querySelector('#mfSearch');if(inp){inp.focus();inp.setSelectionRange(pos,pos)}};
   el.querySelector('#mfSort').onchange=e=>{sort=e.target.value;render()};
   el.querySelectorAll('[data-asset]').forEach(b=>b.onclick=()=>{
    const a=folderAssets()[+b.dataset.asset];if(!a)return;
    fabric.Image.fromURL(a.src,img=>{normalizeImageObject(img);img.scale(Math.min(Math.min(360,W-80)/img.width,(H-24)/img.height));img._name=a.name;addObject(centerObj(img),'تصویر added')});});
   el.querySelectorAll('[data-mfrename]').forEach(b=>b.onclick=()=>{const list=folderAssets(),a=list[+b.dataset.mfrename];
    promptModal('Rename','Name',a.name,v=>{a.name=v;localStorage.setItem('salfi-folder-assets',JSON.stringify(list));render()})});
   el.querySelectorAll('[data-mfdel]').forEach(b=>b.onclick=()=>{const list=folderAssets();list.splice(+b.dataset.mfdel,1);
    localStorage.setItem('salfi-folder-assets',JSON.stringify(list));render();toast('Removed from My Folder')});
  },addNewSheet);};
 render();
}
/* ---------- save / editor menu ---------- */
let _myCache=null;function myDesigns(){if(_myCache)return _myCache;try{_myCache=JSON.parse(localStorage.getItem('salfi-my-designs')||'[]')}catch(e){_myCache=[]}return _myCache}
function saveMyDesigns(list){localStorage.setItem('salfi-my-designs',JSON.stringify(list));_myCache=list}
function saveToMyDesigns(){if(persistCurrentDesign())toast('Saved to My Designs');else toast('Low storage — delete old designs');renderMyDesigns();renderHomeRecent()}
function saveSheet(){
 const TYPES=[['jpeg','JPG','Best for sharing','image'],['png','PNG','Best for complex images','image'],['pdf','PDF','Best for documents and printing','file']];
 const QUALITY=[['low','Low Res',500,'phone'],['social','Social',1080,'share'],['print','Print',3000,'printer']];
 let fmt='jpeg',quality='social',transparent=false;
 const ratio=W/H;
 let outW,outH;
 const setLongEdge=v=>{v=clamp(Math.round(v),50,6000);
   if(W>=H){outW=v;outH=Math.max(1,Math.round(v/ratio))}else{outH=v;outW=Math.max(1,Math.round(v*ratio))}};
 setLongEdge(1080);
 openSheet('Save Image',`
 <div class="save-dialog">
  <div class="save-sec"><label class="save-label" for="svName">FILE NAME</label>
   <div class="save-name">${ic('file')}<input type="text" id="svName" value="${esc(designName)}" autocomplete="off"><span class="save-edit">${ic('edit')}</span></div></div>
  <div class="save-sec"><span class="save-label">FILE TYPE</span>
   <button class="save-type" id="svType" aria-expanded="false"></button>
   <div class="save-type-list" id="svTypeList" hidden>
    ${TYPES.map(([v,l,d,i])=>`<button class="save-type-opt" data-type="${v}">${ic(i)}<span><b>${l}</b><small>${d}</small></span><span class="save-check">${ic('check')}</span></button>`).join('')}
   </div>
   <label class="check-row" id="svTransRow" hidden><input type="checkbox" id="svTrans"> Transparent background (PNG)</label></div>
  <div class="save-sec"><span class="save-label">QUALITY</span>
   <div class="save-quality">${QUALITY.map(([v,l,px,i])=>`<button class="save-q" data-q="${v}">${ic(i)}<b>${l}</b><small>${px}px</small></button>`).join('')}</div></div>
  <div class="save-sec"><span class="save-label">SIZE</span>
   <div class="save-size"><input type="number" id="svW" min="50" max="6000" aria-label="Width in pixels"><span>×</span>
   <input type="number" id="svH" min="50" max="6000" aria-label="Height in pixels"><span class="save-px">px</span></div>
   <div class="save-slider"><span>−</span><input type="range" id="svSize" min="100" max="3000" step="10" aria-label="Size"><span>+</span></div></div>
  <button class="save-more-btn" id="svMoreBtn" aria-expanded="false">More save options ${ic('chevron')}</button>
  <div class="menu-list" id="svMore" hidden>
   <button class="menu-item" id="svMy">${ic('save')}Save to My Designs</button>
   <button class="menu-item" id="svAll">${ic('pages')}All pages as PNG</button>
   <button class="menu-item" id="svUdxz">${ic('folder')}Download .udxz file</button>
   <button class="menu-item" id="svProj">${ic('file')}Download project file</button>
   <button class="menu-item" id="svShare">${ic('share')}Share</button></div>
  <div class="save-actions"><button class="save-close" id="svClose">Close</button>
   <button class="save-go" id="svGo">${ic('download')}Save</button></div>
 </div>`,el=>{
  const q=s=>el.querySelector(s);
  const sync=()=>{
   const t=TYPES.find(x=>x[0]===fmt);
   q('#svType').innerHTML=`${ic(t[3])}<b>${t[1]}</b><span>${t[2]}</span>${ic('chevron')}`;
   el.querySelectorAll('[data-type]').forEach(b=>b.classList.toggle('on',b.dataset.type===fmt));
   el.querySelectorAll('[data-q]').forEach(b=>b.classList.toggle('on',b.dataset.q===quality));
   q('#svTransRow').hidden=fmt!=='png';
   q('#svW').value=outW;q('#svH').value=outH;
   q('#svSize').value=clamp(Math.max(outW,outH),100,3000);
  };
  const fromLong=v=>{setLongEdge(v);
   const m=QUALITY.find(x=>x[2]===Math.max(outW,outH));quality=m?m[0]:'';sync()};
  q('#svType').onclick=()=>{const l=q('#svTypeList');l.hidden=!l.hidden;q('#svType').setAttribute('aria-expanded',String(!l.hidden))};
  el.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{fmt=b.dataset.type;q('#svTypeList').hidden=true;q('#svType').setAttribute('aria-expanded','false');sync()});
  el.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{quality=b.dataset.q;setLongEdge(QUALITY.find(x=>x[0]===quality)[2]);sync()});
  q('#svSize').oninput=e=>fromLong(+e.target.value);
  q('#svW').onchange=e=>{outW=clamp(Math.round(+e.target.value)||outW,50,6000);outH=Math.max(1,Math.round(outW/ratio));quality='';sync()};
  q('#svH').onchange=e=>{outH=clamp(Math.round(+e.target.value)||outH,50,6000);outW=Math.max(1,Math.round(outH*ratio));quality='';sync()};
  q('#svTrans').onchange=e=>transparent=e.target.checked;
  q('#svMoreBtn').onclick=()=>{const m=q('#svMore');m.hidden=!m.hidden;q('#svMoreBtn').setAttribute('aria-expanded',String(!m.hidden))};
  const nm=()=>{designName=q('#svName').value.trim()||designName;return designName};
  q('#svClose').onclick=closeSheet;
  q('#svGo').onclick=async()=>{const name=nm();closeSheet();await exportExact(fmt,outW,outH,name,transparent)};
  q('#svMy').onclick=()=>{nm();saveToMyDesigns();closeSheet()};
  q('#svUdxz').onclick=()=>{nm();closeSheet();exportUdxz()};
  q('#svProj').onclick=()=>{nm();stashPage();download(new Blob([snapshot()],{type:'application/json'}),designName+'.json');closeSheet();toast('Project downloaded')};
  q('#svAll').onclick=async()=>{nm();closeSheet();busy(true,'Creating all pages…');stashPage();const cur=pageIdx;
   for(let i=0;i<pages.length;i++){await loadPage(i,true);const url=exportDataURL('png',2);
    download(await(await fetch(url)).blob(),designName+'-page'+(i+1)+'.png');await new Promise(r=>setTimeout(r,350))}
   await loadPage(cur,true);busy(false);toast('All pages downloaded')};
  q('#svShare').onclick=async()=>{nm();const blob=await renderExactBlob('png',outW,outH,transparent);
   const file=new File([blob],designName+'.png',{type:'image/png'});
   if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:designName})}catch(e){}}
   else{download(blob,designName+'.png');toast('Share unavailable — downloaded instead')}};
  sync();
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
function saveToMyDesignsSilent(){flushAutosave()}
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
  <span class="hero-ic" style="background:${c}14;color:${c};border:1px solid ${c}2e">${ic(i)}</span><b>${l}</b><small>${s}</small></button>`).join('');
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
 document.querySelector('.banner').style.display=v==='home'?'':'none';
 document.querySelector('#heroGrid').style.display=v==='home'?'':'none';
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
  el.querySelector('#ndUnit').onchange=e=>{const px=v=>unit==='in'?v*150:unit==='cm'?v*59:v;
   const pw=px(+el.querySelector('#ndW').value),ph=px(+el.querySelector('#ndH').value);unit=e.target.value;
   const f=unit==='in'?150:unit==='cm'?59:1;w=Math.round(pw/f*100)/100;h=Math.round(ph/f*100)/100;render()};
  el.querySelector('#ndW').oninput=e=>{if(lock)el.querySelector('#ndH').value=Math.round(+e.target.value*h/w)};
  el.querySelector('#ndH').oninput=e=>{if(lock)el.querySelector('#ndW').value=Math.round(+e.target.value*w/h)};
  el.querySelectorAll('[data-nd]').forEach(b=>b.onclick=()=>{[w,h]=b.dataset.nd.split('x').map(Number);unit='px';render()});
  el.querySelector('#ndSwap').onclick=()=>{w=+el.querySelector('#ndH').value;h=+el.querySelector('#ndW').value;render()};
  el.querySelector('#ndCreate').onclick=()=>{const nw=clamp(conv(+el.querySelector('#ndW').value),50,4000),nh=clamp(conv(+el.querySelector('#ndH').value),50,4000);
   closeSheet();newDesign(nw,nh)};
  el.querySelector('#ndOpen').onclick=()=>{closeSheet();$('#fileInput').click()};
 });
 render();
}
function tplCard(t){
 return`<button class="tpl-card" data-tpl="${t.id}">${t.thumb?`<img src="${t.thumb}" alt="${esc(t.name)}" loading="lazy" decoding="async">`:`<span style="display:grid;place-items:center;aspect-ratio:4/5;background:linear-gradient(160deg,#053b2e,#0a7a5c);color:#e8c766;font-family:'Noto Nastaliq Urdu';font-size:30px;padding:10px;text-align:center;line-height:1.9">${esc(t.name)}</span>`}
 <span class="tpl-meta"><b>${esc(t.name)}</b><small>${esc(t.cat)} • ${t.w}×${t.h}</small></span></button>`;
}
let tplCat='All',tplQuery='';
function renderTemplates(){
 const cats=['All',...new Set(TEMPLATES.map(t=>t.cat))];
 $('#tplCats').innerHTML=cats.map(c=>`<button class="chip ${c===tplCat?'on':''}" data-tcat="${esc(c)}">${esc(c)}</button>`).join('');
 $$('#tplCats [data-tcat]').forEach(b=>b.onclick=()=>{tplCat=b.dataset.tcat;renderTemplates()});
 const list=TEMPLATES.filter(t=>(tplCat==='All'||t.cat===tplCat)&&(!tplQuery||t.name.toLowerCase().includes(tplQuery.toLowerCase())||t.cat.toLowerCase().includes(tplQuery.toLowerCase())||t.id.includes(tplQuery.toLowerCase())));
 $('#templates').innerHTML=list.map(tplCard).join('');
 $('#tplEmpty').hidden=list.length>0;
 if(!$('#homeTemplates').innerHTML)$('#homeTemplates').innerHTML=TEMPLATES.slice(0,6).map(tplCard).join('');
 $$('[data-tpl]').forEach(b=>b.onclick=()=>openTemplate(TEMPLATES.find(t=>t.id===b.dataset.tpl)));
}
let myFolderFilter='All',myQuery='';
function designFolders(){return['All','Unfiled',...new Set(myDesigns().map(d=>d.folder||'Unfiled').filter(f=>f!=='Unfiled')),
 ...JSON.parse(localStorage.getItem('salfi-folders')||'[]')].filter((v,i,a)=>a.indexOf(v)===i)}
function myCard(d){
 return`<div class="tpl-card"><button class="card-menu" data-mymenu="${d.id}" aria-label="Menu">${ic('dots')}</button>
 <button data-my="${d.id}" style="width:100%;text-align:start;padding:0">
 <img src="${d.thumb}" alt="${esc(d.name)}" loading="lazy" decoding="async">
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
  pages=JSON.parse(JSON.stringify(d.data.pages));pageIdx=d.data.pageIdx||0;_dirty=false;_persistedId=d.id;await ensureFabric();showEditor();await ensureFontsIn({pages});await loadPage(pageIdx,false,true);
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
  $('#mmRename').onclick=()=>{close();promptModal('Rename','New name',d.name,v=>{const l=myDesigns();l.find(x=>x.id===d.id).name=v;if(designId===d.id)designName=v;saveMyDesigns(l);renderMyDesigns();renderHomeRecent()})};
  $('#mmDup').onclick=()=>{const l=myDesigns();const c=JSON.parse(JSON.stringify(d));c.id=uid();c.name+=' copy';c.updated=Date.now();l.unshift(c);saveMyDesigns(l);close();renderMyDesigns();renderHomeRecent()};
  $('#mmMove').onclick=()=>{close();promptModal('Folder','Folder name',d.folder||'Unfiled',v=>{const l=myDesigns();l.find(x=>x.id===d.id).folder=v;saveMyDesigns(l);renderMyDesigns()})};
  $('#mmDel').onclick=()=>{close();confirmModal('ڈیزائن Delete؟',d.name+' will be deleted.',()=>{saveMyDesigns(myDesigns().filter(x=>x.id!==d.id));if(designId===d.id)designId=null;renderMyDesigns();renderHomeRecent();toast('Deleted')})};
 });
}
function renderFolderAssets(){
 const assets=folderAssets();
 $('#folderAssets').innerHTML=assets.map((a,i)=>`<div class="asset-card"><button class="card-menu" data-assetdel="${i}" aria-label="Delete">${ic('trash')}</button><img src="${a.src}" alt="${esc(a.name)}" loading="lazy" decoding="async"></div>`).join('');
 $('#folderEmpty').hidden=assets.length>0;
 $$('#folderAssets [data-assetdel]').forEach(b=>b.onclick=()=>{const l=folderAssets();l.splice(+b.dataset.assetdel,1);localStorage.setItem('salfi-folder-assets',JSON.stringify(l));_folderCache=l;renderFolderAssets()});
}
async function renderHomeFonts(){
 if(!FONT_REGISTRY.length){$('#fontSummary').textContent='Loading fonts…';await ensureRegistries();
  if($('#view-fonts').hidden)return}
 $('#fontSummary').textContent=`${obtainedFonts().length} real fonts ready • ${GOOGLE_CATALOG.length} Google Fonts searchable online • upload your own. All free.`;
 const chips=[['all','All'],['ur','اردو'],['ar','عربي'],['en','English'],['google','Google Fonts'],['installed','Installed']];
 $('#homeFontChips').innerHTML=chips.map(([v,l])=>`<button class="chip ${fontFilter===v?'on':''}" data-hff="${v}">${l}</button>`).join('');
 $$('#homeFontChips [data-hff]').forEach(b=>b.onclick=()=>{fontFilter=b.dataset.hff;renderHomeFonts()});
 $('#homeFonts').innerHTML=fontListHTML('');
 bindFontRows($('#homeFonts'),null,renderHomeFonts);
 bindGoogleSearch($('#homeFonts'),'',null,renderHomeFonts);
 
}
const TUTORIALS=[
 ['How to create a new design?','Tap New Design, enter width and height or pick a size, then Create Design.'],
 ['How to edit text?','Tap the text, press Edit below, write in Urdu or English, then Add to design.'],
 ['How to group or ungroup?','Open Layers. Tick 2 or more layers and press GROUP at the top. Select a group layer and press UNGROUP — each part then moves and recolours separately.'],
 ['How to open a design file?','From My Folder or Open File, choose a .udxz file — it opens with all layers.'],
 ['How to apply a font?','Select text and press Font. Included fonts apply instantly; search Google Fonts online or upload your own file.'],
 ['How to download?','Press Save, choose JPG, PNG or PDF, pick Low Res, Social or Print quality or set the exact size, then Save. More save options has .udxz and My Designs.']];
function renderTutorials(){
 $('#tutorials').innerHTML=TUTORIALS.map(([t,b],i)=>`<div class="tut"><button data-tut="${i}">${esc(t)}<span>${ic('back')}</span></button>
 <div class="tut-body" id="tut${i}" hidden>${esc(b)}</div></div>`).join('');
 $$('#tutorials [data-tut]').forEach(b=>b.onclick=()=>{const el=$('#tut'+b.dataset.tut);el.hidden=!el.hidden});
}
/* ---------- file inputs ---------- */
$('#fileInput').addEventListener('change',e=>{if(e.target.files[0])importFile(e.target.files[0]);e.target.value=''});
async function fileToDesignURL(f,maxDim){
 const url=await blobToDataURL(f);
 try{
  const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
  if(Math.max(im.naturalWidth,im.naturalHeight)<=maxDim&&f.size<900000)return url;
  const sc=maxDim/Math.max(im.naturalWidth,im.naturalHeight);
  const cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(im.naturalWidth*Math.min(1,sc)));
  cv.height=Math.max(1,Math.round(im.naturalHeight*Math.min(1,sc)));
  cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
  const hasAlpha=/png|webp|gif/i.test(f.type);
  return cv.toDataURL(hasAlpha?'image/webp':'image/jpeg',.88);
 }catch(e){return url}
}
$('#imgInput').addEventListener('change',async e=>{
 busy(true,'Adding image…');
 for(const f of e.target.files){const url=await fileToDesignURL(f,1600);
  await new Promise(res=>fabric.Image.fromURL(url,img=>{normalizeImageObject(img);img.scale(Math.min(Math.min(380,W-70)/img.width,(H-24)/img.height));img._name=f.name.replace(/\.[^.]+$/,'');addObject(centerObj(img),'تصویر added');res()}));}
 busy(false);e.target.value='';
});
$('#assetInput').addEventListener('change',async e=>{
 const list=folderAssets();
 for(const f of e.target.files){list.unshift({name:f.name.replace(/\.[^.]+$/,''),src:await fileToDesignURL(f,1200)})}
 try{const keep=list.slice(0,30);localStorage.setItem('salfi-folder-assets',JSON.stringify(keep));_folderCache=keep;toast('Saved to My Folder')}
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
  const o=sel();if(o&&isText(o)){o.set('fontFamily',name);hugTextbox(o);closeSheet();afterChange()}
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
 $$('[data-act="new"]').forEach(b=>b.onclick=newDesignSheet);
 $$('[data-view]').forEach(b=>b.onclick=()=>showView(b.dataset.view));
 let _tplT;$('#tplSearch').oninput=e=>{tplQuery=e.target.value.trim();clearTimeout(_tplT);_tplT=setTimeout(renderTemplates,110)};
 let _myT;$('#mySearch').oninput=e=>{myQuery=e.target.value.trim().toLowerCase();clearTimeout(_myT);_myT=setTimeout(renderMyDesigns,110)};
 $('#newFolderBtn').onclick=()=>promptModal('New Folder','Folder name','',v=>{
  const f=JSON.parse(localStorage.getItem('salfi-folders')||'[]');if(!f.includes(v))f.push(v);
  localStorage.setItem('salfi-folders',JSON.stringify(f));myFolderFilter=v;renderMyDesigns();toast('Folder created')});
 $('#folderOpenFile').onclick=()=>$('#fileInput').click();
 $('#folderAddImg').onclick=()=>$('#assetInput').click();
 $('#homeFontSearch').oninput=e=>{fontQuery=e.target.value.trim().toLowerCase();
  if(fontFilter==='google'){const r=$('#homeFonts .gf-results');if(r){r.innerHTML=googleResultsHTML('');bindFontRows($('#homeFonts'),null,renderHomeFonts);const g=$('#homeFonts .gf-online-q');if(g)g.value=e.target.value;return}}
  renderHomeFonts()};
 $('#homeFontUpload').onclick=()=>{pendingFontName=null;$('#fontInput').click()};
 idlePreload();
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
 try{const auto=localStorage.getItem('urdu-editorer-migrated')?null:localStorage.getItem('urdu-editorer-autosave');localStorage.setItem('urdu-editorer-migrated','1');
  if(auto){const d=JSON.parse(auto);const has=d.pages&&d.pages.some(pg=>pg.json&&pg.json.objects&&pg.json.objects.length>1);
   const exists=myDesigns().some(x=>JSON.stringify(x.data&&x.data.pages)===JSON.stringify(d.pages));
   if(has&&!exists){const list=myDesigns();list.unshift({id:uid(),name:d.name||'Recovered Design',folder:d.folder||'Unfiled',thumb:'',updated:Date.now(),data:d});saveMyDesigns(list);renderMyDesigns();renderHomeRecent()}}}catch(e){}
 document.addEventListener('keydown',e=>{
  if($('#editor').hidden||!canvas)return;
  const t=e.target;
  if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
  const o=sel();if(o&&o.isEditing)return;
  const mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(mod&&k==='z'&&!e.shiftKey){e.preventDefault();if(hi>0){hi--;restore(history[hi])}}
  else if((mod&&k==='y')||(mod&&e.shiftKey&&k==='z')){e.preventDefault();if(hi<history.length-1){hi++;restore(history[hi])}}
  else if(mod&&k==='d'){e.preventDefault();duplicateSel()}
  else if(mod&&k==='c'&&o){window._clipObj=o;toast('Copied — Ctrl+V to paste')}
  else if(mod&&k==='v'&&window._clipObj){e.preventDefault();objectAction('pasteobj',o)}
  else if((e.key==='Delete'||e.key==='Backspace')&&o){e.preventDefault();deleteSel()}
  else if(e.key==='Escape'){closeSheet();canvas.discardActiveObject();canvas.requestRenderAll()}
  else if(o&&e.key.startsWith('Arrow')){e.preventDefault();const st=e.shiftKey?10:1;
   if(e.key==='ArrowLeft')o.left-=st;if(e.key==='ArrowRight')o.left+=st;
   if(e.key==='ArrowUp')o.top-=st;if(e.key==='ArrowDown')o.top+=st;
   o.setCoords();syncFxCompanions(o);afterChange()}
 });
 window.addEventListener('pagehide',flushAutosave);
 window.addEventListener('beforeunload',flushAutosave);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushAutosave()});
 window.__SD={get canvas(){return canvas},get pages(){return pages},get W(){return W},get H(){return H},
  newDesign,openTemplate,importFile,addAction,toolAction,objectAction,ungroupObject,applyEffect,
  textEffectsSheet,editTableSheet,drawSheet,penSheet,myFolderSheet,alignSheet,convert3D,renderEffects,fxStack,copyEffects,pasteEffects,saveToMyDesigns,flushAutosave,persistCurrentDesign,exportDataURL,renderExactBlob,makePdfBlob,exportExact,saveSheet,serialize,buildUdxz,exportUdxz,showView,layersPanel,fontSheet,addNewSheet,assetItems,addAsset,prepareSvgText,svgObjectFromText,applyBgImage,ensureAssetsV24,ensureAlbumAssets,get ASSET_DEFS(){return ASSET_DEFS},TEMPLATES,SHAPES};
}
document.addEventListener('DOMContentLoaded',init);
