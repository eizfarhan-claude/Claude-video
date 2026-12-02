/* v24 — Disember 2026: tahniah yang konsisten, bulan terakhir capai target */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, Choices, CtaCard, GItem, GoldProgress, IconCalendar, IconGift, IconRepeat, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget} from '../../engine/ui';

// anchors come from the edited-voice captions (tighter timing than the raw transcript)
const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  hook: 0.05,
  tahniah0: S('hook2'),
  g11: at('hook2', '11'),
  rm5700: at('hook2', 'rm5,700'),
  dinar: S('dinar'),
  d11: at('dinar', '11'),
  rm24k: at('dinar', 'rm24,000'),
  tahniah: S('tahniah'),
  angka: at('tahniah', '4'),
  target: S('target'),
  g12: at('target', '12'),
  panjang: S('panjang'),
  berkekalan: at('panjang', 'berkekalan'),
  tahun23: at('panjang', '2'),
  duit: S('duit'),
  majoriti: at('duit', 'majoriti'),
  syukur: S('syukur'),
  hasil: at('hasil', 'hasil'),
  tukar: S('tukar'),
  y2027: at('tukar', '2027'),
  konsisten: at('tukar', 'konsisten'),
  bocor: at('tukar', 'bocor'),
  cta: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Disember 2026" line1="BULAN TERAKHIR" line2="DAH CAPAI TARGET?" l2At={14} />
  )},
  {from: M.tahniah0 + 0.05, to: E('dinar') + 0.2, render: (d, r) => (
    <Choices dur={d} items={[
      {top: '1 gram / bulan', main: '11 GRAM', sub: '≈ RM5,700', at: r(M.g11)},
      {top: '1 dinar / bulan', main: '11 DINAR', sub: '≈ RM24,000', at: r(M.d11), good: true},
    ]} />
  )},
  {from: M.tahniah + 0.05, to: E('tahniah') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconGift size={84} />} label="Tahniah atas keputusan 2026" title="SIMPANAN 4–5 ANGKA" size={56} sub="dalam bentuk simpanan emas" subAt={r(M.angka)} shine />
  )},
  {from: M.target + 0.05, to: E('target') + 0.2, render: (d, r) => (
    <GoldProgress dur={d} label="Target 1 gram sebulan" target={12} fill0={8} fill1={r(M.g12)} doneAt={r(M.g12) + 4} done="Capai 12 gram bulan ini" />
  )},
  {from: M.panjang + 0.05, to: E('panjang') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={82} />} label="Pastikan simpanan berkekalan" title="JANGKA MASA PANJANG" size={54} sub="matlamat 2–3 tahun akan datang" subAt={r(M.tahun23)} />
  )},
  {from: M.duit + 0.05, to: E('duit') + 0.15, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Simpan duit', main: 'MAJORITI TAK CAPAI', at: 2, bad: true},
      {top: 'Simpan emas', main: 'DAH ADA HASIL', at: r(M.majoriti) + 10, good: true},
    ]} />
  )},
  {from: M.syukur + 0.05, to: E('hasil') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={86} />} label="Bersyukur atas decision anda" title="NIKMATI HASILNYA" size={60} sub="daripada simpanan masing-masing" subAt={r(M.hasil)} shine />
  )},
  {from: M.tukar + 0.05, to: E('tukar') + 0.15, render: (d, r) => (
    <ChecklistCard dur={d} label="2027 · tukar kaedah ke simpanan emas" rows={[
      {text: 'Lebih konsisten menabung', at: r(M.konsisten)},
      {text: 'Simpanan tak mudah bocor', at: r(M.bocor)},
    ]} />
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
  {t: M.tahniah0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.g11, f: 'coins', v: 0.32},
  {t: M.d11, f: 'gold_prize', v: 0.3},
  {t: M.tahniah + 0.05, f: 'sparkle', v: 0.28},
  {t: M.angka, f: 'pop_hard', v: 0.32},
  {t: M.target + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.g12 + 0.13, f: 'ding_correct', v: 0.3},
  {t: M.panjang + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.tahun23, f: 'pop_msg', v: 0.33},
  {t: M.duit + 0.05, f: 'pop_hard', v: 0.34},
  {t: M.majoriti + 0.33, f: 'ding_correct', v: 0.28},
  {t: M.syukur + 0.05, f: 'whoosh_cine', v: 0.28},
  {t: M.hasil, f: 'coins', v: 0.3},
  {t: M.tukar + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.konsisten + 0.15, f: 'click_select', v: 0.36},
  {t: M.bocor + 0.15, f: 'click_select', v: 0.36},
  {t: M.cta + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.pin, f: 'bell_notif', v: 0.28},
  {t: M.isi, f: 'pop_msg', v: 0.35},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v24: VideoDef = {
  id: 'v24', tl, Overlays, sfx: SFX,
  punches: [M.g11, M.d11, M.angka, M.g12, M.majoriti, M.y2027],
  zoom: {hook: [1.0], hook2: [1.08, 1.0], dinar: [1.0], tahniah: [1.06], target: [1.0], panjang: [1.07, 1.0], duit: [1.0], syukur: [1.08], hasil: [1.0, 1.06], tukar: [1.06], cta: [1.0]},
  music: {file: 'bgm.mp3', startAt: 120, gain: 0.5},
  focus: {to: E('hook') + 0.15},
};
export const TahniahDisember: React.FC<EditProps> = (p) => <Edit def={v24} {...p} />;
