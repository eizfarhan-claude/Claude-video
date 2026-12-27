/* v49 — Simpan sikit-sikit, lama-lama tetap sedikit? Simpanan duit untuk dibelanjakan — tukar bentuk simpanan kepada emas mulai 2027 */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, BrollCut, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, CtaCard, GItem, IconWarn, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  contoh0: S('contoh'),
  rm500: at('contoh', 'simpan', 1),
  biasa0: S('biasa'),
  fungsi: at('biasa', 'sebenarnya', 1),
  dibelanja: at('biasa', 'dibelanjakan'),
  kalau: at('biasa', 'kalau'),
  emasB: at('biasa', 'emas'),
  feedback0: S('feedback'),
  emas0: S('emas'),
  satuGram: at('emas', '1'),
  duaBelas: at('emas', '12'),
  makin: at('emas', 'makin'),
  gagal0: S('gagal'),
  sentiasa: at('gagal', 'sentiasa'),
  asyik: at('gagal', 'asyik'),
  kecemasan: at('gagal', 'kecemasan'),
  tukar27: at('gagal', 'tukar'),
  berapa: at('gagal', 'berapa'),
  yakin0: S('yakin'),
  manfaat: at('yakin', 'manfaat'),
  ulang0: S('ulang'),
  ulang: at('ulang', 'ulang'),
  tukarCara: at('ulang', 'tukar'),
  kaedah: at('ulang', 'kaedah'),
  cta0: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Simpan duit asyik gagal?" line1="SIMPAN SIKIT-SIKIT," line2="LAMA-LAMA TETAP SEDIKIT?" l2At={14} />
  )},
  {from: M.contoh0 + 0.05, to: M.rm500 - 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Simpan RM100 sebulan" title="HARI INI TAK ADA RM1,200?" size={50} />
  )},
  {from: M.rm500 - 0.1, to: E('contoh') + 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Simpan RM500 sebulan" title="HARI INI TAK ADA RM6,000?" size={50} />
  )},
  {from: M.biasa0 + 0.05, to: M.fungsi - 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Sebenarnya itu" title="PERKARA BIASA" size={64} sub="bila simpan dalam bentuk duit" subAt={30} />
  )},
  {from: M.fungsi - 0.1, to: M.kalau - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Fungsi simpanan duit" title="UNTUK DIBELANJAKAN" size={58} sub="bukan untuk disimpan" subAt={r(M.dibelanja) - 20} />
  )},
  {from: M.kalau - 0.1, to: E('biasa') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Nak simpan? Tukar bentuk" title="SIMPANAN EMAS" size={66} sub="lebih sesuai untuk simpanan" subAt={r(M.emasB)} shine />
  )},
  {from: M.feedback0 + 0.05, to: E('feedback') + 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Feedback majoriti · simpan duit" title="LAMA-LAMA TETAP SEDIKIT" size={52} />
  )},
  {from: M.emas0 + 0.05, to: M.makin - 0.1, render: (d, r) => (
    <BigStat dur={d} label="Simpan 1 gram sebulan" value={12} prefix="+" suffix=" gram" sub="setahun · tukar kepada emas" subAt={r(M.duaBelas)} icon={<IconCoin size={70} />} />
  )},
  {from: M.makin - 0.1, to: E('emas') + 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Simpan sikit-sikit lama-lama" title="MAKIN BANYAK" size={70} sub="tak terguna · tak terboros" subAt={30} shine />
  )},
  {from: M.gagal0 + 0.05, to: M.tukar27 - 0.1, render: (d, r) => (
    <ChecklistCard dur={d} label="Tahun 2026 anda…" rows={[
      {text: 'Gagal simpan duit', at: r(M.sentiasa)},
      {text: 'Kecewa dengan simpanan', at: r(M.asyik)},
      {text: 'Dana kecemasan habis', at: r(M.kecemasan)},
    ]} />
  )},
  {from: M.tukar27 - 0.1, to: M.berapa - 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Bermula tahun 2027" title="TUKAR KE SIMPANAN EMAS" size={54} sub="anda tengok hasilnya" subAt={40} shine />
  )},
  {from: M.yakin0 + 0.05, to: E('yakin') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Simpanan emas vs simpanan duit" title="LEBIH BANYAK MANFAAT" size={56} />
  )},
  {from: M.ulang0 + 0.05, to: M.tukarCara - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Ulang benda yang sama" title="HASIL PASTI SAMA" size={64} />
  )},
  {from: M.tukarCara - 0.1, to: E('ulang') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="2027" title="TUKAR CARA, TUKAR KAEDAH" size={52} sub="hasil yang berbeza" subAt={r(M.kaedah) + 15} shine />
  )},
  {from: M.cta0 + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak mula simpanan emas?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

// owner's B-roll: coins turned in fingers on 'makin banyak'; 1-dinar cards on 'berapa banyak gram yang terkumpul'
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'broll_dec/coins_turn.mp4', from: M.makin - 0.1, to: M.makin + 4.2, srcStart: 0.5},
  {src: 'broll_dec/dinar_cards.mp4', from: M.berapa - 0.1, to: M.berapa + 4.5, srcStart: 1.0},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.contoh0 + 0.05, f: 'pop_hard', v: 0.3},
  {t: M.rm500 - 0.1, f: 'pop_hard', v: 0.28},
  {t: M.biasa0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.fungsi - 0.1, f: 'whoosh_pop', v: 0.32},
  {t: M.kalau - 0.1, f: 'whoosh_pop', v: 0.34},
  {t: M.emasB, f: 'ding_correct', v: 0.22},
  {t: M.feedback0 + 0.05, f: 'pop_msg', v: 0.3},
  {t: M.emas0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.duaBelas, f: 'coin_notif', v: 0.24},
  {t: M.makin - 0.1, f: 'gold_prize', v: 0.24},
  {t: M.gagal0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.sentiasa, f: 'pop_msg', v: 0.26},
  {t: M.asyik, f: 'pop_msg', v: 0.26},
  {t: M.kecemasan, f: 'pop_msg', v: 0.26},
  {t: M.tukar27 - 0.1, f: 'whoosh_pop', v: 0.34},
  {t: M.berapa - 0.1, f: 'coin_notif', v: 0.22},
  {t: M.yakin0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.ulang0 + 0.05, f: 'pop_hard', v: 0.28},
  {t: M.tukarCara - 0.1, f: 'whoosh_pop', v: 0.34},
  {t: M.cta0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.pin, f: 'bell_notif', v: 0.28},
  {t: M.isi, f: 'pop_msg', v: 0.33},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    {BROLL.map((b, i) => <BrollCut key={i} {...b} />)}
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX, BROLL.map((b) => [b.from - 0.1, b.from + 0.4] as [number, number]))} />
  </>
);

export const v49: VideoDef = {
  id: 'v49', tl, Overlays, sfx: SFX,
  punches: [M.rm500, M.dibelanja, M.duaBelas, M.tukar27, M.tukarCara],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 90, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
  outline: true,
  introZoom: 0.1,
};
export const SimpanSikitSikit: React.FC<EditProps> = (p) => <Edit def={v49} {...p} />;
