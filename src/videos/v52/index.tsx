/* v52 — Dividen ASB sekitar RM10,000 → keluarkan 5 dinar emas (RM3,000 → 1 dinar). Harga emas jatuh = peluang; jangan rambang mata */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BrollCut, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {Choices, CtaCard, GItem, IconChartDown, IconWarn, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  target0: S('target'),
  lima: at('target', '5'),
  sebagai: at('target', 'sebagai'),
  jangka: at('target', 'jangka'),
  ideal0: S('ideal'),
  idealW: at('ideal', 'ideal'),
  harga0: S('harga'),
  kejatuhan: at('harga', 'kejatuhan'),
  inilah: at('harga', 'inilah'),
  sebelum: at('harga', 'sebelum'),
  belanja0: S('belanja'),
  rambang: at('belanja', 'rambang'),
  hasilnya: at('belanja', 'hasilnya'),
  kekalkan: at('belanja', 'kekalkan'),
  tukar0: S('tukar'),
  t5: at('tukar', '5'),
  t1: at('tukar', '1'),
  pastikan0: S('pastikan'),
  platform: at('pastikan', 'platform'),
  iaitu: at('pastikan', 'iaitu'),
  cta0: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Penyimpan ASB" line1="DIVIDEN ASB RM10,000?" line2="TUKAR JADI 5 DINAR EMAS" l2At={14} />
  )},
  {from: M.target0 + 0.05, to: E('target') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Dividen sekitar RM10,000" title="→ 5 DINAR EMAS" size={62} sub="simpanan jangka masa panjang" subAt={r(M.jangka)} shine />
  )},
  {from: M.ideal0 + 0.05, to: E('ideal') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="5 dinar emas" title="ITEM PALING IDEAL" size={60} sub="untuk keuntungan sekitar RM10,000" subAt={r(M.idealW) + 10} />
  )},
  {from: M.harga0 + 0.05, to: M.inilah - 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconChartDown size={80} />} label="Hari ini" title="HARGA EMAS JATUH" size={62} />
  )},
  {from: M.inilah - 0.1, to: E('harga') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Inilah peluang" title="TAMBAH SIMPANAN" size={62} sub="sebelum meroket 2-3 tahun lagi" subAt={r(M.sebelum)} shine />
  )},
  {from: M.belanja0 + 0.05, to: M.kekalkan - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Bila dapat dividen" title="JANGAN RAMBANG MATA" size={56} sub="keuntungan entah ke mana" subAt={r(M.hasilnya)} />
  )},
  {from: M.kekalkan - 0.1, to: E('belanja') + 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Kekalkan keuntungan dividen" title="LEBIH BERTAHAN LAMA" size={58} />
  )},
  {from: M.tukar0 + 0.05, to: E('tukar') + 0.1, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Dividen ~RM10,000', main: '5 DINAR EMAS', at: r(M.t5), good: true},
      {top: 'Dividen ~RM3,000', main: '1 DINAR EMAS', at: r(M.t1), good: true},
    ]} />
  )},
  {from: M.pastikan0 + 0.05, to: E('pastikan') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Pastikan keuntungan bertahan lama" title="PLATFORM LEBIH STABIL" size={54} sub="iaitu simpanan emas" subAt={r(M.iaitu)} shine />
  )},
  {from: M.cta0 + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak alihkan dividen ASB ke emas?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

// owner's B-roll: 2 × 5 dinar on palm for '5 dinar emas seperti ini'; dinar cards on 'platform yang lebih stabil'
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'broll_dec/coins_palm.mp4', from: M.lima - 0.1, to: M.sebagai + 0.6, srcStart: 1.0},
  {src: 'broll_dec/dinar_cards.mp4', from: M.platform - 0.1, to: M.iaitu - 0.05, srcStart: 1.0},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.target0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.lima - 0.1, f: 'gold_prize', v: 0.24},
  {t: M.ideal0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.harga0 + 0.05, f: 'pop_hard', v: 0.3},
  {t: M.inilah - 0.1, f: 'whoosh_pop', v: 0.34},
  {t: M.belanja0 + 0.05, f: 'pop_hard', v: 0.3},
  {t: M.kekalkan - 0.1, f: 'whoosh_pop', v: 0.32},
  {t: M.tukar0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.t5, f: 'coin_notif', v: 0.24},
  {t: M.t1, f: 'coin_notif', v: 0.24},
  {t: M.pastikan0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.iaitu, f: 'ding_correct', v: 0.22},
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

export const v52: VideoDef = {
  id: 'v52', tl, Overlays, sfx: SFX,
  punches: [M.lima, M.kejatuhan, M.rambang, M.t5, M.platform],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 120, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  outline: true,
  introZoom: 0.1,
  introShift: 24,
  audioTail: false, // next take's first syllable leaked under the last CTA join
  smooth: 5,
  softZoom: true,
};
export const DividenSepuluhRibu: React.FC<EditProps> = (p) => <Edit def={v52} {...p} />;
