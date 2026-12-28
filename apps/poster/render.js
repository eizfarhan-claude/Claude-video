// Poster renderer. A poster is {w,h,bg,els:[...]}; every element has a box x,y,w,h in poster pixels.
const FONTS = ['Montserrat','Poppins','Anton','Oswald','Playfair Display','Baloo 2','Archivo','Pacifico'];
const SIZES = {
  ig:{n:'Instagram 4:5',w:1080,h:1350}, story:{n:'TikTok / Story',w:1080,h:1920}, sq:{n:'Segi empat sama',w:1080,h:1080},
  a4:{n:'A4 menegak',w:1240,h:1754}, a4l:{n:'A4 melintang',w:1754,h:1240}};
const clone = o => JSON.parse(JSON.stringify(o));

const Pics = {}; // asset id or data: url -> {img, state}
let onPic = () => {};
function pic(id, blob) {
  if (Pics[id]) return Pics[id];
  const p = Pics[id] = {img:null, state:'load'};
  (async () => {
    let src, own = blob;
    if (!own && !id.startsWith('data:')) try { const r = await fetch('/_blob/' + id); if (r.ok) own = await r.blob(); } catch {}
    src = own ? URL.createObjectURL(own) : id.startsWith('data:') ? id : '/_blob/' + id;
    const im = new Image();
    if (!own && !id.startsWith('data:')) im.crossOrigin = 'anonymous';
    im.onload = () => { p.img = im; p.state = 'ok'; onPic(id); };
    im.onerror = () => { p.state = 'err'; onPic(id); };
    im.src = src;
  })();
  return p;
}

const gold = (c, y, h) => { const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0,'#FFF1B8'); g.addColorStop(.35,'#F7D774'); g.addColorStop(.7,'#D9A93A'); g.addColorStop(1,'#B07A1F'); return g; };
const alpha = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, '0');
const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const star = (c, x, y, r, n = 5, k = .42) => poly(c, Array.from({length:n*2}, (_, i) => { const a = -Math.PI/2 + i*Math.PI/n, q = i%2 ? r*k : r; return [x + q*Math.cos(a), y + q*Math.sin(a)]; }));

