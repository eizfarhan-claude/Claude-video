/* v58 — Seminar: sejuta dalam bank vs emas selepas 10 tahun (inflasi) */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {Choices, IconChartDown, IconRepeat, TitleCard} from '../../engine/kit';
import {BigStat, VsCard} from '../../engine/kit2';
import {IconArrowUp, IconBank} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v58', edl, captions, musicAt: 120,
  tag: 'Inflasi Malaysia', line1: 'SIMPAN DUIT 10 TAHUN', line2: 'NILAINYA HILANG?', cta: 'Nak mula simpan emas?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const n22 = at('kadar', '22.9%'), simpan = at('juta', 'simpan'), tetap = at('juta', 'sejuta', 2), nilai = at('juta', 'nilainya');
    const siapa = at('emas', 'siapa'), n130 = at('emas', 'naik'), susut = at('banding', 'menyusut'), emas2 = at('banding', 'simpan', 1);
    return {
      cards: [
        {from: n22 - 0.4, to: E('kadar') + 0.1, render: (d) => <BigStat dur={d} label="Inflasi Malaysia · 10 tahun" value={22.9} decimals={1} suffix="%" sub="sekitar 2–3% setahun" subAt={30} icon={<IconChartDown size={90} />} />, sfx: 'whoosh_pop', v: 0.36},
        {from: S('juta') + 0.1, to: simpan - 0.05, render: (d) => <TitleCard dur={d} icon={<IconBank size={80} />} label="Bayangkan dalam akaun bank" title="ADA RM1 JUTA" size={66} shine />, sfx: 'money_bag', v: 0.26},
        {from: simpan - 0.05, to: tetap - 0.05, render: (d) => <TitleCard dur={d} icon={<IconChartDown size={80} />} label="Lepas 10 tahun, cuba tolak" title="22.9%" size={76} gold={false} />},
        {from: tetap - 0.05, to: E('juta') + 0.1, render: (d, r) => <Choices dur={d} items={[{top: 'Jumlah', main: 'TETAP RM1 JUTA', at: 4}, {top: 'Nilainya', main: 'KURANG 22.9%', at: r(nilai), bad: true}]} />, sfx: 'pop_hard'},
        {from: siapa - 0.1, to: n130 - 0.1, render: (d) => <TitleCard dur={d} icon={<IconRepeat size={80} />} label="10 tahun yang sama" title="TUKAR DUIT KE EMAS" size={56} />},
        {from: n130 - 0.1, to: E('emas') + 0.1, render: (d, r) => <BigStat dur={d} label="Harga emas naik sekitar" value={130} suffix="%" countTo={34} sub="dalam tempoh yang sama" subAt={r(at('emas', 'tempoh', 1))} icon={<IconArrowUp size={90} />} />, sfx: 'coin_win', v: 0.24},
        {from: susut - 1.0, to: emas2 - 0.1, render: (d) => <TitleCard dur={d} icon={<IconChartDown size={80} />} label="10 tahun simpan duit" title="SUSUT 22–23%" size={66} gold={false} />},
        {from: emas2 - 0.1, to: E('banding') + 0.05, render: (d, r) => <VsCard dur={d} a={{top: 'Simpan duit', main: 'SUSUT 22–23%', at: 0}} b={{top: 'Simpan emas', main: 'NAIK 130%', at: 6}} winner="b" winAt={r(at('banding', 'naik'))} />},
      ],
      sfx: [{t: nilai, f: 'pop_msg', v: 0.28}, {t: emas2, f: 'pop_msg', v: 0.28}, {t: at('banding', 'naik'), f: 'gold_prize', v: 0.24}],
      punches: [n22, at('juta', 'berkurang'), at('emas', '130%'), at('emas', 'beza'), at('banding', 'naik')],
    };
  },
});
export const v58 = def;
export const InflasiSejuta = Comp;
