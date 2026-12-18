/* v51 — Cara cepat miliki 5 dinar emas (21.25 g): daftar akaun GAP + auto debit RM600 sebulan × 2 tahun → >24 gram */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, BrollCut, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, CtaCard, GItem, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  cepat0: S('cepat'),
  berat0: S('berat'),
  hanyalah: at('berat', 'hanyalah'),
  syiling: at('berat', 'syiling'),
  satu0: S('satu'),
  daftar: at('satu', 'daftar'),
  klik: at('satu', 'klik'),
  dua0: S('dua'),
  rm600: at('dua', 'rm600', 1),
  selama: at('dua', 'selama'),
  hasil0: S('hasil'),
  g24: at('hasil', '24'),
  keluarkan: at('hasil', 'keluarkan'),
  ingat0: S('ingat'),
  daftar2: at('ingat', 'daftar'),
  setUp: at('ingat', 'set'),
  tunggu: at('ingat', 'tunggu'),
  cta0: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Target 5 dinar emas" line1="CARA CEPAT MILIKI" line2="5 DINAR EMAS" l2At={14} />
  )},
  {from: M.cepat0 + 0.05, to: E('cepat') + 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Tahu cara & kaedah" title="CAPAI LEBIH CEPAT" size={60} />
  )},
  {from: M.berat0 + 0.05, to: E('berat') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="5 dinar emas · beratnya hanya" title="21.25 GRAM" size={70} sub="syiling emas 999.9" subAt={r(M.syiling)} shine />
  )},
  {from: M.daftar - 0.1, to: E('satu') + 0.1, render: (d, r) => (
    <StepCard dur={d} n={1} total={2} title="DAFTAR AKAUN EMAS GAP" sub="percuma · klik link di bio" subAt={r(M.klik)} />
  )},
  {from: M.dua0 + 0.05, to: E('dua') + 0.1, render: (d, r) => (
    <StepCard dur={d} n={2} total={2} title="AUTO DEBIT RM600 SEBULAN" sub="konsisten selama 2 tahun" subAt={r(M.selama)} />
  )},
  {from: M.hasil0 + 0.05, to: M.keluarkan - 0.1, render: (d, r) => (
    <BigStat dur={d} label="Selepas 2 tahun · simpanan lebih" value={24} suffix=" gram" sub="emas dalam akaun GAP" subAt={r(M.g24) + 10} icon={<IconCoin size={70} />} />
  )},
  {from: M.keluarkan - 0.1, to: E('hasil') + 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Item fizikal pertama" title="KELUARKAN 5 DINAR" size={62} shine />
  )},
  {from: M.ingat0 + 0.05, to: E('ingat') + 0.1, render: (d, r) => (
    <ChecklistCard dur={d} label="Ingat key point" rows={[
      {text: 'Daftar akaun emas GAP', at: r(M.daftar2)},
      {text: 'Set up auto debit', at: r(M.setUp)},
      {text: 'Tunggu hasil 2 tahun', at: r(M.tunggu)},
    ]} />
  )},
  {from: M.cta0 + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak buka akaun & mula menabung?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

// owner's B-roll: 2 × 5 dinar on palm for 'syiling emas 999.9'; coins in fingers for 'keluarkan 5 dinar emas'
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'broll_dec/coins_palm.mp4', from: M.syiling - 0.1, to: E('berat') + 0.05, srcStart: 1.0},
  {src: 'broll_dec/coins_turn.mp4', from: M.keluarkan - 0.1, to: E('hasil') + 0.05, srcStart: 0.5},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.cepat0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.berat0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.syiling - 0.1, f: 'gold_prize', v: 0.24},
  {t: M.daftar - 0.1, f: 'whoosh_pop', v: 0.34},
  {t: M.klik, f: 'pop_msg', v: 0.26},
  {t: M.dua0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.hasil0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.g24, f: 'coin_notif', v: 0.26},
  {t: M.keluarkan - 0.1, f: 'gold_prize', v: 0.24},
  {t: M.ingat0 + 0.05, f: 'pop_hard', v: 0.28},
  {t: M.daftar2, f: 'pop_msg', v: 0.24},
  {t: M.setUp, f: 'pop_msg', v: 0.24},
  {t: M.tunggu, f: 'pop_msg', v: 0.24},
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

export const v51: VideoDef = {
  id: 'v51', tl, Overlays, sfx: SFX,
  punches: [M.hanyalah, M.rm600, M.g24, M.daftar2],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 30, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
};
export const CaraCepatLimaDinar: React.FC<EditProps> = (p) => <Edit def={v51} {...p} />;
