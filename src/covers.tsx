/* Covers — Style B (owner's reference): big centred face, yellow kicker pill, white line + bigger gold line, white sub.
   TikTok 1080x1920 and Instagram 1080x1350 (4:5). Text is centred on x = 540.
   Face still: public/covers/<id>.png = exact source frame (ffmpeg select=eq(n,<frame>)). */
import React from 'react';
import {AbsoluteFill, Img, staticFile, Still} from 'remotion';
import {FONT, FONT2, GOLD} from './engine/theme';

export type CoverBProps = {id: string; frame: number; kicker: string; white: string; gold: string; sub: string; zoom?: number; shiftY?: number; ig?: boolean; whiteMax?: number};

export const CoverB: React.FC<CoverBProps> = ({id, kicker, white, gold, sub, zoom = 1.18, shiftY = 40, ig = false, whiteMax = 118}) => {
  const fit = (txt: string, max: number, k: number) => Math.min(max, Math.floor(980 / (k * txt.length)));
  // IG: the 1920 design viewed through a 1350-tall window, title block raised so it fits the 4:5 frame
  const offset = ig ? -300 : 0;
  const top = ig ? 1150 : 1245;
  return (
    <AbsoluteFill style={{background: '#0b0d12', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateY(${shiftY + offset - (ig ? 120 : 0)}px) scale(${zoom})`, transformOrigin: '50% 38%'}}>
        <Img src={staticFile(`covers/${id}.png`)} style={{width: 1080, height: 1920}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(5,6,10,0) 0%, rgba(5,6,10,0) ${ig ? 50 : 55}%, rgba(5,6,10,0.78) ${ig ? 63 : 66}%, rgba(5,6,10,0.93) ${ig ? 78 : 80}%, rgba(5,6,10,0.97) 100%)`}} />
      <div style={{position: 'absolute', left: 30, right: 30, top: top + offset, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, letterSpacing: 3, color: '#1d1300', background: '#F5C84C', borderRadius: 16, padding: '10px 28px', textTransform: 'uppercase'}}>{kicker}</div>
        <div style={{marginTop: 26, fontFamily: FONT, fontWeight: 900, fontSize: fit(white, whiteMax, 0.67), lineHeight: 1.0, letterSpacing: -1, whiteSpace: 'nowrap', color: 'white', textAlign: 'center', textShadow: '0 6px 18px rgba(0,0,0,0.6)'}}>{white}</div>
        <div style={{marginTop: 8, fontFamily: FONT, fontWeight: 900, fontSize: fit(gold, 140, 0.7), lineHeight: 1.0, letterSpacing: -1, whiteSpace: 'nowrap', textAlign: 'center',
          backgroundImage: GOLD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
          filter: 'drop-shadow(0 5px 0 rgba(90,55,0,0.9)) drop-shadow(0 12px 22px rgba(0,0,0,0.6))'}}>{gold}</div>
        <div style={{marginTop: 26, fontFamily: FONT2, fontWeight: 700, fontSize: 42, color: 'white', textAlign: 'center', textShadow: '0 4px 14px rgba(0,0,0,0.7)'}}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};

export const COVERS: Record<string, CoverBProps> = {
  v11: {id: 'v11', frame: 1332, kicker: 'Alang-alang simpan emas', white: 'BIAR SAMPAI', gold: 'JADI KAYA', sub: 'Rahsianya bukan harga, tapi volume'},
  v12: {id: 'v12', frame: 2208, kicker: 'Penyimpan emas', white: 'TUKAR SEMUA DUIT', gold: 'JADI EMAS?', sub: '3 strategi yang lebih tepat'},
  v13: {id: 'v13', frame: 552, kicker: 'Anak muda · plan kahwin', white: 'DANA KAHWIN', gold: '50 GRAM EMAS', sub: 'Siap dalam 5 tahun'},
  v14: {id: 'v14', frame: 612, kicker: 'Plan dana haji', white: 'DANA HAJI', gold: '50 GRAM EMAS', sub: 'Cara paling mudah dalam 5 tahun'},
  v21: {id: 'v21', frame: 540, kicker: 'Bila sebut tentang menabung', white: 'TAK SEMUA ORANG', gold: 'SUKA MENABUNG', sub: 'Tapi inilah cara bina kekayaan'},
  v22: {id: 'v22', frame: 300, kicker: 'Gaji besar atau kecil', white: 'NAK JADI KAYA?', gold: 'BINA SIMPANAN', sub: 'Kaya bukan sebab gaji besar'},
  v23: {id: 'v23', frame: 1260, kicker: 'Akaun Emas GAP', white: 'KONSISTEN MENABUNG', gold: '10 GRAM PERCUMA', sub: 'Senarai pemenang Okt 2026'},
  v24: {id: 'v24', frame: 1260, kicker: 'Disember 2026', white: 'BULAN TERAKHIR', gold: 'DAH CAPAI TARGET?', sub: 'Tahniah yang konsisten menabung'},
  v25: {id: 'v25', frame: 3360, kicker: 'Simpanan 2026', white: 'SEMAK CHECKLIST', gold: 'ADA ATAU TAK ADA?', sub: 'RM100 sebulan = RM1,200 setahun'},
  v26: {id: 'v26', frame: 270, kicker: 'Menjelang 2027', white: 'APA ITU', gold: 'AKAUN EMAS GAP?', sub: 'Menabung emas serendah RM100'},
  v27: {id: 'v27', frame: 1920, kicker: 'Hujung tahun', white: 'PENYIMPAN EMAS', gold: 'SEMAK ZAKAT!', sub: 'Nisab 85 gram + cukup haul'},
  v28: {id: 'v28', frame: 45, kicker: 'Dividen ASB 2026', white: 'ALIH DIVIDEN ASB', gold: 'KE EMAS?', sub: 'Jawapannya senang sahaja'},
  v34: {id: 'v34', frame: 450, kicker: 'Bajet 100 gram', white: '100 GRAM SEKEPING', gold: 'ATAU 10G 10 KEPING?', sub: 'Tengok balik matlamat anda'},
  v35: {id: 'v35', frame: 1170, kicker: 'Dividen vs Emas', white: 'EMAS TIADA DIVIDEN', gold: 'KENAPA SIMPAN?', sub: 'Emas kekalkan nilai jangka panjang'},
  v36: {id: 'v36', frame: 2250, kicker: 'Peringatan', white: 'EMAS TAK MUNGKIN', gold: 'BERI INCOME BULANAN', sub: 'Hati-hati skim janji untung'},
  v37: {id: 'v37', frame: 960, kicker: 'Simpanan emas', white: 'RM500 SEBULAN', gold: '= 2 DINAR SETAHUN', sub: '20 keping 1 dinar dalam 10 tahun'},
  v38: {id: 'v38', frame: 1980, kicker: 'Simpanan emas', white: 'RM2,500 HARI INI', gold: '= SEKEPING 1 DINAR', sub: 'Alat capai mas kahwin, umrah & haji'},
  v39: {id: 'v39', frame: 4320, kicker: 'Dana kahwin', white: 'BAJET KAHWIN RM40,000', gold: '= 20 KEPING 1 DINAR', sub: 'Menabung bersama pasangan, tanpa hutang'},
  v40: {id: 'v40', frame: 240, kicker: 'Dana umrah', white: 'UMRAH LAGI 2 TAHUN?', gold: 'KUMPUL 5 KEPING 1 DINAR', sub: 'Item tabungan terbaik untuk umrah'},
  v41: {id: 'v41', frame: 1260, kicker: 'Dana kahwin', white: 'NAK KAHWIN TAHUN DEPAN?', gold: 'SIMPAN DUIT, BUKAN EMAS', sub: 'Emas untuk dana kahwin 3–5 tahun'},
  v42: {id: 'v42', frame: 2385, kicker: 'Hadiah hujung tahun', white: 'TERIMA KASIH FOLLOWER!', gold: 'EBOOK EMAS PERCUMA', sub: 'Download di pg2u.my/izzat'},
  v43: {id: 'v43', frame: 960, kicker: 'Target 2027', white: 'MENABUNG RM1,000 SEBULAN?', gold: 'TARGET 5 DINAR EMAS', sub: '1 tahun = sekitar 24 gram emas'},
  v44: {id: 'v44', frame: 1554, kicker: 'Strategi 4 step', white: 'SIMPANAN RM10,000', gold: 'DALAM MASA 2 TAHUN', sub: 'Cukup untuk dana umrah'},
  v45: {id: 'v45', frame: 1640, kicker: 'Gold bar vs dinar', white: 'SUKA PETAK ATAU BULAT?', gold: 'GOLD BAR VS DINAR EMAS', sub: 'Beza hanya pada bentuk'},
  v46: {id: 'v46', frame: 1212, kicker: 'Hot item Public Gold', white: 'MILIKI 1 DINAR EMAS', gold: 'DALAM 5 BULAN SAHAJA', sub: '3 langkah mudah'},
  v47: {id: 'v47', frame: 1728, kicker: 'Dividen ASB 2026', white: 'BERITA BAIK!', gold: 'DIVIDEN ASB TERTINGGI', sub: 'Jangan tarah dividen anda'},
  v48: {id: 'v48', frame: 673, kicker: 'Khas penyimpan ASB', white: 'DAH DAPAT DIVIDEN ASB?', gold: 'INI YANG PATUT BUAT', sub: 'RM3,000 → 1 dinar, RM10,000 → 5 dinar'},
  v49: {id: 'v49', frame: 1881, kicker: 'Simpan duit asyik gagal?', white: 'SIMPAN SIKIT-SIKIT,', gold: 'LAMA-LAMA TETAP SEDIKIT?', sub: 'Tukar bentuk simpanan ke emas'},
  v50: {id: 'v50', frame: 380, kicker: 'Simpanan emas', white: '5 MATLAMAT DENGAN', gold: '5 DINAR EMAS', sub: 'Kahwin, rumah, umrah, haji & persaraan'},
  v51: {id: 'v51', frame: 2460, kicker: 'Simpanan emas', white: 'CARA CEPAT MILIKI', gold: '5 DINAR EMAS', sub: 'RM600 sebulan selama 2 tahun'},
  v53: {id: 'v53', frame: 1714, kicker: 'Formula kaya', white: 'KAYA LAIN,', gold: 'MEWAH PUN LAIN', sub: 'Ramai keliru dua benda ini'},
  v54: {id: 'v54', frame: 2434, kicker: 'Kesilapan ramai', white: 'GAJI MASUK,', gold: 'TERUS HABIS?', sub: 'Simpan dulu, baru belanja'},
  v55: {id: 'v55', frame: 1162, kicker: 'Disember 2026', white: 'HARGA EMAS JATUH', gold: 'RUGI ATAU PELUANG?', sub: 'Apa patut penyimpan emas buat'},
  v56: {id: 'v56', frame: 874, kicker: 'Harga naik atau turun', white: '4 TIPS SIMPAN EMAS', gold: 'DENGAN TENANG', sub: 'Tak perlu risau tengok harga'},
  v57: {id: 'v57', frame: 706, kicker: 'Cuba letak dalam dompet', white: 'EMAS ATAU DUIT', gold: 'MANA HABIS DULU?', sub: 'Cara mudah jaga simpanan'},
  v58: {id: 'v58', frame: 2002, kicker: 'Inflasi Malaysia', white: 'SIMPAN DUIT 10 TAHUN', gold: 'NILAINYA HILANG?', sub: 'Jumlah sama, kuasa beli lain'},
  v59: {id: 'v59', frame: 3394, kicker: 'Ramai salah faham', white: 'EMAS BERTAMBAH', gold: 'NILAI? TAK!', sub: '1 dinar = seekor kambing', whiteMax: 96},
  v60: {id: 'v60', frame: 34, kicker: '6 tahun simpan emas', white: 'KAHWIN + SETTLE KERETA', gold: 'DENGAN EMAS', sub: 'Kisah saya sendiri'},
  v61: {id: 'v61', frame: 4848, kicker: 'Ramai salah faham', white: 'TUGAS DEALER', gold: 'SEBENARNYA APA?', sub: 'Tak perlu jual stok & postage'},
  v62: {id: 'v62', frame: 1930, kicker: 'Ramai salah jawab', white: 'HARTA PALING MAHAL', gold: 'TELEFON ANDA?', sub: 'Harta tambah duit dalam poket'},
  v63: {id: 'v63', frame: 2160, kicker: 'Tengok senior anda', white: 'MAKIN SENIOR,', gold: 'MAKIN SIBUK?', sub: 'Bina kebebasan masa untuk keluarga'},
  v64: {id: 'v64', frame: 1776, kicker: 'Buat sekali seumur hidup', white: 'BISNES YANG BOLEH', gold: 'DIWARISI', sub: 'Waris sambung, sistem jaga'},
  v65: {id: 'v65', frame: 960, kicker: 'Formula 1,000 penyimpan', white: 'INCOME RM5,000', gold: 'MACAM MANA KIRA?', sub: 'Contoh kiraan, bukan jaminan'},
  v66: {id: 'v66', frame: 4320, kicker: 'Dari pelbagai latar', white: 'STUDENT, SURI RUMAH,', gold: 'JURURAWAT PUN BOLEH?', sub: 'Bergantung pada usaha masing-masing'},
  v67: {id: 'v67', frame: 360, kicker: 'Arwah Tuan Muda Rahman', white: 'BELIAU DAH TIADA,', gold: 'BISNESNYA MASIH ADA', sub: 'Dikongsi dengan izin keluarga'},
};

export const CoverStills: React.FC = () => (
  <>
    {Object.entries(COVERS).flatMap(([k, p]) => [
      <Still key={`${k}tt`} id={`cover-tt-${k}`} component={CoverB} width={1080} height={1920} defaultProps={p} />,
      <Still key={`${k}ig`} id={`cover-ig-${k}`} component={CoverB} width={1080} height={1350} defaultProps={{...p, ig: true}} />,
    ])}
  </>
);