// FILL art covers its whole box; OBJ art is drawn in a 100x100 square fitted inside the box.
const FILL = {
  sinar(c, w, h, a) { const R = Math.hypot(w, h), n = 18; c.fillStyle = a;
    for (let i = 0; i < n; i++) { const t = i*2*Math.PI/n, d = Math.PI/n/2; poly(c, [[w/2,h/2],[w/2+R*Math.cos(t-d),h/2+R*Math.sin(t-d)],[w/2+R*Math.cos(t+d),h/2+R*Math.sin(t+d)]]); } },
  songket(c, w, h, a, b) { const s = Math.min(w, h) < 200 ? Math.min(w, h) : 120, nx = Math.max(1, Math.round(w/s)), ny = Math.max(1, Math.round(h/s)), sx = w/nx, sy = h/ny;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = (i+.5)*sx, y = (j+.5)*sy, D = (q, f) => { c.fillStyle = f; poly(c, [[x,y-sy*q],[x+sx*q,y],[x,y+sy*q],[x-sx*q,y]]); };
      D(.48, a); D(.36, b); D(.25, a); c.fillStyle = b; star(c, x, y, Math.min(sx, sy)*.17, 8, .5); } },
  jalur(c, w, h, a) { c.fillStyle = a; const n = 14, s = h/n; for (let i = 0; i < n; i += 2) c.fillRect(0, i*s, w, s); },
  titik(c, w, h, a) { c.fillStyle = a; for (let y = 22, r = 0; y < h; y += 44, r++) for (let x = r%2 ? 44 : 22; x < w; x += 44) disc(c, x, y, 7); },
  konfeti(c, w, h, a, b) { let s = 7; const R = () => (s = s*16807%2147483647)/2147483647, n = Math.round(w*h/16000);
    for (let i = 0; i < n; i++) { c.save(); c.translate(R()*w, R()*h); c.rotate(R()*6); c.fillStyle = [a, b, '#ffffff'][i%3]; const z = 9 + R()*13;
      if (i%4 === 0) disc(c, 0, 0, z*.55); else c.fillRect(-z, -z*.3, z*2, z*.6); c.restore(); } },
  ombak(c, w, h, a, b) { [[b,0,.0],[a,.28,1.6]].forEach(([f, o, ph]) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) c.lineTo(x, h*(o + .16) + Math.sin(x/w*Math.PI*3 + ph)*h*.14); c.lineTo(w, h); c.fill(); }); },
  bukit(c, w, h, a, b) { c.fillStyle = b; c.beginPath(); c.moveTo(0,h); c.lineTo(0,h*.5); c.quadraticCurveTo(w*.25,-h*.1,w*.6,h*.55); c.quadraticCurveTo(w*.8,h*.1,w,h*.3); c.lineTo(w,h); c.fill();
    c.fillStyle = a; c.beginPath(); c.moveTo(0,h); c.lineTo(0,h*.85); c.quadraticCurveTo(w*.5,h*.2,w,h*.8); c.lineTo(w,h); c.fill(); }
};
const OBJ = {
  jongkong(c) { const bar = (x, y) => { c.fillStyle = '#F9DE86'; poly(c, [[x+7,y],[x+37,y],[x+42,y+7],[x+2,y+7]]); c.fillStyle = '#DDA935'; poly(c, [[x+2,y+7],[x+42,y+7],[x+45,y+23],[x-1,y+23]]);
      c.fillStyle = '#B67F20'; poly(c, [[x-1,y+20],[x+45,y+20],[x+45,y+23],[x-1,y+23]]); c.fillStyle = '#F4CB62'; c.fillRect(x+11, y+11, 22, 5); };
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(50, 87, 50, 6, 0, 0, 7); c.fill(); bar(4, 62); bar(52, 62); bar(28, 38); },
  syiling(c) { for (const [x, n] of [[22,4],[70,3],[46,6]]) for (let i = 0; i < n; i++) { const y = 86 - i*9; c.fillStyle = '#A8731A'; c.beginPath(); c.ellipse(x, y+5, 21, 8, 0, 0, 7); c.fill(); c.fillRect(x-21, y, 42, 5);
      c.fillStyle = '#F2C657'; c.beginPath(); c.ellipse(x, y, 21, 8, 0, 0, 7); c.fill(); c.fillStyle = '#DDA935'; c.beginPath(); c.ellipse(x, y, 15, 5, 0, 0, 7); c.fill(); } },
  ketupat(c, a, b) { c.strokeStyle = b; c.lineWidth = 2.5; c.beginPath(); c.moveTo(50,0); c.lineTo(50,16); c.moveTo(50,78); c.quadraticCurveTo(38,90,42,100); c.moveTo(50,78); c.quadraticCurveTo(62,90,58,100); c.stroke();
    c.save(); c.translate(50,47); c.rotate(Math.PI/4); const s = 9; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { c.fillStyle = (i+j)%2 ? a : b; c.fillRect(-22.5+i*s, -22.5+j*s, s-.4, s-.4); } c.restore(); },
  bulan(c, a, b) { c.fillStyle = a; c.beginPath(); c.arc(46, 50, 42, .75, 5.53); c.arc(60, 50, 33, 5.35, .93, true); c.fill(); c.fillStyle = b; star(c, 72, 50, 14); },
  bulanmy(c, a, b) { c.fillStyle = a; c.beginPath(); c.arc(40, 50, 39, .75, 5.53); c.arc(52, 50, 31, 5.35, .93, true); c.fill(); c.fillStyle = b; star(c, 73, 50, 25, 14, .5); },
  pelita(c, a, b) { c.fillStyle = b; c.beginPath(); c.moveTo(50,6); c.quadraticCurveTo(66,26,50,38); c.quadraticCurveTo(34,26,50,6); c.fill(); c.fillStyle = '#fff6cf'; c.beginPath(); c.ellipse(50,30,4,7,0,0,7); c.fill();
    c.fillStyle = a; c.fillRect(45,38,10,8); poly(c, [[34,46],[66,46],[74,86],[26,86]]); c.fillStyle = 'rgba(0,0,0,.18)'; poly(c, [[54,46],[66,46],[74,86],[56,86]]); c.fillStyle = a; c.fillRect(20,86,60,7); },
  piala(c, a) { c.strokeStyle = '#D9A93A'; c.lineWidth = 6; c.beginPath(); c.arc(24,28,13,1.2,5.2); c.stroke(); c.beginPath(); c.arc(76,28,13,-2,2); c.stroke();
    c.fillStyle = '#F2C657'; c.beginPath(); c.moveTo(24,8); c.lineTo(76,8); c.quadraticCurveTo(76,56,50,60); c.quadraticCurveTo(24,56,24,8); c.fill(); c.fillStyle = '#D9A93A'; c.beginPath(); c.moveTo(60,8); c.lineTo(76,8); c.quadraticCurveTo(76,56,50,60); c.quadraticCurveTo(62,46,60,8); c.fill();
    c.fillRect(45,58,10,16); c.fillStyle = a; c.fillRect(28,74,44,20); c.fillStyle = '#fff'; star(c, 46, 30, 12); },
  roket(c, a, b) { c.fillStyle = '#FFB020'; c.beginPath(); c.moveTo(40,74); c.quadraticCurveTo(50,112,60,74); c.fill(); c.fillStyle = a; poly(c, [[34,48],[18,72],[34,72]]); poly(c, [[66,48],[82,72],[66,72]]);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(50,2); c.quadraticCurveTo(74,30,64,76); c.lineTo(36,76); c.quadraticCurveTo(26,30,50,2); c.fill(); c.fillStyle = a; c.beginPath(); c.moveTo(50,2); c.quadraticCurveTo(61,13,65,27); c.lineTo(35,27); c.quadraticCurveTo(39,13,50,2); c.fill(); c.fillStyle = b; disc(c,50,43,9); c.fillStyle = '#fff'; disc(c,47,40,2.6); },
  corong(c, a, b) { c.fillStyle = a; poly(c, [[30,38],[78,12],[78,82],[30,60]]); c.fillStyle = b; c.fillRect(12,38,20,22); poly(c, [[20,60],[32,60],[38,88],[26,88]]); c.fillStyle = b; c.beginPath(); c.ellipse(78,47,7,35,0,0,7); c.fill();
    c.strokeStyle = a; c.lineWidth = 4; c.beginPath(); c.moveTo(90,30); c.lineTo(98,24); c.moveTo(91,47); c.lineTo(100,47); c.moveTo(90,64); c.lineTo(98,70); c.stroke(); },
  kelalang(c, a, b) { c.fillStyle = 'rgba(255,255,255,.9)'; poly(c, [[40,8],[60,8],[60,40],[86,88],[14,88],[40,40]]); c.fillStyle = a; poly(c, [[31,57],[69,57],[86,88],[14,88]]); c.fillStyle = b; c.fillRect(35,4,30,8); c.fillStyle = '#fff'; disc(c,42,72,4); disc(c,56,66,3); disc(c,62,79,5); },
  matahari(c, a, b) { c.fillStyle = b; star(c, 50, 50, 49, 14, .74); c.fillStyle = a; disc(c, 50, 50, 31); },
  buku(c, a, b) { c.fillStyle = a; poly(c, [[2,26],[50,34],[98,26],[98,84],[50,92],[2,84]]); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(8,20); c.quadraticCurveTo(34,16,50,28); c.lineTo(50,86); c.quadraticCurveTo(34,74,8,78); c.fill(); c.fillStyle = '#e9e6ee'; c.beginPath(); c.moveTo(92,20); c.quadraticCurveTo(66,16,50,28); c.lineTo(50,86); c.quadraticCurveTo(66,74,92,78); c.fill();
    c.fillStyle = b; for (const y of [34,44,54]) { c.fillRect(16,y,25,3); c.fillRect(59,y,25,3); } },
  bintang(c, a) { c.fillStyle = a; star(c, 50, 53, 50); }
};
const ART_NAMES = {jongkong:'Jongkong emas',syiling:'Syiling',piala:'Piala',roket:'Roket',kelalang:'Kelalang',buku:'Buku',corong:'Corong',bintang:'Bintang',ketupat:'Ketupat',bulan:'Bulan bintang',bulanmy:'Bulan dan bintang 14 bucu',pelita:'Pelita',matahari:'Matahari',sinar:'Sinar',songket:'Songket',konfeti:'Konfeti',titik:'Titik',jalur:'Jalur',ombak:'Ombak',bukit:'Bukit'};

