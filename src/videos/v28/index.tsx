/* v28 — Dividen ASB: kekal atau tukar ke emas? */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {Choices, GItem, IconCalendar, IconChat, IconGift, IconRepeat, IconX, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconArrowUp, IconCoin} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  hook: 0.05,
  soalan: S('soalan'),
  emas0: at('soalan', 'emas'),
  jawab: S('jawab'),
  tahniah: at('jawab', 'tahniah'),
  satu: S('satu'),
  compounding: at('satu', 'compounding'),
  gatal: at('satu', 'jangan', 1),
  habis: at('satu', 'habis'),
  dua: S('dua'),
  positif: at('dua', 'positif'),
  beza: S('beza'),
  manakala: at('beza', 'manakala'),
  daripada: at('beza', 'daripada'),
  kekal: at('beza', 'kekal'),
  pesan: S('pesan'),
  plan: at('pesan', 'plan'),
  bonus: at('pesan', 'bonus'),
  pilih: S('pilih'),
  tukarkan: at('pilih', 'tukarkan'),
  outro: S('outro'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Dividen ASB 2026" line1="ALIH DIVIDEN ASB" line2="KE EMAS?" l2At={14} />
  )},
  {from: M.soalan + 0.05, to: E('soalan') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconRepeat size={80} />} label="Soalan setiap tahun" title="ALIH DIVIDEN KE EMAS?" size={56} />
  )},
  {from: M.jawab + 0.05, to: E('jawab') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconGift size={84} />} label="Jawapannya senang" title="TAHNIAH PENYIMPAN ASB" size={54} sub="walau berapa pun dividen anda" subAt={r(M.tahniah) + 20} />
  )},
  {from: M.satu + 0.05, to: M.gatal - 0.15, render: (d, r) => (
    <StepCard dur={d} n={1} total={2} title="BIAR DALAM ASB" sub="dapat compounding tahun depan" subAt={r(M.compounding)} icon={<IconArrowUp size={70} />} />
  )},
  {from: M.gatal - 0.15, to: E('satu') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconX size={80} />} label="Jangan gatal-gatal keluarkan" title="ONCE KELUAR, HABIS" gold={false} size={60} />
  )},
  {from: M.dua + 0.05, to: E('dua') + 0.15, render: (d, r) => (
    <StepCard dur={d} n={2} total={2} title="TUKAR KE EMAS" sub="option yang sangat positif" subAt={r(M.positif)} icon={<IconCoin size={76} />} />
  )},
  {from: M.beza + 0.05, to: M.daripada - 0.15, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Dividen ASB', main: 'JANGKA PENDEK', at: 4},
      {top: 'Emas', main: 'JANGKA PANJANG', at: r(M.manakala), good: true},
    ]} />
  )},
  {from: M.daripada - 0.15, to: E('beza') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={86} />} label="Pendek → panjang, hasilnya tetap sama" title="SIMPANAN KEKAL SIMPANAN" size={50} shine />
  )},
  {from: M.pesan + 0.05, to: E('pesan') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconX size={80} />} label="Dividen bakal masuk?" title="BUKAN BONUS TAHUNAN" gold={false} size={50} sub="jangan plan nak beli apa-apa" subAt={r(M.plan)} />
  )},
  {from: M.pilih + 0.05, to: E('pilih') + 0.15, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Pilihan 1', main: 'KEKAL DALAM ASB', at: 4},
      {top: 'Pilihan 2', main: 'TUKAR KE EMAS', sub: 'simpanan jangka panjang', at: r(M.tukarkan), good: true},
    ]} />
  )},
  {from: M.outro, to: 9999, render: (d) => (
    <TitleCard dur={d} icon={<IconChat size={80} />} label="Komen di bawah" title="DAPAT SESUATU?" gold={false} size={62} />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.soalan + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.emas0, f: 'pop_hard', v: 0.32},
  {t: M.jawab + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.tahniah, f: 'sparkle', v: 0.26},
  {t: M.satu + 0.05, f: 'whoosh_pop', v: 0.4},
  {t: M.compounding, f: 'pop_msg', v: 0.33},
  {t: M.gatal - 0.15, f: 'pop_hard', v: 0.34},
  {t: M.dua + 0.05, f: 'whoosh_pop', v: 0.4},
  {t: M.positif, f: 'ding_correct', v: 0.28},
  {t: M.beza + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.manakala, f: 'pop_msg', v: 0.33},
  {t: M.daripada - 0.15, f: 'whoosh_small', v: 0.28},
  {t: M.kekal, f: 'sparkle', v: 0.26},
  {t: M.pesan + 0.05, f: 'pop_hard', v: 0.34},
  {t: M.plan, f: 'pop_msg', v: 0.32},
  {t: M.pilih + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.tukarkan, f: 'gold_prize', v: 0.3},
  {t: M.outro, f: 'bell_notif', v: 0.26},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v28: VideoDef = {
  id: 'v28', tl, Overlays, sfx: SFX,
  punches: [M.emas0, M.compounding, M.habis, M.positif, M.bonus, M.tukarkan],
  zoom: {hook: [1.0], soalan: [1.08], jawab: [1.06], satu: [1.0, 1.06, 1.0], dua: [1.07], beza: [1.0, 1.06], pesan: [1.08], pilih: [1.0], outro: [1.06]},
  music: {file: 'bgm.mp3', startAt: 10, gain: 0.5},
  focus: {to: E('hook') + 0.15},
};
export const DividenAsb: React.FC<EditProps> = (p) => <Edit def={v28} {...p} />;
