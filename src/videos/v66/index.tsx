/* v66 — BOP: testimoni income (student, suri rumah, pensyarah, jururawat) */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {ChecklistCard, IconGrad, IconHouse, TitleCard} from '../../engine/kit';
import {BigStat} from '../../engine/kit2';
import {IconClock} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v66', edl, captions, musicAt: 60, note: 'Pengalaman individu. Pendapatan tidak dijamin, bergantung pada usaha.',
  tag: 'Dari pelbagai latar', line1: 'STUDENT, SURI RUMAH,', line2: 'JURURAWAT PUN BOLEH?', cta: 'Nak tahu cara mula?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const predict = at('saya', 'predict'), pandai = at('cikgu', 'tambah'), inc = at('cikgu', 'rm5,000-rm10,000'), jana = at('nurse', 'jana');
    return {
      cards: [
        {from: S('saya') + 0.3, to: at('saya', 'apa') - 0.05, render: (d) => <BigStat dur={d} label="SAYA MULA 2022, INCOME" value={300} prefix="RM" suffix=" sahaja" />, sfx: 'whoosh_pop', v: 0.34},
        {from: predict + 0.1, to: E('saya') + 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconClock size={84} />} label="Sasaran all out dalam 3 tahun" title="RM5,000 – RM10,000" size={58} sub="sebulan" subAt={r(at('saya', 'sebulan'))} />},
        {from: S('suri') + 0.15, to: E('suri') - 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconHouse size={84} />} label="Suri rumah" title="5 ANGKA SEBULAN" size={62} sub="Jaga anak, tak perlu keluar rumah" subAt={r(at('suri', 'jaga'))} />, sfx: 'pop_hard'},
        {from: S('cikgu') + 0.35, to: pandai - 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconGrad size={84} />} label="Pensyarah" title="SUKA MENGAJAR" size={66} sub="Cuma tambah satu ilmu" subAt={r(at('cikgu', 'nature'))} />, sfx: 'pop_hard'},
        {from: pandai + 0.05, to: inc - 0.9, render: (d) => <TitleCard dur={d} label="Tambah ilmu tentang emas" title="PANDAIKAN MASYARAKAT" size={56} />},
        {from: inc - 0.8, to: E('cikgu') + 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconGrad size={84} />} label="Pensyarah, part-time sahaja" title="RM5,000 – RM10,000" size={58} sub="sebulan" subAt={r(at('cikgu', 'sebulan'))} />},
        {from: S('nurse') + 0.2, to: at('nurse', 'tapi') - 0.05, render: (d, r) => <ChecklistCard dur={d} label="BEKAS JURURAWAT" rows={[{text: 'Kerja 3 shift', at: r(at('nurse', '3'))}, {text: 'Sibuk buat report', at: r(at('nurse', 'sibuk'))}]} />, sfx: 'pop_hard'},
        {from: jana - 0.1, to: E('nurse') + 0.1, render: (d) => <BigStat dur={d} label="BANDING KERJA HAKIKI" value={4} suffix=" KALI GANDA" countTo={12} />, sfx: 'coin_win', v: 0.2},
      ],
      punches: [at('hook', 'kerja'), at('saya', 'rm300'), at('suri', '5'), at('nurse', 'empat')],
    };
  },
});
export const v66 = def;
export const TestimoniIncome = Comp;
