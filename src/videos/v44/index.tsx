/* v44 — Strategi simpanan RM10,000 dalam masa 2 tahun (4 step: GAP → 1 gram sebulan → 24 bulan → keluarkan 5 dinar) */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BrollCut, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {CtaCard, GItem, IconPlane, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  plan0: S('plan'),
  rm: at('plan', 'rm10,000'),
  ikut: at('plan', 'ikut'),
  satu: at('satu', 'pertama'),
  medium: at('satu', 'medium'),
  dua: at('dua', 'kedua'),
  gram1: at('dua', '1'),
  tiga: at('tiga', 'ketiga'),
  g24: at('tiga', '24', 1),
  empat: at('empat', 'keempat'),
  keluarkan: at('empat', 'keluarkan'),
  supaya: at('empat', 'supaya'),
  simpan: at('empat', 'simpan'),
  sebagai: at('empat', 'sebagai'),
  umrah0: S('umrah'),
  umrah: at('umrah', 'umrah'),
  cta0: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Strategi 4 step" line1="SIMPANAN RM10,000" line2="DALAM MASA 2 TAHUN" l2At={14} />
  )},
  {from: M.rm - 0.1, to: M.satu - 0.25, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Plan simpanan" title="RM10,000" size={80} sub="ikut step ini satu persatu" subAt={r(M.ikut)} shine />
  )},
  {from: M.satu - 0.25, to: M.dua - 0.25, render: (d, r) => (
    <StepCard dur={d} n={1} total={4} title="DAFTAR AKAUN EMAS GAP" sub="medium menabung emas setiap bulan" subAt={r(M.medium)} />
  )},
  {from: M.dua - 0.25, to: M.tiga - 0.25, render: (d, r) => (
    <StepCard dur={d} n={2} total={4} title="KONSISTEN 1 GRAM SEBULAN" sub="at least 1 gram 1 bulan" subAt={r(M.gram1)} />
  )},
  {from: M.tiga - 0.25, to: M.empat - 0.1, render: (d, r) => (
    <StepCard dur={d} n={3} total={4} title="KONSISTEN 2 TAHUN" sub="24 bulan → sekitar 24 gram emas" subAt={r(M.g24)} />
  )},
  {from: M.empat - 0.1, to: E('empat') + 0.1, render: (d, r) => (
    <StepCard dur={d} n={4} total={4} title="KELUARKAN 5 DINAR EMAS" sub="simpan & pegang sendiri · jangka panjang" subAt={r(M.simpan)} />
  )},
  {from: M.umrah0 + 0.05, to: E('umrah') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconPlane size={80} />} label="5 dinar emas" title="CUKUP DANA UMRAH" size={58} sub="untuk seorang" subAt={r(M.umrah)} shine />
  )},
  {from: M.cta0 + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak saya bantu?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

// owner's B-roll: 5 dinar turned in fingers on 'simpan sendiri, pegang sendiri, rasa aura…'; 2 × 5 dinar on the umrah line
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'broll_dec/coins_turn.mp4', from: M.simpan - 0.3, to: M.sebagai - 0.1, srcStart: 0.3},
  {src: 'broll_dec/coins_palm.mp4', from: M.umrah0 + 0.05, to: E('umrah') + 0.05, srcStart: 4.0},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.rm - 0.1, f: 'whoosh_pop', v: 0.36},
  {t: M.satu - 0.25, f: 'whoosh_small', v: 0.3},
  {t: M.dua - 0.25, f: 'whoosh_small', v: 0.3},
  {t: M.tiga - 0.25, f: 'whoosh_small', v: 0.3},
  {t: M.g24, f: 'coin_notif', v: 0.26},
  {t: M.empat - 0.1, f: 'whoosh_pop', v: 0.36},
  {t: M.simpan - 0.3, f: 'whoosh_small', v: 0.28},
  {t: M.umrah0 + 0.05, f: 'gold_prize', v: 0.28},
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

export const v44: VideoDef = {
  id: 'v44', tl, Overlays, sfx: SFX,
  punches: [M.rm, M.gram1, M.g24, M.keluarkan, M.umrah],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 80, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
  outline: true,
  introZoom: 0.1,
};
export const SepuluhRibuDuaTahun: React.FC<EditProps> = (p) => <Edit def={v44} {...p} />;
