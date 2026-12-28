{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const COLORS = ['#D9341C','#F5B81F','#1546D1','#0F7A5C','#5B2BD9','#E0457B','#12A5C9','#3A2A28'];
const hex = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#D9341C';
const onColor = c => { const n = parseInt(hex(c).slice(1), 16); return ((n>>16)*299 + (n>>8&255)*587 + (n&255)*114)/1000 > 150 ? '#24110f' : '#ffffff'; };
const S = {folders:{}, items:{}, ready:false, q:''}; // items: {id,folder,kind:'templat'|'poster',name,doc,at}
let db = null, assets = null, dl = null, E = null; // E = open editor state

// ---------- storage ----------
const chain = {};
function put(col, o) {
  const v = clone(o); S[col][v.id] = v; if (!db) return Promise.resolve();
  const k = col + '/' + v.id, run = () => db.doc(k).set(v);
  return chain[k] = (chain[k] || Promise.resolve()).catch(() => {}).then(run).catch(e => { note('Perubahan terakhir tidak dapat disimpan. Semak sambungan internet anda, kemudian ubah semula.'); throw e; });
}
function del(col, id) { delete S[col][id]; if (!db) return Promise.resolve(); const k = col + '/' + id;
  return chain[k] = (chain[k] || Promise.resolve()).catch(() => {}).then(() => db.doc(k).delete()).catch(() => note('Tidak dapat memadam. Cuba sekali lagi.')); }
const note = t => { $('#note').textContent = t || ''; $('#note').hidden = !t; };
const folders = () => Object.values(S.folders).sort((a, b) => (a.at||0) - (b.at||0));
const inside = (f, kind) => Object.values(S.items).filter(i => i.folder === f && i.kind === kind && i.doc).sort((a, b) => kind === 'poster' ? (b.at||0) - (a.at||0) : (a.at||0) - (b.at||0));
let tt; function toast(msg, act, fn) { const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button>${esc(act)}</button>` : ''}`; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, act ? 8000 : 3500); if (act) $('button', t).onclick = () => { t.hidden = true; fn(); }; }

// ---------- dialogs ----------
const dlg = $('#dlg');
function ask(html, cls = '') { dlg.className = cls; dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); return dlg; }
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-x]')) dlg.close(); });
function form(title, body, ok, fn) { ask(`<form><h2>${esc(title)}</h2>${body}<div class="acts"><button type="button" class="ghost" data-x>Batal</button><button class="main">${esc(ok)}</button></div></form>`);
  $('form', dlg).onsubmit = e => { e.preventDefault(); if (fn(e.target) !== false) dlg.close(); }; }
function menu(title, list) { ask(`<h2>${esc(title)}</h2>${list.map((l, i) => `<button data-i="${i}" class="${l[2]||''}">${esc(l[0])}</button>`).join('')}<button class="ghost" data-x>Tutup</button>`, 'menu');
  $$('[data-i]', dlg).forEach(b => b.onclick = () => { dlg.close(); list[b.dataset.i][1](); }); }
