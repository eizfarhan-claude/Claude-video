/* v13 — Apa itu akaun emas GAP (explainer, menjelang 2027) */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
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
  mudah: S('mudah'),
  rm100: at('mudah', 'rm100'),
  konsisten: at('mudah', 'konsisten'),
  tanpa: at('mudah', 'tanpa'),
  keluar: at('mudah', 'dah'),
  half: at('keluar', '0.5'),
  ada1g: at('keluar', 'ada', 1),
  ada1d: at('keluar', 'ada', 2),
  ada100: at('keluar', '100'),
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
  {from: M.hook, to: E('hook') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={88} />} label="Dah nak masuk 2027" title="AKAUN EMAS GAP" size={72} sub="jom saya terangkan" subAt={r(M.jom)} shine />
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
  {from: M.mudah + 0.05, to: M.keluar - 0.1, render: (d, r) => (
    <ChecklistCard dur={d} label="Akaun GAP sangat mudah" rows={[
      {text: 'Menabung serendah RM100', at: r(M.rm100)},
      {text: 'Konsisten setiap bulan', at: r(M.konsisten)},
      {text: 'Tanpa komitmen bulanan', at: r(M.tanpa)},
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
  {t: M.hook, f: 'whoosh_cine', v: 0.45},
  {t: M.hook + 0.05, f: 'impact_deep', v: 0.26},
  {t: M.jom, f: 'pop_msg', v: 0.34},
  {t: M.apa + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.sama, f: 'pop_msg', v: 0.32},
  {t: M.bezanya - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.rm, f: 'pop_hard', v: 0.32},
  {t: M.gram, f: 'coins', v: 0.32},
  {t: M.mudah + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.rm100 + 0.15, f: 'click_select', v: 0.36},
  {t: M.konsisten + 0.15, f: 'click_select', v: 0.36},
  {t: M.tanpa + 0.15, f: 'click_select', v: 0.36},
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

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v13: VideoDef = {
  id: 'v13', tl, Overlays, sfx: SFX,
  punches: [M.akaun, M.gram, M.rm100, M.half, M.ada100, M.sekitar, M.bajet],
  zoom: {hook: [1.12, 1.0], apa: [1.0, 1.06], beza: [1.07], mudah: [1.0, 1.06], keluar: [1.0, 1.07], jual: [1.06], senang: [1.0, 1.07], cta: [1.06]},
  music: {file: 'bgm.mp3', startAt: 80},
};
export const AkaunGap: React.FC<EditProps> = (p) => <Edit def={v13} {...p} />;
