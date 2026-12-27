/* v47 — Berita baik: dividen ASB 6% (tertinggi 7 tahun). Jangan tarah dividen — reinvest dalam ASB atau emas */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, BrollCut, IntroFlash, ShotCut, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {Choices, CtaCard, GItem, IconWarn, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  div0: S('dividen'),
  enam: at('dividen', '6%'),
  tahniah0: S('tahniah'),
  contoh0: S('contoh'),
  rm6000: at('contoh', 'rm6,000'),
  soalan0: S('soalan'),
  enjoy: at('soalan', 'enjoy'),
  raikan: at('soalan', 'meraikan'),
  simpan: at('soalan', 'simpan'),
  mentor0: S('mentor'),
  tarah: at('mentor', 'tarah'),
  satu0: S('satu'),
  jangan1: at('satu', 'jangan'),
  dua0: S('dua'),
  tarah2: at('dua', 'tarah'),
  buat0: S('buat'),
  reinv1: at('buat', 'reinvest', 1),
  reinv2: at('buat', 'reinvest', 2),
  pastikan0: S('pastikan'),
  reinv3: at('pastikan', 'reinvest'),
  cta0: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Dividen ASB 2026" line1="BERITA BAIK!" line2="DIVIDEN ASB TERTINGGI" l2At={14} />
  )},
  {from: M.tahniah0 + 0.05, to: E('tahniah') + 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Kepada semua penyimpan ASB" title="TAHNIAH!" size={80} shine />
  )},
  {from: M.contoh0 + 0.05, to: E('contoh') + 0.1, render: (d, r) => (
    <BigStat dur={d} label="Simpan RM100,000 dalam ASB" value={6000} prefix="RM" sub="dividen sekitar 6%" subAt={r(M.rm6000)} icon={<IconCoin size={70} />} />
  )},
  {from: M.soalan0 + 0.05, to: E('soalan') + 0.1, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Dividen nak buat apa?', main: 'ENJOY', at: r(M.enjoy)},
      {top: 'Ataupun', main: 'RAIKAN', at: r(M.raikan)},
      {top: 'Ataupun', main: 'SIMPAN', at: r(M.simpan), good: true},
    ]} />
  )},
  {from: M.jangan1 - 0.1, to: E('satu') + 0.05, render: (d) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Perkara pertama" title="JANGAN TERUS BELANJA" size={54} />
  )},
  {from: M.dua0 + 0.05, to: E('dua') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Yang kedua" title="JANGAN RAIKAN DENGAN SHOPPING" size={46} sub="= tarah kekayaan anda" subAt={r(M.tarah2)} />
  )},
  {from: M.reinv1 - 0.1, to: E('buat') + 0.1, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Reinvest dalam', main: 'ASB', sub: 'compounding effect', at: r(M.reinv1)},
      {top: 'Reinvest dalam', main: 'EMAS', sub: 'simpanan jangka panjang', at: r(M.reinv2), good: true},
    ]} />
  )},
  {from: M.pastikan0 + 0.05, to: E('pastikan') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Dapat dividen?" title="JANGAN SAMPAI TERGUNA" size={52} sub="reinvest → untung lebih besar" subAt={r(M.reinv3)} />
  )},
  {from: M.cta0 + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak reinvest ke simpanan emas?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

// owner's images: ASNB announcement (6.00 sen seunit, TK 2026) on the dividend line; mentor's FB post on 'pesanan mentor saya'
const SHOTS = [
  {src: 'v47/broll/asnb_6sen.jpg', aspect: 1, from: M.div0 - 0.05, to: E('dividen') + 0.05, label: 'Pengagihan pendapatan ASB 2026',
    hl: [0.36, 0.40, 0.93, 0.58] as [number, number, number, number], hlAt: M.enam},
  {src: 'v47/broll/fb_mentor.jpg', aspect: 1280 / 1079, from: M.mentor0 - 0.05, to: E('mentor') + 0.05, label: 'Pesanan mentor saya',
    hl: [0.07, 0.27, 0.93, 0.40] as [number, number, number, number], hlAt: M.tarah},
];
// owner's B-roll: coins turned in fingers on 'reinvest dalam emas … jangka masa yang panjang'
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'broll_dec/coins_turn.mp4', from: M.reinv2 - 0.05, to: E('buat') + 0.05, srcStart: 0.3},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.div0 - 0.05, f: 'pop_msg', v: 0.3},
  {t: M.enam, f: 'ding_correct', v: 0.24},
  {t: M.tahniah0 + 0.05, f: 'sparkle', v: 0.22},
  {t: M.contoh0 + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.rm6000, f: 'coin_notif', v: 0.26},
  {t: M.soalan0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.mentor0 - 0.05, f: 'pop_msg', v: 0.3},
  {t: M.tarah, f: 'ding_correct', v: 0.22},
  {t: M.jangan1 - 0.1, f: 'pop_hard', v: 0.3},
  {t: M.dua0 + 0.05, f: 'pop_hard', v: 0.3},
  {t: M.reinv1 - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.reinv2 - 0.05, f: 'gold_prize', v: 0.26},
  {t: M.pastikan0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.cta0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.pin, f: 'bell_notif', v: 0.28},
  {t: M.isi, f: 'pop_msg', v: 0.33},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    {BROLL.map((b, i) => <BrollCut key={i} {...b} />)}
    {SHOTS.map((s, i) => <ShotCut key={`s${i}`} {...s} />)}
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX, [
      ...BROLL.map((b) => [b.from - 0.1, b.from + 0.4] as [number, number]),
      ...SHOTS.map((s) => [s.from, s.to] as [number, number]),
    ])} />
  </>
);

export const v47: VideoDef = {
  id: 'v47', tl, Overlays, sfx: SFX,
  punches: [M.enam, M.rm6000, M.jangan1, M.tarah2, M.reinv3],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 30, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
  outline: true,
  introZoom: 0.1,
};
export const DividenAsbTertinggi: React.FC<EditProps> = (p) => <Edit def={v47} {...p} />;
