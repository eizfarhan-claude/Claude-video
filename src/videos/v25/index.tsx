/* v25 — Disember: semak checklist simpanan, 2027 tukar kaedah */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, Choices, CtaCard, CycleCard, GItem, IconCalendar, IconLeak, IconRepeat, IconShield, IconX, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  hook: 0.05,
  rm100: at('hook2', 'rm100'),
  rm1200: at('hook2', 'rm1,200'),
  rm2400: at('hook2', 'rm2,400'),
  rm6000: at('hook2', 'rm6,000'),
  soalan: S('jawapan'),
  ada: at('jawapan', 'kalau'),
  bijak: at('jawapan', 'bijak'),
  bocor: S('bocor'),
  terbocor: at('bocor', 'terbocor'),
  repeat: at('bocor', 'repeat'),
  sama: at('bocor', 'sama', 1),
  takkan: at('bocor', 'takkan'),
  target: S('target'),
  cadangan: S('cadangan'),
  emas: at('cadangan', 'emas'),
  kalis: S('kalis'),
  kalisBocor: at('kalis', 'kalis', 0),
  kalisGuna: at('kalis', 'kalis', 1),
  kaedah: S('kaedah'),
  berbeza: at('kaedah', 'berbeza'),
  tahun: S('tahun'),
  pertama: at('tahun', 'pertama'),
  disember: at('tahun', 'disember'),
  cta: at('tahun', 'nak'),
  isi: at('cta', 'isi'),
  guide: at('cta', 'guide'),
  rm100b: at('cta', 'rm100'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Simpanan 2026" line1="SEMAK CHECKLIST" line2="ADA ATAU TAK ADA?" l2At={14} />
  )},
  {from: S('hook2') + 0.05, to: E('hook2') + 0.2, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'RM100 / bulan', main: 'RM1,200', at: r(M.rm1200)},
      {top: 'RM200 / bulan', main: 'RM2,400', at: r(M.rm2400)},
      {top: 'RM500 / bulan', main: 'RM6,000', at: r(M.rm6000), good: true},
    ]} />
  )},
  {from: M.soalan + 0.05, to: E('jawapan') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconShield size={84} />} label="Persoalannya…" title="ADA ATAU TAK ADA?" size={58} sub="Ada? Alhamdulillah, keputusan yang bijak" subAt={r(M.ada)} />
  )},
  {from: M.bocor + 0.05, to: M.repeat - 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconLeak size={84} />} label="Tak ada?" title="SIMPANAN BOCOR" gold={false} size={62} sub="setiap bulan, sikit-sikit" subAt={r(M.terbocor)} />
  )},
  {from: M.repeat - 0.15, to: E('bocor') + 0.15, render: (d, r) => (
    <CycleCard dur={d} label="Ulang step yang sama bertahun-tahun" nodes={[
      {text: 'Simpan duit', at: 4},
      {text: 'Bocor', at: r(M.sama)},
      {text: 'Tiada simpanan', at: r(M.takkan)},
    ]} loopAt={r(M.takkan) + 18} />
  )},
  {from: M.target + 0.05, to: E('target') + 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconX size={80} />} label="Simpan duit, asyik bocor" title="TAK CAPAI TARGET" gold={false} size={60} />
  )},
  {from: M.cadangan + 0.05, to: E('cadangan') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={86} />} label="Cadangan saya" title="TUKAR KE SIMPANAN EMAS" size={50} sub="untuk jangka masa panjang" subAt={r(M.emas)} shine />
  )},
  {from: M.kalis + 0.05, to: E('kalis') + 0.15, render: (d, r) => (
    <ChecklistCard dur={d} label="Simpanan emas lebih…" rows={[
      {text: 'Kalis bocor', at: r(M.kalisBocor)},
      {text: 'Kalis terguna', at: r(M.kalisGuna)},
    ]} />
  )},
  {from: M.kaedah + 0.05, to: E('kaedah') + 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconRepeat size={80} />} label="Tukar kaedah" title="HASIL PASTI BERBEZA" size={56} />
  )},
  {from: M.tahun + 0.05, to: M.cta - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCalendar size={80} />} label="2027 · mulakan simpanan emas pertama" title="TENGOK HASILNYA" size={60} sub="Disember hujung tahun depan" subAt={r(M.disember)} shine />
  )},
  {from: M.cta - 0.1, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak saya bantu?" pin={r(M.isi)} guide={r(M.guide)} guideText="Guide step by step" final={r(M.rm100b) - 6} finalLabel="Mula serendah" finalTitle="RM100 · 2027" />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: S('hook2') + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.rm1200, f: 'coins', v: 0.3},
  {t: M.rm2400, f: 'coins', v: 0.32},
  {t: M.rm6000, f: 'gold_prize', v: 0.3},
  {t: M.soalan + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.bijak, f: 'ding_correct', v: 0.28},
  {t: M.bocor + 0.05, f: 'pop_hard', v: 0.34},
  {t: M.repeat - 0.15, f: 'whoosh_small', v: 0.28},
  {t: M.sama, f: 'pop_msg', v: 0.32},
  {t: M.takkan, f: 'pop_hard', v: 0.32},
  {t: M.target + 0.05, f: 'pop_hard', v: 0.32},
  {t: M.cadangan + 0.05, f: 'whoosh_cine', v: 0.3},
  {t: M.emas, f: 'sparkle', v: 0.26},
  {t: M.kalis + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.kalisBocor + 0.15, f: 'click_select', v: 0.36},
  {t: M.kalisGuna + 0.15, f: 'click_select', v: 0.36},
  {t: M.kaedah + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.tahun + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.disember, f: 'pop_msg', v: 0.34},
  {t: M.cta - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.isi, f: 'bell_notif', v: 0.28},
  {t: M.guide, f: 'pop_msg', v: 0.34},
  {t: M.rm100b - 0.2, f: 'money_bag', v: 0.3},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v25: VideoDef = {
  id: 'v25', tl, Overlays, sfx: SFX,
  punches: [M.rm6000, M.bijak, M.terbocor, M.takkan, M.emas, M.berbeza, M.rm100b],
  zoom: {hook: [1.0], hook2: [1.08, 1.0], jawapan: [1.0], bocor: [1.06, 1.0], target: [1.07], cadangan: [1.0], kalis: [1.06, 1.0], kaedah: [1.08], tahun: [1.0, 1.06, 1.0], cta: [1.06]},
  music: {file: 'bgm.mp3', startAt: 40, gain: 0.5},
  focus: {to: E('hook') + 0.15},
};
export const ChecklistDisember: React.FC<EditProps> = (p) => <Edit def={v25} {...p} />;
