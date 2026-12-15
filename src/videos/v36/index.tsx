/* v36 — Peringatan: emas tak mungkin beri income bulan-bulan (skim air mata) */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {IntroFlash, PillRow, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {GItem, IconChartDown, IconChat, IconRepeat, IconShield, IconWarn, IconX, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  tetap: S('tetap'),
  tetapW: at('tetap', 'tetap'),
  ramai: S('ramai'),
  pelik: at('ramai', 'pelik'),
  air: at('ramai', 'air'),
  hari: S('hari'),
  sama: at('hari', 'sama'),
  satu: S('satu'),
  fizikal: at('satu', 'fizikal'),
  bukan: at('satu', 'bukan'),
  kertas: at('satu', 'kertas'),
  memo: at('satu', 'memo'),
  nombor: at('satu', 'nombor'),
  janji: at('satu', 'janji-janji'),
  dua: S('dua'),
  income: at('dua', 'income'),
  untung: at('dua', 'keuntungan'),
  pesan: S('pesan'),
  abaikan: at('pesan', 'abaikan'),
  last: at('pesan', 'last'),
  pengajaran: at('pesan', 'pengajaran'),
  keselamatan: at('pesan', 'keselamatan'),
  akhir: S('akhir'),
  berhati: at('akhir', 'berhati-hati'),
  janjiA: at('akhir', 'janji'),
  outro: S('outro'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Peringatan" line1="EMAS TAK MUNGKIN" line2="BERI INCOME BULANAN" l2At={14} />
  )},
  {from: M.tetap + 0.05, to: E('tetap') + 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconX size={80} />} label="Tak mungkin" title="UNTUNG TETAP BULANAN" gold={false} size={54} />
  )},
  {from: M.ramai + 0.05, to: E('ramai') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Ramai cuba skim-skim pelik" title="BERAKHIR AIR MATA" gold={false} size={56} />
  )},
  {from: M.hari + 0.05, to: E('hari') + 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconRepeat size={80} />} label="Hari ini berulang lagi" title="SKIM YANG SAMA" gold={false} size={60} />
  )},
  {from: M.satu + 0.05, to: M.bukan - 0.1, render: (d, r) => (
    <StepCard dur={d} n={1} total={2} title="MESTI DAPAT EMAS FIZIKAL" icon={<IconCoin size={76} />} />
  )},
  {from: M.bukan - 0.1, to: E('satu') + 0.15, render: (d, r) => (
    <PillRow dur={d} label="Bukan sekadar dapat" pills={[
      {text: 'Kertas', at: r(M.kertas), bad: true},
      {text: 'Memo', at: r(M.memo), bad: true},
      {text: 'Nombor', at: r(M.nombor), bad: true},
      {text: 'Janji untung', at: r(M.janji), bad: true},
    ]} />
  )},
  {from: M.dua + 0.05, to: E('dua') + 0.15, render: (d, r) => (
    <StepCard dur={d} n={2} total={2} title="TIADA INCOME BULANAN" sub="untung emas = kenaikan harga sahaja" subAt={r(M.untung)} icon={<IconX size={70} />} />
  )},
  {from: M.pesan + 0.05, to: M.last - 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Jangan sebab nak cepat untung" title="ABAIKAN 2 FAKTA INI" gold={false} size={56} />
  )},
  {from: M.last - 0.1, to: E('pesan') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconChartDown size={80} />} label="Duit mungkin tak kembali" title="NILAI PENGAJARAN" size={58} sub="ilmu keselamatan simpanan emas" subAt={r(M.keselamatan)} />
  )},
  {from: M.akhir + 0.05, to: E('akhir') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconShield size={80} />} label="Untuk semua pelabur" title="LEBIH BERHATI-HATI" size={58} sub="dengan janji bulan bintang" subAt={r(M.janjiA)} />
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
  {t: M.tetap + 0.05, f: 'pop_hard', v: 0.32},
  {t: M.ramai + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.air, f: 'pop_msg', v: 0.3},
  {t: M.hari + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.satu + 0.05, f: 'whoosh_pop', v: 0.4},
  {t: M.fizikal, f: 'ding_correct', v: 0.28},
  {t: M.kertas, f: 'pop_msg', v: 0.3},
  {t: M.memo, f: 'pop_msg', v: 0.3},
  {t: M.nombor, f: 'pop_msg', v: 0.3},
  {t: M.janji, f: 'pop_msg', v: 0.3},
  {t: M.dua + 0.05, f: 'whoosh_pop', v: 0.4},
  {t: M.untung, f: 'pop_msg', v: 0.3},
  {t: M.pesan + 0.05, f: 'pop_hard', v: 0.32},
  {t: M.last - 0.1, f: 'whoosh_small', v: 0.28},
  {t: M.akhir + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.outro, f: 'bell_notif', v: 0.26},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v36: VideoDef = {
  id: 'v36', tl, Overlays, sfx: SFX,
  punches: [M.tetapW, M.air, M.fizikal, M.income, M.abaikan, M.pengajaran, M.berhati],
  zoom: {hook: [1.0], tetap: [1.07], ramai: [1.0, 1.06], hari: [1.07], satu: [1.0, 1.06], dua: [1.0, 1.07], pesan: [1.0, 1.06, 1.0], akhir: [1.0], outro: [1.06]},
  music: {file: 'bgm.mp3', startAt: 90, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
};
export const EmasTiadaIncome: React.FC<EditProps> = (p) => <Edit def={v36} {...p} />;
