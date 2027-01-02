/* Covers — Style B (owner's reference): big centred face, yellow kicker pill, white line + bigger gold line, white sub.
   TikTok 1080x1920 and Instagram 1080x1350 (4:5). Text is centred on x = 540.
   Face still: public/covers/<id>.png = exact source frame (ffmpeg select=eq(n,<frame>)). */
import React from 'react';
import {AbsoluteFill, Img, staticFile, Still} from 'remotion';
import {FONT, FONT2, GOLD} from './engine/theme';

export type CoverBProps = {id: string; frame: number; kicker: string; white: string; gold: string; sub: string; zoom?: number; shiftY?: number; ig?: boolean};

export const CoverB: React.FC<CoverBProps> = ({id, kicker, white, gold, sub, zoom = 1.18, shiftY = 40, ig = false}) => {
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
        <div style={{marginTop: 26, fontFamily: FONT, fontWeight: 900, fontSize: fit(white, 118, 0.67), lineHeight: 1.0, letterSpacing: -1, whiteSpace: 'nowrap', color: 'white', textAlign: 'center', textShadow: '0 6px 18px rgba(0,0,0,0.6)'}}>{white}</div>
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
  // landscape source: v68p.png = portrait crop (608 px wide, x 612) of frame 12075
  v68: {id: 'v68p', frame: 12075, shiftY: -30, kicker: '4 jalan', white: 'PENDAPATAN PASIF', gold: 'RM5,000 SEBULAN', sub: 'No. 4 ramai tak tahu'},
  // TikTok cut-downs of v68 (frames of public/v68t/source/video.mp4)
  v69: {id: 'v69', frame: 2669, shiftY: -20, kicker: 'Pendapatan pasif', white: '4 JALAN UNTUK', gold: 'RM5,000 SEBULAN', sub: 'No. 4 ramai tak tahu'},
  v70: {id: 'v70', frame: 300, shiftY: -20, kicker: 'PART 1 · 4 jalan bina', white: 'PENDAPATAN PASIF', gold: 'RM5,000 SEBULAN?', sub: 'Pencen, hartanah, ASB, dealer emas'},
  v71: {id: 'v71', frame: 3629, shiftY: -20, kicker: 'PART 2 · Hartanah', white: 'NAK RM5,000 SEBULAN?', gold: 'BERAPA RUMAH?', sub: 'Kira untung sewa bersih'},
  v72: {id: 'v72', frame: 5505, shiftY: -20, kicker: 'PART 3 · Simpanan + dividen', white: 'NAK RM5,000 SEBULAN?', gold: 'SIMPAN BERAPA?', sub: 'Kiraan dividen 5% setahun'},
  v73: {id: 'v73', frame: 8162, shiftY: -20, kicker: 'PART 4 · Bisnes simpanan emas', white: 'RAMAI NAK EMAS,', gold: 'TAK TAHU NAK MULA', sub: 'Apa tugas seorang dealer?'},
  v74: {id: 'v74', frame: 13455, shiftY: -20, kicker: 'PART 5 · Bisnes emas', white: 'TAK PERLU STOK', gold: 'TAK PERLU KEDAI', sub: '100% online'},
};

/** YouTube thumbnail 1920×1080: blurred room, cut-out speaker (public/covers/<id>_fg.webp) left, 3 text lines right */
export const CoverYT: React.FC<{id: string; kicker: string; gold: string; white: string; sub: string}> = ({id, kicker, gold, white, sub}) => {
  const img: React.CSSProperties = {position: 'absolute', left: -770, top: -330, width: 2690, maxWidth: 'none'};
  const t: React.CSSProperties = {fontFamily: FONT, fontWeight: 900, lineHeight: 1, letterSpacing: -3, whiteSpace: 'nowrap'};
  return (
    <AbsoluteFill style={{background: '#0b0d12', overflow: 'hidden'}}>
      <Img src={staticFile(`covers/${id}.png`)} style={{...img, filter: 'blur(14px) brightness(0.55)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,9,14,0) 30%, rgba(8,9,14,0.9) 62%)'}} />
      <Img src={staticFile(`covers/${id}_fg.webp`)} style={{...img, filter: 'drop-shadow(0 0 26px rgba(245,200,76,0.55)) brightness(1.08)'}} />
      <div style={{position: 'absolute', left: 985, top: 175, display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
        <div style={{...t, letterSpacing: 1, fontSize: 74, color: '#1d1300', background: '#F5C84C', borderRadius: 20, padding: '16px 34px'}}>{kicker}</div>
        <div style={{...t, marginTop: 52, fontSize: 188, backgroundImage: GOLD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 8px 0 rgba(90,55,0,0.9)) drop-shadow(0 16px 26px rgba(0,0,0,0.7))'}}>{gold}</div>
        <div style={{...t, marginTop: 22, fontSize: 164, color: '#fff', textShadow: '0 8px 24px rgba(0,0,0,0.7)'}}>{white}</div>
        <div style={{...t, letterSpacing: 0, marginTop: 54, fontSize: 58, color: '#fff', borderLeft: '10px solid #F5C84C', paddingLeft: 24}}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};

export const CoverStills: React.FC = () => (
  <>
    <Still id="cover-yt-v68" component={CoverYT} width={1920} height={1080} defaultProps={{id: 'v68', kicker: '4 JALAN', gold: 'RM5,000', white: 'SEBULAN', sub: 'No. 4 ramai tak tahu'}} />
    {Object.entries(COVERS).flatMap(([k, p]) => [
      <Still key={`${k}tt`} id={`cover-tt-${k}`} component={CoverB} width={1080} height={1920} defaultProps={p} />,
      <Still key={`${k}ig`} id={`cover-ig-${k}`} component={CoverB} width={1080} height={1350} defaultProps={{...p, ig: true}} />,
    ])}
  </>
);
