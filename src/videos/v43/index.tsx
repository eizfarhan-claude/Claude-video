/* v43 — Menabung RM1,000 sebulan → target 5 dinar emas tahun 2027 */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, BrollCut, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, CtaCard, GItem, IconShield, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget, IconBank, IconCheck} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  target0: S('target'),
  lima: at('target', '5'),
  t2027: at('target', '2027'),
  bayang: at('bayang', 'bayangkan'),
  dana: at('bayang', 'dana'),
  next: at('bayang', 'next'),
  tukarkan: at('bayang', 'tukarkan'),
  gap: at('bayang', 'gap'),
  rm1000: at('bayang', 'rm1,000', 1),
  gram2: at('bayang', '2'),
  satu: at('gram', '1'),
  g24: at('gram', '24'),
  disember: at('gram', 'disember'),
  jadi: at('gram', 'jadi'),
  convert: at('gram', 'convert'),
  lima2: at('gram', '5'),
  berat: at('gram', '21.25'),
  syiling: at('gram', 'syiling'),
  kelebihan: at('gram', 'kelebihan'),
  pertama: at('gram', 'pertama'),
  kedua: at('gram', 'kedua'),
  ketiga: at('lebih', 'ketiga'),
  jadi2: at('lebih', 'jadi'),
  tukar: at('lebih', 'tukar'),
  lama: at('lebih', 'lama'),
  cta0: S('cta'),
  video: at('cta', 'video'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Target 2027" line1="MENABUNG RM1,000 SEBULAN?" line2="TARGET 5 DINAR EMAS" l2At={14} />
  )},
  {from: M.bayang - 0.05, to: M.next - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconShield size={80} />} label="Menabung RM1,000 sebulan" title="DANA KECEMASAN ✓" size={58} />
  )},
  {from: M.next - 0.1, to: M.rm1000 - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Next: fokus" title="SIMPANAN JANGKA PANJANG" size={52} sub="tukar ke emas · akaun emas GAP" subAt={r(M.tukarkan)} />
  )},
  {from: M.rm1000 - 0.1, to: E('bayang') + 0.05, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Sebulan" title="RM1,000 ≈ 2 GRAM" size={62} shine />
  )},
  {from: S('gram') + 0.05, to: M.jadi - 0.1, render: (d, r) => (
    <BigStat dur={d} label="Konsisten menabung 1 tahun" value={24} prefix="~" suffix=" gram" sub="dalam akaun · Disember 2027" subAt={r(M.disember)} icon={<IconCoin size={70} />} />
  )},
  {from: M.berat - 0.1, to: M.kelebihan - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="5 dinar emas" title="21.25 GRAM" size={70} sub="syiling emas 999.9" subAt={r(M.syiling)} shine />
  )},
  {from: M.kelebihan - 0.05, to: M.jadi2 - 0.1, render: (d, r) => (
    <ChecklistCard dur={d} label="Kelebihan tukar kepada emas" rows={[
      {text: 'Simpanan jangka masa panjang', at: r(M.pertama)},
      {text: 'Simpanan tak mudah bocor', at: r(M.kedua)},
      {text: 'Kalis inflasi & kejatuhan mata wang', at: r(M.ketiga)},
    ]} />
  )},
  {from: M.jadi2 - 0.1, to: M.tukar - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconBank size={80} />} label="Dah ada dana kecemasan?" title="NEXT: JANGKA PANJANG" size={54} />
  )},
  {from: M.cta0 + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak mula simpanan emas pertama?" pin={r(M.video)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

// owner's B-roll (Dis 2026 batch): 2 × 5 dinar on palm on the target; 5 dinar + certificate on 'convert kepada 5 dinar';
// coins turned in fingers on 'Tukar simpanan … emas'
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'broll_dec/coins_palm.mp4', from: M.lima - 0.05, to: E('target') + 0.05, srcStart: 1.0},
  {src: 'broll_dec/coins_palm.mp4', from: M.convert - 0.05, to: M.berat - 0.1, srcStart: 8.0},
  {src: 'broll_dec/coins_turn.mp4', from: M.tukar - 0.05, to: E('lebih') + 0.1, srcStart: 0.5},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.lima - 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.bayang - 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.next - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.rm1000 - 0.1, f: 'whoosh_pop', v: 0.36},
  {t: S('gram') + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.g24, f: 'coin_notif', v: 0.26},
  {t: M.convert - 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.berat - 0.1, f: 'gold_prize', v: 0.28},
  {t: M.kelebihan - 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.pertama, f: 'ding_correct', v: 0.24},
  {t: M.kedua, f: 'ding_correct', v: 0.24},
  {t: M.ketiga, f: 'ding_correct', v: 0.24},
  {t: M.jadi2 - 0.1, f: 'whoosh_pop', v: 0.34},
  {t: M.tukar - 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.cta0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.video, f: 'bell_notif', v: 0.28},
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

export const v43: VideoDef = {
  id: 'v43', tl, Overlays, sfx: SFX,
  punches: [M.lima, M.dana, M.gram2, M.g24, M.ketiga],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 40, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
  outline: true,
  introZoom: 0.1,
};
export const SeribuLimaDinar: React.FC<EditProps> = (p) => <Edit def={v43} {...p} />;
