/* v60 — Seminar: apa saya capai dengan simpan emas — kahwin 2024 + settle hutang kereta 3 tahun awal */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {Choices, IconRings, TitleCard} from '../../engine/kit';
import {BigStat} from '../../engine/kit2';
import {IconArrowUp, IconCheck, IconCoin} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v60', edl, captions, musicAt: 160,
  tag: '6 tahun simpan emas', line1: 'KAHWIN + SETTLE KERETA', line2: 'DENGAN EMAS', cta: 'Nak mula simpan emas?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const y24 = at('majlis', 'tahun'), g50 = at('majlis', '50'), bila = at('kahwin', 'jadi'), dinar10 = at('kahwin', '10'), tawar = at('kahwin', 'tak'), g50b = at('kahwin', '50');
    const sebab = at('kereta', 'sebab'), jual = at('kereta', 'jual'), awal = at('kereta', '3');
    return {
      cards: [
        {from: S('majlis') + 0.3, to: y24 - 0.05, render: (d) => <TitleCard dur={d} icon={<IconRings size={84} />} label="Emas jadi kos" title="MAJLIS PERKAHWINAN" size={56} />, sfx: 'whoosh_pop', v: 0.34},
        {from: g50 - 0.4, to: E('majlis') + 0.05, render: (d) => <BigStat dur={d} label="Tahun 2024 · jual sekitar" value={50} suffix=" gram" sub="untuk majlis perkahwinan" subAt={26} icon={<IconCoin size={84} />} />, sfx: 'coins', v: 0.28},
        {from: S('sepuluh') + 0.2, to: E('sepuluh') + 0.1, render: (d, r) => <TitleCard dur={d} icon={<IconRings size={84} />} label="Simpan juga untuk mas kahwin" title="10 DINAR EMAS" size={66} shine />, sfx: 'gold_prize', v: 0.24},
        {from: at('kumpul', 'sekitar') - 0.2, to: E('kumpul') + 0.15, render: (d) => <BigStat dur={d} label="Terkumpul sebelum kahwin" value={100} suffix=" gram" icon={<IconCoin size={84} />} />, sfx: 'coin_win', v: 0.22},
        {from: dinar10 - 0.1, to: tawar - 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconCoin size={86} />} label="Mas kahwin 10 dinar" title="RM16,000" size={76} />, sfx: 'pop_hard'},
        {from: tawar + 0.05, to: g50b - 0.5, render: (d) => <TitleCard dur={d} icon={<IconCheck size={80} />} label="Dah ada simpanan emas" title="TAK PERLU TAWAR" size={62} />},
        {from: g50b - 0.2, to: E('kahwin') + 0.05, render: (d) => <BigStat dur={d} label="Kos majlis perkahwinan" value={50} suffix=" gram" countTo={12} icon={<IconRings size={84} />} />, sfx: 'coins', v: 0.24},
        {from: S('syukur') + 0.4, to: S('kereta') - 0.15, render: (d) => <TitleCard dur={d} icon={<IconCoin size={84} />} label="Alhamdulillah, hasil" title="SIMPAN EMAS" size={70} />},
        {from: S('kereta') + 0.1, to: awal - 0.1, render: (d) => <TitleCard dur={d} icon={<IconCheck size={80} />} label="Disember 2025 · Alhamdulillah" title="HUTANG KERETA SETTLE" size={52} shine />, sfx: 'whoosh_pop', v: 0.36},
        {from: awal - 0.1, to: sebab - 0.02, render: (d) => <BigStat dur={d} label="Selesai lebih awal" value={3} suffix=" tahun" countTo={10} />, sfx: 'ding_correct', v: 0.22},
        {from: sebab + 0.05, to: jual - 0.35, render: (d) => <TitleCard dur={d} icon={<IconArrowUp size={80} />} label="Alhamdulillah, kebetulan" title="HARGA EMAS NAIK" size={52} />},
        {from: jual - 0.3, to: E('kereta') + 0.05, render: (d, r) => <Choices dur={d} items={[{top: 'Jual', main: 'EMAS', at: 5}, {top: 'Settle', main: 'HUTANG KERETA', at: r(at('kereta', 'hutang', 1)), good: true}]} />},
      ],
      sfx: [{t: at('kereta', 'hutang', 1), f: 'gold_prize', v: 0.26}],
      punches: [g50, at('kumpul', '100'), at('kahwin', 'tawar-tawar'), at('kereta', 'settle'), at('kereta', 'setelkan')],
    };
  },
});
export const v60 = def;
export const KahwinDenganEmas = Comp;
