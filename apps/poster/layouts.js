// Starting layouts, designed at 1080x1350. A folder's templates are copies of these that the person then changes.
const T = (x, y, w, h, text, size, o) => ({t:'text', x, y, w, h, text, size, font:'Montserrat', weight:800, color:'#ffffff', align:'center', ...o});
const R = (x, y, w, h, color, o) => ({t:'rect', x, y, w, h, color, ...o});
const O = (x, y, s, color, o) => ({t:'oval', x, y, w:s, h:s, color, ...o});
const A = (kind, x, y, w, h, color, color2, o) => ({t:'art', kind, x, y, w, h, color, color2, ...o});
const I = (x, y, w, h, o) => ({t:'img', x, y, w, h, ...o});
const P = (name, set, bg, els, bg2) => ({name, set, doc:{w:1080, h:1350, bg, ...(bg2 ? {bg2} : {}), els}});
const row = (y, a, b) => [R(90, y, 900, 118, '#ffffff', {r:22}), T(130, y+14, 380, 90, a, 50, {align:'left', color:'#5B0F1E'}), T(520, y+14, 430, 90, b, 56, {align:'right', color:'#5B0F1E', weight:900})];
const tip = (y, n, s) => [O(90, y, 130, '#7A1022'), T(90, y, 130, 130, n, 72, {font:'Anton', weight:400, color:'#FFD23F'}), T(255, y-4, 735, 138, s, 48, {align:'left', color:'#3A0A12', weight:700})];