const nameField = (v, l = 'Nama') => `<label class="f"><span>${l}</span><input id="dn" value="${esc(v)}" maxlength="80" required autocomplete="off"></label>`;
const swatches = c => `<div class="f"><span>Warna folder</span><div class="sw">${COLORS.map(x => `<button type="button" aria-label="Warna ${x}" data-c="${x}" style="--s:${x}" class="${x === c ? 'on' : ''}"></button>`).join('')}</div></div>`;
const bindSw = () => $$('.sw button', dlg).forEach(b => b.onclick = () => $$('.sw button', dlg).forEach(o => o.classList.toggle('on', o === b)));
const pickedColor = () => $('.sw .on', dlg)?.dataset.c || COLORS[0];
const folderSelect = cur => `<label class="f"><span>Folder</span><select id="dfol">${folders().map(f => `<option value="${esc(f.id)}" ${f.id === cur ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>`;

function newFolder() {
  const sets = [...new Set(LAYOUTS.map(l => l.set))].filter(s => s !== 'Kosong');
  form('Folder baharu', nameField('', 'Nama folder') + swatches(COLORS[folders().length % COLORS.length]) + `<label class="f"><span>Mulakan dengan templat</span><select id="dset"><option value="">Folder kosong</option>${sets.map(s => `<option value="${s}">Set ${s} (${LAYOUTS.filter(l => l.set === s).length} templat)</option>`).join('')}</select></label>`, 'Cipta folder', () => {
    const f = {id:uid(), name:$('#dn').value.trim(), color:pickedColor(), at:Date.now()}; if (!f.name) return false;
    put('folders', f); LAYOUTS.filter(l => l.set === $('#dset').value).forEach((l, i) => put('items', {id:uid()+i, folder:f.id, kind:'templat', name:l.name, doc:l.doc, at:Date.now()+i}));
    go('f-' + f.id); }); bindSw();
}
function editFolder(f) { form('Ubah folder', nameField(f.name, 'Nama folder') + swatches(f.color), 'Simpan', () => { const n = $('#dn').value.trim(); if (!n) return false; put('folders', {...f, name:n, color:pickedColor()}); render(); }); bindSw(); }
function dropFolder(f) { const its = Object.values(S.items).filter(i => i.folder === f.id);
  form(`Padam folder "${f.name}"?`, `<p>${its.length} templat dan poster di dalamnya akan turut dipadam.</p>`, 'Padam folder', () => { its.forEach(i => del('items', i.id)); del('folders', f.id); go('');
    toast('Folder dipadam', 'Urung', () => { put('folders', f); its.forEach(i => put('items', i)); render(); }); }); }

function gallery(f) { // choose the starting layout for a new template
  let sz = 'ig'; const list = [...LAYOUTS].reverse();
  ask(`<h2>Templat baharu dalam ${esc(f.name)}</h2><label class="f"><span>Saiz</span><select id="dsz">${Object.entries(SIZES).map(([k, s]) => `<option value="${k}">${s.n} (${s.w} × ${s.h})</option>`).join('')}</select></label>
    <button id="dup" style="width:100%">Guna gambar poster sedia ada sebagai latar</button><div class="grid">${list.map((l, i) => `<div class="card"><button data-i="${i}" aria-label="${esc(l.name)}"><canvas></canvas></button><div><b>${esc(l.name)}</b></div></div>`).join('')}</div><div class="acts"><button class="ghost" data-x>Batal</button></div>`);
  const draw = () => $$('.card canvas', dlg).forEach((c, i) => drawPoster(c, resizeDoc(clone(list[i].doc), SIZES[sz].w, SIZES[sz].h), 260)); draw();
  $('#dsz').onchange = e => { sz = e.target.value; draw(); };
  const make = (name, doc) => { const it = {id:uid(), folder:f.id, kind:'templat', name, doc, at:Date.now()}; put('items', it); dlg.close(); go('p-' + it.id); };
  $$('[data-i]', dlg).forEach(b => b.onclick = () => { const l = list[b.dataset.i]; make(l.set === 'Kosong' ? 'Templat baharu' : l.name, resizeDoc(clone(l.doc), SIZES[sz].w, SIZES[sz].h)); });
  $('#dup').onclick = () => chooseFile(async (id, im) => { const w = 1080, h = Math.round(1080*im.height/im.width); make('Templat baharu', {w, h, bg:'#ffffff', els:[{...I(0, 0, w, h), asset:id, lock:true}]}); });
}

function useTemplate(t) { const it = {...clone(t), id:uid(), kind:'poster', name:`${t.name} ${new Date().toLocaleDateString('ms-MY', {day:'numeric', month:'short'})}`, at:Date.now()}; put('items', it); go('p-' + it.id); }
function itemMenu(i) { const tpl = i.kind === 'templat';
  menu(i.name, [[tpl ? 'Buat poster daripada templat ini' : 'Buka poster', () => tpl ? useTemplate(i) : go('p-' + i.id)], ...(tpl ? [['Ubah reka bentuk templat', () => go('p-' + i.id)]] : [['Simpan sebagai templat', () => saveAsTemplate(i)]]),
    ['Tukar nama', () => form('Tukar nama', nameField(i.name), 'Simpan', () => { const n = $('#dn').value.trim(); if (!n) return false; put('items', {...i, name:n}); render(); })],
    ['Salin', () => { put('items', {...clone(i), id:uid(), name:i.name + ' (salinan)', at:Date.now()}); render(); }],
    ['Pindah ke folder lain', () => form('Pindah ke folder', folderSelect(i.folder), 'Pindah', () => { put('items', {...i, folder:$('#dfol').value}); render(); toast('Dipindahkan'); })],
    ['Padam', () => { del('items', i.id); render(); toast((tpl ? 'Templat' : 'Poster') + ' dipadam', 'Urung', () => { put('items', i); render(); }); }, 'bad']]); }
function saveAsTemplate(i) { form('Simpan sebagai templat', nameField(i.name, 'Nama templat') + folderSelect(i.folder), 'Simpan templat', () => { const n = $('#dn').value.trim(); if (!n) return false;
  put('items', {id:uid(), folder:$('#dfol').value, kind:'templat', name:n, doc:clone(i.doc), at:Date.now()}); if (!E) render(); toast('Templat disimpan'); }); }

// ---------- pages ----------
function go(h) { if (location.hash.slice(1) === h) return render(); if (h) location.hash = h; else { history.replaceState(null, '', location.pathname + location.search); render(); } }
addEventListener('hashchange', () => render());
let thumbs = [];
function paint() { thumbs.forEach(([c, d, w]) => c.isConnected && drawPoster(c, d, w)); if (E) redraw(); }
function render() {
  if (!S.ready) return; const h = location.hash.slice(1), id = h.slice(2);
  if (h.startsWith('p-') && S.items[id]) { if (E?.it.id !== id) openEditor(S.items[id]); return; }
  if (E) closeEditor();
  $('#ed').hidden = true; $('#view').hidden = false; thumbs = [];
  if (h.startsWith('f-') && S.folders[id]) folderPage(S.folders[id]); else home();
}
function home() {
  const fs = folders(), q = S.q.toLowerCase(), hit = fs.filter(f => !q || f.name.toLowerCase().includes(q) || Object.values(S.items).some(i => i.folder === f.id && String(i.name).toLowerCase().includes(q)));
  $('#view').innerHTML = `<div class="top"><div class="wrap"><div><h1>Studio Poster</h1><p>Pilih folder, pilih templat, tukar isi dan muat turun.</p></div><button id="nf">Folder baharu</button></div></div>
    <div class="wrap">${fs.length ? `<div class="search"><input id="q" type="search" placeholder="Cari folder, templat atau poster" aria-label="Cari" value="${esc(S.q)}"></div>` : `<div class="empty" style="margin-block:30px"><h2>Belum ada folder</h2><p>Cipta folder pertama, contohnya mengikut jenama, sekolah atau majlis.</p><button class="main" id="nf2">Cipta folder</button></div>`}
    <div class="folders">${hit.map(f => `<button class="folder" data-f="${esc(f.id)}" style="--c:${hex(f.color)};--t:${onColor(f.color)}"><div class="back"></div>${inside(f.id, 'templat').slice(0, 3).map(() => '<canvas></canvas>').join('')}<div class="front"><b>${esc(f.name)}</b><span>${inside(f.id, 'templat').length} templat, ${inside(f.id, 'poster').length} poster</span></div></button>`).join('')}</div>${fs.length && !hit.length ? '<p>Tiada padanan untuk carian ini.</p>' : ''}</div>`;
  $('#nf').onclick = newFolder; if ($('#nf2')) $('#nf2').onclick = newFolder;
  if ($('#q')) $('#q').oninput = e => { S.q = e.target.value; const p = e.target.selectionStart; home(); $('#q').focus(); $('#q').setSelectionRange(p, p); };
  thumbs = []; $$('.folder').forEach(b => { b.onclick = () => go('f-' + b.dataset.f); const t = inside(b.dataset.f, 'templat'); $$('canvas', b).forEach((c, i) => thumbs.push([c, t[i].doc, 260])); }); paint();
}
function folderPage(f) {
  const q = S.q.toLowerCase(), tp = inside(f.id, 'templat'), po = inside(f.id, 'poster');
  const card = i => `<div class="card"><button data-o="${esc(i.id)}" aria-label="${esc(i.kind === 'templat' ? 'Guna templat ' + i.name : 'Buka ' + i.name)}"><canvas></canvas></button><div><b>${esc(i.name)}</b><button data-m="${esc(i.id)}" aria-label="Pilihan untuk ${esc(i.name)}">⋯</button></div></div>`;
  $('#view').innerHTML = `<div class="head" style="--c:${hex(f.color)};--t:${onColor(f.color)}"><div class="wrap"><button id="bk">← Semua folder</button><h1>${esc(f.name)}</h1><div class="acts"><button id="fe">Ubah nama dan warna</button><button id="fd">Padam folder</button></div></div></div>
    <div class="wrap"><section class="sec"><h2>Templat</h2><p>Tekan templat untuk membuat poster baharu. Templat asal tidak berubah.</p><div class="grid">${tp.map(card).join('')}<div class="card"><button class="new" id="nt">Tambah templat</button><div style="min-height:44px"></div></div></div></section>
    <section class="sec" style="padding-bottom:60px"><h2>Poster saya</h2>${po.length ? `<div class="grid">${po.map(card).join('')}</div>` : '<div class="empty"><p>Poster yang anda buat daripada templat akan disimpan di sini.</p></div>'}</section></div>`;
  $('#bk').onclick = () => go(''); $('#fe').onclick = () => editFolder(f); $('#fd').onclick = () => dropFolder(f); $('#nt').onclick = () => gallery(f);
  thumbs = $$('[data-o]').map(b => { const i = S.items[b.dataset.o]; b.onclick = () => i.kind === 'templat' ? useTemplate(i) : go('p-' + i.id); return [$('canvas', b), i.doc, 420]; });
  $$('[data-m]').forEach(b => b.onclick = () => itemMenu(S.items[b.dataset.m])); paint();
}

// ---------- images ----------
let fileCb; const fi = $('#file');
function chooseFile(cb) { fileCb = cb; fi.value = ''; fi.click(); }
fi.onchange = async () => { const f = fi.files[0]; if (!f) return; toast('Memuat naik gambar…');
  try { const bm = await createImageBitmap(f), k = Math.min(1, 2400/Math.max(bm.width, bm.height)), c = document.createElement('canvas'); c.width = Math.round(bm.width*k); c.height = Math.round(bm.height*k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
    const keep = /png|webp|svg|gif/.test(f.type), blob = await new Promise(r => c.toBlob(r, keep ? 'image/png' : 'image/jpeg', .9)); let id;
    if (assets) { id = (await assets.upload(blob)).id; pic(id, blob); } else id = c.toDataURL(keep ? 'image/png' : 'image/jpeg', .85);
    fileCb(id, c); toast(assets ? 'Gambar dimasukkan' : 'Gambar dimasukkan, tetapi mungkin tidak dapat disimpan di sini');
  } catch (e) { toast(e?.code ? 'Muat naik gagal: ' + (e.message || e.code) : 'Fail ini tidak dapat dibuka. Cuba JPG atau PNG.'); } };
async function pickImage(cb) {
  if (!assets) return chooseFile(cb); let list = []; ask('<h2>Pilih gambar</h2><p>Memuatkan…</p>');
  try { list = (await assets.list()).assets.filter(a => /^image\//.test(a.contentType || 'image/')); } catch {}
  if (!dlg.open) return;
  ask(`<h2>Pilih gambar</h2><button class="main" id="up" style="width:100%">Muat naik gambar baharu</button>${list.length ? '<h3 style="margin-top:18px">Pernah dimuat naik</h3><div class="pics"></div>' : ''}<div class="acts"><button class="ghost" data-x>Batal</button></div>`);
  $('#up').onclick = () => { dlg.close(); chooseFile(cb); };
  list.slice(0, 60).forEach(a => { const b = document.createElement('button'), m = new Image(); m.src = a.url || '/_blob/' + a.id; m.alt = 'Gambar'; m.loading = 'lazy'; b.append(m); b.onclick = () => { dlg.close(); cb(a.id); }; $('.pics', dlg).append(b); });
}

// ---------- editor ----------
const sel = () => E && E.sel != null ? E.d.els[E.sel] : null;
function openEditor(it, d) {
  if (E) closeEditor(); thumbs = [];
  E = {it:clone(it), d:clone(d || it.doc), sel:null, undo:[], redo:[], dirty:!!d}; $('#view').hidden = true; const r = $('#ed'); r.hidden = false; const tpl = it.kind === 'templat';
  r.innerHTML = `<div class="bar"><button id="eb" aria-label="Kembali ke folder">← Folder</button><input id="en" aria-label="Nama" value="${esc(it.name)}" maxlength="80"><span id="stat">${tpl ? 'Templat' : 'Disimpan'}</span><button id="eu" aria-label="Urung">↶</button><button id="er" aria-label="Buat semula">↷</button><button id="em" aria-label="Lagi">⋯</button><button class="main" id="ed-dl">Muat turun</button></div>
    <div class="tools"><button data-a="text">+ Teks</button><button data-a="img">+ Gambar</button><button data-a="rect">+ Kotak</button><button data-a="oval">+ Bulatan</button><button data-a="art">+ Hiasan</button></div>
    <div id="stage"><div id="sheet"><canvas aria-label="Pratonton poster"></canvas><div id="gx" hidden></div><div id="sel" hidden><i data-h="nw"></i><i data-h="se"></i></div></div></div><div id="panel"></div>`;
  $('#eb').onclick = () => go('f-' + E.it.folder); $('#eu').onclick = () => hist('undo', 'redo'); $('#er').onclick = () => hist('redo', 'undo');
  $('#en').oninput = e => { E.it.name = e.target.value.trim() || 'Tanpa nama'; touch(); };
  $('#ed-dl').onclick = download;
  $('#em').onclick = () => { flush(); const i = S.items[E.it.id]; menu(i.name, [...(tpl ? [['Buat poster daripada templat ini', () => useTemplate(S.items[i.id])]] : []), [tpl ? 'Salin sebagai templat lain' : 'Simpan sebagai templat', () => saveAsTemplate(S.items[i.id])]]); };
  $$('.tools button').forEach(b => b.onclick = () => addEl(b.dataset.a));
  $('#sheet').onpointerdown = down; $('#sheet').ondblclick = () => $('#panel textarea')?.focus();
  stageRO.disconnect(); stageRO.observe($('#stage')); redraw(); panel(); if (d) touch();
}
const stageRO = new ResizeObserver(() => E && redraw());
function closeEditor() { flush(); stageRO.disconnect(); E = null; $('#ed').innerHTML = ''; }
let raf; function redraw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (!E) return; const st = $('#stage'), k = Math.min((st.clientWidth-36)/E.d.w, (st.clientHeight-36)/E.d.h); if (k <= 0) return; E.k = k;
  const sh = $('#sheet'); sh.style.width = E.d.w*k + 'px'; sh.style.height = E.d.h*k + 'px'; drawPoster($('canvas', sh), E.d, E.d.w*k*Math.min(2, devicePixelRatio||1)); box(); }); }
function box() { const e = sel(), b = $('#sel'); b.hidden = !e; if (e) Object.assign(b.style, {left:e.x*E.k+'px', top:e.y*E.k+'px', width:e.w*E.k+'px', height:e.h*E.k+'px', transform:e.rot ? `rotate(${e.rot}deg)` : ''}); $('#eu').disabled = !E.undo.length; $('#er').disabled = !E.redo.length; }
let mt = 0, mk = '';
function mark(key) { const n = Date.now(); if (key && key === mk && n - mt < 1200) { mt = n; return; } mk = key || ''; mt = n; E.undo.push(JSON.stringify(E.d)); if (E.undo.length > 80) E.undo.shift(); E.redo = []; }
function hist(a, b) { if (!E[a].length) return; E[b].push(JSON.stringify(E.d)); E.d = JSON.parse(E[a].pop()); mk = ''; if (!sel()) E.sel = null; touch(); redraw(); panel(); }
let sv; function touch() { E.dirty = true; $('#stat').textContent = 'Menyimpan…'; clearTimeout(sv); sv = setTimeout(flush, 800); }
function flush() { clearTimeout(sv); if (!E || !E.dirty) return; E.dirty = false; const id = E.it.id; put('items', {...E.it, doc:E.d, at:E.it.kind === 'poster' ? Date.now() : E.it.at}).then(() => { if (E?.it.id === id && !E.dirty) $('#stat').textContent = db ? 'Disimpan' : 'Belum disimpan'; }, () => { if (E?.it.id === id) { E.dirty = true; $('#stat').textContent = 'Gagal disimpan'; } }); }
addEventListener('visibilitychange', () => document.hidden && flush()); addEventListener('pagehide', flush);
const change = (key, fn) => { mark(key); fn(); touch(); redraw(); };

function addEl(t) { const {w, h} = E.d, u = Math.min(w, h), add = e => { change('', () => { E.d.els.push(e); E.sel = E.d.els.length-1; }); panel(); }, mid = (a, b) => [Math.round((w-a)/2), Math.round((h-b)/2), Math.round(a), Math.round(b)];
  if (t === 'text') add({...T(...mid(w*.8, u*.12), 'Teks baharu', Math.round(u*.07)), color:'#1a1719', pill:'#ffffff'});
  if (t === 'rect') add(R(...mid(u*.5, u*.3), '#D9341C', {r:20})); if (t === 'oval') add({t:'oval', ...(([x,y,w,h]) => ({x,y,w,h}))(mid(u*.4, u*.4)), color:'#FFD23F'});
  if (t === 'img') pickImage(id => add({...I(...mid(u*.5, u*.5)), asset:id, contain:true}));
  if (t === 'art') { const ks = Object.keys(ART_NAMES); ask(`<h2>Pilih hiasan</h2><div class="pics">${ks.map(k => `<button data-k="${k}" aria-label="${ART_NAMES[k]}" title="${ART_NAMES[k]}"><canvas></canvas></button>`).join('')}</div><div class="acts"><button class="ghost" data-x>Batal</button></div>`);
    $$('[data-k]', dlg).forEach(b => { const k = b.dataset.k, C = ['#D9341C', '#FFD23F']; drawPoster($('canvas', b), {w:300, h:300, bg:'#f3ddd6', els:[A(k, 20, 20, 260, 260, ...C)]}, 170); b.onclick = () => { dlg.close(); add(A(k, ...(FILL[k] ? [0, Math.round(h*.7), w, Math.round(h*.3)] : mid(u*.35, u*.35)), ...C)); }; }); }
}
function down(ev) {
  const r = $('#sheet').getBoundingClientRect(), P = e => [(e.clientX-r.left)/E.k, (e.clientY-r.top)/E.k], [x0, y0] = P(ev), hd = ev.target.dataset.h, {w:DW, h:DH, els} = E.d;
  if (!hd) { const inb = e => x0 >= e.x && x0 <= e.x+e.w && y0 >= e.y && y0 <= e.y+e.h, big = e => e.lock || (e.t !== 'text' && e.w*e.h > DW*DH*.55 && !(e.t === 'img'));
    let i = -1; for (let j = els.length-1; j >= 0; j--) if (inb(els[j]) && !big(els[j])) { i = j; break; }
    if ((i < 0 ? null : i) !== E.sel) { E.sel = i < 0 ? null : i; panel(); box(); } if (i < 0) return; }
  const e = sel(); if (!e || (e.lock && !hd)) return; ev.preventDefault(); document.activeElement?.blur?.(); $('#sheet').setPointerCapture(ev.pointerId); const o = {...e}; let moved = false; const sh = $('#sheet');
  sh.onpointermove = m => { const [x, y] = P(m); let dx = x-x0, dy = y-y0; if (!moved && Math.hypot(dx, dy)*E.k < 4) return; if (!moved) { moved = true; mark(''); }
    if (!hd) { e.x = Math.round(o.x+dx); e.y = Math.round(o.y+dy); const snap = Math.abs(e.x+e.w/2-DW/2) < 8/E.k; if (snap) e.x = Math.round((DW-e.w)/2); $('#gx').hidden = !snap; }
    else { const q = hd === 'nw' ? -1 : 1; let w = Math.max(24, o.w+q*dx), h = Math.max(24, o.h+q*dy); if (e.t === 'oval' || e.round || (e.t === 'art' && OBJ[e.kind])) { const s = Math.max(w/o.w, h/o.h); w = o.w*s; h = o.h*s; }
      if (e.t === 'text') e.size = Math.max(10, Math.round(o.size*Math.sqrt(w*h/(o.w*o.h)))); if (q < 0) { e.x = Math.round(o.x+o.w-w); e.y = Math.round(o.y+o.h-h); } e.w = Math.round(w); e.h = Math.round(h); }
    redraw(); };
  sh.onpointerup = sh.onpointercancel = () => { sh.onpointermove = sh.onpointerup = sh.onpointercancel = null; $('#gx').hidden = true; if (moved) { touch(); panel(); } };
}
addEventListener('keydown', ev => { if (!E || dlg.open) return; const inF = /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName), c = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
  if (c && k === 'z' && !inF) { ev.preventDefault(); ev.shiftKey ? hist('redo', 'undo') : hist('undo', 'redo'); return; } if (c && k === 'y' && !inF) { ev.preventDefault(); hist('redo', 'undo'); return; }
  if (inF || !sel()) return; const s = ev.shiftKey ? 20 : 2, m = {arrowleft:[-s,0], arrowright:[s,0], arrowup:[0,-s], arrowdown:[0,s]}[k];
  if (m) { ev.preventDefault(); change('nudge', () => { sel().x += m[0]; sel().y += m[1]; }); } else if (k === 'delete' || k === 'backspace') { ev.preventDefault(); act('del'); } else if (k === 'escape') { E.sel = null; panel(); box(); } else if (c && k === 'd') { ev.preventDefault(); act('dup'); } });
function act(a) { const i = E.sel, L = E.d.els; change('', () => { if (a === 'del') { L.splice(i, 1); E.sel = null; } if (a === 'dup') { L.push({...clone(L[i]), x:L[i].x+30, y:L[i].y+30}); E.sel = L.length-1; }
    if (a === 'up' && i < L.length-1) { [L[i], L[i+1]] = [L[i+1], L[i]]; E.sel++; } if (a === 'dn' && i > 0) { [L[i], L[i-1]] = [L[i-1], L[i]]; E.sel--; } if (a === 'mid') L[i].x = Math.round((E.d.w-L[i].w)/2); }); panel(); }

const F = {
  color:(k, l, v) => `<label class="f"><span>${l}</span><input type="color" data-k="${k}" value="${hex(v || '#ffffff')}"></label>`,
  range:(k, l, v, a, b, s = 1) => `<label class="f"><span>${l}</span><input type="range" data-k="${k}" data-n value="${v}" min="${a}" max="${b}" step="${s}"></label>`,
  sel:(k, l, v, o, n) => `<label class="f"><span>${l}</span><select data-k="${k}" ${n ? 'data-n' : ''}>${o.map(([a, t]) => `<option value="${a}" ${String(a) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`,
  chk:(k, l, v) => `<label class="chk"><input type="checkbox" data-k="${k}" ${v ? 'checked' : ''}>${l}</label>`
};
const label = e => ({text:'Teks', img:'Gambar', rect:'Kotak', oval:'Bulatan', art:'Hiasan: ' + (ART_NAMES[e.kind] || '')}[e.t] || 'Bahagian');
function panel() {
  const p = $('#panel'), e = sel(), d = E.d, top = p.scrollTop;
  if (!e) {
    const tx = d.els.map((x, i) => [x, i]).filter(([x]) => x.t === 'text'), im = d.els.map((x, i) => [x, i]).filter(([x]) => x.t === 'img'), deco = d.els.map((x, i) => [x, i]).filter(([x]) => !/text|img/.test(x.t)), sz = Object.entries(SIZES).find(([, s]) => s.w === d.w && s.h === d.h)?.[0] || '';
    p.innerHTML = `<h3>Isi poster</h3>${im.map(([x, i], n) => `<div class="f"><span>Gambar${im.length > 1 ? ' ' + (n+1) : ''}</span><div class="acts"><button data-pic="${i}">${x.asset ? 'Tukar gambar' : 'Pilih gambar'}</button><button class="ghost" data-s="${i}">Laras</button></div></div>`).join('')}
      ${tx.map(([x, i], n) => `<label class="f"><span>Teks ${n+1}</span><textarea data-t="${i}" rows="${Math.min(4, Math.max(1, Math.ceil(String(x.text).length/34)))}">${esc(x.text)}</textarea></label>`).join('')}<p style="color:var(--dim);font-size:15px">Untuk menukar fon, warna atau kedudukan, tekan bahagian itu pada poster.</p>
      <h3>Saiz dan latar</h3>${`<label class="f"><span>Saiz</span><select id="psz">${sz ? '' : `<option value="">${d.w} × ${d.h}</option>`}${Object.entries(SIZES).map(([k, s]) => `<option value="${k}" ${k === sz ? 'selected' : ''}>${s.n}</option>`).join('')}</select></label>`}
      <div class="two"><label class="f"><span>Warna latar</span><input type="color" id="bg1" value="${hex(d.bg)}"></label>${d.bg2 ? `<label class="f"><span>Warna bawah</span><input type="color" id="bg2" value="${hex(d.bg2)}"></label>` : ''}</div><label class="chk"><input type="checkbox" id="bgg" ${d.bg2 ? 'checked' : ''}>Latar dua warna</label>
      ${deco.length ? `<h3>Bentuk dan hiasan</h3><div class="acts">${deco.map(([x, i]) => `<button data-s="${i}">${esc(label(x).replace('Hiasan: ', ''))}</button>`).join('')}</div>` : ''}`;
    $$('[data-t]', p).forEach(t => { t.oninput = () => change('t' + t.dataset.t, () => d.els[t.dataset.t].text = t.value); });
    $$('[data-pic]', p).forEach(b => b.onclick = () => setPic(+b.dataset.pic)); $$('[data-s]', p).forEach(b => b.onclick = () => { E.sel = +b.dataset.s; panel(); box(); });
    $('#psz').onchange = v => { const s = SIZES[v.target.value]; if (s) { change('', () => resizeDoc(d, s.w, s.h)); panel(); } };
    $('#bg1').oninput = v => change('bg', () => d.bg = v.target.value); if ($('#bg2')) $('#bg2').oninput = v => change('bg2', () => d.bg2 = v.target.value);
    $('#bgg').onchange = v => { change('', () => v.target.checked ? d.bg2 = '#24110f' : delete d.bg2); panel(); };
  } else {
    let h = `<div class="acts" style="justify-content:space-between;margin-bottom:12px"><h3 style="margin:0">${esc(label(e))}</h3><button id="pd">Siap</button></div>`;
    if (e.t === 'text') h += `<label class="f"><span>Tulisan</span><textarea data-k="text" rows="3">${esc(e.text)}</textarea></label>` + F.sel('font', 'Fon', e.font, FONTS.map(f => [f, f])) + `<div class="two">${F.sel('weight', 'Ketebalan', e.weight, [[400,'Biasa'],[500,'Sederhana'],[600,'Separa tebal'],[700,'Tebal'],[800,'Lebih tebal'],[900,'Paling tebal']], 1)}${F.sel('align', 'Susunan', e.align || 'center', [['left','Kiri'],['center','Tengah'],['right','Kanan']])}</div>` + F.range('size', 'Saiz tulisan maksimum', e.size, 14, 420) + `<div class="two">${F.color('color', 'Warna', e.color)}${e.pill ? F.color('pill', 'Warna label', e.pill) : ''}</div>` + F.chk('gold', 'Kesan emas', e.gold) + F.chk('shadow', 'Bayang', e.shadow) + F.chk('upper', 'Huruf besar semua', e.upper) + F.chk('_pill', 'Label di belakang teks', e.pill);
    if (e.t === 'img') h += `<button class="main" id="pp" style="width:100%;margin-bottom:12px">${e.asset ? 'Tukar gambar' : 'Pilih gambar'}</button>` + F.range('zoom', 'Zum', e.zoom || 1, 1, 4, .02) + F.range('px', 'Geser kiri dan kanan', e.px ?? .5, 0, 1, .01) + F.range('py', 'Geser atas dan bawah', e.py ?? .5, 0, 1, .01) + F.range('r', 'Bucu bulat', e.r || 0, 0, 200) + F.chk('contain', 'Tunjuk seluruh gambar', e.contain) + F.chk('round', 'Bentuk bulat', e.round);
    if (/rect|oval/.test(e.t)) h += F.color('color', 'Warna', e.color) + F.chk('gold', 'Kesan emas', e.gold) + (e.t === 'rect' ? F.range('r', 'Bucu bulat', e.r || 0, 0, 300) + F.chk('fade', 'Pudar dari atas ke bawah', e.fade) : '');
    if (e.t === 'art') h += `<div class="two">${F.color('color', 'Warna 1', e.color)}${F.color('color2', 'Warna 2', e.color2)}</div>`;
    h += F.range('op', 'Kelegapan', e.op ?? 1, .05, 1, .05) + F.range('rot', 'Putaran', e.rot || 0, -180, 180) + F.chk('lock', 'Kunci kedudukan', e.lock) + `<h3>Susun</h3><div class="acts">${[['mid','Letak di tengah'],['up','Ke depan'],['dn','Ke belakang'],['dup','Salin'],['del','Padam']].map(([a, t]) => `<button data-act="${a}" class="${a === 'del' ? 'bad' : ''}">${t}</button>`).join('')}</div>`;
    p.innerHTML = h; $('#pd').onclick = () => { E.sel = null; panel(); box(); }; if ($('#pp')) $('#pp').onclick = () => setPic(E.sel);
    $$('[data-act]', p).forEach(b => b.onclick = () => act(b.dataset.act));
    $$('[data-k]', p).forEach(f => f.oninput = () => { const k = f.dataset.k, v = f.type === 'checkbox' ? f.checked : 'n' in f.dataset ? +f.value : f.value;
      change(k, () => { if (k === '_pill') v ? e.pill = '#F5C84C' : delete e.pill; else e[k] = v; if (k === 'round' && v) { const s = Math.min(e.w, e.h); e.x += Math.round((e.w-s)/2); e.y += Math.round((e.h-s)/2); e.w = e.h = s; } }); if (k === '_pill') panel(); if (k === 'font') loadFonts([E.d]); });
  }
  p.dataset.for === String(E.sel) ? p.scrollTop = top : p.scrollTop = 0; p.dataset.for = String(E.sel);
}
function setPic(i) { const ed = E; pickImage(id => { if (E !== ed || !E.d.els[i]) return; change('', () => { const e = E.d.els[i]; e.asset = id; e.zoom = 1; }); panel(); }); }

// ---------- export ----------
function download() {
  if (!dl) return toast('Muat turun tidak tersedia di paparan ini. Buka app ini di claude.ai.'); const empty = E.d.els.some(e => e.t === 'img' && !e.asset);
  ask(`<h2>Muat turun poster</h2>${empty ? '<p style="margin-bottom:10px">Ada ruang gambar yang belum diisi. Ruang itu akan dibiarkan kosong.</p>' : ''}<button data-t="png">PNG, untuk media sosial dan WhatsApp</button><button data-t="jpg">JPG, saiz fail lebih kecil</button><button data-t="pdf">PDF, untuk dicetak</button><button class="ghost" data-x>Batal</button>`, 'menu');
  $$('[data-t]', dlg).forEach(b => b.onclick = async () => { const t = b.dataset.t, d = clone(E.d), name = (E.it.name || 'poster').replace(/[\\/:*?"<>|]+/g, '-'); b.disabled = true; b.textContent = 'Menyediakan fail…';
    try { const c = document.createElement('canvas'); drawPoster(c, d, d.w*2, false); let data = await new Promise((ok, no) => { try { c.toBlob(x => x ? ok(x) : no(Error('blob')), t === 'png' ? 'image/png' : 'image/jpeg', .93); } catch (e) { no(e); } });
      if (t === 'pdf') data = await toPDF(data, d, c.width, c.height); await dl.save({filename:`${name}.${t}`, data}); toast('Poster dimuat turun');
    } catch (e) { toast(e?.code === 'declined' ? 'Muat turun dibatalkan' : e?.name === 'SecurityError' ? 'Gambar dalam poster ini tidak dapat dieksport. Muat naik semula gambar itu.' : 'Muat turun tidak berjaya. Cuba sekali lagi.'); } dlg.close(); });
}

// ---------- start ----------
const loaded = new Set();
async function loadFonts(docs) { const want = new Set(); docs.forEach(d => d.els.forEach(e => e.t === 'text' && want.add(`${e.weight||700} 40px "${e.font||'Montserrat'}"`))); const n = [...want].filter(f => !loaded.has(f)); if (!n.length) return; n.forEach(f => loaded.add(f)); await Promise.allSettled(n.map(f => document.fonts.load(f))); paint(); }
let rt; onPic = () => { clearTimeout(rt); rt = setTimeout(paint, 60); };
const fontsNow = () => loadFonts(Object.values(S.items).filter(i => i.doc).map(i => i.doc));
async function start(saved) {
  loadFonts(LAYOUTS.map(l => l.doc)); const use = n => Promise.resolve(window.claude?.use?.(n) ?? null).catch(() => null);
  use('assets').then(a => assets = a); use('downloads').then(a => dl = a);
  const got = {}, boot = () => { if (S.ready || !got.folders || !got.items) return; clearTimeout(slow); S.ready = true; note(''); const d = saved?.d, i = d && S.items[d.id]; if (i && location.hash === '#p-' + d.id) openEditor(i, d.doc); else render(); fontsNow(); };
  const slow = setTimeout(() => note('Folder anda lambat dimuatkan. Semak sambungan internet, atau pastikan anda telah log masuk ke Claude.'), 10000);
  db = await use('db');
  if (!db) { got.folders = got.items = 1; boot(); note('Simpanan tidak tersedia di paparan ini, jadi folder dan poster tidak akan kekal. Buka app ini di claude.ai semasa log masuk.'); return; }
  for (const col of ['folders', 'items']) db.collection(col).onSnapshot(s => { if (!got[col] && s.metadata?.fromCache && !s.docs.length) return; const m = {}; s.docs.forEach(x => m[x.id] = {...clone(x.data()), id:x.id}); if (E && col === 'items') m[E.it.id] = S.items[E.it.id] || m[E.it.id]; const same = JSON.stringify(m) === JSON.stringify(S[col]); S[col] = m; got[col] = 1;
    if (!S.ready) boot(); else if (!E && !same && !(document.activeElement?.id === 'q')) { render(); fontsNow(); } }, () => note('Folder tidak dapat dimuatkan. Muat semula halaman ini.'));
}
const hot = window.claude?.hot; hot?.snapshot?.(() => E && E.dirty ? {d:{id:E.it.id, doc:E.d}} : {});
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
