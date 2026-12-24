# Urdu Editor

## v25 (24 Dec 2026) — SVG display + Ungroup fix, 1120 new assets, 16 new fonts
- SVG correctness (Mohsin's Shahada screenshot: black blob, distorted, cut, inset box). Root causes fixed in prepareSvgText before Fabric sees any SVG (album, .svg import): (1) userSpaceOnUse gradients with absolute coords (Shahada gold) converted per element to objectBoundingBox; gradient stroke -> solid colour sampled at centre (fabric renders gradient strokes ~10x too thick); split parts get gradient coords re-expressed in their own bbox; (2) root width/height vs viewBox mismatch (96/232 files) normalised so insert scaling cannot blow up/crop; (3) degenerate zero-area shapes removed (0-size cache crash/inset box) while stroke dots (round-cap 0.01 lines) are kept; (4) invalid XML editor namespaces declared (15 files fixed on disk too); (5) pattern fills baked to masked tiled image in root space (hexagonal pattern), href mirrored to xlink:href for fabric images; (6) art wholly outside viewBox dropped, spill clipped; (7) compound paths split for Ungroup with hole containment, filigree/meander line-work kept whole instead of blobbing; single-part SVG wrapped so Ungroup is always offered (toolbar, Object Menu, Layers button) with honest single-part message.
- Audit: all 232 older SVGs + all 539 new v25 SVGs rendered native vs app in headless Chrome: 0 errors, none distorted/cut/black-blob. Remaining diffs are filter-texture loss (marble/wax shading flattened, shape correct) and gradient shading interpolation. Ungroup tested: Shahada 50 parts in place, Logos 136, Shapes 178, Borders 6, Special 51, nested-group SVG deep ungroup, single-path SVG, group inside his .udxz template. Regression: template open, PNG/Special PNG insert, add text, Break Apart nuqta (ستمبر 5 parts), Bevel, save PNG, .udxz export/reimport same object count, My Designs save.
- +1120 new free-licence assets (CC0/Public Domain/MIT/Apache/CC-BY credited in assets/CREDITS.txt, own-generated marked CC0, OFL font-rendered calligraphy; no NC/ND/SA, no watermark, nothing from Urdu Designer): Shapes +250 (235 SVG + 15 PNG), Borders +201 (165 SVG + 36 PNG), Special Text +188 PNG calligraphy (Asma-ul-Husna + Urdu/Arabic phrases, Aref Ruqaa/Mirza/Gulzar/Nastaleeq styles), Logos +156 (139 SVG + 17 PNG badges/seals/wreaths), Png Images +154 transparent, Stock +91 mosque photos WebP, Backgrounds +80 WebP. Album asset totals now: Logos 216, Shapes 339, Png 256, Backgrounds 112, Borders 280, Stock 173, Special 244 (plus built-in defs).
- Speed kept: v25 registries split per album (assets/assets-v25-<album>.js, 22-55KB) and load only when that album opens, never on home; thumbnails small lazy WebP; album grid content-visibility. Cache salfi-designer-v25.
- Fonts: 103 missing named fonts re-searched (CRULP, Google Fonts, GitHub OFL, FontLibrary, Wikimedia, foundry terms): 0 newly lawful — Jameel Noori Nastaleeq (no official licence, redistribution barred), Alqalam Alvi Nastaleeq (personal/non-commercial only), Aslam (Axis SoftMedia, all rights reserved) still cannot be bundled lawfully; upload-own-font + Google Fonts online search remain the route. Added 16 lawful Urdu-supporting fonts instead (all checked ٹ ڈ ڑ ھ ے پ چ ژ گ present, WOFF2 display + TTF for Break Apart): CRULP Nafees Nastaleeq, Nafees Riqa, Nafees Naskh, Nafees Web Naskh, Nafees Pakistani Naskh (CRULP licence permits distribute/embed with notices) + Google Fonts OFL Alan Sans, Alyamama, Badeen Display, Baloo Bhaijaan 2, Blaka, Estedad, Firjar, Fustat, Kufam, Oi, Qahiri. Real fonts now 93.

## v24 (24 Dec 2026) — much more asset data
- +356 new assets, all free-licence (CC0/Public Domain/MIT/Apache/CC-BY with credit in assets/CREDITS.txt; no NC/ND/SA, no watermark, nothing copied from Urdu Designer): Logos +48 (27 SVG + 21 PNG transparent), Shapes +70 (34 SVG + 36 PNG), Png Images +49 transparent PNG (mosque silhouettes incl. Badshahi Lahore, crescents, Kaaba, tasbeeh, Quran/rehal, dates, lanterns, Eid), Backgrounds +32 image backgrounds (12 darkened mosque/pattern photos + 20 composed gradient mosque-silhouette/crescent/Islamic-pattern, cover-fit locked background layer, Transparent BG hides it, gradient/colour replaces it), Borders +60 (30 SVG + 30 PNG ornate frames/corners/dividers), Stock Images +41 mosque/Kaaba/Madinah/Dome of the Rock/Al-Aqsa/dome-interior photos (WebP), Special Text +56 calligraphy as SVG/PNG images (not typed text): internet Bismillah/Allah/Shahada/Alhamdulillah/Ramadan Kareem/salawat/Muhammad name calligraphy + 30 Urdu phrases rendered as transparent PNG with bundled OFL calligraphy fonts (ماشاء اللہ، ان شاء اللہ، جزاک اللہ، رمضان/عید/جمعہ مبارک، یا اللہ، محمد ﷺ، اللہ اکبر، سبحان اللہ، السلام علیکم، محفلِ نعت، درسِ قرآن، خطبۂ جمعہ etc., emerald/gold).
- Speed kept: new registry assets/assets-v24.js (70KB) loads only on first album open (not home, not idle preload); album previews use small lazy WebP thumbnails (200-280px); photos WebP max ~1100-1280px, PNGs trimmed/quantized max 1200px; service worker cache salfi-designer-v24, shell unchanged.
- Inserted asset PNG/background now survives autosave/My Designs reopen (relative assets/ src kept) and .udxz export embeds bundled asset images as PNG ObjectX (round-trip verified), so files still open in the original app.

## v23 (24 Dec 2026) — speed
- First load: only app.js+styles up front; Fabric/JSZip/font+asset registries lazy-load on first use and idle-preload after home is interactive. Banner icon 256px, thumbnails WebP, Roboto/Dancing woff2.
- Service worker cache-first for static assets (shell precache only, runtime cache fills on use); navigation network-first with offline fallback. Repeat opens no longer re-download everything.
- His 10 templates recompressed: embedded images WebP q88 (same dimensions, alpha kept), duplicates/unused dropped, JSON minified: 24MB -> 3.7MB. .udxz export converts WebP images back to PNG ObjectX for original-app compatibility.
- All bundled fonts get woff2 display files (~1/3 bytes); TTF/OTF kept for Break Apart outlines.
- Editing: history interns image dataURLs + coalesces slider drags; autosave debounced 1.2s, dirty-checked, no duplicate snapshot write; My Designs parsed once and cached; toolbar/float-top/object-tools/overlays rebuild only when changed; drag updates rAF-throttled; pinch uses CSS transform and commits zoom on release; canvas retina capped at 2x; layers thumbnails cached per object; album/font/template search debounced and grid-only updates; lazy images + content-visibility on long lists; gallery photos downscaled to 1600px on add; PNG export draws canvas directly without encode/decode roundtrip; bevel raster capped 800px.
- Dead files (app/styles/index v1-v2, patch-v2.py, fonts-src) excluded from the publish ZIP. Cache salfi-designer-v23.

## v22 (23 Dec 2026)
- Templates replaced: removed the 24 built-in generated designs; added the 10 user-supplied .udxz designs (templates/design-1..10.udxz) with their thumbnails. Cache v22.

## v20 (22 Dec 2026)
- Bevel & Emboss rebuilt as alpha-heightmap lighting inside the shape (APK Embossed filter behaviour): text and PNG calligraphy get highlight/shadow on the bevel band only, no offset ghost copy and no drop shadow behind. Settings sheet in screenshot arrangement: presets Pillow/Chisel/Carved/Gold/Pillow Soft/Glass/Metal, Bevel / Light 120 / Highlight / Shadow row, Depth 100, Size 32, Technique Chisel Hard-Smooth, Soften, Elevation 58, Shine 14. Move panel smart smaller box (228px). Cache v20.

## v19 (22 Dec 2026)
- Poster side only: no premium/coins/video/audio/AI. Text Effects stack (several at once, reorder, duplicate, on/off, copy/paste effects), bevel thickness/offset/segments, sun-drag light direction, glow/inner/reflection intensity, long-shadow length/opacity, texture picker + strength.
- 60 new own SVG assets (medallions, badges, arch frames, crescents, dividers, lanterns, corners, tiles, domes, books), 12 new templates (24 total), more shapes/borders/backgrounds/special text/logos.
- Table cell editing (edit text, add/remove row/column, cell colour), Pen waypoint dragging + straight/curve/Bézier/closed/insert midpoint, Draw brushes (pencil/marker/spray/circles/pattern/eraser + opacity), My Folder search/sort/rename/delete, align/distribute selected objects to each other, 3D Studio presets/depth/direction/side colour, add page from My Designs. Cache v19. — Urdu Design Editor
Urdu Islamic poster/design editor PWA. Open .udxz design files, edit layers/text/color, own templates (mehfil, khutba, admission, flex, dua, dars), export high-res PNG/JPG, save project/.udxz, offline installable.
Designed by Hafiz Mohsin Salfi.

## v2 (21 Dec 2026)
Home: New Design / Online Designs / My Designs + bottom nav with centre +. Editor: centred page on grid workspace, floating top/bottom bars, layers panel, ADD NEW grid, effects, gradient/pattern/blend/skew, text format/spacing/curve, draw/pen, table, backgrounds, canvas settings, align/move, SVG group Ungroup/Break Apart (nested). No AI image/video.
Fonts: all 127 listed names in font sheet; 24 actual font files bundled from lawful sources (Google Fonts OFL, CRULP, CC BY-SA Mehr with attribution, NooreHidayat EULA) and render-verified; remaining are commercial/personal-use with no redistribution grant — user can upload own font file in-app (Installed). No APK files copied.

## v4 (22 Dec 2026)
- New Urdu Editor app icon (second icon chosen by Mohsin) in all sizes, favicon, maskable icons; cache v4.

## v3 (22 Dec 2026)
Rebuilt after Mohsin rebuke: every visible button genuinely works (automated tap-through test), premium liquid-glass UI (own style, feature placement like reference), home New/Online/My + centre +, ADD NEW 16 items (no Video/Audio/AI), albums with search/categories, text effects, multi-style, curve, layers/pages, table/draw/pen, tools, borders/backgrounds/shapes/special text/logos/PNG elements (own generated), .udxz open/edit/export, SVG ungroup nested. Totally free: no premium/ads/locked features.

Renamed to Urdu Editor (English interface). Responsive mobile/tablet/computer. .udxz export matches original internal format (UrduDesigner_Inkpot-_<ts>.jpg/.udx + .ObjectX PNGs, Fabric 3.9.2 JSON, capacitor image paths) so it opens in the original app; filename ends .udxz, never .zip.

## v6 (22 Dec 2026)
- Selection box like reference: purple outline, white circle corner handles, white pill mid handles, rotate handle, floating mini toolbar (move/delete/duplicate/menu) below object.
- Text effects rebuilt properly (Photoshop Bevel & Emboss model): style/technique/depth/direction/size/soften + angle/altitude/gloss contour/highlight/shadow colour+mode+opacity/shine, presets; Inner Shadow/Texture/Glass/Outlines/Glow/Long Shadow/Reflection with settings; effects follow object, also for shapes.
- Break Apart: text in ANY font converts to vector paths, ungrouped per word/letter/dot (nuqta separate), each part movable/recolourable. September word in Mohsin's .udxz tested.
- Fonts: names without actual font files removed — only 27 real obtained fonts listed. Google Fonts tab: search 1961 families online, download+apply, saved for reuse (internet needed first time). Upload own font kept.
- 68 free-license Islamic SVG assets (CC0/public domain/CC-BY/MIT/Apache, credits in assets/CREDITS.txt) added to Stock/Logos/Png/Borders/Shapes albums; Ungroup separates parts.
- Move + Layers panels draggable anywhere via drag icon. Deep audit fixes: guides/rulers/distances/fold overlays work, handle size/padding real, Transparent BG/BG Color/transparent PNG work, Tools reachable for selected object, Join Paths with transforms, Group/Multi-Select real, page thumbnails/rename/reorder, .gz + SVG import, hex colour, Text BG, Copy/Paste object, Select Multiple, resize-paper scales contents, zoom pan, Translate All, Bevel Shine.
- Tests: targeted 15/15, deep feature/settings 75/76 (Google download verified standalone; headless has no internet), assets albums 5/5, Move drag PASS. Cache v6.

## v5 (22 Dec 2026)
Panel placement/behaviour matched to reference videos frame-by-frame (own emerald/gold style/icons): Move = floating panel under top bar with 3x3 arrows + rotate + sliders toggle (not bottom sheet); ADD NEW = floating popover card with pointer above bottom bar, button becomes X; albums (Stock/Shapes/Special/Png/Backgrounds/Logos/Templates) = full screen; Borders = bottom sheet; Layers/Pages = floating top-left; Object Menu = tall bottom sheet over dimmed canvas with Delete/Duplicate/Opacity/Blend/Close top row; Add Text/New Design/Table = centred modal cards; colour/shadow/format/curve/effects/etc = compact bottom panels. Cache v5. Automated test 35/35 PASS.

## v7 (22 Dec 2026)
- Autosave fixed: current design auto-saves into My Designs (same record, no duplicates) on every change, on Go Home, and when app is closed/hidden (pagehide/visibility). Reopening app shows it in My Designs, editable. Blank designs don't pollute My Designs; deleted designs stay deleted; old v6 autosave recovered once into My Designs.
- Autosave no longer clears selection. Full audit retest: screens home/online/my/folder/fonts/tutorials, editor features (deep 75/76, Google Amiri verified isolated PASS), assets 5/5, targeted 15/15, autosave audit 23/23, responsive mobile/tablet/desktop. Cache v7.

## v8 (22 Dec 2026)

- Save Image dialog like the reference screenshots, own emerald/gold style: file name, file type JPG/PNG/PDF (PDF free, no premium, no video/GIF), quality Low Res 500px / Social 1080px / Print 3000px, exact size W × H with slider, Close/Save. Exports are rendered at the exact chosen pixel size and format; PDF is a real full-page PDF. More save options keeps My Designs, all-pages PNG, .udxz, project file and Share.
- Feature icons redrawn modern and recognisable (two-tone detailed glyphs in tinted tiles) across home, bottom nav, editor top bar, toolbars, ADD NEW, Tools, Text Effects and menus — own style, each icon shows its feature. Cache v8.

## v9 (22 Dec 2026)
- Layers panel rebuilt to screenshot arrangement (dark drag header with count, FILTER/LOCK ALL/HIDE ALL/SELECT ALL row, drag-handle thumbnail type lock eye checkbox rows, scroll, drag reorder). Cache v9.

## v10 (22 Dec 2026)
- Icons redrawn thin clean strokes (1.55), no bold fill overlay, separated shapes; Tools/Shapes/Stock/Gallery/Special/Logo/Pen/Border/Png/Font/Pattern etc recognisable; light tint tiles instead of dark blocks. Reviewed as designer+viewer.
- Outline presets removed. Bevel & Emboss rebuilt: gradient face + highlight/shadow edge-stroke shading toward/away from light (no ghost glyph copies), stronger defaults, all structure/shading settings live.
- Home green card: app icon inside, Create New Design box removed (New Design remains in grid/bottom nav), text kept. Cache v10.

## v11 (22 Dec 2026)
- Break Apart rebuilt on real glyph outlines: HarfBuzz shaping (bundled lib/hb.js+hb.wasm+hbjs.js) + opentype.js outlines, bidi runs for digits/Latin inside Urdu, contours split so every letter and dot (نقطہ) is a separate movable part, holes preserved, fitted exactly onto the rendered text position/size/rotation. Bundled TTFs for PDMS Kalam, Noto Nastaliq Urdu (regular+bold), Noto Naskh Arabic so outlines work offline; registry/uploaded TTF-OTF fonts also outline. WOFF-only fonts (e.g. some Google Fonts downloads) fall back to an improved high-res smoothed trace.
- ADD NEW rebuilt like the reference screenshot arrangement: grey cells, solid saturated rounded tiles with white recognisable glyphs (own-drawn), same order/colours family; Video/Audio/AI still excluded, Templates/Fonts after Backgrounds. Cache v11.

## v12 (22 Dec 2026)
- Google Fonts is now a proper online section (editor font sheet + home Fonts): dedicated "Search Google Fonts online…" box at top of the section, your saved Google Fonts shown first, online results below with count; tap downloads (internet first time) and applies to design text, saved fonts work offline. Existing included fonts kept.
- Home green banner made smart/small (compact padding, smaller title/icon). Removed the س logo box beside "Urdu Editor" and removed the top Download button next to Open File (Save in editor remains).
- Cache v12.

## v13 (22 Dec 2026)
- ADD NEW icons corrected per reference screenshot: Draw is a paint brush (handle, ferrule, bristle tip), Tools is crossed wrench + hammer, Special Text tile shows the English word "Special" in calligraphy script (bundled Dancing Script). All other ADD NEW glyphs checked against the screenshot. Cache v13.

## v17 (22 Dec 2026)
- ADD NEW Stock Images icon replaced with Mohsin-supplied stacked-images icon (white on coloured tile). Cache v17.

## v16 (22 Dec 2026)
- ADD NEW Tools icon replaced with Mohsin-supplied crossed hammer + wrench icon (white on coloured tile). Cache v16.

## v15 (22 Dec 2026)
- ADD NEW Tools / Pen Tool / Draw icons replaced with Mohsin-supplied icons (white on coloured tiles). Cache v15.

## v14 (22 Dec 2026)
- ADD NEW Draw/Tools/Pen Tool icons replaced with clean Lucide (ISC) paintbrush, crossed wrench+hammer, straight pen-tool in box.
- Added 50 real free fonts (Google Fonts, OFL): 20 Urdu, 10 Arabic (Amiri/Scheherazade Naskh, Aref Ruqaa, Rakkas/Mirza display-cursive, Kufi; closest free Thuluth/Diwani-style faces, existing Katibeh retained), 20 English. Arabic chip added. All Urdu fonts verified to contain Urdu-specific letters.
- Fast/lazy: fonts load only when their row is near screen or used in design (no loading all fonts), Break Apart libs (opentype/HarfBuzz) load on first use, scripts deferred, service worker precaches shell only; new fonts runtime-cached after first use. Cache v14.

## v18 (22 Dec 2026)
- ADD NEW Logos icon: clean white flower badge with centre hole on teal tile, like supplied reference; cache v18.