const LAYOUTS = [
  P('Harga emas hari ini', 'Emas', '#8C1530', [
    A('sinar', 0, 0, 1080, 1350, '#a31d3b'), A('songket', 0, 0, 1080, 60, '#F2C657', '#8C1530'),
    T(90, 100, 900, 60, 'Jumaat, 1 Januari 2027', 40, {font:'Poppins', weight:600}),
    T(70, 165, 940, 130, 'HARGA EMAS', 130, {weight:900}), T(70, 290, 940, 130, 'HARI INI', 150, {weight:900, gold:true, shadow:true}),
    A('jongkong', 320, 415, 440, 330, '#F2C657'), ...row(760, '1 gram', 'RM 000'), ...row(898, '5 gram', 'RM 0,000'), ...row(1036, '10 gram', 'RM 0,000'),
    T(90, 1180, 900, 50, 'Harga boleh berubah mengikut pasaran semasa', 30, {font:'Poppins', weight:500}), T(90, 1240, 900, 70, 'WhatsApp 01X-XXX XXXX', 46, {weight:800, color:'#5B0F1E', pill:'#F5C84C'})], '#5B0F1E'),
  P('Muka dan tajuk', 'Emas', '#0b0d12', [
    I(0, 0, 1080, 1350, {py:.3}), R(0, 640, 1080, 710, '#05060a', {fade:true}),
    T(90, 850, 900, 70, 'Penyimpan emas', 42, {upper:true, color:'#1d1300', pill:'#F5C84C'}),
    T(50, 945, 980, 120, 'TAJUK BARIS SATU', 110, {weight:900, shadow:true}), T(50, 1065, 980, 140, 'TAJUK EMAS', 140, {weight:900, gold:true, shadow:true}),
    T(90, 1220, 900, 64, 'Ayat ringkas di bawah tajuk', 42, {font:'Poppins', weight:700})]),
  P('Tip menabung', 'Emas', '#FFD23F', [
    O(700, -160, 560, '#FFC21A'), A('syiling', 730, 60, 280, 280),
    T(90, 90, 640, 90, '3 TIP', 84, {font:'Anton', weight:400, align:'left', color:'#C2182F'}), T(90, 185, 640, 230, 'MULA SIMPAN EMAS', 120, {font:'Anton', weight:400, align:'left', color:'#3A0A12', lh:1.08}),
    ...tip(510, '1', 'Tetapkan sasaran gram untuk setahun'), ...tip(710, '2', 'Asingkan bajet sebaik sahaja gaji masuk'), ...tip(910, '3', 'Simpan setiap bulan, walaupun sedikit'),
    R(0, 1130, 1080, 220, '#7A1022'), T(90, 1160, 900, 160, 'Nak mula? Mesej saya "EMAS"', 60, {color:'#ffffff'})]),
  P('Jemputan sesi perkongsian', 'Emas', '#0F5C4D', [
    A('songket', 0, 1230, 1080, 120, '#F2C657', '#0A4439'), O(270, 80, 540, '#F2C657', {gold:true}), I(288, 98, 504, 504, {round:true, py:.2}),
    T(90, 565, 900, 70, 'Jemputan percuma', 42, {color:'#0A4439', pill:'#F5C84C'}), T(70, 660, 940, 220, 'SESI PERKONGSIAN SIMPANAN EMAS', 96, {weight:900, lh:1.06}),
    R(90, 910, 900, 210, '#0A4439', {r:28}), T(120, 930, 270, 60, 'Tarikh', 32, {font:'Poppins', weight:500, color:'#F5DC8E'}), T(120, 990, 270, 100, '1 Jan 2027', 46),
    T(405, 930, 270, 60, 'Masa', 32, {font:'Poppins', weight:500, color:'#F5DC8E'}), T(405, 990, 270, 100, '8.30 malam', 46), T(690, 930, 270, 60, 'Tempat', 32, {font:'Poppins', weight:500, color:'#F5DC8E'}), T(690, 990, 270, 100, 'Google Meet', 46),
    T(90, 1140, 900, 66, 'Daftar: WhatsApp 01X-XXX XXXX', 42)]),

  P('Program sekolah', 'Sekolah', '#1546D1', [
    A('konfeti', 0, 0, 1080, 760, '#FFCF33', '#FF5A4E', {op:.4}), T(90, 80, 900, 60, 'Nama sekolah', 40, {font:'Poppins', weight:600}),
    T(60, 200, 960, 330, 'HARI KANTIN', 230, {font:'Anton', weight:400, lh:1.05}), T(90, 560, 900, 80, 'Jom makan, main dan menderma!', 48, {color:'#0b2a86', pill:'#FFCF33'}),
    A('ombak', 0, 640, 1080, 110, '#ffffff', '#FF5A4E'), R(0, 735, 1080, 615, '#ffffff'),
    T(90, 790, 430, 60, 'Tarikh', 36, {align:'left', color:'#1546D1', font:'Poppins', weight:600}), T(90, 850, 430, 110, 'Sabtu, 9 Januari 2027', 48, {align:'left', color:'#0d1b4a', va:'top'}),
    T(560, 790, 430, 60, 'Masa', 36, {align:'left', color:'#1546D1', font:'Poppins', weight:600}), T(560, 850, 430, 110, '8.00 pagi hingga 1.00 petang', 48, {align:'left', color:'#0d1b4a', va:'top'}),
    T(90, 1000, 900, 60, 'Tempat', 36, {align:'left', color:'#1546D1', font:'Poppins', weight:600}), T(90, 1060, 900, 80, 'Dataran sekolah', 54, {align:'left', color:'#0d1b4a'}),
    R(0, 1210, 1080, 140, '#FFCF33'), T(90, 1230, 900, 100, 'Semua ibu bapa dan murid dijemput hadir', 44, {color:'#0b2a86'})]),
  P('Pertandingan', 'Sekolah', '#5B2BD9', [
    O(140, 300, 800, '#6E40EA'), A('titik', 0, 0, 1080, 260, '#6E40EA'), A('roket', 310, 330, 460, 460, '#FF4D6D', '#2BC4F3', {rot:14}),
    T(90, 70, 900, 60, 'Anjuran Panitia Sains', 40, {font:'Poppins', weight:600}), T(50, 145, 980, 190, 'PERTANDINGAN ROKET AIR', 150, {font:'Anton', weight:400, color:'#FFE14D'}),
    A('bukit', 0, 790, 1080, 560, '#2A1180', '#3D1BA8'), T(90, 905, 900, 90, 'Siapa paling tinggi?', 72),
    T(90, 1020, 290, 90, '15 Januari', 50, {color:'#2A1180', pill:'#FFE14D'}), T(395, 1020, 290, 90, '9.00 pagi', 50, {color:'#2A1180', pill:'#FFE14D'}), T(700, 1020, 290, 90, 'Padang', 50, {color:'#2A1180', pill:'#FFE14D'}),
    T(90, 1150, 900, 60, 'Daftar sebelum 10 Januari dengan guru Sains', 38, {font:'Poppins', weight:600}), T(90, 1225, 900, 60, 'Hadiah menarik menanti pemenang', 38, {font:'Poppins', weight:500})]),
  P('Tahniah pencapaian', 'Sekolah', '#E8452C', [
    A('sinar', 0, 0, 1080, 1350, '#F05B3F'), T(50, 60, 980, 230, 'TAHNIAH!', 230, {font:'Anton', weight:400, shadow:true}),
    O(230, 310, 620, '#F2C657', {gold:true}), I(252, 332, 576, 576, {round:true, py:.2}), A('piala', 730, 680, 270, 270, '#8f1f10'),
    R(60, 960, 960, 330, '#ffffff', {r:36}), T(100, 985, 880, 95, 'Nama penuh murid', 72, {color:'#8f1f10', weight:900}), T(100, 1080, 880, 90, 'Johan Pertandingan Inovasi Peringkat Negeri', 46, {color:'#2b1512', weight:700}),
    T(100, 1200, 880, 60, 'Nama sekolah', 36, {color:'#6d4a44', font:'Poppins', weight:600})]),
  P('Notis penting', 'Sekolah', '#ffffff', [
    R(0, 0, 1080, 470, '#FFCB05'), A('corong', 690, 70, 330, 330, '#111111', '#E1251B'), T(80, 70, 600, 130, 'NOTIS', 130, {font:'Anton', weight:400, align:'left', color:'#111111'}), T(80, 210, 600, 190, 'KEPADA SEMUA MURID', 82, {align:'left', color:'#111111', weight:900, va:'top'}),
    T(80, 520, 920, 260, 'Sesi persekolahan bermula minggu hadapan', 84, {align:'left', color:'#111111', weight:900}), T(80, 800, 920, 260, 'Pastikan pakaian seragam lengkap, buku teks dibawa dan yuran diselesaikan sebelum hari pertama.', 44, {align:'left', color:'#333333', font:'Poppins', weight:500, lh:1.35, va:'top'}),
    R(80, 1100, 920, 6, '#111111'), T(80, 1130, 920, 70, 'Pejabat sekolah: 0X-XXX XXXX', 44, {align:'left', color:'#111111'}), T(80, 1210, 920, 60, 'Nama sekolah', 36, {align:'left', color:'#555555', font:'Poppins', weight:600})]),

  P('Selamat Hari Raya', 'Perayaan', '#0E6B4F', [
    A('songket', 0, 0, 1080, 90, '#F2C657', '#0A4F3A'), A('songket', 0, 1260, 1080, 90, '#F2C657', '#0A4F3A'), A('ketupat', 60, 90, 300, 400, '#8ED081', '#F2E36B'), A('ketupat', 420, 90, 240, 280, '#F2E36B', '#8ED081'), A('ketupat', 720, 90, 300, 400, '#8ED081', '#F2E36B'),
    T(80, 480, 920, 110, 'Selamat Hari Raya', 92, {font:'Pacifico', weight:400}), T(50, 600, 980, 220, 'AIDILFITRI', 210, {font:'Playfair Display', weight:900, gold:true}),
    T(120, 850, 840, 150, 'Maaf zahir dan batin daripada kami sekeluarga', 50, {font:'Poppins', weight:500, lh:1.3}), A('pelita', 110, 1030, 200, 200, '#C98B2B', '#FFB020'), A('pelita', 770, 1030, 200, 200, '#C98B2B', '#FFB020'), T(320, 1070, 440, 120, 'Nama anda', 50)]),
  P('Ramadan Kareem', 'Perayaan', '#3B1C6E', [
    A('konfeti', 0, 0, 1080, 700, '#F2C657', '#9C7BE0', {op:.35}), A('bulan', 260, 110, 560, 560, '#F7D774', '#ffffff'), T(60, 690, 960, 160, 'Ramadan Kareem', 130, {font:'Pacifico', weight:400}),
    T(120, 870, 840, 140, 'Semoga Ramadan kali ini membawa keberkatan buat semua', 46, {font:'Poppins', weight:500, lh:1.3}), A('bukit', 0, 1030, 1080, 320, '#1B0A3D', '#2A1257'), T(120, 1210, 840, 80, 'Nama anda', 46)], '#7A3E9D'),
  P('Hari Kebangsaan', 'Perayaan', '#ffffff', [
    A('jalur', 0, 0, 1080, 1350, '#D8152A'), R(0, 330, 1080, 620, '#101C73'), A('bulanmy', 70, 420, 420, 420, '#FFCC00', '#FFCC00'),
    T(500, 400, 510, 90, 'Selamat menyambut', 48, {align:'left', font:'Poppins', weight:600}), T(500, 490, 510, 260, 'HARI KEBANGSAAN', 130, {align:'left', font:'Anton', weight:400, color:'#FFCC00'}), T(500, 770, 510, 90, '31 Ogos', 80, {align:'left', weight:900}),
    T(120, 1130, 840, 90, 'Nama anda', 50, {color:'#101C73', pill:'#ffffff'})]),
  P('Selamat bercuti', 'Perayaan', '#29B6E8', [
    A('matahari', 300, 60, 480, 480, '#FFE14D', '#FF9F1C'), T(60, 550, 960, 110, 'Selamat', 100, {font:'Pacifico', weight:400}), T(40, 650, 1000, 240, 'BERCUTI!', 230, {font:'Anton', weight:400, shadow:true}),
    A('ombak', 0, 900, 1080, 450, '#0B4FA0', '#1580C9'), T(110, 1060, 860, 120, 'Jaga diri dan berhati-hati di jalan raya', 50), T(110, 1220, 860, 70, 'Nama anda', 40, {font:'Poppins', weight:600})], '#A9E8F5'),

  P('Promosi jualan', 'Promosi', '#FF3D7F', [
    A('titik', 0, 0, 1080, 1350, '#ff5a93'), T(60, 80, 960, 200, 'JUALAN HEBAT', 170, {font:'Anton', weight:400}), O(190, 310, 700, '#FFE94D'), T(230, 420, 620, 90, 'Potongan sehingga', 46, {color:'#8a0f3f'}), T(230, 510, 620, 300, '50%', 300, {font:'Anton', weight:400, color:'#D3145A'}),
    T(230, 820, 620, 70, 'Barangan terpilih', 48, {color:'#8a0f3f'}), R(0, 1080, 1080, 270, '#8A0F3F'), T(80, 1105, 920, 100, '1 hingga 7 Januari 2027', 66, {weight:900}), T(80, 1215, 920, 80, 'WhatsApp 01X-XXX XXXX', 50, {color:'#FFE94D'})]),
  P('Produk dan harga', 'Promosi', '#F4EDE4', [
    I(0, 0, 1080, 800), O(720, 610, 310, '#E1251B'), T(745, 660, 260, 60, 'Hanya', 42), T(745, 715, 260, 130, 'RM\u00a000', 78, {weight:900}),
    T(80, 850, 640, 170, 'Nama produk', 96, {font:'Playfair Display', weight:900, align:'left', color:'#2A1A12'}), T(80, 1030, 920, 120, 'Terangkan kelebihan produk dalam satu atau dua ayat ringkas.', 42, {align:'left', color:'#5a463b', font:'Poppins', weight:500, lh:1.3, va:'top'}), T(80, 1200, 920, 80, 'Tempah: 01X-XXX XXXX', 48, {align:'left', pill:'#2A1A12'})]),
  P('Kata-kata', 'Promosi', '#FF7A3D', [
    O(-220, -220, 800, '#FF9259'), O(640, 850, 760, '#F2622A'), T(90, 130, 300, 200, '“', 340, {font:'Playfair Display', weight:900, align:'left', color:'#FFE3C2', va:'top'}),
    T(90, 340, 900, 600, 'Sikit-sikit, lama-lama jadi bukit', 150, {font:'Playfair Display', weight:900, align:'left', lh:1.08, color:'#2c0f03'}), R(90, 1010, 140, 10, '#2c0f03'), T(90, 1050, 900, 80, 'Peribahasa Melayu', 46, {align:'left', color:'#2c0f03', font:'Poppins', weight:600}), T(90, 1220, 900, 60, 'Nama anda', 36, {align:'left', color:'#2c0f03', font:'Poppins', weight:600})]),
  P('Kosong', 'Kosong', '#ffffff', [T(90, 540, 900, 270, 'Taip tajuk di sini', 120, {color:'#1a1719', weight:900})])
];