const fontOf = (e, s) => `${e.weight||700} ${s}px "${e.font||'Montserrat'}", sans-serif`;
function wrap(c, txt, w) {
  const out = [];
  for (const para of String(txt).split('\n')) { let line = '';
    for (const word of para.split(' ')) { const t = line ? line + ' ' + word : word; if (line && c.measureText(t).width > w) { out.push(line); line = word; } else line = t; }
    out.push(line); }
  return out;
}
// Text shrinks until it fits its box, so changing the words never breaks a template.
function layoutText(c, e) {
  const txt = e.upper ? String(e.text).toUpperCase() : String(e.text), lh = e.lh || 1.12, pad = e.pill ? .45 : 0;
  let s = e.size, lines;
  for (;;) { c.font = fontOf(e, s); const W = e.w - pad*2*s; lines = wrap(c, txt, W);
    if (s <= 10 || (lines.length*s*lh <= e.h + 1 && lines.every(l => c.measureText(l).width <= W + 1))) break; s = Math.max(10, s*.96 - .5); }
  if (lines.length > 1) { let lo = e.w*.4, hi = e.w - pad*2*s; for (let i = 0; i < 7; i++) { const m = (lo+hi)/2, t = wrap(c, txt, m); if (t.length <= lines.length && t.every(l => c.measureText(l).width <= m)) { hi = m; lines = t; } else lo = m; } } // even line lengths
  return {s, lines, lh: s*lh, pad: pad*s};
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r||0, w/2, h/2))); }

