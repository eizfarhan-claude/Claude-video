/* v33 — Beli kereta ikut gaji (retake IMG_9363 "sebelum kita beli kereta" spliced in) */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {IntroFlash, MythFact, PillRow, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {CalcCard, GItem, IconWallet, IconWarn, IconX, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCheck, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  sebab: S('sebab'),
  tetapi: at('sebab', 'tetapi'),
  last: at('sebab', 'last'),
  bertahun: at('sebab', 'bertahun-tahun'),
  gaji: S('gaji'),
  gajiW: at('gaji', 'gaji'),
  contoh: S('contoh'),
  rm3k: at('contoh', 'rm3,000', 0),
  b12: at('contoh', '12'),
  sekitar: at('contoh', 'sekitar'),
  itulah: at('contoh', 'itulah'),
  rasio: S('rasio'),
  terjebak: at('rasio', 'terjebak'),
  akibat: S('akibat'),
  ikat: at('akibat', 'ikat'),
  itulah2: at('akibat', 'itulah'),
  pesan: S('pesan'),
  jadi1: at('pesan', 'jadi', 1),
  kesesuaian: at('pesan', 'kesesuaian'),
  upgrade: at('pesan', 'upgrade'),
  bisnes: at('pesan', 'bisnes'),
  pendapatan: at('pesan', 'pendapatan'),
  impian: S('impian'),
  impianW: at('impian', 'impian'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Beli kereta tak salah" line1="TAPI RAMAI" line2="SALAH CARA" l2At={14} />
  )},
  {from: M.sebab + 0.05, to: M.last - 0.15, render: (d, r) => (
    <MythFact dur={d} mythLabel="Rata-rata beli kereta" myth="BUKAN TENGOK POKET" factLabel="Tapi ikut" fact="KERETA YANG BERKENAN" strikeAt={r(M.tetapi) - 8} factAt={r(M.tetapi)} />
  )},
  {from: M.last - 0.15, to: E('sebab') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Last sekali terjebak" title="HUTANG BERTAHUN-TAHUN" gold={false} size={54} />
  )},
  {from: M.gaji + 0.05, to: E('gaji') + 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconWallet size={80} />} label="Sebelum beli kereta" title="TENGOK GAJI DULU" size={62} shine />
  )},
  {from: M.contoh + 0.05, to: E('contoh') + 0.15, render: (d, r) => (
    <CalcCard dur={d} label="Rasio kereta = setahun gaji" a="RM3,000" aAt={r(M.rm3k)} b="12 BULAN" bAt={r(M.b12)} result={36000} rAt={r(M.sekitar)} sub="nilai kereta yang mampu dibeli" subAt={r(M.itulah)} />
  )},
  {from: M.rasio + 0.05, to: E('rasio') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCheck size={78} />} label="Beli ikut rasio gaji" title="TAK TERJEBAK HUTANG" size={56} />
  )},
  {from: M.akibat + 0.05, to: E('akibat') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconX size={80} />} label="Kalau tak, terpaksa" title="IKAT PERUT" gold={false} size={66} sub="harga kemewahan setiap bulan" subAt={r(M.itulah2)} />
  )},
  {from: M.pesan + 0.05, to: M.jadi1 - 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Pastikan" title="BERPADA-PADA BERMEWAH" size={52} />
  )},
  {from: M.jadi1 - 0.15, to: E('pesan') + 0.15, render: (d, r) => (
    <PillRow dur={d} label="Beli ikut gaji, upgrade diri" pills={[
      {text: 'IKUT KESESUAIAN GAJI', at: r(M.kesesuaian)},
      {text: 'BUAT BISNES', at: r(M.bisnes), good: true},
      {text: 'TAMBAH PENDAPATAN', at: r(M.pendapatan), good: true},
    ]} />
  )},
  {from: M.impian + 0.05, to: 9999, render: (d) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="InsyaAllah" title="KERETA IMPIAN" size={66} shine />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.sebab + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.tetapi - 0.25, f: 'glitch_text', v: 0.22},
  {t: M.tetapi, f: 'pop_msg', v: 0.3},
  {t: M.last - 0.15, f: 'pop_hard', v: 0.32},
  {t: M.gaji + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.contoh + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.rm3k, f: 'pop_msg', v: 0.3},
  {t: M.b12, f: 'pop_msg', v: 0.3},
  {t: M.sekitar, f: 'coin_win', v: 0.28},
  {t: M.rasio + 0.05, f: 'ding_correct', v: 0.28},
  {t: M.akibat + 0.05, f: 'pop_hard', v: 0.32},
  {t: M.itulah2, f: 'pop_msg', v: 0.3},
  {t: M.pesan + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.kesesuaian, f: 'pop_msg', v: 0.28},
  {t: M.bisnes, f: 'pop_msg', v: 0.28},
  {t: M.pendapatan, f: 'pop_msg', v: 0.28},
  {t: M.impian + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.impianW, f: 'sparkle', v: 0.26},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v33: VideoDef = {
  id: 'v33', tl, Overlays, sfx: SFX,
  punches: [M.tetapi, M.bertahun, M.gajiW, M.sekitar, M.ikat, M.impianW],
  zoom: {hook: [1.0], sebab: [1.06, 1.0], gaji: [1.07], contoh: [1.0], rasio: [1.06], akibat: [1.0, 1.06], pesan: [1.0, 1.06], impian: [1.0]},
  music: {file: 'bgm.mp3', startAt: 130, gain: 0.5},
  focus: {to: E('hook') + 0.15},
};
export const BeliKereta: React.FC<EditProps> = (p) => <Edit def={v33} {...p} />;
