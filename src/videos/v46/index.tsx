/* v46 — Miliki 1 dinar emas dalam 5 bulan (hot item Public Gold): GAP → 1 gram sebulan → keluarkan 1 dinar */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BrollCut, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, CtaCard, GItem, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget, IconClock} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  keluarkan0: at('ramai', 'keluarkan'),
  share0: S('share'),
  mudah: at('share', 'mudah'),
  info0: S('info'),
  satu: at('info', 'satu'),
  ketulinan: at('info', 'ketulinan'),
  step1: at('satu', 'pertama'),
  medium: at('satu', 'sebagai'),
  step2: at('dua', 'kedua'),
  gram1: at('dua', '1'),
  lima0: S('lima'),
  g5: at('lima', '5', 1),
  keluarkan: at('lima', 'keluarkan'),
  langkah0: S('langkah'),
  capai: at('langkah', 'capai'),
  contoh0: S('contoh'),
  kahwin: at('contoh', 'kahwin'),
  haji: at('contoh', 'haji'),
  umrah: at('contoh', 'umrah'),
  cta0: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Hot item Public Gold" line1="MILIKI 1 DINAR EMAS" line2="DALAM 5 BULAN SAHAJA" l2At={14} />
  )},
  {from: M.share0 + 0.05, to: E('share') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconClock size={80} />} label="Miliki 1 dinar emas" title="5 BULAN SAHAJA" size={66} sub="dengan cara paling mudah" subAt={r(M.mudah)} shine />
  )},
  {from: M.satu - 0.1, to: E('info') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="1 dinar emas" title="4.25 GRAM" size={76} sub="ketulinan 999.9" subAt={r(M.ketulinan)} />
  )},
  {from: M.step1 - 0.2, to: M.step2 - 0.2, render: (d, r) => (
    <StepCard dur={d} n={1} total={3} title="DAFTAR AKAUN EMAS GAP" sub="medium untuk miliki 1 dinar" subAt={r(M.medium)} />
  )},
  {from: M.step2 - 0.2, to: E('dua') + 0.05, render: (d, r) => (
    <StepCard dur={d} n={2} total={3} title="MENABUNG 1 GRAM SEBULAN" sub="dalam akaun GAP" subAt={r(M.gram1)} />
  )},
  {from: M.lima0 + 0.05, to: E('lima') + 0.1, render: (d, r) => (
    <StepCard dur={d} n={3} total={3} title="KELUARKAN 1 DINAR EMAS" sub="5 bulan → sekitar 5 gram" subAt={r(M.g5)} />
  )},
  {from: M.langkah0 + 0.05, to: E('langkah') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="1 dinar emas" title="LANGKAH PERTAMA" size={64} sub="capai pelbagai matlamat" subAt={r(M.capai)} />
  )},
  {from: M.contoh0 + 0.05, to: E('contoh') + 0.1, render: (d, r) => (
    <ChecklistCard dur={d} label="Contoh matlamat (kepingan 1 dinar)" rows={[
      {text: 'Kahwin: 20 keping', at: r(M.kahwin)},
      {text: 'Haji: 10 keping', at: r(M.haji)},
      {text: 'Umrah: 5 keping', at: r(M.umrah)},
    ]} />
  )},
  {from: M.cta0 + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak dinar emas pertama?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

// owner's B-roll: 1-dinar cards on 'keluarkan dinar emas dari akaun masing-masing'; coins turned on 'keluarkan 1 dinar emas seperti ini'
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'broll_dec/dinar_cards.mp4', from: M.keluarkan0 - 0.05, to: E('ramai') + 0.05, srcStart: 0.5},
  {src: 'broll_dec/coins_turn.mp4', from: M.keluarkan - 0.05, to: E('lima') + 0.05, srcStart: 0.3},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.keluarkan0 - 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.share0 + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.satu - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.step1 - 0.2, f: 'whoosh_small', v: 0.3},
  {t: M.step2 - 0.2, f: 'whoosh_small', v: 0.3},
  {t: M.lima0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.keluarkan - 0.05, f: 'gold_prize', v: 0.26},
  {t: M.langkah0 + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.contoh0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.kahwin, f: 'ding_correct', v: 0.24},
  {t: M.haji, f: 'ding_correct', v: 0.24},
  {t: M.umrah, f: 'ding_correct', v: 0.24},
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

export const v46: VideoDef = {
  id: 'v46', tl, Overlays, sfx: SFX,
  punches: [M.mudah, M.satu, M.g5, M.capai],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 150, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
};
export const SatuDinarLimaBulan: React.FC<EditProps> = (p) => <Edit def={v46} {...p} />;
