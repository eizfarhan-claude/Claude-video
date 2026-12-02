/* v26 — Apa itu akaun emas GAP (explainer, menjelang 2027) */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BrollCut, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, Choices, CtaCard, GItem, IconGift, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconBank, IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  hook: 0.05,
  akaun: at('hook', 'akaun'),
  jom: at('hook', 'jom'),
  apa: S('apa'),
  sedikit: at('apa', 'sedikit'),
  sama: at('apa', 'sama'),
  bezanya: at('apa', 'bezanya'),
  rm: at('beza', 'rm'),
  gram: at('beza', 'gram'),
  keluar: S('keluar'),
  half: at('keluar', '0.5'),
  ada1g: at('keluar', 'ada', 1),
  ada1d: at('keluar', 'ada', 2),
  ada100: at('keluar', 'anda'),
  ada10: at('keluar', 'ada', 3),
  jual: S('jual'),
  sekitar: at('jual', 'sekitar'),
  senang: S('senang'),
  bajet: at('senang', 'bajet'),
  impian: at('senang', 'impian'),
  cta: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Menjelang 2027" line1="APA ITU" line2="AKAUN EMAS GAP?" l2At={14} />
  )},
  {from: M.apa + 0.05, to: M.bezanya - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Platform paling mudah menabung emas" title="SEDIKIT DEMI SEDIKIT" size={54} sub="sama macam menabung di bank" subAt={r(M.sama)} />
  )},
  {from: M.bezanya - 0.1, to: E('beza') + 0.15, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Akaun bank', main: 'DALAM RM', at: r(M.rm)},
      {top: 'Akaun GAP', main: 'GRAM EMAS', sub: 'ikut harga semasa', at: r(M.gram), good: true},
    ]} />
  )},
  {from: M.keluar - 0.1, to: M.ada1g - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconGift size={84} />} label="Dah cukup gram?" title="KELUAR EMAS FIZIKAL" size={56} sub="serendah 0.5 gram" subAt={r(M.half)} shine />
  )},
  {from: M.ada1g - 0.1, to: E('keluar') + 0.15, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Ada 1 gram', main: '1 GRAM', at: r(M.ada1g)},
      {top: 'Ada 1 dinar', main: '1 DINAR', at: r(M.ada1d)},
      {top: 'Ada 100 gram', main: '100g / 50g×2', at: r(M.ada100), good: true},
    ]} />
  )},
  {from: M.jual + 0.05, to: E('jual') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconBank size={80} />} label="Nak jual emas?" title="JUAL TERUS DARI GAP" size={56} sub="duit masuk bank 1–3 hari bekerja" subAt={r(M.sekitar)} />
  )},
  {from: M.senang + 0.05, to: E('senang') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Tak perlu bajet besar" title="KOMITMEN + KONSISTEN" size={54} sub="capai impian simpanan emas jangka panjang" subAt={r(M.impian)} shine />
  )},
  {from: M.cta + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak saya bantu?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.apa + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.sama, f: 'pop_msg', v: 0.32},
  {t: M.bezanya - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.rm, f: 'pop_hard', v: 0.32},
  {t: M.gram, f: 'coins', v: 0.32},
  {t: M.keluar - 0.1, f: 'whoosh_cine', v: 0.3},
  {t: M.half, f: 'sparkle', v: 0.26},
  {t: M.ada1g - 0.1, f: 'whoosh_small', v: 0.28},
  {t: M.ada1g, f: 'coins', v: 0.28},
  {t: M.ada1d, f: 'coins', v: 0.3},
  {t: M.ada100, f: 'gold_prize', v: 0.3},
  {t: M.jual + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.sekitar, f: 'money_bag', v: 0.3},
  {t: M.senang + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.impian, f: 'sparkle', v: 0.26},
  {t: M.cta + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.pin, f: 'bell_notif', v: 0.28},
  {t: M.isi, f: 'pop_msg', v: 0.35},
];

// physical-gold B-roll (owner's clips): bars on 'terus keluarkan emas fizikal', coins/dinar on '1 gram … 1 dinar',
// bars again on '10 gram … 100 gram 1 keping, 50 gram 2 keping'. Cards stay on top.
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'v26/broll/bars.mp4', from: M.keluar + 0.6, to: M.ada1g - 0.05, srcStart: 1.0},
  {src: 'v26/broll/coins.mp4', from: M.ada1g - 0.05, to: M.ada10 - 0.05, srcStart: 0.5},
  {src: 'v26/broll/bars.mp4', from: M.ada10 - 0.05, to: E('keluar') + 0.1, srcStart: 10.0},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    {BROLL.map((b, i) => <BrollCut key={i} {...b} />)}
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX, BROLL.map((b) => [b.from - 0.1, b.from + 0.4] as [number, number]))} />
  </>
);

export const v26: VideoDef = {
  id: 'v26', tl, Overlays, sfx: SFX,
  punches: [M.gram, M.half, M.ada100, M.sekitar, M.bajet],
  zoom: {hook: [1.0], hook2: [1.08, 1.0], apa: [1.0, 1.06], beza: [1.07], keluar: [1.0, 1.07], jual: [1.06], senang: [1.0, 1.07], cta: [1.06]},
  music: {file: 'bgm.mp3', startAt: 80, gain: 0.5},
  focus: {to: E('hook') + 0.15},
};
export const AkaunGap: React.FC<EditProps> = (p) => <Edit def={v26} {...p} />;
