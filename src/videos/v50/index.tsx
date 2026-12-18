/* v50 — 5 matlamat yang boleh dicapai dengan 5 dinar emas (21.25 g): kahwin, rumah, umrah, haji, persaraan */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BrollCut, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {CtaCard, GItem, IconHouse, IconPlane, IconRings, IconSun, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  matlamat0: S('matlamat'),
  berat0: S('berat'),
  bukan: at('berat', 'bukan'),
  beratnya: at('berat', 'beratnya'),
  syiling: at('berat', 'syiling'),
  soalan0: S('soalan'),
  kahwin0: S('kahwin'),
  kahwinK: at('kahwin', 'keping'),
  rumah0: S('rumah'),
  rumahK: at('rumah', 'keping'),
  umrah0: S('umrah'),
  umrahK: at('umrah', 'keping'),
  haji0: S('haji'),
  hajiK: at('haji', 'keping'),
  pencen0: S('pencen'),
  pencenK: at('pencen', 'keping'),
  supaya: at('pencen', 'supaya'),
  ringkas0: S('ringkas'),
  mula0: S('mula'),
  sebagai: at('mula', 'sebagai'),
  cta0: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Target 5 dinar emas" line1="5 MATLAMAT" line2="DENGAN 5 DINAR EMAS" l2At={14} />
  )},
  {from: M.matlamat0 + 0.05, to: M.bukan - 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Yang anda boleh capai" title="5 MATLAMAT" size={70} sub="dengan 5 dinar emas" subAt={20} shine />
  )},
  {from: M.bukan - 0.1, to: E('berat') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="5 dinar emas · bukan 5 gram" title="21.25 GRAM" size={70} sub="syiling emas 999.9" subAt={r(M.syiling)} shine />
  )},
  {from: M.soalan0 + 0.05, to: E('soalan') + 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Dengan 5 dinar emas" title="BOLEH BUAT APA?" size={64} />
  )},
  {from: M.kahwin0 + 0.05, to: E('kahwin') + 0.1, render: (d, r) => (
    <StepCard dur={d} n={1} total={5} icon={<IconRings size={60} />} title="KAHWIN TANPA HUTANG" sub="target 5 keping 5 dinar" subAt={r(M.kahwinK) - 8} />
  )},
  {from: M.rumah0 + 0.05, to: E('rumah') + 0.1, render: (d, r) => (
    <StepCard dur={d} n={2} total={5} icon={<IconHouse size={60} />} title="RUMAH PERTAMA" sub="target 5 keping 5 dinar" subAt={r(M.rumahK) - 8} />
  )},
  {from: M.umrah0 + 0.05, to: E('umrah') + 0.1, render: (d, r) => (
    <StepCard dur={d} n={3} total={5} icon={<IconPlane size={60} />} title="PERGI UMRAH" sub="target 1 keping 5 dinar" subAt={r(M.umrahK) - 8} />
  )},
  {from: M.haji0 + 0.05, to: E('haji') + 0.1, render: (d, r) => (
    <StepCard dur={d} n={4} total={5} icon={<IconPlane size={60} />} title="TUNAIKAN HAJI" sub="target 4 keping 5 dinar" subAt={r(M.hajiK) - 8} />
  )},
  {from: M.pencen0 + 0.05, to: E('pencen') + 0.1, render: (d, r) => (
    <StepCard dur={d} n={5} total={5} icon={<IconSun size={60} />} title="DANA PERSARAAN" sub="target 30 keping 5 dinar" subAt={r(M.pencenK) - 8} />
  )},
  {from: M.ringkas0 + 0.05, to: E('ringkas') + 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Dengan pemilikan 5 dinar emas" title="5 MATLAMAT DICAPAI" size={58} shine />
  )},
  {from: M.mula0 + 0.05, to: E('mula') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Belum bermula?" title="TARGET 5 DINAR EMAS" size={58} sub="simpanan jangka masa panjang" subAt={r(M.sebagai)} />
  )},
  {from: M.cta0 + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak miliki 5 dinar emas pertama?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

// owner's B-roll: 2 × 5 dinar on palm for 'syiling emas 999.9'; 5 dinar at the beach for 'bersara dengan tenang'
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'broll_dec/coins_palm.mp4', from: M.syiling - 0.1, to: E('berat') + 0.05, srcStart: 1.0},
  {src: 'broll_dec/dinar_beach.mp4', from: M.supaya - 0.1, to: E('pencen') + 0.05, srcStart: 1.0},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.matlamat0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.bukan - 0.1, f: 'pop_hard', v: 0.3},
  {t: M.syiling - 0.1, f: 'gold_prize', v: 0.24},
  {t: M.soalan0 + 0.05, f: 'pop_msg', v: 0.3},
  {t: M.kahwin0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.rumah0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.umrah0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.haji0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.pencen0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.pencenK, f: 'coin_notif', v: 0.24},
  {t: M.ringkas0 + 0.05, f: 'ding_correct', v: 0.24},
  {t: M.mula0 + 0.05, f: 'whoosh_small', v: 0.3},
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

export const v50: VideoDef = {
  id: 'v50', tl, Overlays, sfx: SFX,
  punches: [M.beratnya, M.kahwinK, M.rumahK, M.umrahK, M.hajiK, M.pencenK],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 150, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
};
export const LimaMatlamat: React.FC<EditProps> = (p) => <Edit def={v50} {...p} />;
