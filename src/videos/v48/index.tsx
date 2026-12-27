/* v48 — Khas penyimpan ASB: dah dapat dividen (6%)? Jangan terus guna — alihkan ke emas (RM3,000 → 1 dinar, RM10,000 → 5 dinar) */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BrollCut, IntroFlash, ShotCut, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {Choices, CtaCard, GItem, IconChartDown, IconWarn, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  div0: S('dividen'),
  enam: at('dividen', '6%'),
  jadiApa: E('dividen') + 0.05,
  tips0: S('tips'),
  pastikan: at('tips', 'pastikan'),
  emas: at('tips', 'emas'),
  biar: at('tips', 'biar'),
  contoh0: S('contoh'),
  satu: at('contoh', 'satu'),
  ataupun: at('contoh', 'ataupun'),
  lima: at('contoh', '5'),
  harga0: S('harga'),
  rendah: at('harga', 'rendah'),
  manfaat: at('harga', 'manfaatkan'),
  cta0: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Khas penyimpan ASB" line1="DAH DAPAT DIVIDEN ASB?" line2="INI YANG PATUT BUAT" l2At={14} />
  )},
  {from: M.tips0 + 0.05, to: M.pastikan - 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Dah dapat dividen?" title="JANGAN TERUS GUNA" size={58} />
  )},
  {from: M.pastikan - 0.1, to: E('tips') + 0.1, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Alihkan ke', main: 'SIMPANAN EMAS', at: r(M.emas), good: true},
      {top: 'Ataupun biar dalam', main: 'ASB', sub: 'compounding effect', at: r(M.biar)},
    ]} />
  )},
  {from: M.contoh0 + 0.05, to: M.ataupun - 0.05, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Dividen sekitar RM3,000" title="→ 1 DINAR EMAS" size={62} shine />
  )},
  {from: M.ataupun - 0.05, to: E('contoh') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Dividen sekitar RM10,000" title="→ 5 DINAR EMAS" size={62} sub="simpanan jangka masa panjang" subAt={r(M.lima)} shine />
  )},
  {from: M.harga0 + 0.05, to: M.manfaat - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconChartDown size={80} />} label="Kebetulan hari ini" title="HARGA EMAS RENDAH" size={58} sub="beli item mahal pada harga rendah" subAt={r(M.rendah) + 30} />
  )},
  {from: M.manfaat - 0.1, to: E('harga') + 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Manfaatkan dividen" title="BINA KEKAYAAN" size={66} sub="melalui simpanan emas" subAt={12} />
  )},
  {from: M.cta0 + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak saya bantu alihkan ke emas?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

// owner's image: ASNB announcement (6.00 sen seunit, TK 2026) while he says the dividend
const SHOTS = [
  {src: 'v48/broll/asnb_6sen.jpg', aspect: 1, from: M.div0 - 0.05, to: M.jadiApa - 0.05, label: 'Dividen ASB 2026',
    hl: [0.36, 0.40, 0.93, 0.58] as [number, number, number, number], hlAt: M.enam},
];
// owner's B-roll: 1-dinar cards on 'satu dinar emas ini'; 2 × 5 dinar on '5 dinar emas seperti ini'
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'broll_dec/dinar_cards.mp4', from: M.satu - 0.05, to: M.ataupun - 0.05, srcStart: 0.5},
  {src: 'broll_dec/coins_palm.mp4', from: M.lima - 0.05, to: E('contoh') + 0.05, srcStart: 1.0},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.div0 - 0.05, f: 'pop_msg', v: 0.3},
  {t: M.enam, f: 'ding_correct', v: 0.24},
  {t: M.tips0 + 0.05, f: 'pop_hard', v: 0.3},
  {t: M.pastikan - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.contoh0 + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.satu - 0.05, f: 'coin_notif', v: 0.24},
  {t: M.ataupun - 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.lima - 0.05, f: 'gold_prize', v: 0.26},
  {t: M.harga0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.manfaat - 0.1, f: 'whoosh_pop', v: 0.34},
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

export const v48: VideoDef = {
  id: 'v48', tl, Overlays, sfx: SFX,
  punches: [M.enam, M.pastikan, M.satu, M.lima, M.manfaat],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 200, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
  outline: true,
  introZoom: 0.1,
};
export const DapatDividenAsb: React.FC<EditProps> = (p) => <Edit def={v48} {...p} />;
