/* v29 — Harga emas jatuh: 2 kesilapan yang merugikan */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {IntroFlash, MythFact, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {Choices, CtaCard, GItem, IconChartDown, IconRepeat, IconX, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconArrowUp, IconClock, IconCoin} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  satu: S('satu'),
  risau: at('satu', 'risau'),
  sedangkan: at('satu', 'sedangkan'),
  siapa: at('satu', 'siapa'),
  dua: S('dua'),
  berapa: at('dua', 'berapa'),
  akibat: S('akibat'),
  konsep: S('konsep'),
  tetapi: at('konsep', 'tetapi'),
  konsisten: at('konsep', 'konsisten'),
  harga1: at('konsep', 'harga', 1),
  harga2: at('konsep', 'harga', 2),
  untung: S('untung'),
  purata: at('untung', 'purata'),
  keuntungan: at('untung', 'keuntungan'),
  peluang: S('peluang'),
  gram: at('peluang', 'gram'),
  peluang2: at('peluang', 'peluang'),
  cta: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
  mulakan: at('cta', 'mulakan'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Harga emas jatuh" line1="2 KESILAPAN" line2="YANG MERUGIKAN" l2At={14} />
  )},
  {from: M.satu + 0.05, to: M.sedangkan - 0.15, render: (d, r) => (
    <StepCard dur={d} n={1} total={2} title="PANIK & JUAL SEMUA" sub="risau nilai emas jatuh" subAt={r(M.risau)} icon={<IconChartDown size={70} />} />
  )},
  {from: M.sedangkan - 0.15, to: E('satu') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconClock size={80} />} label="Simpanan emas = jangka panjang" title="BUKAN JANGKA PENDEK" size={54} sub="simpan lebih 2 tahun, tetap untung" subAt={r(M.siapa)} />
  )},
  {from: M.dua + 0.05, to: E('dua') + 0.15, render: (d, r) => (
    <StepCard dur={d} n={2} total={2} title="TUNGGU HARGA TERENDAH" sub="berapa rendah? tiada siapa tahu" subAt={r(M.berapa)} icon={<IconChartDown size={70} />} />
  )},
  {from: M.akibat + 0.05, to: E('akibat') + 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconX size={80} />} label="Tunggu, tunggu dan tunggu…" title="SIMPANAN TAK BERTAMBAH" gold={false} size={54} />
  )},
  {from: M.konsep + 0.05, to: M.harga1 - 0.15, render: (d, r) => (
    <MythFact dur={d} mythLabel="Bukan" myth="TUNGGU HARGA TERBAIK" factLabel="Fokus penyimpan" fact="KONSISTEN SETIAP BULAN" strikeAt={r(M.tetapi)} factAt={r(M.konsisten)} />
  )},
  {from: M.harga1 - 0.15, to: E('konsep') + 0.15, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Harga emas tinggi', main: 'MENABUNG BIASA', at: 4},
      {top: 'Harga emas rendah', main: 'TAMBAH SIKIT', sub: 'kalau ada bajet', at: r(M.harga2), good: true},
    ]} />
  )},
  {from: M.untung + 0.05, to: E('untung') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconArrowUp size={76} />} label="Yang konsisten boleh buat" title="PURATA HARGA" size={62} sub="untung lebih besar" subAt={r(M.keuntungan)} shine />
  )},
  {from: M.peluang + 0.05, to: E('peluang') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={84} />} label="Harga emas rendah" title="DAPAT LEBIH GRAM" size={60} sub="peluang terbaik untuk mula" subAt={r(M.peluang2)} />
  )},
  {from: M.cta + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak saya bantu?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" final={r(M.mulakan)} finalLabel="Mula serendah" finalTitle="RM100 · AKAUN GAP" />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.satu + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.risau, f: 'pop_msg', v: 0.32},
  {t: M.sedangkan - 0.15, f: 'whoosh_small', v: 0.28},
  {t: M.dua + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.berapa, f: 'pop_msg', v: 0.32},
  {t: M.akibat + 0.05, f: 'pop_hard', v: 0.34},
  {t: M.konsep + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.tetapi, f: 'glitch_text', v: 0.22},
  {t: M.konsisten, f: 'ding_correct', v: 0.28},
  {t: M.harga1 - 0.15, f: 'whoosh_small', v: 0.28},
  {t: M.harga2, f: 'pop_msg', v: 0.32},
  {t: M.untung + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.keuntungan, f: 'sparkle', v: 0.26},
  {t: M.peluang + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.gram, f: 'coin_notif', v: 0.3},
  {t: M.cta + 0.05, f: 'pop_hard', v: 0.32},
  {t: M.pin, f: 'pop_msg', v: 0.32},
  {t: M.mulakan, f: 'gold_prize', v: 0.28},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v29: VideoDef = {
  id: 'v29', tl, Overlays, sfx: SFX,
  punches: [M.risau, M.berapa, M.konsisten, M.purata, M.gram, M.mulakan],
  zoom: {hook: [1.0], satu: [1.0, 1.06], dua: [1.07], akibat: [1.0], konsep: [1.06, 1.0], untung: [1.07], peluang: [1.0], cta: [1.06, 1.0]},
  music: {file: 'bgm.mp3', startAt: 10, gain: 0.5},
  focus: {to: E('hook') + 0.15},
};
export const DuaKesilapan: React.FC<EditProps> = (p) => <Edit def={v29} {...p} />;
