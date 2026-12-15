/* v34 — 100 gram sekeping atau 10 gram 10 keping? */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BrollCut, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, Choices, CtaCard, GItem, IconChat, IconWallet, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconArrowUp, IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  soalan: S('soalan'),
  bajet: at('hook', 'bajet'),
  sekeping: at('soalan', 'sekeping'),
  jawab: S('jawab'),
  matlamat: at('jawab', 'matlamat'),
  satu: S('satu'),
  paling: at('satu', 'paling'),
  sebabnya: at('satu', 'sebabnya'),
  spread: at('satu', 'spread'),
  dan: at('satu', 'dan'),
  dua: S('dua'),
  jualD: at('dua', 'jual'),
  cadangan: at('dua', 'cadangan'),
  kumpul: at('dua', 'kumpul'),
  ataupun1: at('dua', 'ataupun'),
  ataupun2: at('dua', 'ataupun', 1),
  supaya: at('dua', 'supaya'),
  tak: at('dua', 'tak'),
  pilih: S('pilih'),
  consider: at('pilih', 'consider'),
  simpan: at('pilih', 'simpan'),
  cta: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Bajet 100 gram" line1="100 GRAM SEKEPING" line2="ATAU 10G 10 KEPING?" l2At={14} />
  )},
  {from: M.soalan + 0.05, to: E('soalan') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconChat size={80} />} label="Soalannya" title="SEKEPING ATAU 10 KEPING?" size={52} />
  )},
  {from: M.jawab + 0.05, to: E('jawab') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Jawapannya" title="TENGOK MATLAMAT" size={60} />
  )},
  {from: M.satu + 0.05, to: E('satu') + 0.15, render: (d, r) => (
    <StepCard dur={d} n={1} total={2} title="NAK UNTUNG? 100G SEKEPING" sub="harga & spread lebih rendah" subAt={r(M.sebabnya)} icon={<IconArrowUp size={70} />} />
  )},
  {from: M.dua + 0.05, to: M.cadangan - 0.1, render: (d, r) => (
    <StepCard dur={d} n={2} total={2} title="NAK GUNA? KEPING KECIL" sub="jual sedikit demi sedikit" subAt={r(M.jualD)} icon={<IconCoin size={74} />} />
  )},
  {from: M.cadangan - 0.1, to: M.supaya - 0.1, render: (d, r) => (
    <ChecklistCard dur={d} label="Cadangan saya" rows={[
      {text: '10 gram x 10 keping', at: r(M.kumpul) + 6},
      {text: '10 gram x 5 + 50 gram x 1', at: r(M.ataupun1) + 6},
      {text: 'Gabungan item kecil', at: r(M.ataupun2) + 6},
    ]} />
  )},
  {from: M.supaya - 0.1, to: E('dua') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconWallet size={80} />} label="Perlu guna duit?" title="JUAL IKUT KEPERLUAN" size={56} sub="tak perlu jual 100 gram" subAt={r(M.tak)} />
  )},
  {from: M.pilih + 0.05, to: E('pilih') + 0.15, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Pilihan 1', main: 'JANA UNTUNG', sub: '100 gram sekeping', at: r(M.consider)},
      {top: 'Pilihan 2', main: 'IKUT KEPERLUAN', sub: 'keping kecil', at: r(M.simpan), good: true},
    ]} />
  )},
  {from: M.cta + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak mula simpan?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.soalan + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.sekeping, f: 'pop_msg', v: 0.3},
  {t: M.jawab + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.satu + 0.05, f: 'whoosh_pop', v: 0.4},
  {t: M.sebabnya, f: 'pop_msg', v: 0.32},
  {t: M.dua + 0.05, f: 'whoosh_pop', v: 0.4},
  {t: M.cadangan - 0.1, f: 'whoosh_small', v: 0.28},
  {t: M.kumpul + 0.2, f: 'ding_correct', v: 0.26},
  {t: M.ataupun1 + 0.2, f: 'ding_correct', v: 0.26},
  {t: M.ataupun2 + 0.2, f: 'ding_correct', v: 0.26},
  {t: M.supaya - 0.1, f: 'pop_hard', v: 0.32},
  {t: M.pilih + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.simpan, f: 'gold_prize', v: 0.28},
  {t: M.cta + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.pin, f: 'bell_notif', v: 0.28},
  {t: M.isi, f: 'pop_msg', v: 0.33},
];

// owner's B-roll: 100 g bar on 'paling baik adalah beli 100 gram sekeping', 10 g card on 'kumpul 10 gram 10 keping'
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'v34/broll/g100.mp4', from: M.paling, to: M.dan - 0.05, srcStart: 0.3},
  {src: 'v34/broll/g10.mp4', from: M.kumpul, to: M.supaya - 0.1, srcStart: 0.3},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    {BROLL.map((b, i) => <BrollCut key={i} {...b} />)}
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX, BROLL.map((b) => [b.from - 0.1, b.from + 0.4] as [number, number]))} />
  </>
);

export const v34: VideoDef = {
  id: 'v34', tl, Overlays, sfx: SFX,
  punches: [M.bajet, M.matlamat, M.spread, M.supaya, M.simpan],
  zoom: {hook: [1.0], soalan: [1.07], jawab: [1.0, 1.06], satu: [1.0, 1.07], dua: [1.0, 1.06, 1.0], pilih: [1.0, 1.07], cta: [1.0]},
  music: {file: 'bgm.mp3', startAt: 60, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
};
export const SeratusVsSepuluh: React.FC<EditProps> = (p) => <Edit def={v34} {...p} />;