function drawEl(c, e, live) {
  c.save();
  if (e.rot) { c.translate(e.x+e.w/2, e.y+e.h/2); c.rotate(e.rot*Math.PI/180); c.translate(-e.x-e.w/2, -e.y-e.h/2); }
  c.globalAlpha = e.op ?? 1;
  if (e.t === 'rect') { const g = e.fade && c.createLinearGradient(0, e.y, 0, e.y+e.h); if (g) { g.addColorStop(0, alpha(e.color,0)); g.addColorStop(.45, alpha(e.color,.8)); g.addColorStop(1, alpha(e.color,.97)); }
    c.fillStyle = g || (e.gold ? gold(c, e.y, e.h) : e.color); rr(c, e.x, e.y, e.w, e.h, e.r); c.fill(); }
  else if (e.t === 'oval') { c.fillStyle = e.gold ? gold(c, e.y, e.h) : e.color; c.beginPath(); c.ellipse(e.x+e.w/2, e.y+e.h/2, e.w/2, e.h/2, 0, 0, 7); c.fill(); }
  else if (e.t === 'art') { const a = e.color||'#000000', b = e.color2||'#ffffff';
    if (FILL[e.kind]) { c.beginPath(); c.rect(e.x, e.y, e.w, e.h); c.clip(); c.translate(e.x, e.y); FILL[e.kind](c, e.w, e.h, a, b); }
    else if (OBJ[e.kind]) { const s = Math.min(e.w, e.h)/100; c.translate(e.x+e.w/2-50*s, e.y+e.h/2-50*s); c.scale(s, s); OBJ[e.kind](c, a, b); } }
  else if (e.t === 'img') { const p = e.asset && pic(e.asset), im = p && p.img;
    rr(c, e.x, e.y, e.w, e.h, e.round ? 1e4 : e.r); c.clip();
    if (im) { const fit = e.contain ? Math.min : Math.max, k = fit(e.w/im.naturalWidth, e.h/im.naturalHeight)*(e.zoom||1), W = im.naturalWidth*k, H = im.naturalHeight*k;
      c.drawImage(im, e.x + (e.w-W)*(e.px ?? .5), e.y + (e.h-H)*(e.py ?? .5), W, H); }
    else if (live) { c.fillStyle = '#d8d3cf'; c.fillRect(e.x, e.y, e.w, e.h); const m = Math.min(e.w, e.h), x = e.x+e.w/2, y = e.y+e.h*.42;
      c.fillStyle = '#b5aea9'; disc(c, x, y, m*.13); c.beginPath(); c.ellipse(x, y+m*.36, m*.26, m*.19, 0, Math.PI, 0); c.fill();
      if (m > 220) { c.fillStyle = '#6d6661'; c.font = `600 ${m*.055}px Archivo, sans-serif`; c.textAlign = 'center'; c.fillText(p ? (p.state === 'err' ? 'Gambar gagal dibuka' : 'Memuatkan…') : 'Letak gambar di sini', x, y-m*.2); } } }
  else if (e.t === 'text') { const L = layoutText(c, e), H = L.lines.length*L.lh, y0 = e.y + (e.h-H)*({top:0,mid:.5,bot:1}[e.va||'mid']);
    const ax = e.align === 'left' ? e.x+L.pad : e.align === 'right' ? e.x+e.w-L.pad : e.x+e.w/2; c.textAlign = e.align || 'center'; c.textBaseline = 'middle';
    if (e.pill && String(e.text).trim()) { const W = Math.max(...L.lines.map(l => c.measureText(l).width)) + L.pad*2, ph = H + L.s*.36, px = e.align === 'left' ? e.x : e.align === 'right' ? e.x+e.w-W : e.x+(e.w-W)/2;
      c.fillStyle = e.pill; rr(c, px, y0-L.s*.18, W, ph, L.s*.38); c.fill(); }
    L.lines.forEach((l, i) => { const y = y0 + (i+.5)*L.lh + L.s*.04;
      if (e.shadow) { c.fillStyle = e.gold ? '#5a3700' : 'rgba(0,0,0,.45)'; c.fillText(l, ax, y + L.s*.045); }
      c.fillStyle = e.gold ? gold(c, y-L.s*.42, L.s*.84) : e.color || '#000000'; c.fillText(l, ax, y); }); }
  c.restore();
}
function drawPoster(cv, d, px, live = true) {
  const k = px/d.w; cv.width = Math.round(px); cv.height = Math.round(d.h*k);
  const c = cv.getContext('2d'); c.scale(k, k);
  if (d.bg2) { const g = c.createLinearGradient(0, 0, 0, d.h); g.addColorStop(0, d.bg); g.addColorStop(1, d.bg2); c.fillStyle = g; } else c.fillStyle = d.bg;
  c.fillRect(0, 0, d.w, d.h);
  for (const e of d.els) drawEl(c, e, live);
}
function resizeDoc(d, w, h) {
  const X = w/d.w, Y = h/d.h, S = Math.min(X, Y);
  for (const e of d.els) { e.x *= X; e.w *= X; e.y *= Y; e.h *= Y; if (e.size) e.size *= S; if (e.r) e.r *= S;
    if (e.t === 'oval' || e.round) { const s = Math.min(e.w, e.h); e.x += (e.w-s)/2; e.y += (e.h-s)/2; e.w = e.h = s; }
    for (const k of ['x','y','w','h','size','r']) if (e[k] != null) e[k] = Math.round(e[k]); }
  d.w = w; d.h = h; return d;
}
// One-page PDF holding the poster as a JPEG, page size in points (A4 for the A4 sizes).
async function toPDF(jpeg, d, iw, ih) {
  const a4 = Math.abs(Math.max(d.w,d.h)/Math.min(d.w,d.h) - 1.4142) < .01, k = a4 ? 841.89/Math.max(d.w, d.h) : .5, W = (d.w*k).toFixed(2), H = (d.h*k).toFixed(2);
  const img = new Uint8Array(await jpeg.arrayBuffer()), en = new TextEncoder(), parts = [], off = []; let n = 0;
  const put = x => { const b = typeof x === 'string' ? en.encode(x) : x; parts.push(b); n += b.length; }, obj = (i, s) => { off[i] = n; put(`${i} 0 obj\n${s}`); };
  const body = `q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
  put('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>\nendobj\n'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n');
  obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>\nendobj\n`);
  obj(4, `<</Type/XObject/Subtype/Image/Width ${iw}/Height ${ih}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`); put(img); put('\nendstream\nendobj\n');
  obj(5, `<</Length ${body.length}>>\nstream\n${body}\nendstream\nendobj\n`); const x = n;
  put(`xref\n0 6\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10,'0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, {type:'application/pdf'});
}
