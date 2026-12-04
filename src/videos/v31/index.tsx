/* v31 — Salah faham: kena kaya dulu baru boleh simpan emas */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, IntroFlash, MythFact, PillRow, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {CtaCard, GItem, IconRepeat, IconX, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconArrowUp, IconCoin} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  dulu: S('dulu'),
  minimum: at('dulu', 'minimum'),
  mahal: at('dulu', 'mahal'),
  kini: S('kini'),
  tunggu: at('kini', 'tunggu'),
  tetapi: at('kini', 'tetapi'),
  cara: S('cara'),
  serendah: at('cara', 'serendah'),
  sekitar: at('cara', 'sekitar'),
  konsisten: at('cara', 'konsisten'),
  miliki: S('miliki'),
  d1: at('miliki', '1'),
  g10: at('miliki', '10', 0),
  d5: at('miliki', '5'),
  d10: at('miliki', '10', 1),
  g50: at('miliki', '50'),
  ramai: S('ramai'),
  besar: at('ramai', 'sangat'),
  cta: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Salah faham tentang emas" line1="KENA KAYA DULU" line2="BARU BOLEH SIMPAN?" l2At={14} />
  )},
  {from: M.dulu + 0.05, to: E('dulu') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconX size={80} />} label="Dulu: tiada tabung kecil-kecil" title="MINIMUM 1 GRAM" gold={false} size={62} sub="kos mahal, tak sesuai bajet kecil" subAt={r(M.mahal)} />
  )},
  {from: M.kini + 0.05, to: E('kini') + 0.15, render: (d, r) => (
    <MythFact dur={d} mythLabel="Hari ini tak perlu" myth="TUNGGU KAYA" factLabel="Sebaliknya" fact="MENABUNG SAMPAI KAYA" strikeAt={r(M.tunggu) + 6} factAt={r(M.tetapi)} />
  )},
  {from: M.cara + 0.05, to: M.serendah - 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconCoin size={84} />} label="Bajet kecil? Guna" title="AKAUN EMAS GAP" size={64} shine />
  )},
  {from: M.serendah - 0.15, to: M.konsisten - 0.15, render: (d, r) => (
    <BigStat dur={d} label="Menabung serendah" value={100} prefix="RM" sub="sekitar 0.2 gram emas" subAt={r(M.sekitar)} icon={<IconCoin size={76} />} />
  )},
  {from: M.konsisten - 0.15, to: E('cara') + 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconRepeat size={80} />} label="Walaupun kecil" title="KONSISTEN SETIAP BULAN" size={54} />
  )},
  {from: M.miliki + 0.05, to: E('miliki') + 0.15, render: (d, r) => (
    <PillRow dur={d} label="Boleh miliki item besar" pills={[
      {text: '1 DINAR', at: r(M.d1)},
      {text: '10 GRAM', at: r(M.g10)},
      {text: '5 DINAR', at: r(M.d5)},
      {text: '10 DINAR', at: r(M.d10)},
      {text: '50 GRAM', at: r(M.g50), good: true},
    ]} />
  )},
  {from: M.ramai + 0.05, to: E('ramai') + 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconArrowUp size={76} />} label="Bermula sikit-sikit" title="HASIL SANGAT BESAR" size={58} shine />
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
  {t: M.dulu + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.mahal, f: 'pop_msg', v: 0.32},
  {t: M.kini + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.tunggu + 0.2, f: 'glitch_text', v: 0.22},
  {t: M.tetapi, f: 'ding_correct', v: 0.28},
  {t: M.cara + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.serendah - 0.15, f: 'gold_price', v: 0.26},
  {t: M.sekitar, f: 'pop_msg', v: 0.3},
  {t: M.konsisten - 0.15, f: 'whoosh_small', v: 0.28},
  {t: M.miliki + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.d1, f: 'coin_notif', v: 0.26},
  {t: M.g10, f: 'pop_msg', v: 0.28},
  {t: M.d5, f: 'pop_msg', v: 0.28},
  {t: M.d10, f: 'pop_msg', v: 0.28},
  {t: M.g50, f: 'coin_win', v: 0.28},
  {t: M.ramai + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.besar, f: 'sparkle', v: 0.26},
  {t: M.cta + 0.05, f: 'pop_hard', v: 0.32},
  {t: M.pin, f: 'pop_msg', v: 0.32},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v31: VideoDef = {
  id: 'v31', tl, Overlays, sfx: SFX,
  punches: [M.minimum, M.tetapi, M.serendah, M.g50, M.besar],
  zoom: {hook: [1.0], dulu: [1.06, 1.0, 1.06], kini: [1.0], cara: [1.07], miliki: [1.0], ramai: [1.06], cta: [1.0]},
  music: {file: 'bgm.mp3', startAt: 70, gain: 0.5},
  focus: {to: E('hook') + 0.15},
};
export const KayaDulu: React.FC<EditProps> = (p) => <Edit def={v31} {...p} />;
