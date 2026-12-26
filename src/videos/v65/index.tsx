/* v65 — BOP: formula 1,000 penyimpan emas aktif (1,000 × RM250 × 2% = RM5,000) */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {Choices, IconRepeat, TitleCard} from '../../engine/kit';
import {BigStat, PillRow} from '../../engine/kit2';
import {IconArrowUp, IconCoin, IconTarget} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v65', edl, captions, musicAt: 40, note: 'Contoh kiraan. Pendapatan tidak dijamin, bergantung pada usaha.',
  tag: 'Formula 1,000 penyimpan', line1: 'INCOME RM5,000', line2: 'MACAM MANA KIRA?', cta: 'Nak faham formula ni?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const purata = at('formula', 'purata'), rm5 = at('kira', 'rm5,000'), ada = at('purata', 'sebab'), sg = at('purata', '1'), g = at('purata', '500'), pencen = at('lima', 'pencen'), jadi = at('lima', 'jadi');
    return {
      cards: [
        {from: S('formula') + 0.3, to: purata - 0.05, render: (d, r) => <BigStat dur={d} icon={<IconTarget size={92} />} label="BANTU PENYIMPAN EMAS" value={1000} sub="aktif menabung dengan ilmu" subAt={r(at('formula', 'aktif'))} />, sfx: 'whoosh_pop', v: 0.34},
        {from: purata, to: E('formula') + 0.05, render: (d) => <BigStat dur={d} icon={<IconCoin size={92} />} label="PURATA MENABUNG" value={250} prefix="RM" suffix=" / bulan" />, sfx: 'coins', v: 0.26},
        {from: S('kira') + 0.1, to: rm5 - 0.9, render: (d, r) => <PillRow dur={d} label="KIRAANNYA" pills={[{text: '1,000 orang', at: 3}, {text: '× RM250', at: 9}, {text: '× insentif 2%', at: r(at('kira', 'insentif')), good: true}]} />, sfx: 'pop_hard'},
        {from: rm5 - 0.8, to: E('kira') + 0.05, render: (d) => <BigStat dur={d} icon={<IconArrowUp size={92} />} label="SEKITAR" value={5000} prefix="RM" suffix=" / bulan" />, sfx: 'coin_win', v: 0.2},
        {from: ada + 0.3, to: E('purata') + 0.05, render: (d, r) => <Choices dur={d} items={[{top: 'Ada yang beli', main: '1 DINAR', sub: 'setiap bulan', at: Math.max(3, r(sg) - 26), good: true}, {top: 'Ada yang beli', main: '1 GRAM', sub: 'setiap bulan', at: r(g) - 6, good: true}]} />},
        {from: at('lima', '5') - 0.1, to: pencen - 0.2, render: (d) => <TitleCard dur={d} icon={<IconCoin size={84} />} label="Ada penyimpan yang beli" title="5 GRAM SETIAP HARI" size={58} shine />, sfx: 'pop_hard'},
        {from: pencen - 0.1, to: jadi - 0.1, render: (d) => <TitleCard dur={d} icon={<IconCoin size={84} />} label="Duit pencen" title="TUKAR KEPADA EMAS" size={58} />},
        {from: jadi + 0.05, to: E('lima') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconRepeat size={80} />} label="Harga naik atau turun" title="TETAP TAMBAH" size={66} />},
      ],
      sfx: [{t: at('kira', '2%'), f: 'ding_correct', v: 0.18}],
      punches: [at('formula', '1,000'), at('kira', '2%'), at('lima', '5'), at('lima', 'naik')],
    };
  },
});
export const v65 = def;
export const FormulaSeribu = Comp;
