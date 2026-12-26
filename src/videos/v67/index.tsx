/* v67 — BOP: kisah arwah Tuan Muda Rahman (izin keluarga). calm mode: bunyi lembut, tiada loceng/CTA jualan */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {Choices, IconGrad, TitleCard} from '../../engine/kit';
import {BigStat} from '../../engine/kit2';
import {IconClock} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v67', edl, captions, musicAt: 100, calm: true, note: 'Dikongsi dengan izin keluarga. Pendapatan tidak dijamin.',
  tag: 'Kisah arwah Tuan Muda Rahman', line1: 'BELIAU DAH TIADA,', line2: 'BISNESNYA MASIH ADA', cta: '',
  end: (d) => <TitleCard dur={d} label="Al-Fatihah" title="TUAN MUDA RAHMAN" size={58} />,
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const inc = at('siapa', 'income'), hafiz = at('siapa', 'hafiz'), bila = at('sakit', 'bila'), rm8 = at('income', 'rm8,000'), rm16 = at('income', 'rm16,000'), bis = at('ibu', 'bisnes'), ibu = at('ibu', 'ibunya');
    return {
      cards: [
        {from: S('siapa') + 0.2, to: inc - 0.6, render: (d, r) => <TitleCard dur={d} icon={<IconGrad size={84} />} label="Pesara mahasiswa" title="HABIS BELAJAR, PENCEN" size={54} sub="Tak tunggu umur 60 tahun" subAt={r(at('siapa', 'tunggu'))} />},
        {from: hafiz - 0.35, to: E('siapa') + 0.05, render: (d) => <TitleCard dur={d} label="Beliau seorang" title="HAFIZ" size={76} />},
        {from: at('sakit', 'penyakit') - 0.05, to: bila - 0.15, render: (d, r) => <TitleCard dur={d} label="Penyakit yang baru kami tahu" title="BETA TALASEMIA MAJOR" size={54} sub="Tambah darah setiap 1–2 minggu" subAt={r(at('sakit', 'tambah'))} />},
        {from: at('sakit', 'all') - 0.1, to: E('sakit') + 0.05, render: (d) => <TitleCard dur={d} label="Bila tahu keadaannya" title="BELIAU ALL OUT" size={66} />},
        {from: at('tiada', '26') - 0.1, to: E('tiada') + 0.05, render: (d) => <TitleCard dur={d} icon={<IconClock size={80} />} label="Kembali ke rahmatullah" title="26 SEPTEMBER 2023" size={58} />},
        {from: rm8 - 0.8, to: at('income', 'setahun') - 0.1, render: (d) => <BigStat dur={d} label="INCOME TERAKHIR, SEKITAR" value={8000} prefix="RM" />},
        {from: at('income', 'setahun'), to: E('income') + 0.05, render: (d, r) => <Choices dur={d} items={[{top: 'Income terakhir', main: 'RM8,000', at: 2}, {top: 'Setahun kemudian', main: 'RM16,000', at: r(rm16) - 3, good: true}]} />},
        {from: bis, to: at('ibu', 'income') - 0.1, render: (d) => <TitleCard dur={d} label="Walaupun beliau dah tiada" title="BISNES TERUS BERKEMBANG" size={52} />},
        {from: ibu - 0.6, to: E('ibu') + 0.1, render: (d, r) => <TitleCard dur={d} label="Setiap bulan" title="UNTUK IBUNYA" size={70} sub="Sampai ke hari ini" subAt={r(at('ibu', 'sampailah'))} />},
      ],
      punches: [at('sakit', 'all'), at('income', 'berapa'), at('ibu', 'ibunya')],
    };
  },
});
export const v67 = def;
export const KisahTuanMudaRahman = Comp;
